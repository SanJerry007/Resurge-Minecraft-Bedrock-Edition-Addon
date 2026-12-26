---
title: 狂暴溺尸
category: 实体, 敌对生物, 亡灵生物
alias: Raged Drowned, 幼年狂暴溺尸
brief: 由溺尸狂暴后转化而成的水生敌对生物
---
{{for|狂暴的触发条件和其他狂暴生物|狂暴}}

{{Infobox entity|type=[[敌对生物]]
|images=空手:mob:drowned_raged=成年+mob:drowned_raged:baby=幼年;持三叉戟:mob:drowned_raged:trident=持有雷霆三叉戟
|equipment={{slink||武装狂暴溺尸}}}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**狂暴溺尸（Raged Drowned）**是一种水生的亡灵[[敌对生物]]，由[[溺尸]]在[[狂暴]]后转化而成，也会自然生成。它能够投掷会爆炸的[[三叉戟]]，并将玩家拖入水底。

## 生成

### 转化
{{main|狂暴}}

溺尸在以下情况下会转化为狂暴溺尸：

- 受到[[mcw:伤害|致命伤害]]并触发[[死而复生]]时，有{{pct config:rebirth/rage_share}}的概率转化，其余情况下进入[[逝者不休]]状态。
- 在[[满月]]或[[血月]]的夜晚，溺尸会在{{config:moon_rage_seconds}}秒内的随机时刻转化。处于逝者不休状态的溺尸、正在[[mcw:骑乘|骑乘]]其他生物的溺尸和[[头领]]除外。
- 半径{{zombie:component_groups/resurge:send_event/minecraft:behavior.send_event/event_choices/0/max_activation_range}}格内有处于[[逝者不休]]状态的[[僵尸]]、[[尸壳]]或溺尸时，每收到一次信号有{{weight zombie:events/resurge:random_rage/randomize 1}}的概率转化。

转化后的狂暴溺尸保留原有的[[mcw:盔甲|盔甲]]、手持物品和成幼形态。手持的三叉戟会随即转变为[[雷霆三叉戟]]。

### 自然生成

{{Spawn table}}

狂暴溺尸在[[mcw:难度#和平|和平难度]]下不会生成。[[mcw:海洋|海洋]]地表附近的狂暴溺尸达到5只时，不再继续生成；[[mcw:河流|河流]]和[[溶洞]]中的上限为3只。在[[下界]]，狂暴溺尸会以很低的权重生成在地表。

自然生成的狂暴溺尸中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

## 变种

### 幼年狂暴溺尸

幼年狂暴溺尸的行为与成年狂暴溺尸相同，但有以下差别：

- 移动速度更快。
- 高0.95格，宽0.3格。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。
- 部分自然生成的幼年狂暴溺尸会寻找半径{{@:component_groups/resurge:jockey_drowned_raged/minecraft:behavior.find_mount/within_radius}}格内可以骑乘的生物。

| | 在水中或雨中 | 离开水和雨 |
|---|---|---|
| 成年 | {{@:component_groups/resurge:wet_movement_adult/minecraft:movement/value}} | {{@:component_groups/resurge:dry_movement_adult/minecraft:movement/value}} |
| 幼年 | {{@:component_groups/resurge:wet_movement_baby/minecraft:movement/value}} | {{@:component_groups/resurge:dry_movement_baby/minecraft:movement/value}} |

### 武装狂暴溺尸

狂暴溺尸自然生成时可能持有雷霆三叉戟、[[钓鱼竿]]或[[鹦鹉螺壳]]，也可能穿着盔甲：

{{Equipment table}}

在[[mcw:难度|简单难度]]下，狂暴溺尸不会穿着盔甲。被杀死时，主手物品有{{pct @:components/minecraft:equipment/slot_drop_chance/0/drop_chance}}的概率掉落，副手物品有{{pct @:components/minecraft:equipment/slot_drop_chance/1/drop_chance}}的概率掉落。

## 掉落物

{{DropTable}}

在满月或血月的夜晚，狂暴溺尸死亡时还有{{pct loot specials/moon_loot:pools/0/conditions/0/chance}}的概率额外掉落一种物品，其中[[月之石]]和[[月亮碎片]]各占45%，每次{{range|1|3}}个；[[月神恩赐]]占10%，每次1个。

夜晚被玩家杀死的狂暴溺尸还有概率掉落1个月亮碎片，概率随月相变化。

狂暴溺尸死亡时，若半径{{config:soul/range}}格内有玩家，则有{{pct config:soul/chance}}的概率掉落1个[[残魂]]，[[魂月]]期间必定掉落。因满月或血月转化的狂暴溺尸不会掉落残魂。

### 经验值

成年狂暴溺尸被玩家杀死时掉落{{xp|14}}经验，每件装备额外提供{{xp|1|6}}经验；幼年狂暴溺尸掉落{{xp|28}}经验，每件装备额外提供{{xp|1|12}}经验。

## 行为

### 攻击

狂暴溺尸会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]、[[守夜人]]和[[监守者]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的[[村民]]、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]、[[海龟]]、[[美西螈]]和[[海豚]]，狂暴溺尸只有在看见时才会攻击。

狂暴溺尸在水中或雨中的[[mcw:近战攻击|近战攻击]]伤害更高，并附加[[挖掘疲劳]]I：

| 位置 | 伤害（普通难度） | 附加的效果 |
|---|---|---|
| 水中或雨中 | {{hp|@:component_groups/resurge:wet_property/minecraft:attack/damage}} | 挖掘疲劳I（{{@:component_groups/resurge:wet_property/minecraft:attack/effect_duration}}秒） |
| 其他位置 | {{hp|@:component_groups/resurge:dry_property/minecraft:attack/damage}} | 无 |

目标浸在水中时，狂暴溺尸的攻击会将其向下击退。在血月的夜晚，[[mcw:主世界|主世界]]中的狂暴溺尸会获得[[力量]]I，持续至天亮。

狂暴溺尸受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的同类会将该玩家视为目标。狂暴溺尸不会被僵尸类生物、[[女巫]]和其他狂暴生物激怒。

处于尸臭状态的玩家不会被狂暴溺尸视为目标，参见[[尸皮]]。与溺尸不同，穿着全套[[尸皮套装]]的玩家仍会受到狂暴溺尸攻击。

### 投掷三叉戟

{{thumb|stage:drowned_raged_trident|在浅水中瞄准玩家的狂暴溺尸}}

手持三叉戟的狂暴溺尸会召唤一道闪电，并将其转变为没有[[mcw:魔咒|魔咒]]的雷霆三叉戟。持有雷霆三叉戟的狂暴溺尸根据与目标的距离选择攻击方式：

- 目标在{{@:component_groups/resurge:trident_mode_controller/minecraft:target_nearby_sensor/inside_range}}格内时，使用近战攻击。
- 目标在{{@:component_groups/resurge:trident_mode_controller/minecraft:target_nearby_sensor/outside_range}}格外时，每{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/min}}至{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/max}}秒投掷一次三叉戟，最远{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/attack_range/max}}格。

{{thumb|stage:drowned_raged_explosion|狂暴溺尸投掷的三叉戟炸开圆石墙}}

投掷的三叉戟命中生物时造成{{hp|4}}伤害，并在命中的位置召唤闪电、产生[[mcw:爆炸|爆炸]]。爆炸的威力为{{thrown_trident:component_groups/resurge:explode/minecraft:explode/power}}，不会引燃方块；当游戏规则{{gamerule|mobGriefing}}为`false`时，爆炸不会破坏方块。三叉戟在爆炸后消失。

投掷时，狂暴溺尸会预判玩家的移动方向，准度随月相变化：

{{Moon table|预判的准度=pct config:drowned/trident/lead|三叉戟的散布=config:drowned/trident/spread}}

### 拖拽

{{thumb|stage:drowned_raged_grab|将玩家拖向水底的狂暴溺尸}}

玩家在水中且没有乘坐[[mcw:船|船]]时，{{config:drowned/grab/range}}格内同在水中的狂暴溺尸会将其向下拖拽。拖拽前，玩家周围出现气泡并传来溺尸的声音，经过{{convert|config:drowned/grab/warn_ticks}}后开始，最多持续{{config:drowned/grab/seconds}}秒。玩家离开水、与狂暴溺尸拉开距离，或狂暴溺尸受到伤害时，拖拽立即结束。

### 掀船

{{thumb|stage:drowned_raged_capsize|船下方的狂暴溺尸}}

玩家乘坐的船静止或缓慢移动时，水平距离{{config:drowned/capsize/range}}格内的狂暴溺尸会将船掀翻。掀翻前，船底出现气泡并传来敲击木头的声音，经过{{convert|config:drowned/capsize/warn_ticks}}后，船上的乘客被抛出，船被向上顶起。在此期间，若船驶离上述范围，则不会被掀翻。

拖拽和掀船共用间隔。同一名玩家遭到其中一种后，经过以下时间才会再次遭到任意一种，[[溺尸]]和狂暴溺尸合并计算：

{{Moon table|间隔（秒）=config:drowned/every_seconds}}

### 水中和雨中

狂暴溺尸在水中或雨中获得以下强化，离开后失去：

- 近战攻击的伤害提高，并附加挖掘疲劳。
- 移动速度提高。
- [[mcw:击退抗性|击退抗性]]由{{@:component_groups/resurge:dry_normal_knockback/minecraft:knockback_resistance/value}}提高至{{@:component_groups/resurge:wet_normal_knockback/minecraft:knockback_resistance/value}}。
- 受到的伤害减少{{pct_rest @:components/minecraft:damage_sensor/triggers/1/damage_multiplier}}，在其他位置减少{{pct_rest @:components/minecraft:damage_sensor/triggers/2/damage_multiplier}}。

### 猎杀
{{main|猎杀}}

追踪目标时，狂暴溺尸每秒都有概率进入猎杀状态，持续{{config:hunt/seconds}}秒：

{{Moon table|每秒的概率=pct config:hunt/chance_per_second}}

猎杀期间，狂暴溺尸获得{{effects @:events/resurge:hunt_mode/sequence/0/queue_command/command}}，击退抗性提高至{{@:component_groups/resurge:dry_hunt_knockback/minecraft:knockback_resistance/value}}，在水中或雨中提高至{{@:component_groups/resurge:wet_hunt_knockback/minecraft:knockback_resistance/value}}，挖掘速度变为原来的{{config:dig/hunt_speed}}倍。

### 挖掘与搭建
{{main|挖掘|搭建|蜂群小队}}

狂暴溺尸在陆地上无法接近目标时，会破坏沿途的方块，或放置方块形成阶梯和通道。狂暴溺尸可以破坏[[mcw:硬度|硬度]]不超过{{config:tiers/raged/max_hardness}}的方块，每{{config:tiers/raged/place_seconds}}秒可以放置一个方块。未狂暴的溺尸没有这一行为。

狂暴溺尸位于水中，或游戏规则{{gamerule|mobGriefing}}为`false`时，不会破坏或放置方块。

### 拾取物品

狂暴溺尸有概率拾取半径{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。狂暴溺尸不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]、[[滴水石锥]]和[[mcw:矛|矛]]。

### 移动与抗性

狂暴溺尸可以在水中游动，也可以攀爬墙壁。在困难难度下，狂暴溺尸可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。狂暴溺尸会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]、[[细雪]]和[[海龟蛋]]。

狂暴溺尸免疫[[mcw:火|火]]、[[熔岩]]、[[mcw:闪电束|闪电]]和由实体引发的爆炸造成的伤害，因此不会被自己投掷的三叉戟伤害。狂暴溺尸不会在阳光下[[mcw:着火|着火]]，不会[[mcw:溺水|溺水]]，并且免疫[[mcw:冰冻|冰冻]]。

### 恢复

{{thumb|stage:drowned_raged_night|血月夜晚的狂暴溺尸|width=300}}

天亮后，因满月或血月转化的狂暴溺尸会在{{config:moon_rage_seconds}}秒内转化为溺尸，并保留装备。以其他方式产生的狂暴溺尸不会恢复。

## 音效

{{Sound table|空闲时随机播放=mob.drowned_raged.say|受伤=mob.drowned_raged.hurt|死亡=mob.drowned_raged.death|在水中空闲时随机播放=mob.drowned_raged.say_water|在水中受伤=mob.drowned_raged.hurt_water|在水中死亡=mob.drowned_raged.death_water|移动=mob.drowned.step|准备拖拽玩家=mob.drowned.say_water 2 0.6|顶撞船底=hit.wood 2 0.6|船被掀翻=entity.generic.splash 2 1}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.1.8=加入了狂暴溺尸。
|0.2.3=将狂暴溺尸的生成权重减半。;;海洋中的狂暴溺尸密度过高时不再自然生成。;;将水中的移动速度降低18.7%。;;将投掷三叉戟的距离由20格提高至25格，间隔由5秒缩短至3秒。
|0.2.6=狂暴溺尸每次只投掷1个三叉戟。;;将三叉戟的伤害由8降低至4，并使其在命中时爆炸和召唤闪电。
|0.2.9=狂暴溺尸现在免疫闪电和爆炸伤害。;;狂暴溺尸现在会在下界少量生成。
|0.3.0=狂暴溺尸现在会将手中的三叉戟转变为雷霆三叉戟。;;将投掷三叉戟的间隔由4秒延长至4至6秒。;;将近战攻击伤害由7提高至9。;;将击退抗性由0.5降低至0.32，在水中或雨中提高至0.48。;;将追踪范围由45格缩短至40格。;;将猎杀的持续时间由10秒缩短至8秒，并将恢复生命值改为获得抗性提升I。;;狂暴溺尸不再在满月时恢复生命值。;;加入了会骑乘其他生物的幼年狂暴溺尸。
|0.4.0=加入了拖拽和掀船。;;投掷三叉戟时会预判玩家的移动方向。;;近战攻击会将水中的目标向下击退。;;狂暴溺尸不再瞬间破坏方块，改为按方块的硬度逐步破坏。;;将满月夜晚特有掉落物的概率由10%提高至25%，血月夜晚同样会掉落。;;将尸皮的掉落数量由0至2个改为1至3个。}}

## 你知道吗

- 狂暴溺尸手持的是雷霆三叉戟，投掷出的却是普通的三叉戟，其伤害和爆炸与玩家投掷的[[雷霆三叉戟]]不同。

## 画廊

{{gallery|mob:drowned_raged=成年狂暴溺尸|mob:drowned_raged:baby=幼年狂暴溺尸|mob:drowned_raged:trident=持有雷霆三叉戟的狂暴溺尸|mob:drowned_raged:chainmail_armor=穿着锁链盔甲的狂暴溺尸|mob:drowned_raged:golden_armor=穿着金质盔甲的狂暴溺尸}}

## 参见

- {{EntityLink|溺尸}}
- {{ItemLink|雷霆三叉戟}}
- {{EntityLink|狂暴僵尸}}
- {{EntityLink|狂暴尸壳}}
- {{EntityLink|狂暴极寒之噬}}

## 导航

{{Navbox|mobs}}
