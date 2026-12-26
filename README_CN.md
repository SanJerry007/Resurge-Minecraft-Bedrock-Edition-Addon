# 复生：Minecraft 基岩版生存附加包

[English](README.md) | 简体中文

《复生》让基岩版的每个夜晚都跟着月相走。每种月相都有自己的来袭者，僵尸会组队攻打你的房子，很多怪物挨了致命一击，还会换一种样子再站起来。

**[打开复生 wiki](https://sanjerry007.github.io/Resurge-Minecraft-Bedrock-Edition-Addon/)**：所有生物、物品、遗迹和规则，数值都和附加包一致。

## 生存玩法有什么变化

- **八种夜晚。** 每种月相的月亮颜色都不同，抬头就知道今晚谁会来。黄昏先有预兆，夜里来袭三次，号角从它们来的方向响起。满月来的是僵尸大军，盈凸月是幻翼和苦力怕，新月谁也不来。撑到天亮能拿到月亮碎片。
- **僵尸小队。** 追同一个目标的僵尸会一起规划路线，按方块硬度花时间挖墙，用自己背包里的方块铺路、搭台阶，还会从几个方向同时破墙。
- **躲起来也不安全。** 苦力怕炸开石墙，末影人搬走墙砖，蜘蛛朝逃跑的人吐网，溺尸掀翻小船，躲得太深会有蠹虫从石头里钻出来。黑曜石墙仍然守得住。
- **第二条命。** 怪物受到致命一击时可能进入第二条命，每种怪物都不一样，也都有破解的办法。打赢它可能得到残魂，残魂能做成护符，救你一次。
- **遗迹与月神。** 野外有墓地、哨塔和月祭坛。修好祭坛，夜里献上祭石，就能挑战月神。打赢它得到月之权杖，举起来月相就往前走一天。
- **月历。** 第一次进入世界时送一本，打开能看今晚谁来，还能查所有生物、物品和规则。

伤害、概率、小队人数等脚本数值都在 [config.js](resurge_behavior/scripts/config.js)。

## 安装

v0.4.0 需要基岩版 1.26.70 或更高版本，不需要打开实验性玩法。它还没有正式发布，先从这个分支自己打包：

1. 下载[这个分支的 ZIP](https://github.com/SanJerry007/Resurge-Minecraft-Bedrock-Edition-Addon/archive/refs/heads/feat/bedrock-1.26.zip) 并解压。
2. 把 `resurge_behavior` 和 `resurge_resource` 两个文件夹一起压缩成新的 ZIP，改名为 `resurge.mcaddon`，用 Minecraft 打开。
3. 进入世界设置，在「行为包」和「资源包」中分别启用《复生》。

已发布的 [v0.3.2](https://github.com/SanJerry007/Resurge-Minecraft-Bedrock-Edition-Addon/releases/tag/beta) 面向基岩版 1.20.0，在新版游戏里无法完整加载。

## 提前看某一夜

下面的指令需要管理员权限，单人世界要打开作弊。

| 指令 | 作用 |
| --- | --- |
| `/resurge:night 满月` | 跳到下一个满月的傍晚，另外七种月相也可以选 |
| `/resurge:wave` | 立刻来袭一次，天黑以后才有用 |
| `/resurge:wave true` | 同上，并带上今晚的头领 |

## 基岩版生存附加包对比

| 附加包 | 生存玩法有什么变化 |
| --- | --- |
| [复生](resurge_behavior/scripts/config.js) | 月相决定夜里谁来、来多少，以及僵尸配合得有多好。 |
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

| 篇章 | 内容 |
| --- | --- |
| 月神之怒（这个分支已经能玩） | 主世界的八种夜晚、僵尸小队、第二条命、护符、遗迹和月神。 |
| 与火同行（计划中） | 月亮对下界的影响。 |
| 终末时刻（计划中） | 末地生物、遗迹和宝藏。 |
| 黑月诅咒（计划中） | 深暗之域的变化。 |

设计思路写在 [PHILOSOPHY.md](PHILOSOPHY.md)。生物规则和脚本在[行为包](resurge_behavior/)中，模型和纹理在[资源包](resurge_resource/)中。

## 维护文档

wiki 和游戏里月历的内容都由程序从附加包生成，改了数值不用再手动改文档。

1. 修改行为包里的 JSON 或 [scripts/config.js](resurge_behavior/scripts/config.js)。
2. 先运行一次 `pip install markdown-it-py numpy pillow`，再运行 `python tools/wiki.py`，打开 `site/index.html` 查看。如果某个页面引用的数值已经不存在，生成会停下并指出是哪一处。
3. 技能说明写在 [wiki/](wiki/) 里，数值用 `{{占位符}}` 引用。
4. 推送之后，GitHub Actions 会重新生成并发布[线上的 wiki](https://sanjerry007.github.io/Resurge-Minecraft-Bedrock-Edition-Addon/)。

跟进游戏新版本时，用 `python tools/vanilla.py diff` 列出原版自 [vanilla.json](vanilla.json) 记录的版本以来改了什么，再用 `python tools/vanilla.py update <标签>` 合并。

方块硬度数据来自 [EndstoneMC Bedrock Data](https://github.com/EndstoneMC/bedrock-data)（CC BY 4.0）。

非 Minecraft 官方产品，未经 Mojang 或 Microsoft 批准，也与它们无关。
