---
title: 恼鬼
category: 实体, 敌对生物
alias: Vex
brief: 由唤魔者召唤并为其抵挡弹射物的敌对生物
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|spawn=由[[唤魔者]]召唤
|equipment={{ItemLink|铁剑}}}}

**恼鬼（Vex）**是一种由[[唤魔者]]召唤、能够穿过方块的飞行[[敌对生物]]。恼鬼会为附近的唤魔者抵挡[[mcw:弹射物|弹射物]]，并在唤魔者死亡后消失。

## 生成

{{thumb|stage:vex_summon|唤魔者和它召唤的恼鬼}}

恼鬼由唤魔者召唤，每次3只，出现在唤魔者周围。唤魔者16格内的恼鬼达到8只时，不会继续召唤。恼鬼不会自然生成。

[[血月]]期间，恼鬼获得[[速度]]I。

### 装备

恼鬼生成时手持一把[[铁剑]]。

## 掉落物

恼鬼死亡时不会掉落物品。夜间被玩家杀死的恼鬼有概率掉落1个[[月亮碎片]]。

### 经验值

恼鬼被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]，手持的铁剑额外提供{{xp|1|3}}经验。因唤魔者死亡而消失的恼鬼不会掉落经验。

## 行为

### 移动

恼鬼可以飞行，并能穿过任何方块，在方块内部不会受到[[mcw:窒息|窒息]]伤害。恼鬼不受[[mcw:重力|重力]]影响，并且免疫[[mcw:火|火焰]]和[[熔岩]]造成的伤害。

### 攻击

恼鬼会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内能够看见的玩家、[[铁傀儡]]、[[流浪商人]]和成年[[村民]]，并反击攻击它的生物。恼鬼以冲锋的方式接近目标，每次[[mcw:近战攻击|近战攻击]]在普通难度下造成{{hp|@:components/minecraft:attack/damage}}伤害，手持铁剑时伤害更高。

### 抵挡弹射物

{{thumb|stage:vex_guard|恼鬼移动至唤魔者上方抵挡弹射物}}

唤魔者即将受到弹射物的伤害时，若{{config:illager/evoker/guard_range}}格内有恼鬼，则依次发生以下事件：

1. 唤魔者受到的伤害被抵消。
2. 其中一只恼鬼被[[mcw:传送|传送]]至唤魔者上方1格处。
3. 该恼鬼受到原本由唤魔者承受的伤害。

每次抵挡由一只恼鬼完成，没有冷却时间，也没有次数限制。只要附近仍有存活的恼鬼，[[箭]]和[[三叉戟]]等弹射物就不会伤害唤魔者。恼鬼无需看见弹射物或唤魔者，隔着方块也会进行抵挡。

恼鬼只会抵挡弹射物，不会抵挡其他类型的伤害：

| 伤害来源 | 是否抵挡 |
|---|---|
| 箭、三叉戟等弹射物的直接伤害 | 是 |
| 近战攻击 | 否 |
| [[mcw:爆炸|爆炸]] | 否 |
| 火焰、[[mcw:伤害#魔法伤害|魔法]]和环境伤害 | 否 |

恼鬼不会为[[掠夺者]]、[[卫道士]]和其他生物抵挡弹射物。

### 消失

唤魔者死亡时，32格内的恼鬼全部消失，并留下浅蓝色光点。若死亡的唤魔者32格内还有其他存活的唤魔者，则这些恼鬼不会消失。

唤魔者受到致命伤害后使用[[不死图腾]]时并未死亡，恼鬼也不会消失。

### 生命流失

由唤魔者召唤的恼鬼在{{@:component_groups/minecraft:start_damage_timer/minecraft:timer/time/0}}至{{@:component_groups/minecraft:start_damage_timer/minecraft:timer/time/1}}秒后开始流失[[mcw:生命值|生命值]]，每秒损失{{hp|@:component_groups/minecraft:periodic_damage/minecraft:damage_over_time/damage_per_hurt}}，直到死亡。使用[[mcw:刷怪蛋|刷怪蛋]]或命令生成的恼鬼不受影响。

恼鬼没有第二条命，不会在受到致命伤害后继续行动。

## 音效

{{Sound table|空闲时随机播放=mob.vex.ambient 1 0.8–1.2|冲锋=mob.vex.charge 1 0.8–1.2|受伤=mob.vex.hurt 1 0.8–1.2|死亡=mob.vex.death 1 0.8–1.2}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=恼鬼现在会为唤魔者抵挡弹射物。;;恼鬼现在会在唤魔者死亡后消失。}}

## 你知道吗

- 恼鬼不需要由被保护的唤魔者召唤，附近的任意一只恼鬼都可以抵挡弹射物。
- 恼鬼不属于[[mcw:灾厄村民|灾厄村民]]。

## 画廊

{{gallery|mob:vex:iron_sword=恼鬼|stage:vex_summon=唤魔者召唤的恼鬼|stage:vex_attack=穿过墙壁攻击玩家|stage:vex_guard=保护唤魔者}}

## 参见

- {{EntityLink|唤魔者}}
- {{EntityLink|幻翼}}
- [[生物关系]]

## 导航

{{Navbox|mobs}}
