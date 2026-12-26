---
title: 月亮
category: 环境
alias: Moon, 月相#月相, 月亮等级#月亮等级, 满月#月相, 亏凸月#月相, 下弦月#月相, 残月#月相, 新月#月相, 蛾眉月#月相, 上弦月#月相, 盈凸月#月相
brief: 以月相决定怪物能力的天体
icon: moon:满月
---
{{for|会改变月亮颜色的夜晚|月亮活动}}

{{vanilla page}}

{{thumb|moon:满月|满月|width=275}}

**月亮（Moon）**是出现在[[mcw:主世界|主世界]]夜空的天体，具有八种月相。月相决定[[mcw:怪物|怪物]]的多数能力，月亮越接近满月，怪物越强。

## 月相

月亮共有8种[[mcw:月亮#月相|月相]]，以8个[[mcw:昼夜更替|Minecraft日]]为一个周期，每次日出时改变。世界的第0天为满月，此后按下表从左到右的次序变化：

{{Phase table}}

月相与原版相同，可以用天数除以8的余数计算：余数为0时是满月，为4时是新月。[[月亮活动]]的实际概率还受此前没有活动的夜晚数量影响。

### 查看月相

除直接观察夜空外，还可以通过以下物品得知月相：

- [[月相检测仪]]的表盘显示当天的月相，白天同样有效。
- [[月历]]列出当晚和之后数晚的月相，以及出现月亮活动的概率。

### 改变月相

- 使用[[月之权杖]]会将时间推进到下一个月相的夜晚。
- 使用[[命令/night|命令]]{{cmd|/resurge:night}}会将时间推进到下一个指定月相的傍晚。

## 月亮等级

**月亮等级（Moon Level）**是由月相得出的0至5级的整数，用于计算怪物的能力。新月为0级，满月为4级，5级只在[[血月]]期间出现。

月亮等级在全天有效，而不仅限于[[mcw:夜晚|夜晚]]。例如，满月当天的白天，[[僵尸]]的[[蜂群小队]]同样按4级的规模行动。

### 新世界

在新世界中，月亮等级不会超过已经过的天数。因此第0天虽然是满月，月亮等级却为0，怪物的能力与新月时相同；第1天为1级，从第2天起与月相一致。

### 月亮活动
{{main|月亮活动}}

{{thumb|moon:血月|血月期间的月亮|width=200}}

月亮活动发生的夜晚，月亮等级不低于该活动规定的等级：

{{wikitable|center}}
| 月亮活动 | 最低月亮等级 |
|---|---|
| {{MoonLink|血月}} | {{config:moon/events/blood/level}} |
| {{MoonLink|魂月}} | {{config:moon/events/soul/level}} |
| {{MoonLink|金月}} | {{config:moon/events/gold/level}} |

若当晚的月相对应更高的等级，则以月相为准。该规则只在{{time|13000}}至{{time|23000}}有效，白天仍按月相计算。

## 影响

### 亡灵生物

下表列出了[[亡灵生物]]随月亮等级变化的主要能力：

{{Moon table|死而复生的概率=pct config:rebirth/chance|狂暴形态每秒进入猎杀的概率=pct config:hunt/chance_per_second|蜂群小队的最大数量=config:squad/size|小队中的工兵数量=config:squad/engineers|小队的进攻方向=config:squad/routes|僵尸生成时携带的方块=config:tiers/normal/start_blocks|狂暴僵尸生成时携带的方块=config:tiers/raged/start_blocks|骷髅躲避箭的概率=pct config:archer/dodge_chance|溺尸拖拽玩家的间隔（秒）=config:drowned/every_seconds|墓碑每1.5秒生成亡灵的概率=pct config:grave/chance}}

{{thumb|stage:zombie_night|满月夜晚的僵尸及其变种|width=300}}

在满月和血月的夜晚，[[僵尸]]、[[尸壳]]、[[极寒之噬]]、[[溺尸]]和[[骷髅]]会在{{config:moon_rage_seconds}}秒内陆续变为[[狂暴]]形态，天亮后陆续恢复。[[头领]]和处于骑乘状态的生物除外。

### 其他怪物

{{Moon table|苦力怕受到致命伤害后点燃自身的概率=pct config:creeper/last_fuse_chance|蜘蛛死亡后生成小蜘蛛的概率=pct config:spider/burst_chance|蜘蛛每次生成的小蜘蛛数量=config:spider/spiderlings|末影人每0.5秒瞬移至玩家背后的概率=pct config:enderman/blink/chance|女巫受到致命伤害后化为蝙蝠的概率=pct config:witch/bats_chance|幻翼携带幼年僵尸的概率=pct config:phantom/cargo_chance|末影珍珠生成末影螨的概率=pct config:endermite/spawn_chance|旋风人狂风的间隔（秒）=config:breeze/gust/every_seconds|远古守卫者漩涡的间隔（秒）=config:elder_guardian/every_seconds}}

以下能力在月亮等级达到2，即上弦月或下弦月时才会出现：

- [[骷髅]]及其变种齐射。
- [[蜘蛛]]合围玩家。
- [[末影人]]协助围攻的僵尸搬走墙壁。遭遇[[低语]]和血月期间不受此限制。
- [[女巫]]在没有同伴受伤时投掷强化亡灵生物的药水。

新月时，墓碑不会自行生成亡灵，死而复生和多数怪物的临终能力也不会触发。

### 事件和物品

{{Moon table|遭遇中来袭者的数量=config:encounters/size|怪物掉落月亮碎片的概率=pct config:debris_chance|守夜人之弓的额外伤害=config:items/night_watcher/bonus_damage}}

- [[遭遇]]的来袭者数量按遭遇开始时的月亮等级计算。
- [[月亮碎片]]只会由夜晚被玩家杀死的怪物掉落。
- [[月神]]的生命数量比召唤时的月亮等级多1条，不受血月影响。

## 历史

{{HistoryTable|0.1.1=僵尸会在满月的夜晚狂暴。|0.1.4=僵尸狂暴的概率与月相关联。|0.4.0=加入了月亮等级，多数怪物的能力随其变化。;;加入了月亮活动，活动期间月亮会改变颜色。;;新世界的前几天，月亮等级不再超过已经过的天数。}}

## 你知道吗

- 一个月相周期持续2小时40分钟的现实时间。
- 除满月和新月外，每种月亮等级都对应两种月相，例如上弦月和下弦月均为2级。

## 画廊

{{gallery|moon:满月=满月|moon:亏凸月=亏凸月|moon:下弦月=下弦月|moon:残月=残月|moon:新月=新月|moon:蛾眉月=蛾眉月|moon:上弦月=上弦月|moon:盈凸月=盈凸月|height=100}}

### 月亮活动

{{gallery|moon:血月=[[血月]]|moon:魂月=[[魂月]]|moon:金月=[[金月]]|height=100}}

## 参见

- [[月亮活动]]
- {{ItemLink|月相检测仪}}
- {{ItemLink|月历}}
- [[mcw:昼夜更替|昼夜更替]]

## 导航

{{Navbox|features}}
