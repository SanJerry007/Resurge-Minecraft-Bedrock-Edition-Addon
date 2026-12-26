---
title: 命令/moon
category: 命令
id: moon
brief: 指定当天夜晚的月亮活动
icon: block:minecraft:command_block
---
{{for|改变当晚月相的命令|命令/night}}

{{Infobox command}}

指定当天夜晚的[[月亮活动]]，或取消当晚的月亮活动。

## 语法

<dl><dd>`resurge:moon <event: resurge:event>`<dl><dd>将当天夜晚的月亮活动设置为`event`。</dd></dl></dd></dl>

设置只对使用命令时的Minecraft日有效，从日出至次日日出。同一天内多次使用时，以最后一次为准。

## 参数

**`event: resurge:event`**：枚举
<dl><dd>指定当晚的月亮活动。必须为以下其中之一：</dd></dl>

{{wikitable|center}}
| 值 | 含义 |
|---|---|
| `血月` | 当晚发生{{MoonLink|血月}} |
| `魂月` | 当晚发生{{MoonLink|魂月}} |
| `金月` | 当晚发生{{MoonLink|金月}} |
| `平静` | 当晚不发生月亮活动 |

## 结果

| 命令 | 触发条件 | 结果 |
|---|---|---|
| 任意 | 命令不完整或参数未正确指定 | {{tc|none|无法解析}} |
| 任意 | 其他情况 | {{tc|yes|执行成功}} |

## 输出

| 命令 | 条件 | 聊天栏提示 |
|---|---|---|
| {{cmd|/resurge:moon 平静}} | 执行成功 | “今晚是平静的月亮” |
| 其他 | 执行成功 | “今晚是〈月亮活动〉” |

## 影响

由命令指定的月亮活动与自然发生的相同，但不受以下规则限制：

- 新世界的前{{config:moon/first_day}}个夜晚没有月亮活动。
- 两次月亮活动之间至少间隔{{config:moon/gap}}个夜晚。

此命令不会改变之后夜晚的月亮活动。计算间隔时仍以该夜晚原有的结果为准。

若在夜晚使用，则月亮活动立即开始，已经错过的来袭不会补上。使用`平静`时，月亮立即恢复原状，怪物的能力重新按月相计算。

[[mcw:难度|和平难度]]下不会发生月亮活动，命令仍会显示执行成功，但没有效果。

## 示例

- 将当晚指定为血月：{{cmd|/resurge:moon 血月}}
- 取消当晚的月亮活动：{{cmd|/resurge:moon 平静}}
- 将时间推进至傍晚并查看魂月，需依次使用：{{cmd|/resurge:night 新月}}和{{cmd|/resurge:moon 魂月}}

## 历史

{{HistoryTable|0.4.0=加入了{{cmd|/resurge:moon}}。}}

## 参见

- [[命令/night]]
- [[命令/raid]]
- [[月亮活动]]

## 导航

{{Navbox|commands}}
