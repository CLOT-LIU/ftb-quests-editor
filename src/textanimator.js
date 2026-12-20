/* =========================================================================
 * textanimator.js
 * 复刻 Text Animator 模组（Snownee/TextAnimator）的文本标签动画。
 * 支持标签：typewriter / shake / wave / rainb / wiggle / pulse / bounce /
 *          swing / shadow / fade / pend / turb / glitch / neon / grad
 * 数学严格对齐官方源码（1.21-fabric 分支），时间基准用 performance.now()。
 * 渲染：把 <tag> 解析为逐字符 <span class="ta-char">，rAF 逐帧计算
 *       transform / color / opacity / text-shadow。
 * ========================================================================= */
(function () {
  "use strict";

  /* ---------------- 常量 ---------------- */
  // MC 颜色码 0-f → [r,g,b]（0..1）
  const MC_COLOR_MAP = {
    "0": [0, 0, 0], "1": [0, 0, 0.667], "2": [0, 0.667, 0], "3": [0, 0.667, 0.667],
    "4": [0.667, 0, 0], "5": [0.667, 0, 0.667], "6": [1, 0.667, 0], "7": [0.667, 0.667, 0.667],
    "8": [0.333, 0.333, 0.333], "9": [0.333, 0.333, 1], "a": [0.333, 1, 0.333], "b": [0.333, 1, 1],
    "c": [1, 0.333, 0.333], "d": [1, 0.333, 1], "e": [1, 1, 0.333], "f": [1, 1, 1]
  };
  const MC_COLORS = "0123456789abcdef";
  const MC_FORMATS = "klmno"; // 乱码/粗体/删除线/下划线/斜体
  const FORMAT_CLASS = { k: "mc-k", l: "mc-l", m: "mc-m", n: "mc-n", o: "mc-o" };

  // 已注册效果名（与 TextAnimator.init 一致；scroll 官方未启用）
  const KNOWN_TAGS = new Set([
    "typewriter", "shake", "wave", "rainb", "wiggle", "pulse", "bounce",
    "swing", "shadow", "fade", "pend", "turb", "glitch", "neon", "grad"
  ]);

  // 30 个均匀方向，固定洗牌（官方 Collections.shuffle 无种子，此处用确定性序列，视觉等价）
  const RANDOM_DIR = (function () {
    const dirs = [];
    const step = (Math.PI * 2) / 30;
    for (let i = 0; i < 30; i++) dirs.push([Math.cos(step * i), Math.sin(step * i)]);
    // 固定洗牌（LCG）
    let seed = 0x5EED;
    for (let i = dirs.length - 1; i > 0; i--) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const j = seed % (i + 1);
      [dirs[i], dirs[j]] = [dirs[j], dirs[i]];
    }
    return dirs;
  })();

  let PX_SCALE = 1.2; // 位移缩放：编辑器字号 ~11px，MC 字体空间 9px

  /* ---------------- 工具函数 ---------------- */
  function floorMod(a, n) { return ((a % n) + n) % n; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function parseColor(s) {
    s = String(s).trim();
    if (s.startsWith("#")) s = s.slice(1);
    const val = parseInt(s, 16);
    if (isNaN(val)) return null;
    return [((val >> 16) & 0xff) / 255, ((val >> 8) & 0xff) / 255, (val & 0xff) / 255];
  }

  function rgbToHsv(r, g, b) {
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const d = max - min;
    let h;
    const s = max === 0 ? 0 : d / max;
    if (d === 0) h = 0;
    else if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
    else if (max === g) h = ((b - r) / d + 2);
    else h = ((r - g) / d + 4);
    h /= 6;
    return [h, s, max];
  }
  function hsvToRgb(h, s, v) {
    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);
    switch (i % 6) {
      case 0: return [v, t, p];
      case 1: return [q, v, p];
      case 2: return [p, v, t];
      case 3: return [p, q, v];
      case 4: return [t, p, v];
      default: return [v, p, q];
    }
  }
  function lerpHue(a, b, t) {
    let diff = (b - a + 1) % 1;
    if (diff > 0.5) diff -= 1;
    return (a + diff * t + 1) % 1;
  }
  // Java Mth.hsvToRgb(hue, sat, val) 输入 hue 0..1
  function mthHsvToRgb(h, s, v) {
    const i = Math.floor(h * 6) % 6;
    const f = h * 6 - Math.floor(h * 6);
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);
    switch (i) {
      case 0: return [v, t, p];
      case 1: return [q, v, p];
      case 2: return [p, v, t];
      case 3: return [p, q, v];
      case 4: return [t, p, v];
      default: return [v, p, q];
    }
  }
  const clamp01 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;

  /* ---------------- 参数解析 ---------------- */
  // 解析 "a=4 f=1.8 w=0.2 hue" → {a:4, f:1.8, w:0.2, hue:true}
  function parseParams(str) {
    const params = {};
    if (!str) return params;
    const re = /(\w+)\s*(?:=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g;
    let m;
    while ((m = re.exec(str)) !== null) {
      const key = m[1].toLowerCase();
      let val = m[2];
      if (val === undefined) { params[key] = true; continue; }
      val = val.trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      const num = Number(val);
      params[key] = isNaN(num) ? val : num;
    }
    return params;
  }
  function pNum(params, key, def) {
    const v = params[key];
    if (v === undefined || v === null) return def;
    const n = Number(v);
    return isNaN(n) ? def : n;
  }
  function pBool(params, key, def) {
    const v = params[key];
    if (v === undefined || v === null) return def;
    if (typeof v === "boolean") return v;
    if (typeof v === "number") return v !== 0;
    const s = String(v).toLowerCase();
    return s === "true" || s === "1" || s === "yes";
  }

  /* ---------------- 效果 apply（对齐官方源码） ---------------- */
  // settings: {x,y,r,g,b,a,rot, index, codepoint, isShadow, neon}
  // 返回修改后的 settings；neon 效果的多层发光在渲染层单独处理。
  function applyEffects(effects, settings, ms) {
    settings.neon = null;
    // 官方：从后往前应用（后添加的先执行）
    for (let i = effects.length - 1; i >= 0; i--) {
      applyEffect(effects[i], settings, ms);
    }
    return settings;
  }

  function applyEffect(eff, s, ms) {
    const p = eff.params || {};
    switch (eff.name) {
      case "rainb": {
        if (s.isShadow) return;
        const speed = pNum(p, "f", 1.0), phase = pNum(p, "w", 1.0);
        let hue = ((ms * 0.02 * speed + s.index * phase) % 30) / 30;
        hue = ((hue % 1) + 1) % 1;
        const c = mthHsvToRgb(hue, 0.8, 0.8);
        s.r = c[0]; s.g = c[1]; s.b = c[2]; s._colored = true;
        return;
      }
      case "wave": {
        const amp = pNum(p, "a", 1.0), speed = pNum(p, "f", 1.0), phase = pNum(p, "w", 1.0);
        s.y += Math.sin(ms * 0.01 * speed + s.index * phase) * 2 * amp;
        return;
      }
      case "bounce": {
        const amp = pNum(p, "a", 1.0), speed = pNum(p, "f", 1.0), phase = pNum(p, "w", 1.0);
        let t = (ms * 0.001 * speed - s.index * phase * 0.2) % 1;
        if (t < 0) t += 1;
        let offset = 0;
        if (t < 0.2) {
          offset = Math.sin((t / 0.2) * (Math.PI / 2));
        } else if (t < 0.8) {
          t = (t - 0.2) / 0.6;
          if (t < 1 / 2.75) offset = 7.5625 * t * t;
          else if (t < 2 / 2.75) { t -= 1.5 / 2.75; offset = 7.5625 * t * t + 0.75; }
          else if (t < 2.5 / 2.75) { t -= 2.25 / 2.75; offset = 7.5625 * t * t + 0.9375; }
          else { t -= 2.625 / 2.75; offset = 7.5625 * t * t + 0.984375; }
          offset = 1 - offset;
        }
        s.y -= offset * amp * 4;
        return;
      }
      case "grad": {
        if (s.isShadow) return;
        const from = parseColor(p.from) || parseColor("5BCEFA");
        const to = parseColor(p.to) || parseColor("F5A9B8");
        const useHSV = pBool(p, "hue", false);
        const speed = pNum(p, "f", 0.0);
        const span = pNum(p, "sp", 20.0);
        const cyclic = !pBool(p, "uni", false);
        let tIndex = span > 0 ? (s.index % span) / span : 0;
        let tTime = speed > 0 ? ((ms * 0.001) * speed) % 1.0 : 0;
        let t = (tIndex + tTime) % 1;
        if (cyclic) {
          t = (t * 2) % 2;
          if (t > 1) t = 2 - t;
        }
        let rgb;
        if (useHSV) {
          const hsv1 = rgbToHsv(from[0], from[1], from[2]);
          const hsv2 = rgbToHsv(to[0], to[1], to[2]);
          const h = lerpHue(hsv1[0], hsv2[0], t);
          const ss = lerp(hsv1[1], hsv2[1], t);
          const v = lerp(hsv1[2], hsv2[2], t);
          rgb = hsvToRgb(h, ss, v);
        } else {
          rgb = [lerp(from[0], to[0], t), lerp(from[1], to[1], t), lerp(from[2], to[2], t)];
        }
        s.r = rgb[0]; s.g = rgb[1]; s.b = rgb[2]; s._colored = true;
        return;
      }
      case "shake": {
        const amp = pNum(p, "a", 1.0), speed = pNum(p, "f", 1.0);
        const seed = Math.floor(ms * 0.01 * speed + s.codepoint + s.index);
        const dir = RANDOM_DIR[floorMod(seed, RANDOM_DIR.length)];
        s.x += dir[0] * 0.6 * amp;
        s.y += dir[1] * 0.6 * amp;
        return;
      }
      case "turb": {
        const amp = pNum(p, "a", 1.0) * 1.5, speed = pNum(p, "f", 1.0);
        const t = ms * 0.002 * speed;
        const nx = Math.sin(t * 1.7 + s.index * 0.31 + s.codepoint * 0.07);
        const ny = Math.sin(t * 2.3 + s.index * 0.27 + s.codepoint * 0.11);
        s.x += nx * amp;
        s.y += ny * amp;
        return;
      }
      case "fade": {
        const minA = pNum(p, "a", 0.3), speed = pNum(p, "f", 1.0), phase = pNum(p, "w", 0.0);
        const t = ms * 0.002 * speed + s.index * phase;
        const k = minA + (1 - minA) * (0.5 + 0.5 * Math.sin(t));
        s.a *= k;
        return;
      }
      case "pulse": {
        if (s.isShadow) return;
        const base = pNum(p, "base", 0.75), amp = pNum(p, "a", 1.0), speed = pNum(p, "f", 1.0), phase = pNum(p, "w", 0.0);
        const t = ms * 0.002 * speed + s.index * phase;
        const k = base + amp * 0.25 * (0.5 + 0.5 * Math.sin(t));
        s.r *= k; s.g *= k; s.b *= k; s._colored = true;
        return;
      }
      case "swing": {
        const amp = pNum(p, "a", 1.0), speed = pNum(p, "f", 1.0), phase = pNum(p, "w", 0.0);
        const t = ms * 0.003 * speed + s.index * phase;
        s.rot += Math.sin(t) * amp * 0.5; // 弧度
        return;
      }
      case "pend": {
        // 官方绕顶部中心摆动；HTML 用 transform-origin 顶部中心 + rotate
        const speed = pNum(p, "f", 1.0), maxAngle = pNum(p, "a", 30.0), radius = pNum(p, "r", 0.0);
        const t = ms * 0.003 * speed + s.index * pNum(p, "w", 0.0);
        const ang = Math.sin(t) * maxAngle; // 度
        s._pendDeg = ang;
        if (radius > 0) {
          s.x += Math.cos(t) * radius;
          s.y += Math.sin(t) * radius;
        }
        return;
      }
      case "shadow": {
        // HTML 无独立阴影层，用 text-shadow 模拟（在渲染层处理）
        const dx = pNum(p, "x", 0.0), dy = pNum(p, "y", 0.0);
        let rgb;
        const c = parseColor(p.c);
        if (c) rgb = c;
        else rgb = [pNum(p, "r", 0.0), pNum(p, "g", 0.0), pNum(p, "b", 0.0)];
        const a = pNum(p, "a", 1.0);
        s._shadow = { dx, dy, r: rgb[0], g: rgb[1], b: rgb[2], a };
        return;
      }
      case "neon": {
        // 多层发光在渲染层用 text-shadow 实现
        s.neon = {
          passes: Math.max(4, Math.round(pNum(p, "p", 10))),
          radius: pNum(p, "r", 2),
          alphaMul: pNum(p, "a", 0.12)
        };
        return;
      }
      case "glitch": {
        const frequency = pNum(p, "f", 1.0);
        const jitterChance = pNum(p, "j", 0.015);
        const blinkChance = pNum(p, "b", 0.003);
        const shiftChance = pNum(p, "s", 0.08);
        const time = ms * 0.025 * frequency;
        const pulse = Math.floor(time) % 3;
        const rnd = mulberry32(s.index * 73856093 ^ s.codepoint * 19349663 ^ Math.floor(time * 1000) * 83492791);
        rnd(); // skip one
        if (pulse === 1 && rnd() < jitterChance) {
          s.x += (rnd() - 0.5) * 8;
          s.y += (rnd() - 0.5) * 4;
        }
        if (rnd() < blinkChance) {
          s.a *= rnd() < 0.3 ? 0.0 : 0.3;
        }
        const rnd2 = mulberry32(Math.floor(time * 2) * 1000 * 2654435761);
        if (rnd2() < shiftChance) {
          // 切片偏移：主层左移并降透明，模拟错位切片
          const offset = (0.75 + rnd2() * 0.75) * (rnd2() < 0.5 ? -1 : 1);
          s.x += offset * 0.5;
          s.a *= Math.min(1, 0.5 + rnd2());
          s._glitchShift = offset;
        }
        return;
      }
      case "wiggle": {
        // 每字符固定随机方向上的正弦摆动（对齐官方"fixed random direction"语义）
        const amp = pNum(p, "a", 1.0), speed = pNum(p, "f", 1.0), phase = pNum(p, "w", 1.0);
        const dir = RANDOM_DIR[floorMod(s.codepoint + s.index * 7, RANDOM_DIR.length)];
        const off = Math.sin(ms * 0.01 * speed + s.index * phase) * amp * 2;
        s.x += dir[0] * off;
        s.y += dir[1] * off;
        return;
      }
      case "typewriter":
      default:
        return;
    }
  }

  // 确定性伪随机（复刻"每帧新 Random(seed)"的观感）
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------------- HTML 转义 ---------------- */
  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
  function attrEscape(s) {
    return String(s).replace(/'/g, "&#39;").replace(/"/g, "&quot;");
  }

  /* ---------------- 解析文本 → HTML ---------------- */
  function toHtml(input) {
    const src = String(input ?? "");
    let out = "";
    let buf = "";              // 无效果的累积文本（走老的 mc-* 逻辑）
    let bufCls = [];           // buf 的 class
    let index = 0;             // 全局字符索引（按 code point）
    const stack = [];          // 当前活动效果 [{name,params}]，从外到内
    let colorCode = "f";
    let formats = new Set();

    const flushBuf = () => {
      if (!buf) return;
      const safe = escapeHtml(buf);
      out += bufCls.length ? `<span class="${bufCls.join(" ")}">${safe}</span>` : safe;
      buf = "";
    };
    const bufClasses = () => {
      const c = [`mc-${colorCode}`];
      formats.forEach((f) => c.push(FORMAT_CLASS[f]));
      return c;
    };

    let i = 0;
    while (i < src.length) {
      // 闭标签 </name>
      let m = /^<\/([a-zA-Z]+)\s*>/.exec(src.slice(i));
      if (m) {
        const name = m[1].toLowerCase();
        for (let s = stack.length - 1; s >= 0; s--) {
          if (stack[s].name === name) { stack.length = s; break; }
        }
        i += m[0].length;
        continue;
      }
      // 开标签 <name ...>（仅识别已知效果名，避免误吞普通文本里的 <）
      m = /^<([a-zA-Z]+)([^>]*)>/.exec(src.slice(i));
      if (m && KNOWN_TAGS.has(m[1].toLowerCase())) {
        flushBuf();
        stack.push({ name: m[1].toLowerCase(), params: parseParams(m[2]) });
        i += m[0].length;
        continue;
      }
      // & / § 颜色码
      const ch = src[i];
      if ((ch === "&" || ch === "§") && i + 1 < src.length) {
        const code = src[i + 1].toLowerCase();
        if (MC_COLORS.includes(code) || MC_FORMATS.includes(code) || code === "r") {
          flushBuf();
          if (code === "r") { colorCode = "f"; formats.clear(); }
          else if (MC_COLORS.includes(code)) { colorCode = code; }
          else { formats.add(code); }
          i += 2;
          continue;
        }
      }
      // 普通字符（按 code point 遍历，index 与 MC 一致）
      const cp = src.codePointAt(i);
      const charStr = String.fromCodePoint(cp);
      i += charStr.length;
      const curClasses = bufClasses();

      if (stack.length === 0) {
        // 无效果：累积走老路径
        if (curClasses.join(" ") !== bufCls.join(" ")) { flushBuf(); bufCls = curClasses; }
        buf += charStr;
      } else {
        flushBuf();
        const rgb = MC_COLOR_MAP[colorCode] || [1, 1, 1];
        const safe = escapeHtml(charStr);
        const cls = ["ta-char", ...curClasses].join(" ");
        const taJson = attrEscape(JSON.stringify(stack));
        out += `<span class="${cls}" data-i="${index}" data-cp="${cp}" ` +
          `data-color="${rgb[0]},${rgb[1]},${rgb[2]}" data-ta='${taJson}'>${safe}</span>`;
      }
      index++;
    }
    flushBuf();
    return out;
  }

  /* ---------------- 去标签（用于搜索/列表纯文本） ---------------- */
  function strip(input) {
    return String(input ?? "")
      .replace(/<\/?[a-zA-Z]+[^>]*>/g, "")   // 去 <tag> / </tag>
      .replace(/[&§][0-9a-fk-or]/gi, "");     // 去颜色码
  }

  /* ---------------- 渲染循环 ---------------- */
  let running = false;
  function start() {
    if (running) return;
    running = true;
    requestAnimationFrame(loop);
  }

  function loop() {
    if (!running) return;
    const ms = performance.now();
    const nodes = document.querySelectorAll(".ta-char");
    for (let k = 0; k < nodes.length; k++) {
      renderNode(nodes[k], ms);
    }
    requestAnimationFrame(loop);
  }

  function renderNode(el, ms) {
    let effects = el._taEffects;
    if (!effects) {
      try { effects = JSON.parse(el.dataset.ta || "[]"); } catch (e) { effects = []; }
      el._taEffects = effects;
    }
    if (!effects.length) return;
    const index = parseInt(el.dataset.i, 10) || 0;
    const cp = parseInt(el.dataset.cp, 10) || 0;
    const col = (el.dataset.color || "1,1,1").split(",").map(Number);
    const s = {
      x: 0, y: 0, r: col[0], g: col[1], b: col[2], a: 1, rot: 0,
      index, codepoint: cp, isShadow: false
    };
    applyEffects(effects, s, ms);

    // transform
    const parts = [];
    if (s._pendDeg !== undefined) {
      // 钟摆：顶部中心旋转
      el.style.transformOrigin = "50% 0%";
      parts.push(`rotate(${s._pendDeg.toFixed(2)}deg)`);
      if (s.x || s.y) parts.push(`translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px)`);
    } else {
      if (s.rot) {
        el.style.transformOrigin = "50% 50%";
        parts.push(`rotate(${(s.rot * 180 / Math.PI).toFixed(2)}deg)`);
      }
      if (s.x || s.y) parts.push(`translate(${(s.x * PX_SCALE).toFixed(2)}px, ${(s.y * PX_SCALE).toFixed(2)}px)`);
    }
    el.style.transform = parts.length ? parts.join(" ") : "none";

    // color（仅当效果改了颜色，避免覆盖 mc-* class）
    if (s._colored) {
      el.style.color = `rgb(${Math.round(clamp01(s.r) * 255)},${Math.round(clamp01(s.g) * 255)},${Math.round(clamp01(s.b) * 255)})`;
    } else {
      el.style.color = "";
    }

    // opacity
    el.style.opacity = s.a < 0.999 ? clamp01(s.a).toFixed(3) : "";

    // text-shadow：合并 neon + shadow + glitch 鬼影
    const shadows = [];
    if (s._shadow) {
      const sh = s._shadow;
      shadows.push(`${(sh.dx * PX_SCALE).toFixed(1)}px ${(sh.dy * PX_SCALE).toFixed(1)}px 0 rgba(${Math.round(sh.r * 255)},${Math.round(sh.g * 255)},${Math.round(sh.b * 255)},${clamp01(sh.a).toFixed(2)})`);
    }
    if (s.neon) {
      const n = s.neon;
      const alpha = clamp01(s.a * n.alphaMul);
      if (alpha > 0) {
        const col = `rgba(${Math.round(clamp01(s.r) * 255)},${Math.round(clamp01(s.g) * 255)},${Math.round(clamp01(s.b) * 255)},${alpha.toFixed(3)})`;
        for (let i = 0; i < n.passes; i++) {
          const angle = (Math.PI * 2 * i) / n.passes;
          const dx = Math.cos(angle) * n.radius * PX_SCALE;
          const dy = Math.sin(angle) * n.radius * PX_SCALE;
          shadows.push(`${dx.toFixed(1)}px ${dy.toFixed(1)}px 0 ${col}`);
        }
      }
    }
    if (s._glitchShift) {
      // 鬼影层：偏移 + 偏色
      const col = `rgba(${Math.round(clamp01(s.r) * 255)},${Math.round(clamp01(s.g) * 255)},${Math.round(clamp01(s.b) * 255)},0.6)`;
      shadows.push(`${(s._glitchShift * PX_SCALE).toFixed(1)}px 0 0 ${col}`);
    }
    el.style.textShadow = shadows.length ? shadows.join(",") : "";
  }

  /* ---------------- 对外 API ---------------- */
  window.TextAnimator = {
    toHtml,
    strip,
    start,
    setPxScale(n) { PX_SCALE = Number(n) || PX_SCALE; },
    getPxScale() { return PX_SCALE; },
    applyEffects, applyEffect,
    KNOWN_TAGS
  };

  // 自动启动
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
