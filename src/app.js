(function () {
  "use strict";

  /* ================= 常量 ================= */
  const NS = "http://www.w3.org/2000/svg";
  const CFG = {
    CELL: 64,            // 两格中心之间的像素距离（FTB 的 bs + bp）
    CENTER: 2000,        // 世界原点
    ICON_SCALE: 0.66,    // 物品图标 / 形状直径
    ASSET: "https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.20.1/assets/minecraft/textures/",
    LANG: "https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.20.1/assets/minecraft/lang/zh_cn.json"
  };

  const SHAPES = [
    ["", "默认形状"],
    ["circle", "圆形"],
    ["square", "方形"],
    ["rsquare", "圆角方形"],
    ["diamond", "菱形"],
    ["hexagon", "六边形"],
    ["octagon", "八边形"],
    ["pentagon", "五边形"],
    ["heart", "心形"],
    ["gear", "齿轮"],
    ["none", "无外框"],
    ["square_important", "方形（重要）"],
    ["rsquare_important", "圆角方形（重要）"],
    ["hexagon_important", "六边形（重要）"],
    ["octagon_important", "八边形（重要）"],
    ["gear_important", "齿轮（重要）"]
  ];

  const state = {
    files: new Map(),
    chapters: [],
    groups: [],
    data: null,
    selectedChapter: null,
    selectedQuestId: null,
    selectedQuestIds: new Set(), // 多选集合（主选中 selectedQuestId 也在其中）
    zoom: 1,
    panX: 0,
    panY: 0,
    search: "",
    showTitles: true,
    showGrid: true,
    showRuler: false,
    focusCanvas: false,
    collapsedGroups: new Set(),
    rootHandle: null,      // quests 目录句柄，刷新时重读用
    packHandle: null       // 整合包根目录句柄，完整刷新时重扫纹理用（直接选 quests 目录时为 null）
  };

  const el = {};
  const view = new Map();       // 任务 id -> 画布上的元素记录
  let viewLines = [];           // 依赖线记录
  const iconRotators = new Map(); // 任务 id -> 多条件图标轮播记录
  let iconRotateTimer = null;
  let langTable = null;         // 物品中文名
  let itemTagTable = null;      // 物品标签表（ns:tag -> 物品 id 数组），用于展开 Item Filters 过滤器
  let tooltipTimer = 0;
  let coordInputs = null;       // 属性面板里的 X / Y 输入框
  let shapeRootEl = null;       // 任务形状所在 <g>
  let entryEditor = null;       // 任务条件 / 奖励编辑器的草稿状态
  let activeModalClose = null;  // 当前模态框的关闭函数
  let rewardTableCache = null;  // 奖励表列表缓存（随任务书载入失效）

  document.addEventListener("DOMContentLoaded", init);

  /* ================= 初始化 ================= */
  function init() {
    [
      "packTitle", "packSubtitle", "textureBadge", "focusBtn", "diagnosticsBtn", "openFolderBtn", "openPackBtn", "refreshBtn", "fileInput", "sampleBtn", "saveCurrentBtn",
      "assetHint", "assetHintBtn",
      "saveAllBtn", "downloadCurrentBtn", "moreMenuBtn", "moreMenu", "chapterCount", "chapterSearch", "chapterList", "stats",
      "chapterTitle", "chapterSub", "fitBtn", "zoomOutBtn", "zoomLabel", "zoomInBtn",
      "toggleTitlesBtn", "toggleGridBtn", "toggleRulerBtn", "addQuestBtn", "duplicateQuestBtn", "deleteQuestBtn",
      "viewport", "gridLayer", "rulerLayer", "world", "imagesLayer", "links", "shapes", "nodesLayer",
      "ghostLayer", "labelsLayer", "emptyHint", "status", "progress", "progressFill", "progressPct", "cursorInfo", "inspectorContent", "inspectorTarget", "tooltip"
    ].forEach((id) => { el[id] = document.getElementById(id); });

    injectSvgDefs();
    bindEvents();
    loadLanguage();
    applyTransform();
    updateButtons();

    const urlBase = new URLSearchParams(location.search).get("local");
    if (urlBase) openFromUrl(urlBase);
  }

  function injectSvgDefs() {
    el.shapes.textContent = "";

    const defs = document.createElementNS(NS, "defs");
    const gradient = document.createElementNS(NS, "radialGradient");
    gradient.setAttribute("id", "nodeFill");
    gradient.setAttribute("cx", "50%");
    gradient.setAttribute("cy", "15%");
    gradient.setAttribute("r", "85%");
    [
      ["0%", "#3b424d"],
      ["58%", "#252a32"],
      ["100%", "#14171c"]
    ].forEach(([offset, color]) => {
      const stop = document.createElementNS(NS, "stop");
      stop.setAttribute("offset", offset);
      stop.setAttribute("stop-color", color);
      stop.setAttribute("stop-opacity", "0.98");
      gradient.appendChild(stop);
    });
    defs.appendChild(gradient);

    // 重要任务（*_important 形状）的暖棕填充，对应资源包里橙金色轮廓的配色
    const warmGradient = document.createElementNS(NS, "radialGradient");
    warmGradient.setAttribute("id", "nodeFillImportant");
    warmGradient.setAttribute("cx", "50%");
    warmGradient.setAttribute("cy", "15%");
    warmGradient.setAttribute("r", "85%");
    [
      ["0%", "#6b4c29"],
      ["58%", "#47311b"],
      ["100%", "#22160c"]
    ].forEach(([offset, color]) => {
      const stop = document.createElementNS(NS, "stop");
      stop.setAttribute("offset", offset);
      stop.setAttribute("stop-color", color);
      stop.setAttribute("stop-opacity", "0.98");
      warmGradient.appendChild(stop);
    });
    defs.appendChild(warmGradient);

    const root = document.createElementNS(NS, "g");
    root.setAttribute("id", "shapeRoot");

    el.shapes.append(defs, root);
    shapeRootEl = root;
  }

  function bindEvents() {
    // 禁用浏览器右键菜单，避免打断画布操作（右键=取消移动预览）；输入框保留复制粘贴菜单
    document.addEventListener("contextmenu", (event) => {
      const tag = (event.target && event.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      event.preventDefault();
    });
    el.diagnosticsBtn.addEventListener("click", openDiagnosticsPanel);
    el.focusBtn.addEventListener("click", toggleFocusCanvas);
    el.openFolderBtn.addEventListener("click", openFolder);
    el.openPackBtn.addEventListener("click", openPack);
    el.refreshBtn.addEventListener("click", (event) => refresh(event.shiftKey));
    el.assetHintBtn.addEventListener("click", openPack);
    el.fileInput.addEventListener("change", () => { closeMoreMenu(); importFiles(); });
    el.sampleBtn.addEventListener("click", () => { closeMoreMenu(); loadSample(); });
    el.saveCurrentBtn.addEventListener("click", () => { closeMoreMenu(); saveCurrent(); });
    el.saveAllBtn.addEventListener("click", saveAll);
    el.downloadCurrentBtn.addEventListener("click", () => { closeMoreMenu(); downloadCurrent(); });
    el.moreMenuBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleMoreMenu();
    });
    el.moreMenu.addEventListener("click", (event) => {
      if (event.target.closest("button")) closeMoreMenu();
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest(".menuWrap")) closeMoreMenu();
    });
    window.addEventListener("beforeunload", (event) => {
      if (!hasDirtyFiles()) return;
      event.preventDefault();
      event.returnValue = "";
    });

    el.chapterSearch.addEventListener("input", () => {
      state.search = el.chapterSearch.value.trim().toLowerCase();
      renderChapterList();
    });

    el.fitBtn.addEventListener("click", fitChapter);
    el.zoomOutBtn.addEventListener("click", () => zoomAt(1 / 1.18));
    el.zoomInBtn.addEventListener("click", () => zoomAt(1.18));
    el.toggleTitlesBtn.addEventListener("click", () => {
      state.showTitles = !state.showTitles;
      el.toggleTitlesBtn.classList.toggle("on", state.showTitles);
      el.labelsLayer.classList.toggle("off", !state.showTitles);
    });
    el.toggleGridBtn.addEventListener("click", () => {
      state.showGrid = !state.showGrid;
      el.toggleGridBtn.classList.toggle("on", state.showGrid);
      el.gridLayer.classList.toggle("off", !state.showGrid);
    });
    el.toggleRulerBtn.addEventListener("click", toggleRuler);

    el.addQuestBtn.addEventListener("click", addQuest);
    el.duplicateQuestBtn.addEventListener("click", duplicateQuest);
    el.deleteQuestBtn.addEventListener("click", deleteQuest);

    el.viewport.addEventListener("pointerdown", beginPan);
    el.viewport.addEventListener("wheel", onWheel, { passive: false });
    el.viewport.addEventListener("dblclick", onViewportDoubleClick);
    el.viewport.addEventListener("pointermove", (event) => {
      const rect = el.viewport.getBoundingClientRect();
      const wx = (event.clientX - rect.left - state.panX) / state.zoom;
      const wy = (event.clientY - rect.top - state.panY) / state.zoom;
      el.cursorInfo.textContent = `x ${((wx - CFG.CENTER) / CFG.CELL).toFixed(2)}  y ${((wy - CFG.CENTER) / CFG.CELL).toFixed(2)}`;
    });

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", () => applyTransform());
  }

  function loadLanguage() {
    fetch(CFG.LANG)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!json) return;
        langTable = { ...json, ...(langTable || {}) };
        refreshLocalizedText();
      })
      .catch(() => { /* 离线时退化为英文 id */ });
  }

  // 模组 jar / 资源包 / kubejs 里的 assets/<ns>/lang/zh_cn.json，
  // 没有中文的模组用 en_us 兜底，避免把 id 硬转成 "Prism Solution Bucket" 这类伪英文名
  async function loadModLanguages(onProgress) {
    const res = window.MCResources;
    if (!res || typeof res.readLangTable !== "function") return;
    const report = (percent, label) => { if (typeof onProgress === "function") onProgress({ percent, label }); };
    try {
      report(80, "正在加载模组语言文件（zh_cn）…");
      const zh = await res.readLangTable("zh_cn", (p) => {
        if (p && p.total) report(80 + (p.done / p.total) * 4, p.label);
      });
      if (zh && Object.keys(zh).length) {
        langTable = { ...(langTable || {}), ...zh };
      }
      report(84, "正在加载模组语言文件（en_us）…");
      const en = await res.readLangTable("en_us", (p) => {
        if (p && p.total) report(84 + (p.done / p.total) * 4, p.label);
      });
      if (en && Object.keys(en).length) {
        // 中文已有同名 key 时不覆盖
        const merged = { ...en, ...(langTable || {}) };
        langTable = merged;
      }
      refreshLocalizedText();
    } catch (error) { /* 语言文件不可用时保持原样 */ }
  }

  // 物品标签表供 Item Filters 的 Tag Filter（如 itemfilters:tag -> rad3:coin_quest）展开成匹配物品
  async function loadItemTags(onProgress) {
    const res = window.MCResources;
    if (!res || typeof res.readItemTags !== "function") {
      itemTagTable = null;
      return;
    }
    try {
      const table = await res.readItemTags((p) => {
        if (typeof onProgress === "function" && p && p.total) onProgress({ percent: 88 + (p.done / p.total) * 8, label: p.label });
      });
      itemTagTable = table && typeof table === "object" ? table : null;
      refreshLocalizedText();
    } catch (error) {
      itemTagTable = null;
    }
  }

  function refreshLocalizedText() {
    if (!state.chapters.length) return;
    renderChapterList();
    renderCanvas();
    renderInspector();
  }

  /* ================= 载入数据 ================= */
  // 从 URL 载入：?local=<base>，base 下需有 manifest.json（{ files: ["data.snbt", ...] }）
  async function openFromUrl(base) {
    try {
      setStatus("正在从 URL 载入任务书…");
      if (!/^(https?:)?\//.test(base)) base = "/" + base;
      const dir = base.endsWith("/") ? base : base + "/";
      const res = await fetch(dir + "manifest.json", { cache: "no-store" });
      if (!res.ok) throw new Error("manifest.json 读取失败 " + res.status);
      const manifest = await res.json();
      const items = [];
      for (const rel of manifest.files) {
        const url = dir + rel.split("/").map(encodeURIComponent).join("/");
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) throw new Error(rel + " 读取失败 " + r.status);
        items.push({ path: rel, text: await r.text(), handle: null });
      }
      state.rootHandle = null;
      state.packHandle = null;
      await loadFiles(items);
      setStatus("已从 URL 载入 " + items.length + " 个 SNBT 文件");
    } catch (error) {
      setStatus("URL 载入失败：" + error.message, true);
    }
  }

  async function openFolder() {
    if (!window.showDirectoryPicker) {
      setStatus("当前浏览器不支持目录写入权限，请改用「导入文件」", true);
      el.fileInput.click();
      return;
    }
    try {
      const handle = await window.showDirectoryPicker({ id: "ftb-quests-folder", mode: "readwrite" });

      // 如果选的是整合包根目录，顺手把纹理也索引了
      let quests = handle;
      try {
        const config = await handle.getDirectoryHandle("config");
        const ftbquests = await config.getDirectoryHandle("ftbquests");
        quests = await ftbquests.getDirectoryHandle("quests");
      } catch (error) { /* 选的就是 quests 目录 */ }

      if (quests !== handle) {
        setStatus("检测到整合包根目录，正在索引纹理…");
        try {
          // 纹理索引占 0..90%，随后读取任务书文件推进到 100%
          await window.MCResources.scanRoot(handle, (p) => {
            const label = p && p.label === "纹理索引完成" ? "正在读取任务书文件…" : (p && p.label);
            setProgress({ percent: (Number(p && p.percent) || 0) * 0.9, label });
          });
          failedIcons.clear();
          window.MCModel3D?.reset();
        } catch (error) { /* 索引失败不影响任务书载入 */ }
      }

      state.rootHandle = quests;
      state.packHandle = quests === handle ? null : handle;
      const files = [];
      if (quests !== handle) setProgress({ percent: 90, label: "正在读取任务书文件…" });
      await walkHandle(quests, "", files, (n) => setProgress({ percent: 90 + Math.min(9, n / 10), label: `正在读取任务书文件（${n} 个）…` }));
      clearProgress();
      await loadFiles(files);
      setStatus(`已载入 ${files.length} 个 SNBT 文件`);
    } catch (error) {
      if (error.name !== "AbortError") setStatus(error.message, true);
    }
  }

  // 选择整合包版本目录：索引 mods / kubejs 纹理，并自动载入任务书
  async function openPack() {
    if (!window.showDirectoryPicker) {
      setStatus("当前浏览器不支持目录访问，请用 Chrome 打开本页面", true);
      return;
    }

    let handle = null;
    try {
      handle = await window.showDirectoryPicker({ id: "mc-pack", mode: "readwrite" });
    } catch (error) {
      if (error.name === "AbortError") return;
      try {
        handle = await window.showDirectoryPicker({ id: "mc-pack" });
      } catch (fallbackError) {
        if (fallbackError.name !== "AbortError") setStatus(fallbackError.message, true);
        return;
      }
    }

    const buttonLabel = el.openPackBtn.textContent;
    el.openPackBtn.disabled = true;
    el.openPackBtn.textContent = "索引中…";
    setStatus("正在索引整合包纹理…");
    state.packHandle = handle;

    let result;
    try {
      // 纹理索引占总进度 0..80%，后续的语言、物品标签、任务书载入继续推进到 100%
      result = await window.MCResources.scanRoot(handle, (p) => {
        const label = p && p.label === "纹理索引完成" ? "正在加载模组语言文件…" : (p && p.label);
        setProgress({ percent: (Number(p && p.percent) || 0) * 0.8, label });
      });
    } catch (error) {
      clearProgress();
      setStatus(`索引纹理失败：${error.message}`, true);
      return;
    } finally {
      el.openPackBtn.disabled = false;
      el.openPackBtn.textContent = buttonLabel;
    }

    const { stats } = result;
    let questsHandle = result.questsHandle;
    // 用户如果直接选了 quests 目录，就把它当成任务书目录
    if (!questsHandle) {
      try {
        await handle.getDirectoryHandle("chapters");
        questsHandle = handle;
      } catch (error) { /* 不是任务书目录 */ }
    }

    failedIcons.clear();
    window.MCModel3D?.reset();

    // 合并模组自带的语言文件：原版表来自 CDN，模组物品名只能从各自 jar 里取
    await loadModLanguages(setProgress);
    await loadItemTags(setProgress);

    if (questsHandle) {
      state.rootHandle = questsHandle;
      const files = [];
      setProgress({ percent: 96, label: "正在读取任务书文件…" });
      await walkHandle(questsHandle, "", files, (n) => setProgress({ percent: 96, label: `正在读取任务书文件（${n} 个）…` }));
      setProgress({ percent: 98, label: "正在解析任务书…" });
      await loadFiles(files);
    }

    const summary = stats.textures
      ? `已索引 ${stats.textures} 张纹理（${stats.jars} 个 jar、${stats.zips} 个资源包、${stats.packs} 个 paxi 资源包、${stats.files} 个文件夹纹理）`
      : "没有索引到任何纹理：请确认选择的是 versions 下的整合包根目录（里面有 mods 和 config 文件夹）";

    clearProgress();
    if (questsHandle) {
      setStatus(summary, !stats.textures);
    } else {
      setStatus(`${summary}；也没有找到任务书目录`, true);
    }
    renderCanvas();
  }

  async function walkHandle(handle, prefix, out, onProgress) {
    for await (const [name, child] of handle.entries()) {
      const path = prefix ? `${prefix}/${name}` : name;
      if (child.kind === "directory") {
        await walkHandle(child, path, out, onProgress);
      } else if (name.toLowerCase().endsWith(".snbt")) {
        const file = await child.getFile();
        out.push({ path, text: await file.text(), handle: child });
        if (typeof onProgress === "function") onProgress(out.length, path);
      }
    }
  }

  async function importFiles(event) {
    const files = [...event.target.files].filter((file) => file.name.toLowerCase().endsWith(".snbt"));
    const loaded = await Promise.all(files.map(async (file) => ({
      path: normalizePath(file.webkitRelativePath || file.name),
      text: await file.text(),
      handle: null
    })));
    state.rootHandle = null;
    state.packHandle = null;
    await loadFiles(loaded);
    setStatus(`已导入 ${loaded.length} 个 SNBT 文件（无写入权限时保存会改为下载）`);
    event.target.value = "";
  }

  function loadSample() {
    state.rootHandle = null;
    state.packHandle = null;
    loadFiles(SAMPLE_FILES.map((item) => ({ path: item.path, text: item.text, handle: null })))
      .then(() => setStatus("已载入示例任务书，可直接在画布上拖动查看效果"));
  }

  // options.keepView：刷新用，保留原章节 / 选中任务 / 缩放平移，不重新适配视图
  async function loadFiles(items, options = {}) {
    state.files.clear();
    entryEditor = null;
    rewardTableCache = null;
    const errors = [];
    for (const item of items) {
      const path = normalizePath(item.path);
      try {
        state.files.set(path, {
          path,
          handle: item.handle || null,
          text: item.text,
          data: SNBT.parse(item.text),
          dirty: false
        });
      } catch (error) {
        errors.push(`${path}: ${error.message}`);
      }
    }
    state.selectedQuestId = null;
    state.selectedQuestIds.clear();
    indexProject();
    await preloadAdvancementIconsFromFiles();

    // 刷新后按 id 找回原章节和原选中任务；章节被删掉了就退回首章
    let keptView = false;
    if (options.keepView && options.chapterId) {
      const again = state.chapters.find((chapter) => chapter.id === options.chapterId);
      if (again) {
        state.selectedChapter = again;
        const nodes = [...(again.quests || []), ...(again.quest_links || [])];
        if (options.questId && nodes.some((node) => node.id === options.questId)) {
          state.selectedQuestId = options.questId;
          state.selectedQuestIds.add(options.questId);
        }
        if (options.view) {
          state.zoom = options.view.zoom;
          state.panX = options.view.panX;
          state.panY = options.view.panY;
          keptView = true;
        }
      }
    }

    renderAll();
    if (keptView) applyTransform();
    else fitChapter();
    if (errors.length) setStatus(`解析失败 ${errors.length} 个文件，首个错误：${errors[0]}`, true);
  }

  // 重新从磁盘读取任务书：默认只重读 SNBT（保留纹理索引，很快）；
  // full=true 时连纹理一起重新索引，用于改了模组 / 资源包或想修图标的情况。
  async function refresh(full = false) {
    const quests = state.rootHandle;
    if (!quests) {
      setStatus("当前内容来自 URL / 导入文件 / 示例，无法刷新，请重新打开整合包", true);
      return;
    }
    const dirty = [...state.files.values()].filter((file) => file.dirty);
    if (dirty.length && !confirm(`有 ${dirty.length} 个文件还没保存，刷新会丢弃这些修改，继续？`)) return;

    const options = {
      keepView: true,
      chapterId: state.selectedChapter?.id,
      questId: state.selectedQuestId,
      view: { zoom: state.zoom, panX: state.panX, panY: state.panY }
    };
    const label = el.refreshBtn.textContent;
    el.refreshBtn.disabled = true;
    el.refreshBtn.textContent = "刷新中…";
    try {
      if (full && state.packHandle) {
        setStatus("正在重新索引整合包纹理…");
        // 纹理索引占 0..80%，语言 / 物品标签 / 任务书载入继续推进到 100%
        const result = await window.MCResources.scanRoot(state.packHandle, (p) => {
          const label = p && p.label === "纹理索引完成" ? "正在加载模组语言文件…" : (p && p.label);
          setProgress({ percent: (Number(p && p.percent) || 0) * 0.8, label });
        });
        failedIcons.clear();
        window.MCModel3D?.reset();
        if (result.questsHandle) state.rootHandle = result.questsHandle;
        await loadModLanguages(setProgress);
        await loadItemTags(setProgress);
      } else if (!itemTagTable) {
        await loadItemTags();
      }
      const files = [];
      if (full) setProgress({ percent: 96, label: "正在读取任务书文件…" });
      await walkHandle(state.rootHandle, "", files, full ? (n) => setProgress({ percent: 96, label: `正在读取任务书文件（${n} 个）…` }) : null);
      await loadFiles(files, options);
      clearProgress();
      setStatus(full ? `已重新索引并刷新 ${files.length} 个文件` : `已刷新 ${files.length} 个文件`);
    } catch (error) {
      clearProgress();
      setStatus(`刷新失败：${error.message}`, true);
    } finally {
      el.refreshBtn.disabled = false;
      el.refreshBtn.textContent = label;
    }
  }

  function normalizePath(path) {
    return String(path).replace(/\\/g, "/").replace(/^.*?config\/ftbquests\/quests\//i, "");
  }

  function indexProject() {
    const dataFile = findFile((path) => path.endsWith("data.snbt"));
    state.data = dataFile ? dataFile.data : null;
    const groupFile = findFile((path) => path.endsWith("chapter_groups.snbt"));
    state.groups = groupFile?.data?.chapter_groups || [];

    state.chapters = [];
    for (const file of state.files.values()) {
      if (!/chapters\/[^/]+\.snbt$/i.test(file.path)) continue;
      const chapter = file.data;
      chapter.__file = file;
      chapter.__path = file.path;
      chapter.__name = plainText(chapter.title) || chapter.filename || file.path.split("/").pop().replace(/\.snbt$/i, "");
      state.chapters.push(chapter);
    }
    state.chapters.sort((a, b) =>
      byNumber(a.order_index, b.order_index) || a.__name.localeCompare(b.__name, "zh-Hans-CN"));

    // 主题里的 quest_spacing 决定元素相对一格的大小；没写主题时按 FTB 常见布局取 1
    state.questSpacing = 1;
    for (const file of state.files.values()) {
      if (!/themes\/[^/]+\.snbt$/i.test(file.path)) continue;
      const spacing = SNBT.asNumber(file.data?.defaults?.quest_spacing, NaN);
      if (Number.isFinite(spacing) && spacing >= 0 && spacing <= 8) {
        state.questSpacing = spacing;
        break;
      }
    }

    if (!state.selectedChapter || !state.chapters.includes(state.selectedChapter)) {
      state.selectedChapter = state.chapters[0] || null;
      state.selectedQuestId = null;
      state.selectedQuestIds.clear();
    }
  }

  function findFile(predicate) {
    for (const [path, file] of state.files) if (predicate(path)) return file;
    return null;
  }

  // 收集任务书里所有 advancement 任务引用的进度 id
  function collectAdvancementIds(value, out, seen) {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) {
      for (const child of value) collectAdvancementIds(child, out, seen);
      return;
    }
    const type = String(value.type || "").toLowerCase().replace(/^ftbquests:/, "");
    if (type === "advancement" && typeof value.advancement === "string" && value.advancement.trim()) {
      out.add(value.advancement.trim());
    }
    for (const [key, child] of Object.entries(value)) {
      // 跳过挂到解析数据上的文档句柄/反向引用（如 chapter.__file），避免循环递归
      if (key.startsWith("__") || key === "handle") continue;
      if (child && typeof child === "object") collectAdvancementIds(child, out, seen);
    }
  }

  // 渲染前批量读取进度 JSON 的 display.icon，供同步取图标；没有索引到进度时快速跳过
  async function preloadAdvancementIconsFromFiles() {
    const res = window.MCResources;
    if (!res || typeof res.preloadAdvancementIcons !== "function") return;
    const ids = new Set();
    const seen = new WeakSet();
    for (const file of state.files.values()) collectAdvancementIds(file.data, ids, seen);
    if (!ids.size) return;
    try {
      await res.preloadAdvancementIcons([...ids]);
    } catch (error) {
      // 读取失败时 advancementIconEntry 返回 null，图标回退任务类型默认值
    }
  }

  function byNumber(a, b) {
    return SNBT.asNumber(a, 0) - SNBT.asNumber(b, 0);
  }

  /* ================= 渲染入口 ================= */
  function renderAll() {
    renderHeader();
    renderChapterList();
    renderCanvas();
    renderInspector();
    updateButtons();
  }

  function renderHeader() {
    const title = plainText(state.data?.title) || "未载入任务书";
    el.packTitle.innerHTML = state.data?.title ? parseMc(state.data.title) : escapeHtml(title);

    const questCount = state.chapters.reduce((sum, chapter) => sum + (chapter.quests || []).length, 0);
    const rewardTables = [...state.files.keys()].filter((path) => /reward_tables\/.+\.snbt$/i.test(path)).length;
    el.packSubtitle.textContent = state.chapters.length
      ? `${state.chapters.length} 个章节 · ${questCount} 个任务 · ${rewardTables} 个奖励表`
      : "选择 config/ftbquests/quests 文件夹开始";

    el.chapterCount.textContent = String(state.chapters.length);
    el.stats.innerHTML = [
      `章节：<b>${state.chapters.length}</b>`,
      `任务：<b>${questCount}</b>`,
      `奖励表：<b>${rewardTables}</b>`,
      `分组：<b>${state.groups.length}</b>`
    ].join("<br>");

    const chapter = state.selectedChapter;
    el.chapterTitle.innerHTML = chapter ? parseMc(chapter.title || chapter.__name) : "未载入任务";
    el.chapterSub.textContent = chapter
      ? `${(chapter.quests || []).length} 个任务 · ${(chapter.images || []).length} 张装饰图`
      : "";
  }

  function renderChapterList() {
    const scrollTop = el.chapterList.scrollTop;
    el.chapterList.textContent = "";
    const query = state.search;

    const matchChapter = (chapter) => {
      if (!query) return true;
      const quests = chapter.quests || [];
      return [
        plainText(chapter.title), chapter.filename || "", plainText(chapter.__name),
        quests.map((q) => plainText(q.title)).join(" ")
      ].join(" ").toLowerCase().includes(query);
    };

    // 按 chapter_groups 把章节归组，和游戏内章节栏一致
    const groups = state.groups.map((group) => ({
      id: idText(group.id),
      title: String(group.title || idText(group.id)),
      chapters: []
    }));
    const groupMap = new Map(groups.map((group) => [group.id, group]));
    const ungrouped = [];

    for (const chapter of state.chapters) {
      const target = groupMap.get(idText(chapter.group));
      if (target) target.chapters.push(chapter);
      else ungrouped.push(chapter);
    }

    // 根级（未分组）章节
    for (const chapter of ungrouped) {
      if (matchChapter(chapter)) el.chapterList.appendChild(chapterRow(chapter));
    }

    // 分组章节
    for (const group of groups) {
      const groupMatched = Boolean(query) && plainText(group.title).toLowerCase().includes(query);
      const visible = group.chapters.filter((chapter) => groupMatched || matchChapter(chapter));
      if (query && !visible.length) continue;
      el.chapterList.appendChild(groupBlock(group, visible, Boolean(query) ? false : state.collapsedGroups.has(group.id)));
    }
    if (query && !el.chapterList.children.length) {
      const empty = document.createElement("div");
      empty.className = "groupEmpty";
      empty.textContent = "没有匹配的章节或任务";
      el.chapterList.appendChild(empty);
    }

    el.chapterList.scrollTop = scrollTop;
  }

  function chapterRow(chapter) {
    const quests = chapter.quests || [];
    const item = document.createElement("div");
    item.className = "chapterItem" + (chapter === state.selectedChapter ? " active" : "");
    item.dataset.chapter = chapter.id; // 供拖动跨章迁移识别

    const iconBox = document.createElement("div");
    iconBox.className = "chapterIcon";
    const chapterIcon = chapterIconEntry(chapter);
    iconBox.appendChild(createIconInner(chapterIcon.id, 18, chapterIcon.nbt));

    const name = document.createElement("span");
    name.className = "chapterName";
    name.innerHTML = parseMc(chapter.title || chapter.__name || "未命名章节");

    const meta = document.createElement("span");
    meta.className = "chapterMeta";
    meta.textContent = String(quests.length);

    item.append(iconBox, name, meta);
    item.title = chapter.subtitle ? plainText(chapter.subtitle) : `${quests.length} 个任务`;
    item.addEventListener("click", () => selectChapter(chapter));
    return item;
  }

  function groupBlock(group, chapters, collapsed) {
    const wrap = document.createElement("div");
    wrap.className = "chapterGroup";

    const head = document.createElement("div");
    head.className = "groupHead";
    const arrow = document.createElement("span");
    arrow.className = "groupArrow";
    arrow.textContent = collapsed ? "▶" : "▼";
    const name = document.createElement("span");
    name.className = "groupName";
    name.innerHTML = parseMc(group.title);
    const count = document.createElement("span");
    count.className = "groupCount";
    count.textContent = String(chapters.length);
    head.append(arrow, name, count);
    head.title = `${plainText(group.title)} · ${chapters.length} 个章节`;
    head.addEventListener("click", () => {
      if (state.collapsedGroups.has(group.id)) state.collapsedGroups.delete(group.id);
      else state.collapsedGroups.add(group.id);
      renderChapterList();
    });
    wrap.appendChild(head);

    if (!collapsed) {
      const items = document.createElement("div");
      items.className = "groupItems";
      if (chapters.length) {
        for (const chapter of chapters) items.appendChild(chapterRow(chapter));
      } else {
        const empty = document.createElement("div");
        empty.className = "groupEmpty";
        empty.textContent = "（空分组）";
        items.appendChild(empty);
      }
      wrap.appendChild(items);
    }

    return wrap;
  }

  function selectChapter(chapter) {
    if (state.selectedChapter === chapter) return;
    entryEditor = null;
    state.selectedChapter = chapter;
    state.selectedQuestId = null;
    state.selectedQuestIds.clear();
    renderHeader();
    renderChapterList();
    renderCanvas();
    renderInspector();
    updateButtons();
    fitChapter();
  }

  /* ================= 画布渲染 ================= */
  function renderCanvas() {
    el.imagesLayer.textContent = "";
    el.nodesLayer.textContent = "";
    el.labelsLayer.textContent = "";
    el.links.textContent = "";
    if (!shapeRootEl) injectSvgDefs();
    if (shapeRootEl) shapeRootEl.textContent = "";
    view.clear();
    viewLines = [];
    resetIconRotation(); // 画布重建，旧的节点 DOM 已废弃

    const chapter = state.selectedChapter;
    el.emptyHint.classList.toggle("hidden", Boolean(chapter));
    if (!chapter) {
      applyTransform();
      updateAssetState();
      return;
    }

    const quests = chapter.quests || [];
    const byId = new Map(quests.map((quest) => [quest.id, quest]));

    // 1. 装饰图片（最底层）。FTB 按 order 升序依次加入，后画的盖住先画的
    const images = [...(chapter.images || [])];
    images.sort((a, b) => SNBT.asNumber(a.order, 0) - SNBT.asNumber(b.order, 0));
    for (const image of images) renderImage(image);

    // 2. 依赖线
    for (const quest of quests) {
      for (const dep of quest.dependencies || []) {
        const from = byId.get(dep);
        if (!from) continue;
        const hide = Boolean(quest.hide_dependency_lines || chapter.default_hide_dependency_lines || state.data?.default_hide_dependency_lines);
        const line = document.createElementNS(NS, "line");
        line.setAttribute("class", `linkLine${hide ? " hiddenLine" : ""}`);
        el.links.appendChild(line);
        viewLines.push({ el: line, from, to: quest });
      }
    }
    updateLines();

    // 3. 任务形状 + 图标 + 标题
    for (const quest of quests) renderQuest(quest, chapter);

    // 4. 跳转链接：外观是一个节点，图标和标题取被指向的任务
    for (const link of chapter.quest_links || []) renderQuest(link, chapter, true);

    applySelectionStyles();
    applyTransform();
    updateAssetState();
  }

  // 跳转链接的目标可能在本章节，也可能在别的章节
  function findQuestById(id) {
    for (const chapter of state.chapters) {
      const quest = (chapter.quests || []).find((entry) => entry.id === id);
      if (quest) return { chapter, quest };
    }
    return null;
  }

  // 和游戏一致：任务没有标题时用第一个任务条件的标题兜底（副标题是单独显示的，不参与兜底）。
  // 条件自己也没有标题时：物品条件用物品名（数量 >1 时加 "Nx " 前缀），其它类型用类型名称。
  function taskTitle(task) {
    if (!task) return "";
    const own = plainText(task.title || "").trim();
    if (own) return task.title;
    const type = normalizedEntryType(task.type);
    if (type === "item") {
      const id = entryIconId(task);
      if (!id) return "";
      const count = SNBT.asNumber(task?.count ?? task?.item?.count ?? task?.item?.Count, 1);
      const name = itemName(id);
      return count > 1 ? `${count}x ${name}` : name;
    }
    const def = findTypeDef("task", type);
    return def ? def.label : prettyId(type || "task");
  }

  function questTitle(quest) {
    const own = plainText(quest.title || "").trim();
    return own ? quest.title : (taskTitle((quest.tasks || [])[0]) || "未命名任务");
  }

  function renderImage(image) {
    const div = document.createElement("div");
    div.className = "imageNode";
    const width = Math.max(8, SNBT.asNumber(image.width, 1) * CFG.CELL * elemScale());
    const height = Math.max(8, SNBT.asNumber(image.height, 1) * CFG.CELL * elemScale());
    const rotation = SNBT.asNumber(image.rotation, 0);

    // FTB 里 x/y 是贴图中心；align_to_corner 时以左上角为锚点并绕左上角旋转
    const cx = toWorldX(image.x);
    const cy = toWorldY(image.y);
    if (image.align_to_corner) {
      div.style.left = `${cx - width / 2}px`;
      div.style.top = `${cy - height / 2}px`;
      div.style.transformOrigin = "0 0";
      div.style.transform = `rotate(${rotation}deg)`;
    } else {
      div.style.left = `${cx}px`;
      div.style.top = `${cy}px`;
      div.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;
    }

    div.style.width = `${width}px`;
    div.style.height = `${height}px`;
    const alpha = Math.max(0, Math.min(255, SNBT.asNumber(image.alpha, 255)));
    if (alpha < 255) div.style.opacity = String(alpha / 255);
    el.imagesLayer.appendChild(div);

    const res = window.MCResources;
    const ref = res ? res.parseRef(image.image) : null;
    const rawKey = ref ? res.key(ref.ns, ref.path) : "";
    // 装饰图允许整合包迁移遗留的旧命名空间（如 rad2: -> rad3:），物品贴图不走这个兜底
    const resKey = rawKey ? (typeof res.resolveLegacyKey === "function" ? res.resolveLegacyKey(rawKey) : res.resolveKey(rawKey)) : "";

    // 1. 优先本地整合包纹理
    if (resKey && res.has(resKey)) {
      div.classList.add("loading");
      (typeof res.displayUrl === "function" ? res.displayUrl(resKey) : res.blobUrl(resKey)).then((url) => {
        if (!url || !div.isConnected) return;
        div.classList.remove("loading");
        paintImageTexture(div, url);
      });
      return;
    }

    // 2. 原版命名空间可以用在线材质兜底
    if (ref && ref.ns === "minecraft") {
      const remote = `${CFG.ASSET}${ref.path}.png`;
      div.classList.add("loading");
      const probe = new Image();
      probe.onload = () => {
        if (!div.isConnected) return;
        div.classList.remove("loading");
        paintImageTexture(div, remote);
      };
      probe.onerror = () => {
        div.classList.remove("loading");
        markImageMissing(div, image);
      };
      probe.src = remote;
      return;
    }

    // 3. 找不到就低调占位，不抢画布视觉
    markImageMissing(div, image);
  }

  function markImageMissing(div, image) {
    div.classList.add("placeholder");
    const label = document.createElement("span");
    label.className = "imageMissingText";
    label.textContent = shortId(image.image || "image");
    div.textContent = "";
    div.appendChild(label);
  }

  // FTB 的 images 是整图拉伸绘制（像素放大），不做九宫格
  function paintImageTexture(div, url) {
    div.classList.remove("loading");
    div.classList.add("filled");
    div.style.backgroundImage = `url("${url}")`;
  }

  function renderQuest(quest, chapter, isLink = false) {
    const cx = toWorldX(quest.x);
    const cy = toWorldY(quest.y);
    const diameter = Math.max(22, CFG.CELL * questSize(quest) * elemScale());
    const target = isLink ? findQuestById(quest.linked_quest) : null;
    // 跳转链接默认圆角方形，与游戏一致；链接自己设置了形状时以设置为准
    const linkShape = String(quest.shape || "").trim();
    const shape = isLink ? (linkShape && linkShape !== "default" ? linkShape : "rsquare") : shapeOf(quest, chapter);
    const { base: baseShape, important } = shapeInfo(shape);
    // FTB 的 "none" 形状（QuestShape.shouldDraw=false）在游戏里不绘制外框
    const shapeNone = baseShape === "none";
    const d = shapePathD(baseShape, diameter / 2);

    const g = document.createElementNS(NS, "g");
    g.setAttribute("transform", `translate(${cx} ${cy})`);

    const shapeEl = document.createElementNS(NS, "path");
    shapeEl.setAttribute("d", d);
    shapeEl.setAttribute("class", shapeNone ? "questShape shapeNone" : important ? "questShape importantShape" : "questShape");
    g.appendChild(shapeEl);

    const ring = document.createElementNS(NS, "path");
    ring.setAttribute("d", d);
    ring.setAttribute("class", "selRing");
    ring.setAttribute("transform", "scale(1.17)");
    ring.style.display = "none";
    g.appendChild(ring);

    if (shapeRootEl) shapeRootEl.appendChild(g);

    // 命中区（同时承担图标与悬停/拖拽）
    const iconWrap = document.createElement("div");
    iconWrap.className = "nodeIcon";
    iconWrap.style.left = `${cx}px`;
    iconWrap.style.top = `${cy}px`;
    iconWrap.style.width = `${diameter}px`;
    iconWrap.style.height = `${diameter}px`;
    const iconEntry = isLink
      ? (resolveItemEntries(quest.icon)[0] || (target ? questIconEntries(target.quest)[0] : null))
      : questIconEntries(quest)[0];
    const rawIcon = iconEntry ? iconEntry.id : "";
    const iconPx = Math.max(14, Math.round(diameter * CFG.ICON_SCALE));
    iconWrap.dataset.icon = rawIcon;
    iconWrap.appendChild(createIconInner(rawIcon, iconPx, iconEntry ? iconEntry.nbt : null));
    const badgePx = Math.max(9, Math.round((diameter * 3) / 8));
    if (isLink) {
      iconWrap.classList.add("linkIcon");
      // 与游戏 QuestLinkButton / QuestButton 的叠加一致：左下角是链接角标，
      // 右下角是锁角标（编辑器没有玩家进度，目标任务的依赖一律视为未完成）
      appendNodeBadge(iconWrap, "linkBadge", "ftbquests:textures/gui/link.png", badgePx, "跳转链接");
      if (!target || (target.quest.dependencies || []).length > 0) {
        appendNodeBadge(iconWrap, "lockBadge", "ftbquests:textures/gui/quest_locked.png", badgePx,
          target ? "目标任务的依赖尚未完成" : "跳转目标不存在");
      }
    } else if ((quest.dependencies || []).length > 0) {
      // 普通任务同理：有前置依赖的任务在依赖未完成时显示锁角标（编辑器没有玩家进度，按未完成处理）
      appendNodeBadge(iconWrap, "lockBadge", "ftbquests:textures/gui/quest_locked.png", badgePx, "前置任务尚未完成");
    }
    el.nodesLayer.appendChild(iconWrap);

    // 多个任务条件时轮流显示各自物品图标（显式 icon 的任务不轮播）
    if (!isLink) {
      const entries = questIconEntries(quest);
      if (entries.length > 1) {
        iconRotators.set(quest.id, { iconWrap, entries, index: 0, px: iconPx });
        ensureIconRotation();
      }
    }

    // 标题
    const label = document.createElement("div");
    label.className = "nodeLabel";
    if (isLink) label.classList.add("linkLabel");
    label.innerHTML = parseMc(isLink
      ? (String(quest.title || "").trim() ? quest.title : (target ? questTitle(target.quest) : "跳转链接（目标不存在）"))
      : questTitle(quest));
    label.style.left = `${cx}px`;
    label.style.top = `${cy + diameter / 2 + 5}px`;
    el.labelsLayer.appendChild(label);

    view.set(quest.id, { quest, g, shapeEl, ring, iconWrap, label, diameter, cx, cy });

    iconWrap.addEventListener("pointerdown", (event) => startQuestDrag(event, quest));
    iconWrap.addEventListener("pointerenter", (event) => {
      shapeEl.classList.add("hoverShape");
      scheduleTooltip(isLink ? (target ? target.quest : { title: "跳转链接（目标不存在）" }) : quest, event);
    });
    iconWrap.addEventListener("pointermove", (event) => moveTooltip(event));
    iconWrap.addEventListener("pointerleave", () => {
      shapeEl.classList.remove("hoverShape");
      hideTooltip();
    });
    // 单击只选中，双击才跳到目标任务（避免误触）
    if (isLink) {
      iconWrap.title = "双击打开目标任务";
      iconWrap.addEventListener("dblclick", () => {
        if (!lastDragMoved) jumpToQuest(quest.linked_quest);
      });
    }
  }

  function updateLines() {
    for (const line of viewLines) {
      const a = pointOf(line.from);
      const b = pointOf(line.to);
      line.el.setAttribute("x1", a.x);
      line.el.setAttribute("y1", a.y);
      line.el.setAttribute("x2", b.x);
      line.el.setAttribute("y2", b.y);
    }
  }

  function pointOf(quest) {
    return { x: toWorldX(quest.x), y: toWorldY(quest.y) };
  }

  /* ================= 选中与拖动 ================= */
  function selectQuest(id, additive = false) {
    if (additive) {
      // Ctrl+左键：切换该任务的选中状态，保留其它已选
      if (state.selectedQuestIds.has(id)) state.selectedQuestIds.delete(id);
      else state.selectedQuestIds.add(id);
      state.selectedQuestId = state.selectedQuestIds.has(id) ? id : (state.selectedQuestIds.size ? [...state.selectedQuestIds][0] : null);
    } else {
      if (state.selectedQuestIds.size === 1 && state.selectedQuestIds.has(id) && state.selectedQuestId === id) {
        applySelectionStyles();
        return;
      }
      entryEditor = null;
      state.selectedQuestIds.clear();
      state.selectedQuestIds.add(id);
      state.selectedQuestId = id;
    }
    applySelectionStyles();
    renderInspector();
    updateButtons();
  }

  function clearSelection() {
    if (!state.selectedQuestId && state.selectedQuestIds.size === 0) return;
    entryEditor = null;
    state.selectedQuestId = null;
    state.selectedQuestIds.clear();
    applySelectionStyles();
    renderInspector();
    updateButtons();
  }

  function selectAllInChapter() {
    const chapter = state.selectedChapter;
    if (!chapter) return;
    state.selectedQuestIds.clear();
    let first = null;
    for (const q of (chapter.quests || [])) { state.selectedQuestIds.add(q.id); first = first || q; }
    for (const q of (chapter.quest_links || [])) { state.selectedQuestIds.add(q.id); }
    state.selectedQuestId = first ? first.id : null;
    applySelectionStyles();
    renderInspector();
    updateButtons();
  }

  // 当前章节里所有被选中的任务 / 跳转链接对象
  function selectedQuests() {
    const chapter = state.selectedChapter;
    if (!chapter) return [];
    const all = [...(chapter.quests || []), ...(chapter.quest_links || [])];
    return all.filter((q) => state.selectedQuestIds.has(q.id));
  }

  function applySelectionStyles() {
    const primary = state.selectedQuestId;
    const set = state.selectedQuestIds;
    for (const [id, rec] of view) {
      const on = set.has(id);
      rec.shapeEl.classList.toggle("selShape", on);
      rec.shapeEl.classList.toggle("primarySel", id === primary);
      rec.ring.style.display = id === primary ? "" : "none";
      rec.label.classList.toggle("selLabel", on);
    }
    for (const line of viewLines) {
      const on = Boolean(primary) && (line.from.id === primary || line.to.id === primary);
      line.el.classList.toggle("activeLine", on);
    }
  }

  let lastDragMoved = false;
  // 中键"拿起"后的移动预览状态：透明框跟随鼠标，再点一次左键/中键才落笔
  let movePreview = null;

  function startQuestDrag(event, quest) {
    if (movePreview) return; // 预览期间由捕获阶段统一处理点击
    if (event.button !== 0 && event.button !== 1) return;
    event.stopPropagation();
    hideTooltip();

    // 中键：进入移动预览（不立即修改坐标）
    if (event.button === 1) {
      event.preventDefault(); // 阻止中键自动滚动
      startMovePreview(event, quest);
      return;
    }

    // 左键：只负责选择，不拖动移动（对齐 FTB）
    const ctrl = event.ctrlKey || event.metaKey;
    if (ctrl) {
      selectQuest(quest.id, true);
      return;
    }
    if (!state.selectedQuestIds.has(quest.id)) {
      selectQuest(quest.id);
    } else if (state.selectedQuestId !== quest.id) {
      // 已选中集合里换主选中，保留多选集合
      state.selectedQuestId = quest.id;
      applySelectionStyles();
      renderInspector();
      updateButtons();
    }
  }

  /* ---------------- 中键移动预览 ---------------- */
  function startMovePreview(event, quest) {
    // 中键不改变既有选择；没有任何选中时才选中当前任务
    if (state.selectedQuestIds.size === 0) selectQuest(quest.id);
    let dragQuests = selectedQuests();
    if (!dragQuests.some((q) => q.id === quest.id)) dragQuests = [quest];
    if (!dragQuests.length) return;

    const starts = dragQuests.map((q) => {
      const ox = SNBT.asNumber(q.x, 0), oy = SNBT.asNumber(q.y, 0);
      return { q, ox, oy, nx: ox, ny: oy, ghost: null };
    });
    movePreview = {
      starts,
      startX: event.clientX,
      startY: event.clientY,
      hoverTimer: null,
      migrated: false
    };
    buildGhosts();

    const onMove = (e) => {
      const p = movePreview;
      if (!p) return;
      const dx = (e.clientX - p.startX) / state.zoom / CFG.CELL;
      const dy = (e.clientY - p.startY) / state.zoom / CFG.CELL;
      const offGrid = e.shiftKey; // 按住 Shift 离格预览
      for (const s of p.starts) {
        s.nx = offGrid ? s.ox + dx : roundStep(s.ox + dx);
        s.ny = offGrid ? s.oy + dy : roundStep(s.oy + dy);
      }
      positionGhosts();
      // 跨章节：悬停侧栏章节项 350ms → 迁移过去继续预览（不关闭 GUI）
      const chapEl = e.target && e.target.closest ? e.target.closest(".chapterItem") : null;
      const cid = chapEl ? chapEl.dataset.chapter : null;
      if (cid && state.selectedChapter && cid !== state.selectedChapter.id) {
        if (!p.hoverTimer) {
          p.hoverTimer = setTimeout(() => {
            p.hoverTimer = null;
            migratePreviewToChapter(cid);
          }, 350);
        }
      } else if (p.hoverTimer) { clearTimeout(p.hoverTimer); p.hoverTimer = null; }
    };

    // 捕获阶段拦截预览期间的所有按下：章节项=迁移，左/中键=放置，右键=取消
    const onDown = (e) => {
      if (!movePreview) return;
      const chapEl = e.target && e.target.closest ? e.target.closest(".chapterItem") : null;
      if (chapEl) {
        e.preventDefault(); e.stopPropagation();
        const cid = chapEl.dataset.chapter;
        if (cid && state.selectedChapter && cid !== state.selectedChapter.id) migratePreviewToChapter(cid);
        return;
      }
      if (e.button === 2) {
        e.preventDefault(); e.stopPropagation();
        cancelMovePreview();
        return;
      }
      if (e.button === 0 || e.button === 1) {
        e.preventDefault(); e.stopPropagation();
        confirmMovePreview();
      }
    };

    movePreview.onMove = onMove;
    movePreview.onDown = onDown;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown, true);
    setStatus(`移动预览 ${starts.length} 个任务：左键 / 中键放置，Shift 离格，Esc / 右键取消，点侧栏章节可跨章移动`);
  }

  function buildGhosts() {
    if (!movePreview) return;
    el.ghostLayer.textContent = "";
    for (const s of movePreview.starts) {
      const rec = view.get(s.q.id);
      const diameter = rec ? rec.diameter : Math.max(22, CFG.CELL * questSize(s.q) * elemScale());
      const ghost = document.createElement("div");
      ghost.className = "questGhost";
      ghost.style.width = `${diameter}px`;
      ghost.style.height = `${diameter}px`;
      el.ghostLayer.appendChild(ghost);
      s.ghost = ghost;
    }
    positionGhosts();
  }

  function positionGhosts() {
    if (!movePreview) return;
    for (const s of movePreview.starts) {
      if (!s.ghost) continue;
      s.ghost.style.left = `${toWorldX(s.nx)}px`;
      s.ghost.style.top = `${toWorldY(s.ny)}px`;
    }
  }

  function cleanupMovePreview() {
    if (!movePreview) return;
    if (movePreview.hoverTimer) clearTimeout(movePreview.hoverTimer);
    window.removeEventListener("pointermove", movePreview.onMove);
    window.removeEventListener("pointerdown", movePreview.onDown, true);
    el.ghostLayer.textContent = "";
    movePreview = null;
  }

  function confirmMovePreview() {
    const p = movePreview;
    if (!p) return;
    const changed = p.migrated || p.starts.some((s) => s.nx !== s.ox || s.ny !== s.oy);
    for (const s of p.starts) {
      s.q.x = SNBT.number(s.nx, "d");
      s.q.y = SNBT.number(s.ny, "d");
    }
    cleanupMovePreview();
    lastDragMoved = true;
    if (changed) commit("已移动任务，记得保存");
    else { renderInspector(); updateButtons(); }
  }

  function cancelMovePreview() {
    if (!movePreview) return;
    const migrated = movePreview.migrated;
    cleanupMovePreview();
    lastDragMoved = true;
    // 已跨章迁移的保留迁移结果，只是放弃位置微调
    setStatus(migrated ? "已取消移动（任务留在新章节）" : "已取消移动");
  }

  function migratePreviewToChapter(chapterId) {
    const p = movePreview;
    if (!p) return;
    if (p.hoverTimer) { clearTimeout(p.hoverTimer); p.hoverTimer = null; }
    // 先把预览坐标写回，迁移时带着当前位置走
    for (const s of p.starts) {
      s.q.x = SNBT.number(s.nx, "d");
      s.q.y = SNBT.number(s.ny, "d");
      s.ox = s.nx; s.oy = s.ny;
    }
    migrateDraggingToChapter(chapterId, p.starts);
    p.migrated = true;
    buildGhosts(); // 切章后 view 重建，按新记录重建透明框
  }

  // 把正在拖动的任务迁移到目标章节（跨章节移动，不关闭 GUI 期间有效）
  function migrateDraggingToChapter(chapterId, starts) {
    const target = state.chapters.find((c) => c.id === chapterId);
    const from = state.selectedChapter;
    if (!target || !from || from === target) return;
    for (const s of starts) {
      const fromList = from.quests || [];
      const i = fromList.indexOf(s.q);
      if (i >= 0) fromList.splice(i, 1);
      else {
        const links = from.quest_links || [];
        const j = links.indexOf(s.q);
        if (j >= 0) links.splice(j, 1);
      }
      if (!target.quests) target.quests = [];
      target.quests.push(s.q);
    }
    markDirty();
    selectChapter(target); // selectChapter 会清空选中，下面恢复拖动中的选中
    state.selectedQuestIds = new Set(starts.map((s) => s.q.id));
    state.selectedQuestId = starts[0] ? starts[0].q.id : null;
    applySelectionStyles();
    renderInspector();
    updateButtons();
  }

  // 打开目标所在的章节，并把目标任务放到视野中间
  function jumpToQuest(id) {
    const found = findQuestById(id);
    if (!found) {
      setStatus("跳转目标不存在：任务可能已被删除", true);
      return;
    }
    if (state.selectedChapter !== found.chapter) selectChapter(found.chapter);
    selectQuest(found.quest.id);
    const record = view.get(found.quest.id);
    const wx = record ? record.cx : toWorldX(found.quest.x);
    const wy = record ? record.cy : toWorldY(found.quest.y);
    state.panX = el.viewport.clientWidth / 2 - wx * state.zoom;
    state.panY = el.viewport.clientHeight / 2 - wy * state.zoom;
    applyTransform();
    setStatus(`已跳转到「${plainText(questTitle(found.quest))}」`);
  }

  // 拖动时只更新位置，避免整块重绘造成图标闪烁
  function refreshQuestGeometry(quest) {
    const rec = view.get(quest.id);
    if (!rec) return;
    const cx = toWorldX(quest.x);
    const cy = toWorldY(quest.y);
    rec.g.setAttribute("transform", `translate(${cx} ${cy})`);
    rec.iconWrap.style.left = `${cx}px`;
    rec.iconWrap.style.top = `${cy}px`;
    rec.label.style.left = `${cx}px`;
    rec.label.style.top = `${cy + rec.diameter / 2 + 5}px`;
    updateLines();

    if (coordInputs && state.selectedQuestId === quest.id) {
      coordInputs.x.value = String(SNBT.asNumber(quest.x, 0));
      coordInputs.y.value = String(SNBT.asNumber(quest.y, 0));
    }
  }

  function beginPan(event) {
    if (event.button !== 0) return;
    if (event.target.closest && event.target.closest(".nodeIcon")) return;
    el.viewport.classList.add("panning");
    const startX = event.clientX;
    const startY = event.clientY;
    const ox = state.panX;
    const oy = state.panY;
    let panned = false;

    const move = (e) => {
      if (!panned && Math.abs(e.clientX - startX) < 3 && Math.abs(e.clientY - startY) < 3) return;
      panned = true;
      state.panX = ox + e.clientX - startX;
      state.panY = oy + e.clientY - startY;
      applyTransform();
    };
    const up = () => {
      el.viewport.classList.remove("panning");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      // 点击空白处取消选中（含多选集合）
      if (!panned) clearSelection();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  function onWheel(event) {
    event.preventDefault();
    zoomAt(event.deltaY < 0 ? 1.12 : 1 / 1.12, event.clientX, event.clientY);
  }

  function zoomAt(factor, clientX, clientY) {
    const rect = el.viewport.getBoundingClientRect();
    const mx = (clientX ?? rect.left + rect.width / 2) - rect.left;
    const my = (clientY ?? rect.top + rect.height / 2) - rect.top;
    const old = state.zoom;
    const next = Math.min(3, Math.max(0.18, old * factor));
    if (next === old) return;
    state.panX = mx - (mx - state.panX) * (next / old);
    state.panY = my - (my - state.panY) * (next / old);
    state.zoom = next;
    applyTransform();
  }

  function applyTransform() {
    el.world.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
    el.zoomLabel.textContent = `${Math.round(state.zoom * 100)}%`;

    const cell = CFG.CELL * state.zoom;
    const big = cell * 4;
    const wrap = (v, m) => ((v % m) + m) % m;
    el.gridLayer.style.backgroundSize = `${big}px ${big}px, ${big}px ${big}px, ${cell}px ${cell}px, ${cell}px ${cell}px`;
    const bx = wrap(state.panX, big);
    const by = wrap(state.panY, big);
    const sx = wrap(state.panX, cell);
    const sy = wrap(state.panY, cell);
    el.gridLayer.style.backgroundPosition = `${bx}px ${by}px, ${bx}px ${by}px, ${sx}px ${sy}px, ${sx}px ${sy}px`;
    if (state.showRuler) updateRuler();
  }

  // 标尺：在视口顶/左边缘绘制格子坐标刻度，随平移缩放更新
  function updateRuler() {
    const svg = el.rulerLayer;
    if (!svg) return;
    const vw = el.viewport.clientWidth, vh = el.viewport.clientHeight;
    svg.setAttribute("width", vw);
    svg.setAttribute("height", vh);
    svg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const R = 18;
    const cell = CFG.CELL * state.zoom;
    if (cell <= 0) return;
    // 背景带
    const bgT = document.createElementNS(NS, "rect");
    bgT.setAttribute("x", 0); bgT.setAttribute("y", 0); bgT.setAttribute("width", vw); bgT.setAttribute("height", R);
    bgT.setAttribute("fill", "rgba(20,23,28,0.85)"); svg.appendChild(bgT);
    const bgL = document.createElementNS(NS, "rect");
    bgL.setAttribute("x", 0); bgL.setAttribute("y", 0); bgL.setAttribute("width", R); bgL.setAttribute("height", vh);
    bgL.setAttribute("fill", "rgba(20,23,28,0.85)"); svg.appendChild(bgL);
    // 可见格范围（格坐标）
    const gx0 = (-state.panX - CFG.CENTER) / cell;
    const gx1 = (vw - state.panX - CFG.CENTER) / cell;
    const gy0 = (-state.panY - CFG.CENTER) / cell;
    const gy1 = (vh - state.panY - CFG.CENTER) / cell;
    let step = 1;
    while (Math.max(gx1 - gx0, gy1 - gy0) / step > 120) step *= 5;
    const drawLabel = (gx) => gx % (step >= 5 ? step : 4) === 0;
    for (let gx = Math.floor(gx0 / step) * step; gx <= gx1; gx += step) {
      const sx = state.panX + CFG.CENTER + gx * cell;
      const major = drawLabel(gx);
      const line = document.createElementNS(NS, "line");
      line.setAttribute("x1", sx); line.setAttribute("y1", 0);
      line.setAttribute("x2", sx); line.setAttribute("y2", major ? R : R * 0.55);
      line.setAttribute("stroke", major ? "#7fd0ff" : "#3a4654"); line.setAttribute("stroke-width", "1");
      svg.appendChild(line);
      if (major) {
        const t = document.createElementNS(NS, "text");
        t.setAttribute("x", sx + 2); t.setAttribute("y", 11);
        t.setAttribute("fill", "#9fb4c7"); t.setAttribute("font-size", "9");
        t.textContent = String(Math.round(gx)); svg.appendChild(t);
      }
    }
    for (let gy = Math.floor(gy0 / step) * step; gy <= gy1; gy += step) {
      const sy = state.panY + CFG.CENTER + gy * cell;
      const major = drawLabel(gy);
      const line = document.createElementNS(NS, "line");
      line.setAttribute("x1", 0); line.setAttribute("y1", sy);
      line.setAttribute("x2", major ? R : R * 0.55); line.setAttribute("y2", sy);
      line.setAttribute("stroke", major ? "#7fd0ff" : "#3a4654"); line.setAttribute("stroke-width", "1");
      svg.appendChild(line);
      if (major) {
        const t = document.createElementNS(NS, "text");
        t.setAttribute("x", 2); t.setAttribute("y", sy - 2);
        t.setAttribute("fill", "#9fb4c7"); t.setAttribute("font-size", "9");
        t.textContent = String(Math.round(gy)); svg.appendChild(t);
      }
    }
  }

  // 顶栏纹理状态 + 未索引时的提示条
  function updateAssetState() {
    const res = window.MCResources;
    const count = res ? res.index.size : 0;
    el.textureBadge.textContent = count ? `纹理 ${count.toLocaleString()}` : "纹理：未索引";
    el.textureBadge.classList.toggle("ready", count > 0);
    el.textureBadge.title = count
      ? `已索引 ${count} 张整合包纹理（${res.stats.jars} 个 jar、${res.stats.zips} 个资源包 zip、${res.stats.packs} 个 paxi 资源包、${res.stats.files} 个文件夹纹理）`
      : "未索引整合包纹理：章节背景图与模组物品图标会显示为占位，点「打开整合包」解决";
    el.assetHint.classList.toggle("hidden", count > 0 || !state.selectedChapter);
  }

  // 装饰图在世界里的包围盒（旋转图按对角半径取）
  function imageBounds(image) {
    const width = Math.max(8, SNBT.asNumber(image.width, 1) * CFG.CELL * elemScale());
    const height = Math.max(8, SNBT.asNumber(image.height, 1) * CFG.CELL * elemScale());
    const cx = toWorldX(image.x);
    const cy = toWorldY(image.y);
    if (!SNBT.asNumber(image.rotation, 0)) {
      return { minX: cx - width / 2, maxX: cx + width / 2, minY: cy - height / 2, maxY: cy + height / 2 };
    }
    const radius = Math.hypot(width, height) / 2;
    return { minX: cx - radius, maxX: cx + radius, minY: cy - radius, maxY: cy + radius };
  }

  function fitChapter() {
    const chapter = state.selectedChapter;
    const nodes = [...(chapter?.quests || []), ...(chapter?.quest_links || [])];
    const images = chapter?.images || [];
    if (!nodes.length && !images.length) {
      state.zoom = 1;
      state.panX = el.viewport.clientWidth / 2 - CFG.CENTER;
      state.panY = el.viewport.clientHeight / 2 - CFG.CENTER;
      applyTransform();
      return;
    }

    // 任务节点、跳转链接和装饰图都要纳入，否则图片会被裁到视野外
    const boxes = [];
    for (const node of nodes) {
      const x = toWorldX(node.x);
      const y = toWorldY(node.y);
      const radius = Math.max(22, CFG.CELL * questSize(node) * elemScale()) / 2;
      boxes.push({ minX: x - radius, maxX: x + radius, minY: y - radius, maxY: y + radius });
    }
    for (const image of images) boxes.push(imageBounds(image));

    const minX = Math.min(...boxes.map((box) => box.minX)) - 90;
    const maxX = Math.max(...boxes.map((box) => box.maxX)) + 90;
    const minY = Math.min(...boxes.map((box) => box.minY)) - 70;
    const maxY = Math.max(...boxes.map((box) => box.maxY)) + 90;
    const vw = el.viewport.clientWidth;
    const vh = el.viewport.clientHeight;
    const zoom = Math.min(1.6, Math.max(0.3, Math.min(vw / (maxX - minX), vh / (maxY - minY))));
    state.zoom = zoom;
    state.panX = (vw - (minX + maxX) * zoom) / 2;
    state.panY = (vh - (minY + maxY) * zoom) / 2;
    applyTransform();
  }

  function onViewportDoubleClick(event) {
    if (!state.selectedChapter) return;
    if (event.target.closest && event.target.closest(".nodeIcon")) return;
    const rect = el.viewport.getBoundingClientRect();
    const wx = (event.clientX - rect.left - state.panX) / state.zoom;
    const wy = (event.clientY - rect.top - state.panY) / state.zoom;
    addQuestAt((wx - CFG.CENTER) / CFG.CELL, (wy - CFG.CENTER) / CFG.CELL, event.shiftKey);
  }

  // 把所有选中任务移动 dx/dy 格（离格时传小数，否则取整到 1 格）
  function nudgeSelected(dx, dy, byOne) {
    const list = selectedQuests();
    if (!list.length) return;
    for (const q of list) {
      let nx = SNBT.asNumber(q.x, 0) + dx;
      let ny = SNBT.asNumber(q.y, 0) + dy;
      if (byOne) { nx = Math.round(nx); ny = Math.round(ny); }
      q.x = SNBT.number(nx, "d");
      q.y = SNBT.number(ny, "d");
      refreshQuestGeometry(q);
    }
    commit("已移动任务，记得保存");
  }

  function toggleRuler() {
    state.showRuler = !state.showRuler;
    el.rulerLayer.classList.toggle("hidden", !state.showRuler);
    if (state.showRuler) updateRuler();
    updateButtons();
  }

  function onKeyDown(event) {
    const tag = (document.activeElement?.tagName || "").toLowerCase();
    const typing = tag === "input" || tag === "textarea" || tag === "select";
    const ctrl = event.ctrlKey || event.metaKey;
    const k = event.key.toLowerCase();
    // Ctrl+S 在输入框里也生效，保存全部已修改文件
    if (ctrl && k === "s") {
      event.preventDefault();
      saveAll();
      return;
    }
    if (typing) return;
    // 移动预览期间：Esc 取消，其余编辑快捷键屏蔽（Shift/Ctrl 修饰键放行）
    if (movePreview) {
      if (event.key === "Escape") { event.preventDefault(); cancelMovePreview(); }
      else if (event.key !== "Shift" && event.key !== "Control" && event.key !== "Alt") event.preventDefault();
      return;
    }
    if (event.key === "Escape" && !el.moreMenu.classList.contains("hidden")) {
      event.preventDefault();
      closeMoreMenu();
      return;
    }

    // F5：重新读盘（Shift+F5 = 连纹理一起重扫），避免浏览器刷新丢掉目录授权
    if (event.key === "F5") {
      event.preventDefault();
      refresh(event.shiftKey);
      return;
    }

    if (ctrl && k === "a") {
      event.preventDefault(); selectAllInChapter(); return;
    }
    if (ctrl && k === "d") {
      event.preventDefault(); clearSelection(); return;
    }
    if (ctrl && (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      const offGrid = event.shiftKey; // Ctrl+Shift+方向键 = 离格微移 1 像素格；Ctrl+方向键 = 整格
      const step = offGrid ? 0.25 : 1;
      if (event.key === "ArrowLeft") nudgeSelected(-step, 0, !offGrid);
      else if (event.key === "ArrowRight") nudgeSelected(step, 0, !offGrid);
      else if (event.key === "ArrowUp") nudgeSelected(0, -step, !offGrid);
      else nudgeSelected(0, step, !offGrid);
      return;
    }
    if (k === "r") { event.preventDefault(); toggleRuler(); return; }

    if (event.key === "Delete" || event.key === "Backspace") {
      if (state.selectedQuestIds.size) { event.preventDefault(); deleteQuest(); }
    } else if (k === "n") {
      event.preventDefault(); addQuest(event.shiftKey);
    } else if (k === "f") {
      event.preventDefault(); fitChapter();
    } else if (event.key === "Escape") {
      clearSelection();
    }
  }

  /* ================= 形状 ================= */
  function shapeOf(quest, chapter) {
    // FTB 里 shape 为空（或 "default"）时依次回退章节默认形状、全局默认形状
    for (const raw of [quest.shape, chapter?.default_quest_shape, state.data?.default_quest_shape]) {
      const value = String(raw || "").trim();
      if (value && value !== "default") return value;
    }
    return "circle";
  }

  // 资源包常用 <基础形状>_important 目录表示“重要任务”高亮形状（轮廓与基础形状相同）
  function shapeInfo(shape) {
    const raw = String(shape || "").trim().toLowerCase();
    const important = raw.endsWith("_important");
    const base = important ? raw.slice(0, -"_important".length) : raw;
    return { base: base || "circle", important };
  }

  // FTB Quests 的 gear 形状：8 个圆角齿，齿顶/齿谷为圆弧、齿侧为斜线（128x128 贴图轮廓）
  function gearPathD(r) {
    const teeth = 8;
    const step = 360 / teeth;
    const rRoot = r * 0.775;
    const tipHalf = 7.5;
    const rootStart = 15;
    const f = (v) => (Math.round(v * 100) / 100).toString();
    const pt = (deg, rad) => {
      const a = (deg * Math.PI) / 180;
      return `${f(Math.cos(a) * rad)} ${f(Math.sin(a) * rad)}`;
    };
    const parts = [];
    for (let i = 0; i < teeth; i++) {
      const base = i * step;
      parts.push(`${i === 0 ? "M" : "L"} ${pt(base - tipHalf, r)}`);
      parts.push(`A ${f(r)} ${f(r)} 0 0 1 ${pt(base + tipHalf, r)}`);
      parts.push(`L ${pt(base + rootStart, rRoot)}`);
      parts.push(`A ${f(rRoot)} ${f(rRoot)} 0 0 1 ${pt(base + step - rootStart, rRoot)}`);
    }
    return `${parts.join(" ")} Z`;
  }

  function questSize(quest) {
    return Math.max(0.4, SNBT.asNumber(quest.size, 1));
  }

  // FTB 里元素宽 = bs × size，而坐标间距按 bs + bp 计算：
  // bs = zoom × 1.5，bp = zoom × quest_spacing / 4，所以元素总比"一格"小
  function elemScale() {
    return 1.5 / (1.5 + state.questSpacing / 4);
  }

  function shapePathD(shape, r) {
    switch (shape) {
      case "square":
        return `M ${-r} ${-r} L ${r} ${-r} L ${r} ${r} L ${-r} ${r} Z`;
      case "rsquare": {
        const c = r * 0.3;
        return `M ${-r + c} ${-r} L ${r - c} ${-r} Q ${r} ${-r} ${r} ${-r + c} L ${r} ${r - c} Q ${r} ${r} ${r - c} ${r} L ${-r + c} ${r} Q ${-r} ${r} ${-r} ${r - c} L ${-r} ${-r + c} Q ${-r} ${-r} ${-r + c} ${-r} Z`;
      }
      case "diamond":
        return `M 0 ${-r} L ${r} 0 L 0 ${r} L ${-r} 0 Z`;
      case "hexagon": {
        const w = r * 0.866;
        return `M 0 ${-r} L ${w} ${-r / 2} L ${w} ${r / 2} L 0 ${r} L ${-w} ${r / 2} L ${-w} ${-r / 2} Z`;
      }
      case "octagon": {
        const c = r * 0.4142;
        return `M ${-c} ${-r} L ${c} ${-r} L ${r} ${-c} L ${r} ${c} L ${c} ${r} L ${-c} ${r} L ${-r} ${c} L ${-r} ${-c} Z`;
      }
      case "pentagon": {
        const pts = [];
        for (let i = 0; i < 5; i++) {
          const a = ((-90 + i * 72) * Math.PI) / 180;
          pts.push(`${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`);
        }
        return `M ${pts.join(" L ")} Z`;
      }
      case "heart":
        return `M 0 ${r * 0.92} C ${-r * 0.3} ${r * 0.62} ${-r} ${r * 0.3} ${-r} ${-r * 0.25} C ${-r} ${-r * 0.75} ${-r * 0.52} ${-r} 0 ${-r * 0.45} C ${r * 0.52} ${-r} ${r} ${-r * 0.75} ${r} ${-r * 0.25} C ${r} ${r * 0.3} ${r * 0.3} ${r * 0.62} 0 ${r * 0.92} Z`;
      case "gear":
        return gearPathD(r);
      case "circle":
      default:
        return `M ${-r} 0 A ${r} ${r} 0 1 0 ${r} 0 A ${r} ${r} 0 1 0 ${-r} 0 Z`;
    }
  }

  /* ================= 工具提示（FTB 风格任务详情） ================= */
  function scheduleTooltip(quest, event) {
    clearTimeout(tooltipTimer);
    tooltipTimer = setTimeout(() => showTooltip(quest, event), 130);
  }

  function showTooltip(quest, event) {
    const box = el.tooltip;
    box.textContent = "";

    const title = document.createElement("div");
    title.className = "ttTitle";
    title.innerHTML = parseMc(questTitle(quest));
    box.appendChild(title);

    if (quest.subtitle) {
      const sub = document.createElement("div");
      sub.className = "ttSub";
      sub.innerHTML = parseMc(quest.subtitle);
      box.appendChild(sub);
    }

    const descEl = renderDescription(quest.description || []);
    if (descEl) box.appendChild(descEl);

    const tasks = quest.tasks || [];
    if (tasks.length) {
      box.appendChild(tooltipSection("任务"));
      for (const task of tasks) {
        const icon = entryIconContext(task);
        box.appendChild(tooltipRow(icon.id, taskText(task), "", icon.nbt));
      }
    }

    const rewards = quest.rewards || [];
    if (rewards.length) {
      box.appendChild(tooltipSection("奖励"));
      for (const reward of rewards) {
        const icon = entryIconContext(reward);
        box.appendChild(tooltipRow(icon.id, rewardText(reward), "", icon.nbt));
      }
    }

    const hint = document.createElement("div");
    hint.className = "ttHint";
    hint.textContent = "拖动移动位置 · 右侧面板可编辑";
    box.appendChild(hint);

    box.classList.remove("hidden");
    moveTooltip(event);
  }

  /* -------- 描述富文本：{image:...} 图片 / {...} 组件(change_page) / {@pagebreak} 分页 -------- */

  // FTB 的 description 是字符串数组，游戏内每个元素独立解析（行与行之间颜色不继承）。
  // 这里逐行单独走 parseMc，最后按 {@pagebreak} 分页，避免颜色/文本效果跨行、跨页泄漏。
  function renderDescription(lines) {
    const list = Array.isArray(lines)
      ? lines.map((v) => String(v ?? ""))
      : String(lines ?? "").split("\n");

    let start = 0;
    let end = list.length;
    while (start < end && !list[start].trim()) start++;
    while (end > start && !list[end - 1].trim()) end--;
    if (start >= end) return null;

    const wrap = document.createElement("div");
    wrap.className = "ttDesc";
    const addPageBreak = () => {
      const hr = document.createElement("div");
      hr.className = "ttPageBreak";
      wrap.appendChild(hr);
    };

    for (let i = start; i < end; i++) {
      const line = list[i];
      if (line.trim() === "{@pagebreak}") { addPageBreak(); continue; }
      const pieces = line.split("{@pagebreak}");
      pieces.forEach((piece, p) => {
        if (p > 0) addPageBreak();
        if (piece) appendRichText(wrap, piece);
      });
      // 行间换行交给 pre-wrap 呈现，空行就是一个空行高度
      if (i < end - 1) wrap.appendChild(document.createTextNode("\n"));
    }
    return wrap;
  }

  function appendRichText(container, text) {
    for (const part of scanRichText(text)) {
      if (part.type === "text") {
        if (!part.value) continue;
        const span = document.createElement("span");
        span.innerHTML = parseMc(part.value);
        container.appendChild(span);
      } else if (part.type === "image") {
        container.appendChild(buildDescImage(part));
      } else if (part.type === "component") {
        container.appendChild(buildDescComponent(part.data));
      }
    }
  }

  // 把文本切成 普通文本 / {image:...} / {...} 组件 三类片段
  function scanRichText(text) {
    const parts = [];
    let buf = "";
    let i = 0;
    while (i < text.length) {
      if (text[i] !== "{") { buf += text[i++]; continue; }
      const end = matchBrace(text, i);
      if (end < 0) { buf += text[i++]; continue; }
      const part = parseRichBlock(text.slice(i + 1, end));
      if (!part) { buf += text.slice(i, end + 1); i = end + 1; continue; }
      if (buf) { parts.push({ type: "text", value: buf }); buf = ""; }
      parts.push(part);
      i = end + 1;
    }
    if (buf) parts.push({ type: "text", value: buf });
    return parts;
  }

  // 从 start 处的 { 找到配对的 }，跳过字符串字面量里的括号
  function matchBrace(text, start) {
    let depth = 0;
    let inStr = false;
    for (let i = start; i < text.length; i++) {
      const ch = text[i];
      if (inStr) {
        if (ch === "\\") i++;
        else if (ch === '"') inStr = false;
        continue;
      }
      if (ch === '"') inStr = true;
      else if (ch === "{") depth++;
      else if (ch === "}") {
        depth--;
        if (!depth) return i;
      }
    }
    return -1;
  }

  function parseRichBlock(inner) {
    const s = String(inner).trim();
    if (!s) return null;

    // 图片：{image:ftb:textures/ftb1.png width:100 height:60 align:center}
    if (/^image\s*:/i.test(s)) {
      const tokens = s.replace(/^image\s*:/i, "").trim().split(/\s+/);
      const ref = tokens.shift() || "";
      if (!ref) return null;
      const opts = {};
      for (const token of tokens) {
        const m = /^([a-z_]+):(.*)$/i.exec(token);
        if (m) opts[m[1].toLowerCase()] = m[2];
      }
      return {
        type: "image",
        ref,
        width: Number(opts.width) || 0,
        height: Number(opts.height) || 0,
        align: String(opts.align || "center").toLowerCase(),
      };
    }

    // 富文本组件：{ "text": "...", "underlined": "true", "clickEvent": { "action": "change_page", "value": "..." } }
    if (s[0] === '"' || s[0] === "{") {
      let data = null;
      try { data = JSON.parse(inner); } catch (error) { data = null; }
      if (!data && window.SNBT) {
        try { data = SNBT.parse(`{${inner}}`); } catch (error) { data = null; }
      }
      if (!data || typeof data !== "object") return null;
      if (!("text" in data) && !("translate" in data)) return null;
      return { type: "component", data };
    }
    return null;
  }

  function buildDescImage(part) {
    const box = document.createElement("div");
    box.className = "ttImage";
    box.dataset.align = part.align;
    const img = document.createElement("img");
    img.alt = part.ref;
    img.decoding = "async";
    if (part.width) img.style.width = `${part.width}px`;
    if (part.height) img.style.height = `${part.height}px`;
    box.appendChild(img);

    const res = window.MCResources;
    const ref = res ? res.parseRef(part.ref) : null;
    const texKey = ref
      ? (typeof res.resolveLegacyKey === "function" ? res.resolveLegacyKey(res.key(ref.ns, ref.path)) : res.resolveKey(res.key(ref.ns, ref.path)))
      : "";
    if (!texKey || !res.has(texKey)) {
      box.classList.add("missing");
      return box;
    }
    const load = typeof res.displayUrl === "function" ? res.displayUrl(texKey) : res.blobUrl(texKey);
    load.then((url) => {
      if (!url || !img.isConnected) return;
      img.src = url;
    }).catch(() => box.classList.add("missing"));
    return box;
  }

  function buildDescComponent(data) {
    const span = document.createElement("span");
    span.className = "ttRichText";
    span.innerHTML = parseMc(data.text != null ? String(data.text) : String(data.translate || ""));

    const yes = (v) => v === true || v === "true";
    if (yes(data.underlined)) span.classList.add("underlined");
    if (yes(data.bold)) span.classList.add("bold");
    if (yes(data.italic)) span.classList.add("italic");
    if (yes(data.strikethrough)) span.classList.add("strikethrough");
    if (data.color) span.classList.add(...mcColorClasses(String(data.color)));

    const click = data.clickEvent || {};
    const action = String(click.action || click.Action || "");
    const value = click.value != null ? String(click.value) : String(click.Value ?? "");
    if (action === "change_page" && value) {
      span.classList.add("questLink");
      span.dataset.quest = value;
      span.title = "点击跳转到目标任务";
      span.addEventListener("click", (event) => {
        event.preventDefault();
        jumpToQuest(value);
      });
    }
    return span;
  }

  // MC 颜色名 / #RRGGBB / 单字符颜色码 → 可用的 class
  const MC_COLOR_NAMES = {
    black: "0", dark_blue: "1", dark_green: "2", dark_aqua: "3", dark_red: "4",
    dark_purple: "5", gold: "6", gray: "7", dark_gray: "8", blue: "9",
    green: "a", aqua: "b", red: "c", light_purple: "d", yellow: "e", white: "f",
  };

  function mcColorClasses(value) {
    const v = String(value).trim().toLowerCase();
    const code = MC_COLOR_NAMES[v] || (/^[0-9a-f]$/.test(v) ? v : "");
    return code ? [`mc-${code}`] : [];
  }

  function tooltipSection(text) {
    const div = document.createElement("div");
    div.className = "ttSection";
    div.textContent = text;
    return div;
  }

  function tooltipRow(iconId, text, extra, nbt = null) {
    const row = document.createElement("div");
    row.className = "ttRow";
    const iconBox = document.createElement("span");
    iconBox.className = "ttIconBox";
    iconBox.appendChild(createIconInner(iconId, 16, nbt));
    const label = document.createElement("span");
    label.innerHTML = parseMc(text);
    row.append(iconBox, label);
    if (extra) {
      const extraEl = document.createElement("span");
      extraEl.className = "ttCount";
      extraEl.textContent = extra;
      row.appendChild(extraEl);
    }
    return row;
  }

  function moveTooltip(event) {
    const box = el.tooltip;
    if (box.classList.contains("hidden")) return;
    const rect = box.getBoundingClientRect();
    let left = event.clientX + 18;
    let top = event.clientY + 14;
    if (left + rect.width > window.innerWidth - 10) left = event.clientX - rect.width - 18;
    if (top + rect.height > window.innerHeight - 10) top = Math.max(10, window.innerHeight - rect.height - 10);
    box.style.left = `${Math.max(10, left)}px`;
    box.style.top = `${top}px`;
  }

  function hideTooltip() {
    clearTimeout(tooltipTimer);
    el.tooltip.classList.add("hidden");
  }

  /* ================= 任务条件 / 奖励可视化编辑 ================= */
  const TASK_TYPE_DEFS = [
    {
      type: "item", label: "物品", icon: "minecraft:diamond", desc: "提交指定物品，可设置数量与 NBT 匹配",
      fields: [
        { key: "item", label: "目标物品", kind: "item", required: true },
        { key: "count", label: "所需数量", kind: "number", suffix: "L", default: 1, min: 1, itemCount: true },
      ],
      note: "物品带有 NBT 或 Item Filters（标签 / OR 过滤器等）时，只要物品 ID 不改就会原样保留；需要改内部 NBT 时可展开下方高级 SNBT。",
    },
    {
      type: "checkmark", label: "勾选标记", icon: "ftblibrary:icons/accept_gray", desc: "手动勾选即可完成，常用于剧情确认",
      fields: [],
    },
    {
      type: "advancement", label: "进度", icon: "minecraft:bookshelf", desc: "达成指定 Minecraft 进度",
      fields: [
        { key: "advancement", label: "进度 ID", kind: "text", required: true, placeholder: "minecraft:story/mine_stone" },
        { key: "criterion", label: "进度标准（criterion，可选）", kind: "text", placeholder: "留空则完成整个进度" },
      ],
    },
    {
      type: "kill", label: "击杀实体", icon: "minecraft:diamond_sword", desc: "击杀指定生物并达到次数",
      fields: [
        { key: "entity", label: "实体 ID", kind: "text", required: true, placeholder: "minecraft:zombie" },
        { key: "value", label: "击杀数量", kind: "number", suffix: "L", default: 1, min: 1 },
      ],
    },
    {
      type: "xp", label: "经验", icon: "minecraft:experience_bottle", desc: "达到目标经验等级或经验点",
      fields: [
        { key: "value", label: "目标数值", kind: "number", suffix: "L", default: 1, min: 1 },
        { key: "points", label: "按经验点计算（points）", kind: "bool", help: "不勾选时按经验等级计算" },
      ],
    },
    {
      type: "dimension", label: "进入维度", icon: "minecraft:nether_portal", desc: "进入指定维度",
      fields: [
        { key: "dimension", label: "维度 ID", kind: "text", required: true, placeholder: "minecraft:the_nether" },
      ],
    },
    {
      type: "biome", label: "进入生物群系", icon: "minecraft:oak_sapling", desc: "到访指定生物群系",
      fields: [
        { key: "biome", label: "生物群系 ID", kind: "text", required: true, placeholder: "minecraft:plains" },
      ],
    },
    {
      type: "structure", label: "发现结构", icon: "minecraft:filled_map", desc: "找到指定结构",
      fields: [
        { key: "structure", label: "结构 ID", kind: "text", required: true, placeholder: "minecraft:village_plains" },
      ],
    },
    {
      type: "stat", label: "统计数值", icon: "minecraft:iron_sword", desc: "原版统计达到目标值",
      fields: [
        { key: "stat", label: "统计项", kind: "text", required: true, placeholder: "minecraft:walk_one_cm" },
        { key: "value", label: "目标数值", kind: "number", default: 1, min: 0 },
      ],
    },
    {
      type: "location", label: "到达坐标", icon: "minecraft:compass", desc: "到达指定维度的坐标范围",
      fields: [
        { key: "dim", label: "维度 ID", kind: "text", placeholder: "minecraft:overworld" },
        { key: "ignore_dim", label: "忽略维度（ignore_dim）", kind: "bool" },
        { key: "x", label: "X 坐标", kind: "number", default: 0 },
        { key: "y", label: "Y 坐标", kind: "number", default: 64 },
        { key: "z", label: "Z 坐标", kind: "number", default: 0 },
        { key: "w", label: "X 范围（w）", kind: "number", default: 1, min: 1 },
        { key: "h", label: "Y 范围（h）", kind: "number", default: 1, min: 1 },
        { key: "d", label: "Z 范围（d）", kind: "number", default: 1, min: 1 },
      ],
    },
    {
      type: "observation", label: "观察", icon: "minecraft:spyglass", desc: "观察指定目标一段时间",
      fields: [
        { key: "observe_type", label: "观察类型编号", kind: "number", default: 0, min: 0, help: "FTB 的 observe_type 数字，不同数字对应方块 / 实体 / 物品等目标" },
        { key: "to_observe", label: "观察目标 ID", kind: "text", placeholder: "例如 minecraft:stone 或 minecraft:zombie" },
        { key: "timer", label: "计时（tick，0 表示不要求）", kind: "number", suffix: "L", default: 0, min: 0 },
      ],
    },
    {
      type: "fluid", label: "获取流体", icon: "minecraft:water_bucket", desc: "获取指定数量的流体",
      fields: [
        { key: "fluid", label: "流体 ID", kind: "text", required: true, placeholder: "minecraft:water" },
        { key: "fluid_nbt", label: "流体 NBT（可选）", kind: "text" },
        { key: "amount", label: "数量（mB）", kind: "number", suffix: "L", default: 1000, min: 1 },
      ],
    },
    {
      type: "forge_energy", label: "Forge 能量", icon: "minecraft:redstone_block", desc: "获取 FE / RF 能量",
      fields: [
        { key: "value", label: "所需能量（FE / RF）", kind: "number", suffix: "L", default: 1000, min: 1 },
      ],
    },
    {
      type: "gamestage", label: "游戏阶段", icon: "minecraft:beacon", desc: "解锁指定游戏阶段",
      fields: [
        { key: "stage", label: "阶段名称", kind: "text", required: true, placeholder: "stage_name" },
      ],
    },
    {
      type: "questsadditions:time", label: "游戏时间", icon: "minecraft:clock", desc: "Quests Additions：累计游戏时间",
      fields: [
        { key: "elapsedTime", label: "累计时间（tick）", kind: "number", suffix: "L", default: 2000, min: 1, help: "20 tick = 1 秒，2000 tick = 100 秒" },
      ],
    },
    {
      type: "custom", label: "自定义", icon: "ftblibrary:icons/color_hsb", desc: "自定义类型，使用高级 SNBT 编辑字段",
      fields: [],
      note: "自定义任务没有固定字段，可以在下方高级 SNBT 中填写。",
    },
  ];

  const REWARD_TYPE_DEFS = [
    {
      type: "item", label: "物品", icon: "minecraft:chest", desc: "发放指定物品，可设置数量与随机加成",
      fields: [
        { key: "item", label: "奖励物品", kind: "item", required: true },
        { key: "count", label: "数量", kind: "number", default: 1, min: 1, itemCount: true },
        { key: "random_bonus", label: "随机额外数量（可选）", kind: "number", min: 0 },
        { key: "only_one", label: "背包已有则不发放（only_one）", kind: "bool" },
      ],
      note: "物品带有 NBT 或 Item Filters 时，只要物品 ID 不改就会原样保留；需要改内部 NBT 时可展开下方高级 SNBT。",
    },
    {
      type: "xp", label: "经验值", icon: "minecraft:experience_bottle", desc: "发放经验值",
      fields: [
        { key: "xp", label: "经验值", kind: "number", default: 20, min: 1 },
      ],
    },
    {
      type: "xp_levels", label: "经验等级", icon: "minecraft:experience_bottle", desc: "发放经验等级",
      fields: [
        { key: "xp_levels", label: "经验等级", kind: "number", default: 1, min: 1 },
      ],
    },
    {
      type: "choice", label: "选择奖励", icon: "minecraft:chest", desc: "从奖励表中选择一项领取",
      fields: [
        { key: "table_id", label: "奖励表", kind: "table", required: true },
      ],
    },
    {
      type: "random", label: "随机奖励", icon: "minecraft:trapped_chest", desc: "从奖励表中随机抽取一项",
      fields: [
        { key: "table_id", label: "奖励表", kind: "table", required: true },
      ],
    },
    {
      type: "loot", label: "战利品袋", icon: "minecraft:shulker_box", desc: "以战利品袋形式发放奖励表",
      fields: [
        { key: "table_id", label: "奖励表", kind: "table", required: true },
      ],
    },
    {
      type: "all_table", label: "全表奖励", icon: "minecraft:barrel", desc: "发放奖励表中的全部奖励",
      fields: [
        { key: "table_id", label: "奖励表", kind: "table", required: true },
      ],
    },
    {
      type: "command", label: "命令", icon: "minecraft:command_block", desc: "领取时执行一条命令",
      fields: [
        { key: "command", label: "命令（支持 @p、{x}/{y}/{z} 等变量）", kind: "textarea", required: true, placeholder: "/give @p minecraft:diamond 1" },
        { key: "title", label: "显示标题", kind: "text", placeholder: "例如：奖励一个钻石" },
        { key: "icon", label: "自定义图标（物品 ID，可选）", kind: "icon" },
        { key: "console", label: "由控制台执行（console）", kind: "bool" },
        { key: "elevate_perms", label: "管理员权限执行（elevate_perms）", kind: "bool" },
        { key: "silent", label: "静默执行（silent）", kind: "bool" },
      ],
    },
    {
      type: "toast", label: "提示消息", icon: "minecraft:paper", desc: "领取时弹出提示框",
      fields: [
        { key: "title", label: "提示标题", kind: "text", required: true },
        { key: "description", label: "提示描述", kind: "textarea" },
        { key: "icon", label: "自定义图标（物品 ID，可选）", kind: "icon" },
      ],
    },
    {
      type: "advancement", label: "进度", icon: "minecraft:bookshelf", desc: "直接授予指定进度",
      fields: [
        { key: "advancement", label: "进度 ID", kind: "text", required: true, placeholder: "minecraft:story/mine_stone" },
        { key: "criterion", label: "进度标准（criterion，可选）", kind: "text" },
      ],
    },
    {
      type: "gamestage", label: "游戏阶段", icon: "minecraft:beacon", desc: "授予或移除游戏阶段",
      fields: [
        { key: "stage", label: "阶段名称", kind: "text", required: true, placeholder: "stage_name" },
        { key: "silent", label: "静默授予（silent）", kind: "bool" },
        { key: "remove", label: "移除阶段（remove）", kind: "bool" },
      ],
    },
    {
      type: "custom", label: "自定义", icon: "ftblibrary:icons/color_hsb", desc: "自定义类型，使用高级 SNBT 编辑字段",
      fields: [],
      note: "自定义奖励没有固定字段，可以在下方高级 SNBT 中填写。",
    },
  ];

  const TASK_COMMON_FIELDS = [
    { key: "title", label: "自定义标题（可选）", kind: "text", placeholder: "留空则按任务类型自动显示" },
    { key: "icon", label: "自定义图标（物品 ID，可选）", kind: "icon" },
    { key: "disable_toast", label: "完成时不弹出提示", kind: "bool" },
    { key: "secret", label: "隐藏任务（secret）", kind: "bool" },
  ];

  const REWARD_COMMON_FIELDS = [
    {
      key: "auto", label: "自动领取（auto）", kind: "select",
      options: [["", "默认（不自动领取）"], ["enabled", "自动领取"], ["disabled", "关闭"], ["no_toast", "自动领取但不弹提示"], ["invisible", "自动领取且隐藏"]],
    },
    { key: "exclude_from_claim_all", label: "从「领取全部」中排除", kind: "bool" },
    { key: "team_reward", label: "全队奖励（team_reward）", kind: "bool" },
    { key: "title", label: "自定义标题（可选）", kind: "text", placeholder: "留空则按奖励类型自动显示" },
    { key: "icon", label: "自定义图标（物品 ID，可选）", kind: "icon" },
  ];

  const FALLBACK_ITEM_IDS = [
    "minecraft:oak_log", "minecraft:oak_planks", "minecraft:cobblestone", "minecraft:stone",
    "minecraft:coal", "minecraft:iron_ingot", "minecraft:gold_ingot", "minecraft:diamond",
    "minecraft:emerald", "minecraft:redstone", "minecraft:lapis_lazuli", "minecraft:quartz",
    "minecraft:stick", "minecraft:string", "minecraft:leather", "minecraft:feather",
    "minecraft:bone", "minecraft:gunpowder", "minecraft:ender_pearl", "minecraft:blaze_rod",
    "minecraft:bread", "minecraft:apple", "minecraft:golden_apple", "minecraft:carrot",
    "minecraft:potato", "minecraft:torch", "minecraft:crafting_table", "minecraft:furnace",
    "minecraft:chest", "minecraft:wooden_pickaxe", "minecraft:stone_pickaxe", "minecraft:iron_pickaxe",
    "minecraft:diamond_pickaxe", "minecraft:diamond_sword", "minecraft:shield", "minecraft:bow",
    "minecraft:arrow", "minecraft:bucket", "minecraft:water_bucket", "minecraft:lava_bucket",
    "minecraft:experience_bottle", "minecraft:netherrack", "minecraft:soul_sand", "minecraft:obsidian",
    "minecraft:flint_and_steel", "minecraft:book", "minecraft:enchanted_book", "minecraft:potion",
    "minecraft:compass", "minecraft:clock", "minecraft:filled_map", "minecraft:name_tag",
  ];

  function typeDefsFor(kind) {
    return kind === "task" ? TASK_TYPE_DEFS : REWARD_TYPE_DEFS;
  }

  function normalizedEntryType(type) {
    return String(type || "").trim().toLowerCase().replace(/^ftbquests:/, "");
  }

  function findTypeDef(kind, type) {
    const key = normalizedEntryType(type);
    return typeDefsFor(kind).find((def) => def.type === key) || null;
  }

  function entryTypeIcon(kind, def) {
    if (def && def.icon) return def.icon;
    const key = def ? def.type : "";
    return (kind === "task" && TASK_DEFAULT_ICONS[key]) || typeIconRef(key) || "minecraft:diamond";
  }

  function entryNumberNode(value, suffix = "") {
    const text = String(value ?? "").trim();
    if (!text) return null;
    const num = Number(text);
    if (!Number.isFinite(num)) return null;
    const suf = suffix || "";
    if (suf.toLowerCase() === "l" && /^-?\d+$/.test(text)) return SNBT.number(num, "L", `${text}L`);
    return SNBT.number(num, suf);
  }

  function applyEntryFieldDefault(draft, f) {
    if (f.kind !== "number" || f.default === undefined) return;
    const node = entryNumberNode(f.default, f.suffix);
    if (node) draft[f.key] = node;
  }

  function makeNewEntry(kind, type) {
    const entry = { id: newId(), type };
    const def = findTypeDef(kind, type);
    if (def) for (const f of def.fields || []) applyEntryFieldDefault(entry, f);
    return entry;
  }

  function carryCommonEntryFields(kind, source) {
    const out = {};
    const keys = kind === "task"
      ? ["extraquests_options", "title", "icon", "disable_toast", "secret"]
      : ["extraquests_options", "auto", "exclude_from_claim_all", "team_reward", "title", "icon"];
    for (const key of keys) if (source[key] !== undefined) out[key] = source[key];
    return out;
  }

  function switchEditorType(editor, type) {
    const carried = carryCommonEntryFields(editor.kind, editor.draft);
    const draft = { ...carried, id: editor.draft.id || newId(), type };
    const def = findTypeDef(editor.kind, type);
    if (def) for (const f of def.fields || []) applyEntryFieldDefault(draft, f);
    editor.draft = draft;
    renderInspector();
  }

  function switchEditorToOtherType(editor) {
    const carried = carryCommonEntryFields(editor.kind, editor.draft);
    editor.draft = { ...carried, id: editor.draft.id || newId(), type: "" };
    renderInspector();
  }

  function itemStackId(draft, key = "item") {
    const value = draft[key];
    if (!value) return "";
    if (typeof value === "string") return value;
    if (typeof value === "object") return String(value.id || "");
    return String(value);
  }

  function itemStackCount(draft) {
    const item = draft.item;
    if (draft.count !== undefined) return SNBT.asNumber(draft.count, "");
    if (item && typeof item === "object") {
      const count = item.Count !== undefined ? item.Count : item.count;
      if (count !== undefined) return SNBT.asNumber(count, "");
    }
    return "";
  }

  function setItemStackId(draft, key, id) {
    const old = draft[key];
    if (!id) { delete draft[key]; return; }
    if (old && typeof old === "object") {
      // ID 未变时保留对象里的 NBT / ForgeCaps / Item Filters 数据
      if (String(old.id || "").toLowerCase() === id.toLowerCase()) return;
      draft[key] = id;
      return;
    }
    if (old !== id) draft[key] = id;
  }

  function fieldNumberValue(draft, f) {
    if (draft[f.key] !== undefined) return SNBT.asNumber(draft[f.key], "");
    if (f.itemCount) {
      const count = itemStackCount(draft);
      if (count !== "") return count;
    }
    return f.default !== undefined ? f.default : "";
  }

  function getRewardTables() {
    if (rewardTableCache) return rewardTableCache;
    const tables = [];
    for (const [path, file] of state.files) {
      if (!/reward_tables\/.+\.snbt$/i.test(path)) continue;
      const data = file.data;
      if (!data || typeof data !== "object") continue;
      const rawId = typeof data.id === "string" ? data.id : idText(data.id);
      let dec = "";
      if (/^[0-9a-fA-F]+$/.test(rawId)) {
        try { dec = BigInt("0x" + rawId).toString(); } catch { dec = rawId; }
      } else {
        dec = rawId;
      }
      const name = data.title || (data.loot_crate && data.loot_crate.item_name) || path.split("/").pop();
      tables.push({ id: rawId, dec, title: plainText(name), path });
    }
    tables.sort((a, b) => a.title.localeCompare(b.title, "zh-Hans-CN"));
    rewardTableCache = tables;
    return tables;
  }

  function tableIdDecimal(value) {
    if (value == null) return "";
    if (typeof value === "object" && value.__snbt === "number") {
      if (value.raw) return String(value.raw).replace(/[lL]$/, "");
      return String(value.value ?? "");
    }
    const text = String(value).trim().replace(/[lL]$/, "");
    if (/^[0-9a-fA-F]{16}$/.test(text)) {
      try { return BigInt("0x" + text).toString(); } catch { return text; }
    }
    return text;
  }

  function parseTableIdInput(text) {
    const raw = String(text || "").trim().replace(/[lL]$/, "");
    if (!raw) return "";
    if (/^\d+$/.test(raw)) return raw;
    if (/^[0-9a-fA-F]{16}$/.test(raw)) {
      try { return BigInt("0x" + raw).toString(); } catch { return null; }
    }
    return null;
  }

  function makeTableIdNode(decimal) {
    const text = String(decimal || "").trim();
    if (!/^\d+$/.test(text)) return null;
    const num = Number(text);
    if (!Number.isFinite(num)) return null;
    return SNBT.number(num, "L", `${text}L`);
  }

  function findRewardTable(value) {
    const dec = tableIdDecimal(value);
    if (!dec) return null;
    return getRewardTables().find((table) => table.dec === dec) || null;
  }

  function tableTitleSuffix(value) {
    const table = findRewardTable(value);
    return table ? `「${table.title}」` : "";
  }

  function openModalBase(titleText, boxClass = "") {
    if (activeModalClose) activeModalClose();
    const overlay = document.createElement("div");
    overlay.className = "modalOverlay";
    const box = document.createElement("div");
    box.className = `modalBox ${boxClass}`.trim();
    const head = document.createElement("div");
    head.className = "modalHead";
    const titleEl = document.createElement("span");
    titleEl.textContent = titleText;
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "modalClose";
    closeBtn.title = "关闭";
    closeBtn.textContent = "×";
    head.append(titleEl, closeBtn);
    const body = document.createElement("div");
    body.className = "modalBody";
    box.append(head, body);
    overlay.appendChild(box);
    let closed = false;
    const onKey = (e) => { if (e.key === "Escape") { e.preventDefault(); close(); } };
    function close() {
      if (closed) return;
      closed = true;
      document.removeEventListener("keydown", onKey);
      overlay.remove();
      if (activeModalClose === close) activeModalClose = null;
    }
    closeBtn.addEventListener("click", close);
    overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) close(); });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(overlay);
    activeModalClose = close;
    return { overlay, box, body, head, close };
  }

  function openTypePicker(kind, onPick) {
    const isTask = kind === "task";
    const { body, close } = openModalBase(isTask ? "选择任务条件类型" : "选择奖励类型", "typePickerBox");
    const hint = document.createElement("div");
    hint.className = "modalHint";
    hint.textContent = isTask ? "选择一种任务条件，再填写对应参数" : "选择一种奖励，再填写对应参数";
    const grid = document.createElement("div");
    grid.className = "typePickerGrid";
    const pick = (type) => { close(); onPick(type); };
    for (const def of typeDefsFor(kind)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "typePickCard";
      btn.dataset.type = def.type;
      const iconBox = document.createElement("span");
      iconBox.className = "typePickIcon";
      iconBox.appendChild(createIconInner(entryTypeIcon(kind, def), 26));
      const textBox = document.createElement("span");
      textBox.className = "typePickText";
      const nameEl = document.createElement("span");
      nameEl.className = "typePickName";
      nameEl.textContent = def.label;
      const descEl = document.createElement("span");
      descEl.className = "typePickDesc";
      descEl.textContent = def.desc || "";
      textBox.append(nameEl, descEl);
      btn.append(iconBox, textBox);
      btn.addEventListener("click", () => pick(def.type));
      grid.appendChild(btn);
    }
    const other = document.createElement("button");
    other.type = "button";
    other.className = "typePickCard";
    other.dataset.type = "__other__";
    const otherIcon = document.createElement("span");
    otherIcon.className = "typePickIcon";
    otherIcon.appendChild(createIconInner("minecraft:name_tag", 26));
    const otherText = document.createElement("span");
    otherText.className = "typePickText";
    const otherName = document.createElement("span");
    otherName.className = "typePickName";
    otherName.textContent = "其他 / 模组类型";
    const otherDesc = document.createElement("span");
    otherDesc.className = "typePickDesc";
    otherDesc.textContent = "手动填写类型 ID，使用高级 SNBT 编辑字段";
    otherText.append(otherName, otherDesc);
    other.append(otherIcon, otherText);
    other.addEventListener("click", () => pick("__other__"));
    grid.appendChild(other);
    body.append(hint, grid);
  }

  function resourceItemIds() {
    const res = window.MCResources;
    if (res && typeof res.listItemIds === "function") {
      const list = res.listItemIds();
      if (list && list.length) return list;
    }
    return FALLBACK_ITEM_IDS;
  }

  let itemPickerEntriesCache = null;
  let itemPickerEntriesSource = null;
  let itemPickerEntriesLang = null;

  function openItemPicker(currentId, onPick) {
    const { body, close } = openModalBase("选择物品", "itemPickerBox");
    const search = document.createElement("input");
    search.type = "search";
    search.className = "itemPickerSearch";
    search.placeholder = "搜索物品 ID 或中文名，例如 diamond / 钻石";
    const hint = document.createElement("div");
    hint.className = "itemPickHint";
    const listEl = document.createElement("div");
    listEl.className = "itemPickList";
    body.append(search, hint, listEl);
    const all = resourceItemIds();
    const getEntries = () => {
      if (itemPickerEntriesCache && itemPickerEntriesSource === all && itemPickerEntriesLang === langTable) {
        return itemPickerEntriesCache;
      }
      const entries = all.map((id) => {
        const name = itemName(id);
        return { id, name, idLower: id.toLowerCase(), nameLower: String(name).toLowerCase() };
      });
      itemPickerEntriesCache = entries;
      itemPickerEntriesSource = all;
      itemPickerEntriesLang = langTable;
      return entries;
    };
    let shown = [];
    const render = () => {
      const query = search.value.trim().toLowerCase();
      let matched;
      if (!query) {
        matched = getEntries().filter((entry) => entry.id.startsWith("minecraft:")).slice(0, 80);
        hint.textContent = `常用物品（输入关键词搜索全部 ${all.length} 个物品）`;
      } else {
        const tokens = query.split(/\s+/).filter(Boolean);
        const allMatched = getEntries().filter((entry) => tokens.every((t) => entry.idLower.includes(t) || entry.nameLower.includes(t)));
        hint.textContent = `匹配 ${allMatched.length} 个物品` + (allMatched.length > 120 ? "，显示前 120 个" : "");
        matched = allMatched.slice(0, 120);
      }
      shown = matched;
      listEl.textContent = "";
      if (!matched.length) {
        const empty = document.createElement("div");
        empty.className = "inlineMeta";
        empty.textContent = "没有匹配的物品，可直接在输入框填写物品 ID";
        listEl.appendChild(empty);
        return;
      }
      for (const item of matched) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "itemPickRow";
        btn.dataset.id = item.id;
        const iconWrap = document.createElement("span");
        iconWrap.className = "itemPickIcon";
        iconWrap.appendChild(createIconInner(item.id, 20));
        const nameEl = document.createElement("span");
        nameEl.className = "itemPickName";
        nameEl.textContent = item.name;
        const idEl = document.createElement("span");
        idEl.className = "itemPickId";
        idEl.textContent = item.id;
        btn.append(iconWrap, nameEl, idEl);
        btn.addEventListener("click", () => { close(); onPick(item.id); });
        listEl.appendChild(btn);
      }
    };
    search.addEventListener("input", render);
    search.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && shown.length) {
        e.preventDefault();
        const id = shown[0].id;
        close();
        onPick(id);
      }
    });
    render();
    if (search.focus) search.focus();
  }

  /* ================= 属性面板 ================= */
  function renderInspector() {
    el.inspectorContent.textContent = "";
    const chapter = state.selectedChapter;
    const quest = selectedQuest();
    const link = quest ? null : selectedLink();
    el.inspectorTarget.textContent = quest ? "任务" : link ? "跳转链接" : chapter ? "章节" : "—";

    if (!chapter) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "载入任务书后，在这里编辑章节与任务属性。";
      el.inspectorContent.appendChild(empty);
      return;
    }

    // 右侧栏只显示当前选中对象的属性，避免章节属性与任务属性同时堆叠
    if (quest) {
      appendInspectorNav(chapter);
      if (state.selectedQuestIds.size > 1) {
        const { panel, body } = makePanel("多选");
        const p = document.createElement("p");
        p.className = "empty";
        p.textContent = `已选中 ${state.selectedQuestIds.size} 个任务：可拖动整体移动、Delete 批量删除、Ctrl+方向键微调位置。`;
        body.appendChild(p);
        el.inspectorContent.appendChild(panel);
      }
      el.inspectorContent.appendChild(buildQuestPanel(quest, chapter));
      return;
    }
    if (link) {
      appendInspectorNav(chapter);
      el.inspectorContent.appendChild(buildLinkPanel(link));
      return;
    }
    el.inspectorContent.appendChild(buildChapterPanel(chapter));
  }

  function appendInspectorNav(chapter) {
    const bar = document.createElement("div");
    bar.className = "inspectorNav";
    const label = document.createElement("span");
    label.className = "inspectorNavLabel";
    label.textContent = `当前章节：${plainText(chapter.title || chapter.__name || "未命名")}`;
    label.title = label.textContent;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn small";
    btn.textContent = "章节属性";
    btn.title = "取消选中并返回章节属性 (Esc)";
    btn.addEventListener("click", () => clearSelection());
    bar.append(label, btn);
    el.inspectorContent.appendChild(bar);
  }

  function buildChapterPanel(chapter) {
    const { panel, body } = makePanel("章节属性");

    body.appendChild(field("章节标题（支持 & 颜色代码）",
      textInput(chapter.title || "", (v) => setValue(chapter, "title", v))));
    body.appendChild(field("章节副标题",
      textInput(chapter.subtitle || "", (v) => setValue(chapter, "subtitle", v))));
    body.appendChild(field("文件名（filename）",
      textInput(chapter.filename || "", (v) => setValue(chapter, "filename", v))));

    const iconRow = document.createElement("div");
    iconRow.className = "field";
    const iconLabel = document.createElement("label");
    iconLabel.textContent = "章节图标（物品 ID）";
    iconRow.appendChild(iconLabel);
    iconRow.appendChild(iconEditor(normalizeItemId(chapter.icon), 30, (id) => setValue(chapter, "icon", id), resolveItemIds(chapter.icon)[0]));
    body.appendChild(iconRow);

    const groupOptions = [["", "（未分组）"]].concat(
      state.groups.map((g) => [idText(g.id), `${plainText(g.title || idText(g.id))} (${idText(g.id)})`])
    );
    body.appendChild(field("章节分组", selectInput(chapter.group || "", groupOptions, (v) => setMaybe(chapter, "group", v))));

    const row = document.createElement("div");
    row.className = "row";
    row.append(
      field("默认形状", selectInput(String(chapter.default_quest_shape || ""), SHAPES, (v) => setMaybe(chapter, "default_quest_shape", v))),
      field("排序 order_index", numberInput(SNBT.asNumber(chapter.order_index, 0), (v) => setNumber(chapter, "order_index", v, ""), 1))
    );
    body.appendChild(row);

    body.appendChild(checkField("默认隐藏依赖线", Boolean(chapter.default_hide_dependency_lines),
      (v) => setMaybe(chapter, "default_hide_dependency_lines", v)));

    body.appendChild(field("文件路径", textInput(chapter.__path || "", null, { readonly: true })));

    const meta = document.createElement("div");
    meta.className = "inlineMeta";
    meta.textContent = `${(chapter.quests || []).length} 个任务 · ${(chapter.images || []).length} 张装饰图 · ${(chapter.quest_links || []).length} 个跳转链接`;
    body.appendChild(meta);

    return panel;
  }

  function buildQuestPanel(quest, chapter) {
    const { panel, body } = makePanel(`任务属性 · ${quest.id}`);
    coordInputs = null;

    body.appendChild(field("任务 ID", textInput(quest.id || "", (v) => setQuestId(quest, v))));
    body.appendChild(field("标题（留空则显示第一个任务条件的名称，物品条件显示物品名）",
      textInput(quest.title || "", (v) => setValue(quest, "title", v), { placeholder: plainText(taskTitle((quest.tasks || [])[0])) })));
    body.appendChild(field("副标题", textInput(quest.subtitle || "", (v) => setValue(quest, "subtitle", v))));

    const iconField = document.createElement("div");
    iconField.className = "field";
    const iconLabel = document.createElement("label");
    iconLabel.textContent = "图标（物品 ID，留空则用首个任务物品）";
    // 图标留空时预览也要跟画布节点一致：显示首个任务物品（包括 Item Filters 展开后的物品）
    const ownIcon = resolveItemEntries(quest.icon)[0] || null;
    const fallbackIcon = ownIcon || questIconEntries(quest)[0] || null;
    iconField.append(iconLabel, iconEditor(normalizeItemId(quest.icon), 30, (id) => setValue(quest, "icon", id),
      fallbackIcon ? fallbackIcon.id : "", fallbackIcon ? fallbackIcon.nbt : null));
    body.appendChild(iconField);

    const posRow = document.createElement("div");
    posRow.className = "row";
    const xInput = numberInput(SNBT.asNumber(quest.x, 0), (v) => setNumber(quest, "x", v, "d"), 0.25);
    const yInput = numberInput(SNBT.asNumber(quest.y, 0), (v) => setNumber(quest, "y", v, "d"), 0.25);
    posRow.append(field("X 坐标", xInput), field("Y 坐标", yInput));
    body.appendChild(posRow);
    coordInputs = { x: xInput, y: yInput };

    const sizeRow = document.createElement("div");
    sizeRow.className = "row";
    sizeRow.append(
      field("大小 size", numberInput(SNBT.asNumber(quest.size, 1), (v) => setNumber(quest, "size", v, "d"), 0.25)),
      field("形状", selectInput(String(quest.shape || ""), SHAPES, (v) => setMaybe(quest, "shape", v)))
    );
    body.appendChild(sizeRow);

    body.appendChild(checkField("隐藏依赖线", Boolean(quest.hide_dependency_lines),
      (v) => setMaybe(quest, "hide_dependency_lines", v)));

    body.appendChild(field("依赖任务 ID（每行一个）",
      textareaInput((quest.dependencies || []).join("\n"), (v) => setArrayLines(quest, "dependencies", v), 3)));

    body.appendChild(field("描述（每行一段，支持 & 颜色代码）",
      textareaInput((quest.description || []).join("\n"), (v) => setArrayLines(quest, "description", v, true), 4)));

    // 任务条件
    body.appendChild(makeEntriesBlock(quest, "任务条件", quest.tasks || [], "tasks", "task"));

    // 奖励
    body.appendChild(makeEntriesBlock(quest, "奖励", quest.rewards || [], "rewards", "reward"));

    return panel;
  }

  function makeEntriesBlock(quest, title, entries, fieldKey, kind) {
    const isTask = kind === "task";
    const wrap = document.createElement("div");
    wrap.className = "field";

    const label = document.createElement("label");
    label.textContent = `${title}（${entries.length}）`;
    wrap.appendChild(label);

    const list = document.createElement("div");
    list.className = "entryList";
    if (!entries.length) {
      const none = document.createElement("div");
      none.className = "inlineMeta";
      none.textContent = "（暂无）";
      list.appendChild(none);
    } else {
      entries.forEach((entry, index) => {
        const row = document.createElement("div");
        row.className = "entryRow";
        row.title = `点击编辑${title}`;
        const iconBox = document.createElement("div");
        iconBox.className = "entryIcon";
        const entryIcon = entryIconContext(entry);
        iconBox.appendChild(createIconInner(entryIcon.id, 20, entryIcon.nbt));
        const text = document.createElement("div");
        text.className = "entryText";
        text.innerHTML = parseMc(isTask ? taskText(entry) : rewardText(entry));
        const type = document.createElement("div");
        type.className = "entryType";
        type.textContent = String(entry.type || "?");
        const actions = document.createElement("div");
        actions.className = "entryActions";
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "iconBtn";
        editBtn.title = `编辑这个${isTask ? "任务条件" : "奖励"}`;
        editBtn.textContent = "✎";
        editBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          startEditEntry(quest, fieldKey, kind, index, entry);
        });
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "iconBtn danger";
        delBtn.title = `删除这个${isTask ? "任务条件" : "奖励"}`;
        delBtn.textContent = "×";
        delBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          deleteEntry(quest, fieldKey, kind, index);
        });
        actions.append(editBtn, delBtn);
        row.append(iconBox, text, type, actions);
        row.addEventListener("click", (e) => {
          if (e.target && e.target.closest && e.target.closest("button")) return;
          startEditEntry(quest, fieldKey, kind, index, entry);
        });
        list.appendChild(row);
      });
    }
    wrap.appendChild(list);

    const editing = entryEditor && entryEditor.quest === quest && entryEditor.fieldKey === fieldKey ? entryEditor : null;
    if (editing) {
      wrap.appendChild(buildEntryEditor(editing));
    } else {
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn small addEntryBtn";
      addBtn.textContent = isTask ? "＋ 添加任务条件" : "＋ 添加奖励";
      addBtn.addEventListener("click", () => {
        openTypePicker(kind, (type) => {
          if (type === "__other__") {
            entryEditor = { quest, fieldKey, kind, index: null, draft: { id: newId(), type: "" } };
          } else {
            entryEditor = { quest, fieldKey, kind, index: null, draft: makeNewEntry(kind, type) };
          }
          renderInspector();
        });
      });
      wrap.appendChild(addBtn);
    }

    return wrap;
  }

  function startEditEntry(quest, fieldKey, kind, index, entry) {
    let draft;
    try {
      draft = SNBT.parse(SNBT.stringify(entry));
    } catch {
      draft = { ...entry };
    }
    entryEditor = { quest, fieldKey, kind, index, draft };
    renderInspector();
  }

  function deleteEntry(quest, fieldKey, kind, index) {
    const isTask = kind === "task";
    if (!confirm(`确定删除这个${isTask ? "任务条件" : "奖励"}吗？`)) return;
    const list = Array.isArray(quest[fieldKey]) ? [...quest[fieldKey]] : [];
    list.splice(index, 1);
    quest[fieldKey] = list;
    if (entryEditor && entryEditor.quest === quest && entryEditor.fieldKey === fieldKey) entryEditor = null;
    commit(isTask ? "已删除任务条件，记得保存" : "已删除奖励，记得保存");
    renderInspector();
  }

  function buildEntryEditor(editor) {
    const isTask = editor.kind === "task";
    const draft = editor.draft;
    const def = findTypeDef(editor.kind, draft.type);
    const wrap = document.createElement("div");
    wrap.className = "entryEditor";

    const head = document.createElement("div");
    head.className = "entryEditorHead";
    const headText = document.createElement("div");
    headText.className = "entryEditorHeadText";
    const titleEl = document.createElement("div");
    titleEl.className = "entryEditorTitle";
    titleEl.textContent = `${editor.index == null ? "添加" : "编辑"}${isTask ? "任务条件" : "奖励"}`;
    const typeEl = document.createElement("div");
    typeEl.className = "entryEditorType";
    typeEl.textContent = `${def ? def.label : "其他类型"} · ${draft.type || "未填写类型"}`;
    headText.append(titleEl, typeEl);
    const changeTypeBtn = document.createElement("button");
    changeTypeBtn.type = "button";
    changeTypeBtn.className = "btn small";
    changeTypeBtn.textContent = "更换类型";
    changeTypeBtn.addEventListener("click", () => {
      openTypePicker(editor.kind, (type) => {
        if (type === "__other__") {
          switchEditorToOtherType(editor);
          return;
        }
        if (normalizedEntryType(editor.draft.type) === type) return;
        switchEditorType(editor, type);
      });
    });
    head.append(headText, changeTypeBtn);
    wrap.appendChild(head);

    let rawArea = null;
    let rawDirty = false;
    const syncRaw = () => {
      if (!rawDirty && rawArea) rawArea.value = SNBT.stringify(editor.draft);
    };

    if (!def) {
      const typeField = field("类型 ID（必填）",
        textInput(editor.draft.type || "", (v) => {
          editor.draft.type = v.trim();
          syncRaw();
        }, { placeholder: "modid:task_name" }));
      wrap.appendChild(typeField);
    }
    if (def && def.note) {
      const note = document.createElement("div");
      note.className = "entryEditorNote";
      note.textContent = def.note;
      wrap.appendChild(note);
    } else if (!def) {
      const note = document.createElement("div");
      note.className = "entryEditorNote";
      note.textContent = "这是未预设的任务/奖励类型，请填写类型 ID，并在下方高级 SNBT 中填写字段。";
      wrap.appendChild(note);
    }

    for (const f of def ? def.fields || [] : []) {
      wrap.appendChild(buildEntryField(editor, f, syncRaw));
    }

    const commonFields = (isTask ? TASK_COMMON_FIELDS : REWARD_COMMON_FIELDS)
      .filter((f) => !(def && (def.fields || []).some((own) => own.key === f.key)));
    if (commonFields.length) {
      const more = document.createElement("details");
      more.className = "snbtBox entryMore";
      const summary = document.createElement("summary");
      summary.textContent = isTask ? "更多设置（标题 / 图标 / 提示）" : "更多设置（自动领取 / 团队 / 标题图标）";
      const inner = document.createElement("div");
      inner.className = "entryMoreBody";
      for (const f of commonFields) inner.appendChild(buildEntryField(editor, f, syncRaw));
      more.append(summary, inner);
      wrap.appendChild(more);
    }

    const details = document.createElement("details");
    details.className = "snbtBox";
    const summary = document.createElement("summary");
    summary.textContent = "高级：直接编辑 SNBT";
    const rawWrap = document.createElement("div");
    rawWrap.className = "field";
    rawArea = document.createElement("textarea");
    rawArea.rows = 7;
    rawArea.value = SNBT.stringify(editor.draft);
    rawArea.addEventListener("input", () => { rawDirty = true; });
    rawArea.addEventListener("change", () => { rawDirty = true; });
    rawWrap.appendChild(rawArea);
    details.append(summary, rawWrap);
    wrap.appendChild(details);

    const actions = document.createElement("div");
    actions.className = "entryEditorActions";
    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn small primary";
    saveBtn.textContent = editor.index == null ? (isTask ? "添加任务条件" : "添加奖励") : "保存修改";
    saveBtn.addEventListener("click", () => {
      let entry;
      if (rawDirty) {
        try {
          entry = SNBT.parse(rawArea.value);
        } catch (error) {
          setStatus(`SNBT 解析失败：${error.message}`, true);
          return;
        }
        if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
          setStatus("SNBT 需要是一个对象，例如 { id: \"...\", type: \"item\", ... }", true);
          return;
        }
        if (!entry.id) entry.id = editor.draft.id || newId();
        if (!entry.type) {
          setStatus("缺少 type 字段（任务 / 奖励类型）", true);
          return;
        }
      } else {
        entry = editor.draft;
        if (!entry.type) {
          setStatus("请选择或填写类型 ID", true);
          return;
        }
        const checkDef = findTypeDef(editor.kind, entry.type);
        if (checkDef) {
          for (const f of checkDef.fields || []) {
            if (!f.required) continue;
            let missing;
            if (f.kind === "item") missing = !itemStackId(entry, f.key);
            else if (f.kind === "table") missing = !tableIdDecimal(entry[f.key]);
            else {
              const value = entry[f.key];
              missing = value === undefined || value === null || (typeof value === "string" && !value.trim());
            }
            if (missing) {
              setStatus(`请填写：${f.label || f.key}`, true);
              return;
            }
          }
        }
        if (!entry.id) entry.id = newId();
      }
      const list = Array.isArray(editor.quest[editor.fieldKey]) ? [...editor.quest[editor.fieldKey]] : [];
      if (editor.index == null) list.push(entry);
      else list[editor.index] = entry;
      editor.quest[editor.fieldKey] = list;
      entryEditor = null;
      commit(editor.index == null
        ? (isTask ? "已添加任务条件，记得保存" : "已添加奖励，记得保存")
        : "已更新条目，记得保存");
      renderInspector();
    });
    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "btn small";
    cancelBtn.textContent = "取消";
    cancelBtn.addEventListener("click", () => {
      entryEditor = null;
      renderInspector();
    });
    actions.append(saveBtn, cancelBtn);
    wrap.appendChild(actions);

    return wrap;
  }

  function buildEntryField(editor, f, syncRaw) {
    const draft = editor.draft;
    const labelText = `${f.label || f.key}${f.required ? " *" : ""}`;

    if (f.kind === "bool") {
      const wrap = checkField(f.label || f.key, Boolean(draft[f.key]), (checked) => {
        if (checked) draft[f.key] = true;
        else delete draft[f.key];
        syncRaw();
      });
      return wrap;
    }

    if (!["item", "icon", "table"].includes(f.kind)) {
      const wrap = document.createElement("div");
      wrap.className = "field";
      const label = document.createElement("label");
      label.textContent = labelText;
      wrap.appendChild(label);
      let control;
      if (f.kind === "number") {
        control = numberInput(fieldNumberValue(draft, f), (rawValue) => {
          const text = String(rawValue).trim();
          if (!text) {
            delete draft[f.key];
            syncRaw();
            return;
          }
          const node = entryNumberNode(text, f.suffix);
          if (!node) {
            setStatus("请输入有效数字", true);
            return;
          }
          if (f.min !== undefined && SNBT.asNumber(node, 0) < f.min) {
            setStatus(`数值不能小于 ${f.min}`, true);
            return;
          }
          draft[f.key] = node;
          syncRaw();
        }, 1);
      } else if (f.kind === "select") {
        const current = draft[f.key] === undefined ? "" : String(draft[f.key]);
        control = selectInput(current, f.options || [], (value) => {
          if (value === "") delete draft[f.key];
          else draft[f.key] = value;
          syncRaw();
        });
      } else if (f.kind === "textarea") {
        control = textareaInput(draft[f.key] === undefined ? "" : String(draft[f.key]), (value) => {
          if (!value.trim()) delete draft[f.key];
          else draft[f.key] = value;
          syncRaw();
        }, 3);
      } else {
        control = textInput(draft[f.key] === undefined ? "" : String(draft[f.key]), (value) => {
          if (!value.trim()) delete draft[f.key];
          else draft[f.key] = value;
          syncRaw();
        }, { placeholder: f.placeholder || "" });
      }
      wrap.appendChild(control);
      if (f.help) {
        const help = document.createElement("span");
        help.className = "help";
        help.textContent = f.help;
        wrap.appendChild(help);
      }
      return wrap;
    }

    const wrap = document.createElement("div");
    wrap.className = "field";
    const label = document.createElement("label");
    label.textContent = labelText;
    wrap.appendChild(label);

    if (f.kind === "item") {
      const row = document.createElement("div");
      row.className = "itemPickerRow";
      const preview = document.createElement("div");
      preview.className = "iconPreview";
      const paint = () => {
        preview.textContent = "";
        const ctx = entryIconContext({ ...draft, [f.key]: draft[f.key] });
        preview.appendChild(createIconInner(ctx.id, 26, ctx.nbt));
      };
      paint();
      const input = textInput(itemStackId(draft, f.key), (value) => {
        setItemStackId(draft, f.key, value.trim());
        paint();
        syncRaw();
      }, { placeholder: "minecraft:apple" });
      const pickBtn = document.createElement("button");
      pickBtn.type = "button";
      pickBtn.className = "btn small";
      pickBtn.textContent = "选择";
      pickBtn.addEventListener("click", () => {
        openItemPicker(itemStackId(draft, f.key), (id) => {
          input.value = id;
          setItemStackId(draft, f.key, id);
          paint();
          syncRaw();
        });
      });
      row.append(preview, input, pickBtn);
      wrap.appendChild(row);
    } else if (f.kind === "icon") {
      const current = resolveItemIds(draft[f.key])[0] || (typeof draft[f.key] === "string" ? draft[f.key] : "");
      const control = iconEditor(current, 28, (value) => {
        if (value) draft[f.key] = value;
        else delete draft[f.key];
        syncRaw();
      }, resolveItemIds(draft[f.key])[0]);
      wrap.appendChild(control);
    } else if (f.kind === "table") {
      wrap.appendChild(buildRewardTableField(draft, f, syncRaw));
    }

    if (f.help) {
      const help = document.createElement("span");
      help.className = "help";
      help.textContent = f.help;
      wrap.appendChild(help);
    }
    return wrap;
  }

  function buildRewardTableField(draft, f, syncRaw) {
    const wrap = document.createElement("div");
    const tables = getRewardTables();
    const current = tableIdDecimal(draft[f.key]);
    const select = document.createElement("select");
    const blank = document.createElement("option");
    blank.value = "";
    blank.textContent = "（请选择奖励表）";
    select.appendChild(blank);
    for (const table of tables) {
      const option = document.createElement("option");
      option.value = table.dec;
      option.textContent = `${table.title}（${table.id}）`;
      select.appendChild(option);
    }
    if (current && !tables.some((table) => table.dec === current)) {
      const extra = document.createElement("option");
      extra.value = current;
      extra.textContent = `当前奖励表 ${current}`;
      select.appendChild(extra);
    }
    const manualOpt = document.createElement("option");
    manualOpt.value = "__manual__";
    manualOpt.textContent = "手动输入 table_id…";
    select.appendChild(manualOpt);
    select.value = current || "";
    const manual = document.createElement("input");
    manual.type = "text";
    manual.placeholder = "十进制数字或 16 位十六进制奖励表 ID";
    manual.value = current;
    manual.hidden = true;
    manual.style.marginTop = "5px";
    select.addEventListener("change", () => {
      if (select.value === "__manual__") {
        manual.hidden = false;
        if (manual.focus) manual.focus();
        return;
      }
      manual.hidden = true;
      if (!select.value) {
        delete draft[f.key];
      } else {
        const node = makeTableIdNode(select.value);
        if (node) draft[f.key] = node;
      }
      syncRaw();
    });
    manual.addEventListener("change", () => {
      const value = manual.value.trim();
      if (!value) {
        delete draft[f.key];
        syncRaw();
        return;
      }
      const dec = parseTableIdInput(value);
      if (dec === null) {
        setStatus("奖励表 ID 需要是十进制数字或 16 位十六进制", true);
        return;
      }
      const node = makeTableIdNode(dec);
      if (!node) {
        setStatus("奖励表 ID 格式不正确", true);
        return;
      }
      draft[f.key] = node;
      syncRaw();
    });
    wrap.append(select, manual);
    if (!tables.length) {
      const help = document.createElement("span");
      help.className = "help";
      help.textContent = "当前任务书没有 reward_tables 文件，可选择“手动输入 table_id…”填写。";
      wrap.appendChild(help);
    }
    return wrap;
  }

  function makePanel(titleText) {
    const panel = document.createElement("div");
    panel.className = "panel";
    const head = document.createElement("div");
    head.className = "panelHead";
    head.textContent = titleText;
    const body = document.createElement("div");
    body.className = "panelBody";
    panel.append(head, body);
    return { panel, body };
  }

  // 图标渲染诊断面板：汇总缺失贴图、未命中染色、模型/资源警告与降级占位图标
  function openDiagnosticsPanel() {
    const res = window.MCResources;
    const models = window.MCModel3D;
    if (el.inspectorTarget) el.inspectorTarget.textContent = "图标诊断";
    if (!el.inspectorContent) return;
    el.inspectorContent.textContent = "";
    const nav = document.createElement("div");
    nav.className = "inspectorNav";
    const navLabel = document.createElement("span");
    navLabel.className = "inspectorNavLabel";
    navLabel.textContent = "当前显示图标渲染诊断";
    const back = document.createElement("button");
    back.type = "button";
    back.className = "btn small";
    back.textContent = "返回属性";
    back.title = "关闭诊断并返回当前选中对象的属性";
    back.addEventListener("click", renderInspector);
    nav.append(navLabel, back);
    el.inspectorContent.appendChild(nav);
    const { panel, body } = makePanel("图标渲染诊断");
    const addSection = (title, items, emptyText) => {
      const sec = document.createElement("div");
      sec.className = "diagSection";
      const head = document.createElement("div");
      head.className = "diagTitle";
      head.textContent = `${title}（${items.length}）`;
      const list = document.createElement("div");
      list.className = "diagList";
      if (!items.length) {
        list.textContent = emptyText || "无";
      } else {
        const shown = items.slice(0, 60);
        list.textContent = shown.join("、") + (items.length > shown.length ? ` 等，共 ${items.length} 项` : "");
      }
      sec.append(head, list);
      body.appendChild(sec);
    };
    addSection("最终降级为字母占位", [...missingIcons], "无");
    addSection("平面贴图未找到（可能已由 3D 接管）", [...new Set([...failedIcons].map((k) => String(k).split("\u0001")[0]))], "无");
    addSection("缺失纹理", res ? [...res.missingTextures] : [], "无");
    addSection("贴图多义 / 未知药水色", res ? [...res.modelWarnings] : [], "无");
    addSection("未命中染色规则", res ? [...res.untintedItems] : [], "无");
    if (models && models.diagnostics) {
      const d = models.diagnostics;
      addSection("未支持的内置父模型", [...d.unsupportedBuiltins], "无");
      addSection("未支持的自定义 loader", [...d.unsupportedLoaders], "无");
      addSection("Geo 模型问题", [...d.geoIssues], "无");
      addSection("OBJ 模型问题", [...d.objIssues], "无");
      addSection("UV 越界", [...d.uvOutOfRange], "无");
      addSection("3D 渲染缺失纹理", [...d.missingTextures], "无");
    }
    const hint = document.createElement("div");
    hint.className = "diagHint";
    hint.textContent = "模型/3D 诊断只基于本次会话实际渲染过的图标；在画布中悬停或滚动查看图标后信息会更新。";
    body.appendChild(hint);
    el.inspectorContent.appendChild(panel);
  }

  function field(labelText, control) {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const label = document.createElement("label");
    label.textContent = labelText;
    wrap.append(label, control);
    return wrap;
  }

  function textInput(value, onChange, options) {
    const control = document.createElement("input");
    control.type = "text";
    control.value = value == null ? "" : String(value);
    if (options?.readonly) control.readOnly = true;
    if (options?.placeholder) control.placeholder = options.placeholder;
    if (onChange) control.addEventListener("change", () => onChange(control.value));
    return control;
  }

  function numberInput(value, onChange, step) {
    const control = document.createElement("input");
    control.type = "number";
    if (step) control.step = String(step);
    control.value = value == null ? "" : String(value);
    control.addEventListener("change", () => onChange(control.value));
    return control;
  }

  function textareaInput(value, onChange, rows) {
    const control = document.createElement("textarea");
    control.value = value == null ? "" : String(value);
    if (rows) control.rows = rows;
    control.addEventListener("change", () => onChange(control.value));
    return control;
  }

  function selectInput(value, options, onChange) {
    const control = document.createElement("select");
    for (const [key, label] of options) {
      const option = document.createElement("option");
      option.value = key;
      option.textContent = label;
      control.appendChild(option);
    }
    // 当前值不在预设选项里时补一个选项，避免下拉框显示成空白
    if (value && !options.some(([k]) => k === value)) {
      const extra = document.createElement("option");
      extra.value = value;
      extra.textContent = value;
      control.appendChild(extra);
    }
    control.value = value;
    control.addEventListener("change", () => onChange(control.value));
    return control;
  }

  function checkField(labelText, value, onChange) {
    const wrap = document.createElement("div");
    wrap.className = "checkField";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(value);
    input.addEventListener("change", () => onChange(input.checked));
    const label = document.createElement("label");
    label.textContent = labelText;
    label.addEventListener("click", () => input.click());
    wrap.append(input, label);
    return wrap;
  }

  // previewId 可选：用于 custom_icon 等输入框里是物品 id、预览要显示解析后的纹理
  function iconEditor(currentId, px, onCommit, previewId, previewNbt = null) {
    const wrap = document.createElement("div");
    wrap.className = "iconRow";
    const preview = document.createElement("div");
    preview.className = "iconPreview";
    const paint = (id, nbt = null) => {
      preview.textContent = "";
      preview.appendChild(createIconInner(id, px - 4, nbt));
    };
    paint(previewId || currentId, previewNbt);
    const input = textInput(currentId, (v) => {
      const id = v.trim();
      paint(id);
      onCommit(id);
    }, { placeholder: "minecraft:apple" });
    wrap.append(preview, input);
    return wrap;
  }

  /* ================= 编辑动作 ================= */
  function setValue(target, key, value) {
    if (value === "" || value == null) delete target[key];
    else target[key] = value;
    commit("已修改，记得保存");
  }

  function setMaybe(target, key, value) {
    if (value === "" || value === false || value == null) delete target[key];
    else target[key] = value;
    commit("已修改，记得保存");
  }

  function setNumber(target, key, value, suffix) {
    const num = Number(value);
    if (!Number.isFinite(num)) return;
    target[key] = SNBT.number(num, suffix);
    commit("已修改，记得保存");
  }

  function setArrayLines(target, key, value, keepBlank) {
    let arr = String(value).split(/\r?\n/).map((line) => line.trim());
    if (keepBlank) {
      while (arr.length && !arr[arr.length - 1]) arr.pop();
      while (arr.length && !arr[0]) arr.shift();
    } else {
      arr = arr.filter(Boolean);
    }
    if (arr.length) target[key] = arr;
    else delete target[key];
    commit("已修改，记得保存");
  }

  function setParsed(target, key, value) {
    const text = String(value).trim();
    target[key] = text ? SNBT.parse(text) : [];
    commit("已修改，记得保存");
    renderInspector();
  }

  function setQuestId(quest, value) {
    const oldId = quest.id;
    const nextId = String(value || "").trim();
    if (!nextId || nextId === oldId) return;
    if ((state.selectedChapter?.quests || []).some((item) => item !== quest && item.id === nextId)) {
      setStatus(`任务 ID「${nextId}」已被占用`, true);
      return;
    }
    quest.id = nextId;
    for (const item of state.selectedChapter?.quests || []) {
      if (item.dependencies) item.dependencies = item.dependencies.map((id) => (id === oldId ? nextId : id));
    }
    if (state.selectedQuestIds.has(oldId)) {
      state.selectedQuestIds.delete(oldId);
      state.selectedQuestIds.add(nextId);
    }
    state.selectedQuestId = nextId;
    commit("任务 ID 已修改，依赖已同步");
    renderInspector();
  }

  function commit(message) {
    hideTooltip();
    markDirty(state.selectedChapter);
    renderCanvas();
    renderChapterList();
    renderHeader();
    updateButtons();
    if (message) setStatus(message);
  }

  function markDirty(chapter) {
    if (chapter?.__file) chapter.__file.dirty = true;
  }

  /* ================= 任务增删 ================= */
  function addQuest(offGrid = false) {
    const chapter = state.selectedChapter;
    if (!chapter) return;
    // 找画布中心相对的空位
    const rect = el.viewport.getBoundingClientRect();
    const wx = (rect.width / 2 - state.panX) / state.zoom;
    const wy = (rect.height / 2 - state.panY) / state.zoom;
    addQuestAt((wx - CFG.CENTER) / CFG.CELL, (wy - CFG.CENTER) / CFG.CELL, offGrid);
  }

  function addQuestAt(x, y, offGrid = false) {
    const chapter = state.selectedChapter;
    if (!chapter) return;
    chapter.quests ||= [];
    const quest = {
      id: newId(),
      title: "新任务",
      subtitle: "",
      x: SNBT.number(offGrid ? x : roundStep(x), "d"),
      y: SNBT.number(offGrid ? y : roundStep(y), "d"),
      tasks: [{ id: newId(), type: "checkmark" }],
      rewards: []
    };
    chapter.quests.push(quest);
    state.selectedQuestIds.clear();
    state.selectedQuestIds.add(quest.id);
    state.selectedQuestId = quest.id;
    commit("已新增任务，记得保存");
    renderInspector();
  }

  function duplicateQuest() {
    const chapter = state.selectedChapter;
    const quest = selectedQuest();
    if (!chapter || !quest) return;
    const copy = SNBT.parse(SNBT.stringify(quest));
    copy.id = newId();
    copy.title = `${plainText(copy.title) || "任务"} 副本`;
    copy.x = SNBT.number(SNBT.asNumber(copy.x, 0) + 1, "d");
    copy.y = SNBT.number(SNBT.asNumber(copy.y, 0) + 1, "d");
    for (const task of copy.tasks || []) task.id = newId();
    for (const reward of copy.rewards || []) reward.id = newId();
    chapter.quests.push(copy);
    state.selectedQuestIds.clear();
    state.selectedQuestIds.add(copy.id);
    state.selectedQuestId = copy.id;
    commit("已复制任务，记得保存");
    renderInspector();
  }

  function deleteQuest() {
    const chapter = state.selectedChapter;
    if (!chapter) return;
    const list = selectedQuests();
    if (!list.length) return;
    const ids = new Set(list.map((q) => q.id));
    const names = list.slice(0, 3).map((q) => plainText(q.title) || q.id).join("、");
    const more = list.length > 3 ? ` 等 ${list.length} 个` : "";
    if (!confirm(`删除任务「${names}${more}」？依赖它的任务不会被删除。`)) return;
    chapter.quests = (chapter.quests || []).filter((q) => !ids.has(q.id));
    chapter.quest_links = (chapter.quest_links || []).filter((q) => !ids.has(q.id));
    for (const q of [...(chapter.quests || []), ...(chapter.quest_links || [])]) {
      if (q.dependencies) q.dependencies = q.dependencies.filter((id) => !ids.has(id));
    }
    clearSelection();
    commit("已删除任务，记得保存");
    renderInspector();
  }

  /* ================= 保存 ================= */
  async function saveCurrent() {
    if (!state.selectedChapter?.__file) return;
    await saveFile(state.selectedChapter.__file);
  }

  function dirtyFiles() {
    return [...state.files.values()].filter((file) => file.dirty);
  }

  function hasDirtyFiles() {
    return dirtyFiles().length > 0;
  }

  async function saveAll() {
    const dirty = dirtyFiles();
    if (!dirty.length) return;
    for (const file of dirty) await saveFile(file);
    setStatus(`已保存 ${dirty.length} 个文件`);
  }

  async function saveFile(file) {
    file.text = SNBT.stringify(file.data);
    if (file.handle?.createWritable) {
      const writable = await file.handle.createWritable();
      await writable.write(file.text);
      await writable.close();
      file.dirty = false;
      setStatus(`已保存 ${file.path}`);
    } else {
      download(file.path.split("/").pop(), file.text);
      file.dirty = false;
      setStatus(`已下载 ${file.path}`);
    }
    updateButtons();
  }

  function downloadCurrent() {
    const file = state.selectedChapter?.__file;
    if (!file) return;
    download(file.path.split("/").pop(), SNBT.stringify(file.data));
  }

  function download(name, text) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 800);
  }

  function updateButtons() {
    const hasChapter = Boolean(state.selectedChapter);
    const hasQuest = Boolean(selectedQuest());
    const anySelected = state.selectedQuestIds.size > 0;
    const dirtyCount = dirtyFiles().length;
    el.saveCurrentBtn.disabled = !hasChapter;
    el.downloadCurrentBtn.disabled = !hasChapter;
    el.saveAllBtn.disabled = !dirtyCount;
    el.saveAllBtn.textContent = dirtyCount ? `保存全部 (${dirtyCount})` : "保存全部";
    el.saveAllBtn.classList.toggle("dirty", dirtyCount > 0);
    el.addQuestBtn.disabled = !hasChapter;
    el.duplicateQuestBtn.disabled = !hasQuest;
    el.deleteQuestBtn.disabled = !anySelected;
    if (el.toggleRulerBtn) el.toggleRulerBtn.classList.toggle("on", state.showRuler);
    const packTitle = plainText(state.data?.title);
    document.title = `${dirtyCount ? "● " : ""}${packTitle ? `${packTitle} - ` : ""}FTB Quests 任务书编辑器`;
  }

  function toggleMoreMenu() {
    const open = el.moreMenu.classList.contains("hidden");
    el.moreMenu.classList.toggle("hidden", !open);
    el.moreMenuBtn.setAttribute("aria-expanded", String(open));
  }

  function closeMoreMenu() {
    if (!el.moreMenu || el.moreMenu.classList.contains("hidden")) return;
    el.moreMenu.classList.add("hidden");
    el.moreMenuBtn.setAttribute("aria-expanded", "false");
  }

  function toggleFocusCanvas() {
    // 侧栏显隐会改变画布宽度：记录画布中心对应的世界坐标，切换后保持视野中心不跳变
    const before = el.viewport.getBoundingClientRect();
    const centerX = (before.width / 2 - state.panX) / state.zoom;
    const centerY = (before.height / 2 - state.panY) / state.zoom;
    state.focusCanvas = !state.focusCanvas;
    const app = document.querySelector(".app");
    if (app) app.classList.toggle("focus-canvas", state.focusCanvas);
    el.focusBtn.classList.toggle("on", state.focusCanvas);
    el.focusBtn.setAttribute("aria-pressed", String(state.focusCanvas));
    el.focusBtn.textContent = state.focusCanvas ? "退出专注" : "专注";
    el.focusBtn.title = state.focusCanvas ? "退出专注画布（恢复两侧栏）" : "专注画布（隐藏两侧栏）";
    const after = el.viewport.getBoundingClientRect();
    state.panX = after.width / 2 - centerX * state.zoom;
    state.panY = after.height / 2 - centerY * state.zoom;
    applyTransform();
    setStatus(state.focusCanvas ? "已进入专注画布，再次点击「退出专注」恢复两侧栏" : "已恢复两侧栏");
  }

  function selectedQuest() {
    return (state.selectedChapter?.quests || []).find((quest) => quest.id === state.selectedQuestId) || null;
  }

  function selectedLink() {
    return (state.selectedChapter?.quest_links || []).find((link) => link.id === state.selectedQuestId) || null;
  }

  function buildLinkPanel(link) {
    const { panel, body } = makePanel(`跳转链接 · ${link.id}`);
    const target = findQuestById(link.linked_quest);

    // 目标信息 + 直接打开目标任务（到目标章节选中它，在那边编辑任务属性）
    const targetField = document.createElement("div");
    targetField.className = "field";
    const targetLabel = document.createElement("label");
    targetLabel.textContent = "被指向的目标任务";
    const targetRow = document.createElement("div");
    targetRow.className = "linkTargetRow";
    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "btn small";
    openBtn.textContent = "打开目标任务";
    openBtn.disabled = !target;
    openBtn.title = target ? "切换到目标任务所在章节并选中它" : "目标任务不存在，无法打开";
    openBtn.addEventListener("click", () => jumpToQuest(link.linked_quest));
    const targetInfo = document.createElement("div");
    targetInfo.className = "inlineMeta";
    if (target) {
      const where = target.chapter === state.selectedChapter ? "本章节" : `章节「${plainText(target.chapter.title || target.chapter.__name)}」`;
      targetInfo.textContent = `${where} · ${plainText(questTitle(target.quest))}`;
    } else {
      targetInfo.textContent = `目标任务 ${String(link.linked_quest || "（未设置）")} 不存在`;
    }
    targetRow.append(openBtn, targetInfo);
    targetField.append(targetLabel, targetRow);
    body.appendChild(targetField);

    body.appendChild(field("目标任务 ID",
      textInput(String(link.linked_quest || ""), (v) => setLinkTarget(link, v), { placeholder: "544FFD8F98E83BED" })));

    body.appendChild(field("标题（留空则显示目标任务标题）",
      textInput(link.title || "", (v) => setValue(link, "title", v),
        { placeholder: target ? plainText(questTitle(target.quest)) : "跳转链接" })));

    const iconField = document.createElement("div");
    iconField.className = "field";
    const iconLabel = document.createElement("label");
    iconLabel.textContent = "图标（物品 ID，留空则用目标任务图标）";
    const ownIcon = resolveItemEntries(link.icon)[0] || null;
    const fallbackIcon = ownIcon || (target ? questIconEntries(target.quest)[0] : null);
    iconField.append(iconLabel, iconEditor(normalizeItemId(link.icon), 30, (id) => setValue(link, "icon", id),
      fallbackIcon ? fallbackIcon.id : "", fallbackIcon ? fallbackIcon.nbt : null));
    body.appendChild(iconField);

    const posRow = document.createElement("div");
    posRow.className = "row";
    posRow.append(
      field("X 坐标", numberInput(SNBT.asNumber(link.x, 0), (v) => setNumber(link, "x", v, "d"), 0.25)),
      field("Y 坐标", numberInput(SNBT.asNumber(link.y, 0), (v) => setNumber(link, "y", v, "d"), 0.25))
    );
    body.appendChild(posRow);

    const sizeRow = document.createElement("div");
    sizeRow.className = "row";
    sizeRow.append(
      field("大小 size", numberInput(SNBT.asNumber(link.size, 1), (v) => setNumber(link, "size", v, "d"), 0.25)),
      field("形状", selectInput(String(link.shape || ""), SHAPES, (v) => setMaybe(link, "shape", v)))
    );
    body.appendChild(sizeRow);

    const note = document.createElement("p");
    note.className = "empty";
    note.textContent = "跳转链接节点：双击画布上的节点会跳到目标任务，拖动可调整位置；点上方「打开目标任务」可切到目标章节直接编辑任务属性。";
    body.appendChild(note);
    return panel;
  }

  function setLinkTarget(link, value) {
    const next = String(value || "").trim();
    if (next) link.linked_quest = next;
    else delete link.linked_quest;
    commit("跳转链接目标已修改，记得保存");
    renderInspector();
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  }

  /* ================= 物品图标与名称 ================= */
  const failedIcons = new Set();
  const missingIcons = new Set();   // 最终仍显示字母占位的物品（供诊断面板）

  function normalizeItemId(value) {
    if (!value) return "";
    if (typeof value === "string") return value.trim();
    if (typeof value === "object") {
      if (value.id) return String(value.id).trim();
      if (value.item) return normalizeItemId(value.item);
    }
    return "";
  }

  // 把 SNBT 解析结果（{__snbt:"number", value} / typed_array）转成普通 JS 值，供图标 NBT 变体判断
  function plainNbt(node, depth = 0) {
    if (node == null || depth > 8 || typeof node !== "object") return node;
    if (Array.isArray(node)) return node.map((v) => plainNbt(v, depth + 1));
    if (node.__snbt === "number") {
      const n = Number(node.value);
      return Number.isFinite(n) ? n : 0;
    }
    if (node.__snbt === "typed_array") {
      const out = { type: node.type };
      if (Array.isArray(node.value)) out.value = node.value.map((v) => plainNbt(v, depth + 1));
      return out;
    }
    const out = {};
    for (const [key, value] of Object.entries(node)) {
      if (key === "__snbt") continue;
      out[key] = plainNbt(value, depth + 1);
    }
    return out;
  }

  // 物品堆叠的 NBT（tag 或 1.20.5+ components）；没有则返回 null
  function itemNbt(value) {
    if (!value || typeof value !== "object") return null;
    const raw = value.tag && typeof value.tag === "object" ? value.tag
      : value.components && typeof value.components === "object" ? value.components : null;
    return raw ? plainNbt(raw) : null;
  }

  function textureUrls(id) {
    const raw = normalizeItemId(id);
    if (!raw) return [];
    const parts = raw.split(":");
    const ns = parts.length > 1 ? parts[0] : "minecraft";
    const name = (parts.length > 1 ? parts[1] : parts[0]).replace(/^textures\//, "");
    if (ns !== "minecraft") return [];
    return [`${CFG.ASSET}item/${name}.png`, `${CFG.ASSET}block/${name}.png`];
  }

  // 本地整合包里物品贴图的候选 key（item/ 再 block/）
  function localTextureKeys(id) {
    const res = window.MCResources;
    if (!res) return [];
    const raw = normalizeItemId(id);
    if (!raw) return [];
    const parts = raw.split(":");
    const ns = parts.length > 1 ? parts[0] : "minecraft";
    const name = parts.length > 1 ? parts[1] : parts[0];
    // name 含 "/" 视为直接贴图路径（如 ftblibrary:icons/accept_gray），原样作 key，
    // 不再加 item/block 前缀——对应 FTB 内置图标与任意贴图引用
    if (name.includes("/")) {
      return [res.key(ns, name)];
    }
    return [res.key(ns, `item/${name}`), res.key(ns, `block/${name}`)];
  }

  // 节点角标（跳转链接 / 锁）：按 FTB 的 gui/link.png、gui/quest_locked.png 贴图绘制
  function appendNodeBadge(parent, cls, ref, px, title) {
    const res = window.MCResources;
    if (!res) return;
    const parsed = res.parseRef(ref);
    const key = parsed ? res.key(parsed.ns, parsed.path) : "";
    if (!key || !res.has(key)) return;
    const wrap = document.createElement("div");
    wrap.className = `nodeBadge ${cls}`;
    wrap.style.width = `${px}px`;
    wrap.style.height = `${px}px`;
    if (title) wrap.title = title;
    const img = document.createElement("img");
    img.decoding = "async";
    img.alt = "";
    (typeof res.displayUrl === "function" ? res.displayUrl(key) : res.blobUrl(key)).then((url) => {
      if (url) img.src = url;
      else wrap.remove();
    }, () => wrap.remove());
    wrap.appendChild(img);
    parent.appendChild(wrap);
  }

  function createIconInner(id, px, nbt = null) {
    const raw = normalizeItemId(id);
    const box = document.createElement("div");
    box.style.cssText = `position:relative;width:${px}px;height:${px}px;display:flex;align-items:center;justify-content:center;flex:0 0 auto;`;
    // 带附魔 NBT 的图标在图片加载完成后叠加流动的附魔光效动画
    const models = window.MCModel3D;
    if (nbt && models && typeof models.hasEnchantments === "function" && models.hasEnchantments(nbt)) {
      box.dataset.enchanted = "1";
    }
    fillPlaneIcon(box, raw, px, nbt);
    enhanceWith3d(box, raw, nbt);
    return box;
  }

  // 给带附魔图标的容器加一层按图标像素裁剪的流光动画（不影响透明区域）
  function setIconGlint(box, url) {
    if (!box || box.dataset.enchanted !== "1" || !url) return;
    const old = box.querySelector(".iconGlint");
    if (old) old.remove();
    const glint = document.createElement("div");
    glint.className = "iconGlint";
    glint.setAttribute("aria-hidden", "true");
    const mask = `url("${url}")`;
    glint.style.maskImage = mask;
    glint.style.webkitMaskImage = mask;
    glint.style.maskSize = "contain";
    glint.style.webkitMaskSize = "contain";
    glint.style.maskRepeat = "no-repeat";
    glint.style.webkitMaskRepeat = "no-repeat";
    glint.style.maskPosition = "center";
    glint.style.webkitMaskPosition = "center";
    box.appendChild(glint);
  }

  // 方块和带几何体的物品按模型画 3D 视图，替换掉平面贴图；nbt 用于药水色/附魔光效等变体
  function enhanceWith3d(box, id, nbt = null) {
    const models = window.MCModel3D;
    if (!models || !id || !window.MCResources) return;
    // 直接贴图 key（含斜杠）不是物品模型，跳过 3D 渲染
    if (normalizeItemId(id).includes("/")) return;
    models.render(id, nbt).then((url) => {
      if (!url || !box.isConnected) return;
      const img = document.createElement("img");
      img.style.cssText = "width:100%;height:100%;object-fit:contain;image-rendering:pixelated;";
      img.src = url;
      box.dataset.icon3d = "1";
      box.replaceChildren(img);
      setIconGlint(box, url);
      missingIcons.delete(id);
    }).catch(() => {});
  }

  function fillPlaneIcon(box, raw, px, nbt = null) {
    // 失败记录按 id + NBT 区分：同一物品的不同 NBT 变体（如 kitchenkarrot:cocktail 的各种酒）互不影响
    const failKey = nbt ? `${raw}\u0001${JSON.stringify(nbt)}` : raw;
    if (!raw || failedIcons.has(failKey)) {
      box.appendChild(fallbackIcon(raw, px));
      return;
    }

    // 候选顺序：本地整合包纹理 -> 原版在线材质 -> 物品模型解析出的实际纹理
    // 有 NBT 专用模型的物品（如 Apotheosis 宝石）跳过通用贴图，直接按模型贴图渲染
    const res = window.MCResources;
    const candidates = [];
    const hasNbtModel = !!(res && nbt && typeof res.itemModelOverride === "function" && res.itemModelOverride(raw, nbt));
    if (res && !hasNbtModel) {
      for (const k of localTextureKeys(raw)) {
        const resolved = res.resolveKey(k);
        if (res.has(resolved)) candidates.push({ local: resolved });
      }
    }
    if (!hasNbtModel) {
      for (const url of textureUrls(raw)) candidates.push({ remote: url });
    }

    const img = document.createElement("img");
    img.style.cssText = "width:100%;height:100%;object-fit:contain;image-rendering:pixelated;";
    img.decoding = "async";
    img.onload = () => {
      // 平面贴图路径也支持附魔流光；已被 3D 图标替换的旧节点不再叠加
      if (box.contains(img)) setIconGlint(box, img.src);
    };

    let cursor = 0;
    let triedModel = false;

    const giveUp = () => {
      failedIcons.add(failKey);
      img.remove();
      // 3D 图标已先渲染完成时，不能再用首字母占位叠上去（否则会同时显示模型和 "DR" 之类字样）
      if (box.dataset.icon3d === "1") return;
      if (!box.querySelector(".iconFallback, .iconMissing")) {
        box.appendChild(fallbackIcon(raw, px));
      }
    };

    // 本地/在线都找不到时，按物品模型 json 解析实际贴图：
    // 原版方块（如 crafting_table）没有 item/block 单贴图，纹理名藏在模型里
    const tryModel = () => {
      if (triedModel || !res) { giveUp(); return; }
      triedModel = true;
      res.itemTexture(raw, nbt).then((modelKey) => {
        if (!box.isConnected) return;
        if (modelKey && res.has(modelKey)) {
          candidates.push({ local: modelKey });
          next();
        } else {
          giveUp();
        }
      }, () => giveUp());
    };

    const next = () => {
      if (cursor >= candidates.length) {
        tryModel();
        return;
      }
      const candidate = candidates[cursor++];
      if (candidate.local) {
        (typeof res.displayUrl === "function" ? res.displayUrl(candidate.local) : res.blobUrl(candidate.local)).then((url) => {
          if (!url) { next(); return; }
          img.onerror = next;
          img.src = url;
        }).catch(next);
      } else {
        img.onerror = next;
        img.src = candidate.remote;
      }
    };

    if (!candidates.length) {
      if (res) {
        box.appendChild(img);
        tryModel();
      } else {
        box.appendChild(fallbackIcon(raw, px));
      }
      return;
    }

    box.appendChild(img);
    next();
  }

  function fallbackIcon(id, px) {
    if (!id) {
      const missing = document.createElement("div");
      missing.className = "iconMissing";
      missing.style.fontSize = `${Math.max(10, Math.round(px * 0.7))}px`;
      missing.textContent = "?";
      return missing;
    }
    const div = document.createElement("div");
    div.className = "iconFallback";
    div.style.background = colorFor(id);
    div.style.fontSize = `${Math.max(8, Math.round(px * 0.5))}px`;
    div.textContent = shortLabel(id);
    // 明确标记“贴图缺失”占位（右下角小叹号，配合诊断面板）
    div.dataset.missing = "1";
    div.title = `缺少贴图：${id}`;
    missingIcons.add(id);
    return div;
  }

  function chapterIconEntry(chapter) {
    const own = resolveItemEntries(chapter.icon);
    if (own.length) return own[0];
    const task = (chapter.quests || []).find((quest) => questIconEntries(quest).length);
    return task ? questIconEntries(task)[0] : { id: "", nbt: null };
  }

  function chapterIconId(chapter) {
    return chapterIconEntry(chapter).id || "";
  }

  // 对齐官方 FTB Quests 2001.4.22 的 TaskTypes 注册图标：任务无自定义 icon 时回退到第一个 task 类型的默认图标
  const TASK_DEFAULT_ICONS = {
    item: "minecraft:diamond",
    custom: "ftblibrary:icons/color_hsb",
    xp: "minecraft:experience_bottle",
    dimension: "minecraft:nether_portal",
    stat: "minecraft:iron_sword",
    kill: "minecraft:diamond_sword",
    location: "minecraft:compass",
    checkmark: "ftblibrary:icons/accept_gray",
    advancement: "minecraft:wheat",
    observation: "ftblibrary:icons/art",
    biome: "minecraft:oak_sapling",
    structure: "minecraft:filled_map",
    gamestage: "ftblibrary:icons/controller",
    fluid: "minecraft:water_bucket",
  };

  function taskShortType(task) {
    return String(task?.type || "").toLowerCase().replace(/^ftbquests:/, "");
  }

  /* -------- Item Filters 过滤器展开（Tag Filter / OR Filter 等） -------- */
  // 任务物品可能是带 NBT 的 Item Filters 过滤器物品（itemfilters:tag / itemfilters:or），
  // 返回它过滤出的真实物品条目（id + 子项 NBT，如带颜色的胶囊、带药水 NBT 的物品）；
  // 不是过滤器或标签尚未索引时返回空数组。
  function filterItemEntries(value, depth = 0) {
    if (!value || typeof value !== "object" || depth > 8) return [];
    const rawId = String(value.id || "");
    if (!rawId.startsWith("itemfilters:")) return [];
    const kind = rawId.slice("itemfilters:".length);
    const nbt = value.tag && typeof value.tag === "object" ? value.tag : null;
    if (!nbt) return [];
    const out = [];
    const seen = new Set();
    const push = (entry) => {
      if (!entry || !entry.id) return;
      const text = String(entry.id || "").trim();
      if (!text || text.startsWith("itemfilters:") || seen.has(text)) return;
      seen.add(text);
      out.push({ id: text, nbt: entry.nbt || null });
    };
    if (kind === "tag") {
      if (!itemTagTable) return [];
      const tag = String(nbt.value ?? "").trim().replace(/^#/, "").toLowerCase();
      const list = tag ? itemTagTable[tag] : null;
      return Array.isArray(list) ? list.map((id) => ({ id, nbt: null })) : [];
    }
    if (kind === "or" || kind === "and") {
      const children = Array.isArray(nbt.items) ? nbt.items
        : Array.isArray(nbt.filters) ? nbt.filters
          : Array.isArray(nbt.children) ? nbt.children : [];
      for (const child of children) {
        if (typeof child === "string") {
          push({ id: child, nbt: null });
        } else {
          const nested = filterItemEntries(child, depth + 1);
          if (nested.length) {
            for (const entry of nested) push(entry);
          } else {
            push({ id: normalizeItemId(child), nbt: itemNbt(child) });
          }
        }
        // AND 需要同时满足所有条件，无法列成全部匹配物品，只取第一个子项的结果
        if (kind === "and") break;
      }
      return out;
    }
    return [];
  }

  function filterItemIds(value, depth = 0) {
    return filterItemEntries(value, depth).map((entry) => entry.id);
  }

  // FTB Quests 的自定义图标（ftbquests:custom_icon）通过 NBT Icon 字段指定任意贴图路径：
  // 可能是 "kubejs:item/alchemy" 这种省略 textures/ 与 .png 的写法，也可能是
  // "minecraft:textures/block/prismarine.png" 全路径。统一转成纹理 key（ns:item/alchemy）。
  function customIconId(value) {
    if (!value || typeof value !== "object") return "";
    if (String(value.id || "") !== "ftbquests:custom_icon") return "";
    const nbt = value.tag && typeof value.tag === "object" ? value.tag : null;
    const raw = nbt ? String(nbt.Icon ?? nbt.icon ?? "").trim() : "";
    if (!raw) return "";
    const colon = raw.indexOf(":");
    const ns = colon > 0 ? raw.slice(0, colon).toLowerCase() : "minecraft";
    let path = (colon > 0 ? raw.slice(colon + 1) : raw).replace(/\\/g, "/").replace(/^\/+/, "");
    if (path.startsWith("textures/")) path = path.slice("textures/".length);
    if (path.toLowerCase().endsWith(".png")) path = path.slice(0, -4);
    return path ? `${ns}:${path}` : "";
  }

  // 物品条目最终用于显示 / 轮播的条目列表（id + 可选 NBT）：过滤器 / 自定义图标展开后可能有多个
  function resolveItemEntries(value) {
    const custom = customIconId(value);
    if (custom) return [{ id: custom, nbt: null }];
    const filtered = filterItemEntries(value);
    if (filtered.length) return filtered;
    const raw = normalizeItemId(value);
    return raw ? [{ id: raw, nbt: itemNbt(value) }] : [];
  }

  function resolveItemIds(value) {
    return resolveItemEntries(value).map((entry) => entry.id);
  }

  // 进度任务（advancement）在游戏内显示该进度 JSON 的 display.icon；
  // 预加载后的图标由 MCResources.advancementIcon() 同步返回，取不到时回退任务类型默认图标
  function advancementIconEntry(task) {
    if (!task || typeof task !== "object" || taskShortType(task) !== "advancement") return null;
    const res = window.MCResources;
    if (!res || typeof res.advancementIcon !== "function") return null;
    const advId = typeof task.advancement === "string" ? task.advancement.trim() : "";
    if (!advId) return null;
    const icon = res.advancementIcon(advId);
    return icon && icon.id ? { id: icon.id, nbt: icon.nbt || null } : null;
  }

  function resolveTaskIconEntries(task) {
    if (!task || typeof task !== "object") return [];
    const direct = resolveItemEntries(task.item || task.icon);
    if (direct.length) return direct;
    const adv = advancementIconEntry(task);
    return adv ? [adv] : [];
  }

  function questIconId(quest) {
    const entries = resolveItemEntries(quest.icon);
    if (entries.length) return entries[0].id;
    const tasks = quest.tasks || [];
    for (const task of tasks) {
      const taskEntries = resolveTaskIconEntries(task);
      if (taskEntries.length) return taskEntries[0].id;
    }
    for (const task of tasks) {
      const def = TASK_DEFAULT_ICONS[taskShortType(task)] || typeIconRef(task.type);
      if (def) return def;
    }
    return "";
  }

  // 任务节点要显示的图标条目列表：显式 icon 优先且不轮播；
  // 否则按 FTB 的行为收集所有条件图标（物品或进度显示图标），多个时在节点上轮流显示。
  function questIconEntries(quest) {
    const own = resolveItemEntries(quest.icon);
    if (own.length) return [own[0]];
    const entries = [];
    const seen = new Set();
    const push = (entry) => {
      if (!entry || !entry.id) return;
      // 去重键包含 NBT：同一物品的不同 NBT 变体（如各种鸡尾酒）是不同图标，不能合并
      const nbtKey = entry.nbt ? JSON.stringify(entry.nbt) : "";
      const key = `${entry.id}\u0001${nbtKey}`;
      if (seen.has(key)) return;
      seen.add(key);
      entries.push(entry);
    };
    for (const task of quest.tasks || []) {
      for (const entry of resolveTaskIconEntries(task)) push(entry);
    }
    if (!entries.length) {
      for (const task of quest.tasks || []) {
        const def = TASK_DEFAULT_ICONS[taskShortType(task)] || typeIconRef(task.type);
        if (def) { push({ id: def, nbt: null }); break; }
      }
    }
    return entries;
  }

  function questIconIds(quest) {
    return questIconEntries(quest).map((entry) => entry.id);
  }

  /* -------- 多任务条件的节点图标轮播（对齐 FTB：1 秒切换一次） -------- */
  function resetIconRotation() {
    iconRotators.clear();
    if (iconRotateTimer) {
      clearInterval(iconRotateTimer);
      iconRotateTimer = null;
    }
  }

  function ensureIconRotation() {
    if (iconRotateTimer || !iconRotators.size) return;
    iconRotateTimer = setInterval(tickIconRotation, 1000);
  }

  function tickIconRotation() {
    let alive = 0;
    for (const [questId, rotator] of iconRotators) {
      if (!rotator.iconWrap.isConnected) {
        iconRotators.delete(questId);
        continue;
      }
      alive++;
      const list = rotator.entries || [];
      if (!list.length) continue;
      rotator.index = (rotator.index + 1) % list.length;
      const entry = list[rotator.index];
      const iconId = entry.id;
      rotator.iconWrap.textContent = "";
      rotator.iconWrap.dataset.icon = iconId;
      rotator.iconWrap.appendChild(createIconInner(iconId, rotator.px, entry.nbt));
    }
    if (!alive) resetIconRotation();
  }

  function entryIconContext(entry) {
    const entries = resolveTaskIconEntries(entry);
    if (entries.length) return entries[0];
    const rewardDef = findTypeDef("reward", entry?.type);
    const id = TASK_DEFAULT_ICONS[taskShortType(entry)] || (rewardDef && rewardDef.icon) || typeIconRef(entry?.type) || "";
    return { id, nbt: null };
  }

  function entryIconId(entry) {
    return entryIconContext(entry).id || "";
  }

  // 第三方任务/奖励类型的图标约定放在 textures/icons/<name>，
  // 如 sdmshop:money -> sdmshoprework:icons/money。类型命名空间与实际 jar 不一致时
  // 只在精确查找失败后才按路径兜底（resolveLegacyKey），不影响物品贴图的严格命名空间解析。
  function typeIconRef(type) {
    const short = String(type || "").replace(/^ftbquests:/i, "").trim();
    const colon = short.indexOf(":");
    if (colon <= 0) return "";
    const ns = short.slice(0, colon);
    const name = short.slice(colon + 1);
    if (!name || name.includes("/")) return "";
    const res = window.MCResources;
    if (!res) return "";
    const raw = res.key(ns, `icons/${name}`);
    const key = typeof res.resolveLegacyKey === "function" ? res.resolveLegacyKey(raw) : res.resolveKey(raw);
    return res.has(key) ? key : "";
  }

  function itemName(id) {
    const raw = normalizeItemId(id);
    if (!raw) return "未知物品";
    const parts = raw.split(":");
    const ns = parts.length > 1 ? parts[0] : "minecraft";
    const name = parts.length > 1 ? parts[1] : parts[0];
    if (langTable) {
      // 任意命名空间都查：模组语言文件里的 key 形如 item.<ns>.<path>
      const bare = name.replace(/^[a-z]+\//, "");
      const keys = [
        `item.${ns}.${name}`, `block.${ns}.${name}`, `entity.${ns}.${name}`,
        `item.${ns}.${bare}`, `block.${ns}.${bare}`,
      ];
      for (const key of keys) {
        if (langTable[key]) return langTable[key];
      }
    }
    return prettyId(raw);
  }

  function prettyId(id) {
    const name = String(id).split(":").pop().replace(/_/g, " ");
    return name.replace(/\b[a-z]/g, (c) => c.toUpperCase());
  }

  function shortLabel(id) {
    const name = String(id).split(":").pop().replace(/[^a-z0-9_]/gi, "");
    return name.slice(0, 2).toUpperCase() || "?";
  }

  function colorFor(value) {
    const text = String(value || "?");
    let hash = 0;
    for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    return `hsl(${hash % 360} 42% 38%)`;
  }

  /* ================= 任务 / 奖励文本 ================= */
  // 物品条目的显示文本：Item Filters 过滤器会展开为匹配的物品名
  function itemEntryLabel(value, fallbackId, count) {
    const ids = resolveItemIds(value);
    if (ids.length > 1) {
      const names = ids.map((id) => itemName(id));
      return names.length <= 4 ? names.join("、") : `${names.slice(0, 3).join("、")} 等 ${names.length} 种`;
    }
    return `${itemName(ids[0] || fallbackId)}${count > 1 ? ` ×${count}` : ""}`;
  }

  function taskText(task) {
    const type = normalizedEntryType(task?.type);
    const item = entryIconId(task);
    const count = SNBT.asNumber(task?.count ?? task?.item?.count ?? task?.item?.Count, 0);
    switch (type) {
      case "item":
        return `收集 ${itemEntryLabel(task?.item || task?.icon, item, count)}`;
      case "checkmark":
        return plainText(task?.title) || "勾选确认";
      case "advancement":
        return `达成进度「${prettyId(task.advancement || "")}」${task.criterion ? `（${task.criterion}）` : ""}`;
      case "dimension":
        return `进入维度 ${prettyId(task.dimension || task.dim || "")}`;
      case "biome":
        return `到访生物群系 ${prettyId(task.biome || "")}`;
      case "structure":
        return `找到结构 ${prettyId(task.structure || "")}`;
      case "kill":
      case "kill_entity":
        return `击杀 ${prettyId(task.entity || "")} ×${Math.max(1, SNBT.asNumber(task.value ?? task.count, 1))}`;
      case "stat":
        return `统计 ${prettyId(task.stat || "")} 达到 ${SNBT.asNumber(task.value, 0)}`;
      case "xp": {
        const value = SNBT.asNumber(task.value ?? task.amount, 1);
        return task.points ? `获得 ${value} 点经验` : `达到 ${value} 级经验`;
      }
      case "level":
        return `等级达到 ${SNBT.asNumber(task.value ?? task.amount, 0)} 级`;
      case "fluid":
        return `获取 ${SNBT.asNumber(task.amount, 0)} mB ${prettyId(task.fluid || "")}`;
      case "energy":
      case "forge_energy":
        return `获得 ${SNBT.asNumber(task.value ?? task.amount, 0)} FE 能量`;
      case "tech_reborn_energy":
        return `获得 ${SNBT.asNumber(task.value ?? task.amount, 0)} E 能量`;
      case "observation":
        return `观察 ${prettyId(task.to_observe || "")}（类型 ${SNBT.asNumber(task.observe_type, 0)}）`;
      case "location":
        return `到达坐标 (${SNBT.asNumber(task.x, 0)}, ${SNBT.asNumber(task.y, 0)}, ${SNBT.asNumber(task.z, 0)})${task.dim ? ` · ${prettyId(task.dim)}` : ""}`;
      case "gamestage":
        return `解锁阶段 ${task.stage || ""}`;
      case "questsadditions:time":
        return `累计游戏时间 ${SNBT.asNumber(task.elapsedTime, 0)} tick`;
      default: {
        // FTB 约定：任务/奖励类型名在语言文件里是 ftbquests.task.<ns>.<name>（冒号换成点）
        const name = typeDisplayName("task", task?.type);
        return name || task?.type || "未知任务条件";
      }
    }
  }

  function rewardText(reward) {
    const type = normalizedEntryType(reward?.type);
    const item = entryIconId(reward);
    const count = SNBT.asNumber(reward?.count ?? reward?.item?.count ?? reward?.item?.Count, 0);
    switch (type) {
      case "item":
        return itemEntryLabel(reward?.item || reward?.icon, item, count);
      case "xp": {
        const amount = SNBT.asNumber(reward.xp ?? reward.amount ?? reward.count, 0);
        return reward.levels ? `${amount} 级经验` : `${amount} 点经验`;
      }
      case "xp_levels":
        return `${SNBT.asNumber(reward.xp_levels ?? reward.value ?? reward.amount, 0)} 级经验`;
      case "choice":
        return `自选奖励${tableTitleSuffix(reward.table_id)} ×${SNBT.asNumber(reward.count, 1)}`;
      case "random":
        return `随机奖励${tableTitleSuffix(reward.table_id)} ×${SNBT.asNumber(reward.count, 1)}`;
      case "all_table":
        return `奖励表全部内容${tableTitleSuffix(reward.table_id)}`;
      case "loot":
        return `战利品袋${tableTitleSuffix(reward.table_id)}`;
      case "stage":
      case "gamestage":
        return `${reward.remove ? "移除" : "解锁"}阶段 ${reward.stage || ""}`;
      case "command": {
        const title = plainText(reward.title);
        return title ? `命令奖励：${title}` : "执行命令奖励";
      }
      case "toast": {
        const title = plainText(reward.title);
        return title ? `提示消息：${title}` : "提示消息";
      }
      case "advancement":
        return `授予进度「${prettyId(reward.advancement || "")}」`;
      default: {
        const name = typeDisplayName("reward", reward?.type);
        return name || reward?.type || "奖励";
      }
    }
  }

  // 第三方任务/奖励类型（如 sdmshop:money）的显示名。
  // FTB 把类型 id 的 ":" 换成 "." 后作为语言文件的 key：
  //   ftbquests.task.sdmshop.money / ftbquests.reward.sdmshop.money
  function typeDisplayName(kind, type) {
    const raw = String(type || "").trim();
    if (!raw || !langTable) return "";
    const short = raw.replace(/^ftbquests:/i, "");
    const dotted = short.replace(/[:.]/g, ".");
    const keys = [
      `ftbquests.${kind}.${dotted}`,
      `ftbquests.${kind}.${short}`,
      `${kind}.${dotted}`,
    ];
    for (const key of keys) {
      const value = langTable[key];
      if (typeof value === "string" && value) return value;
    }
    return "";
  }

  /* ================= MC 文本 / 杂项 ================= */
  const MC_COLORS = "0123456789abcdef";
  const MC_FORMATS = "klmno";

  function parseMc(input) {
    if (window.TextAnimator) return window.TextAnimator.toHtml(input);
    // 回退：仅处理 & / § 颜色码（Text Animator 未加载时）
    const src = String(input ?? "");
    let out = "";
    let buf = "";
    let cls = [];

    const flush = () => {
      if (!buf) return;
      const safe = escapeHtml(buf);
      out += cls.length ? `<span class="${cls.join(" ")}">${safe}</span>` : safe;
      buf = "";
    };

    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if ((ch === "&" || ch === "§") && i + 1 < src.length) {
        const code = src[i + 1].toLowerCase();
        if (MC_COLORS.includes(code) || MC_FORMATS.includes(code) || code === "r") {
          flush();
          if (code === "r") cls = [];
          else if (MC_COLORS.includes(code)) cls = [`mc-${code}`];
          else cls = cls.filter((c) => MC_COLORS.indexOf(c.slice(3)) === -1).concat(`mc-${code}`);
          i += 1;
          continue;
        }
      }
      buf += ch;
    }
    flush();
    return out;
  }

  function plainText(input) {
    if (window.TextAnimator) return window.TextAnimator.strip(input);
    return String(input ?? "").replace(/[&§][0-9a-fk-or]/gi, "");
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shortId(value) {
    return String(value).split("/").pop().replace(/\.(png|jpg|jpeg)$/i, "");
  }

  // SNBT 里的 id 可能是字符串，也可能是数字节点
  function idText(value) {
    if (value == null) return "";
    if (typeof value === "object" && value.__snbt === "number") return String(value.value);
    return String(value);
  }

  function toWorldX(value) {
    return CFG.CENTER + SNBT.asNumber(value, 0) * CFG.CELL;
  }

  function toWorldY(value) {
    return CFG.CENTER + SNBT.asNumber(value, 0) * CFG.CELL;
  }

  function roundStep(value) {
    return Math.round(value * 4) / 4;
  }

  function newId() {
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  function setStatus(message, error) {
    el.status.textContent = message;
    el.status.classList.toggle("error", Boolean(error));
  }

  // 索引进度：状态栏文本 + 进度条（按 50ms 节流，避免每个 jar 都刷新 DOM）
  let progressPaintAt = 0;
  let progressPending = null;
  let progressTimer = 0;
  function paintProgress(progress) {
    const pct = Math.max(0, Math.min(100, Number(progress && progress.percent) || 0));
    if (el.progress) {
      el.progress.classList.remove("hidden");
      el.progress.setAttribute("aria-valuenow", String(Math.round(pct)));
    }
    if (el.progressFill) el.progressFill.style.width = pct.toFixed(1) + "%";
    if (el.progressPct) {
      el.progressPct.classList.remove("hidden");
      el.progressPct.textContent = Math.round(pct) + "%";
    }
    const label = (progress && progress.label) || `正在索引纹理 ${progress ? progress.done : 0}/${progress ? progress.total : 0} …`;
    setStatus(label);
  }
  function setProgress(progress) {
    progressPending = progress;
    const now = Date.now();
    if (now - progressPaintAt >= 50) {
      progressPaintAt = now;
      progressPending = null;
      paintProgress(progress);
      return;
    }
    if (!progressTimer) {
      progressTimer = setTimeout(() => {
        progressTimer = 0;
        progressPaintAt = Date.now();
        if (progressPending) {
          const p = progressPending;
          progressPending = null;
          paintProgress(p);
        }
      }, 50);
    }
  }
  function clearProgress() {
    if (progressTimer) { clearTimeout(progressTimer); progressTimer = 0; }
    progressPending = null;
    if (el.progress) {
      el.progress.classList.add("hidden");
      el.progress.setAttribute("aria-valuenow", "0");
    }
    if (el.progressFill) el.progressFill.style.width = "0%";
    if (el.progressPct) {
      el.progressPct.classList.add("hidden");
      el.progressPct.textContent = "";
    }
  }

  /* ================= 内置示例任务书 ================= */
  const SAMPLE_FILES = [
    {
      path: "sample/data.snbt",
      text: [
        "{",
        '\ttitle: "&b&lFTB 示例任务书"',
        "\tversion: 1",
        "}"
      ].join("\n")
    },
    {
      path: "sample/chapter_groups.snbt",
      text: [
        "{",
        "\tchapter_groups: [",
        '\t\t{ id: "0300000000000001", title: "修行" }',
        '\t\t{ id: "0300000000000002", title: "道途" }',
        "\t]",
        "}"
      ].join("\n")
    },
    {
      path: "sample/chapters/getting_started.snbt",
      text: [
        "{",
        '\tdefault_quest_shape: ""',
        "\tdefault_hide_dependency_lines: false",
        '\tfilename: "getting_started"',
        '\tgroup: "0300000000000001"',
        '\ticon: "minecraft:oak_log"',
        '\tid: "0100000000000001"',
        "\torder_index: 0",
        "\timages: [",
        "\t\t{",
        "\t\t\theight: 2.0d",
        '\t\t\timage: "minecraft:block/mossy_stone_bricks"',
        "\t\t\torder: 1",
        "\t\t\trotation: 0.0d",
        "\t\t\twidth: 3.0d",
        "\t\t\tx: 6.0d",
        "\t\t\ty: -1.0d",
        "\t\t}",
        "\t\t{",
        "\t\t\theight: 1.0d",
        '\t\t\timage: "minecraft:block/stone"',
        "\t\t\trotation: 0.0d",
        "\t\t\twidth: 1.0d",
        "\t\t\tx: 6.0d",
        "\t\t\ty: 3.0d",
        "\t\t}",
        "\t]",
        "\tquest_links: [{",
        '\t\tid: "0A00000000000001"',
        '\t\tlinked_quest: "0200000000000010"',
        "\t\tx: 6.0d",
        "\t\ty: 2.0d",
        "\t}]",
        "\tquests: [",
        questSnbt({
          id: "0100000000000010", title: "&a第一步：砍树", subtitle: "一切从木头开始",
          desc: ["徒手打碎原木，收集一些 &6木头&r。", "", "&7提示：按住左键不放可以连续破坏方块。"],
          icon: "minecraft:oak_log", x: 0, y: 0,
          tasks: ["{ id: \"0100000000000011\", type: \"item\", item: { count: 16, id: \"minecraft:oak_log\" } }"],
          rewards: ["{ id: \"0100000000000012\", type: \"item\", item: { count: 2, id: \"minecraft:bread\" } }"]
        }),
        questSnbt({
          id: "0100000000000020", title: "&e工作台", subtitle: "木质工艺的第一步",
          desc: ["用 4 块木板合成一个 &6工作台&r。"],
          icon: "minecraft:crafting_table", x: 1.5, y: -1,
          deps: ["0100000000000010"],
          tasks: ["{ id: \"0100000000000021\", type: \"item\", item: { count: 1, id: \"minecraft:crafting_table\" } }"],
          rewards: ["{ id: \"0100000000000022\", type: \"xp\", xp: 20 }"]
        }),
        questSnbt({
          id: "0100000000000030", title: "&e木镐", subtitle: "挖矿必备",
          desc: ["合成一把 &6木镐&r，准备开始挖矿。"],
          icon: "minecraft:wooden_pickaxe", x: 1.5, y: 1,
          deps: ["0100000000000010"],
          tasks: ["{ id: \"0100000000000031\", type: \"item\", item: { count: 1, id: \"minecraft:wooden_pickaxe\" } }"],
          rewards: []
        }),
        questSnbt({
          id: "0100000000000040", title: "&7圆石", subtitle: "最基础的建筑材料",
          desc: ["开采 32 个 &7圆石&r。", "", "&8石头用镐挖掘会掉落圆石。"],
          icon: "minecraft:cobblestone", x: 3, y: -1.5,
          deps: ["0100000000000020", "0100000000000030"],
          tasks: ["{ id: \"0100000000000041\", type: \"item\", item: { count: 32, id: \"minecraft:cobblestone\" } }"],
          rewards: ["{ id: \"0100000000000042\", type: \"item\", item: { count: 8, id: \"minecraft:torch\" } }"]
        }),
        questSnbt({
          id: "0100000000000050", title: "&e熔炉", subtitle: "烧炼矿石",
          desc: ["合成一个 &6熔炉&r，用来烧炼矿石。"],
          icon: "minecraft:furnace", x: 3, y: 0,
          deps: ["0100000000000020"],
          tasks: ["{ id: \"0100000000000051\", type: \"item\", item: { count: 1, id: \"minecraft:furnace\" } }"],
          rewards: ["{ id: \"0100000000000052\", type: \"item\", item: { count: 4, id: \"minecraft:coal\" } }"]
        }),
        questSnbt({
          id: "0100000000000060", title: "&8煤炭", subtitle: "燃料与火把",
          desc: ["挖到 &8煤炭&r，并做成火把照亮矿洞。"],
          icon: "minecraft:coal", x: 3, y: 1.5,
          deps: ["0100000000000030"],
          tasks: ["{ id: \"0100000000000061\", type: \"item\", item: { count: 16, id: \"minecraft:coal\" } }"],
          rewards: []
        }),
        questSnbt({
          id: "0100000000000070", title: "&f铁锭", subtitle: "进入铁器时代",
          desc: ["烧炼出 8 个 &f铁锭&r。"],
          icon: "minecraft:iron_ingot", x: 4.5, y: -0.5, size: 1.15,
          deps: ["0100000000000040", "0100000000000050"],
          tasks: ["{ id: \"0100000000000071\", type: \"item\", item: { count: 8, id: \"minecraft:iron_ingot\" } }"],
          rewards: ["{ id: \"0100000000000072\", type: \"item\", item: { count: 1, id: \"minecraft:iron_pickaxe\" } }"]
        }),
        questSnbt({
          id: "0100000000000080", title: "&b钻石！", subtitle: "挖到人生第一颗钻石",
          desc: ["挖到一颗 &b钻石&r。", "", "&7记得带上水桶和铁镐，别掉进岩浆里。"],
          icon: "minecraft:diamond", x: 6, y: 0.5, size: 1.3, shape: "rsquare",
          deps: ["0100000000000070"],
          tasks: ["{ id: \"0100000000000081\", type: \"item\", item: { count: 1, id: \"minecraft:diamond\" } }"],
          rewards: [
            "{ id: \"0100000000000082\", type: \"item\", item: { count: 1, id: \"minecraft:diamond_pickaxe\" } }",
            "{ id: \"0100000000000083\", type: \"xp\", xp: 100 }"
          ]
        }),
        "\t]",
        '\ttitle: "&6&l第一章 · 生存起步"',
        "}"
      ].join("\n")
    },
    {
      path: "sample/chapters/nether.snbt",
      text: [
        "{",
        '\tdefault_quest_shape: "square"',
        "\tdefault_hide_dependency_lines: false",
        '\tfilename: "nether"',
        '\tgroup: "0300000000000001"',
        '\ticon: "minecraft:netherrack"',
        '\tid: "0200000000000001"',
        "\torder_index: 1",
        "\tquest_links: [ ]",
        "\tquests: [",
        questSnbt({
          id: "0200000000000010", title: "&c进入下界", subtitle: "点燃传送门",
          desc: ["用 &c打火石&r 点燃黑曜石传送门，进入下界。"],
          icon: "minecraft:flint_and_steel", x: 0, y: 0, size: 1.2,
          tasks: ["{ id: \"0200000000000011\", type: \"dimension\", dimension: \"minecraft:the_nether\" }"],
          rewards: []
        }),
        questSnbt({
          id: "0200000000000020", title: "&c下界岩", subtitle: "下界的基础方块",
          desc: ["挖一些 &c下界岩&r。"],
          icon: "minecraft:netherrack", x: 1.5, y: -1,
          deps: ["0200000000000010"],
          tasks: ["{ id: \"0200000000000021\", type: \"item\", item: { count: 32, id: \"minecraft:netherrack\" } }"],
          rewards: []
        }),
        questSnbt({
          id: "0200000000000030", title: "&6烈焰棒", subtitle: "来自烈焰人",
          desc: ["击杀烈焰人，收集 &6烈焰棒&r。"],
          icon: "minecraft:blaze_rod", x: 1.5, y: 1,
          deps: ["0200000000000010"],
          tasks: ["{ id: \"0200000000000031\", type: \"item\", item: { count: 6, id: \"minecraft:blaze_rod\" } }"],
          rewards: ["{ id: \"0200000000000032\", type: \"item\", item: { count: 4, id: \"minecraft:blaze_powder\" } }"]
        }),
        questSnbt({
          id: "0200000000000040", title: "&5末影珍珠", subtitle: "与猪灵交易",
          desc: ["和猪灵以物易物，换取 &5末影珍珠&r。"],
          icon: "minecraft:ender_pearl", x: 3, y: 0,
          deps: ["0200000000000020", "0200000000000030"],
          tasks: ["{ id: \"0200000000000041\", type: \"item\", item: { count: 12, id: \"minecraft:ender_pearl\" } }"],
          rewards: []
        }),
        questSnbt({
          id: "0200000000000050", title: "&d末地之门", subtitle: "前往末地",
          desc: ["合成 &d末影之眼&r，找到要塞并进入末地。"],
          icon: "minecraft:end_portal_frame", x: 4.5, y: 0, size: 1.35, shape: "hexagon",
          deps: ["0200000000000040"],
          tasks: ["{ id: \"0200000000000051\", type: \"dimension\", dimension: \"minecraft:the_end\" }"],
          rewards: ["{ id: \"0200000000000052\", type: \"item\", item: { count: 1, id: \"minecraft:elytra\" } }"]
        }),
        "\t]",
        '\ttitle: "&b&l第二章 · 下界与末地"',
        "}"
      ].join("\n")
    },
    {
      path: "sample/chapters/redstone.snbt",
      text: [
        "{",
        '\tdefault_quest_shape: "rsquare"',
        "\tdefault_hide_dependency_lines: false",
        '\tfilename: "redstone"',
        '\tgroup: "0300000000000002"',
        '\ticon: "minecraft:redstone"',
        '\tid: "0400000000000001"',
        "\torder_index: 0",
        "\tquest_links: [ ]",
        "\tquests: [",
        questSnbt({
          id: "0400000000000010", title: "&c红石入门", subtitle: "认识红石信号",
          desc: ["挖到 &c红石粉&r，理解信号强度 0~15。"],
          icon: "minecraft:redstone", x: 0, y: 0,
          tasks: ["{ id: \"0400000000000011\", type: \"item\", item: { count: 16, id: \"minecraft:redstone\" } }"],
          rewards: []
        }),
        questSnbt({
          id: "0400000000000020", title: "&c红石火把", subtitle: "最简单的信号源",
          desc: ["合成 &c红石火把&r，它是最简单的持续信号源。"],
          icon: "minecraft:redstone_torch", x: 1.5, y: -1,
          deps: ["0400000000000010"],
          tasks: ["{ id: \"0400000000000021\", type: \"item\", item: { count: 1, id: \"minecraft:redstone_torch\" } }"],
          rewards: []
        }),
        questSnbt({
          id: "0400000000000030", title: "&e中继器", subtitle: "延长信号",
          desc: ["用 &e红石中继器&r 延长并延后红石信号。"],
          icon: "minecraft:repeater", x: 1.5, y: 1,
          deps: ["0400000000000010"],
          tasks: ["{ id: \"0400000000000031\", type: \"item\", item: { count: 2, id: \"minecraft:repeater\" } }"],
          rewards: ["{ id: \"0400000000000032\", type: \"item\", item: { count: 8, id: \"minecraft:redstone\" } }"]
        }),
        questSnbt({
          id: "0400000000000040", title: "&5活塞门", subtitle: "自动红石装置",
          desc: ["做一个 &5活塞&r 自动门。"],
          icon: "minecraft:piston", x: 3, y: 0, size: 1.2, shape: "diamond",
          deps: ["0400000000000020", "0400000000000030"],
          tasks: ["{ id: \"0400000000000041\", type: \"item\", item: { count: 1, id: \"minecraft:piston\" } }"],
          rewards: ["{ id: \"0400000000000042\", type: \"item\", item: { count: 1, id: \"minecraft:observer\" } }"]
        }),
        "\t]",
        '\ttitle: "&e&l器道 · 千锤百炼"',
        "}"
      ].join("\n")
    }
  ];

  function questSnbt(data) {
    const lines = [];
    lines.push("\t\t{");
    if (data.deps && data.deps.length) {
      lines.push(`\t\t\tdependencies: [ ${data.deps.map((id) => `"${id}"`).join(" ")} ]`);
    }
    lines.push(`\t\t\tdescription: [ ${(data.desc || []).map((line) => `"${line}"`).join(", ")} ]`);
    lines.push(`\t\t\ticon: "${data.icon}"`);
    lines.push(`\t\t\tid: "${data.id}"`);
    if (data.shape) lines.push(`\t\t\tshape: "${data.shape}"`);
    if (data.size) lines.push(`\t\t\tsize: ${data.size}d`);
    lines.push("\t\t\trewards: [");
    for (const reward of data.rewards || []) lines.push(`\t\t\t\t${reward}`);
    lines.push("\t\t\t]");
    lines.push("\t\t\ttasks: [");
    for (const task of data.tasks || []) lines.push(`\t\t\t\t${task}`);
    lines.push("\t\t\t]");
    lines.push(`\t\t\tsubtitle: "${data.subtitle || ""}"`);
    lines.push(`\t\t\ttitle: "${data.title}"`);
    lines.push(`\t\t\tx: ${Number(data.x).toFixed(1)}d`);
    lines.push(`\t\t\ty: ${Number(data.y).toFixed(1)}d`);
    lines.push("\t\t}");
    return lines.join("\n");
  }
})();
