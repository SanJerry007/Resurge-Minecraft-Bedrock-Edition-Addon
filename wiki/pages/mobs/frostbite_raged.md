---
title: 狂暴极寒之噬
category: 实体, 敌对生物, 亡灵生物
alias: Raged Frostbite, 幼年狂暴极寒之噬
brief: 由极寒之噬狂暴后转化而成的雪地敌对生物
---
{{for|狂暴的触发条件和其他狂暴生物|狂暴}}

{{Infobox entity|type=[[敌对生物]]
|damage=<b>近战攻击：</b><br>{{AutoDmg|@:components/minecraft:attack/damage}}<br>附加霜冻II（{{@:components/minecraft:attack/effect_duration}}秒）<br><b>远程攻击：</b><br>[[冰球]]，附加霜冻II（{{config:frostbite/ball_seconds/1}}秒）
|images=空手:mob:frostbite_raged=成年+mob:frostbite_raged:baby=幼年;持冰球:mob:frostbite_raged:ice_ball=持有冰球}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**狂暴极寒之噬（Raged Frostbite）**是一种亡灵[[敌对生物]]，由[[极寒之噬]]在[[狂暴]]后转化而成，也会在寒冷的生物群系中自然生成。它的攻击会冻伤目标，并能冻结周围的水面。

## 生成

### 转化
{{main|狂暴}}

极寒之噬在以下情况下会转化为狂暴极寒之噬：

- 受到[[mcw:伤害|致命伤害]]并触发[[死而复生]]后，将自身封入冰中，且冰没有被破坏。
- 在[[满月]]或[[血月]]的夜晚，极寒之噬会在{{config:moon_rage_seconds}}秒内的随机时刻转化。处于冰封状态的极寒之噬、正在[[mcw:骑乘|骑乘]]其他生物的极寒之噬和[[头领]]除外。
- 半径{{zombie:component_groups/resurge:send_event/minecraft:behavior.send_event/event_choices/0/max_activation_range}}格内有处于[[逝者不休]]状态的[[僵尸]]、[[尸壳]]或[[溺尸]]时，每收到一次信号有{{weight zombie:events/resurge:random_rage/randomize 1}}的概率转化。

转化后的狂暴极寒之噬保留原有的[[mcw:盔甲|盔甲]]、手持物品和成幼形态。

### 冰封
{{main|死而复生}}

{{thumb|stage:frostbite_raged_seal|将自身封入冰中的极寒之噬}}

触发死而复生的极寒之噬会用[[浮冰]]封住自身，持续{{config:frostbite/seal_seconds}}秒，在此期间不会受到伤害。冰的周围有一圈淡蓝色粒子，标出破冰时影响的范围。

若任意一块浮冰在这段时间内被破坏，极寒之噬会死亡；否则，它会破冰而出并转化为狂暴极寒之噬，同时使半径{{config:frostbite/shatter_radius}}格内的玩家获得[[霜冻]]II，持续{{config:frostbite/shatter_seconds}}秒。当游戏规则{{gamerule|mobGriefing}}为`false`，或没有空间放置浮冰时，极寒之噬会立即转化。

{{thumb|stage:frostbite_raged_shatter|破冰而出的狂暴极寒之噬}}

### 自然生成

{{Spawn table}}

狂暴极寒之噬只在地表生成，[[mcw:难度#和平|和平难度]]下不会生成。自然生成的狂暴极寒之噬中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

自然生成的狂暴极寒之噬不持有物品，也不穿着盔甲。

## 变种

### 幼年狂暴极寒之噬

幼年狂暴极寒之噬的行为与成年狂暴极寒之噬相同，但有以下差别：

- 移动速度为{{@:component_groups/resurge:frostbite_raged_baby/minecraft:movement/value}}，成年为{{@:component_groups/resurge:frostbite_raged_adult/minecraft:movement/value}}。
- 高0.95格，宽0.3格。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。
- 部分自然生成的幼年狂暴极寒之噬会寻找半径{{@:component_groups/resurge:frostbite_raged_jockey/minecraft:behavior.find_mount/within_radius}}格内可以骑乘的生物。

## 掉落物

{{DropTable}}

在满月或血月的夜晚，狂暴极寒之噬死亡时还有{{pct loot specials/moon_loot:pools/0/conditions/0/chance}}的概率额外掉落一种物品，其中[[月之石]]和[[月亮碎片]]各占45%，每次{{range|1|3}}个；[[月神恩赐]]占10%，每次1个。

夜晚被玩家杀死的狂暴极寒之噬还有概率掉落1个月亮碎片，概率随月相变化。

狂暴极寒之噬死亡时，若半径{{config:soul/range}}格内有玩家，则有{{pct config:soul/chance}}的概率掉落1个[[残魂]]，[[魂月]]期间必定掉落。因满月或血月转化的狂暴极寒之噬不会掉落残魂。

### 经验值

成年狂暴极寒之噬被玩家杀死时掉落{{xp|10}}经验，每件装备额外提供{{xp|1|6}}经验；幼年狂暴极寒之噬掉落{{xp|20}}经验，每件装备额外提供{{xp|1|12}}经验。

## 行为

### 攻击

狂暴极寒之噬会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]、[[守夜人]]和[[监守者]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的[[村民]]、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]和[[海龟]]，狂暴极寒之噬只有在看见时才会攻击。

狂暴极寒之噬在普通难度下的每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害，并附加霜冻II，持续{{@:components/minecraft:attack/effect_duration}}秒。持有[[mcw:矛|矛]]的狂暴极寒之噬会冲向目标进行刺击。

在血月的夜晚，[[mcw:主世界|主世界]]中的狂暴极寒之噬会获得[[力量]]I，持续至天亮。

狂暴极寒之噬受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的同类会将该玩家视为目标。狂暴极寒之噬不会被僵尸类生物、[[女巫]]、[[旋风人]]和其他狂暴生物激怒。

处于尸臭状态的玩家不会被狂暴极寒之噬视为目标，参见[[尸皮]]。与极寒之噬不同，穿着全套[[尸皮套装]]的玩家仍会受到狂暴极寒之噬攻击。

### 投掷冰球

{{thumb|stage:frostbite_raged_ball|向玩家投掷冰球的狂暴极寒之噬}}

持有[[冰球]]的[[极寒之噬]]在转化后保留手中的冰球，并继续投掷。目标在{{@:components/minecraft:target_nearby_sensor/outside_range}}格外时，它每{{@:component_groups/resurge:thrower/minecraft:behavior.ranged_attack/attack_interval/min}}至{{@:component_groups/resurge:thrower/minecraft:behavior.ranged_attack/attack_interval/max}}秒投掷一个冰球，最远{{@:component_groups/resurge:thrower/minecraft:behavior.ranged_attack/attack_range/max}}格，同时继续接近目标；目标进入{{@:components/minecraft:target_nearby_sensor/inside_range}}格内后，它改用近战攻击。

被冰球击中的玩家获得霜冻II，持续{{config:frostbite/ball_seconds/1}}秒。

### 冻结水面

{{thumb|stage:frostbite_raged_path|狂暴极寒之噬冻结水面，狂暴僵尸跟随其后}}

在主世界中，狂暴极寒之噬会将周围{{config:frostbite/path_radius/1}}格内的水面冻结为[[mcw:霜冰|霜冰]]，范围大于极寒之噬的{{config:frostbite/path_radius/0}}格。[[僵尸]]等其他生物可以沿冰面通过。冰面在{{config:frostbite/ice_seconds}}秒后融化。

上方不是空气的水、内部有实体的水不会冻结。整个世界中同时存在的冰面不超过{{config:limits/ice_max}}个方块。当游戏规则{{gamerule|mobGriefing}}为`false`时，水面不会冻结。

### 猎杀
{{main|猎杀}}

追踪目标时，狂暴极寒之噬每秒都有概率进入猎杀状态，持续{{config:hunt/seconds}}秒：

{{Moon table|每秒的概率=pct config:hunt/chance_per_second}}

猎杀期间，狂暴极寒之噬获得{{effects @:events/resurge:hunt_mode/sequence/0/queue_command/command}}，[[mcw:击退抗性|击退抗性]]由{{@:component_groups/resurge:normal_knockback/minecraft:knockback_resistance/value}}提高至{{@:component_groups/resurge:hunt_knockback/minecraft:knockback_resistance/value}}，挖掘速度变为原来的{{config:dig/hunt_speed}}倍。

### 挖掘与搭建
{{main|挖掘|搭建|蜂群小队}}

狂暴极寒之噬无法接近目标时，会破坏沿途的方块，或放置方块形成阶梯和通道。狂暴极寒之噬可以破坏[[mcw:硬度|硬度]]不超过{{config:tiers/raged/max_hardness}}的方块，所需时间由方块的硬度决定：

{{Dig table|snow|packed_ice|spruce_planks}}

狂暴极寒之噬每{{config:tiers/raged/place_seconds}}秒可以放置一个方块，放置的方块会在{{config:limits/placed_seconds}}秒后消失。方块来自狂暴极寒之噬的背包，被破坏的方块也会收入背包：

{{Moon table|生成时携带的方块=config:tiers/raged/start_blocks|背包容量=config:tiers/raged/bag_size}}

狂暴极寒之噬死亡时掉落背包中{{pct config:death_drop}}的方块。当游戏规则{{gamerule|mobGriefing}}为`false`时，狂暴极寒之噬不会破坏或放置方块。

### 拾取物品

狂暴极寒之噬有概率拾取半径{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。狂暴极寒之噬不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]和[[滴水石锥]]。

### 移动与抗性

狂暴极寒之噬可以攀爬墙壁，可以站在[[细雪]]上而不陷入其中。在困难难度下，狂暴极寒之噬可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。狂暴极寒之噬会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和[[海龟蛋]]。

狂暴极寒之噬受到的伤害减少{{pct_rest @:components/minecraft:damage_sensor/triggers/3/damage_multiplier}}，但[[mcw:火|火]]、燃烧和[[熔岩]]造成的伤害变为原来的{{@:components/minecraft:damage_sensor/triggers/0/damage_multiplier}}倍。狂暴极寒之噬不会在阳光下[[mcw:着火|着火]]，不会[[mcw:溺水|溺水]]，也不会在水中转化为[[僵尸]]，并且免疫[[mcw:冰冻|冰冻]]。

### 恢复

{{thumb|stage:frostbite_raged_night|血月夜晚的狂暴极寒之噬|width=300}}

天亮后，因满月或血月转化的狂暴极寒之噬会在{{config:moon_rage_seconds}}秒内转化为极寒之噬，并保留装备。以其他方式产生的狂暴极寒之噬不会恢复。

## 音效

{{Sound table|空闲时随机播放=mob.frostbite.ambient|受伤=mob.frostbite.hurt|死亡=mob.frostbite.death|投掷冰球=mob.frostbite.shoot|移动=mob.frostbite.step|极寒之噬封入冰中=random.glass 2 0.5|破冰而出=random.glass 2 0.8}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=加入了狂暴极寒之噬。}}

## 你知道吗

- 极寒之噬在Java版中称为冻尸。
- 狂暴极寒之噬使用极寒之噬的音效，音高更低。

## 画廊

{{gallery|mob:frostbite_raged=成年狂暴极寒之噬|mob:frostbite_raged:baby=幼年狂暴极寒之噬|mob:frostbite_raged:ice_ball=持有冰球的狂暴极寒之噬|mob:frostbite_raged:iron_spear=持有铁矛的狂暴极寒之噬|mob:frostbite_raged:iron_armor=穿着铁质盔甲的狂暴极寒之噬}}

## 参见

- {{EntityLink|极寒之噬}}
- {{EntityLink|狂暴僵尸}}
- {{EntityLink|狂暴尸壳}}
- {{EntityLink|狂暴溺尸}}

## 导航

{{Navbox|mobs}}
