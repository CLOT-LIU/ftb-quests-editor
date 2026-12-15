"use strict";
// 无头浏览器截图预览：把编辑器页面跑在本地 HTTP 服务上，整合包文件通过 HTTP Range 提供给页面，
// 页面里的 showDirectoryPicker 被替换成远程目录句柄，载入后截取画布。
// 零依赖：只需要 Node 22+ 和本机的 Edge / Chrome。

const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const { spawn } = require("child_process");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2"
};

function findBrowser(explicit) {
  const candidates = [
    explicit,
    process.env.FTB_BROWSER,
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium"
  ].filter(Boolean);
  return candidates.find((file) => fs.existsSync(file)) || null;
}

function safeJoin(root, rel) {
  const abs = path.resolve(root, rel);
  return abs === root || abs.startsWith(root + path.sep) ? abs : null;
}

function sendJson(res, value) {
  res.writeHead(200, { "Content-Type": MIME[".json"], "Cache-Control": "no-store" });
  res.end(JSON.stringify(value));
}

function serveFile(req, res, abs) {
  const size = fs.statSync(abs).size;
  const type = MIME[path.extname(abs).toLowerCase()] || "application/octet-stream";
  const headers = { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "no-store" };
  const range = /^bytes=(\d*)-(\d*)$/i.exec(req.headers.range || "");
  if (range) {
    let start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    let end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end || start >= size) {
      res.writeHead(416, { "Content-Range": `bytes */${size}` });
      res.end();
      return;
    }
    res.writeHead(206, { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": end - start + 1 });
    fs.createReadStream(abs, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, { ...headers, "Content-Length": size });
  fs.createReadStream(abs).pipe(res);
}

function startServer(projectDir, packDir) {
  const token = crypto.randomBytes(16).toString("hex");
  const server = http.createServer((req, res) => {
    try {
      const url = new URL(req.url, "http://127.0.0.1");
      const guarded = url.pathname === "/__list" || url.pathname.startsWith("/pack/");
      if (guarded && req.headers["x-ftb-token"] !== token) {
        res.writeHead(403);
        res.end();
        return;
      }
      if (url.pathname === "/__list") {
        const dir = safeJoin(packDir, url.searchParams.get("path") || "");
        if (!dir || !fs.statSync(dir).isDirectory()) {
          sendJson(res, null);
          return;
        }
        // 用 statSync 判断类型：整合包里的 mods 等目录可能是目录链接（junction）
        sendJson(res, fs.readdirSync(dir).map((name) => {
          const stat = fs.statSync(path.join(dir, name));
          return { name, kind: stat.isDirectory() ? "directory" : "file", size: stat.isDirectory() ? 0 : stat.size };
        }));
        return;
      }
      const rel = decodeURIComponent(url.pathname.startsWith("/pack/")
        ? url.pathname.slice("/pack/".length)
        : (url.pathname === "/" ? "index.html" : url.pathname.slice(1)));
      const abs = safeJoin(url.pathname.startsWith("/pack/") ? packDir : projectDir, rel);
      if (!abs || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
        res.writeHead(404);
        res.end("not found");
        return;
      }
      serveFile(req, res, abs);
    } catch (error) {
      res.writeHead(500);
      res.end(String(error && error.message || error));
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({
      origin: `http://127.0.0.1:${server.address().port}`,
      token,
      close: () => new Promise((done) => server.close(done))
    }));
  });
}

class Cdp {
  constructor(proc) {
    this.sessionId = null;
    this.writer = proc.stdio[3];
    this.nextId = 0;
    this.pending = new Map();
    this.listeners = new Map();
    this.buffer = Buffer.alloc(0);
    proc.stdio[4].on("data", (chunk) => {
      this.buffer = Buffer.concat([this.buffer, chunk]);
      let index;
      while ((index = this.buffer.indexOf(0)) >= 0) {
        const message = JSON.parse(this.buffer.subarray(0, index).toString("utf8"));
        this.buffer = this.buffer.subarray(index + 1);
        if (message.id != null) {
          const entry = this.pending.get(message.id);
          if (!entry) continue;
          this.pending.delete(message.id);
          if (message.error) entry.reject(new Error(message.error.message));
          else entry.resolve(message.result);
        } else {
          for (const handler of this.listeners.get(message.method) || []) handler(message.params);
        }
      }
    });
  }

  // browserSession=true 时发给浏览器级连接（如 Browser.close），否则发给当前页面会话
  send(method, params, browserSession = false) {
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      const message = { id, method, params: params || {} };
      if (this.sessionId && !browserSession) message.sessionId = this.sessionId;
      this.writer.write(`${JSON.stringify(message)}\0`);
    });
  }

  on(event, handler) {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event).push(handler);
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 页面脚本运行前注入：远程目录 / 文件句柄 + fetch 活动计数
function shimSource(token) {
  return `(() => {
    const TOKEN = ${JSON.stringify(token)};
    const BLOCK = 1 << 18;
    const MAX_BLOCKS = 128;
    let active = 0;
    const nativeFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      active++;
      return nativeFetch(input, init).finally(() => { active--; });
    };
    const encode = (rel) => rel.split("/").map(encodeURIComponent).join("/");
    async function api(url, init) {
      const headers = Object.assign({}, (init && init.headers) || {}, { "x-ftb-token": TOKEN });
      const res = await window.fetch(url, Object.assign({}, init, { headers, cache: "no-store" }));
      if (!res.ok && res.status !== 206) throw new Error("HTTP " + res.status + " " + url);
      return res;
    }
    const dirCache = new Map();
    async function listDir(rel) {
      if (!dirCache.has(rel)) {
        dirCache.set(rel, api("/__list?path=" + encodeURIComponent(rel)).then((r) => r.json()));
      }
      return dirCache.get(rel);
    }
    function makeFile(rel, name, size) {
      const chunks = new Map();
      function block(index) {
        if (!chunks.has(index)) {
          if (chunks.size >= MAX_BLOCKS) chunks.delete(chunks.keys().next().value);
          const start = index * BLOCK;
          const task = api("/pack/" + encode(rel), { headers: { Range: "bytes=" + start + "-" + (start + BLOCK - 1) } })
            .then((r) => r.arrayBuffer());
          chunks.set(index, task);
        }
        return chunks.get(index);
      }
      async function read(start, end) {
        const out = new Uint8Array(Math.max(0, end - start));
        let pos = start;
        while (pos < end) {
          const index = Math.floor(pos / BLOCK);
          const offset = pos - index * BLOCK;
          const data = new Uint8Array(await block(index));
          const length = Math.min(BLOCK - offset, end - pos, data.length - offset);
          if (length <= 0) break;
          out.set(data.subarray(offset, offset + length), pos - start);
          pos += length;
        }
        return out.buffer;
      }
      const clamp = (value, fallback) => {
        if (value === undefined || value === null) return fallback;
        const n = Number(value);
        return n < 0 ? Math.max(0, size + n) : Math.min(n, size);
      };
      const blob = {
        name,
        size,
        type: "",
        lastModified: 0,
        arrayBuffer: () => read(0, size),
        text: async () => new TextDecoder().decode(await read(0, size)),
        slice: (start, end) => {
          const s = clamp(start, 0);
          const e = clamp(end, size);
          const view = {
            size: Math.max(0, e - s),
            arrayBuffer: () => read(s, e),
            text: async () => new TextDecoder().decode(await read(s, e))
          };
          return view;
        }
      };
      const handle = { kind: "file", name, getFile: async () => blob };
      return { blob, handle };
    }
    function makeDir(rel, name) {
      const entries = async function* () {
        const list = (await listDir(rel)) || [];
        for (const entry of list) {
          const childRel = rel ? rel + "/" + entry.name : entry.name;
          if (entry.kind === "directory") yield [entry.name, makeDir(childRel, entry.name)];
          else yield [entry.name, makeFile(childRel, entry.name, entry.size).handle];
        }
      };
      return {
        kind: "directory",
        name,
        entries,
        getDirectoryHandle: async (childName) => {
          const childRel = rel ? rel + "/" + childName : childName;
          const entry = ((await listDir(rel)) || []).find((item) => item.name === childName);
          if (!entry || entry.kind !== "directory") throw Object.assign(new Error("not found: " + childRel), { name: "NotFoundError" });
          return makeDir(childRel, childName);
        },
        getFileHandle: async (childName) => {
          const childRel = rel ? rel + "/" + childName : childName;
          const entry = ((await listDir(rel)) || []).find((item) => item.name === childName);
          if (!entry || entry.kind !== "file") throw Object.assign(new Error("not found: " + childRel), { name: "NotFoundError" });
          return makeFile(childRel, childName, entry.size).handle;
        }
      };
    }
    window.__ftbProbe = { active: () => active };
    window.showDirectoryPicker = async () => makeDir("", "");
  })();`;
}

async function evaluate(cdp, expression) {
  const result = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) {
    const detail = result.exceptionDetails;
    throw new Error((detail.exception && detail.exception.description) || detail.text || "页面脚本错误");
  }
  return result.result.value;
}

const PROBE = `(() => {
  const probe = window.__ftbProbe;
  const button = document.getElementById("openPackBtn");
  const status = document.getElementById("status");
  return {
    loaded: document.readyState === "complete" && Boolean(button && status),
    href: location.href,
    readyState: document.readyState,
    active: probe ? probe.active() : -1,
    pendingImages: Array.from(document.querySelectorAll("#viewport img")).filter((image) => !image.complete).length,
    chapters: document.querySelectorAll("#chapterList .chapterItem").length,
    indexing: !button || button.disabled,
    status: status ? status.textContent : "(页面未加载)"
  };
})()`;

async function waitForIdle(cdp, predicate, { timeout, idleMs, label }) {
  const deadline = Date.now() + timeout;
  let idleSince = 0;
  let last = null;
  while (Date.now() < deadline) {
    last = await evaluate(cdp, PROBE);
    const busy = !last.loaded || last.active !== 0 || last.pendingImages > 0 || last.indexing;
    const ready = predicate(last) && !busy;
    if (ready) {
      if (!idleSince) idleSince = Date.now();
      if (Date.now() - idleSince >= idleMs) return last;
    } else {
      idleSince = 0;
    }
    await sleep(250);
  }
  throw new Error(`等待「${label}」超时；页面：${JSON.stringify(last)}`);
}

async function screenshot(cdp, clip) {
  const shot = await cdp.send("Page.captureScreenshot", {
    format: "png",
    clip: { ...clip, scale: 1 },
    captureBeyondViewport: true
  });
  return Buffer.from(shot.data, "base64");
}

/**
 * @param {object} options
 * @param {string} options.projectDir   编辑器目录（含 index.html）
 * @param {string} options.packDir      整合包根目录
 * @param {string} [options.chapterId]  要截取的章节 id
 * @param {string} options.out           输出 PNG 路径
 * @param {boolean} [options.full]       截整个页面而不是只截画布
 * @param {number} [options.width=1600]
 * @param {number} [options.height=1000]
 * @param {number} [options.timeout=240000]
 * @param {string} [options.browser]    浏览器可执行文件路径
 */
async function preview(options) {
  const projectDir = path.resolve(options.projectDir);
  const packDir = path.resolve(options.packDir);
  const width = options.width || 1600;
  const height = options.height || 1000;
  const timeout = options.timeout || 240000;
  const browser = findBrowser(options.browser);
  if (!browser) throw new Error("找不到 Edge / Chrome，可用 --browser 指定浏览器路径");

  const server = await startServer(projectDir, packDir);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "ftb-quests-profile-"));
  const errors = [];
  let proc = null;
  let cdp = null;
  try {
    proc = spawn(browser, [
      "--headless=new",
      "--remote-debugging-pipe",
      `--user-data-dir=${profile}`,
      `--window-size=${width},${height}`,
      "--force-device-scale-factor=1",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "about:blank"
    ], { stdio: ["ignore", "ignore", "pipe", "pipe", "pipe"] });

    cdp = new Cdp(proc);
    cdp.on("Runtime.exceptionThrown", (params) => {
      const detail = params.exceptionDetails;
      errors.push((detail.exception && detail.exception.description) || detail.text);
    });
    const exited = new Promise((resolve) => proc.once("exit", resolve));

    // 管道默认连到浏览器级端点，Page / Runtime 等命令要挂到页面会话上
    const { targetInfos } = await cdp.send("Target.getTargets", {}, true);
    const page = targetInfos.find((target) => target.type === "page");
    if (!page) throw new Error("浏览器里没有可用页面");
    cdp.sessionId = (await cdp.send("Target.attachToTarget", { targetId: targetInfos.find((target) => target.type === "page").targetId, flatten: true }, true)).sessionId;

    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
    await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: shimSource(server.token) });
    await cdp.send("Page.navigate", { url: `${server.origin}/index.html` });

    await waitForIdle(cdp, (state) => {
      if (state.loaded && state.active < 0) throw new Error("页面注入失败：请确认使用的是 http://127.0.0.1 下的 index.html");
      return state.loaded;
    }, { timeout: 30000, idleMs: 0, label: "页面加载" });
    await evaluate(cdp, `document.getElementById("openPackBtn").click(); true`);
    await waitForIdle(cdp, (state) => state.chapters > 0, { timeout, idleMs: 1500, label: "整合包索引完成" });

    if (options.chapterId) {
      const picked = await evaluate(cdp, `(() => {
        const list = document.getElementById("chapterList");
        const selector = '.chapterItem[data-chapter="${options.chapterId}"]';
        let item = list.querySelector(selector);
        if (!item) {
          for (const head of list.querySelectorAll(".groupHead")) {
            if (head.querySelector(".groupArrow").textContent === "\\u25b6") head.click();
          }
          item = list.querySelector(selector);
        }
        if (!item) return false;
        item.click();
        return true;
      })()`);
      if (!picked) throw new Error(`页面里找不到章节 ${options.chapterId}`);
    }

    // 章节切换后图标 / 3D 模型 / 模组语言表会重新加载，等它们全部安静下来再截图
    await waitForIdle(cdp, () => true, { timeout, idleMs: 2500, label: "章节渲染完成" });
    await sleep(1500);
    await evaluate(cdp, "document.fonts ? document.fonts.ready.then(() => true) : true");

    const clip = options.full
      ? await evaluate(cdp, "({ x: 0, y: 0, width: document.documentElement.clientWidth, height: document.documentElement.clientHeight })")
      : await evaluate(cdp, `(() => {
          const rect = document.getElementById("viewport").getBoundingClientRect();
          return { x: rect.left + window.scrollX, y: rect.top + window.scrollY, width: rect.width, height: rect.height };
        })()`);
    const png = await screenshot(cdp, clip);
    fs.mkdirSync(path.dirname(options.out), { recursive: true });
    fs.writeFileSync(options.out, png);

    const state = await evaluate(cdp, PROBE);
    await cdp.send("Browser.close", {}, true).catch(() => {});
    await Promise.race([exited, sleep(3000)]);
    return { out: options.out, status: state.status, errors };
  } catch (error) {
    let status = "(浏览器未启动)";
    if (cdp) {
      try {
        status = (await evaluate(cdp, PROBE)).status;
      } catch (inner) { status = "(页面无响应)"; }
    }
    throw new Error(`${error.message}\n页面状态：${status}${errors.length ? `\n页面错误：\n  ${errors.slice(0, 5).join("\n  ")}` : ""}`);
  } finally {
    if (proc) {
      try { proc.kill(); } catch (error) { /* 已退出 */ }
    }
    await server.close();
    try {
      fs.rmSync(profile, { recursive: true, force: true });
    } catch (error) { /* 浏览器占用中，留给系统清理 */ }
  }
}

module.exports = { preview };
