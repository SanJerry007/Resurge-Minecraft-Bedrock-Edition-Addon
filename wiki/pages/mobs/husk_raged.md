---
title: 狂暴尸壳
category: 实体, 敌对生物, 亡灵生物
alias: Raged Husk, 幼年狂暴尸壳
brief: 将走过的土地变为沙子的亡灵敌对生物
---
{{for|狂暴的触发条件和其他狂暴生物|狂暴}}

{{Infobox entity|type=[[敌对生物]]
|images=空闲:mob:husk_raged=成年+mob:husk_raged:baby=幼年;武装:mob:husk_raged:golden_armor+golden_sword;持矛:mob:husk_raged:iron_spear
|damage=**近战攻击：**<br>{{AutoDmg|@:component_groups/resurge:off_sand/minecraft:attack/damage}}<br>附加饥饿I（{{@:component_groups/resurge:off_sand/minecraft:attack/effect_duration}}秒）<br>**近战攻击（站在沙子上）：**<br>{{AutoDmg|@:component_groups/resurge:on_sand/minecraft:attack/damage}}<br>附加饥饿I（{{@:component_groups/resurge:on_sand/minecraft:attack/effect_duration}}秒）
|speed=成年：{{@:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}<br>成年（水中或雨中）：{{@:component_groups/resurge:wet_movement_adult/minecraft:movement/value}}<br>幼年：{{@:component_groups/resurge:dry_movement_baby/minecraft:movement/value}}<br>幼年（水中或雨中）：{{@:component_groups/resurge:wet_movement_baby/minecraft:movement/value}}
|equipment=随机的武器、工具和盔甲，{{slink||武装狂暴尸壳}}}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**狂暴尸壳（Raged Husk）**是由[[尸壳]]在[[狂暴]]后转化而成的亡灵[[敌对生物]]，也会在[[沙漠]]和[[沙滩]]自然生成。它将走过的土地变为[[沙子]]，站在沙子上时造成更高的伤害，并使攻击目标虚弱。

## 生成

### 转化
{{main|狂暴}}

除[[头领]]以外的尸壳在以下情况下会转化为狂暴尸壳：

- 受到[[mcw:伤害|致命伤害]]并触发[[死而复生]]时，有{{pct config:rebirth/rage_share}}的概率转化，其余情况下进入[[逝者不休]]状态。
- 被附近处于逝者不休状态的生物召唤时，立即转化。
- 在[[满月]]或[[血月]]的夜晚，尸壳开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻转化。正在[[mcw:骑乘|骑乘]]其他生物的尸壳，以及处于逝者不休状态的尸壳除外。

转化后的狂暴尸壳拥有全部生命值，并保留原有的[[mcw:盔甲|盔甲]]、手持物品和成幼形态。它受到致命伤害时不会再次触发死而复生。

### 自然生成

{{thumb|stage:husk_raged_desert|沙漠中的狂暴尸壳|width=300}}

{{Spawn table}}

狂暴尸壳只在地表生成，[[mcw:难度#和平|和平难度]]下不会生成。

自然生成的狂暴尸壳中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

## 变种

### 幼年狂暴尸壳

幼年狂暴尸壳的行为与成年狂暴尸壳相同，但有以下差别：

- 移动速度为{{@:component_groups/resurge:dry_movement_baby/minecraft:movement/value}}，成年狂暴尸壳为{{@:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}。
- 高0.95格，宽0.3格，可以穿过一格高的空间。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。

会寻找坐骑的幼年狂暴尸壳可以骑乘半径{{@:component_groups/resurge:husk_raged_jockey/minecraft:behavior.find_mount/within_radius}}格内的多种生物，包括成年狂暴尸壳。

### 武装狂暴尸壳

狂暴尸壳自然生成时可能持有[[mcw:武器|武器]]或工具，并可能穿着盔甲，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

在[[mcw:难度|简单难度]]下，狂暴尸壳不会持有武器和工具，也不会穿着盔甲。

## 掉落物

{{DropTable}}

狂暴尸壳被玩家或已驯服的[[狼]]杀死时，有25%的概率掉落自然生成的装备，每级[[mcw:抢夺|抢夺]]使该概率提高1%。狂暴尸壳拾取的装备必定掉落。

除此之外，在夜间死亡的狂暴尸壳还可能掉落下列物品，每项分别判定：

- 在满月或血月的夜晚死亡时，有{{pct loot specials/moon_loot:pools/0/conditions/0/chance}}的概率掉落一种物品，其中45%为{{range|1|3}}个[[月之石]]，45%为{{range|1|3}}个[[月亮碎片]]，10%为1个[[月神恩赐]]。
- 在血月的夜晚被玩家杀死时，有{{pct config:moon/events/blood/crystal_chance}}的概率掉落1个[[猩红结晶]]。
- 在夜间被玩家杀死时，有概率掉落1个月亮碎片，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

狂暴尸壳掉入[[mcw:虚空|虚空]]、被[[mcw:命令|命令]]杀死，或作为来袭者因[[头领]]全部死亡、[[守灵]]结束或天亮而倒下时，不会掉落上述物品。

### 经验值

成年狂暴尸壳被玩家杀死时掉落{{xp|14}}经验，每件装备额外提供{{xp|1|6}}经验；幼年狂暴尸壳掉落{{xp|28}}经验，每件装备额外提供{{xp|1|12}}经验。以其他方式死亡的狂暴尸壳掉落{{xp|0|1}}经验。

## 行为

### 使土地变为沙子

{{thumb|stage:husk_raged_trail|狂暴尸壳将走过的草地变为沙子|width=300}}

在[[mcw:主世界|主世界]]，狂暴尸壳会将脚下的土地变为沙子，在走过的地方留下一条沙子的痕迹。受到影响的方块包括[[草方块]]、[[泥土]]、[[砂土]]、[[缠根泥土]]、[[灰化土]]、[[mcw:菌丝体|菌丝体]]、[[泥巴]]和[[苔藓块]]。

只有下方有方块支撑，且上方为空气或[[mcw:矮草丛|矮草丛]]、[[mcw:蕨|蕨]]、[[mcw:蒲公英|蒲公英]]等小型植物的土地会变为沙子，植物随之消失。{{config:husk/sand_seconds}}秒后，土地和植物恢复原状，在此期间被破坏或替换的沙子不会恢复。每个64×64格的区域内，最多有{{config:limits/sand_max}}个方块因此改变。

当[[mcw:游戏规则|游戏规则]]{{gamerule|mobGriefing}}为`false`时，狂暴尸壳不会改变脚下的方块。

### 沙子上的强化

在主世界，狂暴尸壳站在沙子、[[红沙]]或[[mcw:可疑的沙子|可疑的沙子]]上时获得以下强化，离开后失去。由它变成的沙子同样有效：

| 属性 | 其他方块上 | 沙子上 |
|---|---|---|
| [[mcw:近战攻击|近战攻击]]伤害（普通难度） | {{hp|@:component_groups/resurge:off_sand/minecraft:attack/damage}} | {{hp|@:component_groups/resurge:on_sand/minecraft:attack/damage}} |
| 攻击施加的[[饥饿]]效果 | {{@:component_groups/resurge:off_sand/minecraft:attack/effect_duration}}秒 | {{@:component_groups/resurge:on_sand/minecraft:attack/effect_duration}}秒 |
| 受到的伤害 | 减少{{pct_rest @:component_groups/resurge:off_sand/minecraft:damage_sensor/triggers/0/damage_multiplier}} | 减少{{pct_rest @:component_groups/resurge:on_sand/minecraft:damage_sensor/triggers/0/damage_multiplier}} |
| 对攻击目标施加的[[虚弱]]I效果 | 无 | {{@:component_groups/resurge:on_sand/minecraft:mob_effect/effect_time}}秒 |

虚弱效果每{{@:component_groups/resurge:on_sand/minecraft:mob_effect/cooldown_time}}秒施加一次，作用于{{@:component_groups/resurge:on_sand/minecraft:mob_effect/effect_range}}格内的攻击目标，不需要击中目标。

### 猎杀
{{main|猎杀}}

追踪目标时，狂暴尸壳每秒都有概率进入猎杀状态，概率由月亮等级决定：

{{Moon table|每秒的概率=pct config:hunt/chance_per_second}}

猎杀开始时，狂暴尸壳停下脚步，注视目标{{convert|config:hunt/stare_ticks}}，并发出低沉的吼声。猎杀持续{{config:hunt/seconds}}秒，在此期间它的身上不断落下铁锈色的尘土，并获得以下强化：

- [[mcw:状态效果|状态效果]]：{{effects @:events/resurge:hunt_mode/sequence/0/queue_command/command}}。
- [[mcw:击退抗性|击退抗性]]由{{@:component_groups/resurge:normal_knockback/minecraft:knockback_resistance/value}}提高至{{@:component_groups/resurge:hunt_knockback/minecraft:knockback_resistance/value}}。
- 挖掘速度变为原来的{{config:dig/hunt_speed}}倍。

### 挖掘与搭建
{{main|挖掘|搭建|蜂群小队}}

{{thumb|stage:husk_raged_dig|共同挖开砂岩墙的狂暴尸壳|width=300}}

无法接近目标时，狂暴尸壳会挖开沿途的方块，或者放置方块，形成阶梯、桥梁和柱子。狂暴尸壳与追踪同一目标的其他僵尸类生物组成小队，由其中的数只负责挖掘和搭建，其余的沿打通的路线前进。

狂暴尸壳可以挖开[[mcw:硬度|硬度]]不超过{{config:tiers/raged/max_hardness}}的方块，所需时间由方块的硬度决定，最多{{config:dig/workers}}只狂暴尸壳可以共同挖掘一个方块：

{{Dig table|sand|sandstone|cobblestone|deepslate}}

狂暴尸壳每{{config:tiers/raged/place_seconds}}秒可以放置一个方块，放置的方块会在{{config:limits/placed_seconds}}秒后碎裂。狂暴尸壳生成时携带一定数量的[[圆石]]，并会将挖下的方块收入背包：

{{Moon table|生成时携带的方块=config:tiers/raged/start_blocks|背包容量=config:tiers/raged/bag_size|每支小队的成员上限=config:squad/size}}

正在追踪目标的狂暴尸壳死亡时，掉落背包中{{pct config:death_drop}}的方块。当游戏规则{{gamerule|mobGriefing}}为`false`时，狂暴尸壳不会挖掘和搭建。

### 攻击

狂暴尸壳会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]、[[守夜人]]和[[监守者]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的[[村民]]、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]和[[海龟]]，狂暴尸壳只有在看见时才会攻击。来袭的狂暴尸壳不会主动攻击村民、流浪商人和灾厄村民。狂暴尸壳可以在{{@:components/minecraft:follow_range/value}}格内追踪目标。

处于[[尸臭]]状态的玩家不会成为狂暴尸壳的目标，直至他们攻击僵尸类生物。与尸壳不同，狂暴尸壳会攻击穿着全套[[尸皮套装]]的玩家。

持有[[mcw:矛|矛]]的狂暴尸壳先后退至距离目标{{@:components/minecraft:behavior.use_kinetic_weapon/reposition_distance/min}}至{{@:components/minecraft:behavior.use_kinetic_weapon/reposition_distance/max}}格处，再冲向目标进行突刺。目标的四周都没有足够的空间供其后退时，狂暴尸壳改为贴近目标突刺。

狂暴尸壳受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的其他狂暴尸壳会将该玩家视为目标。狂暴尸壳不会被僵尸类生物、[[女巫]]、[[旋风人]]和其他狂暴生物激怒。

### 拾取物品

狂暴尸壳有概率拾取{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。如果新物品的材料更好，狂暴尸壳会用其替换原有的装备。狂暴尸壳不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]和[[滴水石锥]]。

### 移动与抗性

狂暴尸壳可以攀爬墙壁，可以在[[熔岩]]中行走，并会从最高{{@:components/minecraft:preferred_path/max_fall_blocks}}格的高处跳下以接近目标。狂暴尸壳在水中或雨中的移动速度降低15%，成年为{{@:component_groups/resurge:wet_movement_adult/minecraft:movement/value}}，幼年为{{@:component_groups/resurge:wet_movement_baby/minecraft:movement/value}}。

狂暴尸壳免疫[[mcw:火|火]]和熔岩造成的伤害，不会在阳光下[[mcw:着火|着火]]，不会[[mcw:溺水|溺水]]，也不会在水中转化为[[僵尸]]，并且免疫[[mcw:冰冻|冰冻]]。

### 破坏方块

在困难难度下，狂暴尸壳可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。狂暴尸壳会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]、[[细雪]]和[[海龟蛋]]，并会寻找水平{{@:components/minecraft:behavior.stomp_turtle_egg/search_range}}格、垂直{{@:components/minecraft:behavior.stomp_turtle_egg/search_height}}格范围内的海龟蛋，将其踩碎。

### 月亮活动
{{main|月亮活动}}

在血月的夜晚，主世界中的狂暴尸壳获得持续至夜晚结束的[[力量]]I效果，在[[日蚀]]的夜晚则获得[[速度]]I效果。

### 恢复

{{thumb|stage:husk_raged_night|血月夜晚的狂暴尸壳|width=300}}

因满月或血月转化的狂暴尸壳，会在夜晚结束后的{{config:moon_rage_seconds}}秒内转化为尸壳，并保留装备。以其他方式产生的狂暴尸壳不会恢复。

## 音效

{{Sound table|空闲时随机播放=mob.husk_raged.ambient 1.0 0.8–1.2|受伤=mob.husk_raged.hurt 1.0 0.8–1.2|死亡=mob.husk_raged.death 1.0 0.8–1.2|移动=mob.husk.step 0.35 1.0|尸壳狂暴=mob.husk_raged.ambient 1.0 0.7|猎杀开始=mob.husk_raged.ambient 2.0 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.1.8=加入了狂暴尸壳。
|0.2.3=将狂暴尸壳的生成权重减半。
|0.2.9=将皮革和尸皮的掉落数量变为原来的2倍。
|0.3.0=提高了狂暴尸壳的生命值，并使其受到的伤害减少8%。;;将使目标虚弱的范围由3格扩大至6格，虚弱的持续时间由8秒延长至16秒。;;在沙漠和沙滩中，狂暴尸壳的击退抗性现在会提高。;;将近战攻击伤害由7提高至9。;;将击退抗性由0.5降低至0.32。;;将追踪范围由45格缩短至40格。;;将猎杀的持续时间由10秒缩短至8秒，并将恢复生命值改为获得抗性提升I。;;狂暴尸壳不再在满月时恢复生命值。;;加入了会骑乘其他生物的幼年狂暴尸壳。
|0.4.0=狂暴尸壳现在会将走过的土地直接变为沙子，一段时间后恢复，不再逐级退化。;;狂暴尸壳的强化现在取决于脚下的方块是否为沙子，不再取决于生物群系，并且不再提高击退抗性。;;当游戏规则mobGriefing为false时，狂暴尸壳不再改变脚下的方块。;;将生命值由60降低至55。;;狂暴尸壳现在会按硬度挖掘方块，不再在猎杀时瞬间破坏接触到的方块。;;狂暴尸壳现在会放置方块，并会组成小队行动。;;狂暴尸壳现在拥有背包，死亡时掉落其中一半的方块。;;猎杀开始时，狂暴尸壳现在会停下脚步注视目标。;;狂暴尸壳现在可以持有矛和穿着铜质盔甲。;;更新了幼年狂暴尸壳的模型和纹理。;;狂暴尸壳现在只在受到玩家攻击时召集同类，范围为20格。;;狂暴尸壳不再隔着墙壁寻找村民。;;狂暴尸壳不再破坏接触到的仙人掌、竹子、花和农作物等植物。;;狂暴尸壳现在免疫冰冻。;;将满月夜晚掉落月之石等物品的概率由10%提高至25%，血月的夜晚现在同样会掉落。;;在夜间被玩家杀死的狂暴尸壳，现在可能掉落月亮碎片和猩红结晶。;;将强化腐肉和尸皮的掉落概率由10%提高至25%，将红色能量核心等物品的掉落概率由2.5%提高至10%。}}

## 你知道吗

- 狂暴尸壳、[[狂暴溺尸]]和[[狂暴极寒之噬]]都属于`zombie_raged`族群，以该族群为目标的[[mcw:目标选择器|目标选择器]]会选中[[狂暴僵尸]]和这三种生物。

## 画廊

{{gallery|mob:husk_raged:iron_armor=穿着铁质盔甲的狂暴尸壳|mob:husk_raged:chainmail_armor+iron_axe=穿着锁链盔甲并持有铁斧的狂暴尸壳|mob:husk_raged:diamond_armor+diamond_sword=穿着钻石盔甲并持有钻石剑的狂暴尸壳|height=170}}

## 参见

- {{EntityLink|尸壳}}
- {{EntityLink|狂暴僵尸}}
- {{EntityLink|狂暴溺尸}}
- {{EntityLink|狂暴极寒之噬}}
- {{EntityLink|狂暴骷髅}}

## 导航

{{Navbox|mobs}}
