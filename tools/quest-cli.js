#!/usr/bin/env node
"use strict";
// FTB Quests 命令行工具：供 AI / 脚本直接读写整合包任务书，并截图预览效果。
// 零依赖，Node 22+。用法见 `node tools/quest-cli.js help`。

const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const SNBT = require("../src/snbt.js");
const { preview } = require("./preview.js");

const EDITOR_DIR = path.resolve(__dirname, "..");
const SETTINGS_FILE = path.join(os.homedir(), ".ftb-quests-cli.json");
const FLAG_ONLY = new Set(["help", "full", "json", "preview", "auto", "remove"]);
const NUMBER_SUFFIX = { ftb_money: "L", weight: "f" };

const HELP = `FTB Quests 命令行工具（供 AI / 脚本使用）

通用参数
  --pack <目录>      整合包版本目录（含 mods、config）。首次指定后会记住，之后可省略
  --preview          写入类命令结束后自动截图（可用 --out 指定 PNG 路径）
  --out <png>        截图输出路径

查看
  list                                   列出全部分组 / 章节（任务数、坐标范围）
  show <章节>                             查看某章的布局网格与全部任务（坐标、任务、奖励、依赖）
      章节可写 id、文件名或标题关键词

写入（写入前自动备份原文件到 %LOCALAPPDATA%\\ftb-quests-backups）
  add-chapter --title <标题> [--filename <名>] [--icon <物品id>] [--group <分组id|标题>] [--order-index <n>]
  add-quest --chapter <章节> [--title <标题>] [--subtitle <副标题>] [--x <n> --y <n>]
            [--icon <物品id>] [--shape <形状>] [--size <n>] [--desc <行>]... [--dep <任务id>]...
            [--task <规格>]... [--reward <规格>]...
  add-task   --quest <任务id> <字段>=<值>...      例: type=item item=minecraft:iron_ingot count=8
  add-reward --quest <任务id> <字段>=<值>...      例: type=item item=minecraft:diamond
  dep        --from <任务id> --to <任务id> [--remove]   from 依赖 to
  move       --quest <任务id> --x <n> --y <n>      调整坐标（排版后看截图再微调）

规格写法（--task / --reward / --desc）
  文字里的颜色用 & 代码，如 "&a绿色标题"；章节标题建议不带颜色码
  --task "type=item,item=minecraft:oak_log,count=16"      或  --task '{"type":"item","item":"minecraft:oak_log","count":16}'
  --reward "type=xp_levels,xp_levels=5"
  --reward "type=sdmshop:money,ftb_money=200000"
  --task "type=checkmark,title=获得木头"

预览
  preview [<章节>] [--out <png>] [--full] [--width <n>] [--height <n>]
      用无头浏览器载入编辑器并截图；默认只截画布，--full 截整个页面
      默认输出到 %TEMP%\\ftb-quests-preview\\<章节id>.png

示例
  node tools/quest-cli.js list --pack "E:/.../versions/整合包"
  node tools/quest-cli.js add-quest --chapter staple --title 熔岩锭 --x 3 --y 2 --task "type=item,item=minecraft:lava_bucket" --reward "type=xp_levels,xp_levels=10" --preview
`;

/* ================= 参数 ================= */

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith("--")) {
      args._.push(token);
      continue;
    }
    const eq = token.indexOf("=");
    let key;
    let value;
    if (eq >= 0) {
      key = token.slice(2, eq);
      value = token.slice(eq + 1);
    } else {
      key = token.slice(2);
      value = FLAG_ONLY.has(key) ? true : argv[++i];
    }
    key = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    if (value === undefined || (typeof value === "string" && value.startsWith("--"))) throw new Error(`参数 --${key} 缺少值`);
    args[key] = key in args ? [].concat(args[key], value) : value;
  }
  return args;
}

const list = (value) => (value === undefined ? [] : [].concat(value));

function splitList(text) {
  const parts = [];
  let current = "";
  let quote = "";
  for (const c of text) {
    if (quote) {
      if (c === quote) quote = "";
      current += c;
    } else if (c === '"' || c === "'") {
      quote = c;
      current += c;
    } else if (c === ",") {
      parts.push(current);
      current = "";
    } else {
      current += c;
    }
  }
  parts.push(current);
  return parts.map((part) => part.trim()).filter(Boolean);
}

function coerce(key, raw) {
  const value = String(raw).trim();
  if (/^".*"$/.test(value)) return value.slice(1, -1);
  if (value === "true") return true;
  if (value === "false") return false;
  if (/^-?\d+$/.test(value)) return SNBT.number(Number(value), NUMBER_SUFFIX[key] || "");
  if (/^-?\d+\.\d*$/.test(value)) return SNBT.number(Number(value), NUMBER_SUFFIX[key] || "f");
  return value;
}

// "type=item,item=minecraft:x,count=3" 或 JSON 对象
function parseSpec(spec, what) {
  const text = String(spec).trim();
  if (text.startsWith("{")) return JSON.parse(text);
  const out = {};
  for (const part of splitList(text)) {
    const eq = part.indexOf("=");
    if (eq < 0) throw new Error(`${what} 格式错误：「${part}」，应为 key=value`);
    out[part.slice(0, eq).trim()] = coerce(part.slice(0, eq).trim(), part.slice(eq + 1));
  }
  return out;
}

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    if (value.__snbt) return value;
    const out = {};
    for (const key of Object.keys(value).sort()) out[key] = sortKeys(value[key]);
    return out;
  }
  return value;
}

const plain = (value) => String(value ?? "").replace(/[&§][0-9a-fk-or]/gi, "");

function fmt(value) {
  if (SNBT.isNumberNode(value)) return `${value.value}${value.suffix || ""}`;
  if (Array.isArray(value)) return `[${value.map(fmt).join(", ")}]`;
  if (value && typeof value === "object") return `{ ${Object.entries(value).filter(([k]) => !k.startsWith("__")).map(([k, v]) => `${k}: ${fmt(v)}`).join(", ")} }`;
  return String(value);
}

/* ================= 整合包 ================= */

function rememberPack(packDir) {
  try {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify({ pack: packDir }, null, 2));
  } catch (error) { /* 记不住也不影响本次运行 */ }
}

function resolvePack(flag) {
  let dir = flag || process.env.FTB_QUESTS_PACK;
  if (!dir) {
    try {
      dir = JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf8")).pack;
    } catch (error) { dir = null; }
  }
  if (!dir) throw new Error("请用 --pack 指定整合包版本目录（第一次指定后会被记住）");
  dir = path.resolve(dir);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new Error(`目录不存在：${dir}`);
  const under = (base) => path.join(base, "config", "ftbquests", "quests");
  let questsDir;
  if (fs.existsSync(path.join(dir, "chapters")) && fs.existsSync(path.join(dir, "reward_tables"))) {
    questsDir = dir;
  } else if (fs.existsSync(under(dir))) {
    questsDir = under(dir);
  } else if (/[/\\]ftbquests[/\\]quests$/.test(dir)) {
    questsDir = dir;
  } else {
    throw new Error(`这个目录下没有 config/ftbquests/quests：${dir}`);
  }
  let packDir = dir;
  if (/[/\\]config[/\\]ftbquests[/\\]quests$/i.test(questsDir)) packDir = path.resolve(questsDir, "..", "..", "..");
  return { packDir, questsDir };
}

function walkSnbt(dir, prefix, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walkSnbt(path.join(dir, entry.name), rel, out);
    else if (/\.snbt$/i.test(entry.name)) out.push(rel);
  }
  return out;
}

function collectIds(value, out) {
  if (Array.isArray(value)) {
    for (const item of value) collectIds(item, out);
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      if (key.startsWith("__")) continue; // __file 与 data 互相引用
      if (key === "id" && typeof item === "string") out.add(item);
      else collectIds(item, out);
    }
  }
}

function loadProject(questsDir) {
  const files = [];
  const warnings = [];
  for (const rel of walkSnbt(questsDir, "", []).sort()) {
    const abs = path.join(questsDir, rel);
    const text = fs.readFileSync(abs, "utf8");
    let data = null;
    try {
      data = SNBT.parse(text);
    } catch (error) {
      warnings.push(`${rel}: ${error.message}`);
    }
    files.push({ abs, rel, text, data, crlf: text.includes("\r\n") });
  }
  const byRel = (suffix) => files.find((file) => file.rel === suffix);
  const dataFile = byRel("data.snbt");
  const groupsFile = byRel("chapter_groups.snbt");
  const chapters = [];
  for (const file of files) {
    if (!/^chapters\/[^/]+\.snbt$/i.test(file.rel) || !file.data) continue;
    file.data.__file = file;
    chapters.push(file.data);
  }
  chapters.sort((a, b) => SNBT.asNumber(a.order_index, 0) - SNBT.asNumber(b.order_index, 0)
    || String(a.filename || a.id).localeCompare(String(b.filename || b.id)));
  const project = {
    questsDir,
    title: dataFile ? dataFile.data : null,
    groups: (groupsFile ? groupsFile.data.chapter_groups : []) || [],
    chapters,
    files,
    warnings
  };
  project.ids = new Set();
  for (const file of files) if (file.data) collectIds(file.data, project.ids);
  return project;
}

function findChapter(project, query) {
  if (query === undefined || query === true) {
    if (project.chapters.length === 1) return project.chapters[0];
    throw new Error("请用 --chapter 指定章节（可写 id、文件名或标题）");
  }
  const needle = String(query).toLowerCase();
  const candidates = [
    (c) => String(c.id).toLowerCase() === needle,
    (c) => String(c.filename || "").toLowerCase() === needle,
    (c) => plain(c.title).toLowerCase() === needle,
    (c) => plain(c.title).toLowerCase().includes(needle) || String(c.id).toLowerCase().includes(needle)
  ];
  const matches = candidates.map((test) => project.chapters.filter(test)).find((found) => found.length);
  if (!matches) throw new Error(`找不到章节「${query}」`);
  if (matches.length > 1) throw new Error(`「${query}」匹配到多个章节：${matches.map((c) => `${c.id}（${plain(c.title)}）`).join("、")}`);
  return matches[0];
}

function findQuest(project, questId) {
  for (const chapter of project.chapters) {
    const quest = (chapter.quests || []).find((item) => String(item.id) === String(questId));
    if (quest) return { chapter, quest };
  }
  throw new Error(`找不到任务「${questId}」`);
}

function findGroup(project, query) {
  const needle = String(query).toLowerCase();
  const group = project.groups.find((item) => String(item.id).toLowerCase() === needle)
    || project.groups.find((item) => plain(item.title).toLowerCase() === needle)
    || project.groups.find((item) => plain(item.title).toLowerCase().includes(needle));
  if (!group) {
    throw new Error(`找不到分组「${query}」，可用分组：${project.groups.map((item) => `${item.id}（${plain(item.title)}）`).join("、")}`);
  }
  return group;
}

function newId(project) {
  let id;
  do {
    id = crypto.randomBytes(8).toString("hex").toUpperCase();
  } while (project.ids.has(id));
  return id;
}

/* ================= 保存 ================= */

// 用于比较两棵 SNBT 树：去掉编辑器内部字段和解析时保留的原始数字文本
function canonical(value) {
  return JSON.stringify(value, (key, item) => (key === "raw" || key === "__file" || key === "__path" || key === "__name" ? undefined : item));
}

function saveChapter(project, chapter, backupRoot) {
  const file = chapter.__file;
  const body = SNBT.stringify(chapter);
  if (canonical(SNBT.parse(body)) !== canonical(chapter)) throw new Error(`${file.rel} 写入前校验失败：序列化结果与数据不一致`);
  const text = (/\n\s*$/.test(file.text) ? `${body}\n` : body).replace(/\n/g, file.crlf ? "\r\n" : "\n");

  if (fs.existsSync(file.abs)) {
    const backup = path.join(backupRoot, file.rel);
    fs.mkdirSync(path.dirname(backup), { recursive: true });
    fs.copyFileSync(file.abs, backup);
  }
  fs.mkdirSync(path.dirname(file.abs), { recursive: true });
  fs.writeFileSync(file.abs, text, "utf8");

  const reread = SNBT.parse(fs.readFileSync(file.abs, "utf8"));
  if (canonical(reread) !== canonical(chapter)) throw new Error(`${file.rel} 写入后回读校验失败`);
  file.text = body;
  file.data = chapter;
  console.log(`已写入 ${file.abs}`);
}

/* ================= 查看 ================= */

function questTitle(quest) {
  return plain(quest.title) || plain(quest.subtitle) || plain((quest.tasks || [])[0]?.title) || "";
}

function bounds(chapter) {
  const nodes = [...(chapter.quests || []), ...(chapter.quest_links || [])];
  if (!nodes.length) return "无";
  const xs = nodes.map((node) => SNBT.asNumber(node.x, 0));
  const ys = nodes.map((node) => SNBT.asNumber(node.y, 0));
  return `x ${Math.min(...xs)} ~ ${Math.max(...xs)}，y ${Math.min(...ys)} ~ ${Math.max(...ys)}`;
}

function commandList(project) {
  const lines = [`任务书：${project.title ? plain(project.title.title) || "(无标题)" : "(无 data.snbt)"}`];
  const groupTitle = new Map(project.groups.map((group) => [String(group.id), plain(group.title)]));
  lines.push("", `章节 ${project.chapters.length} 个（按 order_index 排序）：`);
  for (const chapter of project.chapters) {
    const quests = (chapter.quests || []).length;
    lines.push(`  ${String(chapter.id).padEnd(16)} 任务 ${String(quests).padStart(3)}  分组「${groupTitle.get(String(chapter.group)) || "未分组"}」  标题「${plain(chapter.title)}」  文件 ${chapter.__file.rel}  坐标 ${bounds(chapter)}`);
  }
  for (const warning of project.warnings) lines.push(`  警告：解析失败 ${warning}`);
  console.log(lines.join("\n"));
}

function grid(chapter) {
  const nodes = [...(chapter.quests || []), ...(chapter.quest_links || [])];
  if (!nodes.length) return "";
  const step = 0.5;
  const info = nodes.map((node) => ({
    x: SNBT.asNumber(node.x, 0),
    y: SNBT.asNumber(node.y, 0),
    r: Math.max(0.4, SNBT.asNumber(node.size, 1)) / 2
  }));
  const minX = Math.floor(Math.min(...info.map((n) => n.x - n.r)) / 2) * 2;
  const maxX = Math.ceil(Math.max(...info.map((n) => n.x + n.r)) / 2) * 2;
  const minY = Math.floor(Math.min(...info.map((n) => n.y - n.r)) / step) * step;
  const maxY = Math.ceil(Math.max(...info.map((n) => n.y + n.r)) / step) * step;
  const cols = Math.round((maxX - minX) / step) + 1;
  const rows = Math.round((maxY - minY) / step) + 1;
  if (cols > 121 || rows > 61) return "  （章节范围太大，省略网格，请看下方各任务坐标）";
  const label = (index) => (index < 10 ? String(index) : index < 36 ? String.fromCharCode(55 + index) : index < 62 ? String.fromCharCode(61 + index) : "#");
  const cells = Array.from({ length: rows }, () => Array(cols).fill("."));
  info.forEach((n, index) => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = minX + c * step;
        const y = minY + r * step;
        if (Math.abs(x - n.x) < n.r + 1e-9 && Math.abs(y - n.y) < n.r + 1e-9) cells[r][c] = label(index);
      }
    }
  });
  // 列标尺：标出整数 x 坐标（每 2 格写一个数字），┬ 对应整数坐标
  const ruler = Array(cols).fill(" ");
  for (let x = minX; x <= maxX; x += 2) String(x).split("").forEach((ch, i) => { ruler[(x - minX) * 2 + i] = ch; });
  const head = Array.from({ length: cols }, (_, c) => ((minX + c * step) % 1 === 0 ? "┬" : "─")).join("");
  const lines = [`      ${ruler.join("")}`, `      ${head}`];
  cells.forEach((row, r) => lines.push(`${String(minY + r * step).padStart(5)}  ${row.join("")}`));
  lines.push("  （每格 0.5 单位；┬ 为整数 x 坐标；字符对应下方任务编号，. 为空位）");
  return lines.join("\n");
}

function questLines(project, chapter, quest, index, nodes) {
  const id = String(quest.id);
  const lines = [];
  const mark = index < 10 ? String(index) : index < 36 ? String.fromCharCode(55 + index) : index < 62 ? String.fromCharCode(61 + index) : "#";
  const meta = [`x ${fmt(quest.x)}`, `y ${fmt(quest.y)}`];
  if (quest.size !== undefined) meta.push(`size ${fmt(quest.size)}`);
  if (quest.shape) meta.push(`形状 ${quest.shape}`);
  if (quest.icon) meta.push(`图标 ${quest.icon}`);
  lines.push(`  [${mark}] ${id}  (${meta.join("，")})`);
  if (quest.title) lines.push(`      标题：${fmt(quest.title)}`);
  if (quest.subtitle) lines.push(`      副标题：${fmt(quest.subtitle)}`);
  for (const line of quest.description || []) lines.push(`      描述：${fmt(line)}`);
  for (const task of quest.tasks || []) {
    lines.push(`      任务：${task.type || "?"}{ ${Object.entries(task).filter(([k]) => k !== "id" && k !== "type" && !k.startsWith("__")).map(([k, v]) => `${k}: ${fmt(v)}`).join(", ")} }`);
  }
  for (const reward of quest.rewards || []) {
    lines.push(`      奖励：${reward.type || "?"}{ ${Object.entries(reward).filter(([k]) => k !== "id" && k !== "type" && !k.startsWith("__")).map(([k, v]) => `${k}: ${fmt(v)}`).join(", ")} }`);
  }
  const deps = (quest.dependencies || []).map((dep) => (typeof dep === "object" && dep ? dep.id : dep));
  const byMe = nodes.filter((other) => (other.dependencies || []).some((dep) => String(typeof dep === "object" && dep ? dep.id : dep) === id));
  if (deps.length) lines.push(`      依赖 → ${deps.map((dep) => `${dep}「${project.questNames.get(String(dep)) || "?"}」`).join("，")}`);
  if (byMe.length) lines.push(`      被依赖 ← ${byMe.map((other) => `${other.id}「${questTitle(other)}」`).join("，")}`);
  return lines;
}

function commandShow(project, chapter) {
  project.questNames = new Map(project.chapters.map((other) => [String(other.id), `章节「${plain(other.title)}」`]));
  for (const other of project.chapters) {
    for (const quest of other.quests || []) project.questNames.set(String(quest.id), questTitle(quest));
  }
  const groupTitle = project.groups.find((group) => String(group.id) === String(chapter.group));
  const lines = [
    `章节 ${chapter.id}「${plain(chapter.title)}」  文件 ${chapter.__file.rel}`,
    `分组：${groupTitle ? `${groupTitle.id}「${plain(groupTitle.title)}」` : "未分组"}  order_index ${fmt(chapter.order_index)}  图标 ${chapter.icon || "无"}`,
    `副标题：${chapter.subtitle ? fmt(chapter.subtitle) : "无"}   默认形状：${chapter.default_quest_shape || "无"}`,
    `坐标范围：${bounds(chapter)}   任务 ${(chapter.quests || []).length} 个   跳转链接 ${(chapter.quest_links || []).length} 个   装饰图 ${(chapter.images || []).length} 张`,
    "",
    grid(chapter),
    ""
  ];
  const nodes = [...(chapter.quests || []), ...(chapter.quest_links || [])];
  nodes.forEach((quest, index) => lines.push(...questLines(project, chapter, quest, index, nodes)));
  console.log(lines.join("\n"));
}

/* ================= 写入 ================= */

function backupFolder() {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
  const name = path.join("ftb-quests-backups", stamp);
  for (const base of [process.env.LOCALAPPDATA, os.tmpdir()].filter(Boolean)) {
    try {
      const root = path.join(base, name);
      fs.mkdirSync(root, { recursive: true });
      return root;
    } catch (error) { /* 该目录不可写时换下一个位置 */ }
  }
  return os.tmpdir();
}

function requireValue(args, key, message) {
  if (args[key] === undefined || args[key] === true) throw new Error(message);
  return args[key];
}

function commandAddChapter(project, args, backupRoot) {
  let filename = args.filename ? String(args.filename) : newId(project);
  if (!/^[A-Za-z0-9_-]+$/.test(filename)) throw new Error(`文件名只能用字母、数字、- 和 _：${filename}`);
  const id = args.id ? String(args.id) : filename;
  if (project.ids.has(id)) throw new Error(`id ${id} 已被使用`);
  const abs = path.join(project.questsDir, "chapters", `${filename}.snbt`);
  if (fs.existsSync(abs)) throw new Error(`文件已存在：${abs}`);

  const chapter = {
    default_hide_dependency_lines: false,
    default_quest_shape: "",
    filename
  };
  const group = args.group ? findGroup(project, args.group) : null;
  if (group) chapter.group = String(group.id);
  if (args.icon) chapter.icon = String(args.icon);
  chapter.id = id;
  chapter.order_index = SNBT.number(args.orderIndex !== undefined ? Number(args.orderIndex) : maxOrder(project) + 1, "");
  chapter.quest_links = [];
  chapter.quests = [];
  chapter.title = requireValue(args, "title", "请用 --title 指定章节标题");
  const rel = `chapters/${filename}.snbt`;
  chapter.__file = { abs, rel, text: "\n", data: chapter, crlf: false };
  saveChapter(project, chapter, backupRoot);
  project.ids.add(id);
  return { chapter, backupRoot, message: `已新建章节 ${id}「${plain(chapter.title)}」，文件 ${rel}` };
}

function maxOrder(project) {
  return project.chapters.reduce((max, chapter) => Math.max(max, SNBT.asNumber(chapter.order_index, 0)), -1);
}

function positionOf(node) {
  return { x: SNBT.asNumber(node.x, 0), y: SNBT.asNumber(node.y, 0), r: Math.max(0.4, SNBT.asNumber(node.size, 1)) / 2 };
}

function findFreeSpot(chapter, size) {
  const nodes = [...(chapter.quests || []), ...(chapter.quest_links || [])].map(positionOf);
  const radius = size / 2;
  const rows = [];
  for (let i = 0; i <= 60; i++) rows.push(i === 0 ? 0 : (i % 2 ? -Math.ceil(i / 2) : Math.ceil(i / 2)));
  for (const y of rows) {
    for (let x = 0; x <= 60; x++) {
      if (nodes.every((node) => Math.abs(node.x - x) >= node.r + radius + 0.5 - 1e-9 || Math.abs(node.y - y) >= node.r + radius + 0.5 - 1e-9)) {
        return { x, y };
      }
    }
  }
  throw new Error("找不到空位，请用 --x / --y 指定坐标");
}

function commandAddQuest(project, args, backupRoot) {
  const chapter = findChapter(project, args.chapter);
  const size = args.size !== undefined ? Number(args.size) : 1;
  if (!(size > 0)) throw new Error(`--size 无效：${args.size}`);
  let position;
  if (args.x !== undefined || args.y !== undefined) {
    const x = Number(requireValue(args, "x", "请同时提供 --x 和 --y"));
    const y = Number(requireValue(args, "y", "请同时提供 --x 和 --y"));
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error(`坐标无效：x=${args.x} y=${args.y}`);
    position = { x, y };
  } else {
    position = findFreeSpot(chapter, size);
  }

  const quest = {};
  const deps = list(args.dep).map(String);
  for (const dep of deps) findQuest(project, dep);
  if (deps.length) quest.dependencies = deps;
  const descriptions = list(args.desc).map(String);
  if (descriptions.length) quest.description = descriptions;
  if (args.icon) quest.icon = String(args.icon);
  quest.id = newId(project);
  const rewards = list(args.reward).map((spec) => sortKeys({ ...parseSpec(spec, "--reward"), id: newId(project) }));
  if (rewards.length) quest.rewards = rewards;
  if (args.shape) quest.shape = String(args.shape);
  if (args.size !== undefined) quest.size = SNBT.number(size, "d");
  if (args.subtitle) quest.subtitle = String(args.subtitle);
  const tasks = list(args.task).map((spec) => sortKeys({ ...parseSpec(spec, "--task"), id: newId(project) }));
  quest.tasks = tasks.length ? tasks : [{ id: newId(project), type: "checkmark" }];
  if (args.title) quest.title = String(args.title);
  quest.x = SNBT.number(position.x, "d");
  quest.y = SNBT.number(position.y, "d");

  const sorted = sortKeys(quest);
  chapter.quests ||= [];
  chapter.quests.push(sorted);
  saveChapter(project, chapter, backupRoot);
  for (const item of [sorted, ...tasks, ...rewards]) project.ids.add(item.id);
  return { chapter, backupRoot, message: `已在章节 ${chapter.id}「${plain(chapter.title)}」新增任务 ${sorted.id}，坐标 (${position.x}, ${position.y})` };
}

function commandAddChild(project, args, kind, backupRoot) {
  const { chapter, quest } = findQuest(project, requireValue(args, "quest", `请用 --quest 指定任务 id`));
  const fields = {};
  for (const part of [...args._, ...list(args.set)]) {
    const eq = part.indexOf("=");
    if (eq < 0) throw new Error(`字段格式错误：「${part}」，应为 key=value`);
    fields[part.slice(0, eq).trim()] = coerce(part.slice(0, eq).trim(), part.slice(eq + 1));
  }
  if (!fields.type) throw new Error(`请提供 type=…（例：type=item item=minecraft:iron_ingot）`);
  const child = sortKeys({ ...fields, id: newId(project) });
  quest[kind] ||= [];
  quest[kind].push(child);
  saveChapter(project, chapter, backupRoot);
  project.ids.add(child.id);
  return { chapter, backupRoot, message: `已给任务 ${quest.id}「${questTitle(quest)}」新增${kind === "tasks" ? "任务" : "奖励"} ${fmt(child)}` };
}

function commandDep(project, args, backupRoot) {
  const from = requireValue(args, "from", "请用 --from 指定依赖方任务 id");
  const to = requireValue(args, "to", "请用 --to 指定被依赖任务 id");
  const { chapter, quest } = findQuest(project, from);
  findQuest(project, to);
  const remove = Boolean(args.remove);
  const deps = quest.dependencies || [];
  const idOf = (dep) => String(typeof dep === "object" && dep ? dep.id : dep);
  const objectStyle = deps.some((dep) => typeof dep === "object" && dep);
  if (remove) {
    quest.dependencies = deps.filter((dep) => idOf(dep) !== String(to));
    if (quest.dependencies.length === deps.length) throw new Error(`任务 ${from} 本来就不依赖 ${to}`);
    if (!quest.dependencies.length) delete quest.dependencies;
  } else {
    if (deps.some((dep) => idOf(dep) === String(to))) throw new Error(`任务 ${from} 已经依赖 ${to}`);
    quest.dependencies = [...deps, objectStyle ? { id: String(to), type: "dependency" } : String(to)];
  }
  saveChapter(project, chapter, backupRoot);
  return { chapter, backupRoot, message: remove ? `已移除依赖：${from} 不再依赖 ${to}` : `已添加依赖：${from} 依赖 ${to}` };
}

function commandMove(project, args, backupRoot) {
  const { chapter, quest } = findQuest(project, requireValue(args, "quest", "请用 --quest 指定任务 id"));
  const x = Number(requireValue(args, "x", "请用 --x 指定新坐标"));
  const y = Number(requireValue(args, "y", "请用 --y 指定新坐标"));
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error(`坐标无效：x=${args.x} y=${args.y}`);
  quest.x = SNBT.number(x, "d");
  quest.y = SNBT.number(y, "d");
  saveChapter(project, chapter, backupRoot);
  return { chapter, backupRoot, message: `已移动任务 ${quest.id}「${questTitle(quest)}」到 (${x}, ${y})` };
}

/* ================= 入口 ================= */

async function main() {
  const argv = process.argv.slice(2);
  const [name, ...rest] = argv;
  const args = parseArgs(rest);
  if (!name || name === "help" || args.help) {
    console.log(HELP);
    return;
  }

  if (name === "preview") {
    const { packDir, questsDir } = resolvePack(args.pack);
    const project = loadProject(questsDir);
    const chapter = args._.length || args.chapter ? findChapter(project, args._[0] ?? args.chapter) : project.chapters[0];
    if (!chapter) throw new Error("任务书里没有章节");
    const out = path.resolve(args.out || path.join(os.tmpdir(), "ftb-quests-preview", `${chapter.id}${args.full ? "_full" : ""}.png`));
    const result = await preview({
      projectDir: EDITOR_DIR,
      packDir,
      chapterId: String(chapter.id),
      out,
      full: Boolean(args.full),
      width: args.width ? Number(args.width) : undefined,
      height: args.height ? Number(args.height) : undefined,
      browser: args.browser
    });
    console.log(`截图已保存：${result.out}\n页面状态：${result.status}`);
    for (const error of result.errors) console.log(`页面脚本错误：${error}`);
    return;
  }

  const { packDir, questsDir } = resolvePack(args.pack);
  if (args.pack) rememberPack(packDir);
  const project = loadProject(questsDir);
  const backupRoot = backupFolder();
  for (const warning of project.warnings) console.log(`警告：解析失败 ${warning}`);

  let outcome;
  switch (name) {
    case "list":
      commandList(project);
      return;
    case "show":
      commandShow(project, findChapter(project, args._[0] ?? args.chapter));
      return;
    case "add-chapter":
      outcome = commandAddChapter(project, args, backupFolder());
      break;
    case "add-quest":
      outcome = commandAddQuest(project, args, backupFolder());
      break;
    case "add-task":
      outcome = commandAddChild(project, args, "tasks", backupRoot);
      break;
    case "add-reward":
      outcome = commandAddChild(project, args, "rewards", backupRoot);
      break;
    case "dep":
      outcome = commandDep(project, args, backupRoot);
      break;
    case "move":
      outcome = commandMove(project, args, backupRoot);
      break;
    default:
      throw new Error(`未知命令「${name}」，执行 help 查看用法`);
  }

  console.log(outcome.message);
  console.log(`原文件备份在 ${outcome.backupRoot}`);

  if (args.preview) {
    const out = path.resolve(args.out || path.join(os.tmpdir(), "ftb-quests-preview", `${outcome.chapter.id}.png`));
    const result = await preview({
      projectDir: EDITOR_DIR,
      packDir,
      chapterId: String(outcome.chapter.id),
      out,
      browser: args.browser
    });
    console.log(`截图已保存：${result.out}（用图片查看器或 Read 工具打开检查排版）`);
    for (const error of result.errors) console.log(`页面脚本错误：${error}`);
  }
}

main().catch((error) => {
  console.error(`错误：${error.message}`);
  process.exit(1);
});
