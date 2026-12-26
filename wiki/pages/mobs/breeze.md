---
title: 旋风人
category: 实体, 敌对生物
alias: Breeze
brief: 会发射风弹并可能化为旋风的敌对生物
almanac: 箭会被它弹开，走近了打。倒下时它有时会变成一阵旋风，把周围的人吸过去，卷到半空。退开几步等风停，或者再打中它一下。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=平时:mob:breeze;旋风:mob:breeze:whirlwind@2
|damage=**[[风弹]]：**<br>{{AutoDmg|1}}
|spawn=[[mcw:试炼密室|试炼密室]]
|second=[[#化为旋风|化为旋风]]}}

**旋风人（Breeze）**是一种在[[mcw:试炼密室|试炼密室]]中生成、会发射[[风弹]]的[[敌对生物]]。受到[[mcw:伤害|致命伤害]]的旋风人可能化为一阵[[#化为旋风|旋风]]，将周围的生物卷向空中。

## 生成

{{thumb|stage:breeze_chamber|试炼密室中的旋风人和试炼刷怪笼|width=300}}

旋风人由试炼密室中的[[试炼刷怪笼]]生成，这些试炼刷怪笼周围有[[mcw:雕纹凝灰岩|雕纹凝灰岩]]。旋风人不会自然消失。

## 掉落物

{{DropTable}}

旋风人在夜间被玩家杀死时还可能掉落1个[[月亮碎片]]。

### 经验值

旋风人被玩家杀死时掉落{{xp|10}}[[mcw:经验|经验]]。

## 行为

### 攻击

旋风人会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/within_radius}}格内能够看见的玩家和[[铁傀儡]]，并向{{@:components/minecraft:behavior.fire_at_target/attack_range/max}}格内的目标发射风弹。风弹造成少量伤害，并将附近的生物击退。旋风人在目标周围{{@:components/minecraft:behavior.jump_around_target/landing_distance_from_target/min}}至{{@:components/minecraft:behavior.jump_around_target/landing_distance_from_target/max}}格处不断[[mcw:跳跃|跳跃]]，与目标保持距离。

旋风人不会反击僵尸类生物、骷髅类生物、[[蜘蛛]]、[[洞穴蜘蛛]]和[[史莱姆]]。

### 反弹弹射物

{{thumb|stage:breeze_deflect|旋风人将玩家射出的箭弹回|width=300}}

除风弹以外的[[mcw:弹射物|弹射物]]不会对旋风人造成伤害，其中的大多数会被反弹。旋风人也不会受到[[mcw:伤害#摔落伤害|摔落伤害]]。

### 化为旋风
{{main|死而复生}}

{{thumb|stage:breeze_storm|旋风将周围的生物吸向中心，并将玩家卷到空中|width=300}}

旋风人受到致命伤害时，有概率不立即死亡，而是化为一阵旋风：

{{Moon table|触发概率=pct config:breeze/storm_chance}}

旋风人不会倒地，其[[mcw:生命值|生命值]]变为{{hp|1}}，立即开始旋转。旋风人落到地面以后停留在原处，不再发射风弹：

| 阶段 | 持续时间 | 效果 |
|---|---|---|
| 旋转 | {{convert|config:breeze/storm/warn_ticks}} | 灰白色的尘土环绕旋风人上升，旋风逐渐变大，不影响周围的生物 |
| 吸引 | {{convert|config:breeze/storm/ticks}} | {{config:breeze/storm/range}}格内能被旋风人看见的玩家和其他生物被拉向旋风的中心 |
| 消散 | 瞬间 | 旋风消失，旋风人死亡并正常掉落物品，但不会掉落月亮碎片 |

在吸引阶段，与旋风中心的水平距离不足{{config:breeze/storm/radius}}格的生物获得[[飘浮]]VI效果，被卷向空中，直至高出旋风人{{config:breeze/storm/height}}格。被卷起的生物落地时可能受到摔落伤害。

旋风的吸引力弱于玩家行走的推力，因此玩家可以走出旋风的范围。旋风人在旋风消散前再次受到伤害时立即死亡，旋风随之停止。

每只旋风人只进行一次判定。以下情况下，旋风人不会化为旋风：

- 掉入[[mcw:虚空|虚空]]或被[[mcw:命令|命令]]杀死。
- 被主手持有[[割耳刀]]的玩家以[[mcw:近战攻击|近战攻击]]杀死。

### 月亮活动
{{main|月亮活动}}

在[[血月]]和[[日蚀]]的夜晚，[[mcw:主世界|主世界]]中的旋风人获得持续至夜晚结束的[[速度]]I效果。

## 音效

{{Sound table|在地面上空闲时随机播放=mob.breeze.idle_ground 0.8–1.0 0.7–1.1|在空中时随机播放=mob.breeze.idle_air 0.8–1.0 0.7–1.1|准备跳跃=mob.breeze.charge 1.0 1.0|跳跃=mob.breeze.jump 1.0 1.0|从高处落地=mob.breeze.land 1.0 1.0|发射风弹=mob.breeze.shoot 1.5 1.0–1.2|反弹弹射物=mob.breeze.deflect 1.0 1.0|受伤=mob.breeze.hurt 1.0 1.0|死亡=mob.breeze.death 1.0 1.0|化为旋风=mob.breeze.inhale 3.0 0.5|旋风旋转=mob.breeze.whirl 3.0 0.6|旋风消散=wind_charge.burst 2.0 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=旋风人受到致命伤害时，现在可能化为旋风。}}

## 你知道吗

- 化为旋风的旋风人仍然会反弹弹射物，因此[[箭]]不能使旋风提前停止。

## 参见

- {{ItemLink|旋风棒}}
- {{EntityLink|铁傀儡}}
- [[死而复生]]

## 导航

{{Navbox|mobs}}
