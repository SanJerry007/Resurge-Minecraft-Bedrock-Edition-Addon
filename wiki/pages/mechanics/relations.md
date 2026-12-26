---
title: 生物关系
category: 生物机制, 游戏内容
alias: 攻击目标, Mob Relations, 人类生物#类别, 黑暗生物#类别, 僵尸族#类别, 骷髅族#类别
also: warden, villager_v2, wandering_trader, snow_golem
brief: 各种生物之间的攻击与反击规则
icon: mob:iron_golem
---
{{thumb|stage:relations_illager|互相攻击的僵尸族与灾厄村民|width=300}}

**生物关系（Mob Relations）**是指《[[复生]]》中各种[[mcw:生物|生物]]之间的攻击与反击规则，由生物所属的类别、彼此的距离和视线决定。

## 类别

一种生物可以同时属于多个类别。附加包加入了以下类别：

| 类别 | 成员 | 影响 |
|---|---|---|
| 友好生物 | {{EntityLink|铁傀儡}}<br>{{EntityLink|雪傀儡}}<br>{{EntityLink|守夜人}} | 受到僵尸族、骷髅、狂暴骷髅、蠹虫、掠夺者、卫道士和唤魔者的主动攻击 |
| 人类生物 | {{EntityLink|村民}}<br>{{EntityLink|流浪商人}}<br>{{EntityLink|掠夺者}}<br>{{EntityLink|卫道士}}<br>{{EntityLink|唤魔者}}<br>{{EntityLink|女巫}} | 除女巫外，受到僵尸族的主动攻击 |
| 黑暗生物 | {{EntityLink|监守者}} | 受到狂暴生物的主动攻击 |
| 狂暴生物 | {{EntityLink|狂暴僵尸}}<br>{{EntityLink|狂暴尸壳}}<br>{{EntityLink|狂暴极寒之噬}}<br>{{EntityLink|狂暴溺尸}}<br>{{EntityLink|狂暴骷髅}} | 不会反击彼此 |

[[铁傀儡#散架|散架]]的铁傀儡和变为敌对的守夜人不属于友好生物，后者属于骷髅族和怪物。

原版已有的以下类别也影响生物之间的关系，其中僵尸族又称僵尸类生物，骷髅族又称骷髅类生物，两者都属于[[亡灵生物]]：

| 类别 | 成员 |
|---|---|
| 僵尸族 | {{EntityLink|僵尸}}<br>{{EntityLink|尸壳}}<br>{{EntityLink|极寒之噬}}<br>{{EntityLink|溺尸}}<br>{{EntityLink|僵尸村民}}<br>僵尸、尸壳、极寒之噬和溺尸的狂暴形态 |
| 骷髅族 | {{EntityLink|骷髅}}<br>{{EntityLink|流浪者}}<br>{{EntityLink|沼骸}}<br>{{EntityLink|焦骷髅}}<br>{{EntityLink|狂暴骷髅}}<br>{{EntityLink|凋灵骷髅}}<br>{{EntityLink|凋灵}} |
| 节肢生物 | {{EntityLink|蜘蛛}}<br>{{EntityLink|小蜘蛛}}<br>{{EntityLink|洞穴蜘蛛}}<br>{{EntityLink|蠹虫}}<br>{{EntityLink|末影螨}}<br>{{EntityLink|蜜蜂}} |
| 灾厄村民 | {{EntityLink|掠夺者}}<br>{{EntityLink|卫道士}}<br>{{EntityLink|唤魔者}} |

[[劫掠兽]]不属于灾厄村民。

## 主动攻击

生物会主动攻击一定距离内的目标。标有“需要看见”的目标只有在没有被方块遮挡时才会受到攻击：

{{Target table|zombie|husk|frostbite|drowned|zombie_villager_v2|zombie_raged|husk_raged|frostbite_raged|drowned_raged|skeleton|skeleton_raged|silverfish|pillager|evocation_illager|ravager|vindicator|guardian|elder_guardian|snow_golem|iron_golem|night_watcher}}

没有列出的其他原版[[敌对生物]]，攻击目标与原版相同。

### 僵尸族

僵尸族可以隔着方块发现玩家和友好生物，其中能够组成[[蜂群小队]]的生物会通过[[挖掘]]和[[搭建]]接近这些目标。对于[[村民]]、[[流浪商人]]和灾厄村民，僵尸族只会攻击{{zombie:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内能够看见的个体，也不会为此挖掘和搭建。

在[[血月]]、[[守灵]]和[[遭遇]]中来袭的僵尸族不会主动攻击村民、流浪商人和灾厄村民。

[[溺尸]]在白天只会主动攻击位于水中或雨中的友好生物。[[狂暴溺尸]]没有这一限制。

### 灾厄村民

掠夺者、卫道士和唤魔者会主动攻击能够看见的僵尸族，因此[[mcw:袭击|袭击]]中的灾厄村民会与附近的僵尸族交战。灾厄村民攻击村民时不区分成年和幼年，劫掠兽则不会主动攻击幼年村民。

被[[命名牌]]命名为“Johnny”的卫道士会主动攻击灾厄村民以外的所有生物。

### 狂暴生物与监守者

{{thumb|stage:relations_warden|攻击监守者的狂暴生物|width=300}}

狂暴生物会主动攻击{{zombie_raged:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的监守者，监守者也会攻击狂暴生物。未狂暴的僵尸族和骷髅族不会主动攻击监守者。

### 友好生物

{{thumb|stage:relations_friends|迎战怪物的铁傀儡、守夜人和雪傀儡|width=300}}

铁傀儡会主动攻击能够看见且可以到达的怪物和[[疣猪兽]]，[[苦力怕]]除外。雪傀儡会主动攻击附近的所有怪物。守夜人在守夜期间会主动攻击能够看见的怪物，[[末影人]]和[[嘎枝]]除外。变为敌对的守夜人只会主动攻击玩家，并会受到铁傀儡和雪傀儡的主动攻击。

友好生物之间不会互相主动攻击。

## 反击

生物受到其他生物的伤害时通常会反击。以下生物不会反击特定的攻击者：

| 生物 | 不会反击的攻击者 |
|---|---|
| {{EntityLink|僵尸}}、{{EntityLink|尸壳}}、{{EntityLink|极寒之噬}} | 僵尸族、女巫、旋风人 |
| {{EntityLink|溺尸}}、{{EntityLink|僵尸村民}} | 僵尸族、女巫 |
| {{EntityLink|狂暴僵尸}}、{{EntityLink|狂暴尸壳}}、{{EntityLink|狂暴极寒之噬}}、{{EntityLink|狂暴溺尸}} | 僵尸族、女巫、旋风人、狂暴生物 |
| {{EntityLink|骷髅}} | 骷髅族、女巫、节肢生物、旋风人 |
| {{EntityLink|狂暴骷髅}} | 骷髅族、女巫、节肢生物、旋风人、狂暴生物 |
| {{EntityLink|流浪者}}、{{EntityLink|沼骸}}、{{EntityLink|焦骷髅}}、{{EntityLink|蜘蛛}}、{{EntityLink|洞穴蜘蛛}} | 旋风人 |
| {{EntityLink|蠹虫}} | 骷髅族、女巫、节肢生物 |
| {{EntityLink|女巫}} | 亡灵生物 |
| {{EntityLink|掠夺者}}、{{EntityLink|卫道士}}、{{EntityLink|唤魔者}}、{{EntityLink|劫掠兽}} | 灾厄村民 |
| {{EntityLink|旋风人}} | 僵尸族、骷髅族、蜘蛛、洞穴蜘蛛、史莱姆 |
| {{EntityLink|铁傀儡}} | 苦力怕；由玩家建造的铁傀儡也不会反击玩家 |

[[史莱姆]]、[[幻翼]]、[[守卫者]]、[[远古守卫者]]和雪傀儡不会反击任何攻击者。

### 召集同类

僵尸、尸壳、极寒之噬、溺尸、僵尸村民、骷髅和所有狂暴生物受到玩家的伤害后，半径{{zombie:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的同种生物也会将该玩家视为目标。受到其他生物的伤害时，它们不会召集同类。

## 互不伤害

部分攻击不会对其他怪物造成伤害：

- 来袭者射出的[[箭]]和[[三叉戟]]在碰到其他来袭者前消失。[[苦力怕]]的爆炸仍会伤害附近的来袭者。
- 能够组成[[蜂群小队]]的生物无法伤害彼此。
- 怪物射出的[[mcw:弹射物|弹射物]]不会伤害骑乘着其他生物的生物，也不会伤害玩家以外的生物所骑乘的坐骑。

## 玩家

{{thumb|stage:zombie_leather_suit_crowd|僵尸不会主动攻击穿着全套尸皮套装的玩家|width=280}}

以下情况会改变生物对玩家的态度：

| 情况 | 影响 |
|---|---|
| 处于[[尸臭]]状态 | 所有僵尸族都不会主动攻击该玩家 |
| 穿着全套[[尸皮套装]] | 未狂暴的僵尸族不会主动攻击该玩家，铁傀儡会主动攻击该玩家 |
| 伤害[[哨塔]]中的守夜人，或破坏其灯 | 守夜人变为敌对，主动攻击附近的玩家 |

玩家伤害任意僵尸族的生物后，尸臭立即解除，尸皮套装的作用中断{{config:items/zombie_suit/exposed_seconds}}秒。

## 原版生物的改动

附加包对以下原版生物只作了少量改动，除此之外它们与原版相同。

### 监守者

监守者属于黑暗生物，会受到狂暴生物的主动攻击。与其他怪物不同，监守者不会在[[血月]]和[[日蚀]]的夜晚获得[[mcw:状态效果|状态效果]]。

### 村民

村民属于人类生物。在白天，村民会修复{{config:golem/mend/range}}格内受损的铁傀儡。附近有不少于{{config:encounters/villagers}}名村民的玩家可能在夜晚遭遇[[尸潮]]。

[[血月]]升起时，露天的村民会停下并注视月亮。村民有时还会同时停下并朝西方看，参见[[怪事]]。

### 流浪商人

流浪商人属于人类生物，受到僵尸族攻击的条件与村民相同。流浪商人不会修复铁傀儡，也不会引来尸潮。

### 雪傀儡

雪傀儡属于友好生物。追踪雪傀儡的蜂群小队会通过挖掘和搭建接近它。

## 历史

{{HistoryTable|0.2.0=溺尸现在会在雨天主动攻击雪傀儡和铁傀儡。
|0.2.6=骷髅和蠹虫不再反击骷髅族、女巫和节肢生物。
|0.2.9=狂暴生物不再反击狂暴生物。;;溺尸现在会主动攻击美西螈和海豚。
|0.3.0=狂暴生物与监守者现在会互相主动攻击。;;僵尸族与掠夺者、卫道士和唤魔者现在会互相主动攻击。;;僵尸族现在会主动攻击悦灵。;;狂暴生物现在会主动攻击悦灵、蜜蜂和海龟。;;亡灵生物与女巫不再互相攻击和反击。
|0.4.0=加入了守夜人。;;加入了尸皮套装，尸皮现在可以使僵尸族忽略玩家。;;僵尸族不再隔着方块寻找村民。;;亡灵生物现在只在受到玩家的伤害时召集同类，范围为20格。}}

## 你知道吗

- [[凋灵]]属于骷髅族，因此骷髅受到凋灵的伤害时不会反击。
- 僵尸马和骷髅马属于亡灵生物，但不属于怪物，因此友好生物不会主动攻击它们。

## 画廊

{{gallery|mob:warden=监守者|mob:villager_v2=村民|mob:wandering_trader=流浪商人|mob:snow_golem=雪傀儡|height=150}}

## 参见

- [[狂暴]]
- [[蜂群小队]]
- [[亡灵生物]]
- {{EntityLink|铁傀儡}}
- {{EntityLink|守夜人}}

## 导航

{{Navbox|features}}
