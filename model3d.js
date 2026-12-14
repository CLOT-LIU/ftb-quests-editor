/* 物品 / 方块的 3D 图标渲染。
   按 Minecraft 的模型格式（elements + parent 链 + display 视角变换）画等轴测视图，
   让方块和自定义几何模型的图标与游戏内一致，而不是把贴图平面铺在图标框里。
   只有能确定是几何模型时才返回图片；平面物品（item/generated）返回 null，交给调用方用平面贴图。 */
(function (root) {
  "use strict";

  const RENDER_SIZE = 128;          // 内部渲染分辨率，显示时再缩放
  const cache = new Map();          // 物品 id -> Promise<string|null>

  // block/block 给方块物品用的 GUI 视角
  const BLOCK_GUI = { rotation: [30, 225, 0], translation: [0, 0, 0], scale: [0.625, 0.625, 0.625] };

  // 内置方块父模型：面 -> 纹理变量名（这些模型没有 json 文件，几何体由代码提供）
  const CUBE_PARENTS = {
    "block/cube": { down: "#down", up: "#up", north: "#north", south: "#south", west: "#west", east: "#east" },
    "block/cube_all": { all: "#all" },
    "block/cube_bottom_top": { down: "#bottom", up: "#top", all: "#side" },
    "block/cube_top": { up: "#top", all: "#side" },
    "block/cube_column": { down: "#end", up: "#end", all: "#side" },
    "block/cube_column_horizontal": { down: "#end", up: "#end", all: "#side" },
    "block/cube_directional": { down: "#bottom", up: "#top", north: "#front", all: "#side" },
    "block/orientable": { down: "#bottom", up: "#top", north: "#front", all: "#side" },
    "block/orientable_with_bottom": { down: "#bottom", up: "#top", north: "#front", all: "#side" },
    "block/orientable_vertical": { down: "#top", up: "#bottom", north: "#front", all: "#side" },
    "block/button": { all: "#texture" },
    "block/button_pressed": { all: "#texture" },
    "block/thin_block": { all: "#texture" },
  };

  // 每个面的 UV 基准：纹理左上角落在模型盒的哪个角（0/1 表示 min/max），
  // 以及 u（纹理向右）和 v（纹理向下）在模型空间的方向。取自 Minecraft 的默认面 UV。
  const FACE_UV_BASIS = {
    up: { corner: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1] },
    down: { corner: [0, 0, 1], u: [1, 0, 0], v: [0, 0, -1] },
    north: { corner: [1, 1, 0], u: [-1, 0, 0], v: [0, -1, 0] },
    south: { corner: [0, 1, 1], u: [1, 0, 0], v: [0, -1, 0] },
    west: { corner: [0, 1, 0], u: [0, 0, 1], v: [0, -1, 0] },
    east: { corner: [1, 1, 1], u: [0, 0, -1], v: [0, -1, 0] },
  };

  // 游戏里各面的明暗，让立体感接近原版
  const FACE_SHADE = { up: 1, down: 0.5, north: 0.8, south: 0.8, east: 0.6, west: 0.6 };

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const scaleV = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];

  function rotateAxis(v, axis, deg) {
    if (!deg) return v;
    const rad = (deg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    if (axis === "x") return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
    if (axis === "y") return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
    return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  }

  // 元素自带的旋转是绕 origin、沿单轴
  function rotateElement(v, rotation) {
    if (!rotation || !rotation.angle) return v;
    const origin = Array.isArray(rotation.origin) ? rotation.origin : [8, 8, 8];
    return add(rotateAxis(sub(v, origin), rotation.axis || "y", rotation.angle), origin);
  }

  function resolveTextureRef(ref, textures, depth = 0) {
    if (typeof ref !== "string" || !ref || depth > 8) return null;
    if (ref.startsWith("#")) {
      const next = textures[ref.slice(1)];
      return next ? resolveTextureRef(next, textures, depth + 1) : null;
    }
    const colon = ref.indexOf(":");
    return {
      ns: colon >= 0 ? ref.slice(0, colon) : "minecraft",
      path: colon >= 0 ? ref.slice(colon + 1) : ref,
    };
  }

  function makeCube(refs) {
    const faces = {};
    for (const dir of Object.keys(FACE_UV_BASIS)) {
      const ref = refs[dir] || refs.all;
      if (ref) faces[dir] = { texture: ref };
    }
    return { from: [0, 0, 0], to: [16, 16, 16], faces };
  }

  // 把模型解释成可渲染的立方体集合；平面 / 实体模型返回 null
  function interpretModel(data) {
    if (!data || !data.found) return null;
    const builtin = String(data.builtin || "");
    const builtinPath = builtin.includes(":") ? builtin.slice(builtin.indexOf(":") + 1) : builtin;

    let elements = Array.isArray(data.elements) && data.elements.length ? data.elements : null;
    if (!elements) {
      const cube = CUBE_PARENTS[builtinPath];
      if (!cube) return null;          // item/generated、builtin/entity、block/cross 等都不是几何体
      elements = [makeCube(cube)];
    }

    const gui = { ...BLOCK_GUI, ...(data.display?.gui || {}) };
    return {
      elements,
      textures: data.textures || {},
      textureSize: Array.isArray(data.textureSize) ? data.textureSize : [16, 16],
      rotation: Array.isArray(gui.rotation) ? gui.rotation : BLOCK_GUI.rotation,
      guiScale: Array.isArray(gui.scale) ? gui.scale : BLOCK_GUI.scale,
    };
  }

  // 生成面的四个顶点（模型坐标）与归一化的 UV 范围
  function buildQuad(element, dir, face, textureSize) {
    const basis = FACE_UV_BASIS[dir];
    const from = Array.isArray(element.from) ? element.from : [0, 0, 0];
    const to = Array.isArray(element.to) ? element.to : [16, 16, 16];
    const size = sub(to, from);

    const corner = [
      from[0] + basis.corner[0] * size[0],
      from[1] + basis.corner[1] * size[1],
      from[2] + basis.corner[2] * size[2],
    ];
    const du = [
      basis.u[0] * size[0],
      basis.u[1] * size[1],
      basis.u[2] * size[2],
    ];
    const dv = [
      basis.v[0] * size[0],
      basis.v[1] * size[1],
      basis.v[2] * size[2],
    ];

    const ts = textureSize;
    // uv [x1, y1, x2, y2] 直接对应面的两个对角顶点：corner↔(x1,y1)、对角↔(x2,y2)。
    // Minecraft 允许 x1>x2 或 y1>y2（表示该方向翻转），不能用 min/max 规整，否则会丢失翻转。
    let u1 = 0;
    let v1 = 0;
    let u2 = ts[0];
    let v2 = ts[1];
    if (Array.isArray(face.uv) && face.uv.length === 4) {
      u1 = face.uv[0];
      v1 = face.uv[1];
      u2 = face.uv[2];
      v2 = face.uv[3];
    }

    return {
      corner,
      du,
      dv,
      uv: [u1 / ts[0], v1 / ts[1], u2 / ts[0], v2 / ts[1]],
      rotation: element.rotation,
    };
  }

  // 模型坐标 -> 屏幕坐标（正交投影，屏幕 y 向下）
  function projectPoint(point, model) {
    let v = rotateElement(point, model.__rotation);
    v = [(v[0] - 8) / 16, (v[1] - 8) / 16, (v[2] - 8) / 16];
    // display 的旋转顺序：先 Z，再 Y，再 X
    v = rotateAxis(v, "z", model.rotation[2] || 0);
    v = rotateAxis(v, "y", model.rotation[1] || 0);
    v = rotateAxis(v, "x", model.rotation[0] || 0);
    v = [v[0] * model.guiScale[0], v[1] * model.guiScale[1], v[2] * model.guiScale[2]];
    return { x: v[0], y: -v[1], z: v[2] };
  }

  function loadImage(res, texKey) {
    return res.blobUrl(texKey).then((url) => {
      if (!url) return null;
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = url;
      });
    }).catch(() => null);
  }

  async function draw(itemId) {
    const res = root.MCResources;
    if (!res || !res.modelData) return null;
    if (typeof document === "undefined") return null;

    const colon = itemId.indexOf(":");
    const ns = (colon >= 0 ? itemId.slice(0, colon) : "minecraft").toLowerCase();
    const name = colon >= 0 ? itemId.slice(colon + 1) : itemId;

    let model = null;
    for (const dir of ["item", "block"]) {
      const data = await res.modelData(ns, `${dir}/${name}`);
      model = interpretModel(data);
      if (model) break;
    }
    if (!model) return null;

    // 收集所有可见面所需的贴图
    const faces = [];
    for (const element of model.elements) {
      const faceList = element && typeof element.faces === "object" && element.faces ? element.faces : {};
      for (const [dir, face] of Object.entries(faceList)) {
        if (!FACE_UV_BASIS[dir] || !face) continue;
        const ref = resolveTextureRef(face.texture || "#particle", model.textures);
        if (!ref) continue;
        faces.push({ element, dir, face, ref });
      }
    }
    if (!faces.length) return null;

    const keys = [...new Set(faces.map((f) => res.resolveKey(res.key(f.ref.ns, f.ref.path))))];
    const loaded = new Map();
    await Promise.all(keys.map(async (k) => {
      loaded.set(k, await loadImage(res, k));
    }));

    const canvas = document.createElement("canvas");
    canvas.width = RENDER_SIZE;
    canvas.height = RENDER_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;

    // 计算投影后的包围盒，用于居中与缩放
    const prepared = [];
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const item of faces) {
      const quad = buildQuad(item.element, item.dir, item.face, model.textureSize);
      const img = loaded.get(res.resolveKey(res.key(item.ref.ns, item.ref.path)));
      if (!img) continue;

      const p0 = projectPoint(quad.corner, { ...model, __rotation: quad.rotation });
      const p1 = projectPoint(add(quad.corner, quad.du), { ...model, __rotation: quad.rotation });
      const p3 = projectPoint(add(quad.corner, quad.dv), { ...model, __rotation: quad.rotation });
      const p2 = projectPoint(add(add(quad.corner, quad.du), quad.dv), { ...model, __rotation: quad.rotation });

      // 法线朝外时才是正面（du × dv 取反）
      const normal = cross(quad.du, quad.dv);
      const n0 = rotateAxis(normal, "y", model.rotation[1] || 0);
      const n1 = rotateAxis(n0, "x", model.rotation[0] || 0);
      if (n1[2] >= 0) continue;         // 背面剔除

      for (const p of [p0, p1, p2, p3]) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      prepared.push({ quad, dir: item.dir, img, p0, p1, p2, p3, depth: (p0.z + p1.z + p2.z + p3.z) / 4 });
    }
    if (!prepared.length) return null;

    const boxW = Math.max(1e-6, maxX - minX);
    const boxH = Math.max(1e-6, maxY - minY);
    const fit = (RENDER_SIZE * 0.92) / Math.max(boxW, boxH);
    const offX = RENDER_SIZE / 2 - ((minX + maxX) / 2) * fit;
    const offY = RENDER_SIZE / 2 - ((minY + maxY) / 2) * fit;

    // 远的先画
    prepared.sort((a, b) => a.depth - b.depth);

    for (const face of prepared) {
      const P0 = { x: face.p0.x * fit + offX, y: face.p0.y * fit + offY };
      const P1 = { x: face.p1.x * fit + offX, y: face.p1.y * fit + offY };
      const P3 = { x: face.p3.x * fit + offX, y: face.p3.y * fit + offY };
      const P2 = { x: face.p2.x * fit + offX, y: face.p2.y * fit + offY };

      const img = face.img;
      // 四个顶点对应的纹理像素坐标：P0↔(uv0,uv1)、P1↔(uv2,uv1)、P3↔(uv0,uv3)。
      // uv 允许反向（x2<x0 或 y3<y1）表示该方向翻转。
      const T0u = face.quad.uv[0] * img.width;
      const T0v = face.quad.uv[1] * img.height;
      const T1u = face.quad.uv[2] * img.width;
      const T3v = face.quad.uv[3] * img.height;

      const a = { x: P1.x - P0.x, y: P1.y - P0.y };   // 屏幕 u 方向
      const b = { x: P3.x - P0.x, y: P3.y - P0.y };   // 屏幕 v 方向

      // 解仿射矩阵：屏幕 = A·纹理 + t，由 P0↔T0、P1↔T1、P3↔T3 三对点确定。
      // 翻转由矩阵自然承载，drawImage 用整张图（正宽高）避免负 sw/sh 在部分环境失效。
      const du1 = T1u - T0u;
      const dv3 = T3v - T0v;
      const det = du1 * dv3;   // T1v==T0v、T3u==T0u，故 det = du1*dv3
      if (!det) continue;
      const ma = a.x / du1;
      const mb = a.y / du1;
      const mc = b.x / dv3;
      const md = b.y / dv3;
      const me = P0.x - (ma * T0u + mc * T0v);
      const mf = P0.y - (mb * T0u + md * T0v);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(P0.x, P0.y);
      ctx.lineTo(P1.x, P1.y);
      ctx.lineTo(P2.x, P2.y);
      ctx.lineTo(P3.x, P3.y);
      ctx.closePath();
      ctx.clip();
      ctx.transform(ma, mb, mc, md, me, mf);
      ctx.drawImage(img, 0, 0);
      ctx.restore();

      const shade = FACE_SHADE[face.dir] ?? 0.8;
      if (shade < 1) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(P0.x, P0.y);
        ctx.lineTo(P1.x, P1.y);
        ctx.lineTo(P2.x, P2.y);
        ctx.lineTo(P3.x, P3.y);
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = `rgba(0, 0, 0, ${(1 - shade).toFixed(3)})`;
        ctx.fillRect(0, 0, RENDER_SIZE, RENDER_SIZE);
        ctx.restore();
      }
    }

    return canvas.toDataURL("image/png");
  }

  /**
   * 渲染物品的 3D 图标，返回 data URL；平面物品或无法渲染时返回 null
   */
  function render(itemId) {
    const id = String(itemId || "").trim();
    if (!id) return Promise.resolve(null);
    if (cache.has(id)) return cache.get(id);
    const task = draw(id).catch(() => null);
    cache.set(id, task);
    return task;
  }

  function reset() {
    cache.clear();
  }

  root.MCModel3D = { render, reset };
})(typeof window !== "undefined" ? window : globalThis);
