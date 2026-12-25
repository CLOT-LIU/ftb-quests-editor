# 命令行工具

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
