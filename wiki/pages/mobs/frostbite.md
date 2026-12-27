---
title: 极寒之噬
category: 实体, 敌对生物, 亡灵生物
alias: Frostbite, 冻尸, 幼年极寒之噬
brief: 会冻结水面并将自身封入冰中的亡灵敌对生物
almanac: 水面上多出一条冰路，是它走过来的。它走到哪儿冻到哪儿，水拦不住它。倒下时它可能把自己封进冰里，把冰敲碎，它才算死。
---
{{vanilla page|冻尸}}
{{for|由极寒之噬转化而成的狂暴生物|狂暴极寒之噬}}

{{Infobox entity|type=[[敌对生物]]
|images=空闲:mob:frostbite=成年+mob:frostbite:baby=幼年;手持冰球:mob:frostbite:ice_ball;武装:mob:frostbite:iron_armor+iron_sword
|damage=**近战攻击：**<br>{{AutoDmg|@:component_groups/minecraft:melee_mode/minecraft:attack/damage}}<br>附加霜冻II（{{@:component_groups/minecraft:melee_mode/minecraft:attack/effect_duration}}秒）<br>**远程攻击（[[冰球]]）：**<br>{{AutoDmg|2}}
|speed=成年：{{@:components/minecraft:movement/value}}<br>幼年：{{@:component_groups/minecraft:frostbite_baby/minecraft:movement/value}}
|equipment=冰球（{{weight @:events/minecraft:entity_spawned/randomize/0/randomize 0}}）
|second={{slink||冰封}}}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**极寒之噬（Frostbite）**，在Java版中称为**冻尸**，是一种生成于积雪[[mcw:生物群系|生物群系]]的亡灵[[敌对生物]]。它会冻结附近的水面，并可能在受到[[mcw:伤害|致命伤害]]时将自身封入冰中。

## 生成

### 自然生成

{{thumb|stage:frostbite_snow|雪原上的一群极寒之噬，其中一只手持冰球}}

| 生物群系 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| [[冰封洞穴]] | 50 | 2–4 | 0–7 |
| [[冰封山峰]]、[[mcw:冰刺之地|冰刺之地]]、[[mcw:冻洋|冻洋]]、[[mcw:冰冻深海|冰冻深海]]、[[mcw:冻河|冻河]] | 45 | 2–4 | 0–7 |
| [[雪原]]、[[尖峭山峰]]、[[积雪山坡]] | 25 | 2–4 | 0–7 |

在冰封洞穴中，极寒之噬在地表和地下均可生成；在其他生物群系中，极寒之噬只在地表生成。[[mcw:难度#和平|和平难度]]下不会生成。自然生成的极寒之噬中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

### 来袭
{{main|血月|守灵|尸潮}}

在积雪的生物群系，[[血月]]、[[守灵]]和[[尸潮]]中的僵尸由极寒之噬代替，但[[僵尸骑士]]的骑手仍为僵尸。[[墓碑]]下的僵尸，以及[[现身]]中围住玩家的僵尸，在积雪的生物群系中同样由极寒之噬代替。

### 转化

没有穿着任何[[mcw:皮革盔甲|皮革盔甲]]的[[僵尸]]在[[细雪]]中停留{{zombie:component_groups/minecraft:start_frostbite_transformation/minecraft:timer/time/min}}秒后开始颤抖，再经过{{zombie:component_groups/minecraft:convert_to_frostbite/minecraft:transformation/delay/value}}秒转化为极寒之噬。

极寒之噬的头部没入[[水]]中{{@:component_groups/minecraft:start_zombie_transformation/minecraft:timer/time/min}}秒后开始颤抖，再经过{{@:component_groups/minecraft:convert_to_zombie/minecraft:transformation/delay/value}}秒转化为僵尸。在开始颤抖之前离开水会使计时中止。转化后的僵尸保留原有的盔甲、手持物品和成幼形态。

## 变种

### 幼年极寒之噬

幼年极寒之噬的行为与成年极寒之噬相同，但有以下差别：

- 移动速度为{{@:component_groups/minecraft:frostbite_baby/minecraft:movement/value}}，成年极寒之噬为{{@:components/minecraft:movement/value}}。
- 高0.98格，宽0.49格，可以穿过一格高的空间。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。

会寻找坐骑的幼年极寒之噬可以骑乘半径{{@:component_groups/minecraft:frostbite_baby_jockey/minecraft:behavior.find_mount/within_radius}}格内的多种生物，例如[[鸡]]、[[狼]]和成年极寒之噬。

### 手持冰球的极寒之噬

{{weight @:events/minecraft:entity_spawned/randomize/0/randomize 0}}的极寒之噬在生成时手持[[冰球]]，能够进行[[#投掷冰球|远程攻击]]，其余的空手。极寒之噬生成时不会持有其他武器，也不会穿着[[mcw:盔甲|盔甲]]，但可以拾取并装备这些物品。

### 狂暴极寒之噬
{{main|狂暴极寒之噬}}

狂暴极寒之噬拥有更高的[[mcw:生命值|生命值]]、伤害和移动速度，不会在阳光下着火，并且可以挖开更坚硬的方块。极寒之噬在以下情况下会转化为狂暴极寒之噬，并保留原有的装备：

- 将自身[[#冰封|封入浮冰]]，且浮冰没有被破坏。
- 被附近处于[[逝者不休]]状态的[[僵尸]]、[[尸壳]]或[[溺尸]]召唤时，立即转化。
- 在[[满月]]或血月的夜晚，极寒之噬开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻转化。正在[[mcw:骑乘|骑乘]]其他生物的极寒之噬，以及被封入浮冰的极寒之噬除外。

## 掉落物

{{DropTable}}

极寒之噬被玩家或已驯服的狼杀死时，有25%的概率掉落生成时手持的冰球，每级[[mcw:抢夺|抢夺]]使该概率提高1%。极寒之噬拾取的装备必定掉落。

极寒之噬在夜间被玩家杀死时还可能掉落1个[[月亮碎片]]，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

### 经验值

成年极寒之噬被玩家杀死时掉落{{xp|7}}经验，每件装备额外提供{{xp|1|3}}经验；幼年极寒之噬掉落{{xp|14}}经验，每件装备额外提供{{xp|1|6}}经验。以其他方式死亡的极寒之噬掉落{{xp|0|1}}经验。

## 行为

### 冻结水面

{{thumb|stage:frostbite_path|走过水面的极寒之噬，僵尸和幼年极寒之噬跟随其后|width=300}}

在[[mcw:主世界|主世界]]，极寒之噬会将周围{{config:frostbite/path_radius/0}}格内的水面冻结为[[mcw:霜冰|霜冰]]，因此可以从河流和湖泊上走过，跟随其后的其他生物也可以沿冰面行走。霜冰至多存在{{config:frostbite/ice_seconds}}秒，随后恢复为[[水]]。

在以下情况下，水不会冻结：

- 上方有其他方块。
- 有玩家或其他实体浸在其中。
- 位置高于极寒之噬的脚部，或低于其脚下一格。
- 所在的64×64格区域中，由此形成的霜冰已达到{{config:limits/ice_max}}个。
- [[mcw:游戏规则|游戏规则]]{{gamerule|mobGriefing}}为`false`。

### 冰封
{{main|死而复生}}

{{thumb|stage:frostbite_seal|玩家用铁镐挖掘封住极寒之噬的浮冰，一圈白点标示破冰时影响的范围|width=300}}

极寒之噬受到致命伤害时，有概率不[[mcw:死亡|死亡]]，而是将自身封入2块[[浮冰]]中：

{{Moon table|触发概率=pct config:rebirth/chance}}

触发后，极寒之噬先向远离攻击者的方向退开，落地后被浮冰封住，持续{{config:frostbite/seal_seconds}}秒。冰封期间，极寒之噬无法移动，只有双手露在浮冰外面，地面上每{{convert|10}}出现一圈以它为中心、半径为{{config:frostbite/shatter_radius}}格的灰白色粒子，同时传出音高逐渐升高的玻璃破碎声。从触发到冰封结束，极寒之噬不会受到伤害，也不会造成伤害。

{{thumb|stage:frostbite_shatter|破冰而出的狂暴极寒之噬|width=300}}

冰封的结果取决于浮冰是否完好：

| 浮冰 | 结果 |
|---|---|
| 任意一块被破坏 | 极寒之噬立即死亡。浮冰由玩家破坏时，极寒之噬视为被该玩家杀死。 |
| 保持完好 | 极寒之噬转化为[[狂暴极寒之噬]]，并使半径{{config:frostbite/shatter_radius}}格内的玩家获得{{config:frostbite/shatter_seconds}}秒的[[霜冻]]II效果。 |

当游戏规则{{gamerule|mobGriefing}}为`false`，或所在位置无法放置浮冰时，极寒之噬立即转化为狂暴极寒之噬。

掉入[[mcw:虚空|虚空]]或被[[mcw:命令|命令]]杀死的极寒之噬，以及被主手持有[[割耳刀]]的玩家以[[mcw:近战攻击|近战攻击]]杀死的极寒之噬会直接死亡。与僵尸不同，极寒之噬不会进入逝者不休状态。

### 投掷冰球

{{thumb|stage:frostbite_ball|向玩家投掷冰球的极寒之噬|width=300}}

手持冰球的极寒之噬在目标距离超过{{@:component_groups/minecraft:mode_switcher/minecraft:target_nearby_sensor/outside_range}}格时投掷冰球，投掷的同时继续接近目标；目标进入{{@:component_groups/minecraft:mode_switcher/minecraft:target_nearby_sensor/inside_range}}格内后，它改用近战攻击。冰球的射程为{{@:component_groups/minecraft:ranged_mode_normal/minecraft:behavior.ranged_attack/attack_range/max}}格，会击退命中的目标，在普通难度下造成{{hp|2}}伤害。两次投掷的间隔由[[mcw:难度|难度]]决定：

{{wikitable|center}}
| 难度 | 间隔 |
|---|---|
| 简单 | {{@:component_groups/minecraft:ranged_mode_easy/minecraft:behavior.ranged_attack/attack_interval/min}}秒 |
| 普通 | {{@:component_groups/minecraft:ranged_mode_normal/minecraft:behavior.ranged_attack/attack_interval/min}}–{{@:component_groups/minecraft:ranged_mode_normal/minecraft:behavior.ranged_attack/attack_interval/max}}秒 |
| 困难 | {{@:component_groups/minecraft:ranged_mode_hard/minecraft:behavior.ranged_attack/attack_interval/min}}–{{@:component_groups/minecraft:ranged_mode_hard/minecraft:behavior.ranged_attack/attack_interval/max}}秒 |

### 挖掘与搭建
{{main|挖掘|搭建|蜂群小队}}

无法接近目标时，极寒之噬会挖开沿途[[mcw:硬度|硬度]]不超过{{config:tiers/normal/max_hardness}}的方块，或者放置方块，形成阶梯、桥梁和柱子，并与追踪同一目标的其他僵尸类生物组成小队。积雪的生物群系中常见方块的挖掘时间如下：

{{Dig table|snow|ice|packed_ice}}

极寒之噬每{{config:tiers/normal/place_seconds}}秒可以放置一个方块，放置的方块会在{{config:limits/placed_seconds}}秒后碎裂。极寒之噬生成时携带一定数量的[[泥土]]，并会将挖下的方块收入背包：

{{Moon table|生成时携带的方块=config:tiers/normal/start_blocks|背包容量=config:tiers/normal/bag_size|每支小队的成员上限=config:squad/size}}

背包容量为0时，极寒之噬不会挖掘和搭建。正在追踪目标的极寒之噬死亡时，掉落背包中{{pct config:death_drop}}的方块。当游戏规则{{gamerule|mobGriefing}}为`false`时，极寒之噬不会挖掘和搭建。

### 攻击

极寒之噬会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]和[[守夜人]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的[[村民]]、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]和[[海龟]]，极寒之噬只有在看见时才会攻击。来袭的极寒之噬不会主动攻击村民、流浪商人和灾厄村民。极寒之噬可以在{{@:components/minecraft:follow_range/value}}格内追踪目标。

处于[[尸臭]]状态的玩家和穿着全套[[尸皮套装]]的玩家不会成为极寒之噬的目标，直至他们攻击僵尸类生物。

极寒之噬在普通难度下的每次近战攻击造成{{hp|@:component_groups/minecraft:melee_mode/minecraft:attack/damage}}伤害，并使目标获得{{@:component_groups/minecraft:melee_mode/minecraft:attack/effect_duration}}秒的霜冻II效果。

极寒之噬受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的其他极寒之噬会将该玩家视为目标。极寒之噬不会被僵尸类生物、[[女巫]]和[[旋风人]]激怒。

### 拾取物品

极寒之噬有概率拾取{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。如果新物品的材料更好，极寒之噬会用其替换原有的装备。极寒之噬优先手持冰球，拾取冰球后改为投掷冰球。极寒之噬不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]和[[滴水石锥]]。

### 移动与抗性

极寒之噬会在阳光下[[mcw:着火|着火]]，火、燃烧和[[熔岩]]对其造成的伤害变为原来的{{@:components/minecraft:damage_sensor/triggers/0/damage_multiplier}}倍。

极寒之噬可以站在细雪上而不陷入其中，也可以在[[mcw:脆冰|脆冰]]上行走而不使其碎裂，并且免疫[[mcw:冰冻|冰冻]]和霜冻效果。极寒之噬不会[[mcw:溺水|溺水]]，身处水中时会寻找{{@:components/minecraft:behavior.move_to_land/search_range}}格内的陆地。

极寒之噬可以攀爬墙壁，并会从最高{{@:components/minecraft:preferred_path/max_fall_blocks}}格的高处跳下以接近目标。

### 破坏方块

在困难难度下，极寒之噬可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。极寒之噬会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和[[海龟蛋]]，并会寻找水平{{@:components/minecraft:behavior.stomp_turtle_egg/search_range}}格、垂直{{@:components/minecraft:behavior.stomp_turtle_egg/search_height}}格范围内的海龟蛋，将其踩碎。

### 月亮活动
{{main|月亮活动}}

在血月的夜晚，主世界中的极寒之噬获得持续至夜晚结束的[[力量]]I效果，在[[日蚀]]的夜晚则获得[[速度]]I效果。

## 音效

{{Sound table|空闲时随机播放=mob.frostbite.ambient 1.0 0.8–1.2|受伤=mob.frostbite.hurt 1.0 0.8–1.2|死亡=mob.frostbite.death 1.0 0.8–1.2|移动=mob.frostbite.step 0.45 1.0|投掷冰球=mob.frostbite.shoot 1.0 0.8–1.2|试图破坏木门=mob.zombie.wood 1.0 1.0|木门被破坏=mob.zombie.woodbreak 1.0 1.0|转化为僵尸=mob.frostbite.converted_to_zombie 1.0 1.0|被浮冰封住=random.glass 2.0 0.5|冰封期间=random.glass 0.6 0.77–1.6|冰封结束=random.glass 2.0 0.8}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=修改了极寒之噬的属性、攻击目标和掉落物。;;极寒之噬现在会冻结附近的水面。;;极寒之噬现在可能在受到致命伤害时将自身封入浮冰。;;加入了狂暴极寒之噬，可由极寒之噬转化而成。;;极寒之噬现在会挖掘和放置方块，并组成小队行动。;;极寒之噬现在可以攀爬墙壁。;;在积雪的生物群系来袭的僵尸，现在由极寒之噬代替。;;在夜间被玩家杀死的极寒之噬，现在可能掉落月亮碎片。}}

## 你知道吗

- 简体中文基岩版将这种生物称为极寒之噬，Java版则称为冻尸。
- 极寒之噬冻结水面的效果与[[mcw:冰霜行者|冰霜行者]]魔咒相似，两者都会产生霜冰。

## 画廊

{{gallery|mob:frostbite_raged=极寒之噬狂暴后转化成的狂暴极寒之噬|mob:frostbite:leather_armor=穿着皮革盔甲的极寒之噬|mob:frostbite:chainmail_armor+ice_ball=穿着锁链盔甲并手持冰球的极寒之噬|mob:frostbite:diamond_armor+diamond_sword=穿着钻石盔甲并持有钻石剑的极寒之噬|height=170}}

## 参见

- {{EntityLink|狂暴极寒之噬}}
- {{EntityLink|流浪者}}
- {{EntityLink|僵尸}}
- [[蜂群小队]]
- [[死而复生]]

## 导航

{{Navbox|mobs}}
