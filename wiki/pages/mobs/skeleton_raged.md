---
title: 狂暴骷髅
category: 实体, 敌对生物, 亡灵生物
alias: Raged Skeleton
also: arrow_mob
brief: 会周期性充能并反击攻击者的亡灵弓箭手
---
{{for|狂暴的触发条件和其他狂暴生物|狂暴}}

{{Infobox entity|type=[[敌对生物]]
|images=平时:mob:skeleton_raged;充能:mob:skeleton_raged:charged;拉弓:mob:skeleton_raged:draw@1.4;穿有盔甲:mob:skeleton_raged:iron_armor
|damage=**远程攻击：**<br>{{hp|8|14}}（普通难度）<br>{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_range/max}}格内，间隔{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_interval}}秒<br>**近战攻击：**<br>{{AutoDmg|@:component_groups/resurge:normal_melee_mode/minecraft:attack/damage}}<br>**充能时反击：**<br>{{hp|config:raged_skeleton/shock}}
|equipment={{ItemLink|弓}}<br>随机盔甲，{{slink||自然生成的装备}}}}

**狂暴骷髅（Raged Skeleton）**是由[[骷髅]]在[[狂暴]]后转化而成的亡灵[[敌对生物]]，也会自然生成。它以[[弓]]射击，并会周期性地充能，充能期间不受多数攻击的伤害，还会反击攻击者。

## 生成

### 转化
{{main|狂暴}}

除[[头领]]以外的骷髅在以下情况下会转化为狂暴骷髅：

- 受到[[mcw:伤害|致命伤害]]并触发[[死而复生]]时，有{{pct config:rebirth/rage_share}}的概率转化，其余情况下进入[[骷髅#死门|死门]]状态。
- 在[[满月]]或[[血月]]的夜晚，骷髅开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻转化。正在[[mcw:骑乘|骑乘]]其他生物的骷髅，以及处于死门状态的骷髅除外。
- 被[[mcw:闪电束|闪电]]击中时立即转化，并且不会受到伤害。

转化后的狂暴骷髅保留原有的[[mcw:盔甲|盔甲]]和手持物品。[[流浪者]]、[[沼骸]]和[[焦骷髅]]不会转化为狂暴骷髅。

### 自然生成

{{thumb|stage:skeleton_raged_night|血月夜晚的狂暴骷髅|width=300}}

{{Spawn table}}

狂暴骷髅在地表和地下均可生成，不会生成在[[mcw:下界疣块|下界疣块]]和[[菌光体]]上，[[mcw:难度#和平|和平难度]]下不会生成。

## 掉落物

{{DropTable}}

狂暴骷髅死亡时有{{pct @:components/minecraft:equipment/slot_drop_chance/0/drop_chance}}的概率掉落主手持有的物品。

除此之外，在夜间死亡的狂暴骷髅还可能掉落下列物品，每项分别判定：

- 在满月或血月的夜晚死亡时，有{{pct loot specials/moon_loot:pools/0/conditions/0/chance}}的概率掉落一种物品，其中45%为{{range|1|3}}个[[月之石]]，45%为{{range|1|3}}个[[月亮碎片]]，10%为1个[[月神恩赐]]。掉入[[mcw:虚空|虚空]]、被[[mcw:命令|命令]]杀死，或作为来袭者因头领全部死亡、[[守灵]]结束或天亮而倒下时除外。
- 在血月的夜晚被玩家杀死时，有{{pct config:moon/events/blood/crystal_chance}}的概率掉落1个[[猩红结晶]]。
- 在夜间被玩家杀死时，有概率掉落1个月亮碎片，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

### 自然生成的装备

自然生成的狂暴骷髅必定持有[[弓]]，并可能穿着盔甲，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

在[[mcw:难度|简单难度]]下，狂暴骷髅不会穿着盔甲。

### 经验值

狂暴骷髅被玩家杀死时掉落{{xp|14}}[[mcw:经验|经验]]，每件装备额外提供{{xp|1|6}}经验。以其他方式死亡的狂暴骷髅掉落{{xp|0|1}}经验。

## 行为

### 充能

{{thumb|stage:skeleton_raged_charged|充能与未充能的狂暴骷髅|width=300}}

狂暴骷髅在未充能和充能两种状态之间反复切换。充能时，它的身体被蓝色的电弧环绕，不受多数攻击的伤害，并会[[#反击|反击]]攻击者。

充能的持续时间由月亮等级决定：

{{Moon table|充能的持续时间（秒）=config:raged_skeleton/charge_seconds}}

充能结束后，狂暴骷髅在{{config:raged_skeleton/rest_seconds}}秒内处于未充能状态，随后再次充能。从充能开始前{{convert|config:raged_skeleton/warn_ticks}}起，它不断发出噼啪声并迸出白色的火花，直至充能结束。充能结束时，它发出[[mcw:火|火]]熄灭的声音。

狂暴骷髅出现时处于未充能状态，在玩家首次进入48格范围后，随机经过2.5至4秒开始充能。附近48格内没有处于[[mcw:生存模式|生存模式]]或[[mcw:冒险模式|冒险模式]]的玩家时，它会停留在当前的状态。

充能不影响狂暴骷髅的移动和射击。

### 反击

{{thumb|stage:skeleton_raged_shock|玩家用铁剑攻击充能的狂暴骷髅，随即受到反击}}

充能期间，[[mcw:近战攻击|近战攻击]]、[[mcw:弹射物|弹射物]]、[[mcw:重锤|重锤]]、魔法和[[mcw:监守者#音爆|音爆]]不会对狂暴骷髅造成伤害。以这些方式攻击它时，攻击者每次受到{{hp|config:raged_skeleton/shock}}[[mcw:伤害类型|闪电伤害]]，狂暴骷髅与攻击者之间出现一道白色的火花。该伤害与距离无关，可以被盔甲减免。

其他来源的伤害在充能期间仍然有效，且不会引起反击，例如火、[[熔岩]]和[[mcw:爆炸|爆炸]]。

### 齐射
{{main|骷髅}}

{{thumb|stage:skeleton_raged_volley|狂暴骷髅与骷髅一同拉紧弓弦，准备向玩家放箭|width=300}}

月亮等级不低于{{config:archer/volley/level}}时，狂暴骷髅会与玩家附近的其他骷髅类生物一同[[骷髅#齐射|齐射]]。无论是否充能，狂暴骷髅都能参与齐射。

### 攻击

狂暴骷髅会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]、[[守夜人]]和[[监守者]]，且不需要看见目标。对于同样距离内的[[悦灵]]、[[蜜蜂]]、[[海龟]]和[[狼]]，狂暴骷髅只有在看见时才会攻击。狂暴骷髅可以在{{@:components/minecraft:follow_range/value}}格内追踪目标。

持弓的狂暴骷髅每{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.ranged_attack/attack_interval}}秒射出一支[[箭]]，在普通难度下每支箭造成{{hp|8|14}}伤害。箭的速度为骷髅的1.5倍，在射出{{arrow_mob:components/minecraft:timer/time}}秒后消失。攻击目标、玩家、铁傀儡、雪傀儡、守夜人、监守者或狼靠近至{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.avoid_mob_type/max_dist}}格以内时，持弓的狂暴骷髅会后退，直到双方相距{{@:component_groups/resurge:normal_ranged_mode/minecraft:behavior.avoid_mob_type/max_flee}}格，随后停在原地，转身面向目标。

狂暴骷髅向玩家射击时会预判玩家的移动。预判的程度和箭的散布由月亮等级决定，数值与[[骷髅#预判与散布|骷髅]]相同。

看不见玩家的狂暴骷髅会站在原地朝向玩家，与[[骷髅#攻击|骷髅]]相同。

没有弓的狂暴骷髅改用近战攻击，在普通难度下每次造成{{hp|@:component_groups/resurge:normal_melee_mode/minecraft:attack/damage}}伤害。

狂暴骷髅受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的其他狂暴骷髅会将该玩家视为目标。狂暴骷髅不会被骷髅类生物、[[女巫]]、[[mcw:节肢生物|节肢生物]]、[[旋风人]]和其他狂暴生物激怒。

### 拾取物品

狂暴骷髅有概率拾取{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。相比弓，狂暴骷髅更倾向于装备剑。狂暴骷髅不会拾取[[mcw:矛|矛]]。

### 移动与抗性

狂暴骷髅在水中的移动速度为{{@:components/minecraft:underwater_movement/value}}，并会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和[[滴水石锥]]。

狂暴骷髅不会在阳光下[[mcw:着火|着火]]，不会[[mcw:溺水|溺水]]，并且免疫[[mcw:摔落|摔落伤害]]、闪电伤害和[[mcw:冰冻|冰冻]]。

### 月亮活动
{{main|月亮活动}}

在血月的夜晚，[[mcw:主世界|主世界]]中的狂暴骷髅获得持续至夜晚结束的[[速度]]I效果，在[[日蚀]]的夜晚则获得速度II效果。

### 恢复

因满月或血月转化的狂暴骷髅，会在夜晚结束后的{{config:moon_rage_seconds}}秒内转化为骷髅，并保留装备。以其他方式产生的狂暴骷髅不会恢复。

## 音效

{{Sound table|空闲时随机播放=mob.skeleton_raged.say 1.0 0.8–1.2|受伤=mob.skeleton_raged.hurt 0.7 1.0|死亡=mob.skeleton_raged.death 1.0 0.8–1.2|移动=mob.skeleton.step 1.0 1.0|骷髅狂暴=mob.skeleton_raged.say 1.0 0.7|射箭=random.bow 1.0 1.0|准备齐射=crossbow.loading.start 3.0 0.5|齐射=random.bow 2.0 0.8|充能=block.blastfurnace.fire_crackle 2.0 1.3–1.7|充能结束=random.fizz 2.0 0.7|反击攻击者=conduit.attack 1.0 1.5}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.2.9=加入了狂暴骷髅。;;被闪电击中的骷髅现在会转化为狂暴骷髅。
|0.3.0=将近战攻击伤害由5提高至7。;;将追踪范围和射程由20格增加至32格，并将射击间隔由0.8至1.6秒延长至1至2秒。;;将移动速度由0.42提高至0.525，并将水中的移动速度由0.25降低至0.2。;;将主手物品的掉落概率由2.5%提高至5%。;;狂暴骷髅在水中不再改用近战攻击。
|0.3.2=将箭的随机伤害由2至9点改为2至8点，并将射击间隔改为0.8至2.4秒。;;将移动速度由0.525降低至0.5。
|0.4.0=狂暴骷髅现在会周期性地充能，充能期间不受多数攻击的伤害，并会反击攻击者。;;狂暴骷髅现在会预判玩家的移动，并会与其他骷髅类生物同时放箭。;;在满月或血月的夜晚死亡的狂暴骷髅，现在可能掉落月之石、月亮碎片或月神恩赐。;;在夜间被玩家杀死的狂暴骷髅，现在可能掉落月亮碎片和猩红结晶。;;将燧石等物品的掉落概率由10%提高至25%，将能量核心等物品的掉落概率由2.5%提高至10%，并加入了守夜人之弓。;;狂暴骷髅射出的箭现在会在30秒后消失。;;狂暴骷髅现在只在地面上行走，不再飞越墙壁。;;持弓的狂暴骷髅现在会在目标靠近至4格以内时后退，相距12格时停止。;;狂暴骷髅看不见玩家时，现在会站在原地朝向玩家。;;狂暴骷髅不再破坏接触到的仙人掌和竹子。;;狂暴骷髅现在可以穿着铜质盔甲。}}

## 你知道吗

- 狂暴骷髅充能时的贴图与[[mcw:苦力怕#闪电苦力怕|闪电苦力怕]]相同。
- 狂暴骷髅反击时的音效与[[潮涌核心]]攻击敌对生物时相同。
- 血月的夜晚，狂暴骷髅超过一半的时间处于充能状态，[[新月]]时则为三分之一。

## 画廊

{{gallery|stage:skeleton_raged_fire=玩家用打火石点燃充能的狂暴骷髅脚下的方块|mob:skeleton_raged:charged+draw@1.4=充能时拉弓的狂暴骷髅|mob:skeleton_raged:chainmail_armor=穿着锁链盔甲的狂暴骷髅|mob:skeleton_raged:golden_armor=穿着金质盔甲的狂暴骷髅|mob:skeleton_raged:diamond_armor=穿着钻石盔甲的狂暴骷髅|height=170}}

## 参见

- {{EntityLink|骷髅}}
- {{EntityLink|狂暴僵尸}}
- {{ItemLink|骷髅骨架}}
- [[死而复生]]

## 导航

{{Navbox|mobs}}
