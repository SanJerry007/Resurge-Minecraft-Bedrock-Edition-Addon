---
title: 命令/raid
category: 命令
id: raid
brief: 在夜晚立即生成一波来袭的怪物
icon: block:minecraft:command_block
---
{{for|原版Java版中的同名命令|mcw:命令/raid}}

{{Infobox command}}

在夜晚立即生成一波与[[血月]]相同的来袭。

## 语法

<dl><dd>`resurge:raid [last: Boolean]`<dl><dd>对[[mcw:主世界|主世界]]中的每组玩家生成一波来袭。</dd></dl></dd></dl>

此命令只能在{{time|13000}}至{{time|23000}}使用，不要求当晚发生[[月亮活动]]。

## 参数

**`last: Boolean`**：布尔值
<dl><dd>指定来袭是否由[[头领]]带领。若为`true`，则随机选择一种血月的头领。若未指定，则默认为`false`。</dd></dl>

## 结果

| 命令 | 触发条件 | 结果 |
|---|---|---|
| 任意 | 参数未正确指定 | {{tc|none|无法解析}} |
| 任意 | 时间不在{{time|13000}}至{{time|23000}}之间 | {{tc|no|执行失败}} |
| 任意 | 其他情况 | {{tc|yes|执行成功}} |

## 输出

| 条件 | 聊天栏提示 |
|---|---|
| 执行失败 | “天还亮着，怪物不会来” |
| 执行成功 | “它们来了” |

## 影响

所有处于主世界的[[mcw:生存模式|生存模式]]和[[mcw:冒险模式|冒险模式]]玩家都会受到来袭，而不仅限于执行者，正在与[[月神]]战斗的玩家除外。来袭者的种类、数量和方向与血月相同：每次{{config:moon/events/blood/size}}只，从{{config:moon/events/blood/sides}}个方向出现。来袭者在命令执行{{config:raid/warn_seconds}}秒后出现。

此命令与自然发生的来袭有以下区别：

- 不受游戏规则{{gamerule|doMobSpawning}}影响。
- 若当晚没有月亮活动，则来袭者不会在天亮时消失，怪物的能力也仍按当晚的[[月亮等级]]计算。
- 在血月期间使用时，会计入获得[[月神恩赐]]所需的来袭次数，但不会取代原定的来袭。

## 示例

- 立即生成一波来袭：{{cmd|/resurge:raid}}
- 立即生成一波由头领带领的来袭：{{cmd|/resurge:raid true}}

## 历史

{{HistoryTable|0.4.0=加入了{{cmd|/resurge:raid}}。}}

## 参见

- [[命令/moon]]
- [[命令/encounter]]
- [[血月]]

## 导航

{{Navbox|commands}}
