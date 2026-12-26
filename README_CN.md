# 复生：Minecraft 基岩版生存附加包

[English](README.md) | 简体中文

在《复生》里，怪物死了会再站起来。僵尸成队地来，会挖墙，会搭桥，月亮越圆越聪明。有些日子月亮不对劲，没有人说得清为什么。

**[打开复生 wiki](https://sanjerry007.github.io/Resurge-Minecraft-Bedrock-Edition-Addon/)**：所有生物、物品、结构和规则，数值都和附加包一致。

## 生存玩法有什么变化

- **第二条命。** 怪物受到致命一击时可能再站起来。一种怪物只有一种站法：苦力怕点着自己，蜘蛛炸出一窝小蜘蛛，极寒之噬把自己封进冰里。每一种都有应对的办法。
- **僵尸小队。** 追同一个目标的僵尸会一起规划路线，按方块硬度花时间挖墙，用背包里的方块铺路、搭台阶，从几个方向同时动手。黑曜石墙守得住。
- **痕迹。** 怪物走过的地方会留下东西。尸壳走过，草地变成沙；苦力怕走过，草长得很高；末影人走过，火把灭了，过一会儿自己亮回来。认得这些痕迹，就知道附近有谁。
- **月亮。** 每种月相的夜晚都可能不对劲，月亮越圆机会越大。血月要守住房子；日蚀那天，时间跑得太快；还有一种夜里，外面站着一个人。
- **遭遇。** 村里的钟自己响了，树上多出了蛛网，火把从最远的一支开始灭。看到征兆以后，大约还有半分钟。
- **月相检测仪。** 盘上是今晚的月相，旁边有一个数。月亮不对劲的日子，它会先知道。
- **守灵。** 野外有墓地、哨塔和月祭坛。三种日子各留下一样东西，拼起来是一块祭石。把它带到祭坛，守过一夜。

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
| `/resurge:moon 血月` | 指定今晚的月亮活动，也可以选日蚀、现身和平静 |
| `/resurge:encounter 尸潮` | 半分钟后遭遇一群怪物，另外五种也可以选 |
| `/resurge:raid true` | 像血月那样立刻来袭一次，由头领带队，天黑以后才有用 |

想把主要内容都看一遍，可以照着 wiki 的[快速体验教程](https://sanjerry007.github.io/Resurge-Minecraft-Bedrock-Edition-Addon/tutorial_tour.html)依次使用指令，大约需要 30 分钟。

## 基岩版生存附加包对比

| 附加包 | 生存玩法有什么变化 |
| --- | --- |
| [复生](resurge_behavior/scripts/config.js) | 怪物死后会以自己的方式再站起来，月相决定来多少，以及僵尸配合得有多好。 |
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
| 月神之怒（这个分支已经能玩） | 主世界的僵尸小队、第二条命、月亮活动、遭遇、结构和守灵。 |
| 与火同行（计划中） | 月亮对下界的影响。 |
| 终末时刻（计划中） | 末地生物、遗迹和宝藏。 |
| 黑月诅咒（计划中） | 深暗之域的变化。 |

设计思路写在 [PHILOSOPHY.md](PHILOSOPHY.md)。生物规则和脚本在[行为包](resurge_behavior/)中，模型和纹理在[资源包](resurge_resource/)中。

## 维护文档

wiki 里的数值、表格和图片都由程序从附加包读出，改了数值不用再手动改文档。游戏里的月历不写数值，每种怪物的两三句话取自它的 wiki 页头。

1. 修改行为包里的 JSON 或 [scripts/config.js](resurge_behavior/scripts/config.js)。
2. 先运行一次 `pip install markdown-it-py numpy pillow`，再运行 `python tools/wiki.py`，打开 `site/index.html` 查看。如果某个页面引用的数值已经不存在，生成会停下并指出是哪一处。
3. 条目写在 [wiki/pages/](wiki/pages/) 里，数值用 `{{占位符}}` 引用，写法见[编辑指南](wiki/pages/main/editing.md)。
4. 推送之后，GitHub Actions 会重新生成并发布[线上的 wiki](https://sanjerry007.github.io/Resurge-Minecraft-Bedrock-Edition-Addon/)。

跟进游戏新版本时，用 `python tools/vanilla.py diff` 列出原版自 [vanilla.json](vanilla.json) 记录的版本以来改了什么，再用 `python tools/vanilla.py update <标签>` 合并。

方块硬度数据来自 [EndstoneMC Bedrock Data](https://github.com/EndstoneMC/bedrock-data)（CC BY 4.0）。

非 Minecraft 官方产品，未经 Mojang 或 Microsoft 批准，也与它们无关。
