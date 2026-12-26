---
title: 尸壳
category: 实体, 敌对生物, 亡灵生物
alias: Husk, 幼年尸壳
brief: 使土地逐渐变为沙子的沙漠亡灵敌对生物
almanac: 草地里多出一片沙，是它站过。它会把脚下的地变成沙，站在沙上打人更重。把它引到没有沙的地方再打。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=空闲:mob:husk=成年+mob:husk:baby=幼年;武装:mob:husk:golden_armor+iron_sword;持矛:mob:husk:iron_spear
|damage=<b>近战攻击：</b><br>{{AutoDmg|@:component_groups/resurge:out_biome_property/minecraft:attack/damage}}<br>附加饥饿（{{@:component_groups/resurge:out_biome_property/minecraft:attack/effect_duration}}秒）<br><b>近战攻击（沙漠或沙滩）：</b><br>{{AutoDmg|@:component_groups/resurge:in_biome_property/minecraft:attack/damage}}<br>附加饥饿（{{@:component_groups/resurge:in_biome_property/minecraft:attack/effect_duration}}秒）
|speed=成年：{{@:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}<br>成年（水中或雨中）：{{@:component_groups/resurge:wet_movement_adult/minecraft:movement/value}}<br>幼年：{{@:component_groups/resurge:dry_movement_baby/minecraft:movement/value}}<br>幼年（水中或雨中）：{{@:component_groups/resurge:wet_movement_baby/minecraft:movement/value}}
|equipment={{slink||武装尸壳}}
|second=[[狂暴]]或[[逝者不休]]}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**尸壳（Husk）**是[[僵尸]]的变种，是一种生成于[[沙漠]]和[[沙滩]]的亡灵[[敌对生物]]。尸壳免疫火焰，会使脚下的土地逐渐变为[[沙子]]。

## 生成

### 自然生成

{{thumb|stage:husk_desert|在沙漠中生成的一群尸壳}}

{{Spawn table}}

尸壳只在地表生成，[[mcw:难度#和平|和平难度]]下不会生成。自然生成的尸壳中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

### 月亮活动和遭遇
{{main|月亮活动|遭遇}}

在沙漠中，来袭的僵尸由尸壳代替，[[墓地]]中的僵尸也由尸壳代替。

### 转化

[[溺尸]]在[[熔岩]]中停留{{drowned:component_groups/resurge:start_husk_transformation/minecraft:timer/time/min}}秒后开始颤抖，再经过{{drowned:component_groups/resurge:convert_to_husk/minecraft:transformation/delay/value}}秒转化为尸壳。

尸壳在以下情况下会转化为其他生物：

| 条件 | 开始转化 | 完成转化 | 结果 |
|---|---|---|---|
| 头部没入[[水]]中 | {{@:component_groups/minecraft:start_zombie_transformation/minecraft:timer/time/min}}秒 | {{@:component_groups/minecraft:convert_to_zombie/minecraft:transformation/delay/value}}秒 | [[僵尸]] |
| 身处[[细雪]]中，且未穿着皮革盔甲 | {{@:component_groups/minecraft:start_frostbite_transformation/minecraft:timer/time/min}}秒 | {{@:component_groups/minecraft:convert_to_zombie/minecraft:transformation/delay/value}}秒 | [[僵尸]] |
| [[狂暴]] | 无 | 立即 | [[狂暴尸壳]] |

在开始转化之前离开水或细雪会使计时中止。转化后的生物保留原有的[[mcw:盔甲|盔甲]]、手持物品和成幼形态。

## 变种

### 幼年尸壳

幼年尸壳的行为与成年尸壳相同，但有以下差别：

- 移动速度为{{@:component_groups/minecraft:zombie_husk_baby/minecraft:movement/value}}，成年为{{@:component_groups/minecraft:zombie_husk_adult/minecraft:movement/value}}。
- 高0.98格，宽0.49格，可以穿过一格高的空间。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。

会寻找坐骑的幼年尸壳可以骑乘半径{{@:component_groups/minecraft:zombie_husk_jockey/minecraft:behavior.find_mount/within_radius}}格内的多种生物，包括成年尸壳。

### 武装尸壳

尸壳生成时可能持有[[mcw:武器|武器]]或穿着盔甲，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

## 掉落物

{{DropTable}}

尸壳被玩家或已驯服的[[狼]]杀死时，有25%的概率掉落自然生成的装备。尸壳拾取的装备必定掉落。

夜晚被玩家杀死的尸壳有概率额外掉落1个[[月亮碎片]]：

{{Moon table|掉落概率=pct config:debris_chance}}

处于[[逝者不休]]状态的尸壳死亡时，若半径{{config:soul/range}}格内有玩家，则有{{pct config:soul/chance}}的概率掉落1个[[残魂]]，[[魂月]]期间必定掉落。

### 经验值

成年尸壳被玩家杀死时掉落{{xp|7}}经验，每件装备额外提供{{xp|1|3}}经验；幼年尸壳掉落{{xp|14}}经验，每件装备额外提供{{xp|1|6}}经验。尸壳因其他原因死亡时掉落{{xp|0|1}}经验。

## 行为

### 攻击

尸壳会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]和[[守夜人]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的[[村民]]、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]和[[海龟]]，尸壳只有在看见时才会攻击。来袭的尸壳不会主动攻击村民、流浪商人和灾厄村民。

尸壳在普通难度下的每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:component_groups/resurge:out_biome_property/minecraft:attack/damage}}伤害，并施加{{@:component_groups/resurge:out_biome_property/minecraft:attack/effect_duration}}秒的[[饥饿]]效果。

处于[[尸臭]]状态的玩家和穿着全套[[尸皮套装]]的玩家不会被尸壳视为目标。尸壳受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的同类会将该玩家视为目标。

### 群系强化

{{thumb|stage:husk_weakness|在沙漠中靠近玩家并使其虚弱的尸壳|width=230}}

位于[[mcw:主世界|主世界]]的沙漠和沙滩时，尸壳的属性会提高，离开后恢复：

| 属性 | 其他[[mcw:生物群系|生物群系]] | 沙漠和沙滩 |
|---|---|---|
| 近战攻击伤害 | {{@:component_groups/resurge:out_biome_property/minecraft:attack/damage}} | {{@:component_groups/resurge:in_biome_property/minecraft:attack/damage}} |
| 饥饿效果的时长 | {{@:component_groups/resurge:out_biome_property/minecraft:attack/effect_duration}}秒 | {{@:component_groups/resurge:in_biome_property/minecraft:attack/effect_duration}}秒 |
| [[mcw:击退抗性|击退抗性]] | 0 | {{@:component_groups/resurge:in_biome_property/minecraft:knockback_resistance/value}} |
| 受到的伤害 | 减少{{pct_rest @:components/minecraft:damage_sensor/triggers/1/damage_multiplier}} | 减少{{pct_rest @:components/minecraft:damage_sensor/triggers/0/damage_multiplier}} |

此外，沙漠和沙滩中的尸壳每{{@:component_groups/resurge:in_biome_property/minecraft:mob_effect/cooldown_time}}秒会对{{@:component_groups/resurge:in_biome_property/minecraft:mob_effect/effect_range}}格内的目标施加{{@:component_groups/resurge:in_biome_property/minecraft:mob_effect/effect_time}}秒的[[虚弱]]效果，不需要击中目标。

### 沙漠化

{{thumb|stage:husk_barren|尸壳走过的土地依次变为泥土、砂土、沙砾和沙子}}

在主世界，尸壳每{{config:husk/barren_seconds}}秒会使脚下的方块变化一级：

| 原方块 | 变化后的方块 |
|---|---|
| {{BlockLink|耕地}} | {{BlockLink|灰化土}} |
| {{BlockLink|草方块}}、{{BlockLink|泥巴}} | {{BlockLink|泥土}} |
| {{BlockLink|泥土}}、{{BlockLink|灰化土}}、{{BlockLink|土径}}、{{BlockLink|缠根泥土}} | {{BlockLink|砂土}} |
| {{BlockLink|砂土}} | {{BlockLink|沙砾}} |
| {{BlockLink|沙砾}} | {{BlockLink|沙子}} |

草方块需要经过4次变化才会成为沙子。当游戏规则{{gamerule|mobGriefing}}为`false`时，尸壳不会使方块变化。

### 挖掘与搭建
{{main|挖掘|搭建|蜂群小队}}

尸壳无法接近目标时，会与同伴组成小队，破坏沿途[[mcw:硬度|硬度]]不超过{{config:tiers/normal/max_hardness}}的方块，或放置方块形成阶梯和通道。沙漠中常见的方块所需的破坏时间如下，其中[[砂岩]]的硬度为0.8：

{{Dig table|sand|sandstone}}

{{Moon table|生成时携带的方块=config:tiers/normal/start_blocks|背包容量=config:tiers/normal/bag_size|小队的数量上限=config:squad/size}}

放置的方块会在{{config:limits/placed_seconds}}秒后消失。尸壳死亡时掉落背包中{{pct config:death_drop}}的方块。当游戏规则{{gamerule|mobGriefing}}为`false`时，尸壳不会破坏或放置方块。

### 死而复生与狂暴
{{main|死而复生|狂暴}}

尸壳受到[[mcw:伤害|致命伤害]]时，有概率不[[mcw:死亡|死亡]]：

{{Moon table|触发概率=pct config:rebirth/chance}}

触发后，尸壳有{{pct config:rebirth/rage_share}}的概率转化为狂暴尸壳，其余情况下进入逝者不休状态，获得{{effects @:events/resurge:undying/queue_command/command}}，每{{@:component_groups/resurge:send_event/minecraft:damage_over_time/time_between_hurt}}秒受到{{hp|@:component_groups/resurge:send_event/minecraft:damage_over_time/damage_per_hurt}}伤害，直至死亡。在此期间，半径{{@:component_groups/resurge:send_event/minecraft:behavior.send_event/event_choices/0/max_activation_range}}格内未狂暴的僵尸类生物每收到一次信号，都有{{weight @:events/resurge:random_rage/randomize 1}}的概率狂暴。

在[[满月]]或[[血月]]的夜晚，尸壳会先开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻转化为狂暴尸壳。

### 水与火焰

尸壳不会在阳光下[[mcw:着火|着火]]，免疫火焰和熔岩造成的伤害，并且可以在熔岩中行走。尸壳在水中或雨中的移动速度降低15%，身处水中时会寻找{{@:components/minecraft:behavior.move_to_land/search_range}}格内的陆地。尸壳不会[[mcw:溺水|溺水]]，且免疫[[mcw:冰冻|冰冻]]。

### 拾取物品

尸壳有概率拾取半径{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。尸壳不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]和[[滴水石锥]]。

### 破坏方块

尸壳可以攀爬墙壁。在困难难度下，尸壳可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。

除[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和细雪外，尸壳还会破坏接触到的植物，包括[[mcw:花|花]]、草丛、树苗、藤蔓、蘑菇、[[甘蔗]]、[[海带]]，以及[[小麦]]、胡萝卜、马铃薯和甜菜根等农作物。尸壳会主动寻找并踩碎[[海龟蛋]]。

## 音效

{{Sound table|空闲时随机播放=mob.husk.ambient|受伤=mob.husk.hurt|死亡=mob.husk.death|移动=mob.husk.step|转化为僵尸=mob.husk.convert_to_zombie}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.1.0=修改了尸壳的属性、生成规则和掉落物。
|0.1.4=修改了尸壳近战攻击附加的状态效果，并使其对周围的目标施加状态效果。
|0.1.8=尸壳现在免疫火焰伤害。;;尸壳现在会在沙漠和沙滩获得更高的伤害和生命值。;;尸壳在水中和雨中的移动速度现在会降低。;;尸壳现在会破坏植物，并使脚下的土壤变得贫瘠。
|0.2.0=尸壳现在会躲避水。
|0.2.6=将沙子、红沙和沙砾的掉落概率由5%提高至10%，掉落数量由1至3个改为1至5个。
|0.2.9=将皮革的掉落数量加倍。
|0.3.0=尸壳现在可以攀爬墙壁。;;使尸壳受到的伤害减少8%。;;近战攻击现在施加饥饿效果，不再施加虚弱效果。;;沙漠和沙滩中的尸壳不再提高生命值，改为提高击退抗性和伤害减免，并对3格内的目标施加虚弱效果。;;土壤最终变为沙子，不再停留在沙砾。;;将土壤变化的间隔由5秒缩短至4秒。;;加入了海绵作为稀有掉落物，移除了火焰弹。
|0.3.2=尸壳现在会使脚下的土径变为砂土。;;溺尸现在会在熔岩中转化为尸壳。
|0.4.0=尸壳现在会破坏和放置方块，并组成小队行动。;;尸壳现在可以持有矛和穿着铜质盔甲。;;尸壳现在会在细雪中转化为僵尸。;;土壤的变化现在受游戏规则mobGriefing控制。}}

## 你知道吗

- 尸壳的沙漠化不会将土壤变为[[红沙]]，但尸壳死亡时可能掉落红沙。
- [[狂暴尸壳]]同样具有沙漠化能力。

## 画廊

{{gallery|mob:husk=成年尸壳|mob:husk:baby=幼年尸壳|mob:husk:iron_spear=持有铁矛的尸壳|mob:husk:golden_armor+iron_sword=穿着金质盔甲并持有铁剑的尸壳|mob:husk_raged=尸壳狂暴后转化成的狂暴尸壳}}

## 参见

- {{EntityLink|狂暴尸壳}}
- {{EntityLink|焦骷髅}}
- {{EntityLink|僵尸}}

## 导航

{{Navbox|mobs}}
