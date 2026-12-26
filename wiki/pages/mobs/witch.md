---
title: 女巫
category: 实体, 敌对生物
alias: Witch, 药瓶#药瓶
also: brew
brief: 会投掷药水并治疗受伤怪物的敌对生物
almanac: 先听见冒泡的声音。谁受伤了，她就给谁扔药，先放倒她。倒下以后她有时会散成一群蝙蝠，只有掉灰的那只是真的。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|damage={{slink||投掷药水}}
|second=化为一群[[蝙蝠]]}}

**女巫（Witch）**是一种会投掷和饮用[[药水]]的[[敌对生物]]。它会向附近受伤的怪物投掷[[#药瓶|药瓶]]，使其恢复生命值；受到[[mcw:伤害|致命伤害]]时，它可能化为一群[[蝙蝠]]。

## 生成

### 自然生成

女巫在[[mcw:主世界|主世界]]大多数[[mcw:生物群系|生物群系]]的地表和地下生成，生成位置的[[mcw:亮度|亮度]]不超过7。[[mcw:难度#和平|和平难度]]下不会生成。

{{thumb|stage:witch_hut|沼泽小屋中的女巫|width=220}}

世界生成时，每座[[mcw:沼泽小屋|沼泽小屋]]中固定生成一个女巫，此后女巫还会在屋内周期性生成。

### 转化

[[mcw:闪电束|闪电束]]击中的位置附近有[[村民]]时，这些村民会转化为女巫。和平难度下不会发生转化。

### 袭击和月亮活动
{{main|mcw:袭击|月亮活动}}

女巫会参与[[mcw:袭击|袭击]]，[[血月]]的来袭者中也可能包括女巫。在血月的夜晚，主世界中的女巫获得持续至夜晚结束的[[生命恢复]]I效果，在[[日蚀]]的夜晚则获得[[速度]]II效果。

## 掉落物

{{DropTable}}

女巫在饮用药水时被玩家杀死，有概率掉落手中的药水。

女巫在夜间被玩家杀死时还可能掉落[[月亮碎片]]。

### 经验值

女巫被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]，手持的药水额外提供{{xp|1|3}}经验。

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

{{thumb|stage:witch_heal|女巫向受伤的僵尸投掷药瓶|width=300}}

除喷溅药水外，女巫还会向附近受伤的怪物投掷**药瓶**，使其恢复生命值。女巫选择{{config:witch/range}}格内能够看见，且生命值低于最大值{{pct config:witch/heal_below}}的怪物，存在多只时选择生命值比例最低的一只。女巫自身不会成为目标。两次投掷至少间隔{{config:witch/every_seconds}}秒。与所有玩家相距超过48格的女巫不会投掷药瓶。

投掷前，女巫停在原地，面向该怪物，发出冒泡声，身边出现绿色的[[mcw:粒子|粒子]]，持续{{convert|config:witch/warn_ticks}}。在此期间，其他女巫不会选择同一只怪物。女巫会根据目标的移动预判落点。若目标在药瓶投出之前死亡，或女巫在此期间倒地，则投掷取消。

{{thumb|stage:witch_splash|药瓶破碎后，附近的怪物恢复生命值|width=220|side=left}}

药瓶击中方块或生物后破碎，使{{config:witch/splash}}格内的所有怪物恢复{{hp|config:witch/heal}}生命值，不限于[[亡灵生物]]。药瓶对玩家和其他生物没有效果，玩家也无法获得药瓶。

### 第二条命
{{main|死而复生}}

{{thumb|stage:witch_bats|由女巫化成的蝙蝠，落下灰色粉末的一只为真身|width=300}}

女巫受到致命伤害时，有概率倒在地上，随后化为{{config:witch/bats}}只蝙蝠：

{{Moon table|触发概率=pct config:witch/bats_chance}}

倒地的女巫在{{convert|config:second_life/still_ticks}}内静止不动，不发出声音，也不会受到伤害。随后女巫消失，原处出现黑色的灰尘和蝙蝠。其中一只蝙蝠是女巫的真身，身上持续落下灰色的粉末。杀死其余蝙蝠没有效果。

在{{config:witch/bats_seconds}}秒内杀死真身时，女巫在真身所处的位置死亡，掉落的物品和经验与被直接杀死时相同。否则，女巫在真身下方的地面上重新出现，生命值为最大值的{{pct config:witch/bats_health}}。若真身下方是[[水]]，或没有足够的空间，则女巫在倒下的位置重新出现。无论哪种结果，剩余的蝙蝠都会消失。每个女巫只进行一次判定。

## 音效

{{Sound table|空闲时随机播放=mob.witch.ambient 1.0 0.8–1.2|受伤=mob.witch.hurt 1.0 0.8–1.2|死亡=mob.witch.death 1.0 0.8–1.2|饮用药水=mob.witch.drink 1.0 1.0|投掷喷溅药水或药瓶=mob.witch.throw 1.0 1.0|在袭击中获胜=mob.witch.celebrate 1.0 0.8–1.2|准备投掷药瓶=random.potion.brewed 1.5 0.7|药瓶破碎=random.glass 1.0 1.0|倒地=mob.witch.death 1.0 1.0|化为蝙蝠=mob.witch.celebrate 2.0 0.6|由蝙蝠变回女巫=mob.witch.ambient 2.0 0.6}}

## 数据值

### ID

| 名称 | 命名空间ID | 本地化键名 |
|---|---|---|
| {{EntityLink|女巫}} | `minecraft:witch` | `entity.witch.name` |
| {{EntityLink|药瓶|id=brew}} | `resurge:brew` | `entity.resurge:brew.name` |

## 历史

{{HistoryTable|0.3.0=女巫与亡灵生物不再互相攻击或反击。
|0.4.0=女巫现在会投掷药瓶，治疗附近受伤的怪物。;;女巫受到致命伤害时，现在可能化为一群蝙蝠。;;修复了女巫不会投掷和饮用药水的问题。}}

## 你知道吗

- 女巫化为蝙蝠时的笑声，是它在袭击中获胜时发出的笑声，音高较低。

## 画廊

{{gallery|mob:witch=女巫|mob:witch:toss@0.18=投掷药瓶的女巫|mob:brew=药瓶|mob:witch:fallen=倒地的女巫|height=160}}

## 参见

- {{EntityLink|唤魔者}}
- {{MoonLink|血月}}
- [[死而复生]]

## 导航

{{Navbox|mobs}}
