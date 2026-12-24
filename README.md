# FTB Quests 任务书编辑器

纯静态 Chrome 工具，用于查看和编辑 Minecraft 1.20.1 / Forge 版 FTB Quests 的 `config/ftbquests/quests` SNBT 任务书。
界面还原游戏内任务书的观感：深色画布、网格、形状任务节点、真实物品图标、依赖连线与悬停详情；无需构建，直接用 Chrome 打开 `index.html` 即可使用。

## 项目来源与致谢

本项目基于 [Jasons-impart/ftb-quests-editor](https://github.com/Jasons-impart/ftb-quests-editor) 初始版本开发，并在此基础上新增了资源索引、3D 模型与图标渲染、图形化条件/奖励编辑、界面优化、命令行工具及大量修复。

## 主要功能

- **任务书查看与编辑**：章节 / 分组浏览、任务节点拖拽、属性编辑、依赖连线与跳转链接。
- **图形化任务条件 / 奖励编辑**：像游戏内 FTB Quests 一样先选择类型（物品、击杀、进度、经验、自选奖励、命令等），再填写对应表单；内置物品搜索选择器和奖励表下拉框，不需要手写 SNBT。
- **真实图标渲染**：索引整合包中的贴图、模型、语言、物品标签与进度数据，支持平面贴图、多层染色、NBT 变体、附魔流光、动画贴图与 3D 模型。
- **多种图标兜底**：进度任务读取进度自身的显示图标；物品标签只保留已安装物品；找不到贴图时给出明确的缺失提示。
- **图标诊断**：顶栏「图标诊断」按钮汇总缺失贴图、未知药水色、未染色物品、未支持模型及 Geo/OBJ/UV 等问题。
- **命令行工具**：附带 `tools/quest-cli.js`，可供 AI 或脚本读写任务书并用无头浏览器截图检查排版。

## 快速开始

1. 用 Chrome 打开 `index.html`。
2. 想先看效果可点「载入示例」。
3. 编辑真实整合包时点「打开整合包」，选择 `versions` 下的整合包目录（如 `...\.minecraft\versions\Roguelike Adventures and Dungeons 3`）：
   - 自动索引 `mods/*.jar`、`resourcepacks/*.zip`、`kubejs/assets` 等来源的纹理与模型；
   - 自动载入 `config/ftbquests/quests` 下的任务书。
4. 也可以点「打开文件夹」只载入 `quests`（此时装饰图与模组图标可能显示为占位）。
5. 在左侧选择章节，在画布上编辑任务节点，在右侧面板修改属性。
6. 点「保存当前」或「保存全部」写回文件。
7. 游戏内或命令行改动任务书后，点「刷新」或按 `F5` 重新读取：保留纹理索引、当前章节、选中任务与缩放；按住 `Shift` 点击刷新会连纹理一起重新索引（适合更换模组或材质包后修复图标）。

如果 Chrome 禁止目录写入，可用「导入文件」读取任务书；保存时会下载修改后的 `.snbt` 文件，需要手动替换原文件。

## 项目结构

```
ftb-quests-editor/
├─ index.html              编辑器入口页面
├─ src/                    前端源码（纯静态，无构建步骤）
│  ├─ snbt.js              SNBT 解析与序列化
│  ├─ fallback_assets.js   内置兜底模型/贴图（已移除模组物品、Forge 流体桶与液体遮罩等）
│  ├─ resources.js         整合包资源索引（纹理/模型/语言/标签/进度）
│  ├─ model3d.js           模型解析与 3D 光栅化图标渲染
│  ├─ textanimator.js      文本排版与富文本效果
│  ├─ app.js               编辑器界面与交互逻辑
│  └─ style.css            界面样式
├─ tools/                  命令行工具与无头浏览器预览脚本
│  ├─ quest-cli.js         读写任务书与截图命令
│  └─ preview.js           本地预览服务与截图实现
├─ docs/                   本地分析与修复记录（已加入 .gitignore，不纳入版本库）
├─ README.md
└─ .gitignore
```

## 编辑任务条件与奖励

选中任务后，右侧属性面板的「任务条件」和「奖励」区域会列出已有条目：

- 点击任意条目或右侧的 ✎ 按钮即可打开表单编辑；点 × 删除条目。
- 点「＋ 添加任务条件」/「＋ 添加奖励」会先弹出类型选择面板（与游戏内 FTB 的添加界面类似）：
  - 任务条件：物品、勾选标记、进度、击杀实体、经验、进入维度、进入生物群系、发现结构、统计数值、到达坐标、观察、获取流体、Forge 能量、游戏阶段、Quests Additions 游戏时间、自定义等；
  - 奖励：物品、经验值、经验等级、选择奖励、随机奖励、战利品袋、全表奖励、命令、提示消息、进度、游戏阶段、自定义等。
- 表单会按类型显示对应字段（数量、NBT 匹配、消耗物品、命令内容、自动领取、全队奖励等），常用选项直接点选；其余选项、标题和图标放在「更多设置」中。
- 物品字段自带预览和「选择」按钮：可以按物品 ID 或中文名搜索整合包物品并点击选中，也可以直接手动输入 ID。
- 选择 / 随机 / 战利品 / 全表奖励会从任务书的 `reward_tables` 目录读取奖励表并生成下拉框，也支持手动输入 `table_id`。
- 编辑已有条目时，未改动的 NBT、ForgeCaps、Item Filters 与 `extraquests_options` 等字段会原样保留。
- 未预设的模组类型可以选择「其他 / 模组类型」手动填写类型 ID，并通过「高级：直接编辑 SNBT」补充字段；所有类型都保留这个高级入口。

## 界面与快捷键

- 顶栏只保留常用操作（打开、刷新、保存全部），保存当前章节、下载当前章节、导入文件夹文件和载入示例收进「更多」下拉菜单；有未保存修改时「保存全部」会显示文件数量并高亮，标签页标题前也会出现 `●`。
- 顶栏「专注」按钮可隐藏两侧栏，让画布铺满窗口，切换时保持当前视野中心不跳动；再次点击「退出专注」恢复。
- 右侧属性面板只显示当前选中对象的属性：未选中时显示章节属性，选中任务或跳转链接时只显示对应属性；点击顶部「章节属性」或按 `Esc` 可返回章节属性。「图标诊断」面板提供「返回属性」按钮。
- 左侧章节栏按 `chapter_groups.snbt` 分组展示，分组标题可点击折叠；搜索无结果时会显示提示。
- 任务节点按 `shape` 渲染为圆形 / 方形 / 圆角方形 / 菱形 / 六边形 / 八边形，颜色与选中状态参照游戏内。
- 悬停任务弹出游戏内样式详情：标题、副标题、描述（解析 `&` 颜色代码）、任务条件与奖励列表。
- 章节里的 `quest_links` 会画成节点，并叠加与游戏一致的角标：左下角是链接角标（`ftbquests:textures/gui/link.png`），右下角是锁角标（`ftbquests:textures/gui/quest_locked.png`，目标任务的依赖在编辑器里按未完成处理）。链接没有图标或标题时使用被指向任务的图标与标题，**双击**链接节点可跳转。
- 普通任务与游戏一致：填写了 `dependencies`（有前置依赖）的任务会在右下角显示锁角标，没有前置依赖的任务不显示。
- 选中跳转链接后，右侧面板既可编辑链接自身（目标任务 ID、标题、图标、坐标、大小、形状），也可点「打开目标任务」切到目标章节直接编辑任务属性。

| 操作      | 方式                               |
| ------- | -------------------------------- |
| 新建任务    | 双击空白处，或按 `N`                     |
| 删除选中    | `Delete`                         |
| 取消选中    | `Esc`                            |
| 适配画布    | `F`（同时纳入任务节点、跳转链接与章节装饰图）         |
| 刷新任务书   | `F5` 或点击「刷新」；`Shift` + 点击会重建纹理索引 |
| 保存全部    | `Ctrl+S` 或点击「保存全部」               |
| 移动节点    | 拖动任务节点，按 0.25 格吸附                |
| 缩放 / 平移 | 滚轮缩放；拖拽空白平移                      |

## 图标与模型渲染

### 资源索引

- 索引来源：`mods/*.jar`、`resourcepacks/*.zip`、`config/paxi/resourcepacks`、`config/openloader/resources`、`kubejs/assets`、`kubejs/data` 以及版本自带的 jar；本地资源始终优先，`src/fallback_assets.js` 仅在本地缺失时为已移除模组的任务物品提供兜底模型与贴图，并内置 Forge 的流体桶模型（`forge:item/bucket`、`bucket_drip`）与液体遮罩贴图——Forge 本体资源在 `libraries/` 下，浏览器无法读取整合包父目录。
- 章节 `images` 按真实贴图渲染：坐标为贴图中心，尺寸按 FTB 规则换算，重叠时按 `order` 从小到大叠放并保留像素硬边。
- 物品贴图与模型严格按 `namespace:path` 查找，缺命名空间时补 `minecraft:`；仅任务装饰图等迁移遗留引用（如 `rad2:...` 实际在 `rad3` 下）会按路径兜底。

### 物品图标

- 查找顺序：本地整合包贴图 → 物品模型实际引用的贴图 → 内置兜底资源（已移除模组物品 / 旧版物品 ID 别名，如 `ars_nouveau:mana_bloom_crop -> magebloom_crop`、Dungeons Gear 旧版护甲名）→ 在线原版材质（jsDelivr）→ 字母占位。
- 平面阶段只对 `item/generated` / `forge:item_layers` 按 `layer0/layer1/...` 叠层，并按原版 / 模组 ItemColor 规则染色；多层贴图包括刷怪蛋、药水、皮革装备、Aether 系植物等。
- Forge 的 `forge:fluid_container` 模组桶（如 `terramity:prism_solution_bucket`）按两层合成：桶身贴图 + 流体贴图用父模型的液体遮罩（`forge:item/mask/bucket_fluid*`）裁剪，液体形状与液滴和游戏内一致，而不是把流体贴图整张贴上去。
- NBT 变体（`tag` 或 1.20.5+ `components`）：
  - 药水 / 喷溅 / 滞留 / 药水箭按 `Potion` 效果取色，`CustomPotionColor` 优先，未收录的模组药水使用确定性配色；
  - 皮革装备按 `display.color`，通用刷怪蛋按 `EntityTag.id`；
  - 染色胶囊、药水护符与精妙存储木桶木种；
  - Apotheosis 宝石按 `gem` 切换变体模型（如 `core/guardian` 显示绿色守护者宝石）。
- 带附魔 NBT 的物品会叠加循环流动的紫色附魔流光，任务节点、轮播与详情/奖励列表均生效。
- 带 `.mcmeta` 的动画贴图会按帧生成循环播放的 APNG（或裁出首帧静态图）。
- 进度（`advancement`）任务没有显式图标时，读取进度 JSON 的 `display.icon`；只有进度或图标缺失时才回退默认图标。
- 物品标签任务（`itemfilters:tag`）展开标签时只保留整合包中实际安装且可渲染的物品并轮流显示，未安装模组的兼容条目不会进入轮播。
- KubeJS 动态注册的物品没有静态模型时，会解析 `kubejs/startup_scripts` 的 `.texture()` 映射合成虚拟 `item/generated` 模型；`mark_*` 按 `rad3:misc/marks/<name>` 兜底。

### 3D 模型

- 有 `elements`、`builtin` 或自定义 loader 的模型交由 3D 渲染器，按 Blockbench / 原版语义解析 `elements/faces/uv/rotation`（支持 `rescale`、`inflate`、缺失 UV 推导、`texture_size` 规则）与 `display.gui` 视角。
- 使用 Z-buffer 软件光栅化逐像素渲染（2× 超采样、半透明按面深度混合、UV 越界 clamp-to-edge）。
- 已支持：`block/cube*`、`orientable*`、`cross` 等内置父模型；Forge OBJ（`v/vt/vn/usemtl`）；`forge:composite`；精妙存储木桶（普通桶与 1\~4 格限类桶，支持部件组合模型）与精妙背包；GeckoLib geo（嵌套骨骼父链、`mirror`）；原版头颅 / 龙首 / 盾牌、HMAG 模组盾牌、LandsofIcaria 亡灵头骨、Supplementaries 末影人头（含发光眼睛叠层）；Supplementaries 罐子、笼子与各色旗帜；Lootr 箱子、精妙存储箱子（按 NBT `woodType` 与等级叠加木纹底图和装饰层）、Quark 变种箱子、Aquaculture 海神恩惠、Aquaculture 钓具箱、Ars Nouveau 蕴木箱、FramedBlocks 框架箱；原版各色旗帜（按染料色染色）；内置兜底资源中的 Dungeons Gear 等 2D/3D 物品模型。

### 占位与诊断

- 找不到贴图时显示带红色虚线描边和“!”角标的字母占位，悬停提示缺失的贴图。
- 顶栏「图标诊断」可查看：最终字母占位、平面未找到、缺失纹理、未知药水色 / 贴图多义、未染色物品、未支持的内置父模型 / loader、Geo/OBJ 问题、UV 越界与 3D 缺失纹理。

### 已知限制

- `clock` / `compass` 这类依赖模型 `overrides` 切换的图标默认显示基础帧。
- 未收录的模组药水使用按基础效果生成的确定性配色，并非从模组注册表实测。
- 以下情况仍显示为文字占位：所属模组已不在整合包内且没有内置兜底资源、整合包缺少贴图的自定义物品（如缺失封面的二/三阶 `mark_*`），以及未提供静态几何 / geo 的第三方 `builtin/entity` 特殊渲染器物品（如 Cataclysm 的部分自定义模型物品）。

## 编辑支持范围

- 解析章节、任务、任务依赖、章节装饰图、章节分组与奖励表数量。
- 编辑章节：标题、副标题、图标、分组、默认形状、排序、默认隐藏依赖线。
- 编辑任务：标题、副标题、图标、坐标、大小、形状、描述、依赖、隐藏依赖线。
- 任务条件与奖励提供可读预览（图标 + 名称 + 类型）与图形化表单编辑，表单未覆盖的字段可在高级 SNBT 中编辑，能保留未知字段。
- 支持 `1.0d`、`123L`、`0b` 等数字后缀与 `[I; ...]` typed array。
- 任务无标题时用第一个任务条件的标题兜底，与游戏内一致：物品条件显示物品名（数量大于 1 时带 `Nx` 前缀），其它条件显示类型名称（如“击杀实体”）；副标题不参与标题兜底。节点图标优先取任务 `icon`，否则取任务条件的图标。

## 命令行工具

`tools/quest-cli.js`（Node 22+，零依赖）可直接读写整合包任务书，并用无头 Edge / Chrome 截图预览。

```bash
node tools/quest-cli.js help
node tools/quest-cli.js list --pack "<整合包版本目录>"          # 列出章节；--pack 首次指定后会记住
node tools/quest-cli.js show <章节>                               # 查看布局网格、任务坐标/条件/奖励/依赖
node tools/quest-cli.js add-quest --chapter <章节> --x 3 --y 2 --title "标题" \
    --task "type=item,item=minecraft:oak_log,count=16" --reward "type=xp_levels,xp_levels=5" --preview
node tools/quest-cli.js preview <章节> --out <png> [--full]      # 截图，默认画布，--full 截整页
```

其余写入命令：`add-chapter`、`add-task`、`add-reward`、`dep`、`move`。所有写入命令都会先把原文件备份到 `%LOCALAPPDATA%\ftb-quests-backups\<时间>\`，写入后回读校验。

## 说明

- 未载入整合包时，物品图标与中文名从在线 1.20.1 原版资源读取；离线时退回英文 ID 与色块占位。
- 保存会重新格式化 SNBT 文件（字段顺序与缩进可能与原文件不同），建议保存前保留 git diff。
