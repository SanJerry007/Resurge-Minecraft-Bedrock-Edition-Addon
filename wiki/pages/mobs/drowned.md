---
title: 溺尸
category: 实体, 敌对生物, 亡灵生物
alias: Drowned, 幼年溺尸
brief: 会拖拽玩家、掀翻船的水生亡灵敌对生物
almanac: 船底有人敲，水面冒泡，是它在下面。它会掀翻停着的船，把水里的人往下拽。听见敲击就把船划走。脚被抓住了，打它一下就松手。
---
{{vanilla page}}
{{for|由溺尸转化而成的狂暴生物|狂暴溺尸}}

{{Infobox entity|type=[[敌对生物]]
|images=空闲:mob:drowned=成年+mob:drowned:baby=幼年;倒地:mob:drowned:fallen;持三叉戟:mob:drowned:trident
|damage=**近战攻击：**<br>{{AutoDmg|@:component_groups/resurge:dry_property/minecraft:attack/damage}}<br>在水中或雨中附加挖掘疲劳（{{@:component_groups/resurge:wet_property/minecraft:attack/effect_duration}}秒）<br>**弹射物（[[三叉戟]]）：**<br>{{AutoDmg|thrown_trident:components/minecraft:projectile/on_hit/impact_damage/damage/min}}
|speed=成年：{{@:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}<br>成年（水中或雨中）：{{@:component_groups/resurge:wet_movement_adult/minecraft:movement/value}}<br>幼年：{{@:component_groups/resurge:dry_movement_baby/minecraft:movement/value}}<br>幼年（水中或雨中）：{{@:component_groups/resurge:wet_movement_baby/minecraft:movement/value}}
|equipment=三叉戟、钓鱼竿、鹦鹉螺壳或盔甲，{{slink||武装溺尸}}
|second=[[狂暴]]或[[逝者不休]]}}

**溺尸（Drowned）**是[[僵尸]]的水生变种，生成于[[mcw:海洋|海洋]]、[[mcw:河流|河流]]和[[溶洞]]。它会拖拽水中的玩家，掀翻静止的[[mcw:船|船]]，并可能投掷[[三叉戟]]。受到[[mcw:伤害|致命伤害]]的溺尸可能再次起身。

## 生成

### 自然生成

{{thumb|stage:drowned_nautilus|骑乘僵尸鹦鹉螺并持有三叉戟的溺尸}}

{{Spawn table}}

溺尸在水中生成，在溶洞中生成于地下的水域。海洋地表的溺尸达到5只时，不再继续生成；河流和溶洞的上限分别为3只和5只。在[[mcw:下界|下界]]，少量溺尸会生成在地表，且不受亮度限制。[[mcw:难度#和平|和平难度]]下不会生成。

海洋中的溺尸群有约4.8%的概率包含一只骑乘[[僵尸鹦鹉螺]]的成年溺尸，它必定持有三叉戟。其余自然生成的溺尸中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

### 来袭
{{main|血月|遭遇}}

玩家四周的陆地不足时，[[血月]]、[[守灵]]和[[遭遇]]的来袭者可以从水中出现。从水中出现的来袭者全部为溺尸；来袭由[[头领]]带领时，头领为[[鹦鹉螺骑士]]，其骑手同样是溺尸。[[暗流]]的来袭者始终为溺尸。

碑文为“渔夫。三天后才捞上来。”的[[墓碑]]下有一只溺尸。

### 转化

[[僵尸]]的头部没入[[水]]中{{zombie:component_groups/minecraft:start_drowned_transformation/minecraft:timer/time/min}}秒后开始颤抖，再经过{{zombie:component_groups/minecraft:convert_to_drowned/minecraft:transformation/delay/value}}秒转化为溺尸。

溺尸在以下情况下会开始计时，计时结束后不断颤抖，随后转化为其他生物：

{{wikitable|center}}
| 条件 | 计时 | 颤抖 | 结果 |
|---|---|---|---|
| 身处[[熔岩]]中 | {{@:component_groups/resurge:start_husk_transformation/minecraft:timer/time/min}}秒 | {{@:component_groups/resurge:convert_to_husk/minecraft:transformation/delay/value}}秒 | [[尸壳]] |
| 身处[[细雪]]中，且没有穿着任何[[mcw:皮革盔甲|皮革盔甲]] | {{@:component_groups/minecraft:start_zombie_transformation/minecraft:timer/time/min}}秒 | {{@:component_groups/minecraft:convert_to_zombie/minecraft:transformation/delay/value}}秒 | 僵尸 |

在计时结束之前离开熔岩或细雪会使计时中止。转化后的生物保留原有的盔甲、手持物品和成幼形态。

## 变种

### 幼年溺尸

幼年溺尸的行为与成年溺尸相同，但有以下差别：

- [[#水中和雨中|移动速度]]更快。
- 高0.98格，宽0.49格，可以穿过一格高的空间。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。

会寻找坐骑的幼年溺尸可以骑乘半径{{@:component_groups/minecraft:drowned_jockey/minecraft:behavior.find_mount/within_radius}}格内的多种生物，例如[[鸡]]和成年溺尸。

### 武装溺尸

溺尸生成时可能持有三叉戟、[[钓鱼竿]]或[[鹦鹉螺壳]]，这些概率与难度无关；穿着[[mcw:盔甲|盔甲]]的概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

在[[mcw:难度|简单难度]]下，溺尸不会穿着盔甲。

### 狂暴溺尸
{{main|狂暴溺尸}}

狂暴溺尸拥有更高的[[mcw:生命值|生命值]]、伤害和移动速度，投掷的三叉戟会引来闪电，并且可以挖掘和放置方块。溺尸在以下情况下会转化为狂暴溺尸，并保留原有的装备：

- 受到致命伤害并触发[[#死而复生|死而复生]]时，有{{pct config:rebirth/rage_share}}的概率转化。
- 被附近处于[[逝者不休]]状态的生物召唤时，立即转化。
- 在[[满月]]或血月的夜晚，溺尸开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻转化。正在[[mcw:骑乘|骑乘]]其他生物的溺尸，以及处于逝者不休状态的溺尸除外。

作为头领的溺尸不会狂暴。

## 掉落物

{{DropTable}}

溺尸有{{pct @:components/minecraft:equipment/slot_drop_chance/0/drop_chance}}的概率掉落生成时持有的三叉戟或钓鱼竿，有{{pct @:components/minecraft:equipment/slot_drop_chance/1/drop_chance}}的概率掉落生成时持有的鹦鹉螺壳。溺尸被玩家或已驯服的[[狼]]杀死时，有25%的概率掉落生成时穿着的盔甲，每级[[mcw:抢夺|抢夺]]使该概率提高1%。溺尸拾取的装备必定掉落。

溺尸在夜间被玩家杀死时还可能掉落1个[[月亮碎片]]，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

### 经验值

成年溺尸被玩家杀死时掉落{{xp|7}}经验，每件装备额外提供{{xp|1|3}}经验；幼年溺尸掉落{{xp|14}}经验，每件装备额外提供{{xp|1|6}}经验。以其他方式死亡的溺尸掉落{{xp|0|1}}经验。

## 行为

### 拖拽

{{thumb|stage:drowned_grab|在下方抓住玩家的溺尸|width=230}}

玩家在水中，没有乘坐船或骑乘生物，且脚下两格均没有方块阻挡时，玩家脚下附近{{config:drowned/reach}}格内的溺尸会潜至其下方，将其向下拖拽。拖拽开始前，玩家脚下冒出气泡，并传来溺尸低沉的叫声，持续{{convert|config:drowned/grab/warn_ticks}}。拖拽持续{{config:drowned/grab/seconds}}秒，本身不造成伤害，溺尸在此期间也不会进行[[mcw:近战攻击|近战攻击]]。

以下任一情况会使拖拽提前结束：

- 溺尸受到伤害。
- 玩家离开水。
- 溺尸没有跟上玩家，与玩家脚下两格处的距离超过{{config:drowned/grab/hold}}格。

### 掀船

{{thumb|stage:drowned_capsize|在船底敲击的溺尸|width=230}}

玩家乘坐的船静止或缓慢移动，且船底以下两格均没有方块阻挡时，船底附近{{config:drowned/reach}}格内的溺尸会潜至船底敲击。未持有三叉戟的溺尸看见静止的船上的玩家时，会从水中游到船底。溺尸每隔{{convert|config:drowned/capsize/knock_ticks}}敲击一次，每次敲击都会使船身晃动，船的两侧冒出气泡。第{{config:drowned/capsize/knocks}}次敲击后，船上的乘客被抛入水中，船转向并弹起，但不会损坏。溺尸受到伤害，或船移动超过{{config:drowned/capsize/slip}}格时，敲击中止。水中的空船载起溺尸时，溺尸会立即离开并潜入水中。

拖拽和掀船共用冷却时间，由溺尸和狂暴溺尸共同计算。同一名玩家两次受到影响的最短间隔由月亮等级决定：

{{Moon table|间隔（秒）=config:drowned/every_seconds}}

骑乘僵尸鹦鹉螺或其他生物的溺尸不会拖拽玩家和掀船。

### 投掷三叉戟

{{thumb|stage:drowned_trident|向岸上的玩家投掷三叉戟的溺尸|width=300}}

持有三叉戟的溺尸根据与目标的距离选择攻击方式：

- 目标在{{@:component_groups/resurge:trident_mode_controller/minecraft:target_nearby_sensor/outside_range}}格外时，每{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/min}}至{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/max}}秒投掷一轮三叉戟，每轮{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/burst_shots}}支，相隔{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/burst_interval}}秒，射程为{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/attack_range/max}}格。三叉戟在普通难度下造成{{hp|thrown_trident:components/minecraft:projectile/on_hit/impact_damage/damage/min}}伤害。
- 目标进入{{@:component_groups/resurge:trident_mode_controller/minecraft:target_nearby_sensor/inside_range}}格内后，改用近战攻击，攻击距离大于空手时。

溺尸向玩家投掷三叉戟时会[[骷髅#预判与散布|预判]]玩家的移动，预判的程度和三叉戟的散布由月亮等级决定：

{{Moon table|预判=pct config:drowned/trident/lead|散布=config:drowned/trident/spread}}

[[雷霆三叉戟]]在溺尸手中会立即变为没有[[mcw:魔咒|魔咒]]的普通三叉戟。

### 水中和雨中

位于水中或雨中时，溺尸的属性会提高：

{{wikitable|center}}
| 属性 | 其他位置 | 水中或雨中 |
|---|---|---|
| 近战攻击附加的效果 | 无 | [[挖掘疲劳]]I（{{@:component_groups/resurge:wet_property/minecraft:attack/effect_duration}}秒） |
| 受到的伤害 | 减少{{pct_rest @:components/minecraft:damage_sensor/triggers/1/damage_multiplier}} | 减少{{pct_rest @:components/minecraft:damage_sensor/triggers/0/damage_multiplier}} |
| 成年的移动速度 | {{@:component_groups/resurge:dry_movement_adult/minecraft:movement/value}} | {{@:component_groups/resurge:wet_movement_adult/minecraft:movement/value}} |
| 幼年的移动速度 | {{@:component_groups/resurge:dry_movement_baby/minecraft:movement/value}} | {{@:component_groups/resurge:wet_movement_baby/minecraft:movement/value}} |
| [[mcw:击退抗性|击退抗性]] | 0 | {{@:component_groups/resurge:wet_property/minecraft:knockback_resistance/value}} |

### 死而复生
{{main|死而复生}}

溺尸受到致命伤害时，有概率不[[mcw:死亡|死亡]]，而是倒在地上：

{{Moon table|触发概率=pct config:rebirth/chance}}

倒地的溺尸在{{convert|config:second_life/still_ticks}}内静止不动，随后用{{convert|config:second_life/rise_ticks}}起身，在此期间不会受到伤害，也不会造成伤害。位于浅水中的溺尸倒在水底；位于深水中或正在骑乘的溺尸不会倒下，而是上身前倾并垂下头，停留的时间相同，在深水中逐渐沉向水底。此后，溺尸有{{pct config:rebirth/rage_share}}的概率转化为狂暴溺尸，其余情况下进入[[逝者不休]]状态，表现与处于该状态的僵尸相同。

以下溺尸会直接死亡：

- 作为头领的溺尸。
- 掉入[[mcw:虚空|虚空]]或被[[mcw:命令|命令]]杀死的溺尸。
- 被主手持有[[割耳刀]]的玩家以近战攻击杀死的溺尸。

### 攻击

溺尸会主动攻击以下生物，并可以在{{@:components/minecraft:follow_range/value}}格内追踪目标：

| 目标 | 距离 | 条件 |
|---|---|---|
| 玩家 | {{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格 | 不需要看见目标 |
| [[铁傀儡]]、[[雪傀儡]]、[[守夜人]] | {{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格 | 目标位于水中或雨中，或者当前为夜晚；不需要看见目标 |
| [[村民]]、[[流浪商人]]、[[mcw:灾厄村民|灾厄村民]] | {{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格 | 看见目标；来袭的溺尸不会主动攻击 |
| [[悦灵]]、[[蜜蜂]]、[[海龟]]、[[美西螈]]、[[海豚]] | {{@:components/minecraft:behavior.nearest_attackable_target/entity_types/3/max_dist}}格 | 看见目标 |

处于[[尸臭]]状态的玩家和穿着全套[[尸皮套装]]的玩家不会成为溺尸的目标，直至他们攻击僵尸类生物。

溺尸在普通难度下的每次近战攻击造成{{hp|@:component_groups/resurge:dry_property/minecraft:attack/damage}}伤害。目标浸在水中时，近战攻击会将其向下击退。

溺尸受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的其他溺尸会将该玩家视为目标。溺尸不会被僵尸类生物和[[女巫]]激怒。

### 拾取物品

溺尸有概率拾取{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。如果新物品的材料更好，溺尸会用其替换原有的装备。相比其他武器，溺尸更倾向于手持三叉戟，其次是鹦鹉螺壳。溺尸不会拾取雷霆三叉戟、[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]、[[滴水石锥]]和[[mcw:矛|矛]]。

### 移动与抗性

溺尸可以在水底行走，追踪目标时会游泳，并会跃出水面。它会从最高{{@:components/minecraft:preferred_path/max_fall_blocks}}格的高处跳下以接近目标，但不能攀爬墙壁。溺尸不会[[挖掘]]和[[搭建]]，也不会加入[[蜂群小队]]，狂暴后才具有这些能力。

溺尸在水中的同一位置停留{{convert|config:linger/after_ticks}}后，会停止游动，注视{{config:linger/range/0}}至{{config:linger/range/1}}格内的玩家，最长持续{{config:linger/seconds}}秒。未持有三叉戟的溺尸能够看见同样位于水中的玩家时，会径直游向玩家。持有三叉戟的溺尸在此期间仍会投掷三叉戟。玩家离开原位超过{{config:linger/slip}}格、其他玩家距离溺尸更近，或溺尸受到伤害时，注视提前结束。

溺尸免疫[[mcw:火|火]]和熔岩造成的伤害，不会在阳光下[[mcw:着火|着火]]，不会[[mcw:溺水|溺水]]，并且免疫[[mcw:冰冻|冰冻]]。

### 破坏方块

在困难难度下，溺尸可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。溺尸会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和细雪，并会寻找水平{{@:components/minecraft:behavior.stomp_turtle_egg/search_range}}格、垂直{{@:components/minecraft:behavior.stomp_turtle_egg/search_height}}格范围内的[[海龟蛋]]，将其踩碎。

### 月亮活动
{{main|月亮活动}}

在血月的夜晚，[[mcw:主世界|主世界]]中的溺尸获得持续至夜晚结束的[[力量]]I效果，在[[日蚀]]的夜晚则获得[[速度]]I效果。

## 音效

{{Sound table|在陆地上空闲时随机播放=mob.drowned.say 1.0 0.8–1.2|在水中空闲时随机播放=mob.drowned.say_water 1.0 0.8–1.2|在陆地上受伤=mob.drowned.hurt 1.0 0.8–1.2|在水中受伤=mob.drowned.hurt_water 1.0 0.8–1.2|在陆地上死亡=mob.drowned.death 1.0 0.8–1.2|在水中死亡=mob.drowned.death_water 1.0 0.8–1.2|移动=mob.drowned.step 1.0 0.8–1.2|投掷三叉戟=item.trident.throw 1.0 1.0|准备拖拽玩家=mob.drowned.say_water 2.0 0.6|敲击船底=hit.wood 2.0 0.6|船被掀翻=random.splash 2.0 0.7|试图破坏木门=mob.zombie.wood 1.0 1.0|木门被破坏=mob.zombie.woodbreak 1.0 1.0|转化为僵尸=mob.drowned.converted_to_zombie 1.0 0.8–1.2|转化为尸壳=block.campfire.crackle 0.5–1.5 0.6–1.3|倒地=mob.drowned.death 1.0 1.0|起身=mob.drowned.say 1.0 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.1.0=修改了溺尸的属性、生成规则和掉落物。
|0.1.8=溺尸现在会在水中和雨中获得更高的伤害和生命值。
|0.2.0=溺尸现在会在雨天主动攻击雪傀儡和铁傀儡。
|0.2.3=将幼年溺尸的生成概率由10%降低至5%。;;将溺尸在水中的移动速度降低25%。;;将追踪范围由64格缩短至48格。
|0.2.6=将水生植物的掉落概率由5%提高至10%。
|0.2.9=溺尸现在会攻击美西螈和海豚。;;溺尸现在会在下界少量生成。
|0.3.0=使溺尸受到的伤害减少8%。;;加入了会骑乘其他生物的幼年溺尸。;;溺尸现在会将雷霆三叉戟变为普通三叉戟。;;溺尸现在根据是否持有三叉戟切换攻击方式。;;将三叉戟的射程由20格提高至32格，投掷间隔由4秒改为4至6秒。;;位于水中和雨中的溺尸不再提高生命值，改为提高击退抗性和伤害减免，并在近战攻击时施加挖掘疲劳效果。;;溺尸现在在受到致命伤害时狂暴，不再在受到普通攻击时狂暴。;;加入了逝者不休。;;提高了鳞甲的掉落数量，溺尸不再掉落海绵。
|0.3.2=溺尸现在会在熔岩中转化为尸壳。;;将逝者不休状态的抗性提升由III级提高至IV级。;;溺尸不再拾取线、竹子、仙人掌、甜浆果和滴水石锥。
|0.4.0=溺尸现在会在水中拖拽玩家，并掀翻静止的船。;;溺尸现在会停在水中，注视无法接近的玩家。;;溺尸投掷三叉戟时现在会预判玩家的移动。;;溺尸现在可以骑乘僵尸鹦鹉螺生成。;;将水中和雨中的近战攻击伤害由6降低至5。;;溺尸的近战攻击现在会将水中的目标向下击退。;;溺尸受到致命伤害后，现在会先倒在地上，随后起身。;;处于逝者不休状态的溺尸现在每次呻吟都会使一只附近的僵尸类生物狂暴。;;溺尸现在可以穿着铜质盔甲。;;溺尸现在会在细雪中转化为僵尸。;;溺尸现在会在转化时保留装备。;;溺尸现在免疫冰冻。;;溺尸不再拾取雷霆三叉戟。;;溺尸不再隔着墙壁寻找村民。;;溺尸不再破坏接触到的仙人掌和竹子。;;溺尸现在只在受到玩家攻击时召集同类，范围为20格。;;在夜间被玩家杀死的溺尸，现在可能掉落月亮碎片。}}

## 你知道吗

- 溺尸掉落的头颅是[[僵尸的头]]。
- 拖拽和掀船的冷却时间按玩家计算，因此多只溺尸不能同时拖拽同一名玩家。

## 画廊

{{gallery|mob:drowned_raged=溺尸狂暴后转化成的狂暴溺尸|mob:zombie_nautilus=溺尸的坐骑僵尸鹦鹉螺|mob:drowned:fishing_rod=持有钓鱼竿的溺尸|mob:drowned:copper_armor+trident=穿着铜质盔甲并持有三叉戟的溺尸|mob:drowned:diamond_armor=穿着钻石盔甲的溺尸|height=170}}

## 参见

- {{EntityLink|狂暴溺尸}}
- {{EntityLink|僵尸}}
- {{ItemLink|雷霆三叉戟}}
- [[头领]]
- [[死而复生]]

## 导航

{{Navbox|mobs}}
