# 图标与模型渲染

## 资源索引

- 索引来源：`mods/*.jar`、`resourcepacks/*.zip`、`config/paxi/resourcepacks`、`config/openloader/resources`、`kubejs/assets`、`kubejs/data` 以及版本自带的 jar；本地资源始终优先，`src/fallback_assets.js` 仅在本地缺失时为已移除模组的任务物品提供兜底模型与贴图，并内置 Forge 的流体桶模型（`forge:item/bucket`、`bucket_drip`）与液体遮罩贴图——Forge 本体资源在 `libraries/` 下，浏览器无法读取整合包父目录。
- 章节 `images` 按真实贴图渲染：坐标为贴图中心，尺寸按 FTB 规则换算，重叠时按 `order` 从小到大叠放并保留像素硬边。
- 物品贴图与模型严格按 `namespace:path` 查找，缺命名空间时补 `minecraft:`；仅任务装饰图等迁移遗留引用（如 `rad2:...` 实际在 `rad3` 下）会按路径兜底。
- 一体化 / 模块化 jar（如 `touhou_little_maid_spell` 的 `all.jar`）把真正带资源的 jar 打包在 `META-INF/` 下，索引时会读出内层 jar 递归扫描（最多两层、每个 jar 最多 8 个），否则这类模组的物品全部会变成占位。
- 打开整合包 / 按住 `Shift` 刷新时依次索引纹理、模组语言、物品标签与任务书文件，状态栏显示进度条、当前阶段与百分比。

## 平面图标

- 查找顺序：本地整合包贴图 → 物品模型实际引用的贴图 → 内置兜底资源（已移除模组物品 / 旧版物品 ID 别名，如 `ars_nouveau:mana_bloom_crop -> magebloom_crop`、Dungeons Gear 旧版护甲名）→ 在线原版材质（jsDelivr）→ 字母占位。
- 平面阶段只对 `item/generated` / `forge:item_layers` 按 `layer0/layer1/...` 叠层，并按原版 / 模组 ItemColor 规则染色；多层贴图包括刷怪蛋、药水、皮革装备、Aether 系植物等。
- Forge 的 `forge:fluid_container` 模组桶（如 `terramity:prism_solution_bucket`）按两层合成：桶身贴图 + 流体贴图用父模型的液体遮罩（`forge:item/mask/bucket_fluid*`）裁剪，液体形状与液滴和游戏内一致，而不是把流体贴图整张贴上去。
- Forge 的 `forge:separate_transforms` 分视角模型取 `perspectives.gui` 的父模型，并合并它自己写的贴图（如 `lethality` 的武器 GUI 专用图）；只跟 `base` 会拿到手持贴图。
- 带附魔 NBT 的物品会叠加循环流动的紫色附魔流光，任务节点、轮播与详情/奖励列表均生效。
- 带 `.mcmeta` 的动画贴图会按帧生成循环播放的 APNG（或裁出首帧静态图）。
- 进度（`advancement`）任务没有显式图标时，读取进度 JSON 的 `display.icon`；只有进度或图标缺失时才回退默认图标。
- 物品标签任务（`itemfilters:tag`）展开标签时只保留整合包中实际安装且可渲染的物品并轮流显示，未安装模组的兼容条目不会进入轮播。
- KubeJS 动态注册的物品没有静态模型时，会解析 `kubejs/startup_scripts` 的 `.texture()` 映射合成虚拟 `item/generated` 模型；`mark_*` 按 `rad3:misc/marks/<name>` 兜底。

## NBT 变体

- 药水 / 喷溅 / 滞留 / 药水箭按 `Potion` 效果取色，`CustomPotionColor` 优先，未收录的模组药水使用确定性配色；
- 皮革装备按 `display.color`，通用刷怪蛋按 `EntityTag.id`；
- 染色胶囊、药水护符与精妙存储木桶木种；
- 暮色森林微缩景观（`twilightforest:*_miniature_structure`）的草方块与草边（`tintindex 0`）按原版草色 `#91BD59` 染色；
- ydtwo 魂光灯（`ydtwo:wraithlight_lantern`）按 ISTER 的 GUI 平面模型显示：`NBT Souls > 0` 用 `item/wraithlight_lantern_full_flat`，否则用 `empty_flat`；
- Apotheosis 宝石按 `gem` 切换变体模型（如 `core/guardian` 显示绿色守护者宝石）；
- kitchenkarrot 鸡尾酒（`kitchenkarrot:cocktail`）按 `cocktail` 取对应酒品模型（`kitchenkarrot:cocktails/<名字>`），无 NBT 或未找到时回退 `unknown`，不同 NBT 的节点各自显示、不再共用同一图标与缓存。

## 3D 模型

- 有 `elements`、`builtin` 或自定义 loader 的模型交由 3D 渲染器，按 Blockbench / 原版语义解析 `elements/faces/uv/rotation`（支持 `rescale`、`inflate`、缺失 UV 推导、`texture_size` 规则；UV 默认按 16 空间解释，只有出现大于 16 且不超过 `texture_size` 的坐标才视为像素坐标模型，负 UV 如 `netherexp:treacherous_candle` 的烛芯属于 16 空间越界、按 clamp 处理）与 `display.gui` 视角。
- 使用 Z-buffer 软件光栅化逐像素渲染（2× 超采样、半透明按面深度混合、UV 越界 clamp-to-edge）。
- 已支持：
  - `block/cube*`、`orientable*`、`cross` 等内置父模型；
  - Forge OBJ（`v/vt/vn/usemtl`）、`forge:composite`；
  - 精妙存储木桶（普通桶与 1\~4 格限类桶，支持部件组合模型）与精妙背包；
  - GeckoLib geo（嵌套骨骼父链、`mirror`，物品名与 geo 文件名不一致时按别名映射，如 Ars Nouveau 的计时/旋转法术炮塔；物品模型是 `item/generated` 平面且模组把同名实体贴图放在 `textures/entities/<name>.png` 时视为展示实体 geo，不误当物品渲染器，如 More Critters 的 `critter_atlas` / `ooze_rod`）；
  - NetherEx 霰弹枪（`shotgun_fist` / `pump_charge_shotgun`：物品 json 是 `builtin/entity` 没有几何，按 `ShotgunFistModel` / `PumpChargeShotgunModel` 的 ModelPart 盒体与 box UV 规则还原，并复现 `JNEItemRenderer` 的 `(8-x, 24-y, 8+z)` 坐标映射与物品模型 `display.gui` 视角）；
  - 暮色森林奖杯（`twilightforest:*_trophy`：按 `ISTER` 的 GUI 组合渲染还原，底层是 `trophy` / `trophy_minor` / `trophy_quest` 圆盘贴图，上层是按 `TrophyTileEntityRenderer` 变换链与各 `*TrophyModel` / legacy 模型（Hydra、Minoshroom、SnowQueen、QuestRam）盒体还原的 Boss 头部，含 Lich 头 8³ + 王冠 `grow 0.5`、镜像角与触手静态姿态，朝向取游戏内关闭旋转（`rotateTrophyHeadsGui=false`）时的 -45° 静止角）；
  - 原版头颅 / 龙首 / 盾牌、HMAG 模组盾牌、LandsofIcaria 亡灵头骨、Supplementaries 末影人头（含发光眼睛叠层）；玩家头颅按 `SkullOwner` 解析皮肤地址（优先 `Properties.textures[0].Value` 的 base64 profile JSON 中的 `textures.SKIN.url`，其次 `CustomSkinLoaderInfo` 里的贴图 URL），经 `textures.minecraft.net` 拉取 64×64 皮肤贴图渲染对应玩家头部，拉取失败或没有皮肤信息时回退默认 Steve；玩家/僵尸头按 `SkullModel.createHumanoidHeadLayer` 渲染双层皮肤（头盒 `texOffs(0,0)` + 外层 `hat` 子层 `texOffs(32,0)`、`CubeDeformation(0.25)`，半透明像素混合）；
  - Supplementaries 罐子、笼子与各色旗帜；Lootr 箱子、精妙存储箱子（按 NBT `woodType` 与等级叠加木纹底图和装饰层）、Quark 变种箱子、Aquaculture 海神恩惠、Aquaculture 钓具箱、Ars Nouveau 蕴木箱、FramedBlocks 框架箱；
  - 原版各色旗帜（按染料色染色）；
  - 内置兜底资源中的 Dungeons Gear 等 2D/3D 物品模型。

## 占位与诊断

- 找不到贴图时显示带红色虚线描边和「!」角标的字母占位，悬停提示缺失的贴图。
- 顶栏「图标诊断」可查看：最终字母占位、平面未找到、缺失纹理、未知药水色 / 贴图多义、未染色物品、未支持的内置父模型 / loader、Geo/OBJ 问题、UV 越界与 3D 缺失纹理。

## 已知限制

- `clock` / `compass` 这类依赖模型 `overrides` 切换的图标默认显示基础帧。
- 未收录的模组药水使用按基础效果生成的确定性配色，并非从模组注册表实测。
- 以下情况仍显示为文字占位：所属模组已不在整合包内且没有内置兜底资源、整合包缺少贴图的自定义物品（如缺失封面的二/三阶 `mark_*`），以及未提供静态几何 / geo 的第三方 `builtin/entity` 特殊渲染器物品（如 Cataclysm 的部分自定义模型物品）。
