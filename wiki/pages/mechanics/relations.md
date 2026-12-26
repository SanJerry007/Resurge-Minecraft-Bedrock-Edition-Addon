---
title: 生物关系
category: 生物机制, 游戏内容
alias: 攻击目标, Mob Relations
also: warden, villager_v2, wandering_trader, snow_golem
brief: 各种生物之间的攻击与反击关系
icon: mob:iron_golem
---
{{thumb|stage:relations_illager|互相攻击的僵尸族与灾厄村民|width=300}}

**生物关系（Mob Relations）**是指《[[复生]]》中各种[[mcw:生物|生物]]之间的攻击与反击规则，由生物所属的类别和生物之间的距离决定。

## 类别

一种生物可以同时属于多个类别。以下类别由《复生》加入：

| 类别 | 成员 | 主动攻击该类别的生物 |
|---|---|---|
| 友好生物 | {{EntityLink|铁傀儡}}<br>{{EntityLink|雪傀儡}}<br>{{EntityLink|守夜人}} | 僵尸族、骷髅、狂暴骷髅、蠹虫、掠夺者、卫道士、唤魔者 |
| 人类生物 | {{EntityLink|村民}}<br>{{EntityLink|流浪商人}}<br>{{EntityLink|掠夺者}}<br>{{EntityLink|卫道士}}<br>{{EntityLink|唤魔者}}<br>{{EntityLink|女巫}} | 僵尸族，女巫除外 |
| 黑暗生物 | {{EntityLink|监守者}} | 狂暴生物 |
| 狂暴生物 | {{EntityLink|狂暴僵尸}}<br>{{EntityLink|狂暴尸壳}}<br>{{EntityLink|狂暴极寒之噬}}<br>{{EntityLink|狂暴溺尸}}<br>{{EntityLink|狂暴骷髅}} | 监守者 |

原版已有的类别在《复生》中包含以下生物：

| 类别 | 成员 |
|---|---|
| 僵尸族 | {{EntityLink|僵尸}}<br>{{EntityLink|尸壳}}<br>{{EntityLink|极寒之噬}}<br>{{EntityLink|溺尸}}<br>{{EntityLink|僵尸村民}}<br>僵尸、尸壳、极寒之噬和溺尸的狂暴形态 |
| 骷髅族 | {{EntityLink|骷髅}}<br>{{EntityLink|流浪者}}<br>{{EntityLink|沼骸}}<br>{{EntityLink|焦骷髅}}<br>{{EntityLink|狂暴骷髅}} |
| 节肢生物 | {{EntityLink|蜘蛛}}<br>{{EntityLink|洞穴蜘蛛}}<br>{{EntityLink|蠹虫}}<br>{{EntityLink|末影螨}} |
| 灾厄村民 | {{EntityLink|掠夺者}}<br>{{EntityLink|卫道士}}<br>{{EntityLink|唤魔者}} |

## 主动攻击

生物会主动攻击一定距离内的目标。标有“需要看见”的目标只有在没有被方块阻隔时才会受到攻击：

{{Target table|zombie|husk|frostbite|drowned|zombie_villager_v2|zombie_raged|husk_raged|frostbite_raged|drowned_raged|skeleton|skeleton_raged|silverfish|pillager|vindicator|evocation_illager|ravager|snow_golem|night_watcher}}

其他原版[[敌对生物]]的攻击目标没有改变。

### 僵尸族

僵尸族可以隔着方块发现玩家和友好生物，其中能够组成[[蜂群小队]]的生物会通过[[挖掘]]和[[搭建]]接近目标。对于[[村民]]、[[流浪商人]]和灾厄村民，僵尸族只会攻击{{zombie:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内能够看见的个体，也不会为此破坏方块。在[[月亮活动]]和[[遭遇]]中来袭的僵尸族不会主动攻击村民、流浪商人和灾厄村民。

[[溺尸]]只会攻击位于水中或雨中的友好生物，夜晚除外。

### 灾厄村民

掠夺者、卫道士和唤魔者会主动攻击僵尸族，因此[[mcw:袭击|袭击]]中的灾厄村民会与附近的僵尸交战。这些生物攻击村民时不区分成年和幼年。

名为“Johnny”的卫道士会攻击灾厄村民以外的所有生物。

### 狂暴生物与监守者

{{thumb|stage:relations_warden|攻击监守者的狂暴生物|width=300}}

狂暴生物会主动攻击{{zombie_raged:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的监守者，监守者也会攻击狂暴生物。普通的僵尸和骷髅不会主动攻击监守者。

### 友好生物

{{thumb|stage:relations_friends|迎战怪物的铁傀儡、守夜人和雪傀儡|width=300}}

铁傀儡会主动攻击除[[苦力怕]]以外的怪物，雪傀儡会主动攻击所有怪物，守夜人会在守夜期间主动攻击除[[末影人]]、[[嘎枝]]和[[月神]]以外的怪物。友好生物之间不会互相攻击。

## 反击

生物受到其他生物的伤害时通常会反击，但不会反击下列生物：

| 生物 | 不会反击 |
|---|---|
| {{EntityLink|僵尸}}、{{EntityLink|尸壳}}、{{EntityLink|极寒之噬}} | 僵尸族、女巫、旋风人 |
| {{EntityLink|溺尸}}、{{EntityLink|僵尸村民}} | 僵尸族、女巫 |
| {{EntityLink|狂暴僵尸}}、{{EntityLink|狂暴尸壳}}、{{EntityLink|狂暴极寒之噬}} | 僵尸族、女巫、旋风人、狂暴生物 |
| {{EntityLink|狂暴溺尸}} | 僵尸族、女巫、狂暴生物 |
| {{EntityLink|骷髅}} | 骷髅族、女巫、节肢生物、旋风人 |
| {{EntityLink|狂暴骷髅}} | 骷髅族、女巫、节肢生物、旋风人、狂暴生物 |
| {{EntityLink|流浪者}}、{{EntityLink|沼骸}}、{{EntityLink|焦骷髅}}、{{EntityLink|蜘蛛}}、{{EntityLink|洞穴蜘蛛}} | 旋风人 |
| {{EntityLink|蠹虫}} | 骷髅族、女巫、节肢生物 |
| {{EntityLink|女巫}} | [[亡灵生物]] |
| {{EntityLink|掠夺者}}、{{EntityLink|卫道士}}、{{EntityLink|唤魔者}}、{{EntityLink|劫掠兽}} | 灾厄村民 |
| {{EntityLink|铁傀儡}} | 苦力怕；由玩家建造的铁傀儡也不会反击玩家 |

## 玩家

以下情况会改变生物对玩家的态度：

| 情况 | 影响 |
|---|---|
| 处于[[尸臭]]状态 | 所有僵尸族都不会主动攻击该玩家 |
| 穿着全套[[尸皮套装]] | 未狂暴的僵尸族不会主动攻击该玩家，铁傀儡会主动攻击该玩家 |
| 使用过[[祭石]] | 追踪该玩家的[[蜂群小队]]在{{config:items/ritual_stone/hunted_minutes}}分钟内按[[满月]]行动 |

攻击任意僵尸族的生物会立即解除尸臭，并使尸皮套装在{{config:items/zombie_suit/exposed_seconds}}秒内失效。

## 原版生物的改动

以下原版生物仅改变了所属的类别，其他特性与原版相同：

| 生物 | 加入的类别 | 影响 |
|---|---|---|
| {{EntityLink|监守者}} | 黑暗生物 | 受到狂暴生物的主动攻击 |
| {{EntityLink|村民}} | 人类生物 | 与灾厄村民属于同一类别，僵尸族以相同的方式攻击 |
| {{EntityLink|流浪商人}} | 人类生物 | 与村民相同 |
| {{EntityLink|雪傀儡}} | 友好生物 | 受到僵尸族、骷髅、蠹虫和灾厄村民的主动攻击 |

### 监守者

监守者不会在[[血月]]期间获得[[mcw:状态效果|状态效果]]，不会在[[金月]]期间镀金，也不会在[[魂月]]期间重新站起。监守者没有[[死而复生|第二条命]]。

### 村民

白天，村民会修理{{config:golem/mend/range}}格内受损的铁傀儡，参见[[铁傀儡]]。附近有不少于{{config:encounters/villagers}}名村民的玩家可能遭遇[[尸潮]]。

### 流浪商人

流浪商人不会修理铁傀儡，附近的流浪商人也不会引发尸潮。

### 雪傀儡

雪傀儡没有刷怪蛋，不会出现在[[mcw:创造模式物品栏|创造模式物品栏]]中，但仍可以用[[雪块]]和[[mcw:雕刻南瓜|雕刻南瓜]]建造，或使用[[mcw:命令/summon|命令]]生成。[[蜂群小队]]会将雪傀儡作为目标，并为此破坏方块。

## 历史

{{HistoryTable|0.2.0=溺尸在雨天也会主动攻击雪傀儡和铁傀儡。
|0.2.6=骷髅和蠹虫不再反击骷髅族、女巫和节肢生物。
|0.2.9=狂暴生物不再反击狂暴生物。;;溺尸现在会主动攻击美西螈和海豚。
|0.3.0=加入了人类生物、友好生物和黑暗生物。;;狂暴生物与监守者现在互相主动攻击。;;僵尸族与掠夺者、卫道士和唤魔者现在互相主动攻击。;;僵尸族现在会主动攻击悦灵。;;亡灵生物与女巫不再互相反击。;;狂暴生物现在会主动攻击悦灵、蜜蜂和海龟。
|0.4.0=加入了守夜人。;;僵尸族不再隔着方块寻找村民。;;来袭的僵尸族不再主动攻击村民。;;加入了尸皮套装。}}

## 你知道吗

- 女巫属于人类生物，但僵尸族不会主动攻击女巫。
- 监守者是黑暗生物的唯一成员。

## 画廊

{{gallery|mob:warden=监守者|mob:villager_v2=村民|mob:wandering_trader=流浪商人|mob:snow_golem=雪傀儡|height=150}}

## 参见

- [[狂暴]]
- [[蜂群小队]]
- [[尸皮套装]]
- {{EntityLink|铁傀儡}}
- {{EntityLink|守夜人}}

## 导航

{{Navbox|features}}
