---
title: 日蚀
id: eclipse
category: 世界事件, 游戏内容
alias: Eclipse
brief: 时间加快流逝、余烬从天而降的月亮活动
icon: moon:日蚀
---
{{for|月亮活动的通用规则|月亮活动}}

{{thumb|stage:eclipse_noon|日蚀期间的下午，余烬从天空落下|width=350}}

**日蚀（Eclipse）**是[[mcw:主世界|主世界]]随机发生的一种[[月亮活动]]。日蚀当天太阳从正午起被遮住，时间加快流逝，[[余烬]]从天空落下，怪物的移动速度提高。

## 生成
{{main|月亮活动}}

任意[[月相]]的日子都可能发生日蚀。每4次月亮活动中有{{config:moon/events/eclipse/share}}次为日蚀，平均约每32天发生一次。

具有[[mcw:权限等级|权限]]的玩家可以使用[[命令/moon|命令]]{{cmd|/resurge:moon 日蚀}}将当天指定为日蚀。

## 行为

### 预兆

- 从日出起，[[月相检测仪]]的波形和读数逐渐加快。
- {{time|config:moon/events/eclipse/warn}}，主世界中的所有玩家会听到一声来自远处的低沉声响。

### 天空

{{thumb|moon:日蚀|日蚀当晚的月亮|width=180}}

{{time|config:moon/events/eclipse/noon}}起，太阳被一个黑色的圆面遮住，天边首先变暗。入夜后，月亮同样被遮住。

### 时间

日蚀期间，时间按以下方式流逝：

{{wikitable|center}}
| 时段 | 流逝方式 | 现实时间 | 平时的现实时间 |
|---|---|---|---|
| 第6000刻至第13000刻 | 先快后慢 | {{config:moon/events/eclipse/rush_seconds}}秒 | 5分50秒 |
| 第13000刻至第23000刻 | {{config:moon/events/eclipse/night_speed}}倍速度 | 4分10秒 | 8分20秒 |

时间只会向前推进。{{time|23000}}后，时间恢复正常的流逝速度。

当[[mcw:游戏规则|游戏规则]]{{gamerule|doDaylightCycle}}为`false`时，时间不会改变。

### 余烬

第6000刻至第13000刻期间，主世界中处于露天位置的玩家周围{{config:moon/events/eclipse/embers/radius}}格内每{{convert|config:moon/events/eclipse/embers/every_ticks}}落下1颗[[余烬]]，落地后可以拾取。没有被拾取的余烬会很快消失。

### 生物强化

夜晚期间，[[月亮等级]]不低于{{config:moon/events/eclipse/level}}级。主世界的每只怪物会获得持续至夜晚结束的[[mcw:状态效果|状态效果]]：

{{Gift table|eclipse}}

日蚀期间不会有怪物[[血月#来袭|来袭]]。

### 睡眠

从{{time|config:moon/dusk}}起，玩家无法在[[床]]上睡眠，但仍可以设置[[mcw:出生点|重生点]]。

## 历史

{{HistoryTable|0.4.0=加入了日蚀。}}

## 你知道吗

- 从正午到第二天日出，日蚀只经过约5分半钟的现实时间，平时则需要14分10秒。

## 参见

- {{MoonLink|血月}}
- {{MoonLink|现身}}
- {{ItemLink|余烬}}
- {{ItemLink|月相检测仪}}

## 导航

{{Navbox|features}}
