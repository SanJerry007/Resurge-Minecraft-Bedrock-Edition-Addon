---
title: 劫掠兽
category: 实体, 敌对生物
alias: Ravager
brief: 会冲锋并撞穿墙壁的大型敌对生物
almanac: 它先刨地，再沿一条直线冲过来，薄墙一撞就穿。让到旁边，它撞上厚墙会晕一会儿。倒下前它还会再冲一次。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|damage=<b>近战攻击：</b><br>{{AutoDmg|12}}<br><b>冲撞：</b><br>{{hp|config:ravager/damage}}<br><b>咆哮：</b><br>{{AutoDmg|6}}
|speed=0.4
|spawn=[[mcw:袭击|袭击]]<br>[[遭遇]]“行军”
|second=再次冲撞，{{slink||最后的冲撞}}}}

**劫掠兽（Ravager）**是一种体型巨大的[[敌对生物]]，在[[mcw:袭击|袭击]]和[[遭遇]]中生成。劫掠兽会沿直线冲向玩家，并撞穿途中的墙壁。

## 生成

### 袭击

劫掠兽会参与袭击，在部分波次中由[[掠夺者]]或[[唤魔者]]骑乘。

### 遭遇
{{main|遭遇|头领}}

劫掠兽是遭遇“行军”的[[头领]]之一，与唤魔者一同带领掠夺者和[[卫道士]]。行军发生在白天的[[mcw:平原|平原]]、[[mcw:热带草原|热带草原]]、[[沙漠]]和[[mcw:针叶林|针叶林]]。

[[血月]]期间，劫掠兽获得[[抗性提升]]I。

## 掉落物

{{DropTable}}

作为头领的劫掠兽受到致命伤害时，掉落{{config:raid/captain_debris}}个[[月亮碎片]]，无论它是否进入第二条命。夜间被玩家杀死的劫掠兽还有概率掉落1个月亮碎片。处于第二条命的劫掠兽死亡时，可能掉落[[残魂]]，{{slink||最后的冲撞}}。

### 经验值

劫掠兽被玩家杀死时掉落{{xp|20}}[[mcw:经验|经验]]。

## 行为

### 攻击

劫掠兽会主动攻击{{@:component_groups/minecraft:hostile/minecraft:behavior.nearest_attackable_target/within_radius}}格内能够看见的玩家、[[铁傀儡]]、[[流浪商人]]和成年[[村民]]，每次[[mcw:近战攻击|近战攻击]]在普通难度下造成{{hp|@:components/minecraft:attack/damage}}伤害。劫掠兽会反击除[[mcw:灾厄村民|灾厄村民]]以外的攻击者。

劫掠兽的攻击被[[盾牌]]阻挡时，有50%的概率陷入眩晕。

### 冲撞

{{thumb|stage:ravager_charge|劫掠兽准备冲撞，地面上的尘土标示路线}}

玩家与劫掠兽的距离为{{config:ravager/distance/0}}至{{config:ravager/distance/1}}格，且高度差不超过3格时，劫掠兽会向玩家冲撞，每{{config:ravager/cooldown_seconds}}秒最多一次。冲撞分为以下阶段：

| 阶段 | 持续时间 | 行为 |
|---|---|---|
| 准备 | {{convert|config:ravager/warn_ticks}} | 劫掠兽咆哮并停留在原地，地面上每隔2格扬起尘土，标示冲撞的路线 |
| 冲撞 | 最多{{convert|config:ravager/run_ticks}} | 劫掠兽沿直线高速移动，撞击途中的玩家 |
| 眩晕 | {{@:component_groups/stunned/minecraft:timer/time}}秒 | 仅在撞上墙壁后发生，劫掠兽无法移动和攻击 |

冲撞的方向在准备阶段开始时确定，玩家此后的移动不会改变路线。路线的长度约为19格，因此劫掠兽可能越过玩家原先的位置。

冲撞途中距离劫掠兽约2.6格以内的玩家受到{{hp|config:ravager/damage}}伤害，并被向前撞飞。每名玩家在一次冲撞中最多受到一次伤害。冲撞不会伤害其他生物。

### 撞穿墙壁

{{thumb|stage:ravager_wall|劫掠兽撞穿木板墙|side=left}}

冲撞途中，劫掠兽会被前方的墙壁阻挡。劫掠兽破坏墙壁中宽3格、高3格范围内的方块，方块作为[[mcw:物品（实体）|物品]]掉落。1格高的台阶不会阻挡劫掠兽。

劫掠兽只能破坏[[mcw:硬度|硬度]]不超过{{config:ravager/max_hardness}}且不是[[mcw:容器|容器]]的方块。常见方块的硬度如下：

| 方块 | 硬度 | 能否破坏 |
|---|---|---|
| {{BlockLink|泥土}} | 0.5 | 能 |
| {{BlockLink|石头}} | 1.5 | 能 |
| {{BlockLink|圆石}} | 2 | 能 |
| {{BlockLink|橡木木板}} | 2 | 能 |
| {{BlockLink|橡木门|id=wooden_door}} | 3 | 不能 |
| {{BlockLink|深板岩圆石}} | 3.5 | 不能 |
| {{BlockLink|铁块}} | 5 | 不能 |
| {{BlockLink|黑曜石}} | 35 | 不能 |

无论方块是否被破坏，劫掠兽撞上墙壁后都会停下，并陷入眩晕。当游戏规则{{gamerule|mobGriefing}}为`false`时，劫掠兽不会破坏方块，但仍会眩晕。

### 眩晕与咆哮

劫掠兽眩晕{{@:component_groups/stunned/minecraft:timer/time}}秒后会发出咆哮，对{{@:component_groups/roaring/minecraft:behavior.knockback_roar/knockback_range}}格内的生物造成{{hp|@:component_groups/roaring/minecraft:behavior.knockback_roar/knockback_damage}}伤害，并将其[[mcw:击退|击退]]。咆哮不会伤害灾厄村民，也不会影响其他劫掠兽。

### 摧毁植物

劫掠兽移动时会破坏接触到的[[mcw:树叶|树叶]]、[[mcw:农作物|农作物]]、花和其他植物。这一行为不需要冲撞，也不会使劫掠兽眩晕。

### 最后的冲撞
{{main|死而复生}}

劫掠兽受到[[mcw:伤害|致命伤害]]时，有概率向最近的玩家再次冲撞：

{{Moon table|再次冲撞的概率=pct config:ravager/last_chance}}

此时劫掠兽的[[mcw:生命值|生命值]]变为{{hp|1}}，并立即对32格内最近的玩家开始冲撞，不受冷却时间和高度差的限制。这次冲撞的过程与普通冲撞相同，同样能够破坏墙壁。冲撞结束后，劫掠兽死亡。

若劫掠兽在冲撞结束前受到伤害，则会直接死亡。若32格内没有玩家，劫掠兽也会直接死亡。

被[[断生之刃]]杀死的劫掠兽不会再次冲撞。

### 骑乘

劫掠兽可以由一只掠夺者、卫道士或唤魔者骑乘。玩家无法骑乘劫掠兽。

## 音效

{{Sound table|空闲时随机播放=mob.ravager.ambient 1 0.8–1.2|攻击=mob.ravager.bite 1 0.8–1.2|移动=mob.ravager.step|眩晕=mob.ravager.stun 1 0.8–1.2|咆哮=mob.ravager.roar 1 0.8–1.2|在袭击中获胜=mob.ravager.celebrate 1 0.8–1.2|受伤=mob.ravager.hurt 1 0.8–1.2|死亡=mob.ravager.death 1 0.8–1.2|准备冲撞=mob.ravager.roar 3 0.8|撞上墙壁=random.explode 2 0.7}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=劫掠兽现在会向玩家冲撞，并撞穿墙壁。;;劫掠兽死亡时可能再次冲撞。;;劫掠兽现在会作为头领出现。}}

## 你知道吗

- 劫掠兽与[[僵尸骑士]]使用相同的冲锋方式。
- 劫掠兽不属于灾厄村民，因此名为“Johnny”或陷入狂怒的卫道士会攻击它。

## 画廊

{{gallery|mob:ravager=劫掠兽|stage:ravager_rider=由掠夺者骑乘的劫掠兽|stage:ravager_charge=准备冲撞|stage:ravager_wall=撞穿墙壁}}

## 参见

- {{EntityLink|掠夺者}}
- {{EntityLink|唤魔者}}
- [[僵尸骑士]]
- [[头领]]

## 导航

{{Navbox|mobs}}
