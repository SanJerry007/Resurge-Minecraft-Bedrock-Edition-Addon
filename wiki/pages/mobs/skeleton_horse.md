---
title: 骷髅骑兵
category: 实体, 敌对生物, 亡灵生物
alias: Skeleton Rider, 骷髅马
brief: 骑乘骷髅马环绕玩家射击的骷髅
almanac: 先听见蹄声。它绕着你跑，边跑边放箭，背靠一堵墙，它就只能从一面来。带队来的时候，骑马的都倒了，跟来的也一起倒。
---
{{for|单独的骷髅|骷髅}}
{{for|原版的骷髅马|mcw:骷髅马}}

{{Infobox entity|type=[[敌对生物]]（骑手）<br>[[mcw:友好生物|友好生物]]（骷髅马）
|images=:mob:skeleton_horse:rider=骷髅骑兵+mob:skeleton_horse=骷髅马
|damage=<b>远程攻击：</b><br>与[[骷髅]]相同
|equipment={{ItemLink|弓}}<br>{{ItemLink|铁头盔}}
|second=[[狂暴]]或[[骷髅#死门|死门]]（头领除外）}}

**骷髅骑兵（Skeleton Rider）**是骑乘骷髅马的[[骷髅]]。它环绕玩家奔跑，同时以[[弓]]射箭，并与附近的骷髅同时放箭。

## 生成

骷髅骑兵不会自然生成，只作为头领或由骷髅陷阱出现。

### 头领
{{main|头领}}

骷髅骑兵是[[头领]]之一，每次出现{{config:captains/skeleton_rider/0/count}}只，附近有多名玩家时数量增加。它们可能带领[[血月]]和[[守灵]]的最后一次来袭，也会带领[[骨雨]]。

{{thumb|stage:skeleton_horse_kinds|骑乘骷髅马的流浪者、沼骸和焦骷髅|width=300|side=left}}

头领的骑手手持弓，戴着[[铁头盔]]。在部分生物群系中，骑手由当地的骷髅变种代替：

| 生物群系 | 骑手 |
|---|---|
| 积雪的生物群系 | {{EntityLink|流浪者}} |
| [[mcw:沼泽|沼泽]]、[[红树林沼泽]] | {{EntityLink|沼骸}} |
| [[沙漠]] | {{EntityLink|焦骷髅}} |

头领的骑手没有[[死而复生|第二条命]]。骑手全部倒下后，同一次来袭的其余怪物连同坐骑一起倒下死亡。

### 骷髅陷阱

[[mcw:雷暴|雷暴]]期间，[[mcw:闪电束|闪电]]可能生成一匹作为[[mcw:骷髅马#骷髅陷阱|骷髅陷阱]]的骷髅马。玩家与其相距不超过10格时，这匹骷髅马会变为数只骑乘骷髅马的骷髅。它们同样会环绕玩家奔跑和射箭，但不是头领。

## 掉落物

骑手和骷髅马分别死亡，各自掉落物品。骑手的掉落物与同种的骷髅相同，参见[[骷髅]]、[[流浪者]]、[[沼骸]]和[[焦骷髅]]。头领的骑手受到[[mcw:伤害|致命伤害]]时额外掉落{{config:raid/captain_debris}}个[[月亮碎片]]，在血月期间还会掉落1个[[猩红结晶]]。

骷髅马的掉落物如下：

{{DropTable}}

### 经验值

骷髅马被玩家杀死时掉落{{xp|1|3}}[[mcw:经验|经验]]。骑手掉落的经验与同种的骷髅相同。

## 行为

骷髅骑兵只在[[mcw:主世界|主世界]]中环绕玩家。骑手和骷髅马不会受到其他怪物的[[mcw:弹射物|弹射物]]伤害。

### 环绕

{{thumb|stage:skeleton_horse_circle|三只骷髅骑兵环绕玩家奔跑并射箭|width=300}}

骷髅骑兵以48格内最近的玩家为目标，以每[[mcw:刻|游戏刻]]{{config:rider/circle/speed}}格（每秒5.6格）的速度环绕该玩家奔跑，骑手的上半身始终转向玩家。从上方看，沿逆时针方向奔跑的骷髅骑兵与玩家相距约{{config:rider/circle/radius/0}}格，沿顺时针方向奔跑的相距约{{config:rider/circle/radius/1}}格。

骷髅骑兵越过障碍、调头和寻路的方式与[[僵尸骑士#环绕|僵尸骑士]]相同，但它不会冲锋。处于[[尸臭]]状态的玩家和穿着全套[[尸皮套装]]的玩家仍会成为骷髅骑兵的目标。

### 射击

骑手在奔跑的同时射箭。射击的间隔、射程、伤害，以及对玩家移动的[[骷髅#预判与散布|预判]]，均与地面上的同种骷髅相同。

骑手同样会参与[[骷髅#齐射|齐射]]。骑手拉紧弓弦时，骷髅马继续奔跑。

### 落马

骷髅马死亡后，骑手在地面上继续战斗，行为与同种的骷髅相同。

失去骑手的骷髅马不会攻击玩家。骷髅马不需要[[mcw:驯服|驯服]]，玩家可以直接骑乘。

### 第二条命
{{main|死而复生}}

由骷髅陷阱出现的骑手受到致命伤害时，可能触发死而复生，概率与其他骷髅相同。触发后，骑手和骷髅马停在原地。骑手随后有{{pct config:rebirth/rage_share}}的概率转化为[[狂暴骷髅]]并离开骷髅马，其余情况下进入[[骷髅#死门|死门]]状态，留在马背上。

骑乘中的骷髅不会因[[满月]]或血月狂暴，头领的骑手落马后也不会。骷髅马没有第二条命。

## 骷髅马

骷髅骑兵的属性如下，骑手的数值以骷髅为准：

| 属性 | 骑手 | 骷髅马 |
|---|---|---|
| 生命值 | {{hp|skeleton:components/minecraft:health/value}} | {{hp|@:components/minecraft:health/value}} |
| 移动速度 | {{skeleton:components/minecraft:movement/value}} | {{@:components/minecraft:movement/value}} |
| 跳跃强度 | 无 | {{@:components/minecraft:horse.jump_strength/value/range_min}}–{{@:components/minecraft:horse.jump_strength/value/range_max}} |

骷髅马属于[[亡灵生物]]，但不会在阳光下[[mcw:着火|着火]]。骷髅马不会[[mcw:溺水|溺水]]，且免疫[[mcw:冰冻|冰冻]]。随头领和骷髅陷阱出现的骷髅马还免疫闪电伤害。

使用[[刷怪蛋]]生成的骷髅马没有骑手，其中{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年。

## 音效

{{Sound table|空闲时随机播放=mob.horse.skeleton.idle 0.8 0.8–1.2|受伤=mob.horse.skeleton.hit 0.8 0.8–1.2|死亡=mob.horse.skeleton.death 0.8 0.8–1.2|环绕玩家奔跑=mob.horse.gallop 1.0 1.0|骑手射箭=random.bow 1.0 1.0|骑手准备齐射=crossbow.loading.start 3.0 0.5|骑手齐射=random.bow 2.0 0.8|作为头领到来之前=mob.horse.skeleton.idle 4.0 0.7}}

## 数据值

### ID

{{ID table}}

骷髅骑兵没有独立的命名空间ID，由骷髅马和骑手两个实体组成。

## 历史

{{HistoryTable|0.4.0=骑乘骷髅马的骷髅现在会环绕玩家奔跑并射箭。;;加入了作为头领的骷髅骑兵。}}

## 你知道吗

- 骷髅骑兵和[[蜘蛛骑士]]每次出现的数量多于其他头领。
- 僵尸马在阳光下会着火，骷髅马则不会。

## 画廊

{{gallery|mob:skeleton_horse:rider=骷髅骑兵|mob:skeleton_horse=没有骑手的骷髅马|mob:skeleton_horse:baby=幼年骷髅马|stage:encounter_bones=带领骨雨的骷髅骑兵|height=170}}

## 参见

- {{EntityLink|骷髅}}
- {{EntityLink|僵尸骑士}}
- [[骨雨]]
- [[头领]]

## 导航

{{Navbox|mobs}}
