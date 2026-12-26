---
title: 卫道士
category: 实体, 敌对生物, 灾厄村民
alias: Vindicator
brief: 会劈开木质方块的近战灾厄村民
almanac: 木墙木门他都劈得开，石头劈不开。倒下以后他有时会再疯一阵，血自己会流光，躲过去就行。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=攻击:mob:vindicator;劈砍:mob:vindicator:iron_axe+swing@0.1;倒地:mob:vindicator:fallen
|spawn=[[mcw:林地府邸|林地府邸]]<br>[[mcw:袭击|袭击]]<br>[[行军]]
|equipment={{ItemLink|铁斧}}（可能附有[[mcw:魔咒|魔咒]]）
|second=陷入[[#狂怒|狂怒]]，或由附近的[[唤魔者]]唤醒}}

**卫道士（Vindicator）**是一种使用[[铁斧]]进行近战攻击的[[mcw:灾厄村民|灾厄村民]]。卫道士会劈开自己与玩家之间的木质方块，受到[[mcw:伤害|致命伤害]]后可能重新站起并陷入狂怒。

## 生成

### 自然生成
{{main|mcw:林地府邸|mcw:袭击}}

卫道士随林地府邸一同生成于部分房间内，此后不会再次生成。卫道士还会参与袭击。

### 行军
{{main|行军}}

{{thumb|stage:encounter_march|平原上的行军队伍，手持铁斧的为卫道士|width=300}}

卫道士会在[[遭遇]]“行军”中与[[掠夺者]]一同来袭，数量约为掠夺者的一半。行军发生在白天的[[平原]]、[[热带草原]]、[[沙漠]]和[[针叶林]]，由{{config:captains/ravager_rider/0/count}}只骑着[[劫掠兽]]的掠夺者带领。

### 装备

卫道士生成时持有一把铁斧，铁斧有概率附有随机魔咒，概率随[[mcw:区域难度|区域难度]]提高，最高为25%。卫道士平时不会显示手中的铁斧，发现目标后才会将其举起。

## 掉落物

{{DropTable|loot_tables/entities/vindication_illager.json}}

在袭击中生成的卫道士还可能掉落额外的绿宝石、[[附魔书]]、[[mcw:铁|铁]]制工具或铁制盔甲。

卫道士死亡时有概率掉落手中的铁斧。卫道士在夜间被玩家杀死时还可能掉落1个[[月亮碎片]]。

### 经验值

卫道士被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]，每件装备额外提供{{xp|1|3}}经验。

## 行为

### 劈开木质方块

{{thumb|stage:vindicator_chop|正在劈开木墙的卫道士|width=300}}

当卫道士与最近的玩家相距不超过{{config:illager/vindicator/range}}格，且视线被方块阻隔时，卫道士会寻找通往玩家的路线，并用斧劈开路线上的木质方块。可以劈开的方块需要同时满足以下条件：

- 适合用[[mcw:斧|斧]]破坏，例如[[木板]]、[[原木]]和[[木门]]。
- [[mcw:硬度|硬度]]不超过{{config:illager/vindicator/max_hardness}}。
- 没有[[mcw:物品栏|物品栏]]。[[箱子]]和[[木桶]]等方块不会被劈开。

石头、泥土和金属等其他方块不会被劈开，卫道士会绕过它们，或在木质方块处开出通道。

劈开一个方块所需的时间（秒）为硬度 × {{config:dig/seconds_per_hardness}} ÷ {{config:illager/vindicator/dig_speed}}，以下是部分方块的时间：

{{wikitable|center}}
| 方块 | 硬度 | 时间 |
|---|---|---|
| {{BlockLink|书架}} | 1.5 | 约1.25秒 |
| {{BlockLink|橡木木板}}<br>{{BlockLink|橡木原木|id=oak_log}} | 2 | 约1.67秒 |
| {{BlockLink|工作台}} | 2.5 | 约2.08秒 |
| {{BlockLink|橡木门|id=wooden_door}} | 3 | 约2.5秒 |

至多{{config:dig/workers}}只卫道士可以同时劈砍一个方块，进度累加；5秒内没有卫道士劈砍时，进度清零。被劈开的方块会正常掉落。每秒可以劈开的方块数量受到限制，参见[[挖掘]]。

出现以下任意一种情况时，卫道士停止劈砍：

- 卫道士能够看见玩家。
- 玩家与卫道士的距离超过{{config:illager/vindicator/range}}格。
- 游戏规则{{gamerule|mobGriefing}}变为`false`。

### 狂怒
{{main|死而复生}}

{{thumb|stage:vindicator_berserk|玩家用盾牌抵挡陷入狂怒的卫道士|width=300}}

卫道士受到致命伤害时，有概率不死亡，而是倒在地上：

{{Moon table|触发概率=pct config:illager/vindicator/berserk_chance}}

倒地的卫道士在{{convert|config:second_life/still_ticks}}内静止不动，随后用{{convert|config:second_life/rise_ticks}}起身，在此期间不会受到伤害，也不会造成伤害。起身后，卫道士陷入**狂怒**，持续{{config:illager/vindicator/berserk_seconds}}秒：

- 生命值变为最大值的{{pct config:illager/vindicator/berserk_health}}，并在{{config:illager/vindicator/berserk_seconds}}秒内均匀流失，耗尽时卫道士死亡。
- 获得[[力量]]I和[[速度]]II效果。
- 身上不断落下铁锈色的尘土。

卫道士在狂怒期间仍会受到伤害，可以提前被杀死。因生命值耗尽而死亡时，掉落的物品和经验与被直接杀死时相同。每只卫道士只进行一次判定。

以下情况下，卫道士直接死亡，既不会陷入狂怒，也不会倒地等待唤醒：

- 掉入[[mcw:虚空|虚空]]或被[[mcw:命令|命令]]杀死。
- 被主手持有[[割耳刀]]的玩家以[[mcw:近战攻击|近战攻击]]杀死。

### 被唤魔者唤醒
{{main|唤魔者}}

没有触发狂怒的卫道士受到致命伤害时，若{{config:illager/evoker/range}}格内有存活的[[唤魔者]]，且卫道士没有[[mcw:骑乘|骑乘]]其他生物，则会倒地等待唤醒。被唤醒的卫道士重新站起，生命值为最大值的{{pct config:illager/evoker/raised_health}}，再次受到致命伤害时直接死亡。陷入过狂怒的卫道士不能被唤醒。

### 攻击

卫道士会追赶目标，并以近战攻击造成伤害，在普通难度下的基础伤害为{{hp|@:components/minecraft:attack/damage}}。卫道士的攻击目标、反击规则以及对[[嘎枝]]的躲避与[[掠夺者]]相同，参见[[灾厄村民]]。

在袭击中生成的卫道士还会破坏挡住去路的木门，仅限普通和困难难度。以这种方式破坏一扇门需要{{@:component_groups/minecraft:raid_configuration/minecraft:annotation.break_door/break_time}}秒。

### 命名

使用[[命名牌]]将卫道士命名为“Johnny”后，它会主动攻击{{@:component_groups/minecraft:vindicator_johnny/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内除灾厄村民以外的所有生物，且不需要看见目标。改为其他名称后，卫道士恢复原有的攻击目标。

### 月亮活动
{{main|月亮活动}}

在[[血月]]的夜晚，[[mcw:主世界|主世界]]中的卫道士获得持续至夜晚结束的[[抗性提升]]I效果，在[[日蚀]]的夜晚则获得[[速度]]I效果。

## 音效

{{Sound table|空闲时随机播放=mob.vindicator.idle 1.0 0.8–1.2|在袭击中获胜=mob.vindicator.celebrate 1.0 0.8–1.2|受伤=mob.vindicator.hurt 1.0 0.8–1.2|死亡=mob.vindicator.death 1.0 0.8–1.2|倒地=mob.vindicator.death 1.0 1.0|起身并陷入狂怒=mob.vindicator.celebrate 1.0 0.6|被唤魔者唤醒=mob.vindicator.idle 1.5 0.6|方块/劈砍木质方块=hit.wood 1.0 1.0}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.3.0=卫道士与僵尸族现在会互相主动攻击。;;将索敌范围由16格增加至32格。;;袭击中的卫道士现在会攻击幼年村民。
|0.4.0=卫道士现在会劈开自己与玩家之间的木质方块。;;卫道士受到致命伤害后，现在可能重新站起并陷入狂怒。;;倒地的卫道士现在可以被唤魔者唤醒。;;卫道士现在会在行军中出现。}}

## 你知道吗

- 木门的上下两格会同时被破坏，因此劈开一扇木门比在木板墙上开出两格高的通道更快。
- 卫道士从地上起身时的叫声，是它在袭击中获胜时发出的叫声，音高较低。

## 画廊

{{gallery|stage:pillager_march=沙漠中的行军队伍|stage:dig_vindicator=劈开木墙的两只卫道士|stage:relations_illager=互相攻击的僵尸族与灾厄村民|height=170}}

## 参见

- {{EntityLink|掠夺者}}
- {{EntityLink|唤魔者}}
- [[挖掘]]
- [[死而复生]]

## 导航

{{Navbox|mobs}}
