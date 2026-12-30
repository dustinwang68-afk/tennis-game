# 制胜分

竖屏 3D 网球游戏：男子/女子巡回赛，250、500、1000 赛和大满贯。手机打开即玩：https://dustinwang68-afk.github.io/tennis-game/

纯静态网页，无需构建。本地运行：`python3 -m http.server`，再打开 `http://localhost:8000`。

- `data.js`：球员、场地、赛事、球路、球速和计分（调数值主要改这里）
- `gear.js`：球拍与球鞋
- `world.js`：球场与看台
- `gait.js`：真人步伐曲线（来自 CMU 动作捕捉库，脚本离线提取）
- `people.js`：球员骨骼与击球动作
- `game.js`：物理、操作和电脑对手
- `cal.js`：赛事日历，每年按需更新日期
- `body.js`：体力、疲劳与伤病
- `save.js`：存档码备份与恢复
- `rank.js`：世界排名与各站成绩
- `ui.js`：界面与赛事进程

素材授权见 `CREDITS.txt`。
