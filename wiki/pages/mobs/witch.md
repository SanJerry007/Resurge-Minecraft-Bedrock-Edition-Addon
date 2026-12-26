---
title: 女巫
category: 实体, 敌对生物
alias: Witch, 药瓶#药瓶
also: brew
brief: 会投掷药水并治疗亡灵生物的敌对生物
almanac: 先听见冒泡的声音。她躲在后面，给受伤的怪物扔药，先放倒她。倒下时她会散成一群蝙蝠，只有掉灰的那只是真的。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|damage={{slink||投掷药水}}
|second={{slink||化为蝙蝠}}}}

**女巫（Witch）**是一种会投掷[[mcw:喷溅药水|喷溅药水]]、饮用[[药水]]的[[敌对生物]]。女巫会用[[#药瓶|药瓶]]治疗或强化附近的[[亡灵生物]]，死亡时可能化为一群[[蝙蝠]]。

## 生成

### 自然生成

女巫在[[mcw:主世界|主世界]]大多数[[mcw:生物群系|生物群系]]的地表和地下生成，生成位置的[[mcw:亮度|亮度]]不超过7。[[mcw:难度#和平|和平难度]]下不会生成。

世界生成时，每座[[mcw:沼泽小屋|沼泽小屋]]中固定生成一个女巫，此后女巫还会在屋内周期性生成。

### 转化

[[mcw:闪电束|闪电束]]击中的位置附近有[[村民]]时，这些村民会转化为女巫。和平难度下不会发生转化。

### 袭击与月亮活动
{{main|遭遇|月亮活动}}

女巫会参与[[mcw:袭击|袭击]]，也会在以下事件中出现：

- 玩家于夜间位于[[mcw:沼泽|沼泽]]或[[红树林沼泽]]时，可能发生由女巫和[[史莱姆]]组成的遭遇“炼药”，由[[史莱姆王]]带领。
- [[血月]]和[[魂月]]的来袭生物中可能包含女巫。血月期间，女巫获得[[生命恢复]]I。

{{thumb|stage:witch_brew|遭遇“炼药”中的女巫和史莱姆}}

## 掉落物

{{DropTable}}

女巫在饮用药水时被玩家杀死，有概率掉落手中的药水。

夜间被玩家杀死的女巫有概率掉落1个[[月亮碎片]]。处于第二条命的女巫死亡时，可能掉落[[残魂]]，{{slink||化为蝙蝠}}。

### 经验值

女巫被玩家杀死时掉落{{xp|5}}经验，手持的药水额外提供{{xp|1|3}}经验。

## 行为

### 攻击

女巫会主动攻击{{@:components/minecraft:behavior.nearest_prioritized_attackable_target/entity_types/0/max_dist}}格内的玩家、[[雪傀儡]]和[[铁傀儡]]，并会反击除亡灵生物以外的攻击者。亡灵生物受到女巫的攻击时同样不会反击。女巫不会攻击村民和[[流浪商人]]。

女巫不属于[[mcw:灾厄村民|灾厄村民]]。女巫受到的[[mcw:伤害#魔法伤害|魔法伤害]]减少85%。

### 投掷药水

女巫每{{@:components/minecraft:behavior.ranged_attack/attack_interval_min}}秒投掷一瓶喷溅药水，射程为{{@:components/minecraft:behavior.ranged_attack/attack_radius}}格。同时满足多个条件时，使用表中靠前的一种：

| 状态效果 | 持续时间 | 条件 |
|---|---|---|
| [[瞬间治疗]]I | 瞬间 | 女巫正在参与袭击，对象是生命值不超过{{hp|4}}的其他袭击者 |
| {{EffectLink|生命恢复}}I | 45秒 | 女巫正在参与袭击，对象是其他袭击者 |
| {{EffectLink|缓慢}}I | 1分30秒 | 目标在8格以外，且没有缓慢效果 |
| {{EffectLink|中毒}}I | 45秒 | 目标的生命值不低于{{hp|8}}，且没有中毒效果 |
| {{EffectLink|虚弱}}I | 1分30秒 | 目标在3格以内，且没有虚弱效果，概率为{{pct @:components/minecraft:shooter/projectiles/4/chance}} |
| [[瞬间伤害]]I | 瞬间 | 不满足以上任何条件 |

### 饮用药水

女巫会根据自身的状况饮用药水，饮用期间移动速度降低，且不会攻击：

| 状态效果 | 持续时间 | 条件 | 概率 |
|---|---|---|---|
| {{EffectLink|水下呼吸}}I | 3分 | 位于水下，且没有水下呼吸效果 | {{pct @:components/minecraft:behavior.drink_potion/potions/0/chance}} |
| {{EffectLink|抗火}}I | 3分 | 着火、受到火焰伤害或站在高温方块上，且没有抗火效果 | {{pct @:components/minecraft:behavior.drink_potion/potions/1/chance}} |
| [[瞬间治疗]]I | 瞬间 | 生命值未满 | {{pct @:components/minecraft:behavior.drink_potion/potions/2/chance}} |
| {{EffectLink|速度}}I | 3分 | 目标在11格以外，且没有速度效果 | {{pct @:components/minecraft:behavior.drink_potion/potions/3/chance}} |

### 药瓶

{{thumb|stage:witch_heal|女巫向受伤的僵尸和骷髅投掷治疗药瓶}}

除喷溅药水外，女巫还会向亡灵生物投掷药瓶。[[mcw:生存模式|生存模式]]或[[mcw:冒险模式|冒险模式]]的玩家在女巫周围48格内时，女巫每{{config:witch/every_seconds}}秒最多投掷一个药瓶，对象是{{config:witch/range}}格内能够看见的亡灵生物。药瓶不会对玩家和其他生物产生影响，也无法由玩家获得。

药瓶击中生物或方块后破碎，影响半径{{config:witch/splash}}格内的所有亡灵生物，并散开粉色或红色光点。药瓶分为两种：

| 种类 | 条件 | 效果 |
|---|---|---|
| <span class="nowrap">治疗</span> | 有亡灵生物的生命值低于最大生命值的{{pct config:witch/heal_below}} | 恢复{{hp|config:witch/heal}}生命值，光点为粉色 |
| <span class="nowrap">强化</span> | [[月亮|月亮等级]]不低于{{config:witch/fury_level}}，没有需要治疗的亡灵生物，且能看见至少3只亡灵生物，其中至少一只没有[[力量]]效果 | {{config:witch/fury_seconds}}秒的{{EffectLink|力量}}I和{{EffectLink|速度}}II，光点为红色 |

存在多只需要治疗的亡灵生物时，女巫选择生命值比例最低的一只。药瓶以投出时的位置为目标，因此可能落在移动中的亡灵生物身后。

{{thumb|stage:witch_fury|强化药瓶在一群亡灵生物中破碎|side=left}}

### 移动

玩家距离女巫不足{{config:witch/keep_distance}}格时，女巫会向远离玩家的方向后退，两次后退至少间隔3秒。

女巫与最近的玩家相距18至40格时，会向玩家靠近，直到距离缩短至{{config:witch/range}}格。因此女巫通常位于亡灵生物的后方。

### 化为蝙蝠
{{main|死而复生}}

{{thumb|stage:witch_bats|化为蝙蝠的女巫，带有粉色光点的一只为真身}}

女巫受到致命伤害时，有概率消失并化为{{config:witch/bats}}只蝙蝠：

{{Moon table|化为蝙蝠的概率=pct config:witch/bats_chance}}

其中一只蝙蝠为女巫的真身，身上持续出现粉色光点。之后的结果取决于这只蝙蝠：

- 真身在{{config:witch/bats_seconds}}秒内死亡时，女巫随之死亡，其余蝙蝠消失。真身的位置会掉落女巫的掉落物，并可能掉落残魂。
- 真身存活{{config:witch/bats_seconds}}秒后，会在所处位置的地面变回女巫，其余蝙蝠消失。变回的女巫拥有一半的最大生命值，并且不会再次化为蝙蝠。

杀死其余蝙蝠没有效果。如果真身因其他原因消失，或下方没有可以站立的地面，女巫不会重新出现，也不会掉落物品。

被[[断生之刃]]杀死的女巫不会化为蝙蝠。

## 音效

{{Sound table|空闲时随机播放=mob.witch.ambient 1 0.8–1.2|受伤=mob.witch.hurt 1 0.8–1.2|死亡=mob.witch.death 1 0.8–1.2|饮用药水=mob.witch.drink 1 1|投掷喷溅药水或药瓶=mob.witch.throw 1 1|在袭击中获胜=mob.witch.celebrate 1 0.8–1.2|药瓶破碎=random.glass 1 1|化为蝙蝠=mob.witch.celebrate 2 1.2|由蝙蝠变回女巫=mob.witch.ambient 2 1|作为真身的蝙蝠死亡=mob.witch.death 2 1|遭遇炼药即将发生=mob.witch.ambient 3 0.7}}

## 数据值

### ID

| 名称 | 命名空间ID | 本地化键名 |
|---|---|---|
| {{EntityLink|女巫}} | `minecraft:witch` | `entity.witch.name` |
| {{EntityLink|药瓶|id=brew}} | `resurge:brew` | `entity.resurge:brew.name` |

## 历史

{{HistoryTable|0.3.0=女巫与亡灵生物不再互相攻击或反击。
|0.4.0=女巫现在会投掷药瓶，治疗或强化附近的亡灵生物。;;女巫死亡时可能化为一群蝙蝠。;;女巫现在会与玩家保持距离。}}

## 你知道吗

- 由蝙蝠变回的女巫出现在真身所处水平位置的最高处地面。在洞穴或建筑物中化为蝙蝠的女巫，可能会出现在地表或屋顶上。

## 画廊

{{gallery|mob:witch=女巫|mob:brew=药瓶|stage:witch_heal=治疗亡灵生物|stage:witch_fury=强化亡灵生物|stage:witch_bats=化为蝙蝠}}

## 参见

- {{EntityLink|史莱姆}}
- {{EntityLink|唤魔者}}
- [[亡灵生物]]
- [[遭遇]]

## 导航

{{Navbox|mobs}}
