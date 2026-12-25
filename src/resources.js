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
  const advancements = new Map(); // "ns:path" -> 进度 json 来源（jar 与 kubejs/data），用于取进度任务图标
  const advancementIconCache = new Map(); // "ns:path" -> {id, nbt}|null，已解析的进度显示图标
  const advancementIconTasks = new Map(); // "ns:path" -> Promise，避免重复读取同一进度
  const tagScriptFiles = [];   // kubejs/server_scripts 下的 js 来源，解析其中的标签增删
  let tagTablePromise = null;  // readItemTags() 的缓存
  const metaByPath = new Map();// mcmeta 纹理路径 -> key，用于命名空间笔误兜底
  const kubejsItemTextures = new Map(); // "kubejs:物品名" -> startup_scripts 里 .texture("ns:path") 指定的贴图 key
  const simplehatsDyeColors = new Map(); // "simplehats:帽子名" -> config/simplehats.json 中的默认可染色 [r,g,b]
  const missingTextures = new Set();    // 实际取图时缺失的纹理 key，供诊断
  const untintedItems = new Set();      // 模型带 tintindex 但未命中染色规则（按原版默认白色）的物品，供诊断
  const modelWarnings = new Set();      // 模型解析诊断：贴图歧义、未知内置父模型等
  let geoNameIndex = null;              // geos 的 basename 索引（懒构建），避免每个平面物品都线性扫 geo 表
  let itemIdCache = null;               // 物品选择器用的可选物品 id 列表（懒构建）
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

  // 严格按 namespace:path 精确查找；按 Minecraft 规则，缺命名空间时默认归到 minecraft。
  // 绝不跨命名空间按路径兜底（否则 minecraft:shield 会串到 kubejs:item/shield）。
  function resolveKey(k) {
    if (!k) return "";
    if (index.has(k)) return k;
    if (k.indexOf(":") < 0) return `minecraft:${k}`;
    return k;
  }

  // 收集可选的物品 id，供任务/奖励编辑器的物品选择器使用：
  // 物品/方块模型、物品贴图以及 KubeJS 虚拟模型里出现过的物品。
  function listItemIds() {
    if (itemIdCache) return itemIdCache;
    const set = new Set();
    const addKey = (keyText, allowBlock) => {
      const match = /^([^:]+):(item|block)\/(.+)$/.exec(keyText);
      if (!match) return;
      if (match[2] === "block" && !allowBlock) return;
      set.add(`${match[1]}:${match[3]}`);
    };
    for (const k of models.keys()) addKey(k, true);
    for (const k of index.keys()) addKey(k, false);
    for (const id of kubejsItemTextures.keys()) set.add(id);
    itemIdCache = [...set].sort();
    return itemIdCache;
  }

  // 判断物品 id 是否对应整合包中实际存在的物品（用于过滤标签里未安装模组的条目，
  // 对齐游戏内标签只会绑定已注册物品的行为）
  function itemExists(itemId) {
    const text = String(itemId || "").trim().toLowerCase();
    if (!text || text.startsWith("#") || text.startsWith("itemfilters:")) return false;
    const colon = text.indexOf(":");
    const ns = colon >= 0 ? text.slice(0, colon) : "minecraft";
    const name = colon >= 0 ? text.slice(colon + 1) : text;
    if (!name) return false;
    if (index.has(key(ns, `item/${name}`)) || index.has(key(ns, `block/${name}`))) return true;
    if (models.has(key(ns, `item/${name}`)) || models.has(key(ns, `block/${name}`))) return true;
    if (ns === "kubejs" && kubejsVirtualModel(ns, `item/${name}`)) return true;
    return false;
  }

  // 仅用于整合包迁移遗留的显式引用（如 FTB Quests 的装饰图仍写着 rad2:，实际文件在 rad3:），
  // 精确查找失败后才按路径兜底；物品模型/贴图查找不要走这里。
  function resolveLegacyKey(k) {
    const exact = resolveKey(k);
    if (!exact || index.has(exact)) return exact;
    const colon = exact.indexOf(":");
    const path = colon >= 0 ? exact.slice(colon + 1) : exact;
    return byPath.get(path) || exact;
  }

  // ------------------------------------------------------------------ zip 读取
  // depth 用于嵌套 jar（部分模组把真正的资源打进 META-INF/<x>.jar 再套一层，
  // 如 touhou_little_maid_spell 的 all.jar）：读取内层 jar 后递归索引。
  async function indexZip(zipFile, depth = 0) {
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
    let nestedJars = 0;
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

      // 模组 jar 内置的资源包（packs/<名称>/assets/...）是否启用取决于玩家的资源包设置，
      // 默认多为关闭；若索引进来会覆盖模组本体资源（例如 ancient_aether 的内置包
      // 把 aether 的鸟蛋模型换成立体蛋），这里整体跳过。
      if (/^packs\//i.test(name)) {
        p += 46 + nameLen + extraLen + commentLen;
        continue;
      }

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
      } else if (/\.jar$/i.test(name) && depth < 2 && nestedJars < 8
        && (/^META-INF\/.+\.jar$/i.test(name) || /^[^/]+\.jar$/i.test(name))) {
        // 一体化 / 模块化 jar（如 touhou_little_maid_spell 的 all.jar）把真正带资源的 jar
        // 打包在 META-INF 下：读出内层 jar 按同一套 zip 流程递归索引，避免整模组图标缺失。
        const blob = await readZipEntry({ zipFile, method, compSize, localOffset, mime: "application/java-archive" });
        nestedJars++;
        if (blob) {
          added += await indexZip({ size: blob.size, slice: (a, b) => blob.slice(a, b) }, depth + 1);
        }
      } else if (name.endsWith(".json")) {
        const langMatch = name.match(/assets\/([^/]+)\/lang\/([a-z]{2}(?:_[a-z]{2,})?)\.json$/i);
        if (langMatch) {
          pushLang(`${langMatch[1].toLowerCase()}:${langMatch[2].toLowerCase()}`,
            { kind: "zip", zipFile, method, compSize, localOffset });
        } else {
          const advMatch = name.match(/^data\/([^/]+)\/advancements?\/(.+)\.json$/i);
          const tagMatch = name.match(/^data\/([^/]+)\/tags\/items\/(.+)\.json$/i);
          if (advMatch) {
            advancements.set(`${advMatch[1].toLowerCase()}:${advMatch[2].toLowerCase()}`,
              { kind: "zip", zipFile, method, compSize, localOffset, mime: "application/json" });
          } else if (tagMatch) {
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
    if (entry.kind === "embedded") return entry.text || "";
    const blob = entry.kind === "file"
      ? await entry.file.getFile()
      : await readZipEntry(entry);
    return blob ? blob.text() : "";
  }

  // 注册内置兜底资源（已从整合包移除、但任务书仍引用的模组物品模型/贴图）。
  // 只在整合包自身没有同名资源时补齐，避免覆盖本地资源。
  function registerEmbeddedAssets() {
    const emb = root.MC_EMBEDDED_ASSETS;
    if (!emb || typeof emb !== "object") return;
    for (const [k, json] of Object.entries(emb.models || {})) {
      if (!models.has(k)) {
        const text = typeof json === "string" ? json : JSON.stringify(json);
        models.set(k, { kind: "embedded", text });
      }
    }
    for (const [k, url] of Object.entries(emb.textures || {})) {
      if (!index.has(k) && typeof url === "string") index.set(k, { kind: "embedded", url });
    }
  }

  // ------------------------------------------------------------------ 物品模型
  // KubeJS 用 event.create() 动态注册的物品没有静态模型 json：
  // 依 .texture("ns:path") 映射 / 默认 kubejs:item/<name> / rad3:misc/marks 显式兜底合成虚拟 item/generated，
  // 让 itemTexture、itemLayerSpecs 与 MCModel3D 都走标准模型链路。
  function kubejsVirtualModel(ns, modelPath) {
    if (String(ns).toLowerCase() !== "kubejs") return null;
    const m = /^(?:item|block)\/(.+)$/i.exec(String(modelPath));
    if (!m) return null;
    const name = m[1].toLowerCase();
    const candidates = [];
    const mapped = kubejsItemTextures.get(`kubejs:${name}`);
    if (mapped) candidates.push(mapped);
    candidates.push(key("kubejs", `item/${name}`));
    // 整合包显式规则：kubejs:mark_* 的注册脚本已被注释掉，贴图放在 rad3 资源包的 misc/marks/ 下
    if (name.startsWith("mark_")) candidates.push(key("rad3", `misc/marks/${name}`));
    for (const texKey of candidates) {
      if (!index.has(texKey)) continue;
      const json = { parent: "item/generated", textures: { layer0: texKey } };
      return {
        found: true,
        builtin: "minecraft:builtin/generated",
        textures: { layer0: texKey },
        elements: undefined,
        display: {},
        textureSize: null,
        loader: "",
        clipsTexture: "",
        objModel: "",
        flipV: false,
        modelTransform: null,
        layers: [json],
      };
    }
    return null;
  }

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
      if (!entry) {
        const virtual = kubejsVirtualModel(ns, modelPath);
        return virtual || empty;
      }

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
      // gui 自身也可以带 textures（如 lethality 的武器把 GUI 专用贴图写在 perspectives.gui 里），
      // 因此跟随 parent 之后还要把 gui 的贴图合并进来。
      if (json.loader === "forge:separate_transforms") {
        const gui = json.perspectives && typeof json.perspectives.gui === "object" ? json.perspectives.gui : null;
        const guiRef = gui && typeof gui.parent === "string" ? gui.parent : "";
        const guiTextures = gui && gui.textures && typeof gui.textures === "object" ? gui.textures : {};
        const sub = (guiRef ? await follow(guiRef) : null) || (await follow(json.base && json.base.parent));
        if (sub || Object.keys(guiTextures).length) {
          return {
            ...(sub || {}),
            found: true,
            // 跟不到父模型时（item/generated、item/handheld 等内置模型没有 json），
            // gui.parent 本身就是该视角使用的内置父模型
            builtin: (sub && sub.builtin) || guiRef || result.builtin,
            textures: { ...result.textures, ...((sub && sub.textures) || {}), ...guiTextures },
            elements: sub ? sub.elements : undefined,
            display: { ...result.display, ...((sub && sub.display) || {}) },
            textureSize: (sub && sub.textureSize) || result.textureSize,
            loader: "",
            layers: [...result.layers, ...((sub && sub.layers) || [])],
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
              // 流体贴图单独记录：textures.fluid 槽留给父模型提供的液体遮罩
              // （forge:item/mask/bucket_fluid*），避免把流体图当遮罩用。
              result.fluidTexture = resolveKey(k);
              if (!result.textures.fluid) result.textures.fluid = k;
              break;
            }
          }
        }
        return result;
      }

      // BloodMagic 符印持有（loader: bloodmagic:loader_holding）的 loader 只负责给基础模型加 NBT 覆盖层，
      // 无 NBT 的默认图标就是 item/<name>_base 的生成物品模型（见 SigilHoldingBakedModel.baseModel）
      if (result.loader === "bloodmagic:loader_holding" && !Object.keys(result.textures || {}).length) {
        const baseName = modelPath.replace(/^(item|block)\//i, "") + "_base";
        const sub = await follow(`${ns}:item/${baseName}`);
        if (sub) {
          return {
            ...sub,
            display: { ...result.display, ...(sub.display || {}) },
            layers: [...result.layers, ...(sub.layers || [])],
          };
        }
      }

      return result;
    })();
    modelCache.set(cacheKey, task);
    return task;
  }

  // ------------------------------------------------------------------ GeckoLib geo 模型
  // builtin/entity 物品的真实几何体在 assets/<ns>/geo/<name>.geo.json（Bedrock 格式）。
  // 找不到同名文件时，退回命名空间内任意路径以 name 结尾的 geo（如 geo/armor/boots.geo.json）。
  function geoBoneIndex() {
    if (geoNameIndex) return geoNameIndex;
    geoNameIndex = new Map();
    for (const [k, entry] of geos) {
      const colon = k.indexOf(":");
      if (colon < 0) continue;
      const base = k.slice(colon + 1).split("/").pop();
      const mk = `${k.slice(0, colon)}:${base}`;
      if (!geoNameIndex.has(mk)) geoNameIndex.set(mk, entry);
    }
    return geoNameIndex;
  }

  // Bedrock geometry 允许用 children 嵌套骨骼；摊平成带 parent 名的扁平列表，
  // 与直接写 parent 字段的格式统一，后续才能累积父骨骼的 pivot/rotation。
  function flattenGeoBones(bones, parentName = "") {
    const out = [];
    for (const raw of Array.isArray(bones) ? bones : []) {
      if (!raw || typeof raw !== "object") continue;
      const children = Array.isArray(raw.children) ? raw.children : null;
      const bone = { ...raw };
      delete bone.children;
      const parent = raw.parent || parentName;
      if (parent) bone.parent = parent;
      out.push(bone);
      if (children) out.push(...flattenGeoBones(children, raw.name || ""));
    }
    return out;
  }

  function geoData(ns, name) {
    const cacheKey = `geo:${key(ns, name)}`;
    const cached = geoCache.get(cacheKey);
    if (cached) return cached;
    const task = (async () => {
      let entry = geos.get(key(ns, name));
      if (!entry) entry = geoBoneIndex().get(key(ns, name));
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
        bones: flattenGeoBones(geom.bones),
      };
    })();
    geoCache.set(cacheKey, task);
    return task;
  }

  // ------------------------------------------------------------------ 染色（ItemColors / BlockColors）
  // 颜色值为 [r, g, b]；返回 null 表示按原版默认白色（不染色）。
  // 平面 item/generated 的 layerN 在 1.20.1 里 tintindex 就是层号（见原版 ItemModelGenerator）。
  function rgbOf(v) {
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  const GRASS_TINT = [124, 189, 107];   // GrassColor.get(0.5, 1.0) 平原草地色 #7CBD6B
  const FOLIAGE_TINT = [72, 181, 24];   // BlockColors 无坐标时 FoliageColor 默认色 #48B518
  const POTION_TINT = [56, 93, 198];    // PotionUtils 默认药水色 #385DC6（水瓶）
  // 1.20.1 原版 MobEffect 颜色（PotionUtils 按效果色计算药水色），及常见模组效果别名
  const POTION_EFFECT_COLORS = {
    water: 0x385DC6, awkward: 0x385DC6, mundane: 0x385DC6, thick: 0x385DC6,
    night_vision: 0xC2FF5A,
    invisibility: 0x7F8392,
    leaping: 0x22FF4C, jump_boost: 0x22FF4C,
    fire_resistance: 0xE49A3A,
    swiftness: 0x7CAFC6, speed: 0x7CAFC6,
    slowness: 0x5A6C81,
    turtle_master: 0x769420,
    water_breathing: 0x98DAC0,
    healing: 0xF82423, instant_health: 0xF82423,
    harming: 0x430A09, instant_damage: 0x430A09,
    poison: 0x87A363,
    regeneration: 0xCD5CAB,
    strength: 0x932423,
    weakness: 0x484D48,
    luck: 0x339900,
    slow_falling: 0xF7F7AD,
    absorption: 0x2552A5,
    resistance: 0x99453A, damage_resistance: 0x99453A,
    haste: 0xD9C043, dig_speed: 0xD9C043,
    glowing: 0x94A061, glow: 0x94A061, luminous: 0x94A061,
    danger_sight: 0x94A061,
    mana_regen_potion: 0x35C7FF, mana_regen: 0x35C7FF,
  };
  const LEATHER_TINT = [160, 101, 64];  // LeatherArmorItem 默认皮革色 #A06540
  const ARS_ARMOR_TINT = [137, 50, 184]; // DyeColor.PURPLE #8932B8（Ars Nouveau 护甲默认色）
  const AIRCRAFT_TINT = [236, 200, 140]; // Immersive Aircraft 默认帆布色 #ECC88C

  // 刷怪蛋双色：原版取自 1.20.1 SpawnEggItem 注册表，模组条目取自对应模组源码（ForgeSpawnEggItem 构造参数）
  const SPAWN_EGG_COLORS = {
    allay_spawn_egg: [56063, 44543],
    axolotl_spawn_egg: [16499171, 10890612],
    bat_spawn_egg: [4996656, 986895],
    bee_spawn_egg: [15582019, 4400155],
    blaze_spawn_egg: [16167425, 16775294],
    cat_spawn_egg: [15714446, 9794134],
    camel_spawn_egg: [16565097, 13341495],
    cave_spider_spawn_egg: [803406, 11013646],
    chicken_spawn_egg: [0xA1A1A1, 0xFF0000],
    cod_spawn_egg: [12691306, 15058059],
    cow_spawn_egg: [4470310, 0xA1A1A1],
    creeper_spawn_egg: [894731, 0],
    dolphin_spawn_egg: [2243405, 0xF9F9F9],
    donkey_spawn_egg: [5457209, 8811878],
    drowned_spawn_egg: [9433559, 7969893],
    elder_guardian_spawn_egg: [13552826, 7632531],
    ender_dragon_spawn_egg: [0x1C1C1C, 14711290],
    enderman_spawn_egg: [0x161616, 0],
    endermite_spawn_egg: [0x161616, 0x6E6E6E],
    evoker_spawn_egg: [0x959B9B, 1973274],
    fox_spawn_egg: [14005919, 13396256],
    frog_spawn_egg: [13661252, 0xFFC77C],
    ghast_spawn_egg: [0xF9F9F9, 0xBCBCBC],
    glow_squid_spawn_egg: [611926, 8778172],
    goat_spawn_egg: [10851452, 5589310],
    guardian_spawn_egg: [5931634, 15826224],
    hoglin_spawn_egg: [13004373, 6251620],
    horse_spawn_egg: [12623485, 0xEEE500],
    husk_spawn_egg: [7958625, 15125652],
    iron_golem_spawn_egg: [14405058, 7643954],
    llama_spawn_egg: [12623485, 10051392],
    magma_cube_spawn_egg: [0x340000, 0xFCFC00],
    mooshroom_spawn_egg: [10489616, 0xB7B7B7],
    mule_spawn_egg: [1769984, 5321501],
    ocelot_spawn_egg: [15720061, 5653556],
    panda_spawn_egg: [0xE7E7E7, 0x1B1B22],
    parrot_spawn_egg: [894731, 0xFF0000],
    phantom_spawn_egg: [4411786, 0x88FF00],
    pig_spawn_egg: [15771042, 14377823],
    piglin_spawn_egg: [10051392, 16380836],
    piglin_brute_spawn_egg: [5843472, 16380836],
    pillager_spawn_egg: [5451574, 0x959B9B],
    polar_bear_spawn_egg: [0xEEEEDE, 14014157],
    pufferfish_spawn_egg: [16167425, 3654642],
    rabbit_spawn_egg: [10051392, 7555121],
    ravager_spawn_egg: [7697520, 5984329],
    salmon_spawn_egg: [10489616, 951412],
    sheep_spawn_egg: [0xE7E7E7, 0xFFB5B5],
    shulker_spawn_egg: [9725844, 5060690],
    silverfish_spawn_egg: [0x6E6E6E, 0x303030],
    skeleton_spawn_egg: [0xC1C1C1, 0x494949],
    skeleton_horse_spawn_egg: [6842447, 15066584],
    slime_spawn_egg: [5349438, 8306542],
    sniffer_spawn_egg: [8855049, 2468720],
    snow_golem_spawn_egg: [14283506, 8496292],
    spider_spawn_egg: [3419431, 11013646],
    squid_spawn_egg: [2243405, 7375001],
    stray_spawn_egg: [0x617677, 0xDDEAEA],
    strider_spawn_egg: [10236982, 0x4D494D],
    tadpole_spawn_egg: [7164733, 1444352],
    trader_llama_spawn_egg: [15377456, 4547222],
    tropical_fish_spawn_egg: [15690005, 0xFFF9EF],
    turtle_spawn_egg: [0xE7E7E7, 44975],
    vex_spawn_egg: [8032420, 15265265],
    villager_spawn_egg: [5651507, 12422002],
    vindicator_spawn_egg: [0x959B9B, 2580065],
    wandering_trader_spawn_egg: [4547222, 15377456],
    warden_spawn_egg: [1001033, 3790560],
    witch_spawn_egg: [0x340000, 5349438],
    wither_spawn_egg: [0x141414, 5075616],
    wither_skeleton_spawn_egg: [0x141414, 0x474D4D],
    wolf_spawn_egg: [0xD7D3D3, 13545366],
    zoglin_spawn_egg: [13004373, 0xE6E6E6],
    zombie_spawn_egg: [44975, 7969893],
    zombie_horse_spawn_egg: [3232308, 9945732],
    zombie_villager_spawn_egg: [5651507, 7969893],
    zombified_piglin_spawn_egg: [15373203, 5009705],
    // 模组刷怪蛋（ForgeSpawnEggItem 构造参数）
    aerwhale_spawn_egg: [12642301, 8887978],
    zephyr_spawn_egg: [0xDFDFDF, 10080232],
    forgotten_spawn_egg: [5393733, 9502615],
    forgotten_guardian_spawn_egg: [8126397, 3170136],
    dodomeki_spawn_egg: [0x242121, 11775147],
    goblin_trader_spawn_egg: [5089092, 3239773],
    vein_goblin_trader_spawn_egg: [15964206, 16014111],
    guard_spawn_egg: [5651507, 0x959B9B],
  };

  // 原版方块物品的群系染色（ItemColors 注册表里对应的 ItemColor）
  const VANILLA_BLOCK_TINTS = {
    grass_block: GRASS_TINT,
    grass: GRASS_TINT,
    fern: GRASS_TINT,
    tall_grass: GRASS_TINT,
    large_fern: GRASS_TINT,
    oak_leaves: FOLIAGE_TINT,
    jungle_leaves: FOLIAGE_TINT,
    acacia_leaves: FOLIAGE_TINT,
    dark_oak_leaves: FOLIAGE_TINT,
    vine: FOLIAGE_TINT,
    spruce_leaves: [97, 153, 97],       // FoliageColor.getEvergreenColor() #619961
    birch_leaves: [128, 167, 85],       // FoliageColor.getBirchColor() #80A755
    mangrove_leaves: [146, 198, 72],    // FoliageColor.getMangroveColor() #92C648
    lily_pad: [113, 195, 92],           // BlockColors 7455580 #71C35C
  };

  // Aether / Aether Redux / Deep Aether / Ancient Aether 的植物与草方块 ItemColor
  // （取自 Aether Redux ReduxColors.itemColors：[tintindex, color]，其余 tintindex 不染）
  const AETHER_TINTS = {
    "aether:aether_grass_block": [1, 11401668],
    "aether:white_flower": [1, 11401668],
    "aether:purple_flower": [1, 11401668],
    // 鸟蛋：蛋壳层（layer0）按种类染色，斑点层（layer1）不染，颜色取自 MoaEggItem 构造参数
    "aether:blue_moa_egg": [0, 7829503],     // 0x7777FF
    "aether:white_moa_egg": [0, 16777215],   // 0xFFFFFF
    "aether:black_moa_egg": [0, 2236962],    // 0x222222
    "aether_redux:blighted_aether_grass_block": [1, 12496613],
    "aether_redux:short_aether_grass": [0, 11401668],
    "aether_redux:splitfern": [0, 11401668],
    "aether_redux:flareblossom": [1, 11401668],
    "aether_redux:infernia": [1, 11401668],
    "aether_redux:luxweed": [1, 12496613],
    "aether_redux:wyndsprouts": [1, 11401668],
    "aether_redux:skysprouts": [1, 12582892],
    "aether_redux:xaelia_patch": [1, 12582892],
    "aether_redux:aurum": [1, 16772502],
    "aether_redux:zyatrix": [1, 16774563],
    "aether_redux:iridia": [1, 12582892],
    "aether_redux:daggerbloom": [1, 12582892],
    "aether_redux:theratip": [1, 14155724],
    "aether_redux:lumina": [1, 13432831],
    "aether_redux:spirolyctil": [1, 12496613],
    "aether_redux:blightshade": [1, 12496613],
    "ancient_aether:sky_grass": [0, 11401668],
    "ancient_aether:wynd_thistle": [1, 13364478],
    "ancient_aether:sky_blues": [1, 11401668],
    "ancient_aether:sunset_rose": [1, 11401668],
    "ancient_aether:elevetia": [1, 12707530],
    "deep_aether:radiant_orchid": [1, 13631473],
    "deep_aether:aerlavender": [1, 12905936],
    "deep_aether:tall_aerlavender": [1, 12905936],
    "deep_aether:feather_grass": [1, 13565949],
    "deep_aether:tall_feather_grass": [1, 13565949],
    "deep_aether:sky_tulips": [1, 11401668],
    "deep_aether:iaspove": [1, 11401668],
    "deep_aether:golden_aspess": [1, 11401668],
    "deep_aether:echaisy": [1, 11401668],
  };

  // 把 SNBT 数字节点/字符串数字统一转成 number；取不到返回 null
  function nbtNum(v) {
    if (v && typeof v === "object" && v.__snbt === "number") {
      const n = Number(v.value);
      return Number.isFinite(n) ? n : null;
    }
    if (typeof v === "number") return Number.isFinite(v) ? v : null;
    if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
    return null;
  }

  // 从物品 NBT/components 里取药水 id（1.20.1 的 Potion 字段或 1.20.5+ 的 potion_contents）
  function nbtPotionRef(nbt) {
    if (!nbt || typeof nbt !== "object") return "";
    let p = nbt.Potion ?? nbt.potion;
    if (!p && nbt["minecraft:potion_contents"] && typeof nbt["minecraft:potion_contents"] === "object") {
      p = nbt["minecraft:potion_contents"].potion ?? nbt["minecraft:potion_contents"].Potion;
    }
    return typeof p === "string" ? p.trim() : "";
  }

  // 药水基础效果名（去掉 long_/strong_/extended_/... 等时长/等级前缀后缀）
  function potionBaseName(potionId) {
    let name = String(potionId || "").toLowerCase().trim();
    if (name.includes(":")) name = name.slice(name.indexOf(":") + 1);
    name = name.replace(/^(extended_|long_|strong_|powerful_|short_|super_|supportive_)+/, "");
    name = name.replace(/(_long|_strong|_extended|_powerful|_short|_super)$/, "");
    return name;
  }

  // 未收录效果色的模组药水：按基础效果名生成稳定的彩色（同基础效果的不同时长/等级同色）
  function fallbackPotionColor(name) {
    let hash = 2166136261;
    for (let i = 0; i < name.length; i++) {
      hash ^= name.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    const hue = (hash % 360) / 360;
    const s = 0.55;
    const v = 0.78;
    const h6 = hue * 6;
    const i = Math.floor(h6);
    const f = h6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);
    let r;
    let g;
    let b;
    switch (i % 6) {
      case 0: [r, g, b] = [v, t, p]; break;
      case 1: [r, g, b] = [q, v, p]; break;
      case 2: [r, g, b] = [p, v, t]; break;
      case 3: [r, g, b] = [p, q, v]; break;
      case 4: [r, g, b] = [t, p, v]; break;
      default: [r, g, b] = [v, p, q];
    }
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  }

  // 药水 id -> [r,g,b]；未知模组药水用确定性配色并记录诊断（不再全部显示成水瓶蓝）
  function potionColor(potionId) {
    const base = potionBaseName(potionId);
    if (!base) return POTION_TINT;
    if (Object.prototype.hasOwnProperty.call(POTION_EFFECT_COLORS, base)) return rgbOf(POTION_EFFECT_COLORS[base]);
    modelWarnings.add(`unknown-potion-color:${base}`);
    return fallbackPotionColor(base);
  }

  // 物品 NBT 指定的药水色：CustomPotionColor 优先，否则按 Potion 效果色；无 NBT 返回 null
  function nbtPotionTint(nbt) {
    if (!nbt || typeof nbt !== "object") return null;
    const custom = nbtNum(nbt.CustomPotionColor ?? nbt.custom_potion_color);
    if (custom != null) return rgbOf(custom & 0xFFFFFF);
    const ref = nbtPotionRef(nbt);
    return ref ? potionColor(ref) : null;
  }

  function itemTint(itemId, tintIndex = 0, nbt = null) {
    const id = String(itemId || "").toLowerCase();
    const colon = id.indexOf(":");
    const ns = colon >= 0 ? id.slice(0, colon) : "minecraft";
    const name = colon >= 0 ? id.slice(colon + 1) : id;
    const idx = Number(tintIndex) || 0;
    const tag = nbt && typeof nbt === "object" ? nbt : null;

    // 刷怪蛋：layer0 染主色、layer1 染次色；通用 spawn_egg 可从 EntityTag.id 推出对应蛋色
    if (name.endsWith("_spawn_egg")) {
      const egg = SPAWN_EGG_COLORS[name];
      if (egg) return idx <= 1 ? rgbOf(egg[idx]) : null;
    }
    if (name === "spawn_egg" && idx <= 1 && tag) {
      const eid = tag.EntityTag && typeof tag.EntityTag === "object" ? String(tag.EntityTag.id || "") : "";
      if (eid) {
        const ep = eid.includes(":") ? eid.slice(eid.indexOf(":") + 1) : eid;
        const egg = SPAWN_EGG_COLORS[ep.endsWith("_spawn_egg") ? ep : `${ep}_spawn_egg`];
        if (egg) return rgbOf(egg[idx]);
      }
    }
    // 药水 / 喷溅 / 滞留 / 药水箭：只有 layer0（液体 overlay）染药水色
    if (ns === "minecraft") {
      if (name === "potion" || name === "splash_potion" || name === "lingering_potion" || name === "tipped_arrow") {
        if (idx !== 0) return null;
        return nbtPotionTint(tag) || POTION_TINT;
      }
      // 皮革护甲：layer0 染皮革色（NBT display.color 可覆盖），overlay（layer1）不染
      if (/^leather_(helmet|chestplate|leggings|boots|horse_armor)$/.test(name)) {
        if (idx !== 0) return null;
        const c = tag && tag.display && typeof tag.display === "object" ? nbtNum(tag.display.color) : null;
        return c != null ? rgbOf(c & 0xFFFFFF) : LEATHER_TINT;
      }
      const blockTint = VANILLA_BLOCK_TINTS[name];
      if (blockTint) return blockTint;
    }

    const aetherTint = AETHER_TINTS[id];
    if (aetherTint) return idx === aetherTint[0] ? rgbOf(aetherTint[1]) : null;

    switch (id) {
      // Undergarden：deepturf 系列用同一固定草色（ItemColor 忽略 tintindex）
      case "undergarden:deepturf_block":
      case "undergarden:deepturf":
      case "undergarden:tall_deepturf":
        return [91, 117, 91];              // #5B755B
      // Undergarden：shimmerweed 只染 layer0（tintindex 0），花苞层不染
      case "undergarden:shimmerweed":
      case "undergarden:tall_shimmerweed":
        return idx === 0 ? [91, 117, 91] : null;
      // 原版石砖水柱：DoTB 使用海洋水色
      case "dawnoftimebuilder:stone_bricks_water_jet":
        return [63, 118, 228];             // 默认水体色 #3F76E4
      // Quark 紫水晶（MyaliteColorLogic 默认 HSB(-0.25, 0.7, 0.8)）
      case "quark:myalite":
        return [133, 61, 204];
      // Ars Nouveau 药水混合器：ParticleColor(200, 0, 200)
      case "ars_nouveau:potion_melder":
        return idx === 0 ? [200, 0, 200] : null;
      // 暮色森林微缩景观（传送门 / 巫妖塔 / 娜迦庭院）：草方块与草边（tintindex 0）用原版草色
      case "twilightforest:twilight_portal_miniature_structure":
      case "twilightforest:lich_tower_miniature_structure":
      case "twilightforest:naga_courtyard_miniature_structure":
        return idx === 0 ? [145, 189, 89] : null; // #91BD59 原版草方块默认色
      // Paraglider 默认伞布色 / 德库叶
      case "paraglider:paraglider":
        return idx === 0 ? [166, 89, 85] : null; // #A65955
      case "paraglider:deku_leaf":
        return idx === 0 ? [63, 181, 63] : null; // #3FB53F
      // Embers Tyrfing：gem 层（tintindex 1）在游戏里随 tick 呼吸变色（r 0..64, g 16, b 32..64），
      // 静态图标取中间偏亮的一帧
      case "embers:tyrfing":
        return idx === 1 ? [48, 16, 56] : null;
      // Aquaculture 可染色鱼线/浮标：无 NBT 时用 DyeableItem 默认色
      case "aquaculture:bobber":
        return idx === 0 ? [211, 38, 42] : null; // #D3262A
      case "aquaculture:fishing_line":
        return idx === 0 ? [0, 0, 0] : null;     // #000000
      default:
        break;
    }

    // Capsule 胶囊：layer1（coloredoverlay）按 NBT 顶层 color 染色
    if (id === "capsule:capsule") {
      if (idx !== 1 || !tag) return null;
      const c = nbtNum(tag.color);
      return c != null ? rgbOf(c & 0xFFFFFF) : null;
    }
    // Apotheosis 药水护符：layer0 是金色边框，layer1（static 覆盖层）按 NBT 药水色染色
    if (id === "apotheosis:potion_charm") {
      return idx === 1 ? nbtPotionTint(tag) : null;
    }

    // Immersive Aircraft：飞艇/货艇/战舰 layer0（tintindex 0）染默认帆布色
    if (ns === "immersive_aircraft" && /^(airship|cargo_airship|warship)$/.test(name)) {
      return idx === 0 ? AIRCRAFT_TINT : null;
    }
    // Ars Nouveau 三系法袍：layer0 染默认紫色，金饰层（layer1）不染
    if (ns === "ars_nouveau" && /^(sorcerer|arcanist|battlemage)_(hood|robes|leggings|boots)$/.test(name)) {
      return idx === 0 ? ARS_ARMOR_TINT : null;
    }
    // SimpleHats：可染色帽子按 config/simplehats.json 的默认色染，模组对所有面使用同一颜色
    const hatColor = simplehatsDyeColors.get(id);
    if (hatColor) return hatColor;
    return null;
  }

  function noteUntinted(itemId) {
    if (itemId) untintedItems.add(itemId);
  }

  // 沿 # 引用链、或裸变量名（如 buildersaddition 的 "stripped"）解析出最终贴图名。
  // 与 Minecraft 模型加载规则一致：以 # 开头查变量表；没有 # 但变量表里有同名键且不含命名空间时，同样查变量表。
  function resolveTextureName(ref, textures, depth = 0) {
    if (typeof ref !== "string" || !ref || depth > 8) return "";
    if (ref.startsWith("#")) {
      const next = textures && textures[ref.slice(1)];
      return next ? resolveTextureName(next, textures, depth + 1) : "";
    }
    if (!ref.includes(":") && textures && Object.prototype.hasOwnProperty.call(textures, ref)) {
      const next = textures[ref];
      return next ? resolveTextureName(next, textures, depth + 1) : "";
    }
    return ref;
  }

  // 整合包中仍被任务引用的旧版物品 ID 别名（仅影响图标资源查找，不改动任务数据）
  const ITEM_ALIASES = {
    "ars_nouveau:mana_bloom_crop": "ars_nouveau:magebloom_crop",
    // Dungeons Gear 旧版护甲 ID（任务书仍在使用，模型已改名为套装部件）
    "dungeons_gear:archers_hood": "dungeons_gear:archers_helmet",
    "dungeons_gear:archers_vest": "dungeons_gear:archers_chestplate",
    "dungeons_gear:ember_hat": "dungeons_gear:ember_robes_helmet",
    "dungeons_gear:ember_robe": "dungeons_gear:ember_robes_chestplate",
    "dungeons_gear:shadow_walker_vest": "dungeons_gear:shadow_walker_chestplate",
    "dungeons_gear:shadow_walker_hood": "dungeons_gear:shadow_walker_helmet",
    "dungeons_gear:hunters_vest": "dungeons_gear:hunters_chestplate",
    "dungeons_gear:fox_vest": "dungeons_gear:fox_chestplate",
    "dungeons_gear:fox_hood": "dungeons_gear:fox_helmet",
    "dungeons_gear:spider_hood": "dungeons_gear:spider_helmet",
    "dungeons_gear:spider_vest": "dungeons_gear:spider_chestplate",
  };

  function itemAlias(itemId) {
    return ITEM_ALIASES[String(itemId || "").toLowerCase()] || itemId;
  }

  // 部分模组通过自定义 ItemOverrides / 模型包装器按 NBT 切换物品模型。
  // - Apotheosis 宝石：GemModel 用 NBT "gem" 的路径取 apotheosis:item/gems/<path>。
  // - kitchenkarrot 鸡尾酒：CocktailBakedModel 用 NBT "cocktail"（如 kitchenkarrot:cocktails/red_lizard）
  //   取 kitchenkarrot:cocktail/<path> 模型（无 NBT 或找不到时回退 cocktail/unknown）。
  function itemModelOverride(itemId, nbt = null) {
    if (!itemId) return null;
    const colon = itemId.indexOf(":");
    const ns = (colon >= 0 ? itemId.slice(0, colon) : "minecraft").toLowerCase();
    const name = colon >= 0 ? itemId.slice(colon + 1) : itemId;
    if (ns === "kitchenkarrot" && name === "cocktail") {
      const tag = nbt && typeof nbt === "object" ? nbt : null;
      const rawVal = tag ? (tag.cocktail ?? tag.Cocktail) : null;
      const raw = typeof rawVal === "string" ? rawVal.trim().toLowerCase() : "";
      let path = "cocktail/unknown";
      if (raw) {
        const c = raw.indexOf(":");
        const rel = (c >= 0 ? raw.slice(c + 1) : raw).replace(/^\/+/, "");
        if (rel && models.has(key("kitchenkarrot", `cocktail/${rel}`))) path = `cocktail/${rel}`;
      }
      if (models.has(key("kitchenkarrot", path))) return { ns: "kitchenkarrot", path };
      return null;
    }
    // ydtwo 魂光灯：物品模型是 builtin/entity，ISTER 在 GUI 下改用平面模型
    // item/wraithlight_lantern_<empty|full>_flat，按 NBT Souls 是否大于 0 切换
    if (ns === "ydtwo" && name === "wraithlight_lantern") {
      const tag = nbt && typeof nbt === "object" ? nbt : null;
      const rawSouls = tag ? (tag.Souls ?? (tag.tag && tag.tag.Souls)) : 0;
      const variant = (Number(rawSouls) || 0) > 0 ? "full" : "empty";
      const path = `item/wraithlight_lantern_${variant}_flat`;
      if (models.has(key("ydtwo", path))) return { ns: "ydtwo", path };
      return null;
    }
    if (!nbt || typeof nbt !== "object") return null;
    if (ns === "apotheosis" && name === "gem") {
      const gemRaw = typeof nbt.gem === "string" ? nbt.gem.trim().toLowerCase() : "";
      if (!gemRaw) return null;
      const gColon = gemRaw.indexOf(":");
      const gemPath = (gColon >= 0 ? gemRaw.slice(gColon + 1) : gemRaw).replace(/^\/+/, "");
      if (!gemPath) return null;
      const path = `item/gems/${gemPath}`;
      if (models.has(key("apotheosis", path))) return { ns: "apotheosis", path };
    }
    return null;
  }

  /**
   * item/generated 的多图层物品（layer0 在下、layer1 在上……，如 l2hostility:cursed）：
   * 返回按层号排序的 [{ key, tint }]（tint 为 [r,g,b] 或 null），平面物品合成时按顺序叠加并染色。
   */
  async function itemLayerSpecs(itemId, nbt = null) {
    itemId = itemAlias(itemId);
    const colon = itemId.indexOf(":");
    const ns = (colon >= 0 ? itemId.slice(0, colon) : "minecraft").toLowerCase();
    const name = colon >= 0 ? itemId.slice(colon + 1) : itemId;
    const candidates = [];
    const override = itemModelOverride(itemId, nbt);
    if (override) candidates.push(override);
    candidates.push({ ns, path: `item/${name}` }, { ns, path: `block/${name}` });
    for (const candidate of candidates) {
      const data = await modelData(candidate.ns, candidate.path);
      if (!data.found) continue;
      // Forge 流体容器（桶）：桶身（base）+ 流体贴图按液体遮罩裁剪，两层合成；
      // 只画流体贴图会变成"一坨液体"，缺了桶身与遮罩形状
      if (data.loader === "forge:fluid_container") {
        const tex = data.textures || {};
        const baseKey = textureKeyOf(tex.base || "item/bucket", tex);
        const fluidKey = data.fluidTexture || "";
        let maskKey = textureKeyOf(tex.fluid || "", tex);
        if (maskKey === fluidKey) maskKey = "";
        if (!maskKey) {
          // 父模型（forge:item/bucket*）没被索引时按 Forge 约定推断遮罩
          const parentName = String(data.builtin || "");
          maskKey = resolveKey(key("forge", parentName.includes("drip") ? "item/mask/bucket_fluid_drip" : "item/mask/bucket_fluid"));
        }
        const fluidSpecs = [];
        if (baseKey && index.has(baseKey)) fluidSpecs.push({ key: baseKey, tint: null });
        if (fluidKey && index.has(fluidKey)) {
          fluidSpecs.push({ key: fluidKey, mask: maskKey && index.has(maskKey) ? maskKey : "", tint: null });
        }
        if (fluidSpecs.length) return fluidSpecs;
      }
      const textures = data.textures || {};
      const keys = Object.keys(textures)
        .filter((k) => /^layer\d+$/i.test(k))
        .sort((a, b) => parseInt(a.slice(5), 10) - parseInt(b.slice(5), 10));
      const specs = [];
      for (const k of keys) {
        const idx = parseInt(k.slice(5), 10);
        const nameRef = resolveTextureName(textures[k], textures);
        const ref = parseRef(nameRef);
        if (!ref) continue;
        specs.push({ key: resolveKey(key(ref.ns, ref.path)), tint: itemTint(itemId, idx, nbt) });
      }
      if (specs.length) return specs;
    }
    // 个别原版/模组物品模型未随整合包资源索引（如 minecraft:bow），
    // 但同名物品贴图存在时退化为单层平面图标，避免误落入字母占位。
    const fallbackKey = resolveKey(key(ns, `item/${name}`));
    if (index.has(fallbackKey)) {
      return [{ key: fallbackKey, tint: itemTint(itemId, 0, nbt) }];
    }
    return [];
  }

  async function itemLayers(itemId, nbt = null) {
    const specs = await itemLayerSpecs(itemId, nbt);
    return specs.map((spec) => spec.key);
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

  // 把模型贴图变量/贴图名解析成纹理 key（不存在时也返回 key，由调用方用 has() 判断）
  function textureKeyOf(ref, textures) {
    const name = resolveTextureName(ref, textures);
    if (!name) return "";
    const ref2 = parseRef(name);
    return ref2 ? resolveKey(key(ref2.ns, ref2.path)) : "";
  }

  // 按模型结构给出平面阶段可用的唯一贴图；不做启发式猜图（P1-8）。
  // - item/generated / forge:item_layers（layerN）：仅一层时返回该贴图，多层返回 ""（由 itemLayerSpecs 合成）；
  // - 有 elements / loader / builtin（cube、cross、entity 等）：属于 3D 几何或特殊渲染器，返回 ""；
  // - 无几何的普通模型：只有贴图表里能解析出唯一贴图时才采用，多贴图视为歧义并记录诊断。
  function planeTextureOfModel(itemId, data) {
    const textures = data.textures || {};
    const layerKeys = Object.keys(textures)
      .filter((k) => /^layer\d+$/i.test(k))
      .sort((a, b) => parseInt(a.slice(5), 10) - parseInt(b.slice(5), 10));
    // 有静态几何（elements）的模型必须由 3D 渲染器负责
    if (Array.isArray(data.elements) && data.elements.length) return "";
    const loader = String(data.loader || "");
    if (loader && loader !== "forge:item_layers") return "";
    const builtin = String(data.builtin || "");
    const builtinPath = builtin.includes(":") ? builtin.slice(builtin.indexOf(":") + 1) : builtin;
    // generated（item/generated 及其虚拟模型）按 layerN 处理；其他内置模型（entity/cube/cross 等）不在此猜贴图
    if (builtin && !builtinPath.includes("generated")) return "";
    if (layerKeys.length) {
      return layerKeys.length === 1 ? textureKeyOf(textures[layerKeys[0]], textures) : "";
    }
    if (loader === "forge:item_layers" || builtinPath.includes("generated")) return "";
    const names = new Set();
    for (const [k, value] of Object.entries(textures)) {
      if (k === "particle" || typeof value !== "string" || !value) continue;
      const resolved = resolveTextureName(value, textures);
      if (resolved) names.add(resolved);
    }
    if (names.size === 1) {
      const ref = parseRef([...names][0]);
      return ref ? resolveKey(key(ref.ns, ref.path)) : "";
    }
    if (names.size > 1) modelWarnings.add(`ambiguous-texture:${itemId}`);
    return "";
  }

  /**
   * 物品 id（如 ars_nouveau:glyph_leap）-> 它的平面阶段实际使用的唯一贴图 key；查不到/应由 3D 渲染时返回 ""
   * nbt 用于按 NBT 切换模型的物品（如 Apotheosis 宝石）
   */
  async function itemTexture(itemId, nbt = null) {
    itemId = itemAlias(itemId);
    const colon = itemId.indexOf(":");
    const ns = (colon >= 0 ? itemId.slice(0, colon) : "minecraft").toLowerCase();
    const name = colon >= 0 ? itemId.slice(colon + 1) : itemId;
    const candidates = [];
    const override = itemModelOverride(itemId, nbt);
    if (override) candidates.push(override);
    candidates.push({ ns, path: `item/${name}` }, { ns, path: `block/${name}` });
    for (const candidate of candidates) {
      const data = await modelData(candidate.ns, candidate.path);
      if (!data.found) continue;
      // 有实际内容的物品模型就是最终模型；空壳模型才继续看同名 block 模型
      const hasContent = Object.keys(data.textures || {}).length || (Array.isArray(data.elements) && data.elements.length)
        || data.builtin || data.loader;
      if (!hasContent) continue;
      return planeTextureOfModel(itemId, data);
    }
    const fallbackKey = resolveKey(key(ns, `item/${name}`));
    return index.has(fallbackKey) ? fallbackKey : "";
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

  // 索引 kubejs/data/<ns>/tags/items/**/*.json 里的物品标签，以及 data/<ns>/advancements/**/*.json 进度
  async function scanDataDir(dataHandle) {
    for await (const [ns, child] of dataHandle.entries()) {
      if (child.kind !== "directory") continue;
      const tagsDir = await dirOrNull(child, "tags");
      const itemsDir = tagsDir ? await dirOrNull(tagsDir, "items") : null;
      if (itemsDir) {
        const found = [];
        await walkFiles(itemsDir, "", ".json", found);
        for (const item of found) pushItemTag(ns, item.path, { kind: "file", file: item.handle });
      }
      for (const folder of ["advancements", "advancement"]) {
        const advDir = await dirOrNull(child, folder);
        if (!advDir) continue;
        const found = [];
        await walkFiles(advDir, "", ".json", found);
        for (const item of found) {
          advancements.set(`${String(ns).toLowerCase()}:${item.path.toLowerCase()}`,
            { kind: "file", file: item.handle, mime: "application/json" });
        }
      }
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

  // 去掉 JS 注释（保留字符串与换行），避免把注释掉的 event.create 当作已注册物品
  function stripJsComments(src) {
    let out = "";
    let i = 0;
    while (i < src.length) {
      const ch = src[i];
      const next = src[i + 1];
      if (ch === '"' || ch === "'" || ch === "`") {
        const quote = ch;
        out += ch;
        i++;
        while (i < src.length) {
          const c = src[i];
          out += c;
          if (c === "\\") {
            if (i + 1 < src.length) { out += src[i + 1]; i += 2; continue; }
          }
          i++;
          if (c === quote) break;
        }
        continue;
      }
      if (ch === "/" && next === "/") {
        while (i < src.length && src[i] !== "\n") i++;
        continue;
      }
      if (ch === "/" && next === "*") {
        i += 2;
        while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) {
          if (src[i] === "\n") out += "\n";
          i++;
        }
        i += 2;
        continue;
      }
      out += ch;
      i++;
    }
    return out;
  }

  // 从 event.create(...) 起扫描到整条链式调用的末尾（支持跨行 .displayName().texture()...）
  function scanJsChainEnd(src, start) {
    let i = start;
    let depth = 0;
    let quote = "";
    let escaped = false;
    let started = false;
    while (i < src.length) {
      const ch = src[i];
      if (quote) {
        if (escaped) escaped = false;
        else if (ch === "\\") escaped = true;
        else if (ch === quote) quote = "";
        i++;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") { quote = ch; i++; continue; }
      if (ch === "(" || ch === "[" || ch === "{") { depth++; if (ch === "(") started = true; i++; continue; }
      if (ch === ")" || ch === "]" || ch === "}") {
        depth--;
        i++;
        if (started && depth <= 0) {
          while (true) {
            let j = i;
            while (j < src.length && /\s/.test(src[j])) j++;
            if (src[j] !== ".") break;
            j++;
            const nm = /^\s*[A-Za-z_$][\w$]*/.exec(src.slice(j));
            if (!nm) break;
            j += nm[0].length;
            while (j < src.length && /\s/.test(src[j])) j++;
            if (src[j] !== "(") { i = j; return i; }
            let d = 0;
            let q = "";
            let esc = false;
            let p = j;
            for (; p < src.length; p++) {
              const c = src[p];
              if (q) {
                if (esc) esc = false;
                else if (c === "\\") esc = true;
                else if (c === q) q = "";
                continue;
              }
              if (c === '"' || c === "'" || c === "`") { q = c; continue; }
              if (c === "(") d++;
              else if (c === ")") { d--; if (d === 0) { p++; break; } }
            }
            i = p;
            if (d !== 0) return i;
          }
          return i;
        }
        continue;
      }
      i++;
    }
    return i;
  }

  // 收集 kubejs/startup_scripts 里 event.create('id')...texture('ns:path') 的物品贴图映射
  async function collectKubejsItemTextures(startupHandle) {
    const found = [];
    await walkFiles(startupHandle, "", ".js", found);
    for (const item of found) {
      let text = "";
      try {
        text = await readText({ kind: "file", file: item.handle });
      } catch (error) {
        continue;
      }
      const src = stripJsComments(text);
      const re = /\bevent\.create\s*\(/g;
      let m;
      while ((m = re.exec(src))) {
        const idm = /^\s*(['"])([^'"]+)\1/.exec(src.slice(re.lastIndex));
        if (!idm) continue;
        const end = scanJsChainEnd(src, m.index);
        const stmt = src.slice(m.index, end);
        const tm = /\.texture\s*\(\s*(['"])([^'"]+)\1\s*\)/.exec(stmt);
        if (tm) {
          const id = `kubejs:${idm[2].replace(/^kubejs:/i, "").toLowerCase()}`;
          const rawTex = tm[2].replace(/\\/g, "/").trim();
          const colon = rawTex.indexOf(":");
          const tNs = colon > 0 ? rawTex.slice(0, colon) : "kubejs";
          const tPath = colon > 0 ? rawTex.slice(colon + 1) : rawTex;
          kubejsItemTextures.set(id, key(tNs, tPath));
        }
        re.lastIndex = Math.max(re.lastIndex, end);
      }
    }
  }

  // 读取 config/simplehats.json 中开启了染色的帽子的默认颜色
  async function collectSimplehatsDyeColors(configHandle) {
    try {
      const handle = await configHandle.getFileHandle("simplehats.json");
      const file = await handle.getFile();
      const json = JSON.parse(await file.text());
      for (const [name, data] of Object.entries(json || {})) {
        const dye = data && data["Dye Settings"];
        if (!dye || dye.enabled !== true) continue;
        const v = Number(dye["decimal color"]);
        if (!Number.isFinite(v)) continue;
        simplehatsDyeColors.set(`simplehats:${String(name).toLowerCase()}`, rgbOf(v & 0xFFFFFF));
      }
    } catch (error) {
      // 配置不存在或结构不同则忽略：没有默认色信息时保持原贴图
    }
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
    itemIdCache = null;
    geos.clear();
    objs.clear();
    metas.clear();
    itemTags.clear();
    advancements.clear();
    advancementIconCache.clear();
    advancementIconTasks.clear();
    tagScriptFiles.length = 0;
    tagTablePromise = null;
    kubejsItemTextures.clear();
    simplehatsDyeColors.clear();
    missingTextures.clear();
    untintedItems.clear();
    modelWarnings.clear();
    geoNameIndex = null;
    metaByPath.clear();
    urlCache.clear();
    modelCache.clear();
    geoCache.clear();
    metaCache.clear();
    displayCache.clear();
    stats.textures = 0; stats.jars = 0; stats.zips = 0; stats.files = 0; stats.packs = 0; stats.skipped = 0;

    // 总进度：jar 索引占 0..82%，资源包占 82..94%，kubejs 等其余步骤占 94..100%
    const report = (percent, label, extra) => {
      if (typeof onProgress !== "function") return;
      onProgress({ percent: Math.max(0, Math.min(100, percent)), label, ...(extra || {}) });
    };

    // 0. 版本目录根下的 client.jar：提供 minecraft 原版方块/物品的纹理与模型
    //    （crafting_table 等原版方块没有 item/xxx 单贴图，必须靠模型 json 解析实际纹理）
    const rootJars = [];
    for await (const [name, child] of rootHandle.entries()) {
      if (child.kind === "file" && name.toLowerCase().endsWith(".jar")) rootJars.push(child);
    }

    // 1. mods 里的 jar
    const modsDir = await dirOrNull(rootHandle, "mods");
    const modJars = [];
    if (modsDir) {
      for await (const [name, child] of modsDir.entries()) {
        if (child.kind === "file" && name.toLowerCase().endsWith(".jar")) modJars.push(child);
      }
    }

    // 先收集再索引，便于按 jar 总数给出连续进度
    const jarTotal = rootJars.length + modJars.length;
    let jarDone = 0;
    const jarWorker = async (handle) => {
      try {
        const file = await handle.getFile();
        const added = await indexZip(file);
        if (added) stats.jars++;
      } catch (error) { stats.skipped++; }
      jarDone++;
      report(jarTotal ? (jarDone / jarTotal) * 82 : 82, `正在索引模组 jar（${jarDone}/${jarTotal}）…`, { done: jarDone, total: jarTotal });
    };
    report(0, `正在索引模组 jar（0/${jarTotal}）…`, { done: 0, total: jarTotal });
    await mapLimit(rootJars, 8, jarWorker);
    await mapLimit(modJars, 8, jarWorker);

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
      if (ordered.length) {
        report(82, `正在索引资源包（0/${ordered.length}）…`, { done: 0, total: ordered.length });
        await applyPacks(ordered, (p) => {
          report(82 + (p.done / p.total) * 12, `正在索引资源包（${p.done}/${p.total}）…`, p);
        });
      }
    }

    // 4. kubejs/assets（优先级最高，最后写入），以及 kubejs/data 的物品标签与 server_scripts 的标签事件
    report(94, "正在索引 kubejs 资源与物品标签…");
    const kubejs = await dirOrNull(rootHandle, "kubejs");
    const assetsDir = kubejs ? await dirOrNull(kubejs, "assets") : null;
    if (assetsDir) await scanAssetDir(assetsDir);
    if (kubejs) {
      const dataDir = await dirOrNull(kubejs, "data");
      if (dataDir) await scanDataDir(dataDir);
      const scriptsDir = await dirOrNull(kubejs, "server_scripts");
      if (scriptsDir) await collectTagScripts(scriptsDir);
      const startupDir = await dirOrNull(kubejs, "startup_scripts");
      if (startupDir) await collectKubejsItemTextures(startupDir);
    }
    if (config) await collectSimplehatsDyeColors(config);
    registerEmbeddedAssets();

    // 5. 用户直接选了 assets 目录或某个资源包解压目录
    if (!assetsDir && !modsDir) {
      const looksLikeAssets = await probeAssetsDir(rootHandle);
      if (looksLikeAssets) await scanAssetDir(rootHandle);
    }

    // 6. 任务书目录
    const ftbquests = config ? await dirOrNull(config, "ftbquests") : null;
    const questsHandle = ftbquests ? await dirOrNull(ftbquests, "quests") : null;

    stats.textures = index.size;
    report(100, "纹理索引完成");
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
      if (!entry) { missingTextures.add(k); return null; }
      if (entry.kind === "embedded") return entry.url || null;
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

  // 远程贴图（玩家皮肤等）：按 URL 拉取并缓存为 blob URL，返回可交给 displayUrl/loadImage 的 key。
  // 拉取失败（离线或不允许跨域）时对应 URL 解析为 null，调用方自行回退默认贴图。
  const remoteTexKeys = new Map();
  let remoteTexSeq = 0;
  function remoteTextureKey(url) {
    if (!url) return null;
    const u = String(url).trim().replace(/^http:\/\//i, "https://");
    if (!/^https:\/\//i.test(u)) return null;
    if (remoteTexKeys.has(u)) return remoteTexKeys.get(u);
    const k = `remote:texture:${++remoteTexSeq}`;
    remoteTexKeys.set(u, k);
    const task = (async () => {
      try {
        const r = await fetch(u, { mode: "cors" });
        if (!r || !r.ok) return null;
        const blob = await r.blob();
        if (!blob || !blob.size) return null;
        return URL.createObjectURL(blob);
      } catch (error) {
        return null;
      }
    })();
    urlCache.set(k, task);
    return k;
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
  async function readItemTags(onProgress) {
    if (tagTablePromise) return tagTablePromise;
    tagTablePromise = (async () => {
      // 并发读取全部标签文件（合并仍按 itemTags 原顺序，保持 replace 语义）
      const jobs = [];
      for (const [tag, entries] of itemTags) {
        for (const entry of entries) jobs.push({ tag, entry });
      }
      const scriptJobs = [...tagScriptFiles];
      const total = jobs.length + scriptJobs.length;
      let done = 0;
      const tick = () => {
        done++;
        if (typeof onProgress === "function") onProgress({ done, total, label: `正在读取物品标签（${done}/${total}）…` });
      };
      if (typeof onProgress === "function") onProgress({ done: 0, total, label: `正在读取物品标签（0/${total}）…` });
      // 限制并发（一次 64 个）逐个读取并上报进度，避免几千个 zip 条目同时解压
      const texts = new Array(jobs.length).fill(null);
      let readCursor = 0;
      const readers = new Array(Math.min(64, jobs.length)).fill(0).map(async () => {
        while (readCursor < jobs.length) {
          const i = readCursor++;
          try { texts[i] = await readText(jobs[i].entry); } catch (error) { texts[i] = null; }
          tick();
        }
      });
      await Promise.all(readers);
      const scriptTexts = new Array(scriptJobs.length).fill(null);
      let scriptCursor = 0;
      const scriptReaders = new Array(Math.min(16, scriptJobs.length)).fill(0).map(async () => {
        while (scriptCursor < scriptJobs.length) {
          const i = scriptCursor++;
          try { scriptTexts[i] = await readText(scriptJobs[i]); } catch (error) { scriptTexts[i] = null; }
          tick();
        }
      });
      await Promise.all(scriptReaders);
      const defs = new Map();
      let cursor = 0;
      for (const [tag, entries] of itemTags) {
        const list = [];
        for (let i = 0; i < entries.length; i++) {
          const text = texts[cursor++];
          if (text == null) continue;
          let json;
          try {
            json = JSON.parse(text);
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
      for (let i = 0; i < scriptJobs.length; i++) {
        const text = scriptTexts[i];
        if (text == null) continue;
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
      for (const tag of defs.keys()) {
        // 标签文件里常见 required:false 的跨模组兼容条目，未安装模组的物品不会出现在游戏内标签中
        const list = expand(tag, new Set()).filter((id) => itemExists(id));
        if (list.length) table[tag] = list;
      }
      return table;
    })();
    return tagTablePromise;
  }

  // ------------------------------------------------------------------ 语言文件
  // 合并所有已索引的 assets/<ns>/lang/<locale>.json（模组 jar + 资源包 + kubejs），
  // 供物品中文名查询；缺中文的模组可再用 en_us 兜底。
  async function readLangTable(locale, onProgress) {
    const out = {};
    const loc = String(locale || "zh_cn").toLowerCase();
    const tasks = [];
    for (const [k, entries] of langs) {
      if (!k.endsWith(`:${loc}`)) continue;
      for (const entry of entries) tasks.push(entry);
    }
    const total = tasks.length;
    let done = 0;
    if (typeof onProgress === "function") onProgress({ done: 0, total, label: `正在加载模组语言文件（${loc}，0/${total}）…` });
    // 并发读取但按索引顺序合并，保证"后加载的资源包覆盖前面的模组"
    const results = await Promise.all(tasks.map(async (entry) => {
      try {
        return JSON.parse(await readText(entry));
      } catch (error) {
        return null;
      } finally {
        done++;
        if (typeof onProgress === "function") onProgress({ done, total, label: `正在加载模组语言文件（${loc}，${done}/${total}）…` });
      }
    }));
    for (const json of results) {
      if (json && typeof json === "object") Object.assign(out, json);
    }
    return out;
  }

  // ------------------------------------------------------------------ 进度任务图标
  // FTB Quests 的 advancement 任务在游戏内优先显示该进度 JSON 的 display.icon
  // （AdvancementTask.getAltIcon），没有时才退回任务类型默认图标（小麦）。
  function normalizeAdvancementId(id) {
    let text = String(id || "").trim().toLowerCase();
    if (!text) return "";
    if (!text.includes(":")) text = `minecraft:${text}`;
    return text;
  }

  function parseAdvancementIcon(json) {
    const display = json && typeof json === "object" ? json.display : null;
    const icon = display && typeof display === "object" ? display.icon : null;
    if (!icon) return null;
    let rawId = "";
    let rawNbt = null;
    if (typeof icon === "string") {
      rawId = icon;
    } else if (icon && typeof icon === "object") {
      rawId = typeof icon.item === "string" ? icon.item
        : typeof icon.id === "string" ? icon.id : "";
      rawNbt = icon.nbt ?? icon.tag ?? icon.components ?? null;
    }
    rawId = String(rawId || "").trim().toLowerCase();
    if (!rawId) return null;
    if (!rawId.includes(":")) rawId = `minecraft:${rawId}`;
    let nbt = null;
    if (typeof rawNbt === "string") {
      const parser = root.SNBT;
      if (parser && typeof parser.parse === "function") {
        try { nbt = parser.parse(rawNbt); } catch (error) { nbt = null; }
      }
    } else if (rawNbt && typeof rawNbt === "object") {
      nbt = rawNbt;
    }
    return { id: rawId, nbt };
  }

  // 异步读取并缓存单个进度的显示图标；找不到返回 null
  function loadAdvancementIcon(id) {
    const key = normalizeAdvancementId(id);
    if (!key) return Promise.resolve(null);
    if (advancementIconCache.has(key)) return Promise.resolve(advancementIconCache.get(key));
    if (advancementIconTasks.has(key)) return advancementIconTasks.get(key);
    const task = (async () => {
      const entry = advancements.get(key);
      if (!entry) return null;
      try {
        const json = JSON.parse(await readText(entry));
        return parseAdvancementIcon(json);
      } catch (error) {
        return null;
      }
    })().then((value) => {
      advancementIconCache.set(key, value);
      advancementIconTasks.delete(key);
      return value;
    });
    advancementIconTasks.set(key, task);
    return task;
  }

  // 任务书渲染前预先读取当前任务书用到的进度图标，之后可通过 advancementIcon() 同步取用
  async function preloadAdvancementIcons(ids) {
    const list = Array.isArray(ids) ? ids : [];
    const unique = [...new Set(list.map(normalizeAdvancementId).filter(Boolean))];
    if (!unique.length) return 0;
    await Promise.all(unique.map((id) => loadAdvancementIcon(id)));
    return unique.reduce((count, id) => count + (advancementIconCache.get(id) ? 1 : 0), 0);
  }

  // 同步读取已预加载的进度显示图标（{id, nbt}|null）
  function advancementIcon(id) {
    const key = normalizeAdvancementId(id);
    return key ? (advancementIconCache.get(key) || null) : null;
  }

  root.MCResources = { index, stats, key, parseRef, has, resolveKey, resolveLegacyKey, itemExists, listItemIds, scanRoot, indexZip, blobUrl, itemTexture, itemAlias, itemModelOverride, itemLayers, itemLayerSpecs, itemTint, potionColor, noteUntinted, resolveTextureName, kubejsItemTextures, missingTextures, untintedItems, modelWarnings, modelData, geoData, readObj, textureMeta, displayUrl, remoteTextureKey, readLangTable, readItemTags, preloadAdvancementIcons, advancementIcon };
})(typeof window !== "undefined" ? window : globalThis);
