---
title: 尸壳
category: 实体, 敌对生物, 亡灵生物
alias: Husk, 幼年尸壳
brief: 使脚下的土地变为沙子的亡灵敌对生物
almanac: 草地里多出一溜沙，是它走过。它脚下的草和土会变成沙，站在沙上打人更重，挨近它还会没有力气。石头和木板变不成沙，把它引到那上面再打。倒下的可能再站起来，变红的跑得快得多。
---
{{vanilla page}}
{{for|由尸壳转化而成的狂暴生物|狂暴尸壳}}

{{Infobox entity|type=[[敌对生物]]
|images=空闲:mob:husk=成年+mob:husk:baby=幼年;倒地:mob:husk:fallen;武装:mob:husk:golden_armor+iron_sword;持矛:mob:husk:iron_spear
|damage=**近战攻击：**<br>{{AutoDmg|@:component_groups/resurge:off_sand/minecraft:attack/damage}}<br>附加饥饿I（{{@:component_groups/resurge:off_sand/minecraft:attack/effect_duration}}秒）<br>**近战攻击（站在沙子上）：**<br>{{AutoDmg|@:component_groups/resurge:on_sand/minecraft:attack/damage}}<br>附加饥饿I（{{@:component_groups/resurge:on_sand/minecraft:attack/effect_duration}}秒）
|speed=成年：{{@:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}<br>成年（水中或雨中）：{{@:component_groups/resurge:wet_movement_adult/minecraft:movement/value}}<br>幼年：{{@:component_groups/resurge:dry_movement_baby/minecraft:movement/value}}<br>幼年（水中或雨中）：{{@:component_groups/resurge:wet_movement_baby/minecraft:movement/value}}
|equipment=随机的武器、工具和盔甲，{{slink||武装尸壳}}
|second=[[狂暴]]或[[逝者不休]]}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**尸壳（Husk）**是[[僵尸]]的变种，生成于[[沙漠]]和[[沙滩]]，会使走过的土地变为[[沙子]]，站在沙子上时更强。受到[[mcw:伤害|致命伤害]]的尸壳可能在倒下后再次起身。

## 生成

### 自然生成

{{thumb|stage:husk_desert|沙漠中的一群尸壳，其中包括幼年尸壳}}

{{Spawn table}}

尸壳只在地表生成，[[mcw:难度#和平|和平难度]]下不会生成。自然生成的尸壳中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

尸壳还会作为[[mcw:骆驼尸壳|骆驼尸傀]]的骑手，与[[焦骷髅]]一同在沙漠生成。

### 来袭
{{main|血月|守灵|尸潮}}

在沙漠，[[血月]]、[[守灵]]和[[尸潮]]中的僵尸由尸壳代替，但[[僵尸骑士]]的骑手仍为僵尸。[[墓碑]]下的僵尸，以及[[现身]]中围住玩家的僵尸，在沙漠中同样由尸壳代替。

### 转化

尸壳在以下情况下会开始计时，计时结束后不断颤抖，随后转化为[[僵尸]]：

{{wikitable|center}}
| 条件 | 计时 | 颤抖 |
|---|---|---|
| 头部没入[[水]]中 | {{@:component_groups/minecraft:start_zombie_transformation/minecraft:timer/time/min}}秒 | {{@:component_groups/minecraft:convert_to_zombie/minecraft:transformation/delay/value}}秒 |
| 身处[[细雪]]中，且没有穿着任何[[mcw:皮革盔甲|皮革盔甲]] | {{@:component_groups/minecraft:start_frostbite_transformation/minecraft:timer/time/min}}秒 | {{@:component_groups/minecraft:convert_to_zombie/minecraft:transformation/delay/value}}秒 |

在计时结束之前离开水或细雪会使计时中止。转化后的僵尸保留原有的盔甲、手持物品和成幼形态。

[[溺尸]]在[[熔岩]]中停留{{drowned:component_groups/resurge:start_husk_transformation/minecraft:timer/time/min}}秒后，会以相同的方式转化为尸壳。

## 变种

### 幼年尸壳

幼年尸壳的行为与成年尸壳相同，但有以下差别：

- 移动速度为{{@:component_groups/minecraft:zombie_husk_baby/minecraft:movement/value}}，成年尸壳为{{@:component_groups/minecraft:zombie_husk_adult/minecraft:movement/value}}。
- 高0.98格，宽0.49格，可以穿过一格高的空间。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。

会寻找坐骑的幼年尸壳可以骑乘半径{{@:component_groups/minecraft:zombie_husk_jockey/minecraft:behavior.find_mount/within_radius}}格内的多种生物，例如[[鸡]]、[[蜘蛛]]和成年尸壳。被骑乘的成年尸壳移动速度降低20%。

### 武装尸壳

尸壳生成时可能持有[[mcw:武器|武器]]或工具，并可能穿着[[mcw:盔甲|盔甲]]，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

### 狂暴尸壳
{{main|狂暴尸壳}}

狂暴尸壳拥有更高的[[mcw:生命值|生命值]]、伤害和移动速度，并且可以挖开更坚硬的方块。尸壳在以下情况下会转化为狂暴尸壳，并保留原有的装备：

- 受到致命伤害并触发[[#死而复生|死而复生]]时，有{{pct config:rebirth/rage_share}}的概率转化。
- 被附近处于[[逝者不休]]状态的生物召唤时，立即转化。
- 在[[满月]]或血月的夜晚，尸壳开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻转化。正在[[mcw:骑乘|骑乘]]其他生物的尸壳，以及处于逝者不休状态的尸壳除外。

## 掉落物

{{DropTable}}

尸壳被玩家或已驯服的[[狼]]杀死时，有25%的概率掉落自然生成的装备，每级[[mcw:抢夺|抢夺]]使该概率提高1%。尸壳拾取的装备必定掉落。

作为骆驼尸傀的骑手生成的尸壳使用另一张[[mcw:战利品表|战利品表]]，掉落{{range|0|2}}个[[腐肉]]或{{range|0|1}}个[[兔子脚]]。

尸壳在夜间被玩家杀死时还可能掉落1个[[月亮碎片]]，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

### 经验值

成年尸壳被玩家杀死时掉落{{xp|7}}经验，每件装备额外提供{{xp|1|3}}经验；幼年尸壳掉落{{xp|14}}经验，每件装备额外提供{{xp|1|6}}经验。以其他方式死亡的尸壳掉落{{xp|0|1}}经验。

## 行为

### 使土地变为沙子

{{thumb|stage:husk_trail|尸壳穿过草地时留下的沙子，中间的土径没有变化|width=350}}

在[[mcw:主世界|主世界]]，尸壳脚下的土地会变为[[沙子]]，长在上面的植物随之消失，不会掉落物品。尸壳走过的地方因此留下一道沙子。{{config:husk/sand_seconds}}秒后，沙子和植物恢复原状。

{{wikitable|center}}
| 变为沙子的方块 | 随之消失的草木 | 随之消失的花 |
|---|---|---|
| {{BlockLink|草方块}}<br>{{BlockLink|泥土}}<br>{{BlockLink|砂土}}<br>{{BlockLink|灰化土}}<br>{{BlockLink|mcw:菌丝体|菌丝|id=minecraft:mycelium}}<br>{{BlockLink|缠根泥土}}<br>{{BlockLink|泥巴}}<br>{{BlockLink|苔藓块|id=minecraft:moss_block}} | {{BlockLink|矮草丛|id=minecraft:short_grass}}<br>{{BlockLink|蕨|id=minecraft:fern}}<br>{{BlockLink|mcw:矮枯草丛|矮干草丛|id=minecraft:short_dry_grass}}<br>{{BlockLink|mcw:灌木丛|灌木|id=minecraft:bush}}<br>{{BlockLink|mcw:枯叶堆|落叶堆|id=minecraft:leaf_litter}} | {{BlockLink|蒲公英|id=minecraft:dandelion}}<br>{{BlockLink|虞美人|id=minecraft:poppy}}<br>{{BlockLink|蓝花美耳草|id=minecraft:azure_bluet}}<br>{{BlockLink|滨菊|id=minecraft:oxeye_daisy}}<br>{{BlockLink|矢车菊|id=minecraft:cornflower}}<br>{{BlockLink|野花|id=minecraft:wildflowers}} |

在以下情况下，尸壳脚下的土地不会变化：

- 土地的上方有表中植物以外的方块。
- 土地的下方没有可以站立的方块。
- 所在的64×64格区域中，由此产生的沙子和消失的植物合计已达到{{config:limits/sand_max}}格。
- [[mcw:游戏规则|游戏规则]]{{gamerule|mobGriefing}}为`false`。

沙子在此之前被破坏或替换时，该处的土地不再恢复，植物也只有在下方为表中能够变为沙子的方块时才会恢复。植物原来的位置被其他方块占据时，该处的植物不再恢复。位于未加载[[mcw:区块|区块]]中的沙子和植物，在区块重新加载后恢复。

### 沙子上的强化

{{thumb|stage:husk_sand|站在沙子上攻击玩家的尸壳|width=230}}

在主世界，脚下的方块为沙子、[[红沙]]或[[可疑的沙子]]时，尸壳获得以下强化，离开后失去。尸壳在草地和泥土上移动时，站在由自己产生的沙子上，因此同样获得强化。

{{wikitable|center}}
| | 站在其他方块上 | 站在沙子上 |
|---|---|---|
| [[mcw:近战攻击|近战攻击]]伤害（普通难度） | {{hp|@:component_groups/resurge:off_sand/minecraft:attack/damage}} | {{hp|@:component_groups/resurge:on_sand/minecraft:attack/damage}} |
| 近战攻击附加的[[饥饿]]I效果 | {{@:component_groups/resurge:off_sand/minecraft:attack/effect_duration}}秒 | {{@:component_groups/resurge:on_sand/minecraft:attack/effect_duration}}秒 |
| 受到的所有伤害 | 减少{{pct_rest @:component_groups/resurge:off_sand/minecraft:damage_sensor/triggers/0/damage_multiplier}} | 减少{{pct_rest @:component_groups/resurge:on_sand/minecraft:damage_sensor/triggers/0/damage_multiplier}} |

站在沙子上的尸壳还会每{{@:component_groups/resurge:on_sand/minecraft:mob_effect/cooldown_time}}秒使{{@:component_groups/resurge:on_sand/minecraft:mob_effect/effect_range}}格内的攻击目标获得持续{{@:component_groups/resurge:on_sand/minecraft:mob_effect/effect_time}}秒的[[虚弱]]I效果，不需要击中目标。

### 死而复生
{{main|死而复生}}

{{thumb|stage:husk_fallen|从近到远：倒地的尸壳，正在起身的尸壳，转化后的狂暴尸壳}}

尸壳受到致命伤害时，有概率不[[mcw:死亡|死亡]]，而是倒在地上：

{{Moon table|触发概率=pct config:rebirth/chance}}

倒地的尸壳在{{convert|config:second_life/still_ticks}}内静止不动，随后用{{convert|config:second_life/rise_ticks}}起身，在此期间不会受到伤害，也不会造成伤害。起身后，尸壳有{{pct config:rebirth/rage_share}}的概率转化为狂暴尸壳，其余情况下进入[[逝者不休]]状态，表现与处于该状态的僵尸相同。

掉入[[mcw:虚空|虚空]]或被[[mcw:命令|命令]]杀死的尸壳，以及被主手持有[[割耳刀]]的玩家以近战攻击杀死的尸壳会直接死亡。

### 挖掘与搭建
{{main|挖掘|搭建|蜂群小队}}

{{thumb|stage:husk_dig|挖开砂岩墙壁的尸壳|width=300}}

无法接近目标时，尸壳会挖开沿途[[mcw:硬度|硬度]]不超过{{config:tiers/normal/max_hardness}}的方块，或者放置方块，形成阶梯、桥梁和柱子，并与追踪同一目标的其他僵尸类生物组成小队。沙漠中常见方块的挖掘时间如下：

{{Dig table|sand|sandstone}}

尸壳每{{config:tiers/normal/place_seconds}}秒可以放置一个方块，放置的方块会在{{config:limits/placed_seconds}}秒后碎裂。尸壳生成时携带一定数量的[[泥土]]，并会将挖下的方块收入背包：

{{Moon table|生成时携带的方块=config:tiers/normal/start_blocks|背包容量=config:tiers/normal/bag_size|每支小队的成员上限=config:squad/size}}

背包容量为0时，尸壳不会挖掘和搭建。正在追踪目标的尸壳死亡时，掉落背包中{{pct config:death_drop}}的方块。当游戏规则{{gamerule|mobGriefing}}为`false`时，尸壳不会挖掘和搭建。

### 攻击

尸壳会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]和[[守夜人]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的[[村民]]、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]和[[海龟]]，尸壳只有在看见时才会攻击。来袭的尸壳不会主动攻击村民、流浪商人和灾厄村民。尸壳可以在{{@:components/minecraft:follow_range/value}}格内追踪目标。

处于[[尸臭]]状态的玩家和穿着全套[[尸皮套装]]的玩家不会成为尸壳的目标，直至他们攻击僵尸类生物。

持有[[mcw:矛|矛]]的尸壳先后退至距离目标{{@:component_groups/minecraft:not_on_camel_husk/minecraft:behavior.use_kinetic_weapon/reposition_distance/min}}至{{@:component_groups/minecraft:not_on_camel_husk/minecraft:behavior.use_kinetic_weapon/reposition_distance/max}}格处，再冲向目标进行突刺。目标的四周都没有足够的空间供其后退时，尸壳改为贴近目标突刺。

尸壳受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的其他尸壳会将该玩家视为目标。尸壳不会被僵尸类生物、[[女巫]]和[[旋风人]]激怒。

### 拾取物品

尸壳有概率拾取{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。如果新物品的材料更好，尸壳会用其替换原有的装备。尸壳不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]和[[滴水石锥]]。

### 移动与抗性

尸壳免疫[[mcw:火|火]]和熔岩造成的伤害，不会在阳光下[[mcw:着火|着火]]，并且可以在熔岩中行走。尸壳在水中或雨中的移动速度降低15%，身处水中时会寻找{{@:components/minecraft:behavior.move_to_land/search_range}}格内的陆地。

尸壳可以攀爬墙壁，并会从最高{{@:components/minecraft:preferred_path/max_fall_blocks}}格的高处跳下以接近目标。尸壳不会[[mcw:溺水|溺水]]，且免疫[[mcw:冰冻|冰冻]]。

### 破坏方块

在困难难度下，尸壳可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。尸壳会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和细雪，并会寻找水平{{@:components/minecraft:behavior.stomp_turtle_egg/search_range}}格、垂直{{@:components/minecraft:behavior.stomp_turtle_egg/search_height}}格范围内的[[海龟蛋]]，将其踩碎。

### 月亮活动
{{main|月亮活动}}

在血月的夜晚，主世界中的尸壳获得持续至夜晚结束的[[力量]]I效果，在[[日蚀]]的夜晚则获得[[速度]]I效果。

## 音效

{{Sound table|空闲时随机播放=mob.husk.ambient 1.0 0.8–1.2|受伤=mob.husk.hurt 1.0 0.8–1.2|死亡=mob.husk.death 1.0 0.8–1.2|移动=mob.husk.step 0.35 1.0|试图破坏木门=mob.zombie.wood 1.0 1.0|木门被破坏=mob.zombie.woodbreak 1.0 1.0|转化为僵尸=mob.husk.convert_to_zombie 1.0 0.8–1.2|倒地=mob.husk.death 1.0 1.0|起身=mob.husk.ambient 1.0 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.1.0=修改了尸壳的属性、生成规则和掉落物。
|0.1.4=修改了尸壳近战攻击附加的状态效果，并使其对周围的目标施加状态效果。
|0.1.8=尸壳现在免疫火焰伤害。;;尸壳现在会在沙漠和沙滩获得更高的伤害和生命值。;;尸壳在水中和雨中的移动速度现在会降低。;;尸壳现在会破坏植物，并使脚下的土壤变得贫瘠。
|0.2.0=尸壳现在会躲避水。
|0.2.3=将追踪范围由64格缩短至48格。
|0.2.6=将沙子、红沙和沙砾的掉落概率由5%提高至10%，掉落数量由1至3个改为1至5个。
|0.2.9=将皮革的掉落数量加倍。;;尸壳现在会破坏接触到的细雪。
|0.3.0=尸壳现在可以攀爬墙壁。;;使尸壳受到的伤害减少8%。;;将成年尸壳的移动速度改为0.32，幼年改为0.48，追踪目标时不再加速。;;将发现目标的距离由35格缩短至32格。;;将寻找物品的范围由3格扩大至6格。;;近战攻击现在施加饥饿效果，不再施加虚弱效果。;;沙漠和沙滩中的尸壳不再提高生命值，改为提高击退抗性和伤害减免，并对3格内的目标施加虚弱效果。;;土壤最终变为沙子，不再停留在沙砾。;;将土壤变化的间隔由5秒缩短至4秒。;;尸壳现在在受到致命伤害时狂暴，不再在受到普通攻击时狂暴。;;加入了逝者不休。;;尸壳现在会攻击悦灵和灾厄村民。;;提高了掉落的经验。;;加入了海绵作为稀有掉落物，移除了火焰弹。
|0.3.2=尸壳现在会使脚下的土径变为砂土。;;溺尸现在会在熔岩中转化为尸壳。;;将逝者不休状态的抗性提升由III级提高至IV级。;;尸壳不再拾取线、竹子、仙人掌、甜浆果和滴水石锥。
|0.4.0=尸壳脚下的土地现在直接变为沙子，长在上面的植物随之消失，两者在600秒后恢复。;;尸壳不再使耕地、土径和沙砾发生变化。;;土地的变化现在受游戏规则mobGriefing控制。;;强化的条件由位于沙漠或沙滩改为站在沙子上，且不再提高击退抗性。;;尸壳现在会挖掘和放置方块，并组成小队行动。;;尸壳现在拥有背包，死亡时掉落其中一半的方块。;;尸壳受到致命伤害后，现在会先倒在地上，随后起身。;;处于逝者不休状态的尸壳现在每次呻吟都会使一只附近的僵尸类生物狂暴。;;尸壳现在可以持有矛和穿着铜质盔甲。;;尸壳现在会在细雪中转化为僵尸。;;尸壳现在会在转化时保留装备。;;尸壳不再隔着墙壁寻找村民。;;除甜浆果丛外，尸壳不再破坏接触到的植物。;;尸壳现在只在受到玩家攻击时召集同类，范围为20格。;;在夜间被玩家杀死的尸壳，现在可能掉落月亮碎片。}}

## 你知道吗

- 尸壳不会使土地变为红沙，但死亡时可能掉落红沙。
- [[书籍]]《沙》中写道：“屋后的草地上多了一溜沙，从门口数起，正好是一个人的步子。”

## 画廊

{{gallery|mob:husk_raged=尸壳狂暴后转化成的狂暴尸壳|mob:camel_husk=尸壳的坐骑骆驼尸傀|mob:husk:chainmail_armor+iron_shovel=穿着锁链盔甲并持有铁锹的尸壳|mob:husk:iron_armor+iron_spear=穿着铁质盔甲并持有铁矛的尸壳|mob:husk:diamond_armor+diamond_sword=穿着钻石盔甲并持有钻石剑的尸壳|height=170}}

## 参见

- {{EntityLink|狂暴尸壳}}
- {{EntityLink|焦骷髅}}
- {{EntityLink|僵尸}}
- [[蜂群小队]]
- [[死而复生]]

## 导航

{{Navbox|mobs}}
