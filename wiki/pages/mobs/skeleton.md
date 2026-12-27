---
title: 骷髅
category: 实体, 敌对生物, 亡灵生物
alias: Skeleton
brief: 聚在一起时会同时放箭的亡灵弓箭手
almanac: 地上插着箭，是它们刚来过。凑齐几只，它们会一起放箭，放之前弓弦先响，听见就躲到墙后面。倒下又起来的，身上带电就等它灭了再打，抖个不停的别碰，过一会儿自己会散架。
---
{{vanilla page}}
{{for|由骷髅转化而成的狂暴生物|狂暴骷髅}}

{{Infobox entity|type=[[敌对生物]]
|images=平时:mob:skeleton;拉弓:mob:skeleton:draw@1.4;倒地:mob:skeleton:fallen;穿有盔甲:mob:skeleton:iron_armor
|damage=**远程攻击：**<br>{{hp|5|10}}（普通难度）<br>平时：{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_range/max}}格内，间隔{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_interval}}秒<br>死门：{{@:component_groups/resurge:death_door_ranged_mode/minecraft:behavior.ranged_attack/attack_range/max}}格内，间隔{{@:component_groups/resurge:death_door_ranged_mode/minecraft:behavior.ranged_attack/attack_interval}}秒<br>**近战攻击：**<br>{{AutoDmg|@:component_groups/resurge:normal_melee_mode/minecraft:attack/damage}}
|equipment={{ItemLink|弓}}<br>随机盔甲，{{slink||自然生成的装备}}
|second=[[狂暴]]或[[#死门|死门]]}}

**骷髅（Skeleton）**是一种以[[弓]]射击的亡灵[[敌对生物]]。多只骷髅会同时向同一名玩家放箭，受到[[mcw:伤害|致命伤害]]的骷髅可能在倒下后再次起身。

## 生成

### 自然生成

| 生物群系 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| [[mcw:主世界|主世界]]大部分生物群系（积雪的生物群系、[[红树林沼泽]]、[[mcw:硫黄洞穴|硫黄洞穴]]、[[冰封洞穴]]除外） | 80 | 1–5 | 0–7 |
| [[冰封洞穴]] | 90 | 1–5 | 0–7 |
| [[mcw:硫黄洞穴|硫黄洞穴]] | 50 | 2–3 | 0–7 |
| [[灵魂沙峡谷]] | 80 | 1–5 | 0–7 |

骷髅在地表和地下均可生成，不会生成在[[mcw:下界疣块|下界疣块]]和[[菌光体]]上，[[mcw:难度#和平|和平难度]]下不会生成。

除此之外，骷髅还会以下列方式出现：

- 由自然生成的[[流浪者]]转化而成。在冰封洞穴以外的积雪的生物群系，流浪者生成后有{{weight stray:events/change_to_skeleton/sequence/1/randomize 0}}的概率转化为骷髅，位于地下时必定转化。
- 作为[[蜘蛛骑士]]的骑手，与[[蜘蛛]]一同生成。
- 从碑文为“弓手。箭袋随他下葬。”的[[墓碑]]下爬出，戴有[[皮革帽子]]。

### 来袭
{{main|血月|守灵|骨雨}}

骷髅可能参加[[血月]]的来袭，以及[[守灵]]的第二次和第三次来袭。在[[mcw:平原|平原]]、[[mcw:热带草原|热带草原]]、[[沙漠]]、[[mcw:恶地|恶地]]和积雪的生物群系，玩家还可能在夜间遭遇由骷髅组成的[[骨雨]]。

[[骷髅骑兵]]是[[头领]]之一，由戴着[[铁头盔]]的骷髅骑乘[[骷髅马]]组成，每次出现{{config:captains/skeleton_rider/0/count}}只，附近有多名玩家时数量增加。它们可能带领血月和守灵的最后一次来袭，也会带领骨雨。

随来袭出现的骷髅，以及墓碑下的骷髅，在部分生物群系中由当地的变种代替：

| 生物群系 | 代替骷髅的生物 |
|---|---|
| 积雪的生物群系 | {{EntityLink|流浪者}} |
| [[mcw:沼泽|沼泽]]、[[红树林沼泽]] | {{EntityLink|沼骸}} |
| [[沙漠]] | {{EntityLink|焦骷髅}} |

## 变种

{{thumb|stage:skeleton_kinds|骷髅、流浪者、沼骸和焦骷髅，后三种会在经过的地面上留下粒子|width=300}}

### 流浪者
{{main|流浪者}}

流浪者在积雪的生物群系生成，射出的箭附有[[缓慢]]效果。受到致命伤害的流浪者可能倒地，并释放冻伤玩家的寒霜。

在[[细雪]]中停留{{@:component_groups/in_powder_snow/minecraft:timer/time/min}}秒的骷髅会转化为流浪者，并保留原有的装备。转化期间，骷髅会不断颤抖。穿有任意一件[[mcw:皮革盔甲|皮革盔甲]]的骷髅不会转化。

### 沼骸
{{main|沼骸}}

沼骸在沼泽和红树林沼泽生成，射出的箭附有[[中毒]]效果。受到致命伤害的沼骸可能倒地，并散播使玩家中毒的孢子。

### 焦骷髅
{{main|焦骷髅}}

焦骷髅在沙漠生成，射出的箭附有[[虚弱]]效果，不会在阳光下[[mcw:着火|着火]]。受到致命伤害的焦骷髅可能倒地，并扬起使玩家失明的沙尘。

### 狂暴骷髅
{{main|狂暴骷髅}}

{{thumb|stage:skeleton_raged_charged|充能与未充能的狂暴骷髅|width=250}}

除头领以外的骷髅在以下情况下会转化为狂暴骷髅，并保留原有的装备：

- 受到致命伤害并触发[[#死而复生|死而复生]]时，有{{pct config:rebirth/rage_share}}的概率转化。
- 在[[满月]]或血月的夜晚，骷髅开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻转化。正在[[mcw:骑乘|骑乘]]其他生物的骷髅，以及处于死门状态的骷髅除外。
- 被[[mcw:闪电束|闪电]]击中。

## 掉落物

{{DropTable}}

骷髅死亡时有{{pct @:components/minecraft:equipment/slot_drop_chance/0/drop_chance}}的概率掉落主手持有的物品。

骷髅在夜间被玩家杀死时还可能掉落1个[[月亮碎片]]，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

### 自然生成的装备

骷髅生成时必定持有弓，并可能穿着盔甲，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

在[[mcw:难度|简单难度]]下，骷髅不会穿着盔甲。

### 经验值

骷髅被玩家杀死时掉落{{xp|7}}[[mcw:经验|经验]]，每件装备额外提供{{xp|1|3}}经验。以其他方式死亡的骷髅掉落{{xp|0|1}}经验。

## 行为

### 齐射

{{thumb|stage:skeleton_volley|四只骷髅拉紧弓弦，准备同时向玩家放箭|width=350}}

多只骷髅会同时向同一名玩家放箭。当玩家半径{{config:archer/volley/range}}格内有至少{{config:archer/volley/size}}只持有弓且能够看见该玩家的骷髅时，它们会开始齐射，每次最多{{config:archer/volley/max}}只。[[流浪者]]、[[沼骸]]、[[焦骷髅]]和[[狂暴骷髅]]同样计入数量并参与齐射。

齐射只在[[月亮等级]]不低于{{config:archer/volley/level}}时发生，即[[上弦月]]、[[下弦月]]及更明亮的月相，以及[[血月]]和[[日蚀]]的夜晚。

{{thumb|stage:skeleton_shield|玩家举起盾牌抵挡齐射的箭|side=left}}

齐射开始时，参与的骷髅停止移动并转向玩家，在{{convert|config:archer/volley/draw_ticks}}内拉紧弓弦。弓弦同时发出响声，并不断落下灰色的[[mcw:粒子|粒子]]。随后，所有骷髅在同一[[mcw:刻|游戏刻]]放箭。玩家在此期间躲到方块后方不会使齐射中止，但箭会被方块挡住。

其中一支箭瞄准玩家，其余的箭依次偏向玩家的左右两侧，相邻两支箭的落点相距{{config:archer/volley/fan}}格。齐射的箭同样会[[#预判与散布|预判]]玩家的移动，但没有散布。

同一次齐射中，首支命中并造成伤害的箭伤害更高。参与的骷髅从第2只起，每只使该伤害增加{{config:archer/volley/weight}}点：3只时增加3点，7只时增加9点。玩家举起[[盾牌]]时，可以挡住来自前方的全部箭。

从齐射开始时计算，同一名玩家在{{config:archer/volley/every_seconds/4}}秒内不会再次成为齐射的目标，血月的夜晚缩短至{{config:archer/volley/every_seconds/5}}秒。倒地的骷髅、处于死门状态的骷髅，以及仍在向玩家行进的来袭骷髅不参与齐射。

### 死而复生
{{main|死而复生}}

{{thumb|stage:skeleton_fallen|受到致命伤害后倒地的骷髅}}

骷髅受到致命伤害时，有概率不死亡，而是倒在地上：

{{Moon table|触发概率=pct config:rebirth/chance}}

倒地的骷髅在{{convert|config:second_life/still_ticks}}内静止不动，随后用{{convert|config:second_life/rise_ticks}}起身，在此期间不会受到伤害，也不会造成伤害。起身后，骷髅有{{pct config:rebirth/rage_share}}的概率转化为狂暴骷髅，其余情况下进入死门状态。

以下骷髅会直接死亡：

- 头领。
- 掉入[[mcw:虚空|虚空]]或被[[mcw:命令|命令]]杀死的骷髅。
- 被主手持有[[割耳刀]]的玩家以[[mcw:近战攻击|近战攻击]]杀死的骷髅。

### 死门

{{thumb|stage:skeleton_deaths_door|玩家攻击处于死门状态的骷髅，自身也受到伤害|side=left}}

**死门（Death's Door）**是骷髅起身后的一种状态。处于死门状态的骷髅拥有{{hp|@:component_groups/resurge:death_door_property/minecraft:health/value}}[[mcw:生命值|生命值]]，不断颤抖并落下灰色的粒子，生命值越低，落下的粒子越多。它每{{@:component_groups/resurge:death_door_property/minecraft:damage_over_time/time_between_hurt}}秒失去{{hp|@:component_groups/resurge:death_door_property/minecraft:damage_over_time/damage_per_hurt}}生命值，在没有受到其他伤害的情况下，约12秒后死亡，并散落出一团灰色的粒子。

处于死门状态的骷髅与平时有以下差别：

{{wikitable|center}}
| | 平时 | 死门 |
|---|---|---|
| 射击间隔 | {{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_interval}}秒 | {{@:component_groups/resurge:death_door_ranged_mode/minecraft:behavior.ranged_attack/attack_interval}}秒 |
| 射程 | {{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_range/max}}格 | {{@:component_groups/resurge:death_door_ranged_mode/minecraft:behavior.ranged_attack/attack_range/max}}格 |
| 开始后退的距离 | {{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.avoid_mob_type/max_dist}}格 | {{@:component_groups/resurge:death_door_ranged_mode/minecraft:behavior.avoid_mob_type/max_dist}}格 |
| 停止后退的距离 | {{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.avoid_mob_type/max_flee}}格 | {{@:component_groups/resurge:death_door_ranged_mode/minecraft:behavior.avoid_mob_type/max_flee}}格 |
| 没有弓时的近战攻击间隔 | 1秒 | {{@:component_groups/resurge:death_door_melee_mode/minecraft:behavior.melee_box_attack/cooldown_time}}秒 |

以近战攻击、[[mcw:弹射物|弹射物]]、[[mcw:重锤|重锤]]、魔法或[[mcw:监守者#音爆|音爆]]伤害处于死门状态的骷髅时，攻击者每次受到{{hp|config:death_door_reflect}}[[mcw:伤害类型|魔法伤害]]。该伤害与距离无关，并且无视[[mcw:盔甲|盔甲]]的防御。[[mcw:火|火]]、[[熔岩]]和[[mcw:爆炸|爆炸]]造成的伤害不会使攻击者受到伤害。

处于死门状态的骷髅不会再次触发死而复生，不会在细雪中转化为流浪者，也不会在满月和血月的夜晚狂暴。

### 攻击

{{thumb|stage:skeleton_arrows|骷髅射出的箭留在墙上|width=220}}

骷髅会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]和[[守夜人]]，且不需要看见目标。对于同样距离内的[[悦灵]]、[[蜜蜂]]、[[海龟]]和[[狼]]，骷髅只有在看见时才会攻击。骷髅可以在{{@:components/minecraft:follow_range/value}}格内追踪目标。

持弓的骷髅每{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_interval}}秒射出一支[[箭]]，在普通难度下每支箭造成{{hp|5|10}}伤害。箭在射出{{arrow_mob:components/minecraft:timer/time}}秒后消失，在此之前留在被射中的方块上。玩家、铁傀儡、雪傀儡、守夜人、狼或[[监守者]]靠近至{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.avoid_mob_type/max_dist}}格以内时，持弓的骷髅会后退，直到双方相距{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.avoid_mob_type/max_flee}}格，随后停在原地，转身面向目标。

看不见玩家的骷髅在同一位置停留{{convert|config:linger/after_ticks}}后，会站在原地，朝向{{config:linger/range/0}}至{{config:linger/range/1}}格内的玩家，最长持续{{config:linger/seconds}}秒。骷髅看见玩家、玩家离开原位超过{{config:linger/slip}}格、其他玩家距离骷髅更近，或骷髅受到伤害时，骷髅恢复行动。

没有弓的骷髅改用近战攻击，在普通难度下每次造成{{hp|@:component_groups/resurge:normal_melee_mode/minecraft:attack/damage}}伤害。

骷髅受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的其他骷髅会将该玩家视为目标。骷髅不会被骷髅类生物、[[女巫]]、[[mcw:节肢生物|节肢生物]]和[[旋风人]]激怒。

### 预判与散布

骷髅向玩家射击时，会根据玩家当时的移动速度提前瞄准。预判的程度和箭的散布由月亮等级决定。预判为100%时，箭瞄准匀速移动的玩家将要到达的位置；散布越小，箭偏离瞄准位置的程度越低：

{{Moon table|预判=pct config:archer/lead|散布=config:archer/spread}}

流浪者、沼骸、焦骷髅和狂暴骷髅使用相同的数值。骷髅向玩家以外的目标射击时不会预判。

### 拾取物品

骷髅有概率拾取{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。相比弓，骷髅更倾向于装备剑。骷髅不会拾取[[mcw:矛|矛]]。

### 移动与抗性

骷髅会在阳光下着火，并以{{@:components/minecraft:behavior.flee_sun/speed_multiplier}}倍的速度前往阴影处。骷髅不会[[mcw:溺水|溺水]]，并会破坏接触到的[[蜘蛛网]]和[[mcw:甜浆果丛|甜浆果丛]]。骷髅免疫[[mcw:摔落|摔落伤害]]、闪电伤害和[[mcw:冰冻|冰冻]]。

### 月亮活动
{{main|月亮活动}}

在血月的夜晚，主世界中的骷髅获得持续至夜晚结束的[[速度]]I效果，在[[日蚀]]的夜晚则获得速度II效果。

## 音效

{{Sound table|空闲时随机播放=mob.skeleton.say 1.0 0.8–1.2|受伤=mob.skeleton.hurt 0.7 0.8–1.2|死亡=mob.skeleton.death 1.0 0.8–1.2|移动=mob.skeleton.step 1.0 1.0|射箭=random.bow 1.0 1.0|准备齐射=crossbow.loading.start 3.0 0.5|齐射=random.bow 2.0 0.8|倒地=mob.skeleton.death 1.0 1.0|起身=mob.skeleton.say 1.0 0.6|处于死门状态=hit.bone_block 0.8 0.5–0.8|在死门状态下死亡=dig.bone_block 2.0 0.5|攻击者受到死门的伤害=dig.bone_block 1.5 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.2.3=将骷髅的生命值提高至36，并提高了移动速度和射击频率。;;将射程由15格增加至20格。
|0.2.6=骷髅现在会掉落燧石、下界石英和海晶碎片。;;骷髅免疫摔落伤害和闪电伤害。
|0.2.9=被闪电击中的骷髅现在会转化为狂暴骷髅。
|0.3.0=加入了死门。;;骷髅现在只在受到致命伤害时狂暴，不再在受到普通攻击时狂暴。;;将射程由20格增加至32格。;;将近战攻击伤害由4提高至5。;;骷髅现在会在阳光下着火，不再免疫火焰。
|0.3.2=将箭的随机伤害由1至7点改为1至6点，并将射击间隔改为0.8至2.4秒。;;将移动速度由0.42降低至0.4。;;将死门造成的持续伤害由每0.5秒2点降低至每0.8秒1点。
|0.4.0=骷髅现在会预判玩家的移动，并会同时放箭。;;骷髅受到致命伤害后，现在会先倒在地上，随后起身。;;处于死门状态的骷髅现在拥有15点生命值，对攻击者造成的伤害由1点提高至2点。;;骷髅射出的箭现在会在30秒后消失。;;骷髅现在只在地面上行走，不再飞越墙壁。;;持弓的骷髅现在会在目标靠近至4格以内时后退，相距8格时停止。;;骷髅看不见玩家时，现在会站在原地朝向玩家。;;骷髅不再破坏接触到的仙人掌和竹子。;;骷髅现在可以穿着铜质盔甲。}}

## 你知道吗

- 7只骷髅同时放箭时，箭的落点横跨3.6格。
- 在没有月亮活动的[[新月]]当天，骷髅不会预判和齐射，受到致命伤害时也必定死亡。

## 画廊

{{gallery|stage:skeleton_freeze=陷入细雪的骷髅和转化后的流浪者|stage:spider_jockey=骑乘蜘蛛的骷髅|mob:skeleton_horse:rider=骷髅骑兵|mob:skeleton:golden_armor=穿着金质盔甲的骷髅|height=170}}

## 参见

- {{EntityLink|狂暴骷髅}}
- {{EntityLink|骷髅骑兵}}
- {{ItemLink|骷髅骨架}}
- [[死而复生]]

## 导航

{{Navbox|mobs}}
