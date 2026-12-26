---
title: 狂暴骷髅
category: 实体, 敌对生物, 亡灵生物
alias: Raged Skeleton, 能量屏障
also: arrow_mob
brief: 由骷髅狂暴后转化而成的远程敌对生物
---
{{for|狂暴的触发条件和其他狂暴生物|狂暴}}

{{Infobox entity|type=[[敌对生物]]
|equipment=[[弓]]<br>{{slink||武装狂暴骷髅}}}}

**狂暴骷髅（Raged Skeleton）**是一种使用[[弓]]的亡灵[[敌对生物]]，由[[骷髅]]在[[狂暴]]后转化而成，也会自然生成。它能够抵挡伤害，并召唤闪电反击攻击者。

## 生成

### 转化
{{main|狂暴}}

骷髅在以下情况下会转化为狂暴骷髅：

- 受到[[mcw:伤害|致命伤害]]并触发[[死而复生]]时，有{{pct config:rebirth/rage_share}}的概率转化，其余情况下进入[[死门]]状态。
- 在[[满月]]或[[血月]]的夜晚，骷髅会在{{config:moon_rage_seconds}}秒内的随机时刻转化。处于死门状态的骷髅、正在[[mcw:骑乘|骑乘]]其他生物的骷髅和[[头领]]除外。
- 被[[mcw:闪电束|闪电]]击中时立即转化，且不会受到闪电造成的伤害。

转化后的狂暴骷髅保留原有的[[mcw:盔甲|盔甲]]和手持物品。[[逝者不休]]状态的僵尸发出的信号不会使骷髅转化，[[流浪者]]、[[沼骸]]和[[焦骷髅]]也不会转化为狂暴骷髅。

### 自然生成

{{thumb|stage:skeleton_raged_night|血月夜晚的狂暴骷髅|width=300}}

{{Spawn table}}

狂暴骷髅在地表和地下均可生成，[[mcw:难度#和平|和平难度]]下不会生成。在[[下界]]，狂暴骷髅只在[[灵魂沙峡谷]]中生成，且不会生成在[[mcw:下界疣块|下界疣块]]和[[菌光体]]上。狂暴骷髅不会在[[mcw:雪原|雪原]]等冰雪覆盖的生物群系中生成。

## 变种

### 武装狂暴骷髅

狂暴骷髅自然生成时总是持有弓，并可能穿着盔甲，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

在[[mcw:难度|简单难度]]下，狂暴骷髅不会穿着盔甲。被杀死时，手持物品有{{pct @:components/minecraft:equipment/slot_drop_chance/0/drop_chance}}的概率掉落。

狂暴骷髅没有幼年形态。

## 掉落物

{{DropTable}}

在满月或血月的夜晚，狂暴骷髅死亡时还有{{pct loot specials/moon_loot:pools/0/conditions/0/chance}}的概率额外掉落一种物品，其中[[月之石]]和[[月亮碎片]]各占45%，每次{{range|1|3}}个；[[月神恩赐]]占10%，每次1个。

夜晚被玩家杀死的狂暴骷髅还有概率掉落1个月亮碎片，概率随月相变化。

狂暴骷髅死亡时，若半径{{config:soul/range}}格内有玩家，则有{{pct config:soul/chance}}的概率掉落1个[[残魂]]，[[魂月]]期间必定掉落。因满月或血月转化的狂暴骷髅不会掉落残魂。

### 经验值

狂暴骷髅被玩家杀死时掉落{{xp|14}}经验，每件装备额外提供{{xp|1|6}}经验。

## 行为

### 攻击

狂暴骷髅会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]、[[守夜人]]和[[监守者]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的[[悦灵]]、[[蜜蜂]]、[[海龟]]和[[狼]]，狂暴骷髅只有在看见时才会攻击。狂暴骷髅不会主动攻击[[村民]]和[[mcw:灾厄村民|灾厄村民]]。

持有[[弓]]时，狂暴骷髅向{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_range/max}}格内的目标射箭，每次间隔{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/min}}至{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/max}}秒，并会远离{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格内的攻击目标、玩家、铁傀儡、雪傀儡、守夜人、监守者和狼。手中没有远程武器时，狂暴骷髅改用[[mcw:近战攻击|近战攻击]]，在普通难度下每次造成{{hp|@:component_groups/resurge:normal_melee_mode/minecraft:attack/damage}}伤害。攻击方式只由手持物品决定，狂暴骷髅进入水中后仍会射箭。

狂暴骷髅受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的同类会将该玩家视为目标。狂暴骷髅不会被骷髅类生物、[[女巫]]、节肢生物、[[旋风人]]和其他狂暴生物激怒。

在血月的夜晚，[[mcw:主世界|主世界]]中的狂暴骷髅会获得[[速度]]I，持续至天亮。

### 箭

{{thumb|stage:skeleton_raged_water|狂暴骷髅的箭在水中保持速度}}

狂暴骷髅射出的[[箭]]比骷髅的箭速度更快，在水中几乎不减速。每次射箭时随机选择一种箭：

| 箭 | 概率 | 伤害 | 命中时附加的效果 |
|---|---|---|---|
| 普通 | {{weight arrow_mob:events/resurge:skeleton_raged_arrow/randomize 0}} | {{range|2|8}} | 无 |
| 飘浮 | {{weight arrow_mob:events/resurge:skeleton_raged_arrow/randomize 1}} | {{range|2|8}} | [[飘浮]]I |

两种箭的外观相同，射出{{arrow_mob:components/minecraft:timer/time}}秒后消失，无法拾取。

射箭时，狂暴骷髅会预判玩家的移动方向。预判的准度和箭的散布随月相变化，准度为100%时瞄准玩家即将到达的位置：

{{Moon table|预判的准度=pct config:archer/lead|箭的散布=config:archer/spread}}

### 齐射

{{thumb|stage:skeleton_raged_volley|狂暴骷髅与骷髅一同向玩家齐射}}

在[[上弦月]]、[[下弦月]]及更明亮的月相，若玩家{{config:archer/volley/range}}格内有至少{{config:archer/volley/size}}只能够看见玩家且近期射过箭的骷髅类生物，它们会一同齐射。骷髅、狂暴骷髅、流浪者、沼骸和焦骷髅可以参与同一次齐射，每次最多{{config:archer/volley/max}}只。

参与的骷髅类生物会停在原地，头顶出现淡蓝色粒子并发出[[弩]]装填的声音，经过{{convert|config:archer/volley/warn_ticks}}后同时放箭。其中一支箭瞄准玩家，其余的箭依次偏向玩家两侧。同一名玩家每{{config:archer/volley/every_seconds/4}}秒最多遭到一次齐射，血月时缩短为{{config:archer/volley/every_seconds/5}}秒。

### 后跳与闪避

玩家与狂暴骷髅的距离小于{{config:archer/retreat/distance}}格时，狂暴骷髅每0.5秒有概率向后跳开，跳开后{{config:archer/retreat/cooldown_seconds}}秒内不会再次后跳。40格内的玩家瞄准狂暴骷髅并使用弓或弩时，狂暴骷髅有概率向侧面闪避，每3秒最多一次。

{{Moon table|后跳的概率=pct config:archer/retreat/chance|闪避的概率=pct config:archer/dodge_chance}}

### 能量屏障

{{thumb|stage:skeleton_raged_barrier|玩家用铁剑攻击狂暴骷髅}}

狂暴骷髅受到近战攻击、[[mcw:弹射物|弹射物]]、魔法或[[mcw:监守者#音爆|音爆]]造成的伤害时，有概率完全抵消该次伤害，并进入充能状态。对于致命伤害，概率固定为{{pct config:raged_skeleton/barrier_chance_fatal}}，每次受到致命伤害时都会重新判定；对于非致命伤害，概率随月相变化：

{{Moon table|抵消的概率=pct config:raged_skeleton/barrier_chance}}

能量屏障对[[mcw:火|火]]、[[熔岩]]和[[mcw:爆炸|爆炸]]等其他来源的伤害无效。

### 能量反击

上述四种伤害没有被能量屏障抵消时，狂暴骷髅有{{pct config:raged_skeleton/thunder_chance}}的概率在攻击者所在的位置召唤一道闪电。充能期间，该概率提高至{{pct config:raged_skeleton/thunder_chance_powered}}。能量反击对致命伤害同样有效，因此狂暴骷髅在死亡时也可能召唤闪电。

### 充能

触发能量屏障或被闪电击中后，狂暴骷髅进入充能状态，持续{{config:raged_skeleton/powered_seconds}}秒。闪电不会对狂暴骷髅造成伤害。充能期间：

- 获得{{effects @:events/resurge:has_power/sequence/0/queue_command/command}}。
- 射箭的间隔缩短至{{@:component_groups/resurge:power_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/min}}至{{@:component_groups/resurge:power_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/max}}秒，近战攻击的间隔为{{@:component_groups/resurge:power_melee_mode/minecraft:behavior.melee_box_attack/cooldown_time}}秒。
- 与攻击目标、玩家等生物保持的距离缩短至{{@:component_groups/resurge:power_ranged_mode/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格。
- 能量反击的概率提高。
- 挖掘挡住视线的方块。

充能期间再次触发能量屏障仍会抵消伤害，但不会获得新的状态效果，也不会延长充能状态。

### 挖掘
{{main|挖掘}}

{{thumb|stage:skeleton_raged_dig|充能的狂暴骷髅挖开挡在它与玩家之间的木板}}

充能期间，若{{config:raged_skeleton/dig_reach}}格内有方块挡在狂暴骷髅与40格内最近的玩家之间，狂暴骷髅会挖掘该方块。狂暴骷髅可以挖掘[[mcw:硬度|硬度]]不超过{{config:tiers/raged/max_hardness}}的方块，速度与未处于[[猎杀]]状态的[[狂暴僵尸]]相同。被破坏的方块会以物品形式掉落。狂暴骷髅位于水中，或游戏规则{{gamerule|mobGriefing}}为`false`时，不会挖掘方块。

### 召唤蠹虫

{{thumb|stage:skeleton_raged_silverfish|召唤蠹虫的狂暴骷髅}}

目标在{{@:components/minecraft:behavior.summon_entity/summon_choices/0/max_activation_range}}格内时，狂暴骷髅会施法{{@:components/minecraft:behavior.summon_entity/summon_choices/0/cast_duration}}秒，在身边召唤{{@:components/minecraft:behavior.summon_entity/summon_choices/0/sequence/0/num_entities_spawned}}只[[蠹虫]]，每{{@:components/minecraft:behavior.summon_entity/summon_choices/0/cooldown_time}}秒最多一次。若半径{{@:components/minecraft:behavior.summon_entity/summon_choices/0/sequence/0/summon_cap_radius}}格内的蠹虫已达到{{@:components/minecraft:behavior.summon_entity/summon_choices/0/sequence/0/summon_cap}}只，则不会继续召唤。被召唤的蠹虫会在{{@:components/minecraft:behavior.summon_entity/summon_choices/0/sequence/0/entity_lifespan}}秒后消失。

### 拾取物品

狂暴骷髅有概率拾取半径{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。狂暴骷髅不会拾取[[mcw:矛|矛]]。

### 移动与抗性

狂暴骷髅可以攀爬墙壁，在水中的移动速度为{{@:components/minecraft:underwater_movement/value}}。狂暴骷髅会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和[[滴水石锥]]。

狂暴骷髅不受[[mcw:摔落|摔落]]和闪电伤害，不会[[mcw:溺水|溺水]]，不会在阳光下[[mcw:着火|着火]]，并且免疫[[mcw:冰冻|冰冻]]。

### 恢复

天亮后，因满月或血月转化的狂暴骷髅会在{{config:moon_rage_seconds}}秒内转化为骷髅，并保留装备。以其他方式产生的狂暴骷髅不会恢复。

## 音效

{{Sound table|空闲时随机播放=mob.skeleton_raged.say|受伤=mob.skeleton_raged.hurt|死亡=mob.skeleton_raged.death|移动=mob.skeleton.step|准备齐射=crossbow.loading.start 1.5 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.2.9=加入了狂暴骷髅。;;骷髅被闪电击中时会转化为狂暴骷髅。;;狂暴骷髅受到玩家或友好生物攻击时，有15%的概率召唤闪电反击攻击者。;;狂暴骷髅被闪电击中后会进入充能状态，持续30秒。;;狂暴骷髅射出的箭可以在水中穿行，其中10%会使目标飘浮。
|0.3.0=将近战攻击伤害由5提高至7。;;将追踪范围和射箭的距离由20格提高至32格。;;将射箭的间隔由0.8至1.6秒延长至1至2秒。;;将移动速度由0.42提高至0.525，水中的移动速度由0.25降低至0.2。;;将召唤蠹虫的施法时间由3秒缩短至1.6秒，蠹虫的存活时间由180秒缩短至120秒。;;将手持物品的掉落概率由2.5%提高至5%。;;加入了能量屏障。;;能量反击改为对任何伤害生效，概率改为10%，充能时为20%。;;充能状态改为提供抗性提升I，不再恢复生命值。;;狂暴骷髅受到的弹射物伤害减少24%。;;狂暴骷髅在水中不再改用近战攻击。
|0.3.2=将箭的伤害由2至9降低至2至8。;;将射箭的间隔改为0.8至2.4秒，充能时改为0.4至1.2秒。;;将移动速度由0.525降低至0.5。;;将充能状态的持续时间由30秒缩短至16秒。;;移除了对弹射物的伤害减免。
|0.4.0=加入了齐射、后跳和闪避。;;狂暴骷髅的箭会预判玩家的移动方向。;;充能时不再瞬间破坏接触到的方块，改为挖掘挡住视线的方块。;;在满月或血月的夜晚死亡时，狂暴骷髅现在也会掉落月之石、月亮碎片或月神恩赐。}}

## 你知道吗

- 狂暴骷髅的身体外覆盖着与[[mcw:苦力怕#闪电苦力怕|闪电苦力怕]]相同的材质，充能时该材质会移动。
- [[守夜人]]射出的箭与狂暴骷髅相同，其中10%会使目标飘浮。

## 画廊

{{gallery|mob:skeleton_raged=狂暴骷髅|mob:skeleton_raged:chainmail_armor=穿着锁链盔甲的狂暴骷髅|mob:skeleton_raged:iron_armor=穿着铁质盔甲的狂暴骷髅|mob:skeleton_raged:diamond_armor=穿着钻石盔甲的狂暴骷髅}}

## 参见

- {{EntityLink|骷髅}}
- {{EntityLink|流浪者}}
- {{EntityLink|沼骸}}
- {{EntityLink|焦骷髅}}
- {{EntityLink|狂暴僵尸}}

## 导航

{{Navbox|mobs}}
