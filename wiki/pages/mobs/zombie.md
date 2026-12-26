---
title: 僵尸
category: 实体, 敌对生物, 亡灵生物
alias: Zombie, 幼年僵尸
brief: 会破坏方块、搭建阶梯的常见亡灵敌对生物
almanac: 墙上多出洞，或者多出一排台阶，是它们来过。它们成队来，有的挖，有的搭，几面同时动手，先打正在动手的那几只。倒下的可能再站起来，变红的那种跑得快得多。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=空闲:mob:zombie=成年+mob:zombie:baby=幼年;武装:mob:zombie:iron_armor+iron_sword;持矛:mob:zombie:iron_spear
|equipment={{slink||武装僵尸}}
|second=[[狂暴]]或[[逝者不休]]}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**僵尸（Zombie）**是一种常见的亡灵[[敌对生物]]，能够破坏和放置方块以接近目标，并会在[[狂暴]]后转化为[[狂暴僵尸]]。

## 生成

### 自然生成

{{thumb|stage:zombie_night|夜晚生成的一群僵尸，其中包括幼年僵尸、武装僵尸和僵尸村民}}

{{Spawn table}}

僵尸在地表和地下均可生成，[[mcw:难度#和平|和平难度]]下不会生成。在[[冰封洞穴]]和[[硫黄洞穴]]，每只僵尸有9%的概率以[[僵尸村民]]的形态生成，在其他[[mcw:生物群系|生物群系]]中为5%。

自然生成的僵尸中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

在[[mcw:热带草原|热带草原]]、[[mcw:平原|平原]]和[[雪原]]，僵尸会作为[[僵尸骑士|僵尸马]]的骑手生成。

### 月亮活动和遭遇
{{main|月亮活动|遭遇}}

在[[血月]]和[[魂月]]的夜晚，僵尸会随来袭的怪物一起出现在玩家附近。[[尸潮]]中来袭的生物全部为僵尸。来袭的僵尸在积雪的生物群系中由[[极寒之噬]]代替，在[[沙漠]]中由[[尸壳]]代替。

### 墓地
{{main|墓地}}

[[墓地]]的部分[[墓碑]]下有1至3只僵尸，其中一些持有工具或武器，或穿着盔甲。

### 转化

{{thumb|stage:zombie_drown|在水下停留后转化为溺尸的僵尸}}

尸壳在水下停留{{husk:component_groups/minecraft:start_zombie_transformation/minecraft:timer/time/min}}秒后开始颤抖，再经过15秒转化为僵尸。[[溺尸]]在[[细雪]]中也会转化为僵尸。

僵尸在以下情况下会转化为其他生物：

| 条件 | 开始转化 | 完成转化 | 结果 |
|---|---|---|---|
| 头部没入[[水]]中 | {{@:component_groups/minecraft:start_drowned_transformation/minecraft:timer/time/min}}秒 | {{@:component_groups/minecraft:convert_to_drowned/minecraft:transformation/delay/value}}秒 | [[溺尸]] |
| 身处细雪中，且未穿着皮革盔甲 | {{@:component_groups/minecraft:start_frostbite_transformation/minecraft:timer/time/min}}秒 | {{@:component_groups/minecraft:convert_to_frostbite/minecraft:transformation/delay/value}}秒 | [[极寒之噬]] |
| [[狂暴]] | 无 | 立即 | [[狂暴僵尸]] |

在开始转化之前离开水或细雪会使计时中止。转化后的生物保留原有的盔甲、手持物品和成幼形态。

## 变种

### 幼年僵尸

{{thumb|stage:zombie_jockey|骑乘成年僵尸的幼年僵尸|width=220}}

幼年僵尸的行为与成年僵尸相同，但有以下差别：

- 移动速度为{{@:component_groups/minecraft:zombie_baby/minecraft:movement/value}}，成年为{{@:component_groups/minecraft:zombie_adult/minecraft:movement/value}}。
- 高0.98格，宽0.49格，可以穿过一格高的空间。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。

会寻找坐骑的幼年僵尸可以骑乘半径{{@:component_groups/minecraft:zombie_jockey/minecraft:behavior.find_mount/within_radius}}格内的多种生物，例如[[鸡]]、[[蜘蛛]]和成年僵尸。被骑乘的成年僵尸移动速度降低20%。[[幻翼]]也会在飞行中投下幼年僵尸。

### 武装僵尸

僵尸生成时可能持有[[mcw:武器|武器]]或穿着[[mcw:盔甲|盔甲]]，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

持有矛的僵尸会与目标拉开距离，再向目标冲刺并进行突刺。

### 其他变种

- [[尸壳]]生成于沙漠和沙滩，不会在阳光下着火。
- [[溺尸]]生成于海洋、河流、溶洞和下界，会在水中将玩家向下拖拽。
- [[极寒之噬]]生成于积雪的生物群系，会使附近的水面结冰。
- [[僵尸村民]]每次攻击造成的伤害随机。

## 掉落物

{{DropTable}}

僵尸被玩家或已驯服的[[狼]]杀死时，有25%的概率掉落自然生成的装备。僵尸拾取的装备必定掉落。

夜晚被玩家杀死的僵尸有概率额外掉落1个[[月亮碎片]]：

{{Moon table|掉落概率=pct config:debris_chance}}

处于[[逝者不休]]状态的僵尸死亡时，若半径{{config:soul/range}}格内有玩家，则有{{pct config:soul/chance}}的概率掉落1个[[残魂]]，[[魂月]]期间必定掉落。

### 经验值

成年僵尸被玩家杀死时掉落{{xp|5}}经验，每件装备额外提供{{xp|1|3}}经验；幼年僵尸掉落{{xp|10}}经验，每件装备额外提供{{xp|1|6}}经验。僵尸因其他原因死亡时掉落{{xp|0|1}}经验。

## 行为

### 攻击

僵尸会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]和[[守夜人]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的[[村民]]、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]和[[海龟]]，僵尸只有在看见时才会攻击。来袭的僵尸不会主动攻击村民、流浪商人和灾厄村民。

僵尸在普通难度下的每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害。发现目标后，僵尸的追踪范围为{{@:components/minecraft:follow_range/value}}格。

处于[[尸臭]]状态的玩家和穿着全套[[尸皮套装]]的玩家不会被僵尸视为目标。

### 生物族群
{{main|生物关系}}

僵尸属于[[亡灵生物]]。僵尸受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的同类会将该玩家视为目标。僵尸受到其他僵尸类生物、[[女巫]]或[[旋风人]]攻击时不会反击。女巫会向受伤的僵尸投掷药水，为其恢复生命值。

### 挖掘与搭建
{{main|挖掘|搭建|蜂群小队}}

{{thumb|stage:zombie_dig|挖开泥土墙并进入房屋的僵尸|side=left}}
{{thumb|stage:zombie_build|用泥土搭建阶梯以登上屋顶的僵尸}}

僵尸无法接近目标时，会破坏沿途的方块，或放置方块形成阶梯和通道。追踪同一目标的僵尸会组成小队，由其中的数只负责挖掘和搭建，其余僵尸沿打通的路线前进。

僵尸可以破坏[[mcw:硬度|硬度]]不超过{{config:tiers/normal/max_hardness}}的方块，所需时间由方块的硬度决定：

{{Dig table|dirt|sand|glass}}

僵尸每{{config:tiers/normal/place_seconds}}秒可以放置一个方块，放置的方块会在{{config:limits/placed_seconds}}秒后消失。僵尸生成时携带一定数量的[[泥土]]，并会将破坏的方块收入背包：

{{Moon table|生成时携带的方块=config:tiers/normal/start_blocks|背包容量=config:tiers/normal/bag_size|小队的数量上限=config:squad/size}}

背包容量为0时，僵尸不会破坏或放置方块。僵尸死亡时掉落背包中{{pct config:death_drop}}的方块。当游戏规则{{gamerule|mobGriefing}}为`false`时，僵尸不会破坏或放置方块。

### 死而复生
{{main|死而复生}}

{{thumb|stage:zombie_undying|处于逝者不休状态的僵尸使附近的一只僵尸狂暴}}

僵尸受到[[mcw:伤害|致命伤害]]时，有概率不[[mcw:死亡|死亡]]：

{{Moon table|触发概率=pct config:rebirth/chance}}

触发后，僵尸有{{pct config:rebirth/rage_share}}的概率转化为狂暴僵尸，其余情况下进入逝者不休状态。进入逝者不休状态的僵尸获得{{effects @:events/resurge:undying/queue_command/command}}，每{{@:component_groups/resurge:send_event/minecraft:damage_over_time/time_between_hurt}}秒受到{{hp|@:component_groups/resurge:send_event/minecraft:damage_over_time/damage_per_hurt}}伤害，直至死亡。在此期间，僵尸会不断向半径{{@:component_groups/resurge:send_event/minecraft:behavior.send_event/event_choices/0/max_activation_range}}格内未狂暴的僵尸类生物发出信号，每次信号有{{weight @:events/resurge:random_rage/randomize 1}}的概率使目标狂暴。

每只僵尸只会触发一次死而复生。

### 狂暴
{{main|狂暴}}

在[[满月]]或血月的夜晚，僵尸会先开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻转化为狂暴僵尸。正在骑乘其他生物的僵尸和[[头领]]除外。天亮后，因此转化的狂暴僵尸会陆续恢复为僵尸。

### 阳光

僵尸会在阳光下[[mcw:着火|着火]]，除非头部戴有物品。着火的僵尸会以{{@:components/minecraft:behavior.flee_sun/speed_multiplier}}倍的速度前往阴影处。

### 拾取物品

僵尸有概率拾取半径{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。如果新物品的材料更好，僵尸会用其替换原有的装备。僵尸不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]和[[滴水石锥]]。

### 移动与抗性

僵尸可以攀爬墙壁，并会从最高{{@:components/minecraft:preferred_path/max_fall_blocks}}格的高处跳下以接近目标。僵尸不会溺水，且免疫[[mcw:冰冻|冰冻]]。僵尸受到的所有伤害减少{{pct_rest @:components/minecraft:damage_sensor/triggers/0/damage_multiplier}}。

### 破坏方块

在困难难度下，僵尸可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。僵尸会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和[[细雪]]，并会寻找水平{{@:components/minecraft:behavior.stomp_turtle_egg/search_range}}格、垂直{{@:components/minecraft:behavior.stomp_turtle_egg/search_height}}格范围内的[[海龟蛋]]，将其踩碎。

## 音效

{{Sound table|空闲时随机播放=mob.zombie.say|受伤=mob.zombie.hurt|死亡=mob.zombie.death|移动=mob.zombie.step|试图破坏木门=mob.zombie.wood|破坏木门=mob.zombie.woodbreak|转化为极寒之噬=mob.zombie.converted_to_frostbite}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.1.0=修改了僵尸的属性、生成规则和掉落物。
|0.1.1=僵尸现在会在满月的夜晚或受到攻击时狂暴。
|0.1.4=僵尸受到攻击时狂暴的概率现在由月相决定。
|0.2.3=将追踪范围由64格缩短至48格。
|0.2.6=僵尸现在可以攀爬墙壁。;;将铁锭和铁粒的掉落概率由5%提高至10%。
|0.2.9=僵尸现在会破坏接触到的细雪。
|0.3.0=将生命值由52降低至48，并使受到的伤害减少8%。;;将近战攻击伤害由5提高至6。;;将成年僵尸的移动速度改为0.32，幼年改为0.48，追踪目标时不再加速。;;将发现目标的距离由35格缩短至32格。;;将寻找物品的范围由3格扩大至6格。;;僵尸现在会在阳光下着火，并会前往阴影处。;;僵尸现在在受到致命伤害时狂暴，不再在受到普通攻击时狂暴。;;加入了逝者不休。;;僵尸现在会攻击悦灵和灾厄村民。;;提高了掉落的经验。
|0.3.2=将逝者不休状态的抗性提升由III级提高至IV级。;;僵尸不再拾取线、竹子、仙人掌、甜浆果和滴水石锥。
|0.4.0=僵尸现在会破坏和放置方块，并组成小队行动。;;僵尸现在拥有背包，死亡时掉落其中一半的方块。;;僵尸现在可以持有矛和穿着铜质盔甲。;;僵尸现在会在细雪中转化为极寒之噬。;;僵尸现在会在转化时保留装备。;;僵尸不再隔着墙壁寻找村民。;;僵尸现在会在受到玩家攻击时召集20格内的同类。;;骑乘鸡的幼年僵尸被玩家杀死时，现在会掉落音乐唱片。}}

## 你知道吗

- 月亮等级影响僵尸的小队规模、背包容量和触发死而复生的概率，不影响其生命值和移动速度。
- 在新月的夜晚，僵尸的背包容量和触发死而复生的概率均为0，此时僵尸不会破坏或放置方块。

## 画廊

{{gallery|mob:zombie=成年僵尸|mob:zombie:baby=幼年僵尸|mob:zombie:golden_armor=穿着金质盔甲的僵尸|mob:zombie:chainmail_armor+iron_spear=穿着锁链盔甲并持有铁矛的僵尸|mob:zombie:iron_armor+iron_pickaxe=穿着铁质盔甲并持有铁镐的僵尸|mob:zombie:diamond_armor+diamond_sword=穿着钻石盔甲并持有钻石剑的僵尸|mob:zombie_raged=僵尸狂暴后转化成的狂暴僵尸}}

## 参见

- {{EntityLink|狂暴僵尸}}
- {{EntityLink|僵尸骑士}}
- [[蜂群小队]]
- [[教程:防御会破坏方块的僵尸]]

## 导航

{{Navbox|mobs}}
