---
title: 溺尸
category: 实体, 敌对生物, 亡灵生物
alias: Drowned, 幼年溺尸
brief: 会拖拽玩家、掀翻船的水生亡灵敌对生物
almanac: 船底有人敲，水面冒泡，是它在下面。它会掀翻停着的船，把水里的人往下拽。听见敲击就把船划走，落了水先上岸。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=空闲:mob:drowned=成年+mob:drowned:baby=幼年;持三叉戟:mob:drowned:trident
|damage=<b>近战攻击：</b><br>{{AutoDmg|@:component_groups/resurge:wet_property/minecraft:attack/damage}}<br>在水中或雨中附加挖掘疲劳（{{@:component_groups/resurge:wet_property/minecraft:attack/effect_duration}}秒）<br><b>远程攻击：</b><br>[[三叉戟]]
|speed=成年：{{@:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}<br>成年（水中或雨中）：{{@:component_groups/resurge:wet_movement_adult/minecraft:movement/value}}<br>幼年：{{@:component_groups/resurge:dry_movement_baby/minecraft:movement/value}}<br>幼年（水中或雨中）：{{@:component_groups/resurge:wet_movement_baby/minecraft:movement/value}}
|equipment={{slink||武装溺尸}}
|second=[[狂暴]]或[[逝者不休]]}}

**溺尸（Drowned）**是[[僵尸]]的水生变种，是一种亡灵[[敌对生物]]。溺尸会在水中抓住玩家并向下拖拽，掀翻静止的船，或投掷[[三叉戟]]。

## 生成

### 自然生成

{{Spawn table}}

溺尸在海洋和河流的水中生成，在溶洞的地下水域生成，也会少量生成于[[mcw:下界|下界]]地表。[[mcw:难度#和平|和平难度]]下不会生成溺尸。自然生成的溺尸中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

{{thumb|stage:drowned_nautilus|骑乘僵尸鹦鹉螺并持有三叉戟的溺尸|width=230}}

在海洋中，部分溺尸会骑乘[[僵尸鹦鹉螺]]生成。

### 月亮活动和遭遇
{{main|月亮活动|遭遇}}

玩家四周均为水面时，来袭的生物全部为溺尸。[[暗流]]中来袭的生物同样为溺尸，其[[头领]]为骑乘僵尸鹦鹉螺的鹦鹉螺骑士。

### 墓地
{{main|墓地}}

碑文为“渔夫。三天后才捞上来。”的[[墓碑]]下有一只溺尸。

### 转化

[[僵尸]]头部没入[[水]]中{{zombie:component_groups/minecraft:start_drowned_transformation/minecraft:timer/time/min}}秒后开始颤抖，再经过{{zombie:component_groups/minecraft:convert_to_drowned/minecraft:transformation/delay/value}}秒转化为溺尸。

溺尸在以下情况下会转化为其他生物：

| 条件 | 开始转化 | 完成转化 | 结果 |
|---|---|---|---|
| 身处[[熔岩]]中 | {{@:component_groups/resurge:start_husk_transformation/minecraft:timer/time/min}}秒 | {{@:component_groups/resurge:convert_to_husk/minecraft:transformation/delay/value}}秒 | [[尸壳]] |
| 身处[[细雪]]中，且未穿着皮革盔甲 | {{@:component_groups/minecraft:start_zombie_transformation/minecraft:timer/time/min}}秒 | {{@:component_groups/minecraft:convert_to_zombie/minecraft:transformation/delay/value}}秒 | [[僵尸]] |
| [[狂暴]] | 无 | 立即 | [[狂暴溺尸]] |

在开始转化之前离开熔岩或细雪会使计时中止。持有三叉戟的溺尸不会转化为尸壳或僵尸。转化后的生物保留原有的[[mcw:盔甲|盔甲]]、手持物品和成幼形态。

## 变种

### 幼年溺尸

幼年溺尸的行为与成年溺尸相同，但移动速度更快，高0.98格，宽0.49格，且不会长大。会寻找坐骑的幼年溺尸可以骑乘半径{{@:component_groups/minecraft:drowned_jockey/minecraft:behavior.find_mount/within_radius}}格内的多种生物。

### 武装溺尸

溺尸生成时可能持有三叉戟、[[钓鱼竿]]或[[鹦鹉螺壳]]，这些概率与难度无关；穿着盔甲的概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

## 掉落物

{{DropTable}}

溺尸有{{pct @:components/minecraft:equipment/slot_drop_chance/0/drop_chance}}的概率掉落生成时持有的三叉戟或钓鱼竿，有{{pct @:components/minecraft:equipment/slot_drop_chance/1/drop_chance}}的概率掉落生成时持有的鹦鹉螺壳。溺尸拾取的物品必定掉落。

夜晚被玩家杀死的溺尸有概率额外掉落1个[[月亮碎片]]：

{{Moon table|掉落概率=pct config:debris_chance}}

处于[[逝者不休]]状态的溺尸死亡时，若半径{{config:soul/range}}格内有玩家，则有{{pct config:soul/chance}}的概率掉落1个[[残魂]]，[[魂月]]期间必定掉落。

### 经验值

成年溺尸被玩家杀死时掉落{{xp|7}}经验，每件装备额外提供{{xp|1|3}}经验；幼年溺尸掉落{{xp|14}}经验，每件装备额外提供{{xp|1|6}}经验。溺尸因其他原因死亡时掉落{{xp|0|1}}经验。

## 行为

### 攻击目标

溺尸会主动攻击以下生物：

| 目标 | 距离 | 条件 |
|---|---|---|
| 玩家 | {{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格 | 无 |
| [[铁傀儡]]、[[雪傀儡]]、[[守夜人]] | {{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格 | 目标在水中或雨中，或处于夜晚 |
| [[村民]]、[[流浪商人]]、[[mcw:灾厄村民|灾厄村民]] | {{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格 | 需要看见目标 |
| [[悦灵]]、[[蜜蜂]]、[[海龟]]、[[美西螈]]、[[海豚]] | {{@:components/minecraft:behavior.nearest_attackable_target/entity_types/3/max_dist}}格 | 需要看见目标 |

处于[[尸臭]]状态的玩家和穿着全套[[尸皮套装]]的玩家不会被溺尸视为目标。来袭的溺尸不会主动攻击村民、流浪商人和灾厄村民。溺尸受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的同类会将该玩家视为目标。

### 近战攻击

溺尸在普通难度下的每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:component_groups/resurge:dry_property/minecraft:attack/damage}}伤害。位于水中或雨中时，溺尸的属性会提高：

| 属性 | 陆地 | 水中或雨中 |
|---|---|---|
| 近战攻击附加的效果 | 无 | [[挖掘疲劳]]（{{@:component_groups/resurge:wet_property/minecraft:attack/effect_duration}}秒） |
| [[mcw:击退抗性|击退抗性]] | 0 | {{@:component_groups/resurge:wet_property/minecraft:knockback_resistance/value}} |
| 受到的伤害 | 减少{{pct_rest @:components/minecraft:damage_sensor/triggers/1/damage_multiplier}} | 减少{{pct_rest @:components/minecraft:damage_sensor/triggers/0/damage_multiplier}} |
| 成年的移动速度 | {{@:component_groups/resurge:dry_movement_adult/minecraft:movement/value}} | {{@:component_groups/resurge:wet_movement_adult/minecraft:movement/value}} |
| 幼年的移动速度 | {{@:component_groups/resurge:dry_movement_baby/minecraft:movement/value}} | {{@:component_groups/resurge:wet_movement_baby/minecraft:movement/value}} |

### 投掷三叉戟

{{thumb|stage:drowned_trident|向岸上的玩家投掷三叉戟的溺尸}}

持有三叉戟的溺尸在目标距离超过{{@:component_groups/resurge:trident_mode_controller/minecraft:target_nearby_sensor/outside_range}}格时投掷三叉戟，在目标进入{{@:component_groups/resurge:trident_mode_controller/minecraft:target_nearby_sensor/inside_range}}格内后改用近战攻击。溺尸每{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/min}}至{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/max}}秒投掷一轮，每轮{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/burst_shots}}支，两支间隔{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/burst_interval}}秒，射程为{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/attack_range/max}}格。

溺尸会根据玩家的移动方向预判落点，预判的程度和投掷的精准度由[[月亮等级]]决定：

{{Moon table|预判程度=pct config:drowned/trident/lead|散布=config:drowned/trident/spread}}

溺尸手中的[[雷霆三叉戟]]会变为没有魔咒的普通三叉戟，并冒出烟雾。

### 拖拽

{{thumb|stage:drowned_grab|在水中抓住玩家并向下拖拽的溺尸|width=220}}

当溺尸与目标玩家均在水中，且相距不超过{{config:drowned/grab/range}}格时，溺尸会抓住玩家。玩家身边先冒出气泡，持续{{convert|config:drowned/grab/warn_ticks}}，随后玩家被向下拖拽{{config:drowned/grab/seconds}}秒。

以下任一情况会使拖拽提前结束：

- 溺尸受到伤害。
- 玩家离开水。
- 玩家与溺尸的距离超过4格。

骑乘船或其他生物的玩家不会被拖拽。

### 掀船

{{thumb|stage:drowned_capsize|从下方顶撞船的溺尸|width=230}}

当目标玩家乘坐的[[mcw:船|船]]几乎静止，且与溺尸的水平距离不超过{{config:drowned/capsize/range}}格时，溺尸会从下方顶撞船。船底会发出敲击声并冒出气泡，持续{{convert|config:drowned/capsize/warn_ticks}}，随后船被掀起，乘客落入水中。在此期间，船与溺尸的水平距离超过{{config:drowned/capsize/range}}格时，船不会被掀翻。

拖拽和掀船共用冷却时间。同一名玩家两次受到影响的最短间隔由月亮等级决定，不同溺尸之间共用：

{{Moon table|间隔（秒）=config:drowned/every_seconds}}

### 死而复生与狂暴
{{main|死而复生|狂暴}}

溺尸受到[[mcw:伤害|致命伤害]]时，有概率不[[mcw:死亡|死亡]]：

{{Moon table|触发概率=pct config:rebirth/chance}}

触发后，溺尸有{{pct config:rebirth/rage_share}}的概率转化为狂暴溺尸，其余情况下进入逝者不休状态，获得{{effects @:events/resurge:undying/queue_command/command}}，每{{@:component_groups/resurge:send_event/minecraft:damage_over_time/time_between_hurt}}秒受到{{hp|@:component_groups/resurge:send_event/minecraft:damage_over_time/damage_per_hurt}}伤害，直至死亡，并使半径{{@:component_groups/resurge:send_event/minecraft:behavior.send_event/event_choices/0/max_activation_range}}格内未狂暴的僵尸类生物有概率狂暴。

在[[满月]]或[[血月]]的夜晚，溺尸会先开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻转化为狂暴溺尸。

### 移动与抗性

溺尸可以在水底行走，追踪目标时会游泳，并会跃出水面。溺尸不会在阳光下[[mcw:着火|着火]]，免疫火焰和熔岩造成的伤害，不会[[mcw:溺水|溺水]]，且免疫[[mcw:冰冻|冰冻]]。溺尸不能攀爬墙壁。

溺尸不会[[挖掘]]或[[搭建]]，也不会加入[[蜂群小队]]，狂暴后才具有这些能力。

### 拾取物品和破坏方块

溺尸有概率拾取半径{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，包括三叉戟、鹦鹉螺壳和雷霆三叉戟。溺尸不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]、[[滴水石锥]]和矛。

在困难难度下，溺尸可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。溺尸会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和细雪，并会主动寻找并踩碎[[海龟蛋]]。

## 音效

{{Sound table|空闲时随机播放=mob.drowned.say|在水中空闲时随机播放=mob.drowned.say_water|受伤=mob.drowned.hurt|在水中受伤=mob.drowned.hurt_water|死亡=mob.drowned.death|在水中死亡=mob.drowned.death_water|移动=mob.drowned.step|游泳=mob.drowned.swim|投掷三叉戟=item.trident.throw|抓住玩家=mob.drowned.say_water 2 0.6|顶撞船=hit.wood 2 0.6|掀翻船=entity.generic.splash 2 1}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.1.0=修改了溺尸的属性、生成规则和掉落物。
|0.1.8=溺尸现在会在水中和雨中获得更高的伤害和生命值。
|0.2.0=溺尸现在会在雨天主动攻击雪傀儡和铁傀儡。
|0.2.3=将幼年溺尸的生成概率由10%降低至5%。;;将溺尸在水中的移动速度降低25%。
|0.2.6=将水生植物的掉落概率由5%提高至10%。
|0.2.9=溺尸现在会攻击美西螈和海豚。;;溺尸现在会在下界少量生成。
|0.3.0=使溺尸受到的伤害减少8%。;;加入了会骑乘其他生物的幼年溺尸。;;溺尸现在会将雷霆三叉戟变为普通三叉戟。;;溺尸现在根据是否持有三叉戟切换攻击方式。;;将三叉戟的射程由20格提高至32格，投掷间隔由4秒改为4至6秒。;;位于水中和雨中的溺尸不再提高生命值，改为提高击退抗性和伤害减免，并在近战攻击时施加挖掘疲劳效果。;;提高了鳞甲的掉落数量，溺尸不再掉落海绵。
|0.3.2=溺尸现在会在熔岩中转化为尸壳。
|0.4.0=溺尸现在会在水中拖拽玩家，并掀翻静止的船。;;溺尸投掷三叉戟时现在会预判玩家的移动。;;溺尸现在可以骑乘僵尸鹦鹉螺生成。;;将水中和雨中的近战攻击伤害由6降低至5。;;溺尸现在可以穿着铜质盔甲。;;溺尸现在会在转化时保留装备。}}

## 你知道吗

- 溺尸掉落的头颅是[[僵尸的头]]。
- 拖拽和掀船的冷却时间按玩家计算，因此多只溺尸不能同时拖拽同一名玩家。

## 画廊

{{gallery|mob:drowned=成年溺尸|mob:drowned:baby=幼年溺尸|mob:drowned:trident=持有三叉戟的溺尸|mob:drowned:fishing_rod=持有钓鱼竿的溺尸|mob:drowned:diamond_armor=穿着钻石盔甲的溺尸|mob:zombie_nautilus=溺尸的坐骑僵尸鹦鹉螺|mob:drowned_raged=溺尸狂暴后转化成的狂暴溺尸}}

## 参见

- {{EntityLink|狂暴溺尸}}
- [[雷霆三叉戟]]
- [[头领]]

## 导航

{{Navbox|mobs}}
