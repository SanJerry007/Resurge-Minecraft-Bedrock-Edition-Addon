---
title: 狂暴溺尸
category: 实体, 敌对生物, 亡灵生物
alias: Raged Drowned, 幼年狂暴溺尸
brief: 投掷的三叉戟会引来闪电的水生亡灵敌对生物
---
{{for|狂暴的触发条件和其他狂暴生物|狂暴}}

{{Infobox entity|type=[[敌对生物]]
|images=空手:mob:drowned_raged=成年+mob:drowned_raged:baby=幼年;持雷霆三叉戟:mob:drowned_raged:trident;武装:mob:drowned_raged:thunder_trident+iron_armor
|damage=<b>近战攻击：</b><br>{{AutoDmg|@:component_groups/resurge:dry_property/minecraft:attack/damage}}<br><b>近战攻击（水中或雨中）：</b><br>{{AutoDmg|@:component_groups/resurge:wet_property/minecraft:attack/damage}}<br>附加挖掘疲劳（{{@:component_groups/resurge:wet_property/minecraft:attack/effect_duration}}秒）<br><b>弹射物（[[三叉戟]]）：</b><br>{{AutoDmg|thrown_trident:components/minecraft:projectile/on_hit/impact_damage/damage/min}}<br><b>闪电束：</b><br>{{hp|5}}
|speed=成年：{{@:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}<br>成年（水中或雨中）：{{@:component_groups/resurge:wet_movement_adult/minecraft:movement/value}}<br>幼年：{{@:component_groups/resurge:dry_movement_baby/minecraft:movement/value}}<br>幼年（水中或雨中）：{{@:component_groups/resurge:wet_movement_baby/minecraft:movement/value}}
|equipment={{slink||武装狂暴溺尸}}}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**狂暴溺尸（Raged Drowned）**是由[[溺尸]]在[[狂暴]]后转化而成的水生亡灵[[敌对生物]]，也会自然生成。它投掷的[[三叉戟]]会引来闪电，它还会将水中的玩家向下拖拽，并掀翻静止的船。

## 生成

### 转化
{{main|狂暴}}

除[[头领]]以外的溺尸在以下情况下会转化为狂暴溺尸：

- 受到[[mcw:伤害|致命伤害]]并触发[[死而复生]]时，有{{pct config:rebirth/rage_share}}的概率转化，其余情况下进入[[逝者不休]]状态。
- 被附近处于逝者不休状态的生物召唤时，立即转化。
- 在[[满月]]或[[血月]]的夜晚，溺尸开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻转化。正在[[mcw:骑乘|骑乘]]其他生物的溺尸，以及处于逝者不休状态的溺尸除外。

转化后的狂暴溺尸拥有全部生命值，并保留原有的[[mcw:盔甲|盔甲]]、手持物品和成幼形态，手持的三叉戟会变为[[雷霆三叉戟]]。它受到致命伤害时不会再次触发死而复生。

### 自然生成

{{thumb|stage:drowned_raged_night|血月夜晚的狂暴溺尸|width=300}}

{{Spawn table}}

狂暴溺尸在水中生成，在[[溶洞]]中生成于地下的水域。[[mcw:海洋|海洋]]地表的狂暴溺尸达到5只时，不再继续生成；[[mcw:河流|河流]]和溶洞的上限为3只。在[[mcw:下界|下界]]，少量狂暴溺尸会生成在地表，且不受亮度限制。[[mcw:难度#和平|和平难度]]下不会生成。

自然生成的狂暴溺尸中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

## 变种

### 幼年狂暴溺尸

幼年狂暴溺尸的行为与成年狂暴溺尸相同，但有以下差别：

- [[#水中和雨中|移动速度]]更快。
- 高0.95格，宽0.3格，可以穿过一格高的空间。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。

会寻找坐骑的幼年狂暴溺尸可以骑乘半径{{@:component_groups/resurge:jockey_drowned_raged/minecraft:behavior.find_mount/within_radius}}格内的多种生物，包括成年狂暴溺尸。

### 武装狂暴溺尸

狂暴溺尸自然生成时可能持有雷霆三叉戟、[[钓鱼竿]]或[[鹦鹉螺壳]]，这些概率与难度无关；穿着盔甲的概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

在[[mcw:难度|简单难度]]下，狂暴溺尸不会穿着盔甲。

## 掉落物

{{DropTable}}

狂暴溺尸有{{pct @:components/minecraft:equipment/slot_drop_chance/0/drop_chance}}的概率掉落生成时持有的雷霆三叉戟或钓鱼竿，有{{pct @:components/minecraft:equipment/slot_drop_chance/1/drop_chance}}的概率掉落生成时持有的鹦鹉螺壳。狂暴溺尸被玩家或已驯服的[[狼]]杀死时，有25%的概率掉落生成时穿着的盔甲，每级[[mcw:抢夺|抢夺]]使该概率提高1%。狂暴溺尸拾取的装备必定掉落。

除此之外，在夜间死亡的狂暴溺尸还可能掉落下列物品，每项分别判定：

- 在满月或血月的夜晚死亡时，有{{pct loot specials/moon_loot:pools/0/conditions/0/chance}}的概率掉落一种物品，其中45%为{{range|1|3}}个[[月之石]]，45%为{{range|1|3}}个[[月亮碎片]]，10%为1个[[月神恩赐]]。
- 在血月的夜晚被玩家杀死时，有{{pct config:moon/events/blood/crystal_chance}}的概率掉落1个[[猩红结晶]]。
- 在夜间被玩家杀死时，有概率掉落1个月亮碎片，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

狂暴溺尸掉入[[mcw:虚空|虚空]]、被[[mcw:命令|命令]]杀死，或作为来袭者因[[头领]]全部死亡、[[守灵]]结束或天亮而倒下时，不会掉落上述物品。

### 经验值

成年狂暴溺尸被玩家杀死时掉落{{xp|14}}经验，每件装备额外提供{{xp|1|6}}经验；幼年狂暴溺尸掉落{{xp|28}}经验，每件装备额外提供{{xp|1|12}}经验。以其他方式死亡的狂暴溺尸掉落{{xp|0|1}}经验。

## 行为

### 投掷三叉戟

{{thumb|stage:drowned_raged_trident|在浅水中向玩家投掷三叉戟的狂暴溺尸|width=300}}

手持雷霆三叉戟的狂暴溺尸根据与目标的距离选择攻击方式：

- 目标在{{@:component_groups/resurge:trident_mode_controller/minecraft:target_nearby_sensor/outside_range}}格外且没有被方块遮挡时，停在原地，每{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/min}}至{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/max}}秒投掷一支[[三叉戟]]，射程为{{@:component_groups/resurge:trident_ranged_mode/minecraft:behavior.ranged_attack/attack_range/max}}格。三叉戟在普通难度下造成{{hp|thrown_trident:components/minecraft:projectile/on_hit/impact_damage/damage/min}}伤害。
- 目标进入{{@:component_groups/resurge:trident_mode_controller/minecraft:target_nearby_sensor/inside_range}}格内后，改用近战攻击，攻击距离大于空手时。

狂暴溺尸向玩家投掷三叉戟时会[[骷髅#预判与散布|预判]]玩家的移动，预判的程度和三叉戟的散布由月亮等级决定：

{{Moon table|预判=pct config:drowned/trident/lead|散布=config:drowned/trident/spread}}

普通的三叉戟在狂暴溺尸手中会立即变为没有[[mcw:魔咒|魔咒]]的雷霆三叉戟。

### 落雷

{{thumb|stage:drowned_raged_bolt|闪电束落在三叉戟命中的位置，玩家已经走出白点围成的圆圈|width=300}}

狂暴溺尸投掷的三叉戟命中方块或生物后，命中处冒出电火花，地面上出现半径{{config:drowned/bolt/radius}}格的一圈白点，并每隔8游戏刻响起一次噼啪声，音调逐次升高。{{convert|config:drowned/bolt/warn_ticks}}后，一道[[mcw:闪电束|闪电束]]落在圆圈的中央，对周围约3格内的生物造成{{hp|5}}伤害，并使其[[mcw:着火|着火]]。圆圈的位置在三叉戟命中时确定，不随目标移动。

闪电束造成的火会立即熄灭，方块不会被破坏。在以下情况下，三叉戟命中后不会引来闪电束：

- 命中处在水中，或下方6格内没有地面。
- 命中处的上方有方块遮挡。
- 命中处4格内有掉落的物品或[[村民]]。
- 同一只狂暴溺尸在{{config:drowned/bolt/every_seconds}}秒内已经引来过闪电束。

### 拖拽

{{thumb|stage:drowned_raged_grab|从下方抓住玩家的狂暴溺尸|width=230}}

玩家在水中，没有乘坐[[mcw:船|船]]或骑乘生物，且脚下两格均没有方块阻挡时，玩家脚下附近{{config:drowned/reach}}格内的狂暴溺尸会潜至其下方，将其向下拖拽。拖拽开始前，玩家脚下冒出气泡，并传来溺尸低沉的叫声，持续{{convert|config:drowned/grab/warn_ticks}}。拖拽持续{{config:drowned/grab/seconds}}秒，本身不造成伤害，狂暴溺尸在此期间也不会进行近战攻击。

以下任一情况会使拖拽提前结束：

- 狂暴溺尸受到伤害。
- 玩家离开水。
- 狂暴溺尸没有跟上玩家，与玩家脚下两格处的距离超过{{config:drowned/grab/hold}}格。

### 掀船

{{thumb|stage:drowned_raged_capsize|在船底敲击的狂暴溺尸|width=230}}

玩家乘坐的船静止或缓慢移动，且船底以下两格均没有方块阻挡时，船底附近{{config:drowned/reach}}格内的狂暴溺尸会潜至船底敲击。未持有三叉戟的狂暴溺尸看见静止的船上的玩家时，会从水中游到船底。狂暴溺尸每隔{{convert|config:drowned/capsize/knock_ticks}}敲击一次，每次敲击都会使船身晃动，船的两侧冒出气泡。第{{config:drowned/capsize/knocks}}次敲击后，船上的乘客被抛入水中，船转向并弹起，但不会损坏。狂暴溺尸受到伤害，或船移动超过{{config:drowned/capsize/slip}}格时，敲击中止。水中的空船载起狂暴溺尸时，狂暴溺尸会立即离开并潜入水中。

拖拽和掀船共用冷却时间，由[[溺尸]]和狂暴溺尸共同计算。同一名玩家两次受到影响的最短间隔由月亮等级决定：

{{Moon table|间隔（秒）=config:drowned/every_seconds}}

### 水中和雨中

位于水中或雨中时，狂暴溺尸的属性会提高：

| 属性 | 其他位置 | 水中或雨中 |
|---|---|---|
| 近战攻击伤害（普通难度） | {{hp|@:component_groups/resurge:dry_property/minecraft:attack/damage}} | {{hp|@:component_groups/resurge:wet_property/minecraft:attack/damage}} |
| 近战攻击附加的效果 | 无 | [[挖掘疲劳]]（{{@:component_groups/resurge:wet_property/minecraft:attack/effect_duration}}秒） |
| 受到的伤害 | 减少{{pct_rest @:components/minecraft:damage_sensor/triggers/2/damage_multiplier}} | 减少{{pct_rest @:components/minecraft:damage_sensor/triggers/1/damage_multiplier}} |
| 成年的移动速度 | {{@:component_groups/resurge:dry_movement_adult/minecraft:movement/value}} | {{@:component_groups/resurge:wet_movement_adult/minecraft:movement/value}} |
| 幼年的移动速度 | {{@:component_groups/resurge:dry_movement_baby/minecraft:movement/value}} | {{@:component_groups/resurge:wet_movement_baby/minecraft:movement/value}} |
| [[mcw:击退抗性|击退抗性]] | {{@:component_groups/resurge:dry_normal_knockback/minecraft:knockback_resistance/value}} | {{@:component_groups/resurge:wet_normal_knockback/minecraft:knockback_resistance/value}} |
| 猎杀时的击退抗性 | {{@:component_groups/resurge:dry_hunt_knockback/minecraft:knockback_resistance/value}} | {{@:component_groups/resurge:wet_hunt_knockback/minecraft:knockback_resistance/value}} |

### 猎杀
{{main|猎杀}}

追踪目标时，狂暴溺尸每秒都有概率进入猎杀状态，概率由月亮等级决定：

{{Moon table|每秒的概率=pct config:hunt/chance_per_second}}

猎杀开始时，狂暴溺尸停下脚步，注视目标{{convert|config:hunt/stare_ticks}}，并发出低沉的吼声。猎杀持续{{config:hunt/seconds}}秒，在此期间它的身上不断落下铁锈色的尘土，并获得以下强化：

- [[mcw:状态效果|状态效果]]：{{effects @:events/resurge:hunt_mode/sequence/2/queue_command/command}}。
- 击退抗性提高，数值见[[#水中和雨中|上表]]。
- 挖掘速度变为原来的{{config:dig/hunt_speed}}倍。

### 挖掘与搭建
{{main|挖掘|搭建|蜂群小队}}

在陆地上无法接近目标时，狂暴溺尸会挖开沿途的方块，或者放置方块，形成阶梯、桥梁和柱子。狂暴溺尸与追踪同一目标的其他僵尸类生物组成小队，由其中的数只负责挖掘和搭建，其余的沿打通的路线前进。溺尸不会挖掘和搭建，狂暴后才具有这些能力。

狂暴溺尸可以挖开[[mcw:硬度|硬度]]不超过{{config:tiers/raged/max_hardness}}的方块，所需时间由方块的硬度决定，最多{{config:dig/workers}}只狂暴溺尸可以共同挖掘一个方块：

{{Dig table|sand|gravel|oak_planks|cobblestone}}

狂暴溺尸每{{config:tiers/raged/place_seconds}}秒可以放置一个方块，放置的方块会在{{config:limits/placed_seconds}}秒后碎裂。狂暴溺尸生成时携带一定数量的[[圆石]]，并会将挖下的方块收入背包：

{{Moon table|生成时携带的方块=config:tiers/raged/start_blocks|背包容量=config:tiers/raged/bag_size|每支小队的成员上限=config:squad/size}}

正在追踪目标的狂暴溺尸死亡时，掉落背包中{{pct config:death_drop}}的方块。狂暴溺尸位于水中，或[[mcw:游戏规则|游戏规则]]{{gamerule|mobGriefing}}为`false`时，不会挖掘和搭建。

### 攻击

狂暴溺尸会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]、[[守夜人]]和[[监守者]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的村民、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]、[[海龟]]、[[美西螈]]和[[海豚]]，狂暴溺尸只有在看见时才会攻击。来袭的狂暴溺尸不会主动攻击村民、流浪商人和灾厄村民。狂暴溺尸可以在{{@:components/minecraft:follow_range/value}}格内追踪目标。

处于[[尸臭]]状态的玩家不会成为狂暴溺尸的目标，直至他们攻击僵尸类生物。与溺尸不同，狂暴溺尸会攻击穿着全套[[尸皮套装]]的玩家。

目标浸在水中时，狂暴溺尸的[[mcw:近战攻击|近战攻击]]会将其向下击退。

狂暴溺尸受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的其他狂暴溺尸会将该玩家视为目标。狂暴溺尸不会被僵尸类生物、[[女巫]]、[[旋风人]]和其他狂暴生物激怒。

### 拾取物品

狂暴溺尸有概率拾取{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。相比其他武器，狂暴溺尸更倾向于手持雷霆三叉戟，其次是三叉戟和鹦鹉螺壳。狂暴溺尸不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]、[[滴水石锥]]和[[mcw:矛|矛]]。

### 移动与抗性

狂暴溺尸可以在水底行走，追踪目标时会游泳，并会跃出水面。它会从最高{{@:components/minecraft:preferred_path/max_fall_blocks}}格的高处跳下以接近目标，但不能攀爬墙壁。

狂暴溺尸在水中的同一位置停留{{convert|config:linger/after_ticks}}后，会停止游动，注视{{config:linger/range/0}}至{{config:linger/range/1}}格内的玩家，最长持续{{config:linger/seconds}}秒。未持有三叉戟的狂暴溺尸能够看见同样位于水中的玩家时，会径直游向玩家。持有三叉戟的狂暴溺尸在此期间仍会投掷三叉戟。玩家离开原位超过{{config:linger/slip}}格、其他玩家距离狂暴溺尸更近，或狂暴溺尸受到伤害时，注视提前结束。

狂暴溺尸免疫[[mcw:火|火]]、[[熔岩]]和闪电造成的伤害，也免疫由生物引发的[[mcw:爆炸|爆炸]]造成的伤害，例如[[苦力怕]]的爆炸。狂暴溺尸不会在阳光下着火，不会[[mcw:溺水|溺水]]，并且免疫[[mcw:冰冻|冰冻]]。

### 破坏方块

在困难难度下，狂暴溺尸可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。狂暴溺尸会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]、[[细雪]]和[[海龟蛋]]，并会寻找水平{{@:components/minecraft:behavior.stomp_turtle_egg/search_range}}格、垂直{{@:components/minecraft:behavior.stomp_turtle_egg/search_height}}格范围内的海龟蛋，将其踩碎。

### 月亮活动
{{main|月亮活动}}

在血月的夜晚，[[mcw:主世界|主世界]]中的狂暴溺尸获得持续至夜晚结束的[[力量]]I效果，在[[日蚀]]的夜晚则获得[[速度]]I效果。

### 恢复

因满月或血月转化的狂暴溺尸，会在夜晚结束后的{{config:moon_rage_seconds}}秒内转化为溺尸，并保留装备。以其他方式产生的狂暴溺尸不会恢复。

## 音效

{{Sound table|空闲时随机播放=mob.drowned_raged.say 1.0 0.8–1.2|在水中空闲时随机播放=mob.drowned_raged.say_water 1.0 0.8–1.2|受伤=mob.drowned_raged.hurt 1.0 0.8–1.2|在水中受伤=mob.drowned_raged.hurt_water 1.0 0.8–1.2|死亡=mob.drowned_raged.death 1.0 0.8–1.2|在水中死亡=mob.drowned_raged.death_water 1.0 0.8–1.2|移动=mob.drowned.step 1.0 0.8–1.2|投掷三叉戟=item.trident.throw 1.0 1.0|溺尸狂暴=mob.drowned_raged.say 1.0 0.7|猎杀开始=mob.drowned_raged.say 2.0 0.6|闪电束落下之前=ambient.weather.lightning.impact 1.0 1.4–1.8|准备拖拽玩家=mob.drowned.say_water 2.0 0.6|敲击船底=hit.wood 2.0 0.6|船被掀翻=random.splash 2.0 0.7}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.1.8=加入了狂暴溺尸。
|0.2.3=将狂暴溺尸的生成权重减半。;;海洋中的狂暴溺尸密度过高时不再自然生成。;;将水中的移动速度降低18.7%。;;将投掷三叉戟的距离由20格提高至25格，间隔由5秒缩短至3秒。
|0.2.6=狂暴溺尸每次只投掷1支三叉戟。;;将三叉戟的伤害由8降低至4，并使其在命中时爆炸和召唤闪电。
|0.2.9=狂暴溺尸现在免疫闪电和爆炸伤害。;;狂暴溺尸现在会在下界少量生成。
|0.3.0=狂暴溺尸现在会将手中的三叉戟转变为雷霆三叉戟。;;将投掷三叉戟的间隔由4秒延长至4至6秒。;;将近战攻击伤害由7提高至9。;;将击退抗性由0.5降低至0.32，在水中或雨中提高至0.48。;;将追踪范围由45格缩短至40格。;;将猎杀的持续时间由10秒缩短至8秒，并将恢复生命值改为获得抗性提升I。;;狂暴溺尸不再在满月时恢复生命值。;;加入了会骑乘其他生物的幼年狂暴溺尸。
|0.4.0=狂暴溺尸现在会在水中拖拽玩家，并掀翻静止的船。;;狂暴溺尸现在会停在水中，注视无法接近的玩家。;;狂暴溺尸现在会在溶洞地下的水域中生成。;;狂暴溺尸投掷的三叉戟不再爆炸，命中后先冒出电火花，再落下闪电束。;;将三叉戟的伤害由4提高至8。;;投掷三叉戟时现在会预判玩家的移动。;;将改用三叉戟的距离由8格缩短至5格。;;三叉戟在狂暴溺尸手中变为雷霆三叉戟时不再召唤闪电。;;近战攻击现在会将水中的目标向下击退。;;狂暴溺尸现在会按硬度挖掘方块，不再在猎杀时瞬间破坏接触到的方块。;;狂暴溺尸现在会放置方块，并会组成小队行动。;;狂暴溺尸现在拥有背包，死亡时掉落其中一半的方块。;;猎杀开始时，狂暴溺尸现在会停下脚步注视目标。;;狂暴溺尸现在可以穿着铜质盔甲。;;更新了幼年狂暴溺尸的模型和纹理。;;狂暴溺尸现在只在受到玩家攻击时召集同类，范围为20格。;;狂暴溺尸不再隔着墙壁寻找村民。;;狂暴溺尸不再破坏接触到的仙人掌和竹子。;;狂暴溺尸现在免疫冰冻。;;将满月夜晚掉落月之石等物品的概率由10%提高至25%，血月的夜晚现在同样会掉落。;;在夜间被玩家杀死的狂暴溺尸，现在可能掉落月亮碎片和猩红结晶。;;将强化腐肉和尸皮的掉落概率由10%提高至25%，将红色能量核心等物品的掉落概率由2.5%提高至10%。;;将尸皮的掉落数量由0至2个改为1至3个。}}

## 你知道吗

- 狂暴溺尸手持的是雷霆三叉戟，投掷出的却是普通的三叉戟。
- 狂暴溺尸引来的闪电束会使附近的[[骷髅]]狂暴，也会使苦力怕变为[[苦力怕#闪电苦力怕|闪电苦力怕]]。

## 画廊

{{gallery|mob:drowned_raged:fishing_rod=持有钓鱼竿的狂暴溺尸|mob:drowned_raged:chainmail_armor=穿着锁链盔甲的狂暴溺尸|mob:drowned_raged:golden_armor=穿着金质盔甲的狂暴溺尸|mob:drowned_raged:thunder_trident+diamond_armor=穿着钻石盔甲并持有雷霆三叉戟的狂暴溺尸|height=170}}

## 参见

- {{EntityLink|溺尸}}
- {{ItemLink|雷霆三叉戟}}
- {{EntityLink|狂暴僵尸}}
- {{EntityLink|狂暴尸壳}}
- {{EntityLink|狂暴极寒之噬}}
- {{EntityLink|狂暴骷髅}}

## 导航

{{Navbox|mobs}}
