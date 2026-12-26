---
title: 极寒之噬
category: 实体, 敌对生物, 亡灵生物
alias: Frostbite, 冻尸, 幼年极寒之噬
brief: 会冻结水面并将自己冰封的亡灵敌对生物
almanac: 水面上多出一条冰路，是它走过来的。它走到哪儿冻到哪儿，水拦不住它。倒下时它会把自己封进冰里，把冰敲碎，它才算死。
---
{{vanilla page|冻尸}}

{{Infobox entity|type=[[敌对生物]]
|images=空闲:mob:frostbite=成年+mob:frostbite:baby=幼年;武装:mob:frostbite:iron_armor+iron_sword
|damage=<b>近战攻击：</b><br>{{AutoDmg|@:component_groups/minecraft:melee_mode/minecraft:attack/damage}}<br>附加霜冻（{{@:component_groups/minecraft:melee_mode/minecraft:attack/effect_duration}}秒）<br><b>远程攻击：</b><br>[[冰球]]，附加霜冻（{{config:frostbite/ball_seconds/0}}秒）
|speed=成年：{{@:components/minecraft:movement/value}}<br>幼年：{{@:component_groups/minecraft:frostbite_baby/minecraft:movement/value}}
|equipment=[[冰球]]（{{weight @:events/minecraft:entity_spawned/randomize/0/randomize 0}}）
|second={{slink||冰封}}}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**极寒之噬（Frostbite）**，在Java版中称为**冻尸**，是一种生成于积雪[[mcw:生物群系|生物群系]]的亡灵[[敌对生物]]。极寒之噬会冻结附近的水面，并可能在受到[[mcw:伤害|致命伤害]]时将自己封入冰中。

## 生成

### 自然生成

极寒之噬在亮度不高于7的地表成群生成，每群2至4只；在[[冰封洞穴]]中也会在地下生成。

| 生物群系 | 生成权重 |
|---|---|
| [[冰封洞穴]] | 50 |
| [[冰封山峰]]、[[mcw:冰刺之地|冰刺之地]]、[[mcw:冻洋|冻洋]]、[[mcw:冰冻深海|冰冻深海]]、[[mcw:冻河|冻河]] | 45 |
| [[雪原]]、[[尖峭山峰]]、[[积雪山坡]] | 25 |

[[mcw:难度#和平|和平难度]]下不会生成极寒之噬。自然生成的极寒之噬中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

### 月亮活动和遭遇
{{main|月亮活动|遭遇}}

在积雪的生物群系中，来袭的僵尸由极寒之噬代替，[[墓地]]中的僵尸也由极寒之噬代替。

### 转化

[[僵尸]]在[[细雪]]中停留{{zombie:component_groups/minecraft:start_frostbite_transformation/minecraft:timer/time/min}}秒后开始颤抖，再经过{{zombie:component_groups/minecraft:convert_to_frostbite/minecraft:transformation/delay/value}}秒转化为极寒之噬。穿着任意一件皮革盔甲的僵尸不会转化。

极寒之噬在以下情况下会转化为其他生物：

| 条件 | 开始转化 | 完成转化 | 结果 |
|---|---|---|---|
| 头部没入[[水]]中 | {{@:component_groups/minecraft:start_zombie_transformation/minecraft:timer/time/min}}秒 | {{@:component_groups/minecraft:convert_to_zombie/minecraft:transformation/delay/value}}秒 | [[僵尸]] |
| [[狂暴]] | 无 | 立即 | [[狂暴极寒之噬]] |

## 变种

### 幼年极寒之噬

幼年极寒之噬的行为与成年极寒之噬相同，但有以下差别：

- 移动速度为{{@:component_groups/minecraft:frostbite_baby/minecraft:movement/value}}，成年为{{@:components/minecraft:movement/value}}。
- 高0.98格，宽0.49格，可以穿过一格高的空间。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。

会寻找坐骑的幼年极寒之噬可以骑乘半径{{@:component_groups/minecraft:frostbite_baby_jockey/minecraft:behavior.find_mount/within_radius}}格内的多种生物。

### 持有冰球的极寒之噬

{{weight @:events/minecraft:entity_spawned/randomize/0/randomize 0}}的极寒之噬生成时手持[[冰球]]，可以进行远程攻击。极寒之噬不会自然生成其他武器和[[mcw:盔甲|盔甲]]，但可以拾取并装备这些物品。

## 掉落物

{{DropTable}}

极寒之噬手持的冰球必定掉落，拾取的装备也必定掉落。

夜晚被玩家杀死的极寒之噬有概率额外掉落1个[[月亮碎片]]：

{{Moon table|掉落概率=pct config:debris_chance}}

### 经验值

成年极寒之噬被玩家杀死时掉落{{xp|7}}经验，每件装备额外提供{{xp|1|3}}经验；幼年极寒之噬掉落{{xp|14}}经验，每件装备额外提供{{xp|1|6}}经验。极寒之噬因其他原因死亡时掉落{{xp|0|1}}经验。

## 行为

### 攻击

极寒之噬会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]和[[守夜人]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的[[村民]]、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]和[[海龟]]，极寒之噬只有在看见时才会攻击。

极寒之噬在普通难度下的每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:component_groups/minecraft:melee_mode/minecraft:attack/damage}}伤害，并施加{{@:component_groups/minecraft:melee_mode/minecraft:attack/effect_duration}}秒的[[霜冻]]效果。

处于[[尸臭]]状态的玩家和穿着全套[[尸皮套装]]的玩家不会被极寒之噬视为目标。极寒之噬受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的同类会将该玩家视为目标。

### 投掷冰球

{{thumb|stage:frostbite_ball|向玩家投掷冰球的极寒之噬}}

手持冰球的极寒之噬在目标距离超过{{@:component_groups/minecraft:mode_switcher/minecraft:target_nearby_sensor/outside_range}}格时投掷冰球，在目标进入{{@:component_groups/minecraft:mode_switcher/minecraft:target_nearby_sensor/inside_range}}格内后改用近战攻击。冰球的射程为{{@:component_groups/minecraft:ranged_mode_normal/minecraft:behavior.ranged_attack/attack_range/max}}格，投掷的间隔由[[mcw:难度|难度]]决定：

| 难度 | 间隔 |
|---|---|
| 简单 | {{@:component_groups/minecraft:ranged_mode_easy/minecraft:behavior.ranged_attack/attack_interval/min}}秒 |
| 普通 | {{@:component_groups/minecraft:ranged_mode_normal/minecraft:behavior.ranged_attack/attack_interval/min}}–{{@:component_groups/minecraft:ranged_mode_normal/minecraft:behavior.ranged_attack/attack_interval/max}}秒 |
| 困难 | {{@:component_groups/minecraft:ranged_mode_hard/minecraft:behavior.ranged_attack/attack_interval/min}}–{{@:component_groups/minecraft:ranged_mode_hard/minecraft:behavior.ranged_attack/attack_interval/max}}秒 |

被冰球击中的玩家获得{{config:frostbite/ball_seconds/0}}秒的[[霜冻]]II效果。

### 冻结水面

{{thumb|stage:frostbite_path|走过水面的极寒之噬，身后的水面冻结为霜冰}}

在[[mcw:主世界|主世界]]，极寒之噬会使半径{{config:frostbite/path_radius/0}}格内的水面冻结为[[mcw:霜冰|霜冰]]，从而直接走过河流和湖泊。跟随其后的其他生物同样可以在霜冰上行走。霜冰在{{config:frostbite/ice_seconds}}秒后变回[[水]]。

以下情况的水不会冻结：

- 上方不是[[空气]]的水。
- 内部有实体的水。
- 位置高于极寒之噬的脚部，或低于其脚下一格的水。

当游戏规则{{gamerule|mobGriefing}}为`false`时，极寒之噬不会冻结水面。

### 冰封

极寒之噬受到致命伤害时，有概率不[[mcw:死亡|死亡]]，而是将自己封入2块[[浮冰]]中，持续{{config:frostbite/seal_seconds}}秒：

{{Moon table|触发概率=pct config:rebirth/chance}}

{{thumb|stage:frostbite_seal|将自己封入浮冰中的极寒之噬，粒子标示破冰时的影响范围|width=270}}

冰封期间，极寒之噬无法移动，不受伤害，周围每{{convert|10}}出现一圈标示影响范围的冰蓝色粒子。冰封的结果取决于浮冰是否完好：

| 浮冰 | 结果 |
|---|---|
| 任意一块被破坏 | 极寒之噬立即死亡，由破坏浮冰的玩家获得击杀。 |
| 保持完好 | 极寒之噬转化为[[狂暴极寒之噬]]，并使半径{{config:frostbite/shatter_radius}}格内的玩家获得{{config:frostbite/shatter_seconds}}秒的[[霜冻]]II效果。 |

{{thumb|stage:frostbite_shatter|冰封结束后破冰而出的狂暴极寒之噬|width=270}}

当游戏规则{{gamerule|mobGriefing}}为`false`，或所在位置无法放置浮冰时，触发冰封的极寒之噬直接转化为狂暴极寒之噬。

极寒之噬不会进入[[逝者不休]]状态。

### 狂暴
{{main|狂暴}}

在[[满月]]或[[血月]]的夜晚，极寒之噬会先开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻转化为狂暴极寒之噬。附近有生物处于逝者不休状态时，极寒之噬每收到一次信号，都有{{weight @:events/resurge:random_rage/randomize 1}}的概率狂暴。

### 挖掘与搭建
{{main|挖掘|搭建|蜂群小队}}

极寒之噬无法接近目标时，会与同伴组成小队，破坏沿途[[mcw:硬度|硬度]]不超过{{config:tiers/normal/max_hardness}}的方块，或放置方块形成阶梯和通道：

{{Dig table|snow|ice|packed_ice|dirt}}

{{Moon table|生成时携带的方块=config:tiers/normal/start_blocks|背包容量=config:tiers/normal/bag_size|小队的数量上限=config:squad/size}}

放置的方块会在{{config:limits/placed_seconds}}秒后消失。极寒之噬死亡时掉落背包中{{pct config:death_drop}}的方块。

### 弱点与抗性

极寒之噬受到的火焰和熔岩伤害为{{@:components/minecraft:damage_sensor/triggers/0/damage_multiplier}}倍，在阳光下会[[mcw:着火|着火]]。

极寒之噬不会[[mcw:溺水|溺水]]，且免疫[[mcw:冰冻|冰冻]]和霜冻效果。极寒之噬可以在细雪上行走，不会陷入其中，也不会踩碎脆冰。

### 拾取物品和破坏方块

极寒之噬有概率拾取半径{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。拾取冰球后，极寒之噬会改用远程攻击。

极寒之噬可以攀爬墙壁，在困难难度下可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。极寒之噬会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和[[海龟蛋]]。

## 音效

{{Sound table|空闲时随机播放=mob.frostbite.ambient|受伤=mob.frostbite.hurt|死亡=mob.frostbite.death|移动=mob.frostbite.step|投掷冰球=mob.frostbite.shoot|转化为僵尸=mob.frostbite.converted_to_zombie|封入冰中=random.glass 2 0.5|冰封期间=random.glass 0.6 0.6–1.6|冰封结束=random.glass 2 0.8}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=修改了极寒之噬的属性、攻击目标和掉落物。;;极寒之噬现在会冻结附近的水面。;;极寒之噬现在会在受到致命伤害时将自己封入冰中。;;加入了狂暴极寒之噬，极寒之噬可以转化为该形态。;;极寒之噬现在会破坏和放置方块，并组成小队行动。;;积雪的生物群系中，来袭的僵尸现在由极寒之噬代替。}}

## 你知道吗

- 简体中文基岩版将这种生物称为极寒之噬，Java版则称为冻尸。
- 极寒之噬冻结水面的效果与[[mcw:冰霜行者|冰霜行者]]魔咒相似，两者都会产生霜冰。

## 画廊

{{gallery|mob:frostbite=成年极寒之噬|mob:frostbite:baby=幼年极寒之噬|mob:frostbite:ice_ball=手持冰球的极寒之噬|mob:frostbite:iron_armor+iron_sword=穿着铁质盔甲并持有铁剑的极寒之噬|mob:frostbite_raged=极寒之噬狂暴后转化成的狂暴极寒之噬}}

## 参见

- {{EntityLink|狂暴极寒之噬}}
- {{EntityLink|流浪者}}
- {{EntityLink|僵尸}}

## 导航

{{Navbox|mobs}}
