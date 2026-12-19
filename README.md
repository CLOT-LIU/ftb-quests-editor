# FTB Quests 任务书编辑器

纯静态 Chrome 工具，用于查看和编辑 Minecraft 1.20.1 / Forge 版 FTB Quests 的 `config/ftbquests/quests` SNBT 任务书。
界面按游戏内任务书的观感重做：深色任务书画布、网格、形状任务节点、真实物品图标、依赖线，以及游戏内样式的悬停任务详情。

## 使用

1. 用 Chrome 打开 `index.html`。
2. 想先看效果可以直接点「载入示例」。
3. 真实整合包推荐点「打开整合包」，选择 `versions` 下的整合包目录（例如 `...\.minecraft\versions\Roguelike Adventures and Dungeons 3`）：
   - 会自动索引 `mods/*.jar`、`resourcepacks/*.zip`、`kubejs/assets` 里的纹理；
   - 并自动载入 `config/ftbquests/quests` 的任务书。
4. 也可以点「打开文件夹」只载入 quests（此时章节装饰图和模组物品图标可能显示为占位）。
5. 左侧选章节，画布上拖动任务节点，右侧面板编辑属性。
6. 点「保存当前」或「保存全部」写回文件。
7. 游戏内或命令行改过任务后，点「刷新」（或按 F5）重新从磁盘读取任务书，保留纹理索引、当前章节、选中任务和缩放；按住 Shift 点击会连纹理一起重新索引（适合改了模组或材质包后修图标）。

如果 Chrome 禁止目录写入，可以用「导入文件」读取任务书；保存时会下载修改后的 `.snbt` 文件，需要手动替换原文件。

## 章节装饰图与模组图标

- 索引整合包后，章节里的 `images` 会按真实贴图渲染：坐标为贴图中心，尺寸按 FTB 的规则换算（元素宽 = 格数 × 格距 × 元素比例，任务节点与贴图使用同一比例，比例由主题的 `quest_spacing` 决定，默认 1），贴图整图拉伸并保留像素硬边。
- 多张贴图重叠时按 `order` 从小到大绘制，后画的盖住先画的，与游戏内一致（面板底图通常 `order: 0`，上面的内容图 `order: 1`）。
- 任务图标优先取本地整合包里的纹理（所以模组物品也能显示图标），本地没有才回退到在线原版材质，最后才是色块占位。
- 索引来源包括 `mods/*.jar`、`resourcepacks/*.zip`、`config/paxi/resourcepacks`、`config/openloader/resources`、`kubejs/assets`。
- 引用里的命名空间写错时会按纹理路径兜底匹配（例如任务书里写 `rad2:...` 而文件实际在 `rad3` 下）。
- 任务图标按游戏的方式找贴图：先按"物品名 = 贴图名"直接找；找不到时读取物品的模型文件（`models/item/<名称>.json`，沿 `parent` 链），用它实际引用的贴图，例如 `ars_nouveau:glyph_leap` 用的是 `item/leap`、`xpbook:xp_tome` 用的是 `item/xp_book`。
- 方块和带几何体的物品（如 `bountiful:bountyboard`、`simplehats:pighead`）会按模型文件画成等轴测 3D 图标，而不是平面贴图：支持 `block/cube` 系列内置模型、自定义 `elements`、元素旋转、`display.gui` 视角、面明暗与背面剔除。平面物品（`item/generated`）仍用贴图。
- 以下情况仍会显示为文字：所属模组已不在整合包里（任务书残留的物品 id）、整合包里没有对应贴图的自定义物品、以及用自定义模型加载器（没有 `elements`）渲染的物品（如 Sophisticated Storage 的桶）。
- 画布会把章节里的跳转链接（`quest_links`）画成节点，位置和大小按文件里的 `x / y / size`；链接自己没有图标时，使用被指向任务的图标，标题也取被指向任务的标题。单击链接节点只是选中，**双击**才会跳到目标任务所在的章节并选中它；拖动节点可以调整位置。
- 任务没有标题时，依次用副标题、第一个任务目标的标题，与游戏内的显示一致。

## 画布

- 任务节点按 `shape` 渲染成圆形 / 方形 / 圆角方形 / 菱形 / 六边形 / 八边形，颜色与选中状态参照游戏内任务书。
- 节点图标优先取任务的 `icon`，没有则取第一个任务条件里的物品。
- 依赖关系按 `dependencies` 画连线；`hide_dependency_lines` 时画虚线。
- 悬停任务会弹出游戏内样式的详情面板：标题、副标题、描述（解析 `&` 颜色代码）、任务条件与奖励列表。
- 双击空白处新建任务，拖动节点移动位置（按 0.25 格吸附），滚轮缩放，拖拽空白平移。

快捷键：`N` 新建任务，`Delete` 删除选中，`F` 适配画布，`Esc` 取消选中。「适配」会把任务节点、跳转链接和章节装饰图一起纳入范围，保证整章内容（含背景图）完整落在视野内。

## 支持范围

- 左侧章节栏按 `chapter_groups.snbt` 的 `chapter_groups` 分组展示：分组标题可点击折叠，组内章节缩进显示；未分组章节显示在根级。
- 解析章节、任务、任务依赖、装饰图像、章节分组和奖励表数量。
- 编辑章节标题 / 副标题 / 图标 / 分组 / 默认形状 / 排序 / 默认隐藏依赖线。
- 编辑任务标题 / 副标题 / 图标 / 坐标 / 大小 / 形状 / 描述 / 依赖 / 隐藏依赖线。
- 任务条件与奖励提供可读预览（物品图标 + 中文名 + 类型），底层仍用 SNBT 文本编辑，能保留未知字段。
- 支持 `1.0d`、`123L`、`0b` 等数字后缀和 `[I; ...]` typed array。

## 命令行（供 AI / 脚本制作任务）

`tools/quest-cli.js`（Node 22+，零依赖）可以直接读写整合包里的任务书，并用无头 Edge / Chrome 把编辑器画布截成 PNG，方便 AI 写完后自己检查排版。

```
node tools/quest-cli.js help
node tools/quest-cli.js list --pack "<整合包版本目录>"          # 列出章节；--pack 第一次给过后会记住
node tools/quest-cli.js show <章节>                               # 查看布局网格、任务坐标 / 条件 / 奖励 / 依赖
node tools/quest-cli.js add-quest --chapter <章节> --x 3 --y 2 --title "标题" ^
    --task "type=item,item=minecraft:oak_log,count=16" --reward "type=xp_levels,xp_levels=5" --preview
node tools/quest-cli.js preview <章节> --out <png> [--full]      # 截图，默认截画布，--full 截整个页面
```

其余写入命令：`add-chapter`、`add-task`、`add-reward`、`dep`、`move`。所有写入命令都会先把原文件备份到 `%LOCALAPPDATA%\ftb-quests-backups\<时间>\`，写入后回读校验。

## 说明

- 没载入整合包时，物品图标与中文名从在线 1.20.1 原版材质（jsDelivr）读取，离线则退回英文 ID 与色块占位。
- 保存会重新格式化 SNBT 文件（字段顺序与缩进可能与原文件不同），建议保存前保留 git diff。
