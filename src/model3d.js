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

  // 解析/渲染诊断（供离线测试与排查用）
  const diagnostics = {
    unsupportedBuiltins: new Set(),
    missingTextures: new Set(),
    uvOutOfRange: new Set(),
    geoIssues: new Set(),
    objIssues: new Set(),
    unsupportedLoaders: new Set(),
  };

  // block/block 给方块物品用的 GUI 视角
  const BLOCK_GUI = { rotation: [30, 225, 0], translation: [0, 0, 0], scale: [0.625, 0.625, 0.625] };

  // 方盒类内置父模型（这些模型正常情况下有 json 文件，仅在缺少原版/模组资源时作为兜底）：
  // 面 -> 纹理变量名。all 作为其余面的默认变量。
  const SIX_FACES = { down: "#down", up: "#up", north: "#north", south: "#south", west: "#west", east: "#east", all: "#all" };
  const CUBE_PARENTS = {
    "block/cube": { down: "#down", up: "#up", north: "#north", south: "#south", west: "#west", east: "#east" },
    // 与原版 block/cube_all 一致：几何是 block/cube 的六面，all 只是给六面提供默认贴图；
    // 模型可以直接覆盖 up/down/north/... 六个面（如 mining_dimension:teleporter）
    "block/cube_all": { down: "#down", up: "#up", north: "#north", south: "#south", west: "#west", east: "#east", all: "#all" },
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
    "block/button_inventory": { all: "#texture" },
    "block/thin_block": { all: "#texture" },
  };
  // 同族的未列出变体（如 cube_all_inner / cube_column_* 变体）按方盒六面兜底
  const CUBE_FAMILY = /^block\/(cube|orientable)/;

  // 十字植物类内置父模型：两片交叉贴图面（与原版 block/cross 的默认几何一致）
  const CROSS_PARENTS = new Set(["block/cross", "block/tinted_cross"]);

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

  // 元素自带的旋转是绕 origin、沿单轴；rescale 时沿垂直于旋转轴的两个方向放大 1/cos(angle)（原版 FaceBakery 语义）
  function rotateElement(v, rotation) {
    if (!rotation || !rotation.angle) return v;
    const origin = Array.isArray(rotation.origin) ? rotation.origin : [8, 8, 8];
    const axis = rotation.axis || "y";
    let d = rotateAxis(sub(v, origin), axis, rotation.angle);
    if (rotation.rescale) {
      const rad = (rotation.angle * Math.PI) / 180;
      const c = Math.cos(rad);
      if (Math.abs(c) > 1e-6) {
        const f = 1 / c;
        if (axis === "x") d = [d[0], d[1] * f, d[2] * f];
        else if (axis === "y") d = [d[0] * f, d[1], d[2] * f];
        else d = [d[0] * f, d[1] * f, d[2]];
      }
    }
    return add(d, origin);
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
    // 容忍省略 # 的裸变量名（如 buildersaddition 的 "stripped"）：先查当前模型变量表
    if (!ref.includes(":") && textures && Object.prototype.hasOwnProperty.call(textures, ref)) {
      const next = textures[ref];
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

  // 原版 block/cross 的默认几何：两片竖直交叉、绕 Y 旋转 ±45° 且 rescale 的薄平面
  function makeCrossElements(textureVar) {
    const face = { uv: [0, 0, 16, 16], texture: textureVar };
    return [
      {
        from: [0.8, 0, 8], to: [15.2, 16, 8],
        rotation: { origin: [8, 8, 8], axis: "y", angle: 45, rescale: true },
        shade: false,
        faces: { north: { ...face }, south: { ...face } },
      },
      {
        from: [8, 0, 0.8], to: [8, 16, 15.2],
        rotation: { origin: [8, 8, 8], axis: "y", angle: 45, rescale: true },
        shade: false,
        faces: { west: { ...face }, east: { ...face } },
      },
    ];
  }

  // 把模型解释成可渲染的元素集合；平面 / 实体模型返回 null
  function interpretModel(data) {
    if (!data || !data.found) return null;
    const builtin = String(data.builtin || "");
    const builtinPath = builtin.includes(":") ? builtin.slice(builtin.indexOf(":") + 1) : builtin;
    const textures = { ...(data.textures || {}) };

    let elements = Array.isArray(data.elements) && data.elements.length ? data.elements : null;
    if (!elements) {
      const stripped = builtinPath.replace(/_(cutout_mipped|cutout|translucent|mirrored|emissive)$/, "");
      if (CROSS_PARENTS.has(builtinPath) || CROSS_PARENTS.has(stripped)) {
        // 模组十字模型有时不写 cross 变量：按兼容顺序取一个已有的贴图键并映射成 #cross
        if (textures.cross === undefined) {
          const alt = ["all", "texture", "side", "layer0"].find((k) => typeof textures[k] === "string" && !String(textures[k]).startsWith("#"));
          if (alt) textures.cross = textures[alt];
        }
        elements = makeCrossElements("#cross");
      } else {
        let cube = CUBE_PARENTS[builtinPath] || CUBE_PARENTS[stripped];
        if (!cube && CUBE_FAMILY.test(stripped)) cube = SIX_FACES;
        if (!cube) {
          if (builtinPath && builtinPath !== "block/block" && !builtin.includes("builtin/entity")
            && !builtin.includes("generated") && !builtin.includes("handheld")) {
            diagnostics.unsupportedBuiltins.add(builtinPath);
          }
          return null;          // item/generated、builtin/entity 等都不是几何体
        }
        elements = [makeCube(cube)];
      }
    }

    // 仅写了 all 的方块/方块物品：六个面变量缺省时回退到 #all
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

  // 物品 id 与模组实际 geo 文件名不一致时的显式映射（贴图相对于 assets/<ns>/textures/）
  const GEO_ALIASES = {
    "ars_nouveau:enchanters_sword": { geo: "sword", texKeys: ["item/enchanters_sword"] },
    "ars_nouveau:enchanters_shield": { geo: "shield", texKeys: ["item/enchanters_shield"] },
    "ars_nouveau:spell_bow": { geo: "spellbow", texKeys: ["item/spellbow"] },
    // 源力中继器系列：物品注册名是 relay*，geo 文件名是 source_*
    "ars_nouveau:relay": { geo: "source_relay" },
    "ars_nouveau:relay_collector": { geo: "source_collector" },
    "ars_nouveau:relay_deposit": { geo: "source_deposit" },
    "ars_nouveau:relay_splitter": { geo: "source_splitter" },
    "ars_nouveau:relay_warp": { geo: "source_warp" },
    // 法术炮塔：物品注册名是 timer_spell_turret / rotating_spell_turret，geo 文件名是 spell_turret_timer / spell_turret
    "ars_nouveau:timer_spell_turret": { geo: "spell_turret_timer" },
    "ars_nouveau:rotating_spell_turret": { geo: "spell_turret" },
  };

  // 按物品的 ItemColors/BlockColors 规则给带 tintindex 的面补上染色（无规则时保持原版白色）。
  // 已有的 model.tints（如背包自定义 loader 的固定色）优先保留。
  function applyItemTints(model, quads, itemId, res, nbt = null) {
    if (!model || typeof res.itemTint !== "function") return;
    let tints = model.tints ? { ...model.tints } : null;
    for (const q of quads || []) {
      if (!q || !(q.tintIndex >= 0)) continue;
      if (tints && tints[q.tintIndex]) continue;
      const rgb = res.itemTint(itemId, q.tintIndex, nbt);
      if (rgb) {
        if (!tints) tints = {};
        tints[q.tintIndex] = rgb;
      } else if (typeof res.noteUntinted === "function") {
        res.noteUntinted(itemId);
      }
    }
    model.tints = tints;
  }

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
      // 与 BackpackBakedModel.createItemTransforms 的 GUI 视角一致（模型链上写了 display.gui 时以它为准）
      display: { gui: (data.display && data.display.gui) || { rotation: [30, 225, 0], scale: [0.9, 0.9, 0.9] } },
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

  // 用遮罩贴图的 alpha 裁剪图像（Forge 流体桶的液体遮罩）
  function maskedImage(img, maskImg) {
    const cv = document.createElement("canvas");
    cv.width = img.width || 16;
    cv.height = img.height || 16;
    const c = cv.getContext("2d");
    c.imageSmoothingEnabled = false;
    c.drawImage(img, 0, 0);
    c.globalCompositeOperation = "destination-in";
    c.drawImage(maskImg, 0, 0, cv.width, cv.height);
    c.globalCompositeOperation = "source-over";
    return cv;
  }

  // 未写 uv 的面按 Blockbench 的自动 UV 规则从元素边界推导（单位仍为 0..16 的 UV 空间）
  function autoFaceUv(dir, from, to) {
    const x1 = from[0];
    const y1 = from[1];
    const z1 = from[2];
    const x2 = to[0];
    const y2 = to[1];
    const z2 = to[2];
    if (dir === "north" || dir === "south") return [x1, 16 - y2, x2, 16 - y1];
    if (dir === "east" || dir === "west") return [z1, 16 - y2, z2, 16 - y1];
    if (dir === "up") return [x1, z1, x2, z2];
    return [x1, 16 - z2, x2, 16 - z1];
  }

  // Java 模型的面 UV 默认以 16×16 为整张贴图（无论贴图实际分辨率或 texture_size），
  // 只有同时满足“带 texture_size 且 UV 超出 16、但最大 UV 不超过 texture_size”时才按像素坐标模型处理。
  // 负值不算超出：16 空间允许负 UV（如 netherexp:treacherous_candle 的烛芯 up 面 uv 到 -2），
  // 把它当成像素坐标模型会让 UV 被多除一次、采样到错误区域。
  function computeUvBase(model) {
    const ts = Array.isArray(model.textureSize) ? model.textureSize : null;
    if (!ts || (ts[0] <= 16 && ts[1] <= 16)) return [16, 16];
    let maxUv = 0;
    let over = false;
    for (const el of model.elements || []) {
      for (const face of Object.values((el && el.faces) || {})) {
        if (!face || !Array.isArray(face.uv) || face.uv.length !== 4) continue;
        for (const v of face.uv) {
          const n = Number(v);
          if (!Number.isFinite(n)) continue;
          if (n > 16) over = true;
          if (n > maxUv) maxUv = n;
        }
      }
    }
    if (over && maxUv <= Math.max(ts[0], ts[1])) return [ts[0], ts[1]];
    return [16, 16];
  }

  // 生成面的四个顶点（模型坐标）与归一化的 UV 范围；uvDen 为 UV 空间的宽高分母
  function buildQuad(element, dir, face, uvDen) {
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

    const ts = uvDen;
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
    const geoId = `${ns}:${name}`;
    const bones = Array.isArray(geo.bones) ? geo.bones : [];
    if (!bones.length) { diagnostics.geoIssues.add(`${geoId}:no-bones`); return null; }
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
    if (!texRef) { diagnostics.geoIssues.add(`${geoId}:no-texture`); return null; }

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
        // Bedrock 的 mirror 标志：贴图 U 方向左右翻转（与 GeckoLib 用对侧面顶点取 UV 的效果一致）
        const mirror = cube.mirror === true;

        for (const dir of Object.keys(FACE_UV_BASIS)) {
          const f = faces[dir];
          if (!f) continue;
          const rawUv = geoFaceUv(f);
          const quadUv = mirror ? [rawUv[2], rawUv[1], rawUv[0], rawUv[3]] : rawUv;
          const q = buildQuad({ from: mFrom, to: mTo }, dir, { uv: quadUv }, textureSize);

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
    if (!quads.length) { diagnostics.geoIssues.add(`${geoId}:no-quads`); return null; }

    const rotation = displayGui && Array.isArray(displayGui.rotation) ? displayGui.rotation : [0, 0, 0];
    const guiScale = displayGui && Array.isArray(displayGui.scale) ? displayGui.scale : [1, 1, 1];
    return { quads, model: { rotation, guiScale, textureSize } };
  }

  // --------------------------------------------------------- 标准模型 -> quads
  function buildStandardQuads(model) {
    const quads = [];
    const uvDen = computeUvBase(model);
    const isDefaultUv = uvDen[0] === 16 && uvDen[1] === 16;
    for (const element of model.elements) {
      if (!element) continue;
      const faceList = typeof element.faces === "object" && element.faces ? element.faces : {};
      const origFrom = Array.isArray(element.from) ? element.from : [0, 0, 0];
      const origTo = Array.isArray(element.to) ? element.to : [16, 16, 16];
      const inflate = typeof element.inflate === "number" ? element.inflate : 0;
      const from = [origFrom[0] - inflate, origFrom[1] - inflate, origFrom[2] - inflate];
      const to = [origTo[0] + inflate, origTo[1] + inflate, origTo[2] + inflate];
      const elForQuad = inflate ? { ...element, from, to } : element;
      const rot = element.rotation && element.rotation.angle ? element.rotation : null;
      for (const [dir, face] of Object.entries(faceList)) {
        if (!FACE_UV_BASIS[dir] || !face) continue;
        let ref = resolveTextureRef(face.texture || "#particle", model.textures);
        if (!ref) ref = resolveTextureRef("#particle", model.textures);
        if (!ref) {
          diagnostics.missingTextures.add(`${model.__id || "model"}:${dir}:${face.texture || "?"}`);
          continue;
        }
        // 未写 uv 的面按自动 UV 规则推导（原版 block/cube 等基础模型的六个面就没有 uv）
        const rawUv = Array.isArray(face.uv) && face.uv.length === 4 ? face.uv : autoFaceUv(dir, origFrom, origTo);
        if (isDefaultUv && rawUv.some((v) => Number(v) > 16 || Number(v) < 0)) {
          diagnostics.uvOutOfRange.add(model.__id || `${dir}:${rawUv.join(",")}`);
        }
        const q = buildQuad(elForQuad, dir, { ...face, uv: rawUv }, uvDen);
        // 把元素旋转（含 rescale）烘焙进顶点，后续投影/光栅化只做视角变换
        let corner = q.corner;
        let du = q.du;
        let dv = q.dv;
        if (rot) {
          const p0 = rotateElement(q.corner, rot);
          const p1 = rotateElement(add(q.corner, q.du), rot);
          const p3 = rotateElement(add(q.corner, q.dv), rot);
          corner = p0;
          du = sub(p1, p0);
          dv = sub(p3, p0);
        }
        const tintIndex = typeof face.tintindex === "number" ? face.tintindex : -1;
        quads.push({
          corner, du, dv,
          uv: q.uv,
          dir, ref,
          rotation: null,
          faceRotation: q.faceRotation,
          tintIndex,
          shade: element.shade === false ? 1 : undefined,
        });
      }
    }
    return quads;
  }

  // --------------------------------------------------------- Forge OBJ 模型
  // 解析 .obj 文本并三角化/扇形切分多边形：支持 v / vt / vn / usemtl / 负索引。
  // 顶点坐标按方块单位换算（OBJ 的 0..1 -> 0..16）；
  // flipV 对应模型 JSON 的 flip_v（OBJ 的 UV 原点在左下，需翻成 Minecraft 的左上原点）。
  function parseObj(text, flipV) {
    const positions = [];
    const uvs = [];
    const normals = [];
    const triangles = [];
    let material = "";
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
      } else if (head === "vn" && parts.length >= 4) {
        normals.push([Number(parts[1]), Number(parts[2]), Number(parts[3])]);
      } else if (head === "usemtl") {
        material = parts.slice(1).join(" ").trim();
      } else if (head === "f" && parts.length >= 4) {
        const verts = [];
        for (let i = 1; i < parts.length; i++) {
          const bits = parts[i].split("/");
          const vi = parseInt(bits[0], 10);
          const ti = bits[1] ? parseInt(bits[1], 10) : 0;
          const ni = bits[2] ? parseInt(bits[2], 10) : 0;
          const pi = vi < 0 ? positions.length + vi : vi - 1;
          const ui = ti < 0 ? uvs.length + ti : ti - 1;
          const nni = ni < 0 ? normals.length + ni : ni - 1;
          if (!positions[pi]) continue;
          verts.push({ p: positions[pi], uv: uvs[ui] || [0, 0], vn: normals[nni] || null });
        }
        for (let i = 1; i + 1 < verts.length; i++) {
          const vs = [verts[0], verts[i], verts[i + 1]];
          triangles.push({
            p: vs.map((v) => v.p),
            uv: vs.map((v) => v.uv),
            vn: vs.map((v) => v.vn),
            material,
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

  // 方向向量只做旋转/缩放，不平移
  function applyObjDirTransform(n, transform) {
    if (!transform || typeof transform !== "object") return n;
    let v = n;
    if (Array.isArray(transform.rotation)) {
      v = rotateEuler(v, [0, 0, 0], transform.rotation.map((x) => Number(x) || 0));
    }
    const scale = typeof transform.scale === "number" ? [transform.scale, transform.scale, transform.scale]
      : Array.isArray(transform.scale) ? transform.scale.map((x) => Number(x) || 1) : [1, 1, 1];
    return [v[0] * scale[0], v[1] * scale[1], v[2] * scale[2]];
  }

  // Forge OBJ 的材质名（usemtl）对应模型 JSON textures 里的同名变量；没有则退回 default 等显式键
  function resolveObjTexture(data, material) {
    const textures = data.textures || {};
    const names = [];
    if (material) names.push(material);
    names.push("default", "all", "texture", "layer0");
    for (const name of Object.keys(textures)) {
      if (name !== "particle") names.push(name);
    }
    const seen = new Set();
    for (const name of names) {
      if (seen.has(name)) continue;
      seen.add(name);
      const value = textures[name];
      if (typeof value !== "string") continue;
      const ref = resolveTextureRef(value, textures);
      if (ref) return ref;
    }
    return null;
  }

  // loader: forge:obj 的模型（如 bloodmagic:altar）-> { quads, model }
  async function buildObjModel(data, res) {
    const objId = String(data.objModel || "obj");
    if (!data || typeof res.readObj !== "function") return null;
    const ref = String(data.objModel || "");
    if (!ref) return null;
    const text = await res.readObj(ref);
    if (!text) { diagnostics.objIssues.add(`${objId}:not-found`); return null; }
    const triangles = parseObj(text, data.flipV === true);
    if (!triangles.length) { diagnostics.objIssues.add(`${objId}:no-faces`); return null; }
    const transform = data.modelTransform || null;
    const gui = { ...BLOCK_GUI, ...(data.display?.gui || {}) };
    const quads = [];
    for (const tri of triangles) {
      const texRef = resolveObjTexture(data, tri.material);
      if (!texRef) {
        diagnostics.objIssues.add(`${objId}:material:${tri.material || "?"}`);
        continue;
      }
      const p = tri.p.map((v) => applyObjTransform(v, transform));
      // 法线：优先用 OBJ 的 vn（三个顶点法线之和），否则用几何外法线
      let normal = null;
      if (tri.vn && tri.vn.every(Boolean)) {
        let acc = [0, 0, 0];
        for (const vn of tri.vn) acc = add(acc, applyObjDirTransform(vn, transform));
        if (Math.hypot(acc[0], acc[1], acc[2]) > 1e-6) normal = acc;
      }
      quads.push({
        tri: true,
        outward: true, // OBJ 面按逆时针绕序，du×dv 即外法线
        corner: p[0],
        du: sub(p[1], p[0]),
        dv: sub(p[2], p[0]),
        uv3: tri.uv,
        normal,
        dir: "obj",
        ref: texRef,
      });
    }
    if (!quads.length) return null;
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
  async function buildBarrelModel(ns, data, res, nbt = null) {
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
    // 物品 NBT 的 woodType 指定木种；没有 NBT 时按原版默认橡木 oak
    const woodKey = nbt && typeof nbt.woodType === "string" && nbt.woodType ? nbt.woodType.toLowerCase() : "oak";
    for (const layer of layers) {
      const overrides = layer && layer.wood_overrides && typeof layer.wood_overrides === "object" ? layer.wood_overrides : null;
      const wood = overrides && (overrides[woodKey] || overrides.oak);
      if (wood && typeof wood === "object") {
        for (const [name, def] of Object.entries(wood)) mergePart(name, def);
      }
    }
    const gui = { ...BLOCK_GUI, ...(data.display?.gui || {}) };
    const rotation = Array.isArray(gui.rotation) ? gui.rotation : BLOCK_GUI.rotation;
    const guiScale = Array.isArray(gui.scale) ? gui.scale : BLOCK_GUI.scale;
    const quads = [];

    // 部件本身可能是 sophisticatedstorage:simple_composite（例如限类桶的 limited_2_base
    // 组合了桶身 base 与内部分隔 middle_inner_trim），需递归展开其 parts 子模型。
    const resolvePartLayers = async (partNs, partPath, outerTextures, depth = 0) => {
      if (depth > 8) return [];
      const partData = await res.modelData(partNs, partPath);
      if (!partData || !partData.found) return [];
      if (Array.isArray(partData.elements) && partData.elements.length) {
        return [{ elements: partData.elements, textures: { ...(partData.textures || {}), ...(outerTextures || {}) } }];
      }
      if (partData.loader !== "sophisticatedstorage:simple_composite") return [];
      const subParts = {};
      for (const layer of partData.layers || []) {
        if (!layer || !layer.parts || typeof layer.parts !== "object") continue;
        for (const [name, def] of Object.entries(layer.parts)) {
          if (!def || typeof def !== "object") continue;
          const prev = subParts[name] || { parent: "", textures: {} };
          subParts[name] = {
            parent: typeof def.parent === "string" && def.parent ? def.parent : prev.parent,
            textures: { ...(prev.textures || {}), ...(def.textures || {}) },
          };
        }
      }
      const out = [];
      for (const def of Object.values(subParts)) {
        if (!def.parent) continue;
        const c = def.parent.indexOf(":");
        const sNs = c >= 0 ? def.parent.slice(0, c) : partNs;
        const sPath = c >= 0 ? def.parent.slice(c + 1) : def.parent;
        const mergedTextures = { ...(def.textures || {}), ...(outerTextures || {}) };
        out.push(...await resolvePartLayers(sNs, sPath, mergedTextures, depth + 1));
      }
      return out;
    };

    for (const name of ["base", "tier"]) {
      const part = parts[name];
      if (!part || !part.model) continue;
      const c = part.model.indexOf(":");
      const pNs = c >= 0 ? part.model.slice(0, c) : ns;
      const pPath = c >= 0 ? part.model.slice(c + 1) : part.model;
      const layersOfPart = await resolvePartLayers(pNs, pPath, part.textures || {}, 0);
      for (const layer of layersOfPart) {
        quads.push(...buildStandardQuads({
          elements: layer.elements,
          textures: layer.textures,
          rotation,
          guiScale,
          tints: null,
        }));
      }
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
    zombie_head: { texture: "minecraft:entity/zombie/zombie", height: 64, hat: true },
    creeper_head: { texture: "minecraft:entity/creeper/creeper", height: 32 },
    player_head: { texture: "minecraft:entity/player/wide/steve", height: 64, hat: true },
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

  // 人形头第二层（SkullModel.createHumanoidHeadLayer 的 hat 子层）：
  // texOffs(32,0)、同 head 的 8x8x8 盒、CubeDeformation(0.25) 向外膨胀 0.25
  function buildSkullHatElement(def) {
    const vScale = 16 / def.height;
    const uScale = 16 / 64;
    const uv = (x1, y1, x2, y2) => [x1 * uScale, y1 * vScale, x2 * uScale, y2 * vScale];
    const g = 0.25;
    return {
      from: [4 - g, 0 - g, 4 - g],
      to: [12 + g, 8 + g, 12 + g],
      faces: {
        up: { texture: "#skull", uv: uv(40, 0, 48, 8) },
        down: { texture: "#skull", uv: uv(48, 0, 56, 8) },
        east: { texture: "#skull", uv: uv(32, 8, 40, 16) },
        north: { texture: "#skull", uv: uv(56, 8, 64, 16) },
        west: { texture: "#skull", uv: uv(48, 8, 56, 16) },
        south: { texture: "#skull", uv: uv(40, 8, 48, 16) },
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

  // 玩家头颅的皮肤地址：优先 SkullOwner.Properties.textures[0].Value（base64 profile JSON）
  // 里的 textures.SKIN.url，其次 CustomSkinLoader 附加信息里直接存的贴图 URL
  function skullSkinUrl(nbt) {
    if (!nbt || typeof nbt !== "object") return "";
    const owner = nbt.SkullOwner ?? (nbt.tag && nbt.tag.SkullOwner);
    if (!owner || typeof owner !== "object") return "";
    const props = owner.Properties ?? owner.properties;
    if (!props || typeof props !== "object") return "";
    const texs = props.textures ?? props.Textures;
    if (Array.isArray(texs)) {
      for (const t of texs) {
        const v = t && (t.Value ?? t.value);
        if (typeof v !== "string" || !v) continue;
        try {
          const json = JSON.parse(atob(v));
          const url = json && json.textures && json.textures.SKIN && json.textures.SKIN.url;
          if (typeof url === "string" && /^https?:\/\//i.test(url)) return url;
        } catch (error) {}
      }
    }
    const csl = props.CustomSkinLoaderInfo ?? props.customSkinLoaderInfo;
    if (Array.isArray(csl)) {
      for (const t of csl) {
        const v = t && (t.Value ?? t.value);
        if (typeof v === "string" && /^https?:\/\/textures\.minecraft\.net\/texture\/[0-9a-f]+$/i.test(v)) return v;
      }
    }
    return "";
  }

  async function buildSkullModel(name, res, nbt) {
    const def = SKULL_MODELS[name];
    if (!def) return null;
    let itemGui = null;
    const data = await res.modelData("minecraft", `item/${name}`);
    if (data && data.found) itemGui = data.display?.gui || null;
    const gui = { ...BLOCK_GUI, ...(itemGui || {}) };
    // 龙首内置的实体几何按原版 256x256 贴图布局取 UV；若启用的资源包重排了该贴图
    // （如 OptiFine CEM），优先用资源包生效前的原版贴图，避免取到透明/错位区域
    let texKey = def.vanillaTexture && typeof res.has === "function" && res.has(def.vanillaTexture)
      ? def.vanillaTexture
      : def.texture;
    // 玩家头颅：按 SkullOwner 的皮肤地址加载 64x64 远程皮肤贴图，失败时回退默认 Steve
    if (name === "player_head" && typeof res.remoteTextureKey === "function") {
      const skinUrl = skullSkinUrl(nbt);
      if (skinUrl) {
        const rk = res.remoteTextureKey(skinUrl);
        if (rk && (await loadImage(res, rk))) texKey = rk;
      }
    }
    const model = {
      elements: def.dragon
        ? buildDragonHeadElements()
        : [buildSkullElement(def), ...(def.hat ? [buildSkullHatElement(def)] : [])],
      textures: { skull: texKey },
      rotation: Array.isArray(gui.rotation) ? gui.rotation : BLOCK_GUI.rotation,
      guiScale: Array.isArray(gui.scale) ? gui.scale : BLOCK_GUI.scale,
      tints: null,
    };
    return { quads: buildStandardQuads(model), model };
  }

  // Supplementaries 末影人头（EndermanSkullModel，64x32 实体贴图）：
  // 头盒 -4..4 × -8..0 × -4..4、texOffs(0,0)，与标准头颅头盒及 UV 布局一致；
  // 基础贴图的眼睛位置是白色占位，游戏里再叠加 enderman_head_eyes 发光贴图显示紫色眼睛，
  // 这里用略向外偏移的正面薄片还原叠层，避免白眼下错或 Z-fighting。
  async function buildSupplementariesEndermanHeadModel(res) {
    let itemGui = null;
    const data = await res.modelData("supplementaries", "item/enderman_head");
    if (data && data.found) itemGui = data.display?.gui || null;
    const gui = { ...BLOCK_GUI, ...(itemGui || {}) };
    const head = buildSkullElement({ height: 32 });
    const uScale = 16 / 64;
    const vScale = 16 / 32;
    const eyes = {
      from: [4, 0, 4],
      to: [12, 8, 12.02],
      faces: {
        south: { texture: "#eyes", uv: [8 * uScale, 8 * vScale, 16 * uScale, 16 * vScale] },
      },
    };
    const model = {
      elements: [head, eyes],
      textures: {
        skull: "supplementaries:entity/enderman_head",
        eyes: "supplementaries:entity/enderman_head_eyes",
      },
      rotation: Array.isArray(gui.rotation) ? gui.rotation : BLOCK_GUI.rotation,
      guiScale: Array.isArray(gui.scale) ? gui.scale : BLOCK_GUI.scale,
      tints: null,
    };
    return { quads: buildStandardQuads(model), model };
  }

  // 原版盾牌（item/shield 是 builtin/entity，BEWLR 用 ShieldModel 渲染）：
  // 还原 ShieldModel.createLayer() 的 plate / handle 两个盒（实体模型 64x64 贴图布局），
  // 默认无 NBT 时正面用 entity/shield_base_nopattern（带金属包的木盾面），背面是木板。
  function buildShieldElements() {
    const S = 16 / 64;
    const uv = (x1, y1, x2, y2) => [x1 * S, y1 * S, x2 * S, y2 * S];
    const box = (u, v, from, size) => {
      const [dx, dy, dz] = size;
      const [fx, fy, fz] = from;
      const u0 = u;
      return {
        from: [8 + fx, 8 - (fy + dy), 8 - (fz + dz)],
        to: [8 + fx + dx, 8 - fy, 8 - fz],
        faces: {
          // 盾牌贴图第一列是带装饰的正面、第二列是素木背面；镜头看到的是 south 侧，
          // 因此把第一列 UV 映射到 south、第二列映射到 north（原版盾牌两列一致，不受影响）。
          north: { texture: "#shield", uv: uv(u0 + dz + dx + dz, v + dz, u0 + dz + dx + dz + dx, v + dz + dy) },
          south: { texture: "#shield", uv: uv(u0 + dz, v + dz, u0 + dz + dx, v + dz + dy) },
          east: { texture: "#shield", uv: uv(u0, v + dz, u0 + dz, v + dz + dy) },
          west: { texture: "#shield", uv: uv(u0 + dz + dx, v + dz, u0 + dz + dx + dz, v + dz + dy) },
          up: { texture: "#shield", uv: uv(u0 + dz, v, u0 + dz + dx, v + dz) },
          down: { texture: "#shield", uv: uv(u0 + dz + dx, v, u0 + dz + dx + dx, v + dz) },
        },
      };
    };
    return [
      box(0, 0, [-6, -11, -2], [12, 22, 1]),   // plate
      box(26, 10, [-1, -3, -1], [2, 6, 6]),    // handle
    ];
  }

  // 盾牌（原版 minecraft:shield 与 HMAG 等模组盾牌均复用原版 64x64 盾牌 UV 布局）
  async function buildShieldModel(ns, name, res) {
    const itemData = await res.modelData(ns, `item/${name}`);
    let data = itemData;
    let texKey = "";
    if (ns === "minecraft" && name === "shield") {
      data = await res.modelData("minecraft", "item/shield");
      const texKeys = ["minecraft:entity/shield_base_nopattern", "minecraft:entity/shield_base"];
      texKey = texKeys.find((k) => typeof res.has !== "function" || res.has(k)) || "";
    } else {
      texKey = `${ns}:entity/shield/${name}`;
      if (typeof res.has === "function" && !res.has(texKey)) return null;
    }
    if (!texKey) return null;
    const gui = { ...BLOCK_GUI, ...((data && data.found && data.display?.gui) || {}) };
    const model = {
      elements: buildShieldElements(),
      textures: { shield: texKey },
      textureSize: [64, 64],
      rotation: Array.isArray(gui.rotation) ? gui.rotation : BLOCK_GUI.rotation,
      guiScale: Array.isArray(gui.scale) ? gui.scale : BLOCK_GUI.scale,
      tints: null,
    };
    return { quads: buildStandardQuads(model), model };
  }

  // ----------------------------------------------- 软件光栅化（Z-buffer）+ 纹理采样
  // 按 Blockbench 的方式把每个面三角化后逐像素渲染：深度缓冲决定遮挡（不再依赖画家算法排序），
  // 不透明像素写深度，半透明像素按面深度从远到近混合；UV 采样对越界值 clamp-to-edge。
  const SUPERSAMPLE = 2;              // 内部超采样倍数，最后缩回 RENDER_SIZE

  async function loadTexPixels(res, texKey) {
    const img = await loadImage(res, texKey);
    if (!img) return null;
    const w = img.naturalWidth || img.width || 0;
    const h = img.naturalHeight || img.height || 0;
    if (!w || !h) return null;
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const c = cv.getContext && cv.getContext("2d");
    if (!c || typeof c.getImageData !== "function") return null;
    c.drawImage(img, 0, 0);
    const data = c.getImageData(0, 0, w, h).data;
    return { width: w, height: h, data };
  }

  function rasterizeTriangle(img, a, b, c, tex, mulR, mulG, mulB, pass) {
    const W = img.W;
    const H = img.H;
    const area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    if (Math.abs(area) < 1e-9) return;
    const minX = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x)));
    const maxX = Math.min(W - 1, Math.ceil(Math.max(a.x, b.x, c.x)));
    const minY = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y)));
    const maxY = Math.min(H - 1, Math.ceil(Math.max(a.y, b.y, c.y)));
    if (minX > maxX || minY > maxY) return;
    const invArea = 1 / area;
    const data = tex.data;
    const tw = tex.width;
    const th = tex.height;
    const buf = img.buf;
    const zbuf = img.zbuf;
    for (let y = minY; y <= maxY; y++) {
      const py = y + 0.5;
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5;
        const w0 = ((b.x - px) * (c.y - py) - (b.y - py) * (c.x - px)) * invArea;
        if (w0 < 0) continue;
        const w1 = ((c.x - px) * (a.y - py) - (c.y - py) * (a.x - px)) * invArea;
        if (w1 < 0) continue;
        const w2 = 1 - w0 - w1;
        if (w2 < 0) continue;
        const z = w0 * a.z + w1 * b.z + w2 * c.z;
        const si = y * W + x;
        const u = w0 * a.u + w1 * b.u + w2 * c.u;
        const v = w0 * a.v + w1 * b.v + w2 * c.v;
        // clamp-to-edge：UV 超出 0..1（如 embers 的 17/16）时取贴图边缘像素，与 GL clamp 一致
        let tx = Math.floor(u * tw);
        let ty = Math.floor(v * th);
        if (tx < 0) tx = 0; else if (tx >= tw) tx = tw - 1;
        if (ty < 0) ty = 0; else if (ty >= th) ty = th - 1;
        const ti = (ty * tw + tx) * 4;
        const al = data[ti + 3];
        if (al < 8) continue;
        const bi = si * 4;
        if (pass === 0) {
          if (al < 242) continue;
          if (z <= zbuf[si]) continue;
          zbuf[si] = z;
          buf[bi] = data[ti] * mulR;
          buf[bi + 1] = data[ti + 1] * mulG;
          buf[bi + 2] = data[ti + 2] * mulB;
          buf[bi + 3] = 255;
        } else {
          if (al >= 242) continue;
          if (z < zbuf[si] - 1e-5) continue;
          const aF = al / 255;
          const inv = 1 - aF;
          buf[bi] = data[ti] * mulR * aF + buf[bi] * inv;
          buf[bi + 1] = data[ti + 1] * mulG * aF + buf[bi + 1] * inv;
          buf[bi + 2] = data[ti + 2] * mulB * aF + buf[bi + 2] * inv;
          buf[bi + 3] = 255 * aF + buf[bi + 3] * inv;
        }
      }
    }
  }

  async function renderQuadsRaster(quads, model, res) {
    if (!quads.length) return null;
    const SS = SUPERSAMPLE;
    const W = RENDER_SIZE * SS;
    const H = RENDER_SIZE * SS;
    const keys = [...new Set(quads.map((q) => res.resolveKey(res.key(q.ref.ns, q.ref.path))))];
    const texCache = new Map();
    await Promise.all(keys.map(async (k) => {
      if (typeof res.has === "function" && !res.has(k)) diagnostics.missingTextures.add(k);
      texCache.set(k, await loadTexPixels(res, k).catch(() => null));
    }));
    let anyTex = false;
    for (const t of texCache.values()) if (t) { anyTex = true; break; }
    if (!anyTex) return null;

    const faces = [];
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const q of quads) {
      const tex = texCache.get(res.resolveKey(res.key(q.ref.ns, q.ref.path)));
      if (!tex) continue;
      const ctxModel = { ...model, __rotation: q.rotation || null };
      const p0 = projectPoint(q.corner, ctxModel);
      const p1 = projectPoint(add(q.corner, q.du), ctxModel);
      const p3 = projectPoint(add(q.corner, q.dv), ctxModel);
      const p2 = q.tri ? null : projectPoint(add(add(q.corner, q.du), q.dv), ctxModel);
      // 背面剔除：零厚度面（如水面的 up/down 共面）或内外双层几何（from>to 的内盒）
      // 在游戏里会因背面剔除只显示朝外那一侧，这里与画家路径保持同一判据，
      // 否则两个共面的面会在 z 缓冲上互相穿插，出现条纹/错贴图。
      if (!q.tri) {
        const normal = cross(q.du, q.dv);
        let n = q.rotation ? rotateAxis(normal, q.rotation.axis || "y", q.rotation.angle || 0) : normal;
        n = rotateAxis(n, "z", model.rotation[2] || 0);
        n = rotateAxis(n, "y", model.rotation[1] || 0);
        n = rotateAxis(n, "x", model.rotation[0] || 0);
        if (q.outward) {
          if (n[2] <= 0) continue;
        } else if (!q.noCull && n[2] >= 0) {
          continue;
        }
      }
      const pts = q.tri ? [p0, p1, p3] : [p0, p1, p2, p3];
      let sumZ = 0;
      for (const p of pts) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
        sumZ += p.z;
      }
      // 面光照与染色乘数
      let shade = q.shade;
      if (shade === undefined || shade === null) {
        if (q.dir === "obj") {
          let n = q.normal || cross(q.du, q.dv);
          n = rotateAxis(n, "z", model.rotation[2] || 0);
          n = rotateAxis(n, "y", model.rotation[1] || 0);
          n = rotateAxis(n, "x", model.rotation[0] || 0);
          const len = Math.hypot(n[0], n[1], n[2]) || 1;
          const dot = (n[0] * 0.28 + n[1] * 0.62 + n[2] * 0.73) / len;
          shade = Math.round((0.55 + 0.45 * Math.max(0, Math.min(1, dot))) * 10) / 10;
        } else {
          shade = FACE_SHADE[q.dir] ?? 0.8;
        }
      }
      const tint = model.tints && q.tintIndex >= 0 && model.tints[q.tintIndex] ? model.tints[q.tintIndex] : null;
      const mulR = shade * (tint ? tint[0] / 255 : 1);
      const mulG = shade * (tint ? tint[1] / 255 : 1);
      const mulB = shade * (tint ? tint[2] / 255 : 1);
      const uvs = q.tri ? q.uv3 : quadCornerUvs(q.uv, q.faceRotation);
      faces.push({ q, tex, pts, uvs, mulR, mulG, mulB, depth: sumZ / pts.length });
    }
    if (!faces.length) return null;

    const boxW = Math.max(1e-6, maxX - minX);
    const boxH = Math.max(1e-6, maxY - minY);
    const fit = (W * 0.92) / Math.max(boxW, boxH);
    const offX = W / 2 - ((minX + maxX) / 2) * fit;
    const offY = H / 2 - ((minY + maxY) / 2) * fit;

    const img = {
      W, H,
      buf: new Float32Array(W * H * 4),
      zbuf: new Float32Array(W * H).fill(-Infinity),
    };
    const drawFace = (face, pass) => {
      const { q, tex, pts, uvs, mulR, mulG, mulB } = face;
      const vert = (i) => ({
        x: pts[i].x * fit + offX,
        y: pts[i].y * fit + offY,
        z: pts[i].z,
        u: uvs[i][0],
        v: uvs[i][1],
      });
      if (q.tri) {
        rasterizeTriangle(img, vert(0), vert(1), vert(2), tex, mulR, mulG, mulB, pass);
      } else {
        rasterizeTriangle(img, vert(0), vert(1), vert(2), tex, mulR, mulG, mulB, pass);
        rasterizeTriangle(img, vert(0), vert(2), vert(3), tex, mulR, mulG, mulB, pass);
      }
    };
    for (const face of faces) drawFace(face, 0);
    faces.sort((a, b) => a.depth - b.depth);
    for (const face of faces) drawFace(face, 1);

    // 降采样（预乘 alpha 均值）并输出 data URL
    const canvas = document.createElement("canvas");
    canvas.width = RENDER_SIZE;
    canvas.height = RENDER_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx || typeof ctx.createImageData !== "function" || typeof ctx.putImageData !== "function") return null;
    const out = ctx.createImageData(RENDER_SIZE, RENDER_SIZE);
    const od = out.data;
    const inv = 1 / (SS * SS);
    const buf = img.buf;
    for (let y = 0; y < RENDER_SIZE; y++) {
      for (let x = 0; x < RENDER_SIZE; x++) {
        let r = 0;
        let g = 0;
        let b = 0;
        let a = 0;
        for (let sy = 0; sy < SS; sy++) {
          for (let sx = 0; sx < SS; sx++) {
            const si = ((y * SS + sy) * W + (x * SS + sx)) * 4;
            r += buf[si];
            g += buf[si + 1];
            b += buf[si + 2];
            a += buf[si + 3];
          }
        }
        r *= inv;
        g *= inv;
        b *= inv;
        a *= inv;
        const oi = (y * RENDER_SIZE + x) * 4;
        if (a > 0.5) {
          od[oi] = Math.min(255, (r * 255) / a);
          od[oi + 1] = Math.min(255, (g * 255) / a);
          od[oi + 2] = Math.min(255, (b * 255) / a);
          od[oi + 3] = Math.round(a);
        }
      }
    }
    ctx.putImageData(out, 0, 0);
    return canvas.toDataURL("image/png");
  }

  function canUseRaster() {
    try {
      const cv = document.createElement("canvas");
      cv.width = 1;
      cv.height = 1;
      const c = cv.getContext && cv.getContext("2d");
      return !!(c && typeof c.createImageData === "function" && typeof c.putImageData === "function"
        && typeof c.getImageData === "function");
    } catch (error) {
      return false;
    }
  }

  async function renderQuads(quads, model, res) {
    if (!quads.length) return null;
    if (canUseRaster()) {
      const url = await renderQuadsRaster(quads, model, res);
      if (url) return url;
    }
    return renderQuadsPainter(quads, model, res);
  }

  // ----------------------------------------------- 统一投影 + 画家算法 + 仿射贴图
  // （不支持 ImageData 的最小测试 mock 环境回退路径；正常浏览器/Node canvas 走上面的光栅化）
  // quads: [{ corner, du, dv, uv:[0..1], dir, ref, rotation }]
  // model: { rotation:[rx,ry,rz], guiScale:[sx,sy,sz] }
  async function renderQuadsPainter(quads, model, res) {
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

  // ------------------------------------------------------------------ 物品 NBT 变体
  function nbtNum(v) {
    if (v && typeof v === "object" && v.__snbt === "number") {
      const n = Number(v.value);
      return Number.isFinite(n) ? n : null;
    }
    if (typeof v === "number") return Number.isFinite(v) ? v : null;
    if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
    return null;
  }

  function nbtPotionRef(nbt) {
    if (!nbt || typeof nbt !== "object") return "";
    let p = nbt.Potion ?? nbt.potion;
    if (!p && nbt["minecraft:potion_contents"] && typeof nbt["minecraft:potion_contents"] === "object") {
      p = nbt["minecraft:potion_contents"].potion ?? nbt["minecraft:potion_contents"].Potion;
    }
    return typeof p === "string" ? p.trim() : "";
  }

  // 附魔光效：物品带 Enchantments / StoredEnchantments（含 1.20.5+ components）时识别
  // 进度 JSON 里常见空标记 Enchantments:[] / [{}]（实际无附魔），不能误判为附魔物品
  function hasEnchantments(nbt) {
    if (!nbt || typeof nbt !== "object") return false;
    const hasEntry = (list) => Array.isArray(list) && list.some((entry) => {
      if (entry == null) return false;
      return typeof entry === "object" ? Object.keys(entry).length > 0 : true;
    });
    for (const key of ["Enchantments", "StoredEnchantments", "enchantments", "stored_enchantments"]) {
      const v = nbt[key];
      if (!v) continue;
      if (Array.isArray(v)) {
        if (hasEntry(v)) return true;
      } else if (typeof v === "object") {
        if (v.__snbt === "typed_array") {
          if (hasEntry(v.value)) return true;
        } else if (Object.keys(v).length) {
          if (!Array.isArray(v.value) || hasEntry(v.value)) return true;
        }
      }
    }
    for (const key of ["minecraft:enchantments", "minecraft:stored_enchantments"]) {
      const c = nbt[key];
      if (!c || typeof c !== "object") continue;
      if (Array.isArray(c)) {
        if (hasEntry(c)) return true;
      } else if (c.levels && typeof c.levels === "object" && Object.keys(c.levels).length) {
        return true;
      } else if (c.show_in_tooltip !== undefined || Object.keys(c).some((k) => k !== "levels")) {
        return true;
      }
    }
    return false;
  }

  // 仅包含影响图标外观的 NBT 字段，作为渲染缓存 key（Name/Lore 等不影响缓存的字段忽略）
  function iconNbtSignature(nbt) {
    if (!nbt || typeof nbt !== "object") return "";
    const parts = [];
    const push = (label, val) => {
      if (val !== undefined && val !== null && val !== "") parts.push(`${label}=${val}`);
    };
    push("potion", nbtPotionRef(nbt));
    push("custom", nbtNum(nbt.CustomPotionColor ?? nbt.custom_potion_color));
    const displayColor = nbt.display && typeof nbt.display === "object" ? nbtNum(nbt.display.color) : null;
    push("color", displayColor);
    push("tagColor", nbtNum(nbt.color));
    if (nbt.EntityTag && typeof nbt.EntityTag === "object" && typeof nbt.EntityTag.id === "string") {
      push("entity", nbt.EntityTag.id);
    }
    if (typeof nbt.gem === "string" && nbt.gem.trim()) push("gem", nbt.gem.trim().toLowerCase());
    if (typeof nbt.cocktail === "string" && nbt.cocktail.trim()) push("cocktail", nbt.cocktail.trim().toLowerCase());
    if (typeof nbt.woodType === "string" && nbt.woodType) push("wood", nbt.woodType.toLowerCase());
    // ydtwo 魂光灯：NBT Souls>0 时图标切换为 full 变体
    const souls = nbt.Souls ?? (nbt.tag && nbt.tag.Souls);
    if (souls !== undefined && souls !== null) push("souls", nbtNum(souls));
    // 玩家头颅：SkullOwner 决定皮肤贴图，不同玩家需区分缓存
    const owner = nbt.SkullOwner ?? (nbt.tag && nbt.tag.SkullOwner);
    if (owner && typeof owner === "object") {
      const ownerName = typeof owner.Name === "string" ? owner.Name : (typeof owner.name === "string" ? owner.name : "");
      const idRaw = owner.Id ?? owner.id;
      let idStr = "";
      if (Array.isArray(idRaw)) idStr = idRaw.join(",");
      else if (idRaw && typeof idRaw === "object") idStr = Array.isArray(idRaw.value) ? idRaw.value.join(",") : String(idRaw.value ?? "");
      else if (idRaw != null) idStr = String(idRaw);
      push("skull", `${ownerName}|${idStr}`);
    }
    if (hasEnchantments(nbt)) parts.push("ench=1");
    return parts.join("&");
  }

  // 给已有图标叠加附魔紫光（source-atop 只覆盖已有像素，不污染透明背景）
  async function applyGlint(url) {
    if (!url || typeof document === "undefined") return url;
    const img = await new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = url;
    });
    if (!img) return url;
    const w = img.naturalWidth || img.width || RENDER_SIZE;
    const h = img.naturalHeight || img.height || RENDER_SIZE;
    try {
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const c = cv.getContext && cv.getContext("2d");
      if (!c) return url;
      c.imageSmoothingEnabled = false;
      c.drawImage(img, 0, 0, w, h);
      c.globalCompositeOperation = "source-atop";
      if (typeof c.createLinearGradient === "function") {
        const g = c.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "rgba(140, 70, 255, 0.26)");
        g.addColorStop(0.32, "rgba(215, 150, 255, 0.42)");
        g.addColorStop(0.5, "rgba(120, 55, 230, 0.20)");
        g.addColorStop(0.72, "rgba(190, 120, 255, 0.36)");
        g.addColorStop(1, "rgba(130, 60, 240, 0.24)");
        c.fillStyle = g;
      } else {
        c.fillStyle = "rgba(180, 110, 255, 0.3)";
      }
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "source-over";
      return cv.toDataURL("image/png");
    } catch (error) {
      return url;
    }
  }

  // 原版染料色（DyeColor 的 RGB），用于 Supplementaries 各色旗帜的布料染色
  const DYE_COLORS = {
    white: [249, 255, 254], orange: [249, 128, 29], magenta: [199, 78, 189], light_blue: [58, 179, 218],
    yellow: [254, 216, 61], lime: [128, 199, 31], pink: [243, 139, 170], gray: [71, 79, 82],
    light_gray: [157, 157, 151], cyan: [22, 156, 156], purple: [137, 50, 184], blue: [60, 68, 170],
    brown: [131, 84, 50], green: [94, 124, 22], red: [176, 46, 38], black: [29, 29, 33],
  };

  // Supplementaries 的罐子 / 笼子 / 旗帜物品模型都是 builtin/entity，由 BEWLR 渲染方块模型：
  // - 罐子：方块模型 jar_model（玻璃罐身 + 木塞）
  // - 笼子：方块模型 block/cage
  // - 旗帜：block/flag 的旗杆 + 按物品颜色染色的旗帜布面（entity/banner/flags/base）
  async function buildSupplementariesItemModel(name, res) {
    if (typeof res.modelData !== "function") return null;
    const itemData = await res.modelData("supplementaries", `item/${name}`);
    const itemGui = itemData && itemData.found && itemData.display && itemData.display.gui;
    if (name === "jar" || name === "cage") {
      const data = await res.modelData("supplementaries", name === "jar" ? "block/jar_model" : "block/cage");
      if (!data || !data.found || !Array.isArray(data.elements) || !data.elements.length) return null;
      const model = interpretModel({ ...data, display: itemGui ? { gui: itemGui } : data.display });
      return model ? { model } : null;
    }
    const flagMatch = /^flag_([a-z_]+)$/.exec(name);
    if (flagMatch) {
      const color = DYE_COLORS[flagMatch[1]] || DYE_COLORS.white;
      const pole = await res.modelData("supplementaries", "block/flag");
      if (!pole || !pole.found || !Array.isArray(pole.elements) || !pole.elements.length) return null;
      const cloth = {
        from: [9, 5, 7.9],
        to: [22, 15, 8.1],
        faces: {
          north: { uv: [0, 0, 12, 16], texture: "#flag", tintindex: 0 },
          south: { uv: [0, 0, 12, 16], texture: "#flag", tintindex: 0 },
        },
      };
      const model = interpretModel({
        found: true,
        builtin: "",
        elements: [...pole.elements, cloth],
        textures: { ...(pole.textures || {}), flag: "supplementaries:entity/banner/flags/base" },
        textureSize: [16, 16],
        display: itemGui ? { gui: itemGui } : pole.display,
        tints: { 0: color },
      });
      return model ? { model } : null;
    }
    return null;
  }

  // 原版箱子几何（资源包没有提供 3D 箱子物品模型时的兜底）
  const CHEST_FALLBACK_ELEMENTS = [
    { from: [1, 0, 1], to: [15, 10, 15], faces: { down: { texture: "#chest", uv: [3.5, 4.75, 7, 8.25], rotation: 180 }, north: { texture: "#chest", uv: [10.5, 8.25, 14, 10.75], rotation: 180 }, east: { texture: "#chest", uv: [0, 8.25, 3.5, 10.75], rotation: 180 }, south: { texture: "#chest", uv: [3.5, 8.25, 7, 10.75], rotation: 180 }, west: { texture: "#chest", uv: [7, 8.25, 10.5, 10.75], rotation: 180 } } },
    { from: [1, 10, 1], to: [15, 14, 15], faces: { up: { texture: "#chest", uv: [10.5, 0, 7, 3.5] }, north: { texture: "#chest", uv: [10.5, 3.75, 14, 4.75], rotation: 180 }, east: { texture: "#chest", uv: [0, 3.75, 3.5, 4.75], rotation: 180 }, south: { texture: "#chest", uv: [3.5, 3.75, 7, 4.75], rotation: 180 }, west: { texture: "#chest", uv: [7, 3.75, 10.5, 4.75], rotation: 180 } } },
    { from: [7, 7, 0], to: [9, 11, 1], faces: { down: { texture: "#chest", uv: [0.25, 0, 0.75, 0.25], rotation: 180 }, up: { texture: "#chest", uv: [0.75, 0, 1.25, 0.25], rotation: 180 }, north: { texture: "#chest", uv: [1, 0.25, 1.5, 1.25], rotation: 180 }, west: { texture: "#chest", uv: [0.75, 0.25, 1, 1.25], rotation: 180 }, east: { texture: "#chest", uv: [0, 0.25, 0.25, 1.25], rotation: 180 } } },
  ];

  // 把 ModelPart 的 box（像素坐标）转换成模型 JSON 的 element；
  // 面 UV 按 Minecraft ModelPart 的展开布局切分，并换算到 0..16 的 UV 空间。
  // uvMul 可为单个数（正方形贴图）或 [uMul, vMul]（如 64x32 的非正方形实体贴图）
  function modelPartBoxElement(from, to, texOffU, texOffV, uvMul, texture, extraFaces = null) {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const dz = to[2] - from[2];
    const uMul = Array.isArray(uvMul) ? uvMul[0] : uvMul;
    const vMul = Array.isArray(uvMul) ? uvMul[1] : uvMul;
    const rect = (px, py, pw, ph) => [
      (texOffU + px) * uMul,
      (texOffV + py) * vMul,
      (texOffU + px + pw) * uMul,
      (texOffV + py + ph) * vMul,
    ];
    const face = (uv) => ({ texture, uv, ...(extraFaces || {}) });
    return {
      from,
      to,
      faces: {
        up: face(rect(dz, 0, dx, dz)),
        down: face(rect(dz + dx, 0, dx, dz)),
        north: face(rect(dz, dz, dx, dy)),
        south: face(rect(dz + dx + dz, dz, dx, dy)),
        west: face(rect(0, dz, dz, dy)),
        east: face(rect(dz + dx, dz, dz, dy)),
      },
    };
  }

  // LandsofIcaria 亡灵头骨：RevenantSkullModel.createLayer()（128x128 贴图）的
  // head（texOffs 0,29，7x6x8）、jawUpper（53,55，5x1x6）与 jawLower（55,38，5x1x6）。
  // 贴图使用实体 CaptainRevenant 贴图；ModelPart 的 -Y 向上坐标已转换成图标模型空间。
  async function buildIcariaRevenantSkullModel(res) {
    const texKey = "landsoficaria:entity/captain_revenant";
    if (typeof res.has === "function" && !res.has(texKey)) return null;
    const uvMul = 16 / 128;
    // ModelPart 的 Y 向下为正：y0..y1（y0 在上、y1 在下）映射到元素空间
    // Y = 4.1 - y，使整体几何在 0..16 中垂直居中（中心约 8）。
    const box = (x0, y0, z0, x1, y1, z1, u, v) =>
      modelPartBoxElement([8 + x0, 4.1 - y1, 8 + z0], [8 + x1, 4.1 - y0, 8 + z1], u, v, uvMul, "#skull");
    const elements = [
      box(-3.5, -8, -4, 3.5, -2, 4, 0, 29),       // head
      box(-2.5, -2, -3.5, 2.5, -1, 2.5, 53, 55),  // jawUpper
      box(-2.5, -0.8, -3.3, 2.5, 0.2, 2.7, 55, 38), // jawLower
    ];
    const data = await res.modelData("landsoficaria", "item/revenant_skull");
    const itemGui = data && data.found && data.display?.gui ? data.display.gui : null;
    const gui = { ...BLOCK_GUI, ...(itemGui || {}) };
    const model = {
      elements,
      textures: { skull: texKey },
      rotation: Array.isArray(gui.rotation) ? gui.rotation : BLOCK_GUI.rotation,
      guiScale: Array.isArray(gui.scale) ? gui.scale : BLOCK_GUI.scale,
      tints: null,
    };
    return { quads: buildStandardQuads(model), model };
  }

  // Aquaculture 钓具箱：TackleBoxRenderer.createLayer()（64x32 贴图）的
  // base（texOffs 0,11，14x6x8）、lid（0,0，14x3x8）与挂在 lid 上的 handle（36,0，4x1x2）。
  async function buildTackleBoxItemModel(res) {
    const texKey = "aquaculture:entity/tileentity/tackle_box";
    if (typeof res.has === "function" && !res.has(texKey)) return null;
    const uvMul = [16 / 64, 16 / 32];
    // ModelPart 世界坐标：base x0..14 y12..18 z-4..4；lid y9..12；handle x5..9 y8..9 z-1..1。
    // 转成元素空间：X = 8 + (x - 7) + 1 = x + 2? 保持桶体居中并垂直放到 0..16 中心：
    // X = x + 1（0..14 -> 1..15）、Y = 21 - y（base 3..9、lid 9..12、handle 12..13）、Z = z + 8。
    const point = (x, y, z) => [x + 1, 21 - y, z + 8];
    const base = modelPartBoxElement(point(0, 18, -4), point(14, 12, 4), 0, 11, uvMul, "#box");
    const lid = modelPartBoxElement(point(0, 12, -4), point(14, 9, 4), 0, 0, uvMul, "#box");
    const handle = modelPartBoxElement(point(5, 9, -1), point(9, 8, 1), 36, 0, uvMul, "#box");
    const data = await res.modelData("aquaculture", "item/tackle_box");
    const itemGui = data && data.found && data.display?.gui ? data.display.gui : null;
    const model = interpretModel({
      found: true,
      builtin: "",
      elements: [base, lid, handle],
      textures: { box: texKey },
      display: itemGui ? { gui: itemGui } : undefined,
      tints: null,
    });
    return model ? { model, res } : null;
  }

  // NetherEx 的霰弹枪是 builtin/entity：物品 json 只有 display，几何写在
  // ShotgunFistModel / PumpChargeShotgunModel 的 ModelPart 里（实体模型坐标，64x64 贴图）。
  // JNEItemRenderer 渲染时先 translate(0.5,1.5,0.5)，再绕 X、Y 各转 180°，
  // 把实体像素坐标 (x,y,z) 映射到物品模型空间 (8-x, 24-y, 8+z)；
  // 三个轴都反向，因此 ModelPart.Cube 的 box UV 展开要按面重新对应（见各面 uv）。
  const NETHEREXP_GUNS = {
    shotgun_fist: {
      texture: "netherexp:entity/shotgun_fist/normal",
      // [x0, y0, z0, x1, y1, z1, texOffU, texOffV]（实体模型坐标，已含骨骼 offset）
      boxes: [
        [-3, 14, -5, 3, 20, 5, 0, 27],        // 枪身
        [-4, 13, 5, 4, 21, 8, 0, 49],         // 枪托
        [-3, 14, -6, 3, 17, 1, 0, 12],        // 上颚
        [-4, 9, -6, 4, 14, 1, 0, 0],          // 骷髅头
        [-3, 18, -6, 3, 22, 1, 26, 16],       // 下颚
        [-1, 20, 3, 1, 24, 5, 0, 43],         // 扳机
      ],
    },
    pump_charge_shotgun: {
      texture: "netherexp:entity/pump_charge_shotgun/pumps_0",
      boxes: [
        [-3, 14, -10, 3, 21, -2, 7, 36],           // 枪身
        [-4, 13, 5, 4, 22, 8, 0, 51],              // 枪托
        [-3, 14, -11, 3, 17, -3, 0, 12],           // 上颚
        [-4, 8, -11, 4, 14, -3, 32, 50],           // 骷髅头
        [-3, 18, -11, 3, 23, -3, 29, 16],          // 下颚
        [-1, 21, 2, 1, 26, 5, 22, 51],             // 扳机
        [-3.02, 13.98, -2, 2.98, 20.98, 5, 38, 36], // 泵动前托
      ],
    },
  };

  async function buildNetherexpGunModel(name, res) {
    const def = NETHEREXP_GUNS[name];
    if (!def) return null;
    if (typeof res.has === "function" && !res.has(def.texture)) return null;
    const elements = def.boxes.map(([x0, y0, z0, x1, y1, z1, u, v]) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const dz = z1 - z0;
      const face = (a, b, c, d) => ({ texture: "#gun", uv: [a, b, c, d] });
      return {
        from: [8 - x1, 24 - y1, 8 + z0],
        to: [8 - x0, 24 - y0, 8 + z1],
        faces: {
          up: face(u + dz + dx, v + dz, u + dz, v),
          down: face(u + dz + 2 * dx, v, u + dz + dx, v + dz),
          north: face(u + dz, v + dz, u + dz + dx, v + dz + dy),
          south: face(u + dz + dx + dz, v + dz, u + dz + dx + dz + dx, v + dz + dy),
          west: face(u + dz + dx, v + dz, u + dz + dx + dz, v + dz + dy),
          east: face(u, v + dz, u + dz, v + dz + dy),
        },
      };
    });
    // GUI 视角用物品模型 JSON 里作者调好的 display.gui（斜向展示枪口）
    const data = await res.modelData("netherexp", `item/${name}`);
    const itemGui = data && data.found && data.display && data.display.gui ? data.display.gui : null;
    const model = interpretModel({
      found: true,
      builtin: "",
      elements,
      textures: { gun: def.texture },
      textureSize: [64, 64],
      display: itemGui ? { gui: itemGui } : undefined,
      tints: null,
    });
    return model ? { model, res } : null;
  }

  // ---- 暮色森林奖杯（twilightforest:*_trophy） ----
  // 奖杯是 builtin/entity：物品 json 只有 display，GUI 图标由 ISTER 组合渲染：
  // 1) 先用底座圆盘平面贴图（trophy / trophy_minor / trophy_quest）垫底；
  // 2) 再按 TrophyTileEntityRenderer.render 的变换叠加各 Boss 的 TrophyModel 头部几何。
  // 这里把 ISTER 的 translate/rotate/scale 链与 ModelPart 骨骼变换预先算进顶点（像素空间），
  // 再交给统一光栅器渲染（模型 rotation 置 0，即正面正交视图）。
  const TROPHY_M4 = {
    id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    mul: (a, b) => {
      const r = new Array(16);
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + a[i * 4 + 3] * b[12 + j];
        }
      }
      return r;
    },
    T: (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z, 0, 0, 0, 1],
    // 方块单位的平移换算成像素（1 方块 = 16 像素）
    Tb: (x, y, z) => [1, 0, 0, x * 16, 0, 1, 0, y * 16, 0, 0, 1, z * 16, 0, 0, 0, 1],
    S: (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
    RX: (r) => { const c = Math.cos(r), s = Math.sin(r); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, 0, 0, 1]; },
    RY: (r) => { const c = Math.cos(r), s = Math.sin(r); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1]; },
    RZ: (r) => { const c = Math.cos(r), s = Math.sin(r); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    apply: (m, p) => [
      m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3],
      m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7],
      m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11],
    ],
  };
  const trophyRad = (deg) => (deg * Math.PI) / 180;

  // ModelPart.translateAndRotate：先平移，再依次绕 Z、Y、X 旋转（pose 里旋转用弧度）
  function trophyPartMatrix(pose) {
    const [x, y, z, rx, ry, rz] = pose || [0, 0, 0, 0, 0, 0];
    let m = TROPHY_M4.T(x || 0, y || 0, z || 0);
    if (rz) m = TROPHY_M4.mul(m, TROPHY_M4.RZ(rz));
    if (ry) m = TROPHY_M4.mul(m, TROPHY_M4.RY(ry));
    if (rx) m = TROPHY_M4.mul(m, TROPHY_M4.RX(rx));
    return m;
  }

  // 把一个 ModelPart 子树展开成 quads（盒体与 UV 按 ModelPart.Cube 的 box UV 规则）
  function emitTrophyPart(part, parentM, out, ctx) {
    const m = TROPHY_M4.mul(parentM, trophyPartMatrix(part.pose));
    const [tw, th] = ctx.size;
    for (const box of part.boxes || []) {
      const [bx, by, bz, dx, dy, dz, u, v, grow = 0, mirror = false] = box;
      const x0 = bx - grow, x1 = bx + dx + grow;
      const y0 = by - grow, y1 = by + dy + grow;
      const z0 = bz - grow, z1 = bz + dz + grow;
      // v7, v, v1, v2, v3, v4, v5, v6（实体模型坐标，Y 向下）
      const P = [
        [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
        [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
      ];
      // 每个面：顶点顺序与顶点对应的 UV（与 ModelPart.Cube / Polygon 一致）
      const faces = [
        [[5, 4, 0, 1], [[u + dz + dx, v], [u + dz, v], [u + dz, v + dz], [u + dz + dx, v + dz]]],                           // down (minY)
        [[2, 3, 7, 6], [[u + dz + 2 * dx, v + dz], [u + dz + dx, v + dz], [u + dz + dx, v], [u + dz + 2 * dx, v]]],          // up (maxY)
        [[0, 4, 7, 3], [[u + dz, v + dz], [u, v + dz], [u, v + dz + dy], [u + dz, v + dz + dy]]],                            // west (minX)
        [[1, 0, 3, 2], [[u + dz + dx, v + dz], [u + dz, v + dz], [u + dz, v + dz + dy], [u + dz + dx, v + dz + dy]]],        // north (minZ)
        [[5, 1, 2, 6], [[u + dz + dx + dz, v + dz], [u + dz + dx, v + dz], [u + dz + dx, v + dz + dy], [u + dz + dx + dz, v + dz + dy]]], // east (maxX)
        [[4, 5, 6, 7], [[u + dz + dx + dz + dx, v + dz], [u + dz + dx + dz, v + dz], [u + dz + dx + dz, v + dz + dy], [u + dz + dx + dz + dx, v + dz + dy]]], // south (maxZ)
      ];
      for (const [idx, uvs] of faces) {
        const c0 = TROPHY_M4.apply(m, P[idx[0]]);
        const c1 = TROPHY_M4.apply(m, P[idx[1]]);
        const c3 = TROPHY_M4.apply(m, P[idx[3]]);
        let u1 = uvs[0][0];
        let u2 = uvs[2][0];
        // mirror：Cube 交换 minX/maxX，等效于几何不变、该面 U 方向镜像（交换 u1/u2）
        if (mirror) { const t = u1; u1 = u2; u2 = t; }
        out.push({
          corner: c0,
          du: [c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]],
          dv: [c3[0] - c0[0], c3[1] - c0[1], c3[2] - c0[2]],
          uv: [u1 / tw, uvs[0][1] / th, u2 / tw, uvs[2][1] / th],
          dir: "obj",
          ref: ctx.ref,
          outward: true,
        });
      }
    }
    for (const kid of part.kids || []) emitTrophyPart(kid, m, out, ctx);
  }

  // 雪女王王冠的尖刺（makeFrontCrown / makeSideCrown 共用）
  function snowCrownSpikes(depth, angleDeg, tilt) {
    const xRot = (angleDeg * 1.5 * Math.PI) / 180;
    const xRot2 = (angleDeg * Math.PI) / 180;
    return [
      { pose: [0, 0, 0, xRot, 0, 0], boxes: [[-0.5, -3.5, depth, 1, 4, 1, 48, 27]] },
      { pose: [-2.5, 0, 0, xRot2, 0, -tilt], boxes: [[-0.5, -2.5, depth, 1, 3, 1, 52, 28]] },
      { pose: [2.5, 0, 0, xRot2, 0, tilt], boxes: [[-0.5, -2.5, depth, 1, 3, 1, 52, 28]] },
    ];
  }

  // 暮色恶魂的 9 条触手：TrophyTileEntityRenderer 里 setRotations(0) 的静态结果
  function urGhastTentacles() {
    const basePoses = [
      [4.5, 7.0, 4.5], [-4.5, 7.0, 4.5], [0, 7.0, 0], [5.5, 7.0, -4.5], [-5.5, 7.0, -4.5],
      [-7.5, 3.5, -1.0], [-7.5, -1.5, 3.5], [7.5, 3.5, -1.0], [7.5, -1.5, 3.5],
    ];
    const kids = [];
    for (let i = 0; i < 9; i++) {
      const time = (i * 9) / 2;
      const baseZ = 0.2 * Math.sin(time * 0.3 + i) + 0.4;
      const baseY = 0.4 * Math.sin(time * 0.3);
      const extZ = 0.2 + Math.sin(time * 0.3335) * 0.15;
      const tipZ = 0.1 + Math.sin(time * 0.4445) * 0.2;
      kids.push({
        pose: [basePoses[i][0], basePoses[i][1], basePoses[i][2], 0, baseY, baseZ],
        boxes: [[-1.5, 0, -1.5, 3.333, 5.333, 3.333, 0, 0]],
        kids: [{
          pose: [0, 6.66, 0, 0, 0, extZ],
          boxes: [[-1.5, -1.35, -1.5, 3.333, 6.66, 3.333, 0, 3]],
          kids: [{
            pose: [0, 4.0, 0, 0, 0, tipZ],
            boxes: [[-1.5, 1.3, -1.5, 3.333, 4.0, 3.333, 0, 9]],
          }],
        }],
      });
    }
    return kids;
  }

  const TROPHY_PI = Math.PI;
  // 盒体格式：[x, y, z, dx, dy, dz, texOffU, texOffV, grow?, mirror?]（ModelPart 实体坐标）
  // 数据来自 twilightforest 的 *TrophyModel.createHead() / *TrophyLegacyModel.create()；
  // 未启用 jappa 资源包（无 jappa_models.marker）时，Hydra / Minoshroom / SnowQueen / QuestRam 用 legacy 模型。
  const TWILIGHT_TROPHIES = {
    naga_trophy: {
      variant: "naga", disc: "item/trophy", texture: "model/nagahead", size: [64, 32],
      root: {
        pose: [0, -4, 0, 0, TROPHY_PI, 0],
        boxes: [[-8, -16, -8, 16, 16, 16, 0, 0]],
        kids: [{ pose: [0, 0, 0], boxes: [[-3, -3, -14, 6, 0, 6, 42, 0]] }],
      },
    },
    lich_trophy: {
      variant: "lich", disc: "item/trophy", texture: "model/twilightlich64", size: [64, 64],
      root: {
        pose: [0, -4, 0, 0, TROPHY_PI, 0],
        boxes: [[-4, -8, -4, 8, 8, 8, 0, 0]],
        // 王冠：head 的子部件，pivot 相对 head 再偏移 (0,-4,0)，盒体 grow 0.5
        kids: [{ pose: [0, -4, 0], boxes: [[-4, -8, -4, 8, 8, 8, 32, 0, 0.5]] }],
      },
    },
    hydra_trophy: {
      variant: "hydra", disc: "item/trophy", texture: "model/hydra4", size: [512, 256],
      root: {
        pose: [-16, 0, 0, 0, TROPHY_PI, 0],
        boxes: [
          [-16, -14, -16, 32, 24, 32, 272, 0],
          [-15, -2, -40, 30, 12, 24, 272, 56],
          [-15, 10, -4, 30, 8, 16, 272, 132],
          [-2, -30, 4, 4, 24, 24, 128, 200],
          [-12, 10, -33, 2, 5, 2, 272, 156],
          [10, 10, -33, 2, 5, 2, 272, 156],
          [-8, 9, -33, 16, 2, 2, 280, 156],
          [-10, 9, -29, 2, 2, 16, 280, 160],
          [8, 9, -29, 2, 2, 16, 280, 160],
        ],
        kids: [
          {
            // GUI 下 openMouthForTrophy(0.35)：下颚绕 Z 轴张开 0.35*1.0471976 弧度
            pose: [0, 10, -20, 0, 0, 0.35 * 1.0471976],
            boxes: [
              [-15, 0, -16, 30, 8, 32, 272, 92],
              [-10, -5, -15, 2, 5, 2, 272, 156],
              [8, -5, -15, 2, 5, 2, 272, 156],
              [-8, -1, -15, 16, 2, 2, 280, 156],
              [-10, -1, -9, 2, 2, 16, 280, 160],
              [8, -1, -9, 2, 2, 16, 280, 160],
            ],
          },
          { pose: [0, 0, -14, -0.5235988, 0, 0], boxes: [[-24, -48, 16, 48, 48, 4, 272, 200]] },
        ],
      },
    },
    ur_ghast_trophy: {
      variant: "ur_ghast", disc: "item/trophy", texture: "model/towerboss", size: [64, 32],
      root: { pose: [0, 8, 0, 0, TROPHY_PI, 0], boxes: [[-8, -8, -8, 16, 16, 16, 0, 0]], kids: urGhastTentacles() },
    },
    snow_queen_trophy: {
      variant: "snow_queen", disc: "item/trophy", texture: "model/snowqueen", size: [64, 32],
      root: {
        pose: [0, -4, 0, 0, TROPHY_PI, 0],
        boxes: [[-4, -8, -4, 8, 8, 8, 0, 0]],
        kids: [{
          pose: [0, 0, 0],
          kids: [
            { pose: [0, -6, -4], boxes: [[-4.5, -0.5, -0.5, 9, 1, 1, 28, 30]], kids: snowCrownSpikes(-1, 10, 0.17453279) },
            { pose: [0, -6, 4], boxes: [[-4.5, -0.5, -0.5, 9, 1, 1, 28, 30]], kids: snowCrownSpikes(0, -10, 0.17453279) },
            { pose: [-4, -6, 0, 0, 1.5707964, 0], boxes: [[-3.5, -0.5, -0.5, 7, 1, 1, 28, 28]], kids: snowCrownSpikes(-1, 10, 0.17453294) },
            { pose: [4, -6, 0, 0, 1.5707964, 0], boxes: [[-3.5, -0.5, -0.5, 7, 1, 1, 28, 28]], kids: snowCrownSpikes(0, -10, 0.17453294) },
          ],
        }],
      },
    },
    minoshroom_trophy: {
      variant: "minoshroom", disc: "item/trophy_minor", texture: "model/minoshroomtaur", size: [128, 32],
      root: {
        pose: [0, -6, -9, 0, TROPHY_PI, 0],
        boxes: [[-4, -8, -4, 8, 8, 8, 96, 16]],
        kids: [
          { pose: [0, -2, -4], boxes: [[-2, -1, -1, 4, 3, 1, 105, 28]] },
          {
            pose: [-2.5, -6.5, 0, 0, -0.43633235, 0.17453294],
            boxes: [[-5.5, -1.5, -1.5, 5, 3, 3, 0, 0]],
            kids: [{ pose: [-4.5, 0, 0, 0, -0.2617994, 0.7853982], boxes: [[-3.5, -1, -1, 3, 2, 2, 16, 0]] }],
          },
          {
            pose: [2.5, -6.5, 0, 0, 0.43633235, -0.17453294],
            boxes: [[0.5, -1.5, -1.5, 5, 3, 3, 0, 0, 0, true]],
            kids: [{ pose: [4.5, 0, 0, 0, 0.2617994, -0.7853982], boxes: [[0.5, -1, -1, 3, 2, 2, 16, 0]] }],
          },
        ],
      },
    },
    knight_phantom_trophy: {
      variant: "knight_phantom", disc: "item/trophy_minor", texture: "model/phantomskeleton", size: [64, 32],
      // 头盔用 armor/phantom_1 且 alpha=0.0625 在 cutout 下被丢弃，游戏内也不显示，故只渲染头骨
      root: { pose: [0, -4, 0, 0, TROPHY_PI, 0], boxes: [[-4, -8, -4, 8, 8, 8, 0, 0]] },
    },
    alpha_yeti_trophy: {
      variant: "alpha_yeti", disc: "item/trophy_minor", texture: "model/yetialpha", size: [256, 128],
      root: {
        pose: [0, -6, 0, 0, TROPHY_PI, 0],
        boxes: [
          [-24, -24, -18, 48, 54, 36, 80, 0],
          [8, -20, -19.5, 12, 12, 2, 64, 0],
          [-17, -8, -19.5, 34, 29, 2, 121, 50],
          [-20, -20, -19.5, 12, 12, 2, 64, 0],
        ],
        kids: [
          {
            pose: [22, 6, -1, 0, 0.5236, 0.0873],
            boxes: [[1.6981, -10.9848, -5.1743, 10, 10, 10, 0, 108]],
            kids: [{ pose: [11, -2, 0, 0, 0.3491, 0.0873], boxes: [[0.4505, -7.9433, -4.3855, 18, 8, 8, 40, 108]] }],
          },
          {
            pose: [24, -4, -1, 0, 0.5236, -0.2618],
            boxes: [[0.8966, -10.8637, -4.4824, 10, 10, 10, 0, 108]],
            kids: [{ pose: [9, -1, 0, 0, 0.3491, -0.2618], boxes: [[2.5764, -8.5, -2.8753, 18, 8, 8, 40, 108]] }],
          },
          {
            pose: [24, -16, -1, 0, 0.5236, -0.6109],
            boxes: [[1.9869, -10.2766, -3.8528, 10, 10, 10, 0, 108]],
            kids: [{ pose: [8, -2, 0, 0, 0.3491, -0.6109], boxes: [[4.9031, -5.5443, -1.7225, 18, 8, 8, 40, 108]] }],
          },
          {
            pose: [-22, 6, -1, 0, -0.5236, -0.0873],
            boxes: [[-11.6981, -10.9848, -5.1743, 10, 10, 10, 0, 108, 0, true]],
            kids: [{ pose: [-11, -2, 0, 0, -0.3491, -0.0873], boxes: [[-18.4505, -7.9433, -4.3855, 18, 8, 8, 40, 108, 0, true]] }],
          },
          {
            pose: [-24, -4, -1, 0, -0.5236, 0.2618],
            boxes: [[-10.8966, -10.8637, -4.4824, 10, 10, 10, 0, 108, 0, true]],
            kids: [{ pose: [-9, -1, 0, 0, -0.3491, 0.2618], boxes: [[-20.5764, -8.5, -2.8753, 18, 8, 8, 40, 108, 0, true]] }],
          },
          {
            pose: [-24, -16, -1, 0, -0.5236, 0.6109],
            boxes: [[-11.9869, -10.2766, -3.8528, 10, 10, 10, 0, 108, 0, true]],
            kids: [{ pose: [-8, -2, 0, 0, -0.3491, 0.6109], boxes: [[-22.9031, -5.5443, -1.7225, 18, 8, 8, 40, 108, 0, true]] }],
          },
        ],
      },
    },
    quest_ram_trophy: {
      variant: "quest_ram", disc: "item/trophy_quest", texture: "model/questram", size: [128, 128],
      root: {
        pose: [0, -4, 0, 0, TROPHY_PI, 0],
        boxes: [
          [-6, -4.5, -7, 12, 9, 15, 0, 70],
          [5, -9, 1, 4, 4, 6, 0, 94],
          [7, -8, 6, 3, 4, 4, 20, 96],
          [8, -6, 8, 3, 6, 3, 34, 95],
          [9.5, -2, 6, 3, 3, 3, 46, 98],
          [11, 0, 1, 3, 3, 6, 58, 95],
          [12, -4, -1, 3, 6, 3, 76, 95],
          [13, -6, 1, 3, 3, 4, 88, 97],
          [-9, -9, 1, 4, 4, 6, 0, 94],
          [-10, -8, 6, 3, 4, 4, 20, 96],
          [-11, -6, 8, 3, 6, 3, 34, 95],
          [-12.5, -2, 6, 3, 3, 3, 46, 98],
          [-14, 0, 1, 3, 3, 6, 58, 95],
          [-15, -4, -1, 3, 6, 3, 76, 95],
          [-16, -6, 1, 3, 3, 4, 88, 97],
        ],
        kids: [
          { pose: [0, -7, -1, 0.5235988, 0, 0], boxes: [[-5.5, -1, -6, 11, 9, 12, 54, 73]] },
        ],
      },
    },
  };

  // ISTER 的 GUI 变换链 + TrophyTileEntityRenderer.render 的变体缩放/平移
  function trophyHeadMatrix(variant, yAngleDeg = 45) {
    let m = TROPHY_M4.id();
    m = TROPHY_M4.mul(m, TROPHY_M4.Tb(0.5, 0.5, 0.5));
    if (variant === "hydra" || variant === "quest_ram") m = TROPHY_M4.mul(m, TROPHY_M4.S(0.9, 0.9, 0.9));
    m = TROPHY_M4.mul(m, TROPHY_M4.RX(trophyRad(30)));
    // ISTER 用 Axis.YN.rotationDegrees(angle)：绕 -Y 转 angle 等价于绕 +Y 转 -angle；
    // 关闭旋转时 angle=-45（等价 +45°），旋转时 angle=rotationTicker（每 tick +1°）
    m = TROPHY_M4.mul(m, TROPHY_M4.RY(trophyRad(yAngleDeg)));
    m = TROPHY_M4.mul(m, TROPHY_M4.Tb(-0.5, -0.5, -0.5));
    m = TROPHY_M4.mul(m, TROPHY_M4.Tb(0, 0.25, 0));
    if (variant === "ur_ghast") m = TROPHY_M4.mul(m, TROPHY_M4.Tb(0, 0.5, 0));
    if (variant === "alpha_yeti") m = TROPHY_M4.mul(m, TROPHY_M4.Tb(0, -0.15, 0));
    // TrophyTileEntityRenderer.render(null, 180, ..., GUI)
    m = TROPHY_M4.mul(m, TROPHY_M4.Tb(0.5, 0.01, 0.5));
    m = TROPHY_M4.mul(m, TROPHY_M4.S(-1, -1, 1));
    switch (variant) {
      case "hydra":
        m = TROPHY_M4.mul(m, TROPHY_M4.S(0.25, 0.25, 0.25));
        m = TROPHY_M4.mul(m, TROPHY_M4.Tb(1.0, -1.15, 0));
        break;
      case "naga":
        m = TROPHY_M4.mul(m, TROPHY_M4.S(0.5, 0.5, 0.5));
        m = TROPHY_M4.mul(m, TROPHY_M4.Tb(0, 0.25, 0));
        break;
      case "lich":
        m = TROPHY_M4.mul(m, TROPHY_M4.Tb(0, 0.25, 0));
        break;
      case "ur_ghast":
        m = TROPHY_M4.mul(m, TROPHY_M4.S(0.5, 0.5, 0.5));
        break;
      case "snow_queen":
        m = TROPHY_M4.mul(m, TROPHY_M4.Tb(0, 0.25, 0));
        break;
      case "minoshroom":
        m = TROPHY_M4.mul(m, TROPHY_M4.Tb(0, 0.12, 0.56));
        // MinoshroomTrophyLegacyModel.render 里的 translate(0, 0.25, 0)
        m = TROPHY_M4.mul(m, TROPHY_M4.Tb(0, 0.25, 0));
        break;
      case "knight_phantom":
        m = TROPHY_M4.mul(m, TROPHY_M4.Tb(0, 0.25, 0));
        break;
      case "alpha_yeti":
        m = TROPHY_M4.mul(m, TROPHY_M4.S(0.2, 0.2, 0.2));
        m = TROPHY_M4.mul(m, TROPHY_M4.Tb(0, -1.5, 0));
        break;
      case "quest_ram":
        m = TROPHY_M4.mul(m, TROPHY_M4.S(0.7, 0.7, 0.7));
        break;
    }
    return m;
  }

  async function buildTwilightTrophyModel(name, res, yAngleDeg = 45) {
    const def = TWILIGHT_TROPHIES[name];
    if (!def) return null;
    const texKey = `twilightforest:${def.texture}`;
    const discKey = `twilightforest:${def.disc}`;
    if (typeof res.has === "function" && (!res.has(texKey) || !res.has(discKey))) return null;
    const quads = [];
    // 底座圆盘：ISTER 先 translate(0.5, 0.5, -1.5) 再用平面物品模型渲染，
    // 平面在模型空间 z≈8 像素，最终落在 z=-24（头模型后方）并正对屏幕。
    quads.push({
      corner: [0, 16, -24],
      du: [16, 0, 0],
      dv: [0, -16, 0],
      uv: [0, 0, 1, 1],
      dir: "south",
      ref: { ns: "twilightforest", path: def.disc },
      shade: 1,
    });
    emitTrophyPart(def.root, trophyHeadMatrix(def.variant, yAngleDeg), quads, {
      ref: { ns: "twilightforest", path: def.texture },
      size: def.size,
    });
    const model = { rotation: [0, 0, 0], guiScale: [1, 1, 1], textureSize: [16, 16], tints: null };
    return { quads, model };
  }

  // 原版旗帜（builtin/entity）：按 BannerModel 的旗面 + 横杆 + 旗杆还原几何，
  // 旗面使用 entity/banner_base 并按染料颜色染色，旗杆与横杆保持木色。
  async function buildBannerItemModel(colorName, itemGui, res) {
    const color = DYE_COLORS[colorName] || DYE_COLORS.white;
    const shift = 8; // projectPoint 会减去模型中心 8，这里补回以保持旋转中心正确
    const s = (x, y, z) => [x + shift, y + shift, z + shift];
    const cloth = modelPartBoxElement(s(-10, -20, -2), s(10, 20, -1), 0, 0, 16 / 64, "#banner", { tintindex: 0 });
    const bar = modelPartBoxElement(s(-10, 20, -2.5), s(10, 22, -0.5), 0, 42, 16 / 64, "#banner");
    const pole = modelPartBoxElement(s(-1, -19, -1), s(1, 23, 1), 44, 0, 16 / 64, "#banner");
    const model = interpretModel({
      found: true,
      builtin: "",
      elements: [cloth, bar, pole],
      textures: { banner: "minecraft:entity/banner_base" },
      display: itemGui ? { gui: itemGui } : undefined,
      tints: { 0: color },
    });
    return model ? { model } : null;
  }

  // 多层贴图合成缓存（key = 基础贴图 + 覆盖层贴图），供精妙存储箱体这类
  // “木纹底图 + 等级装饰层”的实体贴图使用。
  const compositeTextureCache = new Map();
  async function composeTextureLayers(res, baseKey, overlayKey) {
    const cacheKey = `${baseKey}\u0001${overlayKey}`;
    if (compositeTextureCache.has(cacheKey)) return compositeTextureCache.get(cacheKey);
    const task = (async () => {
      if (typeof document === "undefined") return null;
      const base = await loadImage(res, baseKey);
      if (!base) return null;
      const w = base.naturalWidth || base.width || 0;
      const h = base.naturalHeight || base.height || 0;
      if (!w || !h) return null;
      const overlay = await loadImage(res, overlayKey);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext && canvas.getContext("2d");
      if (!ctx) return null;
      ctx.drawImage(base, 0, 0, w, h);
      if (overlay) ctx.drawImage(overlay, 0, 0, w, h);
      return typeof canvas.toDataURL === "function" ? canvas.toDataURL("image/png") : null;
    })();
    compositeTextureCache.set(cacheKey, task);
    return task;
  }

  // 为单次渲染注入合成贴图：其余贴图仍走原始资源索引
  function syntheticTextureRes(res, key, url) {
    return Object.create(res, {
      has: { value: (k) => (k === key ? true : (typeof res.has === "function" ? res.has(k) : true)) },
      displayUrl: { value: (k) => (k === key ? Promise.resolve(url) : res.displayUrl(k)) },
    });
  }

  // 按模组贴图布局解析箱体贴图：直接贴图，或“基础贴图 + 覆盖层”合成；
  // 支持原版、Lootr、精妙存储、Quark 变种箱子、Aquaculture 海神恩惠、Ars Nouveau 蕴木箱。
  async function resolveBewlrChestTexture(ns, name, nbt, res) {
    const has = (k) => (typeof res.has !== "function" ? true : res.has(k));
    if (ns === "minecraft") {
      if (name === "ender_chest") return { texture: "minecraft:entity/chest/ender" };
      if (name.includes("trapped")) return { texture: "minecraft:entity/chest/trapped" };
      if (name === "chest") return { texture: "minecraft:entity/chest/normal" };
      return null;
    }
    if (ns === "sophisticatedstorage" && /(?:^|_)chest$/.test(name)) {
      const tier = name === "chest" ? "wood" : name.slice(0, -"_chest".length);
      const rawWood = nbt && (nbt.woodType ?? nbt.WoodType ?? nbt.wood_type);
      const wood = String(rawWood || "oak").trim().toLowerCase() || "oak";
      const baseKey = `sophisticatedstorage:entity/chest/${wood}`;
      const overlayKey = `sophisticatedstorage:entity/chest/${tier}_tier`;
      if (has(baseKey) && has(overlayKey)) return { composite: [baseKey, overlayKey] };
      return null;
    }
    if (ns === "quark" && /(?:^|_)chest$/.test(name)) {
      let variant = name;
      let suffix = "normal";
      if (variant.endsWith("_trapped_chest")) {
        variant = variant.slice(0, -"_trapped_chest".length);
        suffix = "trap";
      } else if (variant.endsWith("_chest")) {
        variant = variant.slice(0, -"_chest".length);
      } else {
        return null;
      }
      let prefix = "";
      if (variant.startsWith("lootr_")) {
        variant = variant.slice("lootr_".length);
        prefix = "lootr_";
      }
      const texKey = `quark:quark_variant_chests/${variant}/${prefix}${suffix}`;
      return has(texKey) ? { texture: texKey } : null;
    }
    if (ns === "iron_ender_chests" && /(?:^|_)ender_chest$/.test(name)) {
      // 贴图在 textures/entity/chest/<材质>.png（64x64，与原版箱体模型布局一致）
      const mat = name.slice(0, -"_ender_chest".length).replace(/^_+/, "");
      const texKey = `iron_ender_chests:entity/chest/${mat || "iron"}`;
      return has(texKey) ? { texture: texKey } : null;
    }
    if (ns === "aquaculture" && name === "neptunes_bounty") {
      const texKey = "aquaculture:entity/tileentity/neptunes_bounty";
      return has(texKey) ? { texture: texKey } : null;
    }
    if (ns === "ars_nouveau" && /(?:^|_)chest$/.test(name)) {
      const variant = name === "chest" ? "archwood" : name.slice(0, -"_chest".length);
      for (const k of [`ars_nouveau:model/chest/${variant}/${variant}`, `ars_nouveau:model/chest/${variant}`]) {
        if (has(k)) return { texture: k };
      }
      return null;
    }
    const candidates = [];
    if (name.includes("trapped")) candidates.push(`${ns}:chest_trapped`, `${ns}:block/chest_trapped`);
    candidates.push(`${ns}:chest`, `${ns}:block/chest`);
    for (const k of candidates) {
      if (has(k)) return { texture: k };
    }
    return null;
  }

  // 箱子类（builtin/entity）：模组箱子用对应贴图与原版箱体几何渲染
  async function buildBewlrChestItemModel(ns, name, itemData, itemGui, nbt, res) {
    const tex = await resolveBewlrChestTexture(ns, name, nbt, res);
    if (!tex) return null;
    let texKey = "";
    let renderRes = res;
    if (tex.composite) {
      const dataUrl = await composeTextureLayers(res, tex.composite[0], tex.composite[1]);
      if (!dataUrl) return null;
      texKey = `${ns}:__chest_composite_${tex.composite[0].split("/").pop()}_${tex.composite[1].split("/").pop()}`;
      renderRes = syntheticTextureRes(res, texKey, dataUrl);
    } else {
      texKey = tex.texture;
      if (typeof res.has === "function" && !res.has(texKey)) return null;
    }
    const base = await res.modelData("minecraft", "item/chest");
    const elements = base && base.found && Array.isArray(base.elements) && base.elements.length
      ? base.elements
      : CHEST_FALLBACK_ELEMENTS;
    const baseGui = base && base.display && base.display.gui ? base.display.gui : null;
    const model = interpretModel({
      found: true,
      builtin: "",
      elements,
      textures: { ...((base && base.textures) || {}), chest: texKey },
      textureSize: (base && base.textureSize) || [16, 16],
      display: baseGui ? { gui: baseGui } : itemGui ? { gui: itemGui } : (base && base.display) || (itemData && itemData.display),
    });
    return model ? { model, res: renderRes } : null;
  }

  // FramedBlocks 的 Framed Chest 在运行时由 FramedChestModel 把整块伪装方块裁成
  // 高 14 像素的箱体并保留锁扣；物品模型文件里只写了锁扣，这里补回默认框架箱体。
  async function buildFramedChestItemModel(ns, name, res) {
    if (ns !== "framedblocks" || name !== "framed_chest") return null;
    const has = (k) => (typeof res.has !== "function" ? true : res.has(k));
    const lockKey = "framedblocks:block/framed_chest_lock";
    const camoKey = "framedblocks:block/framed_block";
    if (!has(lockKey) || !has(camoKey)) return null;
    const itemData = await res.modelData(ns, "item/framed_chest");
    if (!itemData || !itemData.found) return null;
    const lockEl = Array.isArray(itemData.elements)
      ? itemData.elements.find((el) => el && el.from && el.to && el.from[0] === 7 && el.from[1] === 7)
      : null;
    const fullUv = [0, 0, 16, 16];
    const face = { texture: "#camo", uv: fullUv };
    const body = {
      from: [1, 0, 1],
      to: [15, 14, 15],
      faces: { down: { ...face }, up: { ...face }, north: { ...face }, south: { ...face }, west: { ...face }, east: { ...face } },
    };
    const lock = lockEl || {
      from: [7, 7, 0],
      to: [9, 11, 1],
      faces: {
        north: { uv: [2, 2, 4, 6], texture: "#0" },
        east: { uv: [0, 2, 1, 6], texture: "#0" },
        south: { uv: [2, 2, 4, 6], texture: "#0" },
        west: { uv: [0, 2, 1, 6], texture: "#0" },
        up: { uv: [2, 0, 4, 1], rotation: 180, texture: "#0" },
        down: { uv: [2, 0, 4, 1], rotation: 180, texture: "#0" },
      },
    };
    const base = await res.modelData("minecraft", "item/chest");
    const baseGui = base && base.display && base.display.gui
      ? base.display.gui
      : { rotation: [30, 225, 0], translation: [0, 0, 0], scale: [0.625, 0.625, 0.625] };
    const model = interpretModel({
      found: true,
      builtin: "",
      elements: [body, lock],
      textures: { 0: lockKey, camo: camoKey },
      textureSize: [16, 16],
      display: { gui: baseGui },
    });
    return model ? { model, res } : null;
  }

  // 通用 builtin/entity 物品中可还原静态几何的类型（箱子、原版旗帜）
  async function buildBewlrItemModel(ns, name, res, nbt = null) {
    if (typeof res.modelData !== "function") return null;
    const isBanner = ns === "minecraft" && /^[a-z_]+_banner$/.test(name);
    const isChest = /(?:^|_)chest$/.test(name) || (ns === "aquaculture" && name === "neptunes_bounty");
    if (!isBanner && !isChest) return null;
    const itemData = await res.modelData(ns, `item/${name}`);
    if (!itemData || !itemData.found) return null;
    if (!String(itemData.builtin || "").includes("builtin/entity")) return null;
    const itemGui = itemData.display && itemData.display.gui ? itemData.display.gui : null;
    if (isBanner) return buildBannerItemModel(name.slice(0, -"_banner".length), itemGui, res);
    return buildBewlrChestItemModel(ns, name, itemData, itemGui, nbt, res);
  }

  async function draw(itemId, nbt = null) {
    const res = root.MCResources;
    if (!res || !res.modelData) return null;
    if (typeof document === "undefined") return null;
    if (typeof res.itemAlias === "function") itemId = res.itemAlias(itemId);

    const colon = itemId.indexOf(":");
    const ns = (colon >= 0 ? itemId.slice(0, colon) : "minecraft").toLowerCase();
    const name = colon >= 0 ? itemId.slice(colon + 1) : itemId;
    const glint = hasEnchantments(nbt);
    const finish = async (url) => {
      if (!url) return null;
      return glint ? applyGlint(url) : url;
    };

    // 原版头颅由实体模型渲染（builtin/entity + particle: soul_sand），单独还原头盒
    if (ns === "minecraft" && SKULL_MODELS[name]) {
      const skull = await buildSkullModel(name, res, nbt);
      if (skull) {
        const url = await renderQuads(skull.quads, skull.model, res);
        if (url) return finish(url);
      }
    }
    // 盾牌（builtin/entity）还原 ShieldModel 的盾面 + 握把几何（原版与 HMAG 模组盾牌）
    if ((ns === "minecraft" && name === "shield") || (ns === "hmag" && /(?:^|_)shield$/.test(name))) {
      const shield = await buildShieldModel(ns, name, res);
      if (shield) {
        const url = await renderQuads(shield.quads, shield.model, res);
        if (url) return finish(url);
      }
    }
    // LandsofIcaria 头骨（builtin/entity，自定义 SkullModel 与实体贴图）
    if (ns === "landsoficaria" && name === "revenant_skull") {
      const skull = await buildIcariaRevenantSkullModel(res);
      if (skull) {
        const url = await renderQuads(skull.quads, skull.model, res);
        if (url) return finish(url);
      }
    }
    // Aquaculture 钓具箱（builtin/entity，TackleBoxRenderer 的 ModelPart 盒体）
    if (ns === "aquaculture" && name === "tackle_box") {
      const box = await buildTackleBoxItemModel(res);
      if (box) {
        box.model.__id = itemId;
        const quads = buildStandardQuads(box.model);
        applyItemTints(box.model, quads, itemId, res, nbt);
        const url = await renderQuads(quads, box.model, res);
        if (url) return finish(url);
      }
    }
    // NetherEx 霰弹枪（builtin/entity，几何来自 ShotgunFistModel / PumpChargeShotgunModel 的 ModelPart）
    if (ns === "netherexp" && NETHEREXP_GUNS[name]) {
      const gun = await buildNetherexpGunModel(name, res);
      if (gun) {
        gun.model.__id = itemId;
        const quads = buildStandardQuads(gun.model);
        applyItemTints(gun.model, quads, itemId, res, nbt);
        const url = await renderQuads(quads, gun.model, res);
        if (url) return finish(url);
      }
    }
    // 暮色森林奖杯（builtin/entity）：圆盘底座贴图 + 各 Boss 的 TrophyModel 头部。
    // 图标取游戏内关闭旋转（rotateTrophyHeadsGui=false）时的静止角度 -45°。
    if (ns === "twilightforest" && TWILIGHT_TROPHIES[name]) {
      const trophy = await buildTwilightTrophyModel(name, res);
      if (trophy) {
        const url = await renderQuads(trophy.quads, trophy.model, res);
        if (url) return finish(url);
      }
    }
    // Supplementaries 末影人头（builtin/entity，EndermanSkullModel 实体几何 + 自定义贴图）
    if (ns === "supplementaries" && name === "enderman_head") {
      const skull = await buildSupplementariesEndermanHeadModel(res);
      if (skull) {
        const url = await renderQuads(skull.quads, skull.model, res);
        if (url) return finish(url);
      }
    }
    // Supplementaries 罐子/笼子/旗帜（builtin/entity）还原其方块模型/BEWLR 几何
    if (ns === "supplementaries") {
      const built = await buildSupplementariesItemModel(name, res);
      if (built) {
        built.model.__id = itemId;
        const quads = buildStandardQuads(built.model);
        applyItemTints(built.model, quads, itemId, res, nbt);
        const url = await renderQuads(quads, built.model, res);
        if (url) return finish(url);
      }
    }
    // FramedBlocks 伪装箱子：补回被运行时模型裁剪掉的默认框架箱体
    const framedChest = await buildFramedChestItemModel(ns, name, res);
    if (framedChest) {
      framedChest.model.__id = itemId;
      const quads = buildStandardQuads(framedChest.model);
      applyItemTints(framedChest.model, quads, itemId, res, nbt);
      const url = await renderQuads(quads, framedChest.model, framedChest.res || res);
      if (url) return finish(url);
    }
    // 通用 builtin/entity 容器与旗帜：Lootr / 精妙存储 / Quark 等箱子、原版彩色旗帜
    const bewlrBuilt = await buildBewlrItemModel(ns, name, res, nbt);
    if (bewlrBuilt) {
      bewlrBuilt.model.__id = itemId;
      const quads = buildStandardQuads(bewlrBuilt.model);
      applyItemTints(bewlrBuilt.model, quads, itemId, res, nbt);
      const url = await renderQuads(quads, bewlrBuilt.model, bewlrBuilt.res || res);
      if (url) return finish(url);
    }

    let model = null;
    let objBuilt = null;
    let itemGui = null;
    let entityItem = false;
    // NBT 指定模型的物品（如 Apotheosis 宝石的 gem 字段）优先读取对应模型，再回退普通 item/block 模型
    const modelCandidates = [];
    const modelOverride = typeof res.itemModelOverride === "function" ? res.itemModelOverride(itemId, nbt) : null;
    if (modelOverride) modelCandidates.push({ dir: "item", ns: modelOverride.ns, path: modelOverride.path });
    for (const dir of ["item", "block"]) modelCandidates.push({ dir, ns, path: `${dir}/${name}` });
    for (const candidate of modelCandidates) {
      const dir = candidate.dir;
      const data = await res.modelData(candidate.ns, candidate.path);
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
        const built = await buildBarrelModel(ns, data, res, nbt);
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
      // 物品自身的模型存在（builtin/entity、item/generated、item/handheld 等）时，按游戏规则
      // 它就是物品的最终模型，不能再拿同名 block 模型去画 3D：
      // builtin/entity 的方块模型往往是无关方块（如 cataclysm 祭坛的黑石底座），
      // item/generated 的方块模型则会误画蛋糕/火把/灯笼。自定义 loader 失败时才继续看 block。
      if (dir === "item" && data.found) {
        const loader = String(data.loader || "");
        if (loader && loader !== "sophisticatedbackpacks:backpack" && loader !== "forge:composite"
          && loader !== "sophisticatedstorage:barrel" && loader !== "sophisticatedstorage:limited_barrel"
          && loader !== "forge:obj" && loader !== "forge:item_layers") {
          // 没有静态几何/贴图可用的特殊 loader（如 bloodmagic:loader_holding 是代码生成的书模型），
          // 不硬造近似几何：记录诊断后交给平面贴图路径
          diagnostics.unsupportedLoaders.add(loader);
        }
        if (entityItem) break;
        if (loader !== "sophisticatedbackpacks:backpack" && loader !== "forge:composite" && loader !== "sophisticatedstorage:barrel" && loader !== "sophisticatedstorage:limited_barrel" && loader !== "forge:obj") break;
      }
    }

    // GeckoLib / Bedrock 动态模型：builtin/entity 物品，以及模型本身是生成平面图标、
    // 但模组提供了同名 geo 的物品（如 mowziesmobs 的面具/护手，游戏内实际由自定义渲染器画 3D）。
    // MCreator GeckoLib 模组的展示实体 geo 也会与物品同名（如 more_critters:critter_atlas / ooze_rod），
    // 这类模组把实体贴图放在 textures/entities/<name>.png，物品本身仍是 item/generated 平面贴图，
    // 不能拿实体 geo 当物品渲染器。
    const entityModelGeo = !entityItem && typeof res.has === "function" && typeof res.resolveKey === "function"
      && res.has(res.resolveKey(res.key(ns, `entities/${name}`)));
    if ((entityItem || !model) && !entityModelGeo && typeof res.geoData === "function") {
      let geo = await res.geoData(ns, name);
      let geoName = name;
      let geoOptions = null;
      // 模组物品名与 geo 文件名不一致的显式别名（如 Ars Nouveau 的剑/盾/法术弓）
      if (!geo || !geo.found) {
        const alias = GEO_ALIASES[`${ns}:${name}`];
        if (alias) {
          geo = await res.geoData(ns, alias.geo);
          geoName = alias.geo;
          if (geo && geo.found) geoOptions = { texKeys: alias.texKeys };
        }
      }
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
          if (url) return finish(url);
        }
      }
    }

    // builtin/entity 不再回退同名方块模型：床/祭坛/头颅等 BEWLR 物品与同名方块
    // 往往毫无关系（如 cataclysm 祭坛会错画成紫水晶块），无对应模型时交给平面/占位路径。

    if (model) {
      model.__id = itemId;
      const quads = objBuilt ? objBuilt.quads : buildStandardQuads(model);
      applyItemTints(model, quads, itemId, res, nbt);
      return finish(await renderQuads(quads, model, res));
    }

    // item/generated / forge:item_layers 多图层物品（layer0 在下、layer1 在上……）叠加合成并染色；
    // 单层但需要染色/附魔光效的平面物品也在这里出图，覆盖平面阶段的猜图结果
    if (typeof res.itemLayerSpecs === "function") {
      const specs = await res.itemLayerSpecs(itemId, nbt);
      if (Array.isArray(specs) && specs.length) {
        const tintCache = new Map();
        const imgs = [];
        let tinted = false;
        for (const spec of specs) {
          if (!spec || !spec.key) continue;
          let img = await loadImage(res, res.resolveKey(spec.key));
          if (!img) continue;
          if (spec.mask) {
            const maskImg = await loadImage(res, res.resolveKey(spec.mask));
            if (maskImg) img = maskedImage(img, maskImg);
          }
          if (spec.tint) {
            img = tintedImage(img, spec.tint, tintCache);
            tinted = true;
          }
          imgs.push(img);
        }
        if (imgs.length > 1 || (imgs.length === 1 && (tinted || glint))) {
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(...imgs.map((img) => img.width || 16)) || 16;
          canvas.height = Math.max(...imgs.map((img) => img.height || 16)) || 16;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.imageSmoothingEnabled = false;
            for (const img of imgs) ctx.drawImage(img, 0, 0);
            const out = canvas.toDataURL("image/png");
            return glint ? applyGlint(out) : out;
          }
        }
      }
    }
    return null;
  }

  /**
   * 渲染物品的 3D / 染色 / 附魔图标，返回 data URL；平面物品或无法渲染时返回 null。
   * nbt 可选（任务/奖励物品的 tag 解析结果），用于药水颜色、皮革染色、附魔光效以及木桶木种等变体。
   */
  function render(itemId, nbt = null) {
    const id = String(itemId || "").trim();
    if (!id) return Promise.resolve(null);
    const sig = iconNbtSignature(nbt);
    const key = sig ? `${id}\u0001${sig}` : id;
    if (cache.has(key)) return cache.get(key);
    const task = draw(id, nbt).catch(() => null);
    cache.set(key, task);
    return task;
  }

  function reset() {
    cache.clear();
    for (const set of Object.values(diagnostics)) set.clear();
  }

  root.MCModel3D = {
    render, reset, diagnostics, hasEnchantments,
    // 供离线单测模型解析细节（浏览器运行时不依赖）
    internals: { interpretModel, buildStandardQuads, computeUvBase, resolveTextureRef, parseObj, autoFaceUv, makeCrossElements, iconNbtSignature, hasEnchantments },
  };
})(typeof window !== "undefined" ? window : globalThis);
