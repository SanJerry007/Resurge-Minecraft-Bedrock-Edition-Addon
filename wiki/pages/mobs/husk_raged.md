---
title: 狂暴尸壳
category: 实体, 敌对生物, 亡灵生物
alias: Raged Husk, 幼年狂暴尸壳
brief: 由尸壳狂暴后转化而成的沙漠敌对生物
---
{{for|狂暴的触发条件和其他狂暴生物|狂暴}}

{{Infobox entity|type=[[敌对生物]]
|images=:mob:husk_raged=成年+mob:husk_raged:baby=幼年
|equipment={{slink||武装狂暴尸壳}}}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**狂暴尸壳（Raged Husk）**是一种亡灵[[敌对生物]]，由[[尸壳]]在[[狂暴]]后转化而成，也会在[[沙漠]]和[[沙滩]]中自然生成。它的攻击会使目标饥饿和虚弱。

## 生成

### 转化
{{main|狂暴}}

尸壳在以下情况下会转化为狂暴尸壳：

- 受到[[mcw:伤害|致命伤害]]并触发[[死而复生]]时，有{{pct config:rebirth/rage_share}}的概率转化，其余情况下进入[[逝者不休]]状态。
- 在[[满月]]或[[血月]]的夜晚，尸壳会在{{config:moon_rage_seconds}}秒内的随机时刻转化。处于逝者不休状态的尸壳、正在[[mcw:骑乘|骑乘]]其他生物的尸壳和[[头领]]除外。
- 半径{{zombie:component_groups/resurge:send_event/minecraft:behavior.send_event/event_choices/0/max_activation_range}}格内有处于[[逝者不休]]状态的[[僵尸]]、尸壳或[[溺尸]]时，每收到一次信号有{{weight zombie:events/resurge:random_rage/randomize 1}}的概率转化。

转化后的狂暴尸壳保留原有的[[mcw:盔甲|盔甲]]、手持物品和成幼形态。

### 自然生成

{{thumb|stage:husk_raged_desert|沙漠中的狂暴尸壳}}

{{Spawn table}}

狂暴尸壳只在地表生成，[[mcw:难度#和平|和平难度]]下不会生成。自然生成的狂暴尸壳中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

## 变种

### 幼年狂暴尸壳

幼年狂暴尸壳的行为与成年狂暴尸壳相同，但有以下差别：

- 移动速度为{{@:component_groups/resurge:dry_movement_baby/minecraft:movement/value}}，成年为{{@:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}。
- 高0.95格，宽0.3格。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。
- 部分自然生成的幼年狂暴尸壳会寻找半径{{@:component_groups/resurge:husk_raged_jockey/minecraft:behavior.find_mount/within_radius}}格内可以骑乘的生物。

### 武装狂暴尸壳

狂暴尸壳自然生成时可能持有[[mcw:武器|武器]]或穿着盔甲，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

在[[mcw:难度|简单难度]]下，狂暴尸壳不会持有武器或穿着盔甲。

## 掉落物

{{DropTable}}

在满月或血月的夜晚，狂暴尸壳死亡时还有{{pct loot specials/moon_loot:pools/0/conditions/0/chance}}的概率额外掉落一种物品，其中[[月之石]]和[[月亮碎片]]各占45%，每次{{range|1|3}}个；[[月神恩赐]]占10%，每次1个。

夜晚被玩家杀死的狂暴尸壳还有概率掉落1个月亮碎片，概率随月相变化。

狂暴尸壳死亡时，若半径{{config:soul/range}}格内有玩家，则有{{pct config:soul/chance}}的概率掉落1个[[残魂]]，[[魂月]]期间必定掉落。因满月或血月转化的狂暴尸壳不会掉落残魂。

### 经验值

成年狂暴尸壳被玩家杀死时掉落{{xp|14}}经验，每件装备额外提供{{xp|1|6}}经验；幼年狂暴尸壳掉落{{xp|28}}经验，每件装备额外提供{{xp|1|12}}经验。

## 行为

### 攻击

狂暴尸壳会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]、[[守夜人]]和[[监守者]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的[[村民]]、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]和[[海龟]]，狂暴尸壳只有在看见时才会攻击。

狂暴尸壳的[[mcw:近战攻击|近战攻击]]会附加[[饥饿]]效果。位于沙漠或沙滩类生物群系时，狂暴尸壳的伤害更高，饥饿的持续时间更长：

| 位置 | 伤害（普通难度） | 饥饿的持续时间 |
|---|---|---|
| 沙漠或沙滩 | {{hp|@:component_groups/resurge:in_biome_property/minecraft:attack/damage}} | {{@:component_groups/resurge:in_biome_property/minecraft:attack/effect_duration}}秒 |
| 其他生物群系 | {{hp|@:component_groups/resurge:out_biome_property/minecraft:attack/damage}} | {{@:component_groups/resurge:out_biome_property/minecraft:attack/effect_duration}}秒 |

持有[[mcw:矛|矛]]的狂暴尸壳会冲向目标进行刺击。在血月的夜晚，[[mcw:主世界|主世界]]中的狂暴尸壳会获得[[力量]]I，持续至天亮。

狂暴尸壳受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的同类会将该玩家视为目标。狂暴尸壳不会被僵尸类生物、[[女巫]]、[[旋风人]]和其他狂暴生物激怒。

处于尸臭状态的玩家不会被狂暴尸壳视为目标，参见[[尸皮]]。与尸壳不同，穿着全套[[尸皮套装]]的玩家仍会受到狂暴尸壳攻击。

### 沙漠和沙滩

狂暴尸壳在主世界的沙漠和沙滩类生物群系中获得以下强化，离开后失去：

- 近战攻击的伤害和饥饿的持续时间提高。
- 每{{@:component_groups/resurge:in_biome_property/minecraft:mob_effect/cooldown_time}}秒使{{@:component_groups/resurge:in_biome_property/minecraft:mob_effect/effect_range}}格内的攻击目标获得[[虚弱]]I，持续{{@:component_groups/resurge:in_biome_property/minecraft:mob_effect/effect_time}}秒。
- [[mcw:击退抗性|击退抗性]]由{{@:component_groups/resurge:out_biome_normal_knockback/minecraft:knockback_resistance/value}}提高至{{@:component_groups/resurge:in_biome_normal_knockback/minecraft:knockback_resistance/value}}。
- 受到的伤害减少{{pct_rest @:components/minecraft:damage_sensor/triggers/0/damage_multiplier}}，在其他生物群系中减少{{pct_rest @:components/minecraft:damage_sensor/triggers/1/damage_multiplier}}。

### 猎杀
{{main|猎杀}}

追踪目标时，狂暴尸壳每秒都有概率进入猎杀状态，持续{{config:hunt/seconds}}秒：

{{Moon table|每秒的概率=pct config:hunt/chance_per_second}}

猎杀期间，狂暴尸壳获得{{effects @:events/resurge:hunt_mode/sequence/0/queue_command/command}}，击退抗性提高至{{@:component_groups/resurge:out_biome_hunt_knockback/minecraft:knockback_resistance/value}}，在沙漠和沙滩中提高至{{@:component_groups/resurge:in_biome_hunt_knockback/minecraft:knockback_resistance/value}}，挖掘速度变为原来的{{config:dig/hunt_speed}}倍。

### 土地退化

{{thumb|stage:husk_raged_barren|狂暴尸壳经过的草地逐渐变为沙子}}

在主世界中，狂暴尸壳每{{config:husk/barren_seconds}}秒使脚下的方块退化一次：{{steps config:husk/barren}}。停留在同一位置的狂暴尸壳会使[[草方块]]依次变为[[泥土]]、[[砂土]]、[[沙砾]]，最终变为[[沙子]]。

当游戏规则{{gamerule|mobGriefing}}为`false`时，方块不会退化。

### 挖掘与搭建
{{main|挖掘|搭建|蜂群小队}}

{{thumb|stage:husk_raged_dig|合作破坏砂岩墙的狂暴尸壳}}

狂暴尸壳无法接近目标时，会破坏沿途的方块，或放置方块形成阶梯和通道。狂暴尸壳可以破坏[[mcw:硬度|硬度]]不超过{{config:tiers/raged/max_hardness}}的方块，所需时间由方块的硬度决定：

{{Dig table|sand|sandstone|oak_planks}}

狂暴尸壳每{{config:tiers/raged/place_seconds}}秒可以放置一个方块，放置的方块会在{{config:limits/placed_seconds}}秒后消失。方块来自狂暴尸壳的背包，被破坏的方块也会收入背包：

{{Moon table|生成时携带的方块=config:tiers/raged/start_blocks|背包容量=config:tiers/raged/bag_size}}

狂暴尸壳死亡时掉落背包中{{pct config:death_drop}}的方块。当游戏规则{{gamerule|mobGriefing}}为`false`时，狂暴尸壳不会破坏或放置方块。

### 拾取物品

狂暴尸壳有概率拾取半径{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。狂暴尸壳不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]和[[滴水石锥]]。

### 移动与抗性

狂暴尸壳可以攀爬墙壁，并能够在[[熔岩]]中行走。在水中或雨中，狂暴尸壳的移动速度降低至{{@:component_groups/resurge:wet_movement_adult/minecraft:movement/value}}，幼年降低至{{@:component_groups/resurge:wet_movement_baby/minecraft:movement/value}}。在困难难度下，狂暴尸壳可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。

狂暴尸壳会破坏接触到的[[蜘蛛网]]、[[细雪]]和大部分植物，包括[[mcw:花|花]]、[[mcw:树苗|树苗]]、[[mcw:蘑菇|蘑菇]]、[[mcw:藤蔓|藤蔓]]、[[mcw:甘蔗|甘蔗]]、[[mcw:小麦|小麦]]等作物和[[mcw:海草|海草]]。

狂暴尸壳免疫[[mcw:火|火]]和熔岩的伤害，不会在阳光下[[mcw:着火|着火]]，不会[[mcw:溺水|溺水]]，也不会在水中转化为其他生物，并且免疫[[mcw:冰冻|冰冻]]。

### 恢复

{{thumb|stage:husk_raged_night|血月夜晚的狂暴尸壳|width=300}}

天亮后，因满月或血月转化的狂暴尸壳会在{{config:moon_rage_seconds}}秒内转化为尸壳，并保留装备。以其他方式产生的狂暴尸壳不会恢复。

## 音效

{{Sound table|空闲时随机播放=mob.husk_raged.ambient|受伤=mob.husk_raged.hurt|死亡=mob.husk_raged.death|移动=mob.husk.step}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.1.8=加入了狂暴尸壳。
|0.2.3=将狂暴尸壳的生成权重减半。
|0.2.9=将皮革和尸皮的掉落数量变为原来的2倍。
|0.3.0=提高了狂暴尸壳的生命值，并使其受到的伤害减少8%。;;将使目标虚弱的范围由3格扩大至6格，虚弱的持续时间由8秒延长至16秒。;;在沙漠和沙滩中，狂暴尸壳的击退抗性现在会提高。;;将近战攻击伤害由7提高至9。;;将击退抗性由0.5降低至0.32。;;将追踪范围由45格缩短至40格。;;将猎杀的持续时间由10秒缩短至8秒，并将恢复生命值改为获得抗性提升I。;;狂暴尸壳不再在满月时恢复生命值。;;加入了会骑乘其他生物的幼年狂暴尸壳。
|0.4.0=狂暴尸壳不再瞬间破坏方块，改为按方块的硬度逐步破坏。;;将满月夜晚特有掉落物的概率由10%提高至25%，血月夜晚同样会掉落。;;当游戏规则mobGriefing为false时，狂暴尸壳不再使脚下的方块退化。}}

## 你知道吗

- 狂暴尸壳、[[狂暴溺尸]]和[[狂暴极寒之噬]]都属于`zombie_raged`族群，以该族群为目标的[[mcw:目标选择器|目标选择器]]会选中[[狂暴僵尸]]和这三种生物。
- 与其他狂暴的僵尸类生物不同，狂暴尸壳不会破坏接触到的[[海龟蛋]]，但仍会寻找并踩踏海龟蛋。

## 画廊

{{gallery|mob:husk_raged=成年狂暴尸壳|mob:husk_raged:baby=幼年狂暴尸壳|mob:husk_raged:iron_spear=持有铁矛的狂暴尸壳|mob:husk_raged:golden_armor+golden_sword=穿着金质盔甲、持有金剑的狂暴尸壳|mob:husk_raged:iron_armor=穿着铁质盔甲的狂暴尸壳}}

## 参见

- {{EntityLink|尸壳}}
- {{EntityLink|狂暴僵尸}}
- {{EntityLink|狂暴溺尸}}
- {{EntityLink|狂暴极寒之噬}}

## 导航

{{Navbox|mobs}}
