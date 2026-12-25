# 复生：Minecraft 基岩版生存附加包

[English](README.md) | 简体中文

《复生》让基岩版里的亡灵生物随月相变化。原本足以击杀僵尸的一击，有时会让它变成狂暴僵尸，继续战斗。

这个测试版包含僵尸、尸壳、溺尸和骷髅四种生物的狂暴形态。[僵尸的行为文件](resurge_behavior/entities/zombie.json)记录了不同月相下触发变身的概率。

## 安装测试版

1. 下载 [resurge-addon-v0.3.2.mcaddon](https://github.com/SanJerry007/Resurge-Minecraft-Bedrock-Edition-Addon/releases/download/beta/resurge-addon-v0.3.2.mcaddon)，用 Minecraft 基岩版打开。
2. 进入世界设置，在「行为包」和「资源包」中分别启用《复生》。

这个版本面向基岩版 1.20.0，在新版游戏里无法完整加载。当前分支的源码是 v0.4.0，需要基岩版 1.26.70，已在 1.26.71 专用服务器上加载验证。从 v0.4.0 起，追同一个目标的僵尸会组成小队，走不通时一起规划最快的路线，用自己背包里的方块挖开、铺路或垫高。月亮越亮，小队越大、配合越好。全部数值在 [config.js](resurge_behavior/scripts/config.js)。各类生物的具体改动见[版本说明](https://github.com/SanJerry007/Resurge-Minecraft-Bedrock-Edition-Addon/releases/tag/beta)。

## 基岩版生存附加包对比

| 附加包 | 生存玩法有什么变化 |
| --- | --- |
| [复生](resurge_behavior/entities/zombie.json) | 僵尸受到致命一击时可能变成狂暴形态，触发概率随月相变化。 |
| [Mutant Creatures Bedrock](https://www.curseforge.com/minecraft-bedrock/addons/mutant-creatures-addon) | 玩家可以酿造 Chemical X 药水，对生物使用后有机会让它变异。 |
| [Sols Apocalypse](https://www.curseforge.com/minecraft-bedrock/addons/sols-apocalypse) | 疫情随生存天数推进。玩家要抵御一波波感染者，被僵尸感染后可以使用解毒剂。 |

## 开发进度与未来规划

> 黑月是否嚎叫？
>
> 不在满月之时，
>
> 不在终末时刻，
>
> 不与火焰同行，
>
> **只在无月之时。**

| 篇章 | 计划内容 |
| --- | --- |
| 月神之怒（开发中） | 主世界的狂暴生物、死亡效果、装备和结构。 |
| 终末时刻 | 末地生物、遗迹和宝藏。 |
| 与火同行 | 月亮对下界的影响。 |
| 黑月诅咒 | 深暗之域的变化。 |

行为规则在[行为包](resurge_behavior/)中，模型和纹理在[资源包](resurge_resource/)中。旧的[开发记录](documentation/)列出了相对原版的改动。

## 维护文档

wiki 由程序从附加包生成，改了数值不用再手动改文档。

1. 修改行为包里的 JSON 或 [scripts/config.js](resurge_behavior/scripts/config.js)。
2. 先运行一次 `pip install markdown-it-py pillow`，再运行 `python tools/wiki.py`，打开 `site/index.html` 查看。如果某个页面引用的数值已经不存在，生成会停下并指出是哪一处。
3. 技能说明写在 [wiki/](wiki/) 里，数值用 `{{占位符}}` 引用。

跟进游戏新版本时，用 `python tools/vanilla.py diff` 列出原版自 [vanilla.json](vanilla.json) 记录的版本以来改了什么，再用 `python tools/vanilla.py update <标签>` 合并。

方块硬度数据来自 [EndstoneMC Bedrock Data](https://github.com/EndstoneMC/bedrock-data)（CC BY 4.0）。
