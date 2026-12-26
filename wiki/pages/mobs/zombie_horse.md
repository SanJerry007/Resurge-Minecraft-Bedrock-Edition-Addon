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
|damage=<b>冲锋：</b><br>{{AutoDmg|config:rider/charge/damage}}<br><b>骑手落马后：</b><br>与[[僵尸]]相同
|equipment={{ItemLink|铁矛}}<br>{{ItemLink|铁头盔}}（头领）
|second=[[狂暴]]或[[逝者不休]]（头领除外）}}

**僵尸骑士（Zombie Knight）**是骑乘僵尸马的[[僵尸]]。它环绕玩家奔跑，并沿直线向玩家冲锋，撞上墙壁时会落马。

## 生成

### 自然生成

僵尸骑士在地表亮度不高于7的[[草方块]]上单独生成，生成权重为5，见于[[mcw:平原|平原]]、[[mcw:热带草原|热带草原]]和[[雪原]]，以及它们的变种。[[mcw:难度#和平|和平难度]]下不会生成。

骑手总是手持[[铁矛]]，铁矛可能附有[[mcw:魔咒|魔咒]]。在普通和困难难度下，骑手还可能穿着随机的[[mcw:盔甲|盔甲]]。

### 头领
{{main|头领}}

僵尸骑士是[[头领]]之一，每次出现{{config:captains/zombie_knight/0/count}}只，附近有多名玩家时数量增加。它们可能带领[[血月]]和[[守灵]]的最后一次来袭，也会带领[[尸潮]]。头领的骑手手持没有魔咒的铁矛，戴着[[铁头盔]]。

头领的骑手没有[[死而复生|第二条命]]。骑手全部倒下后，同一次来袭的其余怪物连同坐骑一起倒下死亡。

## 掉落物

骑手和僵尸马分别死亡，各自掉落物品。骑手的掉落物如下：

{{DropTable|loot_tables/entities/zombie_rider.json}}

骑手在夜间被玩家杀死时，还可能掉落1个[[月亮碎片]]。头领的骑手受到[[mcw:伤害|致命伤害]]时额外掉落{{config:raid/captain_debris}}个月亮碎片，在血月期间还会掉落1个[[猩红结晶]]。

僵尸马的掉落物如下：

{{DropTable|loot_tables/entities/zombie_horse.json}}

### 经验值

僵尸马被玩家杀死时掉落{{xp|1|3}}[[mcw:经验|经验]]。骑手掉落的经验与僵尸相同。

## 行为

僵尸骑士只在[[mcw:主世界|主世界]]中环绕玩家和冲锋。骑手和僵尸马不会受到其他怪物的[[mcw:弹射物|弹射物]]伤害。

### 环绕

{{thumb|stage:zombie_horse_circle|环绕玩家奔跑的僵尸骑士，骑手始终面向玩家|width=300}}

僵尸骑士以48格内最近的玩家为目标，以每[[mcw:刻|游戏刻]]{{config:rider/circle/speed}}格（每秒5.6格）的速度环绕该玩家奔跑。环绕的方向随机决定。从上方看，沿逆时针方向奔跑的僵尸骑士与玩家相距约{{config:rider/circle/radius/0}}格，沿顺时针方向奔跑的相距约{{config:rider/circle/radius/1}}格，因此两者相遇时不会相撞。

僵尸骑士可以越过1格高的方块，并避开墙壁、[[mcw:栅栏|栅栏]]、[[水]]和深坑。只有在没有其他道路时，它才会从2至3格高的地方跳下。前方无法通行时，僵尸骑士会调头，沿相反的方向继续环绕。前方有同方向的僵尸骑士时，后方的僵尸骑士会减速，与其保持距离。迎面相遇的僵尸骑士各自向右避让，并从正在准备冲锋的僵尸骑士身后绕过。

与玩家的水平距离超过{{config:rider/circle/lost}}格时，僵尸骑士会先寻路接近玩家，再继续环绕。

处于[[尸臭]]状态的玩家和穿着全套[[尸皮套装]]的玩家不会成为僵尸骑士的目标，直至他们攻击僵尸类生物。

### 冲锋

{{thumb|stage:zombie_horse_charge|准备冲锋的僵尸骑士，地面扬起的尘土标示冲锋的路线|width=350}}

环绕玩家的僵尸骑士会在满足以下条件时冲锋：

- 与玩家的水平距离为{{config:rider/charge/distance/0}}至{{config:rider/charge/distance/1}}格，高度差不超过3格。
- 两者之间没有墙壁、水和深度超过3格的坑。
- 距离自身上一次开始冲锋至少{{config:rider/charge/every_seconds}}秒。首次冲锋发生在开始环绕至少2秒之后。
- 距离其他僵尸骑士上一次向同一名玩家冲锋至少{{config:rider/charge/between_seconds}}秒。

冲锋分为以下阶段：

| 阶段 | 持续时间 | 行为 |
|---|---|---|
| <span class="nowrap">转向</span> | 不超过{{convert|15}} | 僵尸马减速，并转身面向玩家 |
| <span class="nowrap">准备</span> | {{convert|config:rider/charge/warn_ticks}} | 僵尸马停下并嘶鸣，用前蹄刨地，骑手俯身放平手中的矛，冲锋的路线上每隔1.5格扬起尘土 |
| <span class="nowrap">冲锋</span> | 取决于路线的长度 | 僵尸马以每游戏刻{{config:rider/charge/speed}}格（每秒12.4格）的速度沿路线奔跑，经过玩家原先的位置后继续奔跑{{config:rider/charge/past}}格 |

冲锋的方向在准备阶段开始时确定，此后不随玩家的移动而改变。冲锋途中，僵尸马会在水和深度超过3格的坑前停下。

与路线的水平距离不超过1.1格，且与僵尸马的高度差不超过2格的玩家会被撞中，在[[mcw:难度|普通难度]]下受到{{hp|config:rider/charge/damage}}[[mcw:伤害|伤害]]，并被撞向斜前方。每名玩家在一次冲锋中最多受到一次伤害。冲锋不会伤害其他生物。

骑在马背上的骑手无法以[[mcw:近战攻击|近战攻击]]造成伤害。

### 撞墙

{{thumb|stage:zombie_horse_crash|撞上圆石墙后扬起前蹄的僵尸马和落马的骑手}}

冲锋途中被墙壁或栅栏阻挡时，僵尸马停下并扬起前蹄，骑手被甩到地面上。两者在{{config:rider/charge/fall_seconds}}秒内无法移动，骑手在此期间还会获得[[虚弱]]X效果。高度为1格的方块不会阻挡冲锋。

### 落马

落马的骑手在地面上继续战斗，行为与持有[[mcw:矛|矛]]的僵尸相同，不会重新骑上僵尸马。僵尸马死亡时，骑手同样会落马。怪物的近战攻击不会伤害没有被玩家骑乘的僵尸马。

失去骑手的僵尸马不会攻击玩家。它在骑手发现玩家时已被[[mcw:驯服|驯服]]并配有鞍，因此玩家可以直接骑乘并操控它。

### 第二条命
{{main|死而复生}}

除头领以外的骑手受到致命伤害时，可能触发死而复生，概率与其他僵尸相同。触发后，骑手和僵尸马停在原地。骑手随后有{{pct config:rebirth/rage_share}}的概率转化为[[狂暴僵尸]]并离开僵尸马，其余情况下进入[[逝者不休]]状态。处于逝者不休状态的骑手留在马背上，僵尸马继续环绕玩家和冲锋。

骑乘中的僵尸不会因[[满月]]或血月狂暴。僵尸马没有第二条命。

## 僵尸马

没有骑手的僵尸马可以被玩家驯服，方法与[[马]]相同。[[红色蘑菇]]可以吸引僵尸马，使其恢复{{hp|@:components/minecraft:healable/items/0/heal_amount}}生命值，并提高驯服的成功率。已驯服的僵尸马可以装备[[鞍]]和[[mcw:马铠|马铠]]，也可以用[[拴绳]]牵引。

僵尸骑士的属性如下：

| 属性 | 骑手 | 僵尸马 |
|---|---|---|
| 生命值 | {{hp|zombie:components/minecraft:health/value}} | {{hp|@:components/minecraft:health/max}} |
| 移动速度 | {{zombie:component_groups/minecraft:zombie_adult/minecraft:movement/value}} | {{@:components/minecraft:movement/value/range_min}}–{{@:components/minecraft:movement/value/range_max}} |
| 跳跃强度 | 无 | {{@:components/minecraft:horse.jump_strength/value/range_min}}–{{@:components/minecraft:horse.jump_strength/value/range_max}} |

僵尸马属于[[亡灵生物]]，在阳光下会[[mcw:着火|着火]]，穿着马铠时除外。僵尸马不会[[mcw:溺水|溺水]]，且免疫[[mcw:冰冻|冰冻]]。

使用[[刷怪蛋]]生成的僵尸马没有骑手，其中{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年。

## 音效

{{Sound table|空闲时随机播放=mob.horse.zombie.idle|受伤=mob.horse.zombie.hit|死亡=mob.horse.zombie.death|环绕玩家奔跑=mob.horse.gallop 1 1|准备冲锋=mob.horse.zombie.angry 3 0.7|准备冲锋时刨地=mob.horse.land 2 0.6|撞上墙壁=mob.horse.zombie.hit 3 0.8|作为头领到来之前=mob.horse.zombie.idle 4 0.7}}

## 数据值

### ID

{{ID table}}

僵尸骑士没有独立的命名空间ID，由僵尸马和骑手两个实体组成。

## 历史

{{HistoryTable|0.4.0=骑乘僵尸马的僵尸现在会环绕玩家奔跑，并沿直线冲锋。;;加入了作为头领的僵尸骑士。}}

## 你知道吗

- 僵尸骑士和[[劫掠兽]]以相同的方式冲锋，但僵尸马不能撞穿墙壁。
- 僵尸马冲锋的速度超过环绕时的两倍。

## 画廊

{{gallery|mob:zombie_horse:rider=僵尸骑士|mob:zombie_horse=没有骑手的僵尸马|mob:zombie_horse:baby=幼年僵尸马|stage:encounter_horde=带领尸潮的僵尸骑士|height=170}}

## 参见

- {{EntityLink|僵尸}}
- {{EntityLink|骷髅骑兵}}
- {{EntityLink|劫掠兽}}
- [[头领]]

## 导航

{{Navbox|mobs}}
