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
    // 与原版 block/cube_all 一致：几何是 block/cube 的六面，all 只是给六面提供默认贴图；
    // 模型可以直接覆盖 up/down/north/... 六个面（如 mining_dimension:teleporter）
    "block/cube_all": { down: "#down", up: "#up", north: "#north", south: "#south", west: "#west", east: "#east" },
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

    // 仅写了 all 的方块/方块物品：六个面变量缺省时回退到 #all
    const textures = { ...(data.textures || {}) };
    if (textures.all !== undefined) {
      for (const dir of ["down", "up", "north", "south", "west", "east"]) {
        if (textures[dir] === undefined) textures[dir] = "#all";
      }
    }
    const gui = { ...BLOCK_GUI, ...(data.display?.gui || {}) };
    return {
      elements,
      textures,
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
    // 本物品模型链上的贴图优先（如 copper_backpack 把 clips 覆盖成 copper_clips）
    textures = { ...textures, ...(data.textures || {}) };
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
  // 面明暗：只压暗不透明像素（source-atop），避免把透明贴图也涂成暗色方块
  function shadedImage(img, shade, cache) {
    if (shade >= 1) return img;
    let byShade = cache.get(img);
    if (!byShade) {
      byShade = new Map();
      cache.set(img, byShade);
    }
    const k = shade.toFixed(3);
    if (byShade.has(k)) return byShade.get(k);
    const cv = document.createElement("canvas");
    cv.width = img.width;
    cv.height = img.height;
    const c = cv.getContext("2d");
    c.drawImage(img, 0, 0);
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = `rgba(0, 0, 0, ${(1 - shade).toFixed(3)})`;
    c.fillRect(0, 0, cv.width, cv.height);
    byShade.set(k, cv);
    cache.set(img, byShade);
    return cv;
  }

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

    const faceRotation = ((Number(face.rotation) || 0) % 360 + 360) % 360;
    return {
      corner,
      du,
      dv,
      uv: [u1 / ts[0], v1 / ts[1], u2 / ts[0], v2 / ts[1]],
      rotation: element.rotation,
      faceRotation,
    };
  }

  // 面内 UV 旋转（Minecraft face.rotation，顺时针度数）后的四角纹理坐标，
  // 顺序对应 corner、corner+du、corner+du+dv、corner+dv
  function quadCornerUvs(uv, rotation) {
    const [u1, v1, u2, v2] = uv;
    const r = ((Number(rotation) || 0) % 360 + 360) % 360;
    if (r === 90) return [[u1, v2], [u1, v1], [u2, v1], [u2, v2]];
    if (r === 180) return [[u2, v2], [u1, v2], [u1, v1], [u2, v1]];
    if (r === 270) return [[u2, v1], [u2, v2], [u1, v2], [u1, v1]];
    return [[u1, v1], [u2, v1], [u2, v2], [u1, v2]];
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

  // 同一份 geo 里用 tier1/tier2/tier3 骨骼区分等级时（如 Ars Nouveau 法术书），
  // 按目标等级只保留对应分支；带 tierN 祖先的其它骨骼也跟着过滤。
  function boneVisibleForTier(bone, bonesByName, tier) {
    if (!tier) return true;
    let cur = bone;
    for (let depth = 0; cur && depth < 16; depth++) {
      const match = /^tier(\d+)$/i.exec(String(cur.name || ""));
      if (match) {
        const level = Number(match[1]);
        return tier >= 3 ? level === 3 : level === tier;
      }
      cur = cur.parent ? bonesByName[cur.parent] : null;
    }
    return true;
  }

  // 把 geo.json 展平成统一的 quad 列表。返回 { quads, model } 或 null。
  // options: { texKeys?: ["item/xxx"], tier?: 1|2|3 } 供特殊物品（如法术书）覆盖贴图/骨骼
  function buildGeoModel(geo, name, ns, res, displayGui, options) {
    const bones = Array.isArray(geo.bones) ? geo.bones : [];
    if (!bones.length) return null;
    const textureSize = [geo.textureWidth || 16, geo.textureHeight || 16];
    const bonesByName = Object.create(null);
    for (const b of bones) bonesByName[b.name] = b;

    // geo 自身不引用纹理，按约定找 block/<name> / item/<name> / entity/<name>；
    // options.texKeys 可显式指定候选（如 ars_nouveau:item/spellbook_purple）。
    let texRef = null;
    const candidates = options && Array.isArray(options.texKeys) && options.texKeys.length
      ? options.texKeys
      : [`block/${name}`, `item/${name}`, `entity/${name}`];
    for (const c of candidates) {
      const colon = c.indexOf(":");
      const cNs = colon >= 0 ? c.slice(0, colon) : ns;
      const cPath = colon >= 0 ? c.slice(colon + 1) : c;
      const k = res.resolveKey(res.key(cNs, cPath));
      if (typeof res.has === "function" ? res.has(k) : true) { texRef = { ns: cNs, path: cPath }; break; }
    }
    if (!texRef) return null;

    // geo 坐标原点在模型中心（0），Minecraft 元素空间原点在角（0..16），整体 +8 平移对齐。
    const GEO_OFFSET = 8;
    const quads = [];
    const tier = options && options.tier ? options.tier : 0;

    for (const bone of bones) {
      if (!boneVisibleForTier(bone, bonesByName, tier)) continue;
      const cubes = Array.isArray(bone.cubes) ? bone.cubes : [];
      for (const cube of cubes) {
        const o = Array.isArray(cube.origin) ? cube.origin : [0, 0, 0];
        const s = Array.isArray(cube.size) ? cube.size : [0, 0, 0];
        const inflate = typeof cube.inflate === "number" ? cube.inflate : 0;
        const from = [o[0] - inflate, o[1] - inflate, o[2] - inflate];
        const to = [o[0] + s[0] + inflate, o[1] + s[1] + inflate, o[2] + s[2] + inflate];
        // GeckoLib 把 Bedrock geo 烘焙到 Java 空间时会整体镜像 X 轴
        // （BakedModelFactory.constructCube: origin.x = -(origin.x + size.x)），
        // 并且 JSON 里的面名（east/west）对应镜像后的几何面。不这么做的话
        // 法术书的封面会取到内侧的灰色衬里、整本书左右颠倒。
        const mFrom = [-to[0], from[1], from[2]];
        const mTo = [-from[0], to[1], to[2]];
        let faces = cube.uv || {};
        // 旧式 Bedrock 盒式 UV：cube.uv 是 [u, v] 起点，六面 UV 由立方体尺寸按展开图推算
        // （与 GeckoLib BakedModelFactory.buildQuad 的 boxUV 分支一致）
        if (Array.isArray(cube.uv)) {
          const u = Number(cube.uv[0]) || 0;
          const v = Number(cube.uv[1]) || 0;
          const dx = Math.floor(s[0]);
          const dy = Math.floor(s[1]);
          const dz = Math.floor(s[2]);
          faces = {
            east: { uv: [u, v + dz], uv_size: [dz, dy] },
            west: { uv: [u + dz + dx, v + dz], uv_size: [dz, dy] },
            north: { uv: [u + dz, v + dz], uv_size: [dx, dy] },
            south: { uv: [u + dz + dx + dz, v + dz], uv_size: [dx, dy] },
            up: { uv: [u + dz, v], uv_size: [dx, dz] },
            down: { uv: [u + dz + dx, v + dz], uv_size: [dx, -dz] },
          };
        }
        const cubePivot = Array.isArray(cube.pivot) ? cube.pivot : (Array.isArray(bone.pivot) ? bone.pivot : [0, 0, 0]);
        const cubeRot = Array.isArray(cube.rotation) ? cube.rotation : null;

        for (const dir of Object.keys(FACE_UV_BASIS)) {
          const f = faces[dir];
          if (!f) continue;
          const q = buildQuad({ from: mFrom, to: mTo }, dir, { uv: geoFaceUv(f) }, textureSize);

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
        // Java 模型的面 UV 恒为 0..16 的相对空间（标记了 texture_size 也一样，
        // 如 artifacts:mimic_spawn_egg 的 texture_size 是 64x64，但 uv 仍按 16 写），
        // 不能用 texture_size 当分母，否则只采样到贴图左上角一小块。
        const q = buildQuad(element, dir, face, [16, 16]);
        const tintIndex = typeof face.tintindex === "number" ? face.tintindex : -1;
        quads.push({ corner: q.corner, du: q.du, dv: q.dv, uv: q.uv, dir, ref, rotation: q.rotation, faceRotation: q.faceRotation, tintIndex });
      }
    }
    return quads;
  }

  // --------------------------------------------------------- Forge OBJ 模型
  // 解析 .obj 文本并三角化。顶点坐标按方块单位换算（OBJ 的 0..1 -> 0..16）；
  // flipV 对应模型 JSON 的 flip_v（OBJ 的 UV 原点在左下，需翻成 Minecraft 的左上原点）。
  function parseObj(text, flipV) {
    const positions = [];
    const uvs = [];
    const triangles = [];
    const lines = String(text || "").split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const parts = line.split(/\s+/);
      const head = parts[0];
      if (head === "v" && parts.length >= 4) {
        positions.push([Number(parts[1]) * 16, Number(parts[2]) * 16, Number(parts[3]) * 16]);
      } else if (head === "vt" && parts.length >= 3) {
        const u = Number(parts[1]);
        const v = Number(parts[2]);
        uvs.push(flipV ? [u, 1 - v] : [u, v]);
      } else if (head === "f" && parts.length >= 4) {
        const verts = [];
        for (let i = 1; i < parts.length; i++) {
          const bits = parts[i].split("/");
          const vi = parseInt(bits[0], 10);
          const ti = bits[1] ? parseInt(bits[1], 10) : 0;
          const pi = vi < 0 ? positions.length + vi : vi - 1;
          const ui = ti < 0 ? uvs.length + ti : ti - 1;
          if (!positions[pi]) continue;
          verts.push({ p: positions[pi], uv: uvs[ui] || [0, 0] });
        }
        for (let i = 1; i + 1 < verts.length; i++) {
          triangles.push({
            p: [verts[0].p, verts[i].p, verts[i + 1].p],
            uv: [verts[0].uv, verts[i].uv, verts[i + 1].uv],
          });
        }
      }
    }
    return triangles;
  }

  // Forge OBJ transform（translation 以方块为单位、scale 缩放、rotation 欧拉角度），缺省即单位变换
  function applyObjTransform(p, transform) {
    if (!transform || typeof transform !== "object") return p;
    let v = p;
    if (Array.isArray(transform.translation)) {
      v = add(v, [
        (Number(transform.translation[0]) || 0) * 16,
        (Number(transform.translation[1]) || 0) * 16,
        (Number(transform.translation[2]) || 0) * 16,
      ]);
    }
    if (Array.isArray(transform.rotation)) {
      v = rotateEuler(v, [8, 8, 8], transform.rotation.map((x) => Number(x) || 0));
    }
    const scale = typeof transform.scale === "number" ? [transform.scale, transform.scale, transform.scale]
      : Array.isArray(transform.scale) ? transform.scale.map((x) => Number(x) || 1) : [1, 1, 1];
    if (scale[0] !== 1 || scale[1] !== 1 || scale[2] !== 1) {
      v = [(v[0] - 8) * scale[0] + 8, (v[1] - 8) * scale[1] + 8, (v[2] - 8) * scale[2] + 8];
    }
    return v;
  }

  function resolveObjTexture(data) {
    const textures = data.textures || {};
    const candidates = [];
    for (const name of ["default", "all", "texture", "layer0"]) {
      if (typeof textures[name] === "string") candidates.push(textures[name]);
    }
    for (const [name, value] of Object.entries(textures)) {
      if (name === "particle" || typeof value !== "string") continue;
      if (!candidates.includes(value)) candidates.push(value);
    }
    for (const candidate of candidates) {
      const ref = resolveTextureRef(candidate, textures);
      if (ref) return ref;
    }
    return null;
  }

  // loader: forge:obj 的模型（如 bloodmagic:altar）-> { quads, model }
  async function buildObjModel(data, res) {
    if (!data || typeof res.readObj !== "function") return null;
    const ref = String(data.objModel || "");
    if (!ref) return null;
    const text = await res.readObj(ref);
    if (!text) return null;
    const triangles = parseObj(text, data.flipV === true);
    if (!triangles.length) return null;
    const texRef = resolveObjTexture(data);
    if (!texRef) return null;
    const transform = data.modelTransform || null;
    const gui = { ...BLOCK_GUI, ...(data.display?.gui || {}) };
    const quads = triangles.map((tri) => {
      const p = tri.p.map((v) => applyObjTransform(v, transform));
      return {
        tri: true,
        outward: true, // OBJ 面按逆时针绕序，du×dv 即外法线
        corner: p[0],
        du: sub(p[1], p[0]),
        dv: sub(p[2], p[0]),
        uv3: tri.uv,
        dir: "obj",
        ref: texRef,
      };
    });
    return {
      quads,
      model: {
        rotation: Array.isArray(gui.rotation) ? gui.rotation : BLOCK_GUI.rotation,
        guiScale: Array.isArray(gui.scale) ? gui.scale : BLOCK_GUI.scale,
        tints: null,
      },
    };
  }

  // ---------------------------------------------- Forge 复合模型（composite）
  // loader: forge:composite 把 children 里的子模型组合成一个物品模型：
  // 子模型可以是内联 elements（如 lost_aether_content:swetty_mask），
  // 也可以通过 parent 引用另一个模型（如 the_bumblezone:glistering_honey_crystal）。
  async function buildCompositeModel(ns, data, res) {
    const layers = Array.isArray(data.layers) ? data.layers : [];
    let children = null;
    for (const layer of layers) {
      if (layer && layer.children && typeof layer.children === "object") children = layer.children;
    }
    if (!children) return null;
    const list = Array.isArray(children) ? children : Object.values(children);
    const gui = { ...BLOCK_GUI, ...(data.display?.gui || {}) };
    const rotation = Array.isArray(gui.rotation) ? gui.rotation : BLOCK_GUI.rotation;
    const guiScale = Array.isArray(gui.scale) ? gui.scale : BLOCK_GUI.scale;
    const quads = [];
    const pushSub = (sub, extraTextures) => {
      if (!sub || !Array.isArray(sub.elements) || !sub.elements.length) return;
      const model = {
        elements: sub.elements,
        textures: { ...(sub.textures || {}), ...(extraTextures || {}) },
        rotation,
        guiScale,
        tints: null,
      };
      quads.push(...buildStandardQuads(model));
    };
    for (const child of list) {
      if (!child || typeof child !== "object") continue;
      if (Array.isArray(child.elements) && child.elements.length) {
        pushSub(child, child.textures);
        continue;
      }
      if (typeof child.parent === "string" && child.parent) {
        const c = child.parent.indexOf(":");
        const cNs = c >= 0 ? child.parent.slice(0, c) : "minecraft";
        const cPath = c >= 0 ? child.parent.slice(c + 1) : child.parent;
        const sub = await res.modelData(cNs, cPath);
        if (sub && sub.found) pushSub(sub, child.textures);
      }
    }
    if (!quads.length) return null;
    return { quads, model: { rotation, guiScale, tints: null } };
  }

  // ------------------------------------- Sophisticated Storage 木桶（自定义 loader）
  // loader: sophisticatedstorage:barrel / limited_barrel。
  // 物品图标（无 NBT）= 默认橡木的桶身 base + 阶级 tier 两个部件，几何都来自 barrel_part/base。
  // 部件定义在模型 JSON 的 model_parts 里，沿 parent 链逐层覆盖；wood_overrides.oak 再覆盖 base 等贴图。
  async function buildBarrelModel(ns, data, res) {
    const layers = Array.isArray(data.layers) ? data.layers : [];
    const parts = {};
    const mergePart = (name, def) => {
      if (!def || typeof def !== "object") return;
      const prev = parts[name] || { model: "", textures: {} };
      parts[name] = {
        model: typeof def.model === "string" && def.model ? def.model : prev.model,
        textures: { ...(prev.textures || {}), ...(def.textures || {}) },
      };
    };
    for (const layer of layers) {
      if (layer && layer.model_parts && typeof layer.model_parts === "object") {
        for (const [name, def] of Object.entries(layer.model_parts)) mergePart(name, def);
      }
    }
    for (const layer of layers) {
      const wood = layer && layer.wood_overrides && layer.wood_overrides.oak;
      if (wood && typeof wood === "object") {
        for (const [name, def] of Object.entries(wood)) mergePart(name, def);
      }
    }
    const gui = { ...BLOCK_GUI, ...(data.display?.gui || {}) };
    const rotation = Array.isArray(gui.rotation) ? gui.rotation : BLOCK_GUI.rotation;
    const guiScale = Array.isArray(gui.scale) ? gui.scale : BLOCK_GUI.scale;
    const quads = [];
    for (const name of ["base", "tier"]) {
      const part = parts[name];
      if (!part || !part.model) continue;
      const c = part.model.indexOf(":");
      const pNs = c >= 0 ? part.model.slice(0, c) : ns;
      const pPath = c >= 0 ? part.model.slice(c + 1) : part.model;
      const partData = await res.modelData(pNs, pPath);
      if (!partData || !partData.found || !Array.isArray(partData.elements)) continue;
      const model = {
        elements: partData.elements,
        textures: { ...(partData.textures || {}), ...(part.textures || {}) },
        rotation,
        guiScale,
        tints: null,
      };
      quads.push(...buildStandardQuads(model));
    }
    if (!quads.length) return null;
    return { quads, model: { rotation, guiScale, tints: null } };
  }

  // ------------------------------------------------------------------ 原版头颅
  // 头颅在游戏里由实体模型渲染，item 模型只有 builtin/entity + particle: soul_sand。
  // 用内置实体几何 + 对应实体贴图还原图标，避免退回灵魂沙贴图。
  const SKULL_MODELS = {
    skeleton_skull: { texture: "minecraft:entity/skeleton/skeleton", height: 32 },
    wither_skeleton_skull: { texture: "minecraft:entity/skeleton/wither_skeleton", height: 32 },
    zombie_head: { texture: "minecraft:entity/zombie/zombie", height: 64 },
    creeper_head: { texture: "minecraft:entity/creeper/creeper", height: 32 },
    player_head: { texture: "minecraft:entity/player/wide/steve", height: 64 },
    dragon_head: { texture: "minecraft:entity/enderdragon/dragon", vanillaTexture: "minecraft:entity/enderdragon/dragon__vanilla", height: 256, dragon: true },
  };

  function buildSkullElement(def) {
    // 实体头盒 texOffs(0,0) 的 6 个面在实体贴图中的像素 UV（64 宽，高度 32 或 64）
    const vScale = 16 / def.height;
    const uScale = 16 / 64;
    const uv = (x1, y1, x2, y2) => [x1 * uScale, y1 * vScale, x2 * uScale, y2 * vScale];
    return {
      from: [4, 0, 4],
      to: [12, 8, 12],
      faces: {
        up: { texture: "#skull", uv: uv(8, 0, 16, 8) },
        down: { texture: "#skull", uv: uv(16, 0, 24, 8) },
        east: { texture: "#skull", uv: uv(0, 8, 8, 16) },
        north: { texture: "#skull", uv: uv(24, 8, 32, 16) },
        west: { texture: "#skull", uv: uv(16, 8, 24, 16) },
        south: { texture: "#skull", uv: uv(8, 8, 16, 16) },
      },
    };
  }

  function buildDragonHeadElements() {
    // 原版 DragonHeadModel.createHeadLayer()（1.20.1）：
    // 贴图 256x256，头部含上唇/头部/两侧角/鼻孔，下颚挂在 head 下、偏移 (0,4,-8)。
    // 实体模型空间 -Y 向上、-Z 朝前；这里映射到图标模型空间（y 大在上、+Z 朝前，与骷髅头盒约定一致）。
    const S = 16 / 256;
    const uv = (x1, y1, x2, y2, mirror) => (mirror ? [x2 * S, y1 * S, x1 * S, y2 * S] : [x1 * S, y1 * S, x2 * S, y2 * S]);
    const box = (u, v, from, size, mirror) => {
      const [dx, dy, dz] = size;
      const [fx, fy, fz] = from;
      const xs = [8 + fx, 8 + fx + dx];
      const ys = [8 - (fy + dy), 8 - fy];
      const zs = [8 - fz, 8 - (fz + dz)];
      return {
        from: [Math.min(...xs), Math.min(...ys), Math.min(...zs)],
        to: [Math.max(...xs), Math.max(...ys), Math.max(...zs)],
        faces: {
          up: { texture: "#skull", uv: uv(u + dz, v, u + dz + dx, v + dz, mirror) },
          down: { texture: "#skull", uv: uv(u + dz + dx, v, u + dz + dx + dx, v + dz, mirror) },
          east: { texture: "#skull", uv: uv(u, v + dz, u + dz, v + dz + dy, mirror) },
          west: { texture: "#skull", uv: uv(u + dz + dx, v + dz, u + dz + dx + dz, v + dz + dy, mirror) },
          north: { texture: "#skull", uv: uv(u + dz + dx + dz, v + dz, u + dz + dx + dz + dx, v + dz + dy, mirror) },
          south: { texture: "#skull", uv: uv(u + dz, v + dz, u + dz + dx, v + dz + dy, mirror) },
        },
      };
    };
    return [
      box(176, 44, [-6, -1, -24], [12, 5, 16], false),   // upper_lip
      box(112, 30, [-8, -8, -10], [16, 16, 16], false),  // upper_head
      box(0, 0, [-5, -12, -4], [2, 4, 6], true),         // scale（左，镜像）
      box(112, 0, [-5, -3, -22], [2, 2, 4], true),       // nostril（左，镜像）
      box(0, 0, [3, -12, -4], [2, 4, 6], false),         // scale（右）
      box(112, 0, [3, -3, -22], [2, 2, 4], false),       // nostril（右）
      box(176, 65, [-6, 4, -24], [12, 4, 16], false),    // jaw（head 偏移 (0,4,-8) 后）
    ];
  }

  async function buildSkullModel(name, res) {
    const def = SKULL_MODELS[name];
    if (!def) return null;
    let itemGui = null;
    const data = await res.modelData("minecraft", `item/${name}`);
    if (data && data.found) itemGui = data.display?.gui || null;
    const gui = { ...BLOCK_GUI, ...(itemGui || {}) };
    // 龙首内置的实体几何按原版 256x256 贴图布局取 UV；若启用的资源包重排了该贴图
    // （如 OptiFine CEM），优先用资源包生效前的原版贴图，避免取到透明/错位区域
    const texKey = def.vanillaTexture && typeof res.has === "function" && res.has(def.vanillaTexture)
      ? def.vanillaTexture
      : def.texture;
    const model = {
      elements: def.dragon ? buildDragonHeadElements() : [buildSkullElement(def)],
      textures: { skull: texKey },
      rotation: Array.isArray(gui.rotation) ? gui.rotation : BLOCK_GUI.rotation,
      guiScale: Array.isArray(gui.scale) ? gui.scale : BLOCK_GUI.scale,
      tints: null,
    };
    return { quads: buildStandardQuads(model), model };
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
    const shadeCache = new Map();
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

      // 法线朝外时才是正面（du × dv 取反）；元素自带旋转时法线也要跟着转，
      // 与顶点投影的 rotateElement 保持一致（否则开盖的箱子等会缺面）
      const normal = cross(q.du, q.dv);
      let n = q.rotation ? rotateAxis(normal, q.rotation.axis || "y", q.rotation.angle || 0) : normal;
      n = rotateAxis(n, "z", model.rotation[2] || 0);
      n = rotateAxis(n, "y", model.rotation[1] || 0);
      n = rotateAxis(n, "x", model.rotation[0] || 0);
      if (q.outward) {
        if (n[2] <= 0) continue;                   // OBJ 三角面：n 为外法线，只画正面
      } else if (!q.noCull && n[2] >= 0) {
        continue;                                  // 普通方块面：n 为内向法线
      }

      if (q.tri) {
        // OBJ 三角面：三顶点为 corner、corner+du、corner+dv，直接确定仿射映射
        const p2 = projectPoint(add(q.corner, q.dv), ctxModel);
        for (const p of [p0, p1, p2]) {
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
        }
        const len = Math.hypot(n[0], n[1], n[2]) || 1;
        const dot = (n[0] * 0.28 + n[1] * 0.62 + n[2] * 0.73) / len;
        // 量化明暗档位，避免每个三角面都生成一张明暗画布
        const shade = Math.round((0.55 + 0.45 * Math.max(0, Math.min(1, dot))) * 10) / 10;
        prepared.push({ quad: q, dir: q.dir, img: shadedImage(img, shade, shadeCache), p0, p1, p2, p3: null, tri: true, depth: (p0.z + p1.z + p2.z) / 3 });
        continue;
      }

      const p3 = projectPoint(add(q.corner, q.dv), ctxModel);
      const p2 = projectPoint(add(add(q.corner, q.du), q.dv), ctxModel);
      for (const p of [p0, p1, p2, p3]) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      prepared.push({
        quad: q, dir: q.dir, img: shadedImage(img, FACE_SHADE[q.dir] ?? 0.8, shadeCache), p0, p1, p2, p3, tri: false,
        depth: (p0.z + p1.z + p2.z + p3.z) / 4,
      });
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
      const P2 = { x: face.p2.x * fit + offX, y: face.p2.y * fit + offY };
      const P3 = face.tri ? null : { x: face.p3.x * fit + offX, y: face.p3.y * fit + offY };
      const poly = face.tri ? [P0, P1, P2] : [P0, P1, P2, P3];

      const img = face.img;
      // 顶点对应的纹理像素坐标：四边面支持 face.rotation 的面内 UV 旋转与反向 UV 翻转，
      // 三角面直接用三个顶点的 uv3
      const uv4 = face.tri ? face.quad.uv3 : quadCornerUvs(face.quad.uv, face.quad.faceRotation);
      const PA = P1;
      const PB = face.tri ? P2 : P3;
      const uA = uv4[1];
      const uB = face.tri ? uv4[2] : uv4[3];
      const T0u = uv4[0][0] * img.width;
      const T0v = uv4[0][1] * img.height;
      const TAu = uA[0] * img.width;
      const TAv = uA[1] * img.height;
      const TBu = uB[0] * img.width;
      const TBv = uB[1] * img.height;

      const a = { x: PA.x - P0.x, y: PA.y - P0.y };   // 屏幕 du 方向
      const b = { x: PB.x - P0.x, y: PB.y - P0.y };   // 屏幕 dv 方向

      // 解仿射矩阵：屏幕 = A·纹理 + t，由 P0↔T0、PA↔TA、PB↔TB 三对点确定。
      // 通用 2x2 求解，兼容 90/270 度旋转（du 对应纹理 v、dv 对应纹理 u）与任意三角面。
      // drawImage 用整张图（正宽高）避免负 sw/sh 在部分环境失效。
      const d1u = TAu - T0u;
      const d1v = TAv - T0v;
      const dBu = TBu - T0u;
      const dBv = TBv - T0v;
      const det = d1u * dBv - d1v * dBu;
      if (!det) continue;
      const ma = (a.x * dBv - d1v * b.x) / det;
      const mc = (d1u * b.x - a.x * dBu) / det;
      const mb = (a.y * dBv - d1v * b.y) / det;
      const md = (d1u * b.y - a.y * dBu) / det;
      const me = P0.x - (ma * T0u + mc * T0v);
      const mf = P0.y - (mb * T0u + md * T0v);
      // 投影后几乎退化成一条线的面（det≈0）会产生巨大的仿射矩阵，部分 canvas 实现会
      // 在绘制/导出时内存暴涨甚至报错，直接跳过这类退化面
      if (Math.abs(det) < 1e-7) continue;
      if (![ma, mb, mc, md, me, mf].every((v) => Number.isFinite(v))) continue;
      if (Math.max(Math.abs(ma), Math.abs(mb), Math.abs(mc), Math.abs(md), Math.abs(me), Math.abs(mf)) > 1e4) continue;

      const clipPolygon = () => {
        ctx.beginPath();
        ctx.moveTo(poly[0].x, poly[0].y);
        for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
        ctx.closePath();
      };

      ctx.save();
      clipPolygon();
      ctx.clip();
      ctx.transform(ma, mb, mc, md, me, mf);
      ctx.drawImage(img, 0, 0);
      ctx.restore();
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

    // 原版头颅由实体模型渲染（builtin/entity + particle: soul_sand），单独还原头盒
    if (ns === "minecraft" && SKULL_MODELS[name]) {
      const skull = await buildSkullModel(name, res);
      if (skull) {
        const url = await renderQuads(skull.quads, skull.model, res);
        if (url) return url;
      }
    }

    let model = null;
    let objBuilt = null;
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
      // Forge 复合模型（loader: forge:composite）：多个子模型拼合
      if (!model && data.found && data.loader === "forge:composite") {
        const built = await buildCompositeModel(ns, data, res);
        if (built) {
          objBuilt = built;
          model = built.model;
        }
      }
      // 精妙存储木桶（loader: sophisticatedstorage:barrel / limited_barrel）
      if (!model && data.found && (data.loader === "sophisticatedstorage:barrel" || data.loader === "sophisticatedstorage:limited_barrel")) {
        const built = await buildBarrelModel(ns, data, res);
        if (built) {
          objBuilt = built;
          model = built.model;
        }
      }
      // Forge OBJ 模型（如 bloodmagic:altar）：几何在 .obj 文件里
      if (!model && data.found && data.loader === "forge:obj" && data.objModel) {
        const built = await buildObjModel(data, res);
        if (built) {
          objBuilt = built;
          model = built.model;
        }
      }
      if (model) break;
      // 物品自身的模型存在（如 item/generated / item/handheld）却不是几何体时，
      // 按游戏规则它就是平面图标，不能再拿同名 block 模型去画 3D
      // （否则 minecraft:cake / torch / lantern 这类会被误画成方块模型）
      if (dir === "item" && data.found && !entityItem && data.loader !== "sophisticatedbackpacks:backpack" && data.loader !== "forge:composite" && data.loader !== "sophisticatedstorage:barrel" && data.loader !== "sophisticatedstorage:limited_barrel" && data.loader !== "forge:obj") break;
    }

    // GeckoLib 动态模型：优先用 geo.json 渲染；失败（没 geo / 没贴图）再退回普通模型路径
    if (entityItem && typeof res.geoData === "function") {
      let geo = await res.geoData(ns, name);
      let geoName = name;
      let geoOptions = null;
      // Ars Nouveau 各等级法术书共用 spellbook_closed.geo.json，骨骼 tier1/2/3 区分等级
      if ((!geo || !geo.found) && ns === "ars_nouveau" && /_spell_book$/i.test(name)) {
        geo = await res.geoData(ns, "spellbook_closed");
        geoName = "spellbook_closed";
        if (geo && geo.found) {
          geoOptions = {
            texKeys: ["item/spellbook_purple"],
            tier: /^novice/i.test(name) ? 1 : /^apprentice/i.test(name) ? 2 : 3,
          };
        }
      }
      if (geo && geo.found) {
        const built = buildGeoModel(geo, geoName, ns, res, itemGui, geoOptions);
        if (built && built.quads.length) {
          const url = await renderQuads(built.quads, built.model, res);
          if (url) return url;
        }
      }
    }

    // builtin/entity 且无 geo 的物品：若同名方块模型带几何（床、部分箱子等），回退渲染它
    if (!model && entityItem) {
      const blockData = await res.modelData(ns, `block/${name}`);
      const blockModel = blockData && blockData.found ? interpretModel(blockData) : null;
      if (blockModel) {
        if (itemGui) {
          if (Array.isArray(itemGui.rotation)) blockModel.rotation = itemGui.rotation;
          if (Array.isArray(itemGui.scale)) blockModel.guiScale = itemGui.scale;
        }
        model = blockModel;
      }
    }

    if (model) {
      const quads = objBuilt ? objBuilt.quads : buildStandardQuads(model);
      return renderQuads(quads, model, res);
    }

    // item/generated 多图层物品（layer0/layer1… 如 l2hostility:cursed）叠加合成
    if (typeof res.itemLayers === "function") {
      const layers = await res.itemLayers(itemId);
      if (Array.isArray(layers) && layers.length > 1) {
        const imgs = [];
        for (const layer of layers) {
          const img = await loadImage(res, res.resolveKey(layer));
          if (img) imgs.push(img);
        }
        if (imgs.length > 1) {
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(...imgs.map((img) => img.width || 16)) || 16;
          canvas.height = Math.max(...imgs.map((img) => img.height || 16)) || 16;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.imageSmoothingEnabled = false;
            for (const img of imgs) ctx.drawImage(img, 0, 0);
            return canvas.toDataURL("image/png");
          }
        }
      }
    }
    return null;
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
