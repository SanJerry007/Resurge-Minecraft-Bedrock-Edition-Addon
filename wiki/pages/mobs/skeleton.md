---
title: 骷髅
category: 实体, 敌对生物, 亡灵生物
alias: Skeleton
brief: 会预判射击和齐射的亡灵弓箭手
almanac: 地上插着几支箭，附近就不止一只。凑齐几只，它们会一起放箭，放之前弓弦先响，听见就躲到墙后面。倒下又起来的身上带电，亮着的时候别碰，等它灭了再打。
---
{{vanilla page}}
{{for|由骷髅转化而成的狂暴生物|狂暴骷髅}}

{{Infobox entity|type=[[敌对生物]]
|images=平时:mob:skeleton;穿有盔甲:mob:skeleton:iron_armor
|equipment={{ItemLink|弓}}<br>随机盔甲，{{slink||自然生成的装备}}
|second=[[狂暴]]或[[#死门|死门]]}}

**骷髅（Skeleton）**是一种以[[弓]]射击的亡灵[[敌对生物]]。它能够预判目标的移动方向，聚集在一起时会同时射击，还会召唤[[蠹虫]]。

## 生成

### 自然生成

| 生物群系 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| [[mcw:主世界|主世界]]大部分生物群系（积雪的生物群系、[[红树林沼泽]]、[[mcw:硫黄洞穴|硫黄洞穴]]、[[冰洞]]除外） | 80 | 1–5 | 0–7 |
| [[冰洞]] | 90 | 1–5 | 0–7 |
| [[mcw:硫黄洞穴|硫黄洞穴]] | 50 | 2–3 | 0–7 |
| [[灵魂沙峡谷]] | 80 | 1–5 | 0–7 |

骷髅在地表和地下均可生成，不会生成在[[mcw:下界疣块|下界疣块]]和[[菌光体]]上，[[mcw:难度#和平|和平难度]]下不会生成。

除此之外，骷髅还会以下列方式出现：

- 作为[[蜘蛛骑士]]的骑手，与[[蜘蛛]]一同生成。
- 碑文为“弓手。箭袋随他下葬。”的[[墓碑]]下有一只戴着[[皮革帽子]]的骷髅。

### 来袭
{{main|遭遇|头领}}

骷髅会在[[血月]]和[[魂月]]的来袭中出现。在平原、热带草原、[[沙漠]]、恶地和积雪的生物群系，玩家还可能在夜间遇到由骷髅组成的[[骨雨]]。[[骷髅骑兵]]是[[头领]]之一，由骑乘[[骷髅马]]的骷髅组成。

以上述方式出现的骷髅在部分生物群系中由当地的变种代替：

| 生物群系 | 代替骷髅的生物 |
|---|---|
| 寒冷和积雪的生物群系 | {{EntityLink|流浪者}} |
| [[mcw:沼泽|沼泽]]、[[红树林沼泽]] | {{EntityLink|沼骸}} |
| [[沙漠]] | {{EntityLink|焦骷髅}} |

## 变种

{{thumb|stage:skeleton_kinds|骷髅、流浪者、沼骸和焦骷髅|width=300}}

### 流浪者
{{main|流浪者}}

流浪者在积雪的生物群系生成，射出的箭附有[[缓慢]]效果。

在[[细雪]]中停留{{@:component_groups/in_powder_snow/minecraft:timer/time/min}}秒的骷髅会转化为流浪者，并保留原有的装备。穿戴任意一件[[mcw:皮革盔甲|皮革盔甲]]的骷髅不会转化，转化期间骷髅会不断颤抖。

### 沼骸
{{main|沼骸}}

沼骸在沼泽和红树林沼泽生成，射出的箭附有[[中毒]]效果。

### 焦骷髅
{{main|焦骷髅}}

焦骷髅在沙漠生成，射出的箭附有[[虚弱]]效果，不会在阳光下[[mcw:着火|着火]]。

### 狂暴骷髅
{{main|狂暴骷髅}}

{{thumb|mob:skeleton_raged|狂暴骷髅|width=140}}

骷髅在以下情况下会转化为狂暴骷髅，并保留原有的装备：

- 受到[[mcw:伤害|致命伤害]]并触发[[死而复生]]时，有{{pct config:rebirth/rage_share}}的概率转化。
- 在[[满月]]或血月的夜晚，骷髅会在{{config:moon_rage_seconds}}秒内的随机时刻转化。正在[[mcw:骑乘|骑乘]]其他生物的骷髅、头领，以及处于死门状态的骷髅除外。
- 被[[mcw:闪电|闪电]]击中。

## 掉落物

{{DropTable}}

骷髅死亡时有{{pct @:components/minecraft:equipment/slot_drop_chance/0/drop_chance}}的概率掉落主手持有的物品。

骷髅在夜间被玩家杀死时还可能掉落[[月亮碎片]]，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

### 自然生成的装备

骷髅生成时必定持有弓，并可能穿着盔甲，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

在[[mcw:难度|简单难度]]下，骷髅不会穿着盔甲。

### 经验值

骷髅被玩家杀死时掉落{{xp|7}}经验，每件装备额外提供{{xp|1|3}}经验。以其他方式死亡的骷髅掉落{{xp|0|1}}经验。

## 行为

### 攻击

骷髅会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]和[[守夜人]]，且不需要看见目标。对于同样距离内的[[悦灵]]、[[蜜蜂]]、[[海龟]]和[[狼]]，骷髅只有在看见时才会攻击。骷髅可以在{{@:components/minecraft:follow_range/value}}格内追踪目标。

持弓的骷髅每{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_interval}}秒射出一支[[箭]]，每支箭造成{{range|1|6}}点伤害，射出{{arrow_mob:components/minecraft:timer/time}}秒后消失。射击时，骷髅会与玩家、铁傀儡、雪傀儡、守夜人、狼和[[监守者]]保持至少{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.avoid_mob_type/max_dist}}格的距离。

没有弓的骷髅改用[[mcw:近战攻击|近战攻击]]，在普通难度下每次造成{{hp|@:component_groups/resurge:normal_melee_mode/minecraft:attack/damage}}伤害。

骷髅受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的其他骷髅会将该玩家视为目标。骷髅不会被骷髅类生物、[[女巫]]、[[mcw:节肢生物|节肢生物]]和[[旋风人]]激怒。

### 预判与散布

骷髅会朝目标移动的方向提前射击。预判的程度和箭的散布由月亮等级决定，预判为100%时，匀速移动的目标会被准确命中：

{{Moon table|预判的程度=pct config:archer/lead|箭的散布=config:archer/spread}}

### 齐射

{{thumb|stage:skeleton_volley|三只骷髅向玩家齐射}}

月亮等级不低于{{config:archer/volley/level}}时，若玩家半径{{config:archer/volley/range}}格内有至少{{config:archer/volley/size}}只能够看见玩家的骷髅类弓箭手，则它们会一起向该玩家射击。流浪者、沼骸、焦骷髅和狂暴骷髅也会参与齐射，每次最多{{config:archer/volley/max}}只。

齐射前，参与的生物会停止移动{{convert|config:archer/volley/warn_ticks}}，头顶冒出浅蓝色的[[mcw:粒子|粒子]]，并发出拉弦声，随后同时射出箭。其中一支箭瞄准玩家，其余的箭依次偏向玩家的左右两侧，最远偏离3.2格。

同一名玩家在{{config:archer/volley/every_seconds/4}}秒内只会成为一次齐射的目标，血月期间缩短至{{config:archer/volley/every_seconds/5}}秒。

### 后跳与闪避

与目标的距离小于{{config:archer/retreat/distance}}格时，骷髅有概率向后跳开，跳开后{{config:archer/retreat/cooldown_seconds}}秒内不会再次后跳。

玩家瞄准40格内的骷髅并使用弓或[[弩]]射击时，骷髅有概率向左侧或右侧闪避，闪避后3秒内不会再次闪避。

{{Moon table|后跳的概率=pct config:archer/retreat/chance|闪避的概率=pct config:archer/dodge_chance}}

### 召唤蠹虫

{{thumb|stage:skeleton_silverfish|召唤蠹虫的骷髅}}

目标在{{@:components/minecraft:behavior.summon_entity/summon_choices/0/max_activation_range}}格内时，骷髅会用{{@:components/minecraft:behavior.summon_entity/summon_choices/0/cast_duration}}秒施法，在自身周围召唤{{@:components/minecraft:behavior.summon_entity/summon_choices/0/sequence/0/num_entities_spawned}}只[[蠹虫]]。被召唤的蠹虫在{{@:components/minecraft:behavior.summon_entity/summon_choices/0/sequence/0/entity_lifespan}}秒后消失。

每只骷髅每{{@:components/minecraft:behavior.summon_entity/summon_choices/0/cooldown_time}}秒可以召唤一次。骷髅周围{{@:components/minecraft:behavior.summon_entity/summon_choices/0/sequence/0/summon_cap_radius}}格内已有{{@:components/minecraft:behavior.summon_entity/summon_choices/0/sequence/0/summon_cap}}只蠹虫时，不会继续召唤。

### 死门
{{main|死而复生}}

{{thumb|stage:skeleton_deaths_door|处于死门状态的骷髅|side=left}}

骷髅受到致命伤害时有概率不死亡，而是转化为狂暴骷髅或进入**死门（Death's Door）**状态，两者分别占60%和40%。触发的概率由月亮等级决定：

{{Moon table|触发的概率=pct config:rebirth/chance}}

处于死门状态的骷髅获得{{effects @:events/resurge:undying/sequence/2/queue_command/command}}，每{{@:component_groups/resurge:death_door_property/minecraft:damage_over_time/time_between_hurt}}秒受到{{hp|@:component_groups/resurge:death_door_property/minecraft:damage_over_time/damage_per_hurt}}伤害，直至死亡。在此期间，骷髅的攻击方式发生以下变化：

| | 平时 | 死门 |
|---|---|---|
| 射击间隔 | {{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_interval}}秒 | {{@:component_groups/resurge:death_door_ranged_mode/minecraft:behavior.ranged_attack/attack_interval}}秒 |
| 射程 | {{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_range/max}}格 | {{@:component_groups/resurge:death_door_ranged_mode/minecraft:behavior.ranged_attack/attack_range/max}}格 |
| 与目标保持的距离 | {{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.avoid_mob_type/max_dist}}格 | {{@:component_groups/resurge:death_door_ranged_mode/minecraft:behavior.avoid_mob_type/max_dist}}格 |

攻击处于死门状态的骷髅的生物会受到{{hp|config:death_door_reflect}}伤害。处于死门状态的骷髅死亡时可能掉落[[残魂]]。

### 拾取物品

骷髅有概率拾取{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。相比弓，骷髅更倾向于装备剑。骷髅不会拾取[[mcw:矛|矛]]。

### 移动与抗性

骷髅会在阳光下着火，并躲避阳光。骷髅可以攀爬墙壁，不会[[mcw:溺水|溺水]]，并会破坏接触到的[[蜘蛛网]]和[[mcw:甜浆果丛|甜浆果丛]]。骷髅免疫[[mcw:摔落伤害|摔落伤害]]、闪电伤害和[[mcw:冰冻|冰冻]]。

### 月亮活动
{{main|血月|金月}}

血月期间，骷髅获得[[速度]]I。[[金月]]期间，自然生成的骷髅有{{pct config:moon/events/gold/gilded/minecraft:skeleton}}的概率成为镀金怪物。

## 音效

{{Sound table|空闲时随机播放=mob.skeleton.say 1.0 0.8–1.2|受伤=mob.skeleton.hurt 0.7 0.8–1.2|死亡=mob.skeleton.death 1.0 0.8–1.2|移动=mob.skeleton.step 1.0 1.0|射箭=random.bow 1.0 1.0|准备齐射=crossbow.loading.start 1.5 0.6|召唤蠹虫=beacon.power 1.0 0.5–1.0}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.2.3=将骷髅的生命值提高至36，并提高了移动速度和射击频率。;;将射程由15格增加至20格。
|0.2.6=骷髅现在会召唤蠹虫。;;骷髅现在会掉落燧石、下界石英和海晶碎片。;;骷髅免疫摔落伤害和闪电伤害。
|0.2.9=被闪电击中的骷髅现在会转化为狂暴骷髅。
|0.3.0=加入了死门。;;将射程由20格增加至32格。;;将近战攻击伤害由4提高至5。;;骷髅现在会在阳光下着火，不再免疫火焰。
|0.3.2=将箭的伤害由1至7点改为1至6点，并将射击间隔改为0.8至2.4秒。;;将召唤蠹虫的冷却时间由60秒延长至90秒。
|0.4.0=骷髅现在会预判目标的移动方向，还会齐射、后跳和闪避。;;骷髅射出的箭现在会在12秒后消失。;;骷髅现在可以穿着铜盔甲。}}

## 你知道吗

- 骷髅召唤蠹虫时播放的是[[信标]]获得能量的音效。
- 处于死门状态的骷髅如果没有受到其他伤害，最长可以存活约29秒。

## 画廊

{{gallery|stage:skeleton_freeze=陷入细雪的骷髅和转化后的流浪者|stage:spider_jockey=骑乘蜘蛛的骷髅|mob:skeleton_horse:rider=骷髅骑兵|height=170}}

## 参见

- {{EntityLink|狂暴骷髅}}
- {{EntityLink|骷髅骑兵}}
- {{ItemLink|骷髅骨架}}
- {{ItemLink|死门护符}}

## 导航

{{Navbox|mobs}}
