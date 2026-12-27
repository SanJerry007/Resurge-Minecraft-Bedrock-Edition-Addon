---
title: 僵尸
category: 实体, 敌对生物, 亡灵生物
alias: Zombie, 幼年僵尸
brief: 会挖开墙壁、搭建阶梯的常见亡灵敌对生物
almanac: 墙上多出洞，或者墙边多出一排台阶，是它们来过。它们成队来，有的挖，有的搭，手里捧着的就是下一块。先打正在动手的那几只。倒下的可能再站起来：变红的跑得快得多；站着不动、只盯着你的，会让旁边的一只只变红，先把它解决。
---
{{vanilla page}}
{{for|由僵尸转化而成的狂暴生物|狂暴僵尸}}

{{Infobox entity|type=[[敌对生物]]
|images=空闲:mob:zombie=成年+mob:zombie:baby=幼年;倒地:mob:zombie:fallen;武装:mob:zombie:iron_armor+iron_sword;持矛:mob:zombie:iron_spear
|equipment=随机的武器、工具和盔甲，{{slink||武装僵尸}}
|second=[[狂暴]]或[[#逝者不休|逝者不休]]}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**僵尸（Zombie）**是一种常见的亡灵[[敌对生物]]，会成队挖开墙壁、搭建阶梯，以接近目标。受到[[mcw:伤害|致命伤害]]的僵尸可能在倒下后再次起身。

## 生成

### 自然生成

{{thumb|stage:zombie_night|夜晚生成的一群僵尸，其中包括幼年僵尸、武装僵尸和僵尸村民|width=300}}

{{Spawn table}}

僵尸在地表和地下均可生成，[[mcw:难度#和平|和平难度]]下不会生成。在[[冰封洞穴]]和[[mcw:硫黄洞穴|硫黄洞穴]]，每只僵尸有9%的概率以[[僵尸村民]]的形态生成，在其他[[mcw:生物群系|生物群系]]中为5%。

自然生成的僵尸中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

除此之外，僵尸还会以下列方式出现：

- 作为[[僵尸马]]的骑手，在[[mcw:热带草原|热带草原]]、[[mcw:平原|平原]]和[[雪原]]生成。
- 由[[幻翼]]在飞行中投下，均为幼年。
- 从[[墓地]]的部分[[墓碑]]下爬出，每次{{range|1|3}}只，其中一些持有工具或武器，或穿着盔甲。
- 在[[现身]]的夜晚，围在被人影带走的玩家四周。

### 来袭
{{main|血月|守灵|尸潮}}

僵尸可能参加[[血月]]的来袭，以及[[守灵]]的第一次和第三次来袭。在[[mcw:村庄|村庄]]附近，玩家还可能在夜间遭遇由僵尸组成的[[尸潮]]。

[[僵尸骑士]]是[[头领]]之一，由戴着[[铁头盔]]、手持[[铁矛]]的僵尸骑乘僵尸马组成，每次出现{{config:captains/zombie_knight/0/count}}只，附近有多名玩家时数量增加。它们可能带领血月和守灵的最后一次来袭，也会带领尸潮。

随来袭出现的僵尸，以及墓碑下和现身中的僵尸，在部分生物群系中由当地的变种代替：

| 生物群系 | 代替僵尸的生物 |
|---|---|
| 积雪的生物群系 | {{EntityLink|极寒之噬}} |
| [[沙漠]] | {{EntityLink|尸壳}} |

### 转化

{{thumb|stage:zombie_drown|在水下停留后转化为溺尸的僵尸}}

僵尸在以下情况下会开始计时，计时结束后不断颤抖，随后转化为其他生物：

{{wikitable|center}}
| 条件 | 计时 | 颤抖 | 结果 |
|---|---|---|---|
| 头部没入[[水]]中 | {{@:component_groups/minecraft:start_drowned_transformation/minecraft:timer/time/min}}秒 | {{@:component_groups/minecraft:convert_to_drowned/minecraft:transformation/delay/value}}秒 | [[溺尸]] |
| 身处[[细雪]]中，且没有穿着任何[[mcw:皮革盔甲|皮革盔甲]] | {{@:component_groups/minecraft:start_frostbite_transformation/minecraft:timer/time/min}}秒 | {{@:component_groups/minecraft:convert_to_frostbite/minecraft:transformation/delay/value}}秒 | [[极寒之噬]] |

在计时结束之前离开水或细雪会使计时中止。转化后的生物保留原有的盔甲、手持物品和成幼形态。

尸壳和极寒之噬的头部没入水中时，以及尸壳和溺尸身处细雪中时，会以相同的方式转化为僵尸。

## 变种

### 幼年僵尸

{{thumb|stage:zombie_jockey|骑乘鸡的幼年僵尸|width=220}}

幼年僵尸的行为与成年僵尸相同，但有以下差别：

- 移动速度为{{@:component_groups/minecraft:zombie_baby/minecraft:movement/value}}，成年僵尸为{{@:component_groups/minecraft:zombie_adult/minecraft:movement/value}}。
- 高0.98格，宽0.49格，可以穿过一格高的空间。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。

会寻找坐骑的幼年僵尸可以骑乘半径{{@:component_groups/minecraft:zombie_jockey/minecraft:behavior.find_mount/within_radius}}格内的多种生物，例如[[鸡]]、[[蜘蛛]]和成年僵尸。被骑乘的成年僵尸移动速度降低20%。

### 武装僵尸

僵尸生成时可能持有[[mcw:武器|武器]]或工具，并可能穿着[[mcw:盔甲|盔甲]]，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

### 狂暴僵尸
{{main|狂暴僵尸}}

狂暴僵尸拥有更高的[[mcw:生命值|生命值]]、伤害和移动速度，不会在阳光下着火，并且可以挖开更坚硬的方块。僵尸在以下情况下会转化为狂暴僵尸，并保留原有的装备：

- 受到致命伤害并触发[[#死而复生|死而复生]]时，有{{pct config:rebirth/rage_share}}的概率转化。
- 被附近处于[[#逝者不休|逝者不休]]状态的生物召唤时，立即转化。
- 在[[满月]]或血月的夜晚，僵尸开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻转化。正在[[mcw:骑乘|骑乘]]其他生物的僵尸，以及处于逝者不休状态的僵尸除外。

作为头领的僵尸不会狂暴。

### 其他变种

- [[尸壳]]生成于沙漠和沙滩，会将走过的土地变为沙子，不会在阳光下[[mcw:着火|着火]]。
- [[溺尸]]生成于海洋、河流、溶洞和下界，会在水中将玩家向下拖拽，并掀翻停住的船。
- [[极寒之噬]]生成于积雪的生物群系，会使附近的水面结冰。
- [[僵尸村民]]的每次攻击造成随机的伤害，头顶的光点数量随下一次攻击的伤害增加。

## 掉落物

{{DropTable}}

僵尸被玩家或已驯服的[[狼]]杀死时，有25%的概率掉落自然生成的装备，每级[[mcw:抢夺|抢夺]]使该概率提高1%。僵尸拾取的装备必定掉落。

僵尸在夜间被玩家杀死时还可能掉落1个[[月亮碎片]]，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

### 经验值

成年僵尸被玩家杀死时掉落{{xp|5}}经验，每件装备额外提供{{xp|1|3}}经验；幼年僵尸掉落{{xp|10}}经验，每件装备额外提供{{xp|1|6}}经验。以其他方式死亡的僵尸掉落{{xp|0|1}}经验。

## 行为

### 挖掘与搭建
{{main|挖掘|搭建|蜂群小队}}

{{thumb|stage:zombie_dig|僵尸挖开了墙壁上方的方块，正在挖掘下方的方块|width=300}}
{{thumb|stage:zombie_build|用泥土搭建阶梯以登上屋顶的僵尸|width=300}}

无法接近目标时，僵尸会挖开沿途的方块，或者放置方块，形成阶梯、桥梁和柱子。追踪同一目标的僵尸组成小队，由其中的数只负责挖掘和搭建，其余的沿打通的路线前进。动手之前，僵尸先转向要挖掘或放置方块的位置，停顿片刻，再挥动手臂。

僵尸可以挖开[[mcw:硬度|硬度]]不超过{{config:tiers/normal/max_hardness}}的方块，所需时间由方块的硬度决定，最多{{config:dig/workers}}只僵尸可以共同挖掘一个方块：

{{Dig table|dirt|sand|glass}}

僵尸每{{config:tiers/normal/place_seconds}}秒可以放置一个方块，放置的方块会在{{config:limits/placed_seconds}}秒后碎裂。僵尸生成时携带一定数量的[[泥土]]，并会将挖下的方块收入背包。追踪目标时，它的副手会拿着下一个要放置的方块。

{{Moon table|生成时携带的方块=config:tiers/normal/start_blocks|背包容量=config:tiers/normal/bag_size|每支小队的成员上限=config:squad/size}}

背包容量为0时，僵尸不会挖掘和搭建。正在追踪目标的僵尸死亡时，掉落背包中{{pct config:death_drop}}的方块。当[[mcw:游戏规则|游戏规则]]{{gamerule|mobGriefing}}为`false`时，僵尸不会挖掘和搭建。

### 死而复生
{{main|死而复生}}

{{thumb|stage:zombie_fallen|受到致命伤害后倒地的僵尸}}

僵尸受到致命伤害时，有概率不[[mcw:死亡|死亡]]，而是倒在地上：

{{Moon table|触发概率=pct config:rebirth/chance}}

倒地的僵尸在{{convert|config:second_life/still_ticks}}内静止不动，随后用{{convert|config:second_life/rise_ticks}}起身，在此期间不会受到伤害，也不会造成伤害。起身后，僵尸有{{pct config:rebirth/rage_share}}的概率转化为狂暴僵尸，其余情况下进入逝者不休状态。

以下僵尸会直接死亡：

- 头领。
- 掉入[[mcw:虚空|虚空]]或被[[mcw:命令|命令]]杀死的僵尸。
- 被主手持有[[割耳刀]]的玩家以[[mcw:近战攻击|近战攻击]]杀死的僵尸。

### 逝者不休

{{thumb|stage:zombie_undying|处于逝者不休状态的僵尸注视着玩家，附近的僵尸接连狂暴|width=300}}

**逝者不休（Undying）**是僵尸起身后的一种状态。处于逝者不休状态的僵尸站在原地，注视目标，反复仰头发出呻吟，每次呻吟都会使半径{{@:component_groups/resurge:send_event/minecraft:behavior.send_event/event_choices/0/max_activation_range}}格内的一只僵尸、尸壳、极寒之噬或溺尸转化为对应的狂暴生物。第一次转化发生在约1秒后，此后约每0.75秒一次，直至附近没有可以转化的生物。僵尸村民、头领、倒在地上或被封入浮冰的生物，以及同样处于该状态的生物不受影响。此后，该僵尸缓慢地走向目标。

处于逝者不休状态的僵尸每秒失去{{hp|2}}生命值，直至死亡，并持续拥有以下[[mcw:状态效果|状态效果]]：{{effects @:events/resurge:undying/queue_command/command}}。它不会挖掘和搭建，不会再次触发死而复生，不会转化为溺尸或极寒之噬，也不会在满月和血月的夜晚狂暴。

[[尸壳]]和[[溺尸]]也会进入逝者不休状态。

### 攻击

僵尸会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]和[[守夜人]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的[[村民]]、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]和[[海龟]]，僵尸只有在看见时才会攻击。来袭的僵尸不会主动攻击村民、流浪商人和灾厄村民。僵尸可以在{{@:components/minecraft:follow_range/value}}格内追踪目标。

处于[[尸臭]]状态的玩家和穿着全套[[尸皮套装]]的玩家不会成为僵尸的目标，直至他们攻击僵尸类生物。

僵尸在普通难度下的每次近战攻击造成{{hp|@:components/minecraft:attack/damage}}伤害。持有[[mcw:矛|矛]]的僵尸先后退至距离目标{{@:component_groups/minecraft:not_on_zombie_horse/minecraft:behavior.use_kinetic_weapon/reposition_distance/min}}至{{@:component_groups/minecraft:not_on_zombie_horse/minecraft:behavior.use_kinetic_weapon/reposition_distance/max}}格处，再冲向目标进行突刺。目标的四周都没有足够的空间供其后退时，僵尸改为贴近目标突刺。

僵尸受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的其他僵尸会将该玩家视为目标。僵尸不会被僵尸类生物、[[女巫]]和[[旋风人]]激怒。

### 拾取物品

僵尸有概率拾取{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。如果新物品的材料更好，僵尸会用其替换原有的装备。僵尸不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]和[[滴水石锥]]。

### 移动与抗性

僵尸会在阳光下着火，除非头部戴有物品。着火的僵尸会以{{@:components/minecraft:behavior.flee_sun/speed_multiplier}}倍的速度前往阴影处。

僵尸可以攀爬墙壁，并会从最高{{@:components/minecraft:preferred_path/max_fall_blocks}}格的高处跳下以接近目标。僵尸不会[[mcw:溺水|溺水]]，且免疫[[mcw:冰冻|冰冻]]。僵尸受到的所有伤害减少{{pct_rest @:components/minecraft:damage_sensor/triggers/0/damage_multiplier}}。

### 破坏方块

在困难难度下，僵尸可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。僵尸会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和细雪，并会寻找水平{{@:components/minecraft:behavior.stomp_turtle_egg/search_range}}格、垂直{{@:components/minecraft:behavior.stomp_turtle_egg/search_height}}格范围内的[[海龟蛋]]，将其踩碎。

### 月亮活动
{{main|月亮活动}}

在血月的夜晚，[[mcw:主世界|主世界]]中的僵尸获得持续至夜晚结束的[[力量]]I效果，在[[日蚀]]的夜晚则获得[[速度]]I效果。

## 音效

{{Sound table|空闲时随机播放=mob.zombie.say 1.0 0.8–1.2|受伤=mob.zombie.hurt 1.0 0.8–1.2|死亡=mob.zombie.death 1.0 0.8–1.2|移动=mob.zombie.step 0.45 1.0|试图破坏木门=mob.zombie.wood 1.0 1.0|木门被破坏=mob.zombie.woodbreak 1.0 1.0|转化为极寒之噬=mob.zombie.converted_to_frostbite 1.0 1.0|倒地=mob.zombie.death 1.0 1.0|起身=mob.zombie.say 1.0 0.6}}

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
|0.4.0=僵尸现在会挖掘和放置方块，并组成小队行动。;;僵尸现在拥有背包，死亡时掉落其中一半的方块。;;僵尸受到致命伤害后，现在会先倒在地上，随后起身。;;处于逝者不休状态的僵尸现在每次呻吟都会使一只附近的僵尸类生物狂暴。;;僵尸现在可以持有矛和穿着铜质盔甲。;;僵尸现在会在细雪中转化为极寒之噬。;;僵尸现在会在转化时保留装备。;;僵尸不再隔着墙壁寻找村民。;;僵尸不再破坏接触到的仙人掌和竹子。;;僵尸现在只在受到玩家攻击时召集同类，范围为20格。;;在夜间被玩家杀死的僵尸，现在可能掉落月亮碎片。;;骑乘鸡的幼年僵尸被玩家杀死时，现在会掉落音乐唱片。}}

## 你知道吗

- 月亮等级影响僵尸的小队规模、背包容量和触发死而复生的概率，不影响其生命值、伤害和移动速度。
- 在没有月亮活动的[[新月]]当天，僵尸不会挖掘和搭建，受到致命伤害时也必定死亡。

## 画廊

{{gallery|mob:zombie_raged=僵尸狂暴后转化成的狂暴僵尸|mob:zombie_horse:rider=僵尸骑士|mob:zombie:golden_armor=穿着金质盔甲的僵尸|mob:zombie:chainmail_armor+iron_spear=穿着锁链盔甲并持有铁矛的僵尸|mob:zombie:iron_armor+iron_pickaxe=穿着铁质盔甲并持有铁镐的僵尸|mob:zombie:diamond_armor+diamond_sword=穿着钻石盔甲并持有钻石剑的僵尸|height=170}}

## 参见

- {{EntityLink|狂暴僵尸}}
- {{EntityLink|僵尸骑士}}
- [[蜂群小队]]
- [[死而复生]]
- [[教程:防御会破坏方块的僵尸]]

## 导航

{{Navbox|mobs}}
