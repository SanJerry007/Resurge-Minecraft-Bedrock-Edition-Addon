---
title: 卫道士
category: 实体, 敌对生物, 灾厄村民
alias: Vindicator
brief: 使用斧攻击并劈开木质方块的灾厄村民
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|spawn=[[mcw:林地府邸|林地府邸]]<br>[[mcw:袭击|袭击]]<br>[[遭遇]]“行军”
|equipment={{ItemLink|铁斧}}（可能带有[[mcw:魔咒|魔咒]]）
|second=狂怒，{{slink||狂怒}}}}

**卫道士（Vindicator）**是一种使用[[铁斧]]进行近战攻击的[[mcw:灾厄村民|灾厄村民]]。卫道士会劈开阻挡它的木质方块，受到致命伤害时可能陷入狂怒。

## 生成

### 自然生成

卫道士在[[mcw:林地府邸|林地府邸]]生成时于部分房间内生成，此后不会再次生成。卫道士还会参与[[mcw:袭击|袭击]]。

### 遭遇
{{main|遭遇}}

玩家于白天位于[[mcw:平原|平原]]、[[mcw:热带草原|热带草原]]、[[沙漠]]或[[mcw:针叶林|针叶林]]时，可能发生由[[掠夺者]]和卫道士组成的遭遇“行军”，由[[唤魔者]]和[[劫掠兽]]带领。

[[血月]]期间，卫道士获得[[抗性提升]]I。

### 装备

卫道士生成时手持一把铁斧，这把斧有25%的概率带有随机魔咒。卫道士平时不会显示手中的斧，发现目标后才会将其举起。

## 掉落物

{{DropTable|loot_tables/entities/vindication_illager.json}}

在袭击中生成的卫道士还可能掉落额外的绿宝石、[[附魔书]]、[[mcw:铁|铁]]制工具或铁制盔甲。卫道士死亡时有概率掉落手中的铁斧。

夜间被玩家杀死的卫道士有概率掉落1个[[月亮碎片]]。处于第二条命的卫道士死亡时，可能掉落[[残魂]]，{{slink||狂怒}}。

### 经验值

卫道士被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]，每件装备额外提供{{xp|1|3}}经验。

## 行为

### 攻击

卫道士会追赶并攻击目标。普通难度下，卫道士的基础[[mcw:近战攻击|近战攻击]]伤害为{{hp|@:components/minecraft:attack/damage}}。

卫道士会主动攻击32格内的以下目标：

| 目标 | 条件 |
|---|---|
| 玩家、[[村民]]和[[流浪商人]] | 无需看见目标 |
| [[铁傀儡]]、[[雪傀儡]]、[[守夜人]]和[[生物关系|僵尸族]] | 需要看见目标 |

受到攻击时，卫道士会反击除灾厄村民以外的攻击者。卫道士与其他生物的敌对关系见[[生物关系]]。

### 劈开木质方块

{{thumb|stage:vindicator_chop|卫道士劈开木墙}}

玩家位于{{config:illager/vindicator/range}}格内，但卫道士无法看见玩家时，卫道士会寻找通往玩家的路线，并劈开路线上的木质方块。卫道士可以劈开的方块需要满足以下条件：

- 适合使用[[mcw:斧|斧]]破坏，例如[[木板]]、[[原木]]和[[木门]]。
- [[mcw:硬度|硬度]]不超过{{config:illager/vindicator/max_hardness}}。
- 不是[[箱子]]、[[木桶]]等[[mcw:容器|容器]]。

单只卫道士劈开方块所需的时间取决于方块的硬度：

| 方块 | 硬度 | 时间（秒） |
|---|---|---|
| {{BlockLink|书架}} | 1.5 | 1.25 |
| {{BlockLink|橡木木板}} | 2 | 1.67 |
| {{BlockLink|橡木原木|id=oak_log}} | 2 | 1.67 |
| {{BlockLink|工作台}} | 2.5 | 2.08 |
| {{BlockLink|橡木门|id=wooden_door}} | 3 | 2.5 |

多只生物可以同时破坏同一个方块，进度由它们共享。被劈开的方块会作为[[mcw:物品（实体）|物品]]掉落。

石质、金属和泥土类方块不会被卫道士破坏。看见玩家，或玩家离开范围后，卫道士会停止劈砍。当游戏规则{{gamerule|mobGriefing}}为`false`时，卫道士不会破坏方块。

### 破门

在袭击中生成的卫道士会在追赶目标时破坏木门，这一行为仅发生在普通和困难难度。破坏一扇门需要{{@:component_groups/minecraft:raid_configuration/minecraft:annotation.break_door/break_time}}秒，与劈开木质方块的行为相互独立。

### 狂怒
{{main|死而复生}}

{{thumb|stage:vindicator_berserk|陷入狂怒的卫道士，周围出现红色光点}}

卫道士受到[[mcw:伤害|致命伤害]]时，有概率陷入狂怒：

{{Moon table|陷入狂怒的概率=pct config:illager/vindicator/berserk_chance}}

狂怒持续{{config:illager/vindicator/berserk_seconds}}秒，在此期间卫道士发生以下变化：

- [[mcw:生命值|生命值]]变为最大生命值的{{pct config:illager/vindicator/berserk_health}}。
- 获得[[力量]]I和[[速度]]II。
- 攻击32格内除灾厄村民以外的所有生物，无需看见目标。
- 不再劈开木质方块。

狂怒的卫道士周围持续出现红色光点。时间结束后，卫道士死亡。卫道士在狂怒期间仍可被杀死。

被[[断生之刃]]杀死的卫道士不会陷入狂怒。

### 命名

使用[[命名牌]]将卫道士命名为“Johnny”后，它会攻击32格内除灾厄村民以外的所有生物。将其改为其他名称后，这一行为停止。

### 其他行为

卫道士会远离8格内的[[嘎枝]]。卫道士死亡后，附近的唤魔者可能将其唤回。

## 音效

{{Sound table|空闲时随机播放=mob.vindicator.idle 1 0.8–1.2|在袭击中获胜=mob.vindicator.celebrate 1 0.8–1.2|受伤=mob.vindicator.hurt 1 0.8–1.2|死亡=mob.vindicator.death 1 0.8–1.2|陷入狂怒=mob.vindicator.celebrate 2 0.6|方块/正在劈开木质方块=hit.wood}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.3.0=卫道士与僵尸族现在会互相主动攻击。;;卫道士的索敌范围现在为32格。;;卫道士现在会攻击幼年村民。
|0.4.0=卫道士现在会劈开阻挡它的木质方块。;;卫道士死亡时可能陷入狂怒。;;卫道士现在会在遭遇中出现。}}

## 你知道吗

- 狂怒结束后死亡的卫道士同样可以被唤魔者唤回，被唤回的卫道士会重新判定是否陷入狂怒。
- 陷入狂怒与命名为“Johnny”使用相同的攻击目标。

## 画廊

{{gallery|mob:vindicator:iron_axe=卫道士|stage:vindicator_chop=劈开木墙|stage:vindicator_berserk=狂怒|stage:pillager_march=行军}}

## 参见

- {{EntityLink|掠夺者}}
- {{EntityLink|唤魔者}}
- [[挖掘]]
- [[遭遇]]

## 导航

{{Navbox|mobs}}
