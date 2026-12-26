---
title: 命令/encounter
category: 命令
id: encounter
brief: 使一组玩家触发指定的遭遇
icon: block:minecraft:command_block
---
{{Infobox command}}

使执行者所在的一组玩家立即触发指定的[[遭遇]]。

## 语法

<dl><dd>`resurge:encounter <kind: resurge:kind>`<dl><dd>以执行者所在的一组玩家为目标，触发种类为`kind`的遭遇。</dd></dl></dd></dl>

执行者必须为处于[[mcw:主世界|主世界]]的[[mcw:生存模式|生存模式]]或[[mcw:冒险模式|冒险模式]]玩家。相距{{config:raid/party}}格以内的玩家视为一组，遭遇围绕执行者发生。

## 参数

**`kind: resurge:kind`**：枚举
<dl><dd>指定遭遇的种类。必须为以下其中之一：</dd></dl>

{{wikitable|center}}
| 值 | 来袭者 | 值 | 来袭者 |
|---|---|---|---|
| `尸潮` | [[僵尸]] | `行军` | [[掠夺者]]、[[卫道士]] |
| `骨雨` | [[骷髅]] | `暗流` | [[溺尸]] |
| `蛛巢` | [[蜘蛛]]、[[洞穴蜘蛛]] | `灭灯` | [[末影人]] |

## 结果

| 命令 | 触发条件 | 结果 |
|---|---|---|
| 任意 | 命令不完整或参数未正确指定 | {{tc|none|无法解析}} |
| 任意 | [[mcw:难度|难度]]为和平 | {{tc|no|执行失败}} |
| 任意 | 执行者不是玩家，例如[[mcw:命令方块|命令方块]] | {{tc|no|执行失败}} |
| 任意 | 执行者不在主世界 | {{tc|no|执行失败}} |
| 任意 | 执行者处于[[mcw:创造模式|创造模式]]或[[mcw:旁观模式|旁观模式]] | {{tc|no|执行失败}} |
| 任意 | 其他情况 | {{tc|yes|执行成功}} |

## 输出

| 条件 | 聊天栏提示 |
|---|---|
| 执行失败，难度为和平 | “和平难度下没有怪物，也没有月亮活动” |
| 执行失败，其他原因 | “要由主世界里的生存玩家使用” |
| 执行成功，遭遇开始 | “有动静了” |
| 执行成功，灭灯无法开始 | “要在地下{{config:encounters/depth}}格以下，身边至少点着{{config:encounters/kinds/dark/lights}}支火把” |
| 执行成功，其他遭遇无法开始 | “附近没有它们能站的地方” |

执行成功时的提示只向执行者显示。

## 影响

遭遇从征兆开始，与自然发生的遭遇相同。除灭灯外，来袭者在{{config:encounters/warn_seconds}}秒后出现。

由命令触发的遭遇不检查地点、时间、[[mcw:生物群系|生物群系]]、天数和[[mcw:游戏规则|游戏规则]]{{gamerule|doMobSpawning}}，也可以在发生[[月亮活动]]的日子触发。以下情况中，遭遇无法开始：

- 玩家四周没有怪物可以出现的位置。
- 触发`暗流`时，玩家四周没有深度不少于2格的水域。
- 触发`灭灯`时，玩家没有处于地下深处，附近点燃的光源不足，或者游戏规则{{gamerule|mobGriefing}}为`false`。

来袭者的数量由[[月亮等级]]决定。在[[血月]]的夜晚，来袭者的数量为{{config:encounters/size/5}}只，灭灯中末影人的数量为{{config:encounters/kinds/dark/count/5}}只。

此次遭遇会被记录为组内所有玩家的上一次遭遇，此后{{config:encounters/rest_days}}天内不会自然发生新的遭遇。

## 示例

- 触发尸潮：{{cmd|/resurge:encounter 尸潮}}
- 使距离最近的玩家触发行军：{{cmd|/execute as @p run resurge:encounter 行军}}

## 历史

{{HistoryTable|0.4.0=加入了{{cmd|/resurge:encounter}}。}}

## 参见

- [[命令/raid]]
- [[遭遇]]
- [[头领]]

## 导航

{{Navbox|commands}}
