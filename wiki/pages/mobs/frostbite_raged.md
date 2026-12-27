---
title: 狂暴极寒之噬
category: 实体, 敌对生物, 亡灵生物
alias: Raged Frostbite, 幼年狂暴极寒之噬
brief: 破冰而出、会冻结水面的亡灵敌对生物
---
{{for|狂暴的触发条件和其他狂暴生物|狂暴}}

{{Infobox entity|type=[[敌对生物]]
|damage=<b>近战攻击：</b><br>{{AutoDmg|@:components/minecraft:attack/damage}}<br>附加霜冻II（{{@:components/minecraft:attack/effect_duration}}秒）<br><b>远程攻击：</b><br>[[冰球]]，最高{{hp|4}}
|images=空手:mob:frostbite_raged=成年+mob:frostbite_raged:baby=幼年;手持冰球:mob:frostbite_raged:ice_ball;持矛:mob:frostbite_raged:iron_spear}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**狂暴极寒之噬（Raged Frostbite）**是由[[极寒之噬]]在[[狂暴]]后转化而成的亡灵[[敌对生物]]，也会在积雪的生物群系自然生成。它会冻结附近的水面，攻击会使目标[[霜冻]]。

## 生成

### 转化
{{main|狂暴}}

除[[头领]]以外的极寒之噬在以下情况下会转化为狂暴极寒之噬：

- 受到[[mcw:伤害|致命伤害]]并触发[[死而复生]]后，将自身[[#冰封|封入浮冰]]，且浮冰没有被破坏。
- 被附近处于[[逝者不休]]状态的[[僵尸]]、[[尸壳]]或[[溺尸]]召唤时，立即转化。
- 在[[满月]]或[[血月]]的夜晚，极寒之噬开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻转化。正在[[mcw:骑乘|骑乘]]其他生物的极寒之噬，以及被封入浮冰的极寒之噬除外。

转化后的狂暴极寒之噬拥有全部生命值，并保留原有的[[mcw:盔甲|盔甲]]、手持物品和成幼形态。它受到致命伤害时不会再次触发死而复生。

### 冰封
{{main|死而复生#冰封}}

{{thumb|stage:frostbite_raged_seal|玩家用铁镐挖掘封住极寒之噬的浮冰，一圈白点标示破冰时影响的范围|width=300}}
{{thumb|stage:frostbite_raged_shatter|破冰而出的狂暴极寒之噬|width=300}}

触发死而复生的极寒之噬向后退开约1格，随后被2块[[浮冰]]封住，持续{{config:frostbite/seal_seconds}}秒，在此期间不会受到伤害。地面上反复出现以它为中心、半径{{config:frostbite/shatter_radius}}格的一圈白点，同时响起玻璃碎裂的声音，音调逐次升高。

冰封的结果取决于浮冰是否完好：

- 浮冰保持完好时，极寒之噬破冰而出，转化为狂暴极寒之噬，并使半径{{config:frostbite/shatter_radius}}格内的玩家获得{{config:frostbite/shatter_seconds}}秒的霜冻II效果。
- 任意一块浮冰被破坏时，极寒之噬立即死亡。浮冰由玩家破坏时，极寒之噬视为被该玩家杀死。

当[[mcw:游戏规则|游戏规则]]{{gamerule|mobGriefing}}为`false`，或所在位置无法放置浮冰时，极寒之噬立即转化为狂暴极寒之噬。

### 自然生成

{{Spawn table}}

狂暴极寒之噬只在地表生成，[[mcw:难度#和平|和平难度]]下不会生成。自然生成的狂暴极寒之噬空手，也不穿着盔甲。

自然生成的狂暴极寒之噬中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

## 变种

### 幼年狂暴极寒之噬

幼年狂暴极寒之噬的行为与成年狂暴极寒之噬相同，但有以下差别：

- 移动速度为{{@:component_groups/resurge:frostbite_raged_baby/minecraft:movement/value}}，成年狂暴极寒之噬为{{@:component_groups/resurge:frostbite_raged_adult/minecraft:movement/value}}。
- 高0.95格，宽0.3格，可以穿过一格高的空间。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。

会寻找坐骑的幼年狂暴极寒之噬可以骑乘半径{{@:component_groups/resurge:frostbite_raged_jockey/minecraft:behavior.find_mount/within_radius}}格内的多种生物，包括成年狂暴极寒之噬。

## 掉落物

{{DropTable}}

狂暴极寒之噬拾取的装备必定掉落。

除此之外，在夜间死亡的狂暴极寒之噬还可能掉落下列物品，每项分别判定：

- 在满月或血月的夜晚死亡时，有{{pct loot specials/moon_loot:pools/0/conditions/0/chance}}的概率掉落一种物品，其中45%为{{range|1|3}}个[[月之石]]，45%为{{range|1|3}}个[[月亮碎片]]，10%为1个[[月神恩赐]]。
- 在血月的夜晚被玩家杀死时，有{{pct config:moon/events/blood/crystal_chance}}的概率掉落1个[[猩红结晶]]。
- 在夜间被玩家杀死时，有概率掉落1个月亮碎片，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

狂暴极寒之噬掉入[[mcw:虚空|虚空]]、被[[mcw:命令|命令]]杀死，或作为来袭者因[[头领]]全部死亡、[[守灵]]结束或天亮而倒下时，不会掉落上述物品。

### 经验值

成年狂暴极寒之噬被玩家杀死时掉落{{xp|10}}经验，每件装备额外提供{{xp|1|6}}经验；幼年狂暴极寒之噬掉落{{xp|20}}经验，每件装备额外提供{{xp|1|12}}经验。以其他方式死亡的狂暴极寒之噬掉落{{xp|0|1}}经验。

## 行为

### 冻结水面

{{thumb|stage:frostbite_raged_path|狂暴极寒之噬冻结水面，狂暴僵尸跟随其后|width=300}}

在[[mcw:主世界|主世界]]，狂暴极寒之噬会将周围{{config:frostbite/path_radius/1}}格内的水面冻结为[[mcw:霜冰|霜冰]]，因此可以从水面上通过，跟随其后的其他生物也可以沿冰面行走。霜冰至多存在{{config:frostbite/ice_seconds}}秒，随后恢复为[[水]]。极寒之噬的冻结范围为{{config:frostbite/path_radius/0}}格。

上方有方块的水，以及有玩家或其他实体浸在其中的水不会冻结。每个64×64格的区域内，最多同时存在{{config:limits/ice_max}}个由此形成的霜冰。当游戏规则{{gamerule|mobGriefing}}为`false`时，水面不会冻结。

### 投掷冰球

{{thumb|stage:frostbite_raged_ball|向玩家投掷冰球的狂暴极寒之噬|width=300}}

手持[[冰球]]的狂暴极寒之噬会向目标投掷冰球。冰球来自转化之前手持的物品，或由狂暴极寒之噬自行拾取，相比武器，它更倾向于手持冰球。

目标在{{@:components/minecraft:target_nearby_sensor/outside_range}}格外时，狂暴极寒之噬每{{@:component_groups/resurge:thrower/minecraft:behavior.ranged_attack/attack_interval/min}}至{{@:component_groups/resurge:thrower/minecraft:behavior.ranged_attack/attack_interval/max}}秒投掷一个冰球，射程为{{@:component_groups/resurge:thrower/minecraft:behavior.ranged_attack/attack_range/max}}格，投掷的同时继续接近目标；目标进入{{@:components/minecraft:target_nearby_sensor/inside_range}}格内后，它改用近战攻击。冰球会击退命中的目标，造成的伤害随飞行速度提高，最高为{{hp|4}}。

### 猎杀
{{main|猎杀}}

追踪目标时，狂暴极寒之噬每秒都有概率进入猎杀状态，概率由月亮等级决定：

{{Moon table|每秒的概率=pct config:hunt/chance_per_second}}

猎杀开始时，狂暴极寒之噬停下脚步，注视目标{{convert|config:hunt/stare_ticks}}，并发出低沉的吼声。猎杀持续{{config:hunt/seconds}}秒，在此期间它的身上不断落下铁锈色的尘土，并获得以下强化：

- [[mcw:状态效果|状态效果]]：{{effects @:events/resurge:hunt_mode/sequence/0/queue_command/command}}。
- [[mcw:击退抗性|击退抗性]]由{{@:component_groups/resurge:normal_knockback/minecraft:knockback_resistance/value}}提高至{{@:component_groups/resurge:hunt_knockback/minecraft:knockback_resistance/value}}。
- 挖掘速度变为原来的{{config:dig/hunt_speed}}倍。

### 挖掘与搭建
{{main|挖掘|搭建|蜂群小队}}

无法接近目标时，狂暴极寒之噬会挖开沿途的方块，或者放置方块，形成阶梯、桥梁和柱子。狂暴极寒之噬与追踪同一目标的其他僵尸类生物组成小队，由其中的数只负责挖掘和搭建，其余的沿打通的路线前进。

狂暴极寒之噬可以挖开[[mcw:硬度|硬度]]不超过{{config:tiers/raged/max_hardness}}的方块，所需时间由方块的硬度决定，最多{{config:dig/workers}}只狂暴极寒之噬可以共同挖掘一个方块：

{{Dig table|snow|packed_ice|spruce_planks|cobblestone}}

狂暴极寒之噬每{{config:tiers/raged/place_seconds}}秒可以放置一个方块，放置的方块会在{{config:limits/placed_seconds}}秒后碎裂。狂暴极寒之噬生成时携带一定数量的[[圆石]]，并会将挖下的方块收入背包：

{{Moon table|生成时携带的方块=config:tiers/raged/start_blocks|背包容量=config:tiers/raged/bag_size|每支小队的成员上限=config:squad/size}}

正在追踪目标的狂暴极寒之噬死亡时，掉落背包中{{pct config:death_drop}}的方块。当游戏规则{{gamerule|mobGriefing}}为`false`时，狂暴极寒之噬不会挖掘和搭建。

### 攻击

狂暴极寒之噬会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]、[[守夜人]]和[[监守者]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的[[村民]]、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]和[[海龟]]，狂暴极寒之噬只有在看见时才会攻击。来袭的狂暴极寒之噬不会主动攻击村民、流浪商人和灾厄村民。狂暴极寒之噬可以在{{@:components/minecraft:follow_range/value}}格内追踪目标。

处于[[尸臭]]状态的玩家不会成为狂暴极寒之噬的目标，直至他们攻击僵尸类生物。与极寒之噬不同，狂暴极寒之噬会攻击穿着全套[[尸皮套装]]的玩家。

狂暴极寒之噬在普通难度下的每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害，并使目标获得{{@:components/minecraft:attack/effect_duration}}秒的霜冻II效果。持有[[mcw:矛|矛]]的狂暴极寒之噬先后退至距离目标{{@:components/minecraft:behavior.use_kinetic_weapon/reposition_distance/min}}至{{@:components/minecraft:behavior.use_kinetic_weapon/reposition_distance/max}}格处，再冲向目标进行突刺。目标的四周都没有足够的空间供其后退时，狂暴极寒之噬改为贴近目标突刺。

狂暴极寒之噬受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的其他狂暴极寒之噬会将该玩家视为目标。狂暴极寒之噬不会被僵尸类生物、[[女巫]]、[[旋风人]]和其他狂暴生物激怒。

### 拾取物品

狂暴极寒之噬有概率拾取{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。如果新物品的材料更好，狂暴极寒之噬会用其替换原有的装备。狂暴极寒之噬不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]和[[滴水石锥]]。

### 移动与抗性

狂暴极寒之噬可以攀爬墙壁，并会从最高{{@:components/minecraft:preferred_path/max_fall_blocks}}格的高处跳下以接近目标。它可以站在[[细雪]]上而不陷入其中，也可以在[[mcw:脆冰|脆冰]]上行走而不使其碎裂。

[[mcw:火|火]]、燃烧和[[熔岩]]对狂暴极寒之噬造成的伤害变为原来的{{@:components/minecraft:damage_sensor/triggers/0/damage_multiplier}}倍，其他伤害减少{{pct_rest @:components/minecraft:damage_sensor/triggers/3/damage_multiplier}}。狂暴极寒之噬不会在阳光下[[mcw:着火|着火]]，不会[[mcw:溺水|溺水]]，也不会在水中转化为僵尸，并且免疫[[mcw:冰冻|冰冻]]和霜冻效果。

### 破坏方块

在困难难度下，狂暴极寒之噬可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。狂暴极寒之噬会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和[[海龟蛋]]，并会寻找水平{{@:components/minecraft:behavior.stomp_turtle_egg/search_range}}格、垂直{{@:components/minecraft:behavior.stomp_turtle_egg/search_height}}格范围内的海龟蛋，将其踩碎。

### 月亮活动
{{main|月亮活动}}

在血月的夜晚，主世界中的狂暴极寒之噬获得持续至夜晚结束的[[力量]]I效果，在[[日蚀]]的夜晚则获得[[速度]]I效果。

### 恢复

{{thumb|stage:frostbite_raged_night|血月夜晚的狂暴极寒之噬|width=300}}

因满月或血月转化的狂暴极寒之噬，会在夜晚结束后的{{config:moon_rage_seconds}}秒内转化为极寒之噬，并保留装备。以其他方式产生的狂暴极寒之噬不会恢复。

## 音效

{{Sound table|空闲时随机播放=mob.frostbite.ambient 1.0 0.55–0.75|受伤=mob.frostbite.hurt 1.0 0.55–0.75|死亡=mob.frostbite.death 1.0 0.55–0.75|移动=mob.frostbite.step 0.45 1.0|投掷冰球=mob.frostbite.shoot 1.0 0.55–0.75|极寒之噬狂暴=mob.frostbite.ambient 1.0 0.7|猎杀开始=mob.frostbite.ambient 2.0 0.6|极寒之噬被浮冰封住=random.glass 2.0 0.5|破冰之前=random.glass 0.6 0.77–1.6|破冰而出=random.glass 2.0 0.8}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=加入了狂暴极寒之噬。}}

## 你知道吗

- 狂暴极寒之噬使用极寒之噬的音效，音高更低。

## 画廊

{{gallery|mob:frostbite_raged:iron_armor=穿着铁质盔甲的狂暴极寒之噬|mob:frostbite_raged:chainmail_armor+iron_sword=穿着锁链盔甲并持有铁剑的狂暴极寒之噬|mob:frostbite_raged:leather_armor=穿着皮革盔甲的狂暴极寒之噬|height=170}}

## 参见

- {{EntityLink|极寒之噬}}
- {{EntityLink|狂暴僵尸}}
- {{EntityLink|狂暴尸壳}}
- {{EntityLink|狂暴溺尸}}
- {{EntityLink|狂暴骷髅}}

## 导航

{{Navbox|mobs}}
