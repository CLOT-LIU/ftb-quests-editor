/* 物品 / 方块的 3D 图标渲染。
   按 Minecraft 的模型格式（elements + parent 链 + display 视角变换）画等轴测视图，
   让方块和自定义几何模型的图标与游戏内一致，而不是把贴图平面铺在图标框里。
   对 GeckoLib 的 builtin/entity 物品（如 ars_nouveau:imbuement_chamber），
   像 Blockbench 一样读取 assets/<ns>/geo/<name>.geo.json 拿真实几何体与 UV 来渲染，
   避免退回 block cube_all 把整张图集糊成立方体。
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

  // 三轴欧拉旋转（Bedrock/GeckoLib  bone / cube 的 rotation:[rx,ry,rz]），绕 pivot。
  // 顺序 X -> Y -> Z（对顶点先 X 再 Y 再 Z），与 Minecraft ModelRenderer 的约定一致。
  function rotateEuler(v, pivot, rot) {
    if (!rot || (!rot[0] && !rot[1] && !rot[2])) return v;
    let d = sub(v, Array.isArray(pivot) ? pivot : [0, 0, 0]);
    d = rotateAxis(d, "x", rot[0] || 0);
    d = rotateAxis(d, "y", rot[1] || 0);
    d = rotateAxis(d, "z", rot[2] || 0);
    return add(d, Array.isArray(pivot) ? pivot : [0, 0, 0]);
  }

  // 把骨骼自身（及所有父骨骼）的旋转依次施加到 point 上（point 在 boneName 的局部空间）。
  function applyBoneChain(point, boneName, bonesByName, depth) {
    if (depth > 16) return point;
    const bone = bonesByName[boneName];
    if (!bone) return point;
    let p = point;
    if (Array.isArray(bone.rotation)) p = rotateEuler(p, bone.pivot, bone.rotation);
    if (bone.parent) p = applyBoneChain(p, bone.parent, bonesByName, depth + 1);
    return p;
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
      let cube = CUBE_PARENTS[builtinPath];
      if (!cube) {
        // 渲染层后缀不改变几何体：cube_all_cutout / cube_all_cutout_mipped / cube_all_translucent 等同 cube_all
        const stripped = builtinPath.replace(/_(cutout_mipped|cutout|translucent|mirrored)$/, "");
        if (stripped !== builtinPath) cube = CUBE_PARENTS[stripped];
      }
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
      tints: data.tints || null,
    };
  }

  // sophisticatedbackpacks 的自定义 loader：几何由代码组合 backpack_base + 前/左/右口袋模型，
  // 布料与包边用 tintindex 染色（默认色见 BackpackWrapper.DEFAULT_CLOTH_COLOR / DEFAULT_BORDER_COLOR），
  // 金属夹纹理由 tier 模型的 clipsTexture 覆盖（如 netherite_clips）。
  const BACKPACK_PARTS = ["block/backpack_base", "block/backpack_front_pouch", "block/backpack_left_pouch", "block/backpack_right_pouch"];
  const BACKPACK_TINTS = { 0: [204, 97, 58], 1: [98, 46, 26] }; // 0xCC613A / 0x622E1A

  async function buildBackpackModel(ns, data, res) {
    const elements = [];
    let textures = {};
    let textureSize = [16, 16];
    for (const part of BACKPACK_PARTS) {
      const d = await res.modelData(ns, part);
      if (!d || !d.found || !Array.isArray(d.elements)) continue;
      elements.push(...d.elements);
      textures = { ...textures, ...(d.textures || {}) };
      if (Array.isArray(d.textureSize)) textureSize = d.textureSize;
    }
    if (!elements.length) return null;
    if (data.clipsTexture) textures.clips = data.clipsTexture;
    return interpretModel({
      found: true,
      builtin: "",
      elements,
      textures,
      textureSize,
      // 与 BackpackBakedModel.createItemTransforms 的 GUI 视角一致
      display: { gui: { rotation: [30, 225, 0], scale: [0.9, 0.9, 0.9] } },
      tints: BACKPACK_TINTS,
    });
  }

  // MC 的物品染色是 RGB 乘法；用 multiply 上色后再用原图 alpha 裁回，避免透明区域被填实
  function tintedImage(img, rgb, cache) {
    const key = `${img.src || img.width + "x" + img.height}|${rgb.join(",")}`;
    if (cache.has(key)) return cache.get(key);
    const cv = document.createElement("canvas");
    cv.width = img.width;
    cv.height = img.height;
    const c = cv.getContext("2d");
    c.drawImage(img, 0, 0);
    c.globalCompositeOperation = "multiply";
    c.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
    c.fillRect(0, 0, cv.width, cv.height);
    c.globalCompositeOperation = "destination-in";
    c.drawImage(img, 0, 0);
    cache.set(key, cv);
    return cv;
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
    const getter = typeof res.displayUrl === "function" ? res.displayUrl : res.blobUrl;
    return getter.call(res, texKey).then((url) => {
      if (!url) return null;
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = url;
      });
    }).catch(() => null);
  }

  // --------------------------------------------------------------- GeckoLib geo
  // 把 geo 单个面的 {uv:[u,v], uv_size:[w,h]} 转成 [u,v,u+w,v+h]（w/h 可为负，表示翻转）。
  function geoFaceUv(f) {
    const u = Array.isArray(f.uv) ? f.uv[0] : 0;
    const v = Array.isArray(f.uv) ? f.uv[1] : 0;
    const w = Array.isArray(f.uv_size) ? f.uv_size[0] : 0;
    const h = Array.isArray(f.uv_size) ? f.uv_size[1] : 0;
    return [u, v, u + w, v + h];
  }

  // 把 geo.json 展平成统一的 quad 列表。返回 { quads, model } 或 null。
  function buildGeoModel(geo, name, ns, res, displayGui) {
    const bones = Array.isArray(geo.bones) ? geo.bones : [];
    if (!bones.length) return null;
    const textureSize = [geo.textureWidth || 16, geo.textureHeight || 16];
    const bonesByName = Object.create(null);
    for (const b of bones) bonesByName[b.name] = b;

    // geo 自身不引用纹理，按约定找 block/<name> / item/<name> / entity/<name>。
    let texRef = null;
    for (const c of [`block/${name}`, `item/${name}`, `entity/${name}`]) {
      const k = res.resolveKey(res.key(ns, c));
      if (typeof res.has === "function" ? res.has(k) : true) { texRef = { ns, path: c }; break; }
    }
    if (!texRef) return null;

    // geo 坐标原点在模型中心（0），Minecraft 元素空间原点在角（0..16），整体 +8 平移对齐。
    const GEO_OFFSET = 8;
    const quads = [];

    for (const bone of bones) {
      const cubes = Array.isArray(bone.cubes) ? bone.cubes : [];
      for (const cube of cubes) {
        const o = Array.isArray(cube.origin) ? cube.origin : [0, 0, 0];
        const s = Array.isArray(cube.size) ? cube.size : [0, 0, 0];
        const inflate = typeof cube.inflate === "number" ? cube.inflate : 0;
        const from = [o[0] - inflate, o[1] - inflate, o[2] - inflate];
        const to = [o[0] + s[0] + inflate, o[1] + s[1] + inflate, o[2] + s[2] + inflate];
        const faces = cube.uv || {};
        const cubePivot = Array.isArray(cube.pivot) ? cube.pivot : (Array.isArray(bone.pivot) ? bone.pivot : [0, 0, 0]);
        const cubeRot = Array.isArray(cube.rotation) ? cube.rotation : null;

        for (const dir of Object.keys(FACE_UV_BASIS)) {
          const f = faces[dir];
          if (!f) continue;
          const q = buildQuad({ from, to }, dir, { uv: geoFaceUv(f) }, textureSize);

          // 先在骨骼局部空间取 4 个角点，烘焙 cube 自身旋转 + 整条骨骼链的旋转，再平移到模型空间。
          const c0 = q.corner;
          const c1 = add(q.corner, q.du);
          const c2 = add(add(q.corner, q.du), q.dv);
          const c3 = add(q.corner, q.dv);
          const tx = (p) => {
            let v = p;
            if (cubeRot) v = rotateEuler(v, cubePivot, cubeRot);
            v = applyBoneChain(v, bone.name, bonesByName, 0);
            return [v[0] + GEO_OFFSET, v[1], v[2] + GEO_OFFSET];
          };
          const t = [tx(c0), tx(c1), tx(c2), tx(c3)];
          quads.push({
            corner: t[0],
            du: sub(t[1], t[0]),
            dv: sub(t[3], t[0]),
            uv: q.uv,
            dir,
            ref: texRef,
            rotation: null,
          });
        }
      }
    }
    if (!quads.length) return null;

    const rotation = displayGui && Array.isArray(displayGui.rotation) ? displayGui.rotation : [0, 0, 0];
    const guiScale = displayGui && Array.isArray(displayGui.scale) ? displayGui.scale : [1, 1, 1];
    return { quads, model: { rotation, guiScale, textureSize } };
  }

  // --------------------------------------------------------- 标准模型 -> quads
  function buildStandardQuads(model) {
    const quads = [];
    for (const element of model.elements) {
      const faceList = element && typeof element.faces === "object" && element.faces ? element.faces : {};
      for (const [dir, face] of Object.entries(faceList)) {
        if (!FACE_UV_BASIS[dir] || !face) continue;
        const ref = resolveTextureRef(face.texture || "#particle", model.textures);
        if (!ref) continue;
        const q = buildQuad(element, dir, face, model.textureSize);
        const tintIndex = typeof face.tintindex === "number" ? face.tintindex : -1;
        quads.push({ corner: q.corner, du: q.du, dv: q.dv, uv: q.uv, dir, ref, rotation: q.rotation, tintIndex });
      }
    }
    return quads;
  }

  // ----------------------------------------------- 统一投影 + 画家算法 + 仿射贴图
  // quads: [{ corner, du, dv, uv:[0..1], dir, ref, rotation }]
  // model: { rotation:[rx,ry,rz], guiScale:[sx,sy,sz] }
  async function renderQuads(quads, model, res) {
    if (!quads.length) return null;

    const keys = [...new Set(quads.map((q) => res.resolveKey(res.key(q.ref.ns, q.ref.path))))];
    const loaded = new Map();
    await Promise.all(keys.map(async (k) => {
      loaded.set(k, await loadImage(res, k));
    }));
    if (!loaded.size) return null;

    const canvas = document.createElement("canvas");
    canvas.width = RENDER_SIZE;
    canvas.height = RENDER_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;

    const prepared = [];
    const tintCache = new Map();
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const q of quads) {
      let img = loaded.get(res.resolveKey(res.key(q.ref.ns, q.ref.path)));
      if (!img) continue;
      if (model.tints && q.tintIndex >= 0 && model.tints[q.tintIndex]) {
        img = tintedImage(img, model.tints[q.tintIndex], tintCache);
      }

      const ctxModel = { ...model, __rotation: q.rotation };
      const p0 = projectPoint(q.corner, ctxModel);
      const p1 = projectPoint(add(q.corner, q.du), ctxModel);
      const p3 = projectPoint(add(q.corner, q.dv), ctxModel);
      const p2 = projectPoint(add(add(q.corner, q.du), q.dv), ctxModel);

      // 法线朝外时才是正面（du × dv 取反）
      const normal = cross(q.du, q.dv);
      const n0 = rotateAxis(normal, "y", model.rotation[1] || 0);
      const n1 = rotateAxis(n0, "x", model.rotation[0] || 0);
      if (n1[2] >= 0) continue;         // 背面剔除

      for (const p of [p0, p1, p2, p3]) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      prepared.push({ quad: q, dir: q.dir, img, p0, p1, p2, p3, depth: (p0.z + p1.z + p2.z + p3.z) / 4 });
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

  async function draw(itemId) {
    const res = root.MCResources;
    if (!res || !res.modelData) return null;
    if (typeof document === "undefined") return null;

    const colon = itemId.indexOf(":");
    const ns = (colon >= 0 ? itemId.slice(0, colon) : "minecraft").toLowerCase();
    const name = colon >= 0 ? itemId.slice(colon + 1) : itemId;

    let model = null;
    let itemGui = null;
    let entityItem = false;
    for (const dir of ["item", "block"]) {
      const data = await res.modelData(ns, `${dir}/${name}`);
      // builtin/entity 的物品模型没有可渲染的 elements，真实几何体在 geo.json 里
      if (dir === "item" && data.found) {
        const builtin = String(data.builtin || "");
        if (builtin.includes("builtin/entity")) {
          entityItem = true;
          itemGui = data.display?.gui || null;
        }
      }
      model = interpretModel(data);
      // 自定义 loader 的背包模型：json 里没有 elements，几何在 backpack_base 等部件模型里
      if (!model && data.found && data.loader === "sophisticatedbackpacks:backpack") {
        model = await buildBackpackModel(ns, data, res);
      }
      if (model) break;
    }

    // GeckoLib 动态模型：优先用 geo.json 渲染；失败（没 geo / 没贴图）再退回普通模型路径
    if (entityItem && typeof res.geoData === "function") {
      const geo = await res.geoData(ns, name);
      if (geo && geo.found) {
        const built = buildGeoModel(geo, name, ns, res, itemGui);
        if (built && built.quads.length) {
          const url = await renderQuads(built.quads, built.model, res);
          if (url) return url;
        }
      }
    }

    if (!model) return null;
    return renderQuads(buildStandardQuads(model), model, res);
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
