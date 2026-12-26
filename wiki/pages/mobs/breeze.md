---
title: 旋风人
category: 实体, 敌对生物
alias: Breeze
brief: 会发射风弹并掀起狂风的敌对生物
almanac: 箭会被它弹开，走近了打。倒下时它变成一阵旋风，退开几步，等风停。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|damage=<b>[[风弹]]：</b><br>{{AutoDmg|1}}
|spawn=[[mcw:试炼密室|试炼密室]]，{{slink||生成}}
|second=化为旋风，{{slink||化为旋风}}}}

**旋风人（Breeze）**是一种在[[mcw:试炼密室|试炼密室]]中生成、会发射[[风弹]]的[[敌对生物]]。旋风人会掀起狂风，击退周围的玩家并使[[火把]]脱落。

## 生成

### 试炼密室

旋风人由试炼密室中的[[试炼刷怪笼]]生成，这些试炼刷怪笼周围有[[mcw:雕纹凝灰岩|雕纹凝灰岩]]。旋风人不会自然消失。

### 头领
{{main|头领}}

旋风人可以作为[[头领]]出现，每次2只，多名玩家聚集在一起时数量可能增加：

{{thumb|stage:breeze_wings|遭遇“空袭”中的旋风人、苦力怕和幻翼}}

- 玩家于夜间位于Y={{config:encounters/height}}及以上的高处时，可能发生由[[幻翼]]和[[苦力怕]]组成的[[遭遇]]“空袭”，由旋风人带领。
- [[血月]]的最后一次来袭由随机的一组头领带领，旋风人是其中之一。

血月期间，旋风人获得[[速度]]I。

## 掉落物

{{DropTable}}

作为头领的旋风人受到致命伤害时，掉落{{config:raid/captain_debris}}个[[月亮碎片]]，无论它是否进入第二条命。夜间被玩家杀死的旋风人还有概率掉落1个月亮碎片。处于第二条命的旋风人死亡时，可能掉落[[残魂]]，{{slink||化为旋风}}。

### 经验值

旋风人被玩家杀死时掉落{{xp|10}}[[mcw:经验|经验]]。

## 行为

### 攻击

旋风人会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/within_radius}}格内能够看见的玩家和[[铁傀儡]]，并向{{@:components/minecraft:behavior.fire_at_target/attack_range/max}}格内的目标发射风弹。风弹造成少量伤害，并将附近的生物击退。旋风人在目标周围{{@:components/minecraft:behavior.jump_around_target/landing_distance_from_target/min}}至{{@:components/minecraft:behavior.jump_around_target/landing_distance_from_target/max}}格处不断跳跃，与目标保持距离。

旋风人不会反击[[骷髅]]、[[流浪者]]、[[僵尸]]、[[尸壳]]、[[蜘蛛]]、[[洞穴蜘蛛]]和[[史莱姆]]。

### 反弹弹射物

除风弹以外的大多数[[mcw:弹射物|弹射物]]不会对旋风人造成伤害，而是被反弹。旋风人不会受到[[mcw:伤害#摔落伤害|摔落伤害]]。

### 狂风

{{thumb|stage:breeze_gust|旋风人掀起的狂风将玩家吹离}}

玩家位于{{config:breeze/gust/radius}}格内时，旋风人会掀起狂风。两次狂风之间的间隔随[[月亮|月亮等级]]提高而缩短：

{{Moon table|间隔（秒）=config:breeze/gust/every_seconds}}

掀起狂风前，旋风人周围出现螺旋上升的浅蓝色光点，持续{{convert|config:breeze/gust/warn_ticks}}。随后，{{config:breeze/gust/radius}}格内所有能被旋风人看见的玩家会被吹向远离旋风人的方向，并被略微抬起。位于墙壁后方的玩家不受影响。狂风本身不造成伤害。

狂风还会使{{config:breeze/gust/radius}}格内、高度在旋风人下方4格至上方5格之间的火把从方块上脱落，变为掉落的[[mcw:物品（实体）|物品]]。受影响的火把包括：

- 火把、[[灵魂火把]]和[[铜火把]]
- 红色、绿色、蓝色和紫色的[[mcw:彩色火把|彩色火把]]

[[红石火把]]、[[灯笼]]、[[营火]]等其他光源不受影响。墙壁不会阻挡狂风对火把的影响。当游戏规则{{gamerule|mobGriefing}}为`false`时，火把不会脱落，但玩家仍会被吹开。

### 化为旋风
{{main|死而复生}}

{{thumb|stage:breeze_storm|旋风结束时，靠近中心的玩家被抛起|side=left}}

旋风人受到[[mcw:伤害|致命伤害]]时，有概率化为一阵旋风：

{{Moon table|化为旋风的概率=pct config:breeze/storm_chance}}

旋风持续{{convert|config:breeze/storm/ticks}}，在此期间旋风人停留在原地，周围环绕着浅蓝色光点，半径{{config:breeze/storm/radius}}格处出现光圈。{{config:breeze/storm/pull_range}}格内能被旋风人看见的玩家会被拉向旋风的中心。

旋风结束时，旋风人死亡，{{config:breeze/storm/radius}}格内的玩家被抛向空中，落地时可能受到摔落伤害。若旋风人在旋风结束前被杀死，则玩家不会被抛起。

被[[断生之刃]]杀死的旋风人不会化为旋风。

## 音效

{{Sound table|在地面上空闲时随机播放=mob.breeze.idle_ground 0.8–1 0.7–1.1|在空中时随机播放=mob.breeze.idle_air 0.8–1 0.7–1.1|准备发射风弹=mob.breeze.charge 1 1|发射风弹=mob.breeze.shoot 1.5 1–1.2|跳跃=mob.breeze.jump 1 1|落地=mob.breeze.land 1 1|反弹弹射物=mob.breeze.deflect 1 1|受伤=mob.breeze.hurt 1 1|死亡=mob.breeze.death 1 1|准备掀起狂风=mob.breeze.charge 2 0.7|掀起狂风=mob.breeze.whirl 3 1|化为旋风=mob.breeze.inhale 3 0.6|旋风结束=wind_charge.burst 3 1}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=旋风人现在会掀起狂风，将玩家吹开并使火把脱落。;;旋风人死亡时可能化为旋风。;;旋风人现在会作为头领出现。}}

## 你知道吗

- 旋风人会反弹弹射物，但处于旋风状态时仍会受到近战攻击的伤害。
- 狂风只影响玩家和火把，不会击退其他生物。

## 画廊

{{gallery|mob:breeze=旋风人|stage:breeze_wings=空袭|stage:breeze_gust=掀起狂风|stage:breeze_storm=化为旋风}}

## 参见

- {{EntityLink|幻翼}}
- {{ItemLink|旋风棒}}
- [[头领]]
- [[遭遇]]

## 导航

{{Navbox|mobs}}
