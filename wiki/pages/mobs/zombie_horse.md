---
title: 僵尸骑士
category: 实体, 敌对生物, 亡灵生物
alias: Zombie Knight, 僵尸马
brief: 骑乘僵尸马向玩家冲锋的僵尸
almanac: 先听见蹄声。它绕着你跑，瞄准了直冲过来，背后有墙就等着，临了让开，它会撞下马。带队来的时候，骑马的都倒了，跟来的也一起倒。
---
{{for|单独的僵尸|僵尸}}
{{for|原版的僵尸马|mcw:僵尸马}}

{{Infobox entity|type=[[敌对生物]]（骑手）<br>[[mcw:友好生物|友好生物]]（僵尸马）
|images=:mob:zombie_horse:rider=僵尸骑士+mob:zombie_horse=僵尸马
|damage=<b>冲锋：</b><br>{{hp|config:rider/charge/damage}}<br><b>骑手的近战攻击：</b><br>与[[僵尸]]相同
|equipment={{ItemLink|铁矛}}<br>{{ItemLink|铁头盔}}（头领）
|second=[[狂暴]]或[[逝者不休]]（骑手）}}

**僵尸骑士（Zombie Knight）**是由一只[[僵尸]]和它骑乘的僵尸马组成的[[mcw:骑乘|骑乘]]生物。它会环绕玩家奔跑，并沿直线向玩家冲锋，撞到墙壁时会落马。

## 生成

### 自然生成

僵尸骑士在亮度不高于7的地表草方块上单独生成，生成权重为5，可以生成于[[mcw:平原|平原]]、[[mcw:向日葵平原|向日葵平原]]、[[雪原]]、[[mcw:热带草原|热带草原]]等平原和热带草原类[[mcw:生物群系|生物群系]]。[[mcw:难度#和平|和平难度]]下不会生成。

### 头领
{{main|头领}}

僵尸骑士是[[头领]]之一，每次出现{{config:captains/zombie_knight/0/count}}只，可能带领[[血月]]和[[魂月]]的最后一次来袭，也会出现在[[尸潮]]中。作为头领的骑手带有名称“僵尸骑士”，手持[[铁矛]]并戴着[[铁头盔]]。

## 掉落物

骑手和僵尸马分别死亡，掉落物相互独立。自然生成的僵尸骑士中，骑手的掉落物如下：

{{DropTable|loot_tables/entities/zombie_rider.json}}

僵尸马的掉落物如下：

{{DropTable|loot_tables/entities/zombie_horse.json}}

作为头领的骑手受到[[mcw:伤害|致命伤害]]时额外掉落{{config:raid/captain_debris}}个[[月亮碎片]]，即使该骑手随后触发[[死而复生]]。

### 经验值

僵尸马被玩家杀死时掉落{{xp|1|3}}经验。骑手掉落的经验与僵尸相同。

## 行为

僵尸骑士的环绕和冲锋只在[[mcw:主世界|主世界]]生效。没有骑手的僵尸马不会攻击或追踪玩家。

### 环绕

{{thumb|stage:zombie_horse_circle|环绕玩家奔跑的僵尸骑士}}

僵尸骑士会以48格内的玩家为目标，在半径{{config:rider/circle/radius/0}}至{{config:rider/circle/radius/1}}格的圆周上环绕该玩家奔跑，速度约为每秒9格。

若前方有2格高的墙壁、深度超过3格的悬崖或[[水]]，僵尸骑士会调头，向相反的方向继续环绕。与玩家的水平距离超过{{config:rider/circle/lost}}格时，僵尸骑士停止环绕，寻路接近玩家后再重新开始环绕。

处于[[尸臭]]状态的玩家和穿着全套[[尸皮套装]]的玩家不会成为僵尸骑士的目标。

### 冲锋

{{thumb|stage:zombie_horse_charge|准备冲锋的僵尸骑士，地面上的光点标示冲锋路线|width=300}}

当僵尸骑士与玩家的水平距离在{{config:rider/charge/distance/0}}至{{config:rider/charge/distance/1}}格之间，且高度差小于3格时，僵尸骑士会发起冲锋。首次冲锋在开始环绕的2秒之后，此后每{{config:rider/charge/every_seconds}}秒至多一次。冲锋分为以下阶段：

| 阶段 | 持续时间 | 表现 |
|---|---|---|
| 预兆 | {{convert|config:rider/charge/warn_ticks}} | 僵尸马停下并嘶鸣，地面上每隔2格出现光点，标示冲锋的路线。 |
| 冲锋 | {{convert|config:rider/charge/run_ticks}} | 僵尸马沿直线奔跑约23格，速度约为每秒18格。 |

冲锋的方向在预兆开始时确定，之后不会改变。冲锋期间，僵尸马2.6格内的玩家受到{{hp|config:rider/charge/damage}}伤害并被击退，每名玩家在一次冲锋中只受到一次伤害。

### 撞墙

{{thumb|stage:zombie_horse_crash|撞到墙壁后落马的僵尸骑士}}

冲锋途中，若前方有高于1格的墙壁，冲锋会立即停止，骑手被甩下马，骑手和僵尸马均有{{config:rider/charge/fall_seconds}}秒无法行动。高度为1格的方块不会阻挡冲锋。

### 落马

骑手落马或僵尸马死亡后，骑手会在地面上继续战斗，行为与僵尸相同。僵尸马在水下停留2秒后，骑手也会落马。骑手死亡后，僵尸马会留在原地，变为被动生物。

骑乘中的僵尸不会因[[满月]]或血月转化为[[狂暴僵尸]]。骑手受到致命伤害时，可能触发死而复生。

## 僵尸马

### 驯服和骑乘

没有骑手的僵尸马可以被玩家[[mcw:驯服|驯服]]，方法与[[马]]相同。[[红色蘑菇]]可以吸引僵尸马，使其恢复{{@:components/minecraft:healable/items/0/heal_amount}}点生命值，并提高驯服的成功率。已驯服的僵尸马可以装备[[鞍]]和[[mcw:马铠|马铠]]，也可以用[[拴绳]]牵引。

### 属性

| 属性 | 数值 |
|---|---|
| 生命值 | {{hp|@:components/minecraft:health/max}} |
| 移动速度 | {{@:components/minecraft:movement/value/range_min}}–{{@:components/minecraft:movement/value/range_max}} |
| 跳跃强度 | {{@:components/minecraft:horse.jump_strength/value/range_min}}–{{@:components/minecraft:horse.jump_strength/value/range_max}} |

僵尸马属于[[亡灵生物]]，在阳光下会[[mcw:着火|着火]]，穿着马铠时除外。僵尸马不会[[mcw:溺水|溺水]]，且免疫[[mcw:冰冻|冰冻]]。

使用刷怪蛋生成的僵尸马没有骑手，其中{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年。

## 音效

{{Sound table|空闲时随机播放=mob.horse.zombie.idle|受伤=mob.horse.zombie.hit|死亡=mob.horse.zombie.death|环绕玩家奔跑=mob.horse.gallop 1 1|准备冲锋=mob.horse.zombie.angry 3 0.7|撞到墙壁=mob.horse.zombie.hit 2 1}}

## 数据值

### ID

{{ID table}}

僵尸骑士没有独立的命名空间ID，由僵尸马和骑手两个实体组成。

## 历史

{{HistoryTable|0.4.0=加入了作为头领的僵尸骑士。;;骑乘僵尸马的僵尸现在会环绕玩家奔跑并冲锋。}}

## 你知道吗

- 僵尸骑士与[[劫掠兽]]的冲锋方式相同，但劫掠兽没有骑手可以被甩下。

## 画廊

{{gallery|mob:zombie_horse:rider=僵尸骑士|mob:zombie_horse=没有骑手的僵尸马|mob:zombie_horse:baby=幼年僵尸马|stage:encounter_horde=尸潮中的僵尸骑士}}

## 参见

- {{EntityLink|僵尸}}
- {{EntityLink|骷髅骑兵}}
- [[头领]]

## 导航

{{Navbox|mobs}}
