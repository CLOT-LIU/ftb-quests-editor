/**
 * 本地 Minecraft 资源索引
 * 从整合包目录里建立 "namespace:纹理路径" -> 文件来源 的索引，
 * 支持直接文件（kubejs/assets）与 jar/zip 内的 assets/<ns>/textures/**。
 * 纹理内容按需解压，避免一次性读出所有资源。
 */
(function (root) {
  "use strict";

  const index = new Map();      // key -> { kind: "file", file } | { kind: "zip", zipFile, method, compSize, localOffset }
  const byPath = new Map();     // 纹理路径（不含命名空间）-> key，用于纠正整合包里的命名空间笔误
  const models = new Map();    // "ns:item/xxx" -> 模型 json 的来源，用于查物品真正引用的贴图
  const geos = new Map();      // "ns:xxx" -> GeckoLib geo.json 的来源（builtin/entity 物品的真实几何体）
  const objs = new Map();      // "ns:models/block/xxx" -> Forge OBJ 模型的文本来源（loader: forge:obj）
  const metas = new Map();     // 纹理 key -> 同名 .png.mcmeta 的来源（动画/长图信息）
  const langs = new Map();     // "ns:zh_cn" -> 语言文件来源数组（多个 mod 可能各有同名 ns 的 lang）
  const itemTags = new Map();  // "ns:path" -> 物品标签 json 来源数组（jar 与 kubejs/data）
  const tagScriptFiles = [];   // kubejs/server_scripts 下的 js 来源，解析其中的标签增删
  let tagTablePromise = null;  // readItemTags() 的缓存
  const metaByPath = new Map();// mcmeta 纹理路径 -> key，用于命名空间笔误兜底
  const urlCache = new Map();   // key -> Promise<string|null>
  const modelCache = new Map(); // 模型 key -> Promise<textures>
  const geoCache = new Map();   // geo key -> Promise<parsed geo>
  const metaCache = new Map();  // 纹理 key -> Promise<mcmeta|null>
  const displayCache = new Map();// 纹理 key -> Promise<首帧 dataURL | blobURL>
  const stats = { textures: 0, jars: 0, zips: 0, files: 0, packs: 0, skipped: 0 };

  function putMeta(ns, texturePath, entry) {
    const k = key(ns, texturePath);
    metas.set(k, entry);
    metaByPath.set(k.slice(k.indexOf(":") + 1), k);
  }

  function pushItemTag(ns, path, entry) {
    const k = `${String(ns).toLowerCase()}:${String(path).toLowerCase()}`;
    const list = itemTags.get(k);
    if (list) list.push(entry);
    else itemTags.set(k, [entry]);
  }

  function pushLang(k, entry) {
    const list = langs.get(k);
    if (list) list.push(entry);
    else langs.set(k, [entry]);
  }

  function key(ns, texturePath) {
    const path = String(texturePath)
      .toLowerCase()
      .replace(/^\/+/, "")
      .replace(/^textures\//, "")
      .replace(/\.(png|gif)$/i, "");
    return `${String(ns).toLowerCase()}:${path}`;
  }

  // 把 FTB 的 image / icon 资源名解析成命名空间 + 纹理路径（不含 textures/ 与 .png）
  function parseRef(raw) {
    if (!raw) return null;
    let text = String(raw).trim().replace(/\\/g, "/");
    if (!text || text === "image") return null;
    let ns = "minecraft";
    const colon = text.indexOf(":");
    if (colon > 0) {
      ns = text.slice(0, colon);
      text = text.slice(colon + 1);
    }
    text = text.replace(/^textures\//i, "").replace(/\.(png|gif)$/i, "").replace(/^\/+/, "");
    if (!text) return null;
    return { ns: ns.toLowerCase(), path: text };
  }

  function has(k) {
    return index.has(k);
  }

  function put(ns, texturePath, entry) {
    const k = key(ns, texturePath);
    index.set(k, entry);
    byPath.set(k.slice(k.indexOf(":") + 1), k);
  }

  // 引用里的命名空间写错时（如 rad2: 实际在 rad3 下），按路径兜底
  function resolveKey(k) {
    if (!k) return "";
    if (index.has(k)) return k;
    const colon = k.indexOf(":");
    const path = colon >= 0 ? k.slice(colon + 1) : k;
    return byPath.get(path) || k;
  }

  // ------------------------------------------------------------------ zip 读取
  async function indexZip(zipFile) {
    const size = zipFile.size;
    if (!size) return 0;
    const tailLen = Math.min(size, 66000);
    const tailBuf = await zipFile.slice(size - tailLen, size).arrayBuffer();
    const tail = new DataView(tailBuf);

    let eocd = -1;
    for (let i = tailLen - 22; i >= 0; i--) {
      if (tail.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) { stats.skipped++; return 0; }

    const entryCount = tail.getUint16(eocd + 10, true);
    const cdSize = tail.getUint32(eocd + 12, true);
    const cdOffset = tail.getUint32(eocd + 16, true);
    if (!cdSize || cdOffset === 0xffffffff) { stats.skipped++; return 0; }

    const cdBuf = await zipFile.slice(cdOffset, Math.min(size, cdOffset + cdSize)).arrayBuffer();
    const cd = new DataView(cdBuf);
    const decoder = new TextDecoder("utf-8");
    let added = 0;
    let p = 0;

    for (let i = 0; i < entryCount && p + 46 <= cdBuf.byteLength; i++) {
      if (cd.getUint32(p, true) !== 0x02014b50) break;
      const method = cd.getUint16(p + 10, true);
      const compSize = cd.getUint32(p + 20, true);
      const nameLen = cd.getUint16(p + 28, true);
      const extraLen = cd.getUint16(p + 30, true);
      const commentLen = cd.getUint16(p + 32, true);
      const localOffset = cd.getUint32(p + 42, true);
      const name = decoder.decode(new Uint8Array(cdBuf, p + 46, nameLen));

      if (name.endsWith(".png") || name.endsWith(".gif")) {
        const match = name.match(/assets\/([^/]+)\/textures\/(.+)\.(png|gif)$/i);
        if (match) {
          const mime = match[3].toLowerCase() === "gif" ? "image/gif" : "image/png";
          put(match[1], match[2], { kind: "zip", zipFile, method, compSize, localOffset, mime });
          added++;
        }
      } else if (name.endsWith(".mcmeta")) {
        const match = name.match(/assets\/([^/]+)\/textures\/(.+)\.png\.mcmeta$/i);
        if (match) putMeta(match[1], match[2], { kind: "zip", zipFile, method, compSize, localOffset });
      } else if (name.endsWith(".geo.json")) {
        const match = name.match(/assets\/([^/]+)\/geo\/(.+)\.geo\.json$/i);
        if (match) geos.set(key(match[1], match[2]), { kind: "zip", zipFile, method, compSize, localOffset });
      } else if (name.endsWith(".obj")) {
        const match = name.match(/^assets\/([^/]+)\/(models\/.+)\.obj$/i);
        if (match) objs.set(key(match[1], match[2]), { kind: "zip", zipFile, method, compSize, localOffset, mime: "text/plain" });
      } else if (name.endsWith(".json")) {
        const langMatch = name.match(/assets\/([^/]+)\/lang\/([a-z]{2}(?:_[a-z]{2,})?)\.json$/i);
        if (langMatch) {
          pushLang(`${langMatch[1].toLowerCase()}:${langMatch[2].toLowerCase()}`,
            { kind: "zip", zipFile, method, compSize, localOffset });
        } else {
          const tagMatch = name.match(/^data\/([^/]+)\/tags\/items\/(.+)\.json$/i);
          if (tagMatch) {
            pushItemTag(tagMatch[1], tagMatch[2], { kind: "zip", zipFile, method, compSize, localOffset });
          } else {
            const match = name.match(/assets\/([^/]+)\/models\/(.+)\.json$/i);
            if (match) models.set(key(match[1], match[2]), { kind: "zip", zipFile, method, compSize, localOffset });
          }
        }
      }
      p += 46 + nameLen + extraLen + commentLen;
    }
    return added;
  }

  async function readZipEntry(entry) {
    const headerBuf = await entry.zipFile.slice(entry.localOffset, entry.localOffset + 30).arrayBuffer();
    if (headerBuf.byteLength < 30) return null;
    const head = new DataView(headerBuf);
    if (head.getUint32(0, true) !== 0x04034b50) return null;
    const nameLen = head.getUint16(26, true);
    const extraLen = head.getUint16(28, true);
    const start = entry.localOffset + 30 + nameLen + extraLen;
    const raw = await entry.zipFile.slice(start, start + entry.compSize).arrayBuffer();

    if (entry.method === 0) return new Blob([raw], { type: entry.mime || "image/png" });
    if (typeof DecompressionStream === "undefined") return null;
    const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    const out = await new Response(stream).arrayBuffer();
    return new Blob([out], { type: entry.mime || "image/png" });
  }

  async function readText(entry) {
    const blob = entry.kind === "file"
      ? await entry.file.getFile()
      : await readZipEntry(entry);
    return blob ? blob.text() : "";
  }

  // ------------------------------------------------------------------ 物品模型
  // 沿 parent 链合并出完整模型：textures / elements / display / texture_size。
  // 链上某个 parent 没有对应 json 文件时（内置模型，如 block/cube、item/generated），
  // 把它的名字记在 builtin 里交给调用方解释。
  function modelData(ns, modelPath, depth = 0) {
    const cacheKey = `data:${key(ns, modelPath)}`;
    const cached = modelCache.get(cacheKey);
    if (cached) return cached;
    const task = (async () => {
      const empty = { found: false, builtin: key(ns, modelPath), textures: {}, elements: undefined, display: {}, textureSize: null, layers: [] };
      if (depth > 8) return empty;
      const entry = models.get(key(ns, modelPath));
      if (!entry) return empty;

      let json;
      try {
        json = JSON.parse(await readText(entry));
      } catch (error) {
        return empty;
      }
      if (!json || typeof json !== "object") return empty;

      const parent = typeof json.parent === "string" ? json.parent : "";
      let inherited = { textures: {}, elements: undefined, display: {}, textureSize: null, builtin: "", loader: "", clipsTexture: "", objModel: "", flipV: false, modelTransform: null, layers: [] };
      if (parent) {
        const colon = parent.indexOf(":");
        // 按 Minecraft 规则：parent 不带命名空间时默认是 minecraft（如 "block/cube_all"）
        const parentNs = colon >= 0 ? parent.slice(0, colon) : "minecraft";
        const parentPath = colon >= 0 ? parent.slice(colon + 1) : parent;
        inherited = await modelData(parentNs, parentPath, depth + 1);
      }

      const display = { ...(inherited.display || {}) };
      if (json.display && typeof json.display === "object") {
        for (const [scene, value] of Object.entries(json.display)) {
          display[scene] = { ...(display[scene] || {}), ...value };
        }
      }

      const result = {
        found: true,
        builtin: inherited.builtin || "",
        textures: { ...(inherited.textures || {}), ...(json.textures || {}) },
        elements: Array.isArray(json.elements) ? json.elements : inherited.elements,
        display,
        textureSize: Array.isArray(json.texture_size) ? json.texture_size : inherited.textureSize,
        // 自定义几何加载器（如 sophisticatedbackpacks:backpack）与其附加参数，供调用方特判；
        // 物品模型通常只写 parent 指向带 loader 的方块模型，所以 loader 要沿 parent 链继承。
        loader: typeof json.loader === "string" ? json.loader : (inherited.loader || ""),
        clipsTexture: typeof json.clipsTexture === "string" ? json.clipsTexture : (inherited.clipsTexture || ""),
        // Forge OBJ 模型（loader: forge:obj）的 .obj 路径与参数，同样沿 parent 链继承
        objModel: typeof json.model === "string" ? json.model : (inherited.objModel || ""),
        flipV: typeof json.flip_v === "boolean" ? json.flip_v
          : (typeof json["flip-v"] === "boolean" ? json["flip-v"] : (inherited.flipV || false)),
        modelTransform: json.transform && typeof json.transform === "object" ? json.transform : (inherited.modelTransform || null),
        // 原始 JSON 层（父在前、子在后），供自定义 loader（木桶 model_parts、forge:composite children 等）合并参数
        layers: [...(inherited.layers || []), json],
      };

      // 仅含 overrides 的物品模型（如 refinedstorage:white_creative_controller 按能量状态切换模型）
      // 自身没有 parent/elements/textures，跟随首个 override 指向的模型来渲染与取贴图。
      if (!result.elements && !result.builtin && Array.isArray(json.overrides) && json.overrides.length) {
        for (const ov of json.overrides) {
          const modelRef = ov && typeof ov.model === "string" ? ov.model : "";
          if (!modelRef) continue;
          const c = modelRef.indexOf(":");
          const ovNs = c >= 0 ? modelRef.slice(0, c) : "minecraft";
          const ovPath = c >= 0 ? modelRef.slice(c + 1) : modelRef;
          const followed = await modelData(ovNs, ovPath, depth + 1);
          if (followed && (followed.elements || followed.builtin || Object.keys(followed.textures).length)) {
            return followed;
          }
        }
      }

      const follow = async (ref) => {
        if (typeof ref !== "string" || !ref) return null;
        const c = ref.indexOf(":");
        const fNs = c >= 0 ? ref.slice(0, c) : "minecraft";
        const fPath = c >= 0 ? ref.slice(c + 1) : ref;
        const sub = await modelData(fNs, fPath, depth + 1);
        return sub && sub.found ? sub : null;
      };

      // Forge 分视角模型：GUI 图标取 perspectives.gui（缺省退回 base），
      // 否则只沿 parent 链拿不到手持物品的几何与贴图，会退化成首字母占位。
      if (json.loader === "forge:separate_transforms") {
        const guiRef = json.perspectives && json.perspectives.gui && json.perspectives.gui.parent;
        const sub = (await follow(guiRef)) || (await follow(json.base && json.base.parent));
        if (sub) {
          return {
            ...sub,
            textures: { ...result.textures, ...sub.textures },
            display: { ...result.display, ...sub.display },
            loader: "",
          };
        }
      }

      // Forge 流体容器（桶）：几何与"桶"贴图来自 parent（forge:item/bucket*），
      // 流体贴图按约定命名为 block/<fluid>_still，补上后桶身才能显示内容物。
      if (json.loader === "forge:fluid_container") {
        const fluid = String(json.fluid || "");
        if (fluid) {
          const c = fluid.indexOf(":");
          const fNs = c >= 0 ? fluid.slice(0, c) : ns;
          const fName = c >= 0 ? fluid.slice(c + 1) : fluid;
          for (const candidate of [`block/${fName}_still`, `block/${fName}`, `item/${fName}_bucket`]) {
            const k = key(fNs, candidate);
            if (index.has(k)) {
              result.textures = { ...result.textures, fluid: k, layer0: result.textures.layer0 || k };
              break;
            }
          }
        }
        return result;
      }

      return result;
    })();
    modelCache.set(cacheKey, task);
    return task;
  }

  // ------------------------------------------------------------------ GeckoLib geo 模型
  // builtin/entity 物品的真实几何体在 assets/<ns>/geo/<name>.geo.json（Bedrock 格式）。
  // 找不到同名文件时，退回命名空间内任意路径以 name 结尾的 geo（如 geo/armor/boots.geo.json）。
  function geoData(ns, name) {
    const cacheKey = `geo:${key(ns, name)}`;
    const cached = geoCache.get(cacheKey);
    if (cached) return cached;
    const task = (async () => {
      let entry = geos.get(key(ns, name));
      if (!entry) {
        const prefix = `${String(ns).toLowerCase()}:`;
        for (const [k, e] of geos) {
          if (!k.startsWith(prefix)) continue;
          const p = k.slice(prefix.length);
          if (p === name || p.endsWith(`/${name}`)) { entry = e; break; }
        }
      }
      if (!entry) return null;
      let json;
      try {
        json = JSON.parse(await readText(entry));
      } catch (error) {
        return null;
      }
      const geom = Array.isArray(json && json["minecraft:geometry"])
        ? json["minecraft:geometry"][0]
        : (json && Array.isArray(json.bones) ? json : null);
      if (!geom) return null;
      const desc = geom.description || {};
      return {
        found: true,
        textureWidth: desc.texture_width || 16,
        textureHeight: desc.texture_height || 16,
        bones: Array.isArray(geom.bones) ? geom.bones : [],
      };
    })();
    geoCache.set(cacheKey, task);
    return task;
  }

  // 按模型里的常见写法挑出整张物品贴图（忽略 particle——它只是粒子/占位纹理，
  // 如 item/template_skull 只有 particle: soul_sand，不能拿来当物品外观）
  function pickTexture(textures) {
    for (const name of ["layer0", "texture", "all"]) {
      const value = textures[name];
      if (typeof value === "string" && value && !value.startsWith("#")) return value;
    }
    for (const name of ["layer1", "side"]) {
      const value = textures[name];
      if (typeof value === "string" && value && !value.startsWith("#")) return value;
    }
    const values = Object.entries(textures)
      .filter(([name, value]) => name !== "particle" && typeof value === "string" && value && !value.startsWith("#"))
      .map(([, value]) => value);
    if (values.length === 1) return values[0];
    if (values.length > 1) {
      // 多纹理方块（如 crafting_table）没有单一贴图键名时，选最具代表性的一面
      const prefer = (suffix) => values.find((v) => v.endsWith(suffix));
      return prefer("front") || prefer("top") || prefer("side") || prefer("end") || prefer("0") || values[0];
    }
    return "";
  }

  // 沿 #引用 链解析出最终贴图名（如 "#default" -> "bloodmagic:models/altar"）
  function resolveTextureName(ref, textures, depth = 0) {
    if (typeof ref !== "string" || !ref || depth > 8) return "";
    if (!ref.startsWith("#")) return ref;
    const next = textures && textures[ref.slice(1)];
    return next ? resolveTextureName(next, textures, depth + 1) : "";
  }

  /**
   * item/generated 的多图层物品（layer0 在下、layer1 在上……，如 l2hostility:cursed）
   * 返回按层号排序的纹理 key 数组；单层/无 layer 返回空数组或单元素数组。
   */
  async function itemLayers(itemId) {
    const colon = itemId.indexOf(":");
    const ns = (colon >= 0 ? itemId.slice(0, colon) : "minecraft").toLowerCase();
    const name = colon >= 0 ? itemId.slice(colon + 1) : itemId;
    for (const dir of ["item", "block"]) {
      const data = await modelData(ns, `${dir}/${name}`);
      if (!data.found) continue;
      const textures = data.textures || {};
      const keys = Object.keys(textures)
        .filter((k) => /^layer\d+$/i.test(k))
        .sort((a, b) => parseInt(a.slice(5), 10) - parseInt(b.slice(5), 10));
      const layers = [];
      for (const k of keys) {
        const nameRef = resolveTextureName(textures[k], textures);
        const ref = parseRef(nameRef);
        if (ref) layers.push(resolveKey(key(ref.ns, ref.path)));
      }
      if (layers.length) return layers;
    }
    return [];
  }

  // 读取 Forge OBJ 模型文本，ref 形如 "bloodmagic:models/block/blockaltar.obj"
  async function readObj(ref) {
    if (!ref) return "";
    const text = String(ref);
    const colon = text.indexOf(":");
    const ns = (colon >= 0 ? text.slice(0, colon) : "minecraft").toLowerCase();
    let path = colon >= 0 ? text.slice(colon + 1) : text;
    path = path.replace(/^\/+/, "").replace(/\.obj$/i, "");
    if (!path.startsWith("models/")) path = `models/${path}`;
    const entry = objs.get(key(ns, path));
    if (!entry) return "";
    try {
      return await readText(entry);
    } catch (error) {
      return "";
    }
  }

  /**
   * 物品 id（如 ars_nouveau:glyph_leap）-> 它的模型实际引用的贴图 key；查不到返回 ""
   */
  async function itemTexture(itemId) {
    const colon = itemId.indexOf(":");
    const ns = (colon >= 0 ? itemId.slice(0, colon) : "minecraft").toLowerCase();
    const name = colon >= 0 ? itemId.slice(colon + 1) : itemId;
    for (const dir of ["item", "block"]) {
      const data = await modelData(ns, `${dir}/${name}`);
      if (!data.found) continue;
      const picked = pickTexture(data.textures);
      if (picked) {
        const ref = parseRef(picked);
        if (ref) return resolveKey(key(ref.ns, ref.path));
      }
    }
    return "";
  }

  // ------------------------------------------------------------------ 目录扫描
  async function dirOrNull(parent, name) {
    try {
      return await parent.getDirectoryHandle(name);
    } catch (error) {
      return null;
    }
  }

  async function walkFiles(handle, prefix, ext, out) {
    for await (const [name, child] of handle.entries()) {
      if (child.kind === "directory") {
        await walkFiles(child, `${prefix}${name}/`, ext, out);
      } else if (name.toLowerCase().endsWith(ext)) {
        out.push({ path: `${prefix}${name}`.slice(0, -ext.length), handle: child });
      }
    }
  }

  async function scanAssetDir(assetsHandle) {
    let added = 0;
    for await (const [ns, child] of assetsHandle.entries()) {
      if (child.kind !== "directory") continue;
      const textures = await dirOrNull(child, "textures");
      if (textures) {
        const found = [];
        await walkFiles(textures, "", ".png", found);
        for (const item of found) {
          put(ns, item.path, { kind: "file", file: item.handle, mime: "image/png" });
          added++;
        }
        const gifFound = [];
        await walkFiles(textures, "", ".gif", gifFound);
        for (const item of gifFound) {
          put(ns, item.path, { kind: "file", file: item.handle, mime: "image/gif" });
          added++;
        }
        const metaFound = [];
        await walkFiles(textures, "", ".mcmeta", metaFound);
        for (const item of metaFound) putMeta(ns, item.path, { kind: "file", file: item.handle });
      }
      const modelDir = await dirOrNull(child, "models");
      if (modelDir) {
        const found = [];
        await walkFiles(modelDir, "", ".json", found);
        for (const item of found) models.set(key(ns, item.path), { kind: "file", file: item.handle });
        const objFound = [];
        await walkFiles(modelDir, "", ".obj", objFound);
        for (const item of objFound) objs.set(key(ns, `models/${item.path}`), { kind: "file", file: item.handle, mime: "text/plain" });
      }
      const geoDir = await dirOrNull(child, "geo");
      if (geoDir) {
        const found = [];
        await walkFiles(geoDir, "", ".geo.json", found);
        for (const item of found) geos.set(key(ns, item.path), { kind: "file", file: item.handle });
      }
      const langDir = await dirOrNull(child, "lang");
      if (langDir) {
        const found = [];
        await walkFiles(langDir, "", ".json", found);
        for (const item of found) {
          pushLang(`${String(ns).toLowerCase()}:${item.path.toLowerCase()}`,
            { kind: "file", file: item.handle });
        }
      }
    }
    stats.files += added;
    return added;
  }

  // 索引 kubejs/data/<ns>/tags/items/**/*.json 里的物品标签
  async function scanDataDir(dataHandle) {
    for await (const [ns, child] of dataHandle.entries()) {
      if (child.kind !== "directory") continue;
      const tagsDir = await dirOrNull(child, "tags");
      const itemsDir = tagsDir ? await dirOrNull(tagsDir, "items") : null;
      if (!itemsDir) continue;
      const found = [];
      await walkFiles(itemsDir, "", ".json", found);
      for (const item of found) pushItemTag(ns, item.path, { kind: "file", file: item.handle });
    }
  }

  // 收集 kubejs/server_scripts 下的脚本，供 readItemTags 解析标签增删（如 rad3:coin_quest）
  async function collectTagScripts(scriptsHandle) {
    async function walk(handle, prefix) {
      for await (const [name, child] of handle.entries()) {
        const path = prefix ? `${prefix}/${name}` : name;
        if (child.kind === "directory") await walk(child, path);
        else if (/\.js$/i.test(name)) tagScriptFiles.push({ kind: "file", file: child });
      }
    }
    await walk(scriptsHandle, "");
  }

  // 读取 options.txt 中启用的资源包顺序；数组末尾 = 游戏内优先级最高（最后应用 = 覆盖前者）。
  // 读不到返回 null（此时回退为加载目录下全部包）。
  async function readEnabledPackOrder(rootHandle) {
    try {
      const handle = await rootHandle.getFileHandle("options.txt");
      const file = await handle.getFile();
      const text = await file.text();
      const m = text.match(/^resourcePacks:(\[.*\])\s*$/m);
      if (!m) return null;
      const arr = JSON.parse(m[1]);
      return Array.isArray(arr) ? arr.map(String) : null;
    } catch (error) {
      return null;
    }
  }

  // 收集一个"资源包目录"下的所有包：.zip 文件，或含 assets/ 的文件夹
  async function collectPacks(packsHandle, out) {
    for await (const [name, child] of packsHandle.entries()) {
      if (child.kind === "file" && name.toLowerCase().endsWith(".zip")) {
        out.push({ name, handle: child, type: "zip" });
      } else if (child.kind === "directory") {
        const assets = await dirOrNull(child, "assets");
        if (assets) out.push({ name, handle: child, type: "dir", assets });
      }
    }
  }

  // 按启用顺序过滤并排序：索引小 = 先写入 = 优先级低。order 为 null 时不过滤（全部保留原序）。
  function sortPacksByOrder(list, order) {
    if (!order) return list;
    const idx = new Map();
    for (let i = 0; i < order.length; i++) idx.set(order[i], i);
    const enabled = list.filter((p) => idx.has(p.name));
    enabled.sort((a, b) => idx.get(a.name) - idx.get(b.name));
    return enabled;
  }

  // 串行写入一组包，保证高优先级（排序靠后）覆盖低优先级
  async function applyPacks(list, onProgress) {
    let done = 0;
    for (const p of list) {
      try {
        if (p.type === "zip") {
          const file = await p.handle.getFile();
          const added = await indexZip(file);
          if (added) stats.packs = (stats.packs || 0) + 1;
        } else {
          await scanAssetDir(p.assets);
          stats.packs = (stats.packs || 0) + 1;
        }
      } catch (error) {
        stats.skipped++;
      }
      done++;
      if (onProgress && list.length) onProgress({ done, total: list.length });
    }
  }

  async function mapLimit(items, limit, worker, onProgress) {
    let cursor = 0;
    let done = 0;
    const runners = new Array(Math.min(limit, items.length)).fill(0).map(async () => {
      while (cursor < items.length) {
        const current = items[cursor++];
        await worker(current);
        done++;
        if (onProgress && done % 20 === 0) onProgress({ done, total: items.length });
      }
    });
    await Promise.all(runners);
    if (onProgress) onProgress({ done: items.length, total: items.length });
  }

  /**
   * 扫描整合包目录。
   * 返回 { questsHandle, stats }
   */
  async function scanRoot(rootHandle, onProgress) {
    index.clear();
    byPath.clear();
    models.clear();
    geos.clear();
    objs.clear();
    metas.clear();
    itemTags.clear();
    tagScriptFiles.length = 0;
    tagTablePromise = null;
    metaByPath.clear();
    urlCache.clear();
    modelCache.clear();
    geoCache.clear();
    metaCache.clear();
    displayCache.clear();
    stats.textures = 0; stats.jars = 0; stats.zips = 0; stats.files = 0; stats.packs = 0; stats.skipped = 0;

    // 0. 版本目录根下的 client.jar：提供 minecraft 原版方块/物品的纹理与模型
    //    （crafting_table 等原版方块没有 item/xxx 单贴图，必须靠模型 json 解析实际纹理）
    const rootJars = [];
    for await (const [name, child] of rootHandle.entries()) {
      if (child.kind === "file" && name.toLowerCase().endsWith(".jar")) rootJars.push(child);
    }
    await mapLimit(rootJars, 8, async (handle) => {
      try {
        const file = await handle.getFile();
        const added = await indexZip(file);
        if (added) stats.jars++;
      } catch (error) { stats.skipped++; }
    }, onProgress);

    // 1. mods 里的 jar
    const modsDir = await dirOrNull(rootHandle, "mods");
    if (modsDir) {
      const jars = [];
      for await (const [name, child] of modsDir.entries()) {
        if (child.kind === "file" && name.toLowerCase().endsWith(".jar")) jars.push(child);
      }
      await mapLimit(jars, 8, async (handle) => {
        try {
          const file = await handle.getFile();
          const added = await indexZip(file);
          if (added) stats.jars++;
        } catch (error) { stats.skipped++; }
      }, onProgress);
    }

    // 资源包可能通过 OptiFine CEM（optifine/cem/head_dragon.jem 等）重排实体贴图布局，
    // 例如 boss-refreshed 把 dragon.png 改成 1024x1024 的新布局；内置实体模型（龙首）
    // 仍按原版布局取 UV，这里保留一份资源包生效前的原版贴图作为别名供其兜底。
    for (const k of ["minecraft:entity/enderdragon/dragon"]) {
      const baseEntry = index.get(k);
      if (baseEntry) index.set(`${k}__vanilla`, baseEntry);
    }

    // 2 & 3. 资源包：根 resourcepacks + paxi/openloader。
    //    收集 zip 与文件夹包，按 options.txt 的启用顺序串行写入（靠后 = 优先级高 = 覆盖前者），
    //    这样编辑器显示的纹理与游戏内实际启用的材质包一致。无 options.txt 时回退为全部加载。
    const packCandidates = [];
    const rootPacks = await dirOrNull(rootHandle, "resourcepacks");
    if (rootPacks) await collectPacks(rootPacks, packCandidates);
    const config = await dirOrNull(rootHandle, "config");
    if (config) {
      const paxi = await dirOrNull(config, "paxi");
      const paxiPacks = paxi ? await dirOrNull(paxi, "resourcepacks") : null;
      if (paxiPacks) await collectPacks(paxiPacks, packCandidates);
      const openloader = await dirOrNull(config, "openloader");
      const openPacks = openloader ? await dirOrNull(openloader, "resources") : null;
      if (openPacks) await collectPacks(openPacks, packCandidates);
    }
    if (packCandidates.length) {
      const order = await readEnabledPackOrder(rootHandle);
      const ordered = sortPacksByOrder(packCandidates, order);
      if (ordered.length) await applyPacks(ordered, onProgress);
    }

    // 4. kubejs/assets（优先级最高，最后写入），以及 kubejs/data 的物品标签与 server_scripts 的标签事件
    const kubejs = await dirOrNull(rootHandle, "kubejs");
    const assetsDir = kubejs ? await dirOrNull(kubejs, "assets") : null;
    if (assetsDir) await scanAssetDir(assetsDir);
    if (kubejs) {
      const dataDir = await dirOrNull(kubejs, "data");
      if (dataDir) await scanDataDir(dataDir);
      const scriptsDir = await dirOrNull(kubejs, "server_scripts");
      if (scriptsDir) await collectTagScripts(scriptsDir);
    }

    // 5. 用户直接选了 assets 目录或某个资源包解压目录
    if (!assetsDir && !modsDir) {
      const looksLikeAssets = await probeAssetsDir(rootHandle);
      if (looksLikeAssets) await scanAssetDir(rootHandle);
    }

    // 6. 任务书目录
    const ftbquests = config ? await dirOrNull(config, "ftbquests") : null;
    const questsHandle = ftbquests ? await dirOrNull(ftbquests, "quests") : null;

    stats.textures = index.size;
    return { questsHandle, stats: { ...stats } };
  }

  async function probeAssetsDir(handle) {
    let i = 0;
    for await (const [, child] of handle.entries()) {
      if (child.kind === "directory") {
        const textures = await dirOrNull(child, "textures");
        if (textures) return true;
        if (++i > 6) break;
      }
    }
    return false;
  }

  // ------------------------------------------------------------------ 取图
  function blobUrl(k) {
    if (urlCache.has(k)) return urlCache.get(k);
    const task = (async () => {
      const entry = index.get(k);
      if (!entry) return null;
      try {
        if (entry.kind === "file") {
          const file = await entry.file.getFile();
          if (file instanceof Blob) return URL.createObjectURL(file);
          const buffer = await file.arrayBuffer();
          return URL.createObjectURL(new Blob([buffer], { type: "image/png" }));
        }
        const blob = await readZipEntry(entry);
        return blob ? URL.createObjectURL(blob) : null;
      } catch (error) {
        return null;
      }
    })();
    urlCache.set(k, task);
    return task;
  }

  // 读取纹理的 .mcmeta（带缓存），用于判断是否为动画/竖排精灵图
  function textureMeta(k) {
    if (!k) return Promise.resolve(null);
    if (metaCache.has(k)) return metaCache.get(k);
    const task = (async () => {
      let entry = metas.get(k);
      if (!entry) {
        const colon = k.indexOf(":");
        const path = colon >= 0 ? k.slice(colon + 1) : k;
        const realKey = metaByPath.get(path);
        if (realKey) entry = metas.get(realKey);
      }
      if (!entry) return null;
      try {
        return JSON.parse(await readText(entry));
      } catch (error) {
        return null;
      }
    })();
    metaCache.set(k, task);
    return task;
  }

  // ========================== 纯 JS APNG 编码器（无外部依赖，zlib 存储块） ==========================
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  function adler32(bytes) {
    let a = 1, b = 0;
    for (let i = 0; i < bytes.length; i++) { a = (a + bytes[i]) % 65521; b = (b + a) % 65521; }
    return ((b << 16) | a) >>> 0;
  }
  function u32be(a, o, v) { a[o] = (v >>> 24) & 255; a[o + 1] = (v >>> 16) & 255; a[o + 2] = (v >>> 8) & 255; a[o + 3] = v & 255; }
  function u16be(a, o, v) { a[o] = (v >>> 8) & 255; a[o + 1] = v & 255; }
  function u16le(a, o, v) { a[o] = v & 255; a[o + 1] = (v >>> 8) & 255; }
  function pngChunk(type, data) {
    const tb = new Uint8Array(type.length);
    for (let i = 0; i < type.length; i++) tb[i] = type.charCodeAt(i);
    const crcIn = new Uint8Array(tb.length + data.length);
    crcIn.set(tb, 0); crcIn.set(data, tb.length);
    const out = new Uint8Array(4 + tb.length + data.length + 4);
    u32be(out, 0, data.length);
    out.set(tb, 4);
    out.set(data, 4 + tb.length);
    u32be(out, 4 + tb.length + data.length, crc32(crcIn));
    return out;
  }
  function zlibStore(raw) {
    const parts = [];
    let off = 0;
    while (off < raw.length) {
      const len = Math.min(65535, raw.length - off);
      const fin = off + len >= raw.length ? 1 : 0;
      const block = new Uint8Array(5 + len);
      block[0] = fin;
      u16le(block, 1, len);
      u16le(block, 3, len ^ 0xffff);
      block.set(raw.subarray(off, off + len), 5);
      parts.push(block);
      off += len;
    }
    if (parts.length === 0) parts.push(new Uint8Array([1, 0, 0, 255, 255]));
    let total = 0; for (const p of parts) total += p.length;
    const out = new Uint8Array(2 + total + 4);
    out[0] = 0x78; out[1] = 0x01;
    let pos = 2; for (const p of parts) { out.set(p, pos); pos += p.length; }
    u32be(out, pos, adler32(raw));
    return out;
  }
  function filteredScanlines(frame, w, h) {
    const stride = w * 4;
    const out = new Uint8Array((stride + 1) * h);
    let p = 0;
    for (let y = 0; y < h; y++) {
      out[p++] = 0;
      out.set(frame.subarray(y * stride, y * stride + stride), p);
      p += stride;
    }
    return out;
  }
  // frames: Uint8Array[]（每帧 w*h*4 RGBA 整帧）；delays: ms[]；loops=0 无限循环
  function encodeAPNG(frames, w, h, delays, loops) {
    const n = frames.length;
    const chunks = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])];
    const ihdr = new Uint8Array(13);
    u32be(ihdr, 0, w); u32be(ihdr, 4, h);
    ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
    chunks.push(pngChunk("IHDR", ihdr));
    if (n > 1) {
      const actl = new Uint8Array(8);
      u32be(actl, 0, n); u32be(actl, 4, loops || 0);
      chunks.push(pngChunk("acTL", actl));
    }
    let seq = 0;
    for (let i = 0; i < n; i++) {
      const fctl = new Uint8Array(26);
      u32be(fctl, 0, seq++);
      u32be(fctl, 4, w); u32be(fctl, 8, h);
      u32be(fctl, 12, 0); u32be(fctl, 16, 0);
      const ms = delays[i] || 100;
      u16be(fctl, 20, ms); u16be(fctl, 22, 1000);
      fctl[24] = 0; fctl[25] = 0;
      chunks.push(pngChunk("fcTL", fctl));
      const z = zlibStore(filteredScanlines(frames[i], w, h));
      if (i === 0) chunks.push(pngChunk("IDAT", z));
      else {
        const fdat = new Uint8Array(4 + z.length);
        u32be(fdat, 0, seq++);
        fdat.set(z, 4);
        chunks.push(pngChunk("fdAT", fdat));
      }
    }
    chunks.push(pngChunk("IEND", new Uint8Array(0)));
    let total = 0; for (const c of chunks) total += c.length;
    const out = new Uint8Array(total);
    let pos = 0; for (const c of chunks) { out.set(c, pos); pos += c.length; }
    return out;
  }
  function bytesToBase64(bytes) {
    let bin = "";
    const CHUNK = 0x8000;
    for (let i = 0; i < bytes.length; i += CHUNK) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
    }
    return btoa(bin);
  }

  // 解析 mcmeta animation 为 [{index, delay(ms)}]
  function resolveAnimationFrames(anim, frameRows) {
    const ft = (typeof anim.frametime === "number" && anim.frametime > 0) ? anim.frametime : 1;
    const toMs = (ticks) => Math.max(1, Math.round(ticks * 50)); // 1 tick = 50ms
    const out = [];
    if (Array.isArray(anim.frames) && anim.frames.length) {
      for (const f of anim.frames) {
        let index, time;
        if (typeof f === "number") { index = f; time = ft; }
        else if (f && typeof f.index === "number") { index = f.index; time = (typeof f.time === "number" && f.time > 0) ? f.time : ft; }
        else continue;
        if (index >= 0 && index < frameRows) out.push({ index, delay: toMs(time) });
      }
    } else {
      for (let i = 0; i < frameRows; i++) out.push({ index: i, delay: toMs(ft) });
    }
    return out;
  }

  // 裁出首帧的静态 dataURL（动画退化/单帧时用）
  function cropFirstFrame(img, fw, fh) {
    try {
      const c = document.createElement("canvas");
      c.width = fw; c.height = fh;
      const cx = c.getContext && c.getContext("2d");
      if (!cx) return null;
      cx.imageSmoothingEnabled = false;
      cx.drawImage(img, 0, 0, fw, fh, 0, 0, fw, fh);
      return c.toDataURL("image/png");
    } catch (e) { return null; }
  }

  // 取"可直接显示"的纹理 URL：
  // - 普通纹理 = 原始 blobURL；
  // - 多帧动画纹理（带 mcmeta animation 的竖排精灵图）= 生成循环播放的 APNG dataURL，
  //   浏览器在 <img> / background-image 中原生播放；单帧或超大动画则退化为裁首帧的静态 dataURL。
  // 模型 UV 按首帧写，所以首帧 / APNG 的 UV 都仍然正确。
  const APNG_MAX_PIXELS = 4 * 1000 * 1000; // 总像素超此值退化为静态首帧，避免生成巨大 APNG
  function displayUrl(k) {
    if (!k) return Promise.resolve(null);
    if (displayCache.has(k)) return displayCache.get(k);
    const task = (async () => {
      const url = await blobUrl(k);
      if (!url) return null;
      const meta = await textureMeta(k);
      if (!meta || !meta.animation) return url;
      if (typeof document === "undefined" || typeof Image === "undefined" || typeof btoa === "undefined") return url;
      try {
        const img = await new Promise((resolve, reject) => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = () => reject(new Error("img load"));
          im.src = url;
        });
        const w = img.naturalWidth || img.width || 0;
        const h = img.naturalHeight || img.height || 0;
        const anim = meta.animation || {};
        const fw = anim.width || w;
        const fh = anim.height || w;
        if (!w || !fw || !fh || h < fh) return url; // 非竖排，直接用原图
        const frameRows = Math.floor(h / fh);
        const list = resolveAnimationFrames(anim, frameRows);
        if (list.length <= 1) return cropFirstFrame(img, fw, fh) || url;
        if (fw * fh * list.length > APNG_MAX_PIXELS) return cropFirstFrame(img, fw, fh) || url;
        const fcanvas = document.createElement("canvas");
        fcanvas.width = fw; fcanvas.height = fh;
        const fctx = fcanvas.getContext && fcanvas.getContext("2d");
        if (!fctx) return cropFirstFrame(img, fw, fh) || url;
        fctx.imageSmoothingEnabled = false;
        const frames = [];
        const delays = [];
        for (const fr of list) {
          fctx.clearRect(0, 0, fw, fh);
          fctx.drawImage(img, 0, fr.index * fh, fw, fh, 0, 0, fw, fh);
          frames.push(new Uint8Array(fctx.getImageData(0, 0, fw, fh).data));
          delays.push(fr.delay);
        }
        const png = encodeAPNG(frames, fw, fh, delays, 0);
        return "data:image/png;base64," + bytesToBase64(png);
      } catch (error) {
        return url;
      }
    })();
    displayCache.set(k, task);
    return task;
  }

  // ------------------------------------------------------------------ 物品标签
  // 解析 kubejs ServerEvents.tags('item', event => ...) 里的 event.get('tag').add('item') / .remove(...)
  function appendTagScriptBody(body, defs) {
    const ensure = (tag) => {
      const k = String(tag).replace(/^#/, "").toLowerCase();
      if (!k) return null;
      let list = defs.get(k);
      if (!list) { list = []; defs.set(k, list); }
      return list;
    };
    const modify = (tag, op, item) => {
      const list = ensure(tag);
      const id = String(item || "").trim();
      if (!list || !id) return;
      if (op === "add") {
        if (!list.includes(id)) list.push(id);
      } else {
        const index = list.indexOf(id);
        if (index >= 0) list.splice(index, 1);
      }
    };
    let match;
    const chainRe = /event\.get\(\s*['"]([^'"]+)['"]\s*\)/g;
    while ((match = chainRe.exec(body))) {
      const tag = match[1];
      const from = match.index + match[0].length;
      const nextEvent = body.indexOf("event.", from);
      const segment = body.slice(from, nextEvent >= 0 ? nextEvent : body.length);
      const opRe = /\.(add|remove)\(\s*['"]([^'"]+)['"]\s*\)/g;
      let op;
      while ((op = opRe.exec(segment))) modify(tag, op[1], op[2]);
    }
    const directRe = /event\.(add|remove)\(\s*['"]([^'"]+)['"]\s*,\s*(\[[^\]]*\]|['"][^'"]+['"])\s*\)/g;
    while ((match = directRe.exec(body))) {
      const op = match[1];
      const tag = match[2];
      const raw = match[3];
      if (raw.startsWith("[")) {
        const itemRe = /['"]([^'"]+)['"]/g;
        let item;
        while ((item = itemRe.exec(raw))) modify(tag, op, item[1]);
      } else {
        modify(tag, op, raw.slice(1, -1));
      }
    }
  }

  function applyTagScript(text, defs) {
    // 去掉行注释与块注释，避免把注释里的示例 event.get(...) 当成有效调用
    const cleaned = text
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .split(/\r?\n/)
      .map((line) => line.replace(/(^|[^:])\/\/.*$/, "$1"))
      .join("\n");
    const marks = [];
    const blockRe = /ServerEvents\.[A-Za-z]+\(/g;
    let match;
    while ((match = blockRe.exec(cleaned))) {
      const isItem = /^ServerEvents\.tags\(\s*['"]item['"]/.test(cleaned.slice(match.index, match.index + 80));
      marks.push({ start: match.index, isItem });
    }
    const bodies = [];
    for (let i = 0; i < marks.length; i++) {
      if (!marks[i].isItem) continue;
      const end = i + 1 < marks.length ? marks[i + 1].start : cleaned.length;
      bodies.push(cleaned.slice(marks[i].start, end));
      appendTagScriptBody(cleaned.slice(marks[i].start, end), defs);
    }
    // event.removeAllTagsFrom('item')：把该物品从所有标签中移除
    const removed = [];
    const remRe = /event\.removeAllTagsFrom\(\s*['"]([^'"]+)['"]\s*\)/g;
    const itemText = bodies.join("\n");
    while ((match = remRe.exec(itemText))) removed.push(match[1].trim());
    if (removed.length) {
      for (const list of defs.values()) {
        for (const id of removed) {
          const index = list.indexOf(id);
          if (index >= 0) list.splice(index, 1);
        }
      }
    }
  }

  // 汇总 jar / kubejs 数据包里的 data/<ns>/tags/items 以及 kubejs server_scripts 的增删，
  // 返回 { "ns:tag": [物品id, ...] }，嵌套的 #标签 引用会递归展开。
  async function readItemTags() {
    if (tagTablePromise) return tagTablePromise;
    tagTablePromise = (async () => {
      const defs = new Map();
      for (const [tag, entries] of itemTags) {
        const list = [];
        for (const entry of entries) {
          let json;
          try {
            json = JSON.parse(await readText(entry));
          } catch (error) {
            continue;
          }
          if (!json || typeof json !== "object") continue;
          const values = Array.isArray(json.values)
            ? json.values
            : typeof json.values === "string" ? [json.values]
              : Array.isArray(json) ? json : [];
          if (json.replace === true) list.length = 0;
          for (const value of values) {
            const id = typeof value === "string"
              ? value
              : (value && typeof value === "object" && value.id ? String(value.id) : "");
            if (id && !list.includes(id)) list.push(id);
          }
        }
        if (list.length) defs.set(tag, list);
      }
      for (const entry of tagScriptFiles) {
        let text = "";
        try {
          text = await readText(entry);
        } catch (error) {
          continue;
        }
        applyTagScript(text, defs);
      }
      const expanded = new Map();
      const expand = (tag, stack) => {
        const k = String(tag).replace(/^#/, "").toLowerCase();
        if (!k) return [];
        if (expanded.has(k)) return expanded.get(k);
        if (stack.has(k)) return [];
        const out = [];
        const push = (id) => { if (id && !out.includes(id)) out.push(id); };
        stack.add(k);
        for (const value of defs.get(k) || []) {
          if (typeof value === "string" && value.startsWith("#")) {
            for (const nested of expand(value, stack)) push(nested);
          } else {
            push(value);
          }
        }
        stack.delete(k);
        expanded.set(k, out);
        return out;
      };
      const table = {};
      for (const tag of defs.keys()) table[tag] = expand(tag, new Set());
      return table;
    })();
    return tagTablePromise;
  }

  // ------------------------------------------------------------------ 语言文件
  // 合并所有已索引的 assets/<ns>/lang/<locale>.json（模组 jar + 资源包 + kubejs），
  // 供物品中文名查询；缺中文的模组可再用 en_us 兜底。
  async function readLangTable(locale) {
    const out = {};
    const loc = String(locale || "zh_cn").toLowerCase();
    const tasks = [];
    for (const [k, entries] of langs) {
      if (!k.endsWith(`:${loc}`)) continue;
      for (const entry of entries) tasks.push(entry);
    }
    // 并发读取但按索引顺序合并，保证"后加载的资源包覆盖前面的模组"
    const results = await Promise.all(tasks.map(async (entry) => {
      try {
        return JSON.parse(await readText(entry));
      } catch (error) {
        return null;
      }
    }));
    for (const json of results) {
      if (json && typeof json === "object") Object.assign(out, json);
    }
    return out;
  }

  root.MCResources = { index, stats, key, parseRef, has, resolveKey, scanRoot, indexZip, blobUrl, itemTexture, itemLayers, modelData, geoData, readObj, textureMeta, displayUrl, readLangTable, readItemTags };
})(typeof window !== "undefined" ? window : globalThis);
