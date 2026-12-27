---
title: 掠夺者
category: 实体, 敌对生物, 灾厄村民
alias: Pillager, 灾厄村民#灾厄村民
brief: 射箭后竖起木板躲避的灾厄村民
almanac: 地上立着木板，是它们留下的。它们放完箭就立起木板，躲在后面装填，绕到侧面打。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=平时:mob:pillager;放置木板:mob:pillager:crossbow+place@0.2;倒地:mob:pillager:fallen
|damage=**远程攻击：**<br>{{hp|3|4}}（普通难度）<br>{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_range/max}}格内<br>**近战攻击（水下）：**<br>{{AutoDmg|@:component_groups/minecraft:melee_attack/minecraft:attack/damage}}
|spawn=[[mcw:灾厄巡逻队|灾厄巡逻队]]<br>[[mcw:掠夺者前哨站|掠夺者前哨站]]<br>[[mcw:袭击|袭击]]<br>[[行军]]
|equipment={{ItemLink|弩}}（可能附有[[mcw:魔咒|魔咒]]）
|second=由附近的[[唤魔者]]唤醒}}

**掠夺者（Pillager）**是一种使用[[弩]]的[[mcw:灾厄村民|灾厄村民]]。掠夺者射箭后会竖起木板并躲在后方装填，倒下后可能被附近的[[唤魔者]]唤醒。

## 生成

### 自然生成
{{main|mcw:灾厄巡逻队|mcw:掠夺者前哨站|mcw:袭击}}

掠夺者以灾厄巡逻队的形式生成于[[mcw:主世界|主世界]]的地表。每支巡逻队由2至5只掠夺者组成，其中1只为[[mcw:袭击队长|袭击队长]]，生成在距离玩家24至48格、亮度不高于7的位置。巡逻队不会在[[mcw:蘑菇岛|蘑菇岛]]生成。

掠夺者也会在掠夺者前哨站中不断生成，并参与袭击。在袭击中，部分[[劫掠兽]]由掠夺者骑乘。

### 行军
{{main|行军}}

{{thumb|stage:pillager_march|沙漠中的行军队伍，由骑着劫掠兽的掠夺者带领|width=300}}

掠夺者会在[[遭遇]]“行军”中来袭。行军发生在白天的[[平原]]、[[热带草原]]、[[沙漠]]和[[针叶林]]，来袭之前，玩家会听到号角声。队伍由{{config:captains/ravager_rider/0/count}}只[[头领|劫掠兽骑士]]带领，即骑着劫掠兽的掠夺者。除头领外，掠夺者的数量约为[[卫道士]]的两倍。

### 装备

掠夺者生成时持有一把弩，弩有概率附有随机魔咒，概率随[[mcw:区域难度|区域难度]]提高，最高为10%。袭击队长还佩戴着一面[[mcw:不祥旗帜|不祥旗帜]]。

## 掉落物

{{DropTable}}

不同来源的掠夺者使用不同的掉落物：

| 来源 | 掉落物 |
|---|---|
| 灾厄巡逻队、前哨站和行军 | 上表中的物品 |
| 袭击 | 除上表中的物品外，还可能掉落[[绿宝石]]、[[附魔书]]、[[mcw:铁|铁]]制工具或铁制盔甲 |
| 袭击队长 | 被玩家杀死时掉落1个[[不祥之瓶]]，佩戴的不祥旗帜必定掉落 |

掠夺者死亡时有概率掉落手中的弩。掠夺者在夜间被玩家杀死时还可能掉落1个[[月亮碎片]]。

### 经验值

掠夺者被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]，每件装备额外提供{{xp|1|3}}经验。

## 行为

### 掩体

{{thumb|stage:pillager_cover|掠夺者射箭后在身前放置木板|width=300}}

{{thumb|stage:pillager_hide|躲在木板后方的掠夺者|side=left}}

掠夺者射出箭后，会在身前朝向最近玩家的一侧放置2块[[mcw:深色橡木木板|深色橡木木板]]，上下叠放成2格高的掩体，并在其后方停留{{convert|config:illager/pillager/reload_ticks}}。木板可以挡住箭。停留结束后，掠夺者从木板的一侧走出，玩家在射程以内时停在木板旁边，射出下一支箭。掠夺者受到伤害或木板被破坏时，停留提前结束。附有[[mcw:多重射击|多重射击]]的弩一次射出多支箭时，掠夺者只会躲避一次。

若上一次放置的木板仍然存在，且与掠夺者的距离不足{{config:illager/pillager/return_distance}}格，则掠夺者不会放置新的木板，而是跑到原有木板背对玩家的一侧，移动所用的时间计入停留时间；若没有可以到达该处的路线，则不会躲避。每只掠夺者只会记住最近一次放置的木板。

木板在放置{{config:illager/pillager/cover_seconds}}秒后碎裂，不会掉落物品，原先位于该处的草和花随之恢复。在此之前，玩家可以将其破坏并获得木板。

以下情况下，掠夺者射箭后不会放置木板：

- 最近的玩家与掠夺者的距离不足3格。
- 掠夺者48格内没有出现过[[mcw:生存模式|生存模式]]或[[mcw:冒险模式|冒险模式]]的玩家。
- 掠夺者正在[[mcw:骑乘|骑乘]]其他生物。
- 身前的位置已有方块，上方没有空间，或下方没有可供支撑的方块。
- 身前的位置有玩家或其他生物。
- 附近由怪物放置的方块已达到上限，参见[[搭建]]。
- 游戏规则{{gamerule|mobGriefing}}为`false`。

### 第二条命
{{main|唤魔者}}

{{thumb|stage:evocation_illager_raise|唤魔者举起双手，唤醒倒地的掠夺者|width=300}}

掠夺者自身没有[[死而复生|第二条命]]，但可以被[[唤魔者]]唤醒。{{config:illager/evoker/range}}格内有存活的唤魔者时，受到[[mcw:伤害|致命伤害]]的掠夺者会倒在地上，在被唤醒之前不会受到伤害，也不会行动。被唤醒的掠夺者重新站起，生命值为最大值的{{pct config:illager/evoker/raised_health}}。掉入[[mcw:虚空|虚空]]、被[[mcw:命令|命令]]或[[割耳刀]]杀死，以及正在骑乘的掠夺者不会倒地。

若掠夺者在{{config:illager/evoker/fallen_seconds}}秒内没有被唤醒，或附近不再有存活的唤魔者，则倒地的掠夺者死亡。每只掠夺者只能倒地一次，被唤醒后再次受到致命伤害时直接死亡。

### 攻击

掠夺者会靠近目标，并向{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_range/max}}格内的目标射箭，在普通难度下每支[[箭]]造成{{hp|3|4}}伤害。完全没入[[水]]中的掠夺者改用[[mcw:近战攻击|近战攻击]]，在普通难度下每次造成{{hp|@:component_groups/minecraft:melee_attack/minecraft:attack/damage}}伤害，离开水后恢复射箭。

掠夺者向玩家射击时，会根据玩家当时的移动速度提前瞄准。预判的程度和箭的散布由[[月亮等级]]决定，与[[骷髅]]相同。预判为100%时，箭瞄准匀速移动的玩家将要到达的位置；散布越小，箭偏离瞄准位置的程度越低：

{{Moon table|预判=pct config:archer/lead|散布=config:archer/spread}}

掠夺者向玩家以外的目标射击时不会预判。

看不见玩家的掠夺者在同一位置停留{{convert|config:linger/after_ticks}}后，会站在原地朝向玩家，结束的条件与[[骷髅]]相同。射箭后躲避期间除外。

### 灾厄村民

掠夺者、[[卫道士]]和[[唤魔者]]有以下共同的行为：

- 主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[村民]]和[[流浪商人]]，且不需要看见目标。对于同样距离内的[[铁傀儡]]、[[雪傀儡]]、[[守夜人]]和[[生物关系|僵尸族]]，只有在看见时才会攻击。
- 在{{@:components/minecraft:follow_range/value}}格内追踪目标。
- 受到攻击时，反击{{@:components/minecraft:behavior.hurt_by_target/entity_types/max_dist}}格内的攻击者，其他灾厄村民除外。
- 远离{{@:components/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格内的[[嘎枝]]。
- 游戏规则{{gamerule|mobGriefing}}为`true`时，拾取{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的不祥旗帜。

### 月亮活动
{{main|月亮活动}}

在[[血月]]的夜晚，主世界中的掠夺者获得持续至夜晚结束的[[抗性提升]]I效果，在[[日蚀]]的夜晚则获得[[速度]]I效果。

## 音效

{{Sound table|空闲时随机播放=mob.pillager.idle 1.0 0.8–1.2|在袭击中获胜=mob.pillager.celebrate 1.0 0.8–1.2|受伤=mob.pillager.hurt 1.0 0.8–1.2|死亡=mob.pillager.death 1.0 0.8–1.2|倒地=mob.pillager.death 1.0 1.0|被唤魔者唤醒=mob.pillager.idle 1.5 0.6|方块/放置木板=dig.wood 1.0 1.0|方块/木板碎裂=dig.wood 0.5 1.0}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.3.0=掠夺者与僵尸族现在会互相主动攻击。;;将索敌范围由16格增加至32格。;;袭击中的掠夺者现在会攻击幼年村民。
|0.4.0=掠夺者现在会在射箭后放置木板作为掩体。;;掠夺者现在会预判玩家的移动。;;倒地的掠夺者现在可以被唤魔者唤醒。;;掠夺者现在会在行军中出现，并骑着劫掠兽带领队伍。}}

## 你知道吗

- 木板碎裂前，若该处已被换成其他方块，则换上的方块不受影响。
- 即使游戏规则{{gamerule|mobGriefing}}为`false`，掠夺者仍会跑到先前放置的木板后方。

## 画廊

{{gallery|stage:ravager_rider=骑着劫掠兽的掠夺者|stage:relations_illager=互相攻击的僵尸族与灾厄村民|stage:encounter_march=平原上的行军队伍|height=170}}

## 参见

- {{EntityLink|卫道士}}
- {{EntityLink|唤魔者}}
- {{EntityLink|劫掠兽}}
- [[遭遇]]

## 导航

{{Navbox|mobs}}
