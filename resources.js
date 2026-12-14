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
  const urlCache = new Map();   // key -> Promise<string|null>
  const modelCache = new Map(); // 模型 key -> Promise<textures>
  const stats = { textures: 0, jars: 0, zips: 0, files: 0, packs: 0, skipped: 0 };

  function key(ns, texturePath) {
    const path = String(texturePath)
      .toLowerCase()
      .replace(/^\/+/, "")
      .replace(/^textures\//, "")
      .replace(/\.png$/, "");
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
    text = text.replace(/^textures\//i, "").replace(/\.png$/i, "").replace(/^\/+/, "");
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

      if (name.endsWith(".png")) {
        const match = name.match(/assets\/([^/]+)\/textures\/(.+)\.png$/i);
        if (match) {
          put(match[1], match[2], { kind: "zip", zipFile, method, compSize, localOffset });
          added++;
        }
      } else if (name.endsWith(".json")) {
        const match = name.match(/assets\/([^/]+)\/models\/(.+)\.json$/i);
        if (match) models.set(key(match[1], match[2]), { kind: "zip", zipFile, method, compSize, localOffset });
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

    if (entry.method === 0) return new Blob([raw], { type: "image/png" });
    if (typeof DecompressionStream === "undefined") return null;
    const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    const out = await new Response(stream).arrayBuffer();
    return new Blob([out], { type: "image/png" });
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
      const empty = { found: false, builtin: key(ns, modelPath), textures: {}, elements: undefined, display: {}, textureSize: null };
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
      let inherited = { textures: {}, elements: undefined, display: {}, textureSize: null, builtin: "" };
      if (parent) {
        const colon = parent.indexOf(":");
        const parentNs = colon >= 0 ? parent.slice(0, colon) : ns;
        const parentPath = colon >= 0 ? parent.slice(colon + 1) : parent;
        inherited = await modelData(parentNs, parentPath, depth + 1);
      }

      const display = { ...(inherited.display || {}) };
      if (json.display && typeof json.display === "object") {
        for (const [scene, value] of Object.entries(json.display)) {
          display[scene] = { ...(display[scene] || {}), ...value };
        }
      }

      return {
        found: true,
        builtin: inherited.builtin || "",
        textures: { ...(inherited.textures || {}), ...(json.textures || {}) },
        elements: Array.isArray(json.elements) ? json.elements : inherited.elements,
        display,
        textureSize: Array.isArray(json.texture_size) ? json.texture_size : inherited.textureSize,
      };
    })();
    modelCache.set(cacheKey, task);
    return task;
  }

  // 按模型里的常见写法挑出整张物品贴图
  function pickTexture(textures) {
    for (const name of ["layer0", "texture", "all", "particle"]) {
      const value = textures[name];
      if (typeof value === "string" && value && !value.startsWith("#")) return value;
    }
    for (const name of ["layer1", "side"]) {
      const value = textures[name];
      if (typeof value === "string" && value && !value.startsWith("#")) return value;
    }
    const values = Object.values(textures).filter((value) => typeof value === "string" && value && !value.startsWith("#"));
    if (values.length === 1) return values[0];
    if (values.length > 1) {
      // 多纹理方块（如 crafting_table）没有单一贴图键名时，选最具代表性的一面
      const prefer = (suffix) => values.find((v) => v.endsWith(suffix));
      return prefer("front") || prefer("top") || prefer("side") || prefer("end") || prefer("0") || values[0];
    }
    return "";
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
          put(ns, item.path, { kind: "file", file: item.handle });
          added++;
        }
      }
      const modelDir = await dirOrNull(child, "models");
      if (modelDir) {
        const found = [];
        await walkFiles(modelDir, "", ".json", found);
        for (const item of found) models.set(key(ns, item.path), { kind: "file", file: item.handle });
      }
    }
    stats.files += added;
    return added;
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
    urlCache.clear();
    modelCache.clear();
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

    // 2. resourcepacks 里的 zip（覆盖 mods）
    const packsDir = await dirOrNull(rootHandle, "resourcepacks");
    if (packsDir) {
      const zips = [];
      for await (const [name, child] of packsDir.entries()) {
        if (child.kind === "file" && name.toLowerCase().endsWith(".zip")) zips.push(child);
      }
      await mapLimit(zips, 4, async (handle) => {
        try {
          const file = await handle.getFile();
          const added = await indexZip(file);
          if (added) stats.zips++;
        } catch (error) { stats.skipped++; }
      }, onProgress);
    }

    // 3. paxi / openloader 的文件夹形式资源包（整合包常用）
    const config = await dirOrNull(rootHandle, "config");
    if (config) {
      const paxi = await dirOrNull(config, "paxi");
      const paxiPacks = paxi ? await dirOrNull(paxi, "resourcepacks") : null;
      if (paxiPacks) await scanPackDirs(paxiPacks);

      const openloader = await dirOrNull(config, "openloader");
      const openPacks = openloader ? await dirOrNull(openloader, "resources") : null;
      if (openPacks) await scanPackDirs(openPacks);
    }

    // 4. kubejs/assets（优先级最高，最后写入）
    const kubejs = await dirOrNull(rootHandle, "kubejs");
    const assetsDir = kubejs ? await dirOrNull(kubejs, "assets") : null;
    if (assetsDir) await scanAssetDir(assetsDir);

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

  // 扫描一组资源包目录（每个包下有 assets/<ns>/textures/...）
  async function scanPackDirs(packsHandle) {
    for await (const [, child] of packsHandle.entries()) {
      if (child.kind !== "directory") continue;
      const assets = await dirOrNull(child, "assets");
      if (assets) {
        await scanAssetDir(assets);
        stats.packs = (stats.packs || 0) + 1;
      }
    }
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

  root.MCResources = { index, stats, key, parseRef, has, resolveKey, scanRoot, blobUrl, itemTexture, modelData };
})(typeof window !== "undefined" ? window : globalThis);
