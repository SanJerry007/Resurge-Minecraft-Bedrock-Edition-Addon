---
title: 月亮活动
category: 世界事件, 游戏内容
alias: Moon Event
brief: 随机发生、影响整个主世界的血月、日蚀和现身
icon: moon:血月
also: moon_veil
---
{{for|只针对附近玩家的小规模袭击|遭遇}}

{{thumb|moon:血月|发生血月时的月亮|width=275}}

**月亮活动（Moon Event）**是随机发生并影响整个[[mcw:主世界|主世界]]的世界事件，分为[[血月]]、[[日蚀]]和[[现身]]三种。月亮只在月亮活动期间改变颜色。

## 种类

{{wikitable|center}}
| 名称 | 影响 | 留下的物品 |
|---|---|---|
| {{MoonLink|血月}} | 所有怪物得到强化，并在夜间多次来袭 | {{ItemLink|猩红结晶}}、{{ItemLink|月神恩赐}} |
| {{MoonLink|日蚀}} | 时间从正午起加快流逝，怪物的移动速度提高 | {{ItemLink|余烬}} |
| {{MoonLink|现身}} | 不生成怪物，每组玩家附近出现一个人影 | {{ItemLink|一颗牙}} |

三种活动留下的物品可以与[[月之石]]一起合成[[祭石]]，用于开始[[守灵]]。

## 生成

### 触发

是否发生月亮活动以[[mcw:昼夜更替|Minecraft日]]为单位判定，每天最多发生一次。任意[[月相]]的日子都可能发生，月亮越接近满月，概率越大：

{{Phase table}}

以下日子不会发生月亮活动：

- 新世界的前{{config:moon/first_day}}天。
- 上一次月亮活动之后的{{config:moon/gap}}天。
- [[mcw:难度|难度]]为和平时。

自上一次月亮活动起，每经过一个没有活动的日子，概率增加基础值的{{pct config:moon/rise}}。例如，满月的基础概率为{{pct config:moon/chance/4}}，若此前已有3天没有活动，则为48.13%。<!-- 算例，改动 chance 或 rise 后重算 -->按此规则计算，平均约每8天发生一次月亮活动。

判定只使用[[mcw:世界种子|世界种子]]和天数，因此重新进入世界或更改时间不会改变结果。

### 种类的选择

每4次月亮活动为一组，其中{{config:moon/events/blood/share}}次为血月，{{config:moon/events/eclipse/share}}次为日蚀，{{config:moon/events/visitor/share}}次为现身，次序随机。<ref group="注">每经过40天会重新开始一组，因此实际的比例可能略有出入。</ref>

### 命令

具有[[mcw:权限等级|权限]]的玩家可以使用[[命令/moon|命令]]{{cmd|/resurge:moon}}指定当天的月亮活动，或取消当天的月亮活动。

## 行为

### 天空

{{thumb|moon:满月|没有月亮活动时的满月|width=200}}

发生月亮活动的当天，[[mcw:天气|天气]]会保持晴朗，直至夜晚结束。月亮在{{time|config:moon/dusk}}至{{time|config:moon/dawn}}期间改变颜色，主世界的[[mcw:雾|雾]]也会变为相应的颜色，月亮的形状仍与当天的月相一致。其他维度的天空不受影响。

### 月相检测仪
{{main|月相检测仪}}

手持[[月相检测仪]]时，可以在当天提前得知血月和日蚀。三种活动的波形和读数各不相同。

### 月亮等级
{{main|月亮}}

夜晚期间，[[月亮等级]]不低于该活动规定的等级：

{{wikitable|center}}
| 月亮活动 | 最低月亮等级 |
|---|---|
| {{MoonLink|血月}} | {{config:moon/events/blood/level}} |
| {{MoonLink|日蚀}} | {{config:moon/events/eclipse/level}} |
| {{MoonLink|现身}} | {{config:moon/events/visitor/level}} |

### 生物强化

血月和日蚀期间，主世界的每只怪物会获得持续至夜晚结束的[[mcw:状态效果|状态效果]]：

{{Gift table|blood|eclipse}}

### 睡眠

血月和日蚀期间，从{{time|config:moon/dusk}}起，直至{{time|config:moon/dawn}}，玩家无法在[[床]]上睡眠，但仍可以设置[[mcw:出生点|重生点]]。

## 数据值

{{wikitable|center}}
| 月亮活动 | 名称 | 命令 |
|---|---|---|
| {{MoonLink|血月}} | `blood` | {{cmd|/resurge:moon 血月}} |
| {{MoonLink|日蚀}} | `eclipse` | {{cmd|/resurge:moon 日蚀}} |
| {{MoonLink|现身}} | `visitor` | {{cmd|/resurge:moon 现身}} |

## 历史

{{HistoryTable|0.4.0=加入了月亮活动。}}

## 你知道吗

- 种子相同的两个世界会在同一天发生相同的月亮活动。

## 画廊

{{gallery|moon:血月=血月|moon:日蚀=日蚀|moon:现身=现身|height=120}}

## 参见

- [[月亮]]
- [[遭遇]]
- [[守灵]]
- {{ItemLink|月相检测仪}}

## 注释

{{notelist}}

## 导航

{{Navbox|features}}
