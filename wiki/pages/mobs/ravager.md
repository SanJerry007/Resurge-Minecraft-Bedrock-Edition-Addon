---
title: 劫掠兽
category: 实体, 敌对生物
alias: Ravager, 劫掠兽骑士#劫掠兽骑士, Ravager Rider
brief: 会沿直线冲撞并撞穿墙壁的大型敌对生物
almanac: 它先刨地，再沿一条直线冲过来，薄墙一撞就穿。让到旁边，它撞上厚墙会晕一会儿。倒下前它有时还会再冲一次。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|damage=<b>近战攻击：</b><br>{{AutoDmg|@:components/minecraft:attack/damage}}<br><b>冲撞：</b><br>{{AutoDmg|config:ravager/damage}}<br><b>咆哮：</b><br>{{AutoDmg|@:component_groups/roaring/minecraft:behavior.knockback_roar/knockback_damage}}
|speed={{@:component_groups/minecraft:hostile/minecraft:movement/value}}
|spawn=[[mcw:袭击|袭击]]<br>[[行军]]
|second=再次冲撞，随后死亡}}

**劫掠兽（Ravager）**是一种体型巨大的[[敌对生物]]，会沿直线冲撞玩家，并撞穿途中的薄墙。受到[[mcw:伤害|致命伤害]]时，它可能在死亡之前再次冲撞。

## 生成

### 袭击

劫掠兽会在[[mcw:袭击|袭击]]的部分波次中生成，可能由[[掠夺者]]或[[唤魔者]]骑乘。每只劫掠兽最多由一只[[mcw:灾厄村民|灾厄村民]]骑乘，玩家无法骑乘劫掠兽。

### 劫掠兽骑士
{{main|头领|遭遇}}

{{thumb|stage:ravager_rider|劫掠兽骑士|width=220|side=left}}

**劫掠兽骑士（Ravager Rider）**指由一只[[掠夺者]]骑乘的劫掠兽，是[[头领]]之一，带领发生在白天的[[行军]]。这一名称只用于本Wiki，游戏中的骑手和坐骑没有特殊的名称。附近只有一名玩家时，每次出现{{config:captains/ravager_rider/0/count}}只劫掠兽骑士，玩家较多时数量增加。

只有骑手是头领。骑手没有[[死而复生|第二条命]]，受到致命伤害时掉落{{config:raid/captain_debris}}个[[月亮碎片]]；劫掠兽则与其他劫掠兽相同，仍然可能再次冲撞。骑手全部死亡后，包括劫掠兽在内的其余来袭者倒下死亡，不掉落物品。

骑手和被骑乘的劫掠兽不会受到其他怪物的[[mcw:弹射物|弹射物]]伤害。

### 月亮活动
{{main|月亮活动}}

在[[血月]]的夜晚，[[mcw:主世界|主世界]]中的劫掠兽获得持续至夜晚结束的[[抗性提升]]I效果，在[[日蚀]]的夜晚则获得[[速度]]I效果。

## 掉落物

{{DropTable}}

劫掠兽在[[mcw:夜晚|夜间]]被玩家杀死时，还可能掉落[[月亮碎片]]。

### 经验值

劫掠兽被玩家杀死时掉落{{xp|20}}[[mcw:经验|经验]]。

## 行为

### 攻击

劫掠兽会主动攻击{{@:component_groups/minecraft:hostile/minecraft:behavior.nearest_attackable_target/within_radius}}格内可以看见的玩家、[[铁傀儡]]、[[流浪商人]]和成年[[村民]]，在[[mcw:难度|普通难度]]下每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害。劫掠兽会反击除灾厄村民以外的攻击者。

### 冲撞

{{thumb|stage:ravager_charge|准备冲撞的劫掠兽，地面扬起的尘土标示冲撞的路线|width=350}}

劫掠兽会向最近的玩家冲撞，不需要看见玩家。冲撞需要同时满足以下条件：

- 玩家与劫掠兽相距{{config:ravager/distance/0}}至{{config:ravager/distance/1}}格，高度差不超过3格。
- 两者之间没有[[水]]，也没有深度超过3格的坑。
- 两者之间没有障碍物；或者障碍物能够被[[#撞穿墙壁|撞穿]]，且劫掠兽与障碍物之间至少有3格空地。
- 与上一次冲撞开始的时间相隔至少{{config:ravager/every_seconds}}秒。
- {{config:ravager/distance/1}}格内没有其他劫掠兽在1秒内开始冲撞。

冲撞分为以下阶段：

| 阶段 | 持续时间 | 行为 |
|---|---|---|
| <span class="nowrap">转向</span> | 不超过{{convert|18}} | 劫掠兽减速，并转身面向玩家 |
| <span class="nowrap">准备</span> | {{convert|config:ravager/warn_ticks}} | 劫掠兽发出咆哮声，低头并用前蹄刨地，冲撞的路线上每隔1.5格扬起尘土。若途中有将被撞穿的墙壁，则墙壁上也会落下尘土 |
| <span class="nowrap">冲撞</span> | 取决于路线的长度 | 劫掠兽以每[[mcw:刻|游戏刻]]{{config:ravager/speed}}格（每秒12格）的速度沿路线移动，经过玩家原先的位置后继续移动{{config:ravager/past}}格 |
| <span class="nowrap">停顿</span> | {{convert|config:ravager/rest_ticks}} | 劫掠兽停在原地，不会攻击，最后转身面向玩家 |

冲撞的方向在准备阶段开始时确定，此后不随玩家的移动而改变。冲撞途中，劫掠兽会在水和深度超过3格的坑前停下。

与路线的水平距离不超过1.4格，且与劫掠兽的高度差不超过2格的玩家会被撞中，在普通难度下受到{{hp|config:ravager/damage}}[[mcw:伤害|伤害]]，并被撞向斜前方。每名玩家在一次冲撞中最多受到一次伤害。冲撞不会伤害其他生物。

### 撞穿墙壁

{{thumb|stage:ravager_wall|撞穿圆石墙后继续冲撞的劫掠兽|width=350}}

冲撞途中的障碍物符合以下全部条件时，劫掠兽会将其撞穿：

- 厚度不超过1格。
- 由[[mcw:硬度|硬度]]不超过{{config:ravager/max_hardness}}的方块组成。
- 不包含[[箱子]]等[[mcw:容器|容器]]，也不包含[[床]]、[[书架]]、[[蜂巢]]、[[蜂箱]]、[[营火]]、[[炼药锅]]、[[唱片机]]、[[音符盒]]、[[活塞]]、[[旗帜]]、[[花盆]]、[[装饰罐]]、[[mcw:头颅|头颅]]和《复生》加入的方块。
- [[mcw:游戏规则|游戏规则]]{{gamerule|mobGriefing}}为`true`。

{{wikitable|center}}
| 方块 | 硬度 | 能否撞穿 |
|---|---|---|
| {{BlockLink|玻璃}} | 0.3 | {{tc|yes|能}} |
| {{BlockLink|圆石}} | 2 | {{tc|yes|能}} |
| {{BlockLink|橡木木板}} | 2 | {{tc|yes|能}} |
| {{BlockLink|木门}} | 3 | {{tc|yes|能}} |
| {{BlockLink|深板岩}} | 3 | {{tc|yes|能}} |
| {{BlockLink|深板岩圆石}} | 3.5 | {{tc|no|不能}} |
| {{BlockLink|铁块}} | 5 | {{tc|no|不能}} |

墙壁上会出现一个高3格、与劫掠兽身体等宽的破洞，劫掠兽从中穿过并继续冲撞。被破坏的方块不会掉落。

破洞在{{config:ravager/mend_seconds}}秒后恢复原状。若48格内有玩家看向破洞、破洞的2格内有生物，或破洞所在的[[mcw:区块|区块]]没有加载，则恢复的时间推迟。若破洞中的某一格已经放置了其他方块，则该格不会恢复，原来的方块在该处作为[[mcw:物品（实体）|物品]]掉落。

### 眩晕与咆哮

{{thumb|stage:ravager_stun|撞上黑曜石墙后陷入眩晕的劫掠兽}}

冲撞途中被无法撞穿的障碍物阻挡时，劫掠兽会停下并陷入眩晕。由于劫掠兽只在通往玩家的路线能够通过时冲撞，这样的障碍物通常位于玩家身后。近战攻击被[[盾牌]]阻挡时，劫掠兽也有{{weight @:components/minecraft:ravager_blocked/reaction_choices 0}}的概率陷入眩晕。

劫掠兽在眩晕的{{@:component_groups/stunned/minecraft:timer/time}}秒内无法移动和攻击，随后发出咆哮，在普通难度下对{{@:component_groups/roaring/minecraft:behavior.knockback_roar/knockback_range}}格内的生物造成{{hp|@:component_groups/roaring/minecraft:behavior.knockback_roar/knockback_damage}}伤害，并将其[[mcw:击退|击退]]。灾厄村民只会被击退，不会受到伤害；其他劫掠兽不会被击退。

### 第二条命
{{main|死而复生}}

劫掠兽受到[[mcw:伤害|致命伤害]]时，有概率不立即死亡，而是再次冲撞：

{{Moon table|触发概率=pct config:ravager/last_chance}}

劫掠兽不会倒在地上，它的[[mcw:生命值|生命值]]变为{{hp|1}}，并立即准备向32格内最近的玩家冲撞。这次冲撞不受距离、高度差、障碍物和间隔时间的限制，过程与平时的冲撞相同。若劫掠兽在准备或冲撞途中受到致命伤害，则当前的冲撞即为最后一次。冲撞结束后，劫掠兽死亡，[[mcw:战利品表|战利品]]正常掉落。

劫掠兽在冲撞结束前受到任何伤害都会死亡。若32格内没有玩家，则劫掠兽立即死亡。每只劫掠兽只进行一次判定。

### 破坏植物

[[mcw:游戏规则|游戏规则]]{{gamerule|mobGriefing}}为`true`时，劫掠兽会破坏移动途中接触到的[[树叶]]、[[mcw:农作物|农作物]]、[[mcw:花|花]]、[[竹子]]、[[南瓜]]、[[西瓜]]和[[雪]]等方块。这一行为与冲撞无关。

## 音效

{{Sound table|空闲时随机播放=mob.ravager.ambient 1 0.8–1.2|攻击=mob.ravager.bite 1 0.8–1.2|移动=mob.ravager.step|受伤=mob.ravager.hurt 1 0.8–1.2|死亡=mob.ravager.death 1 0.8–1.2|准备冲撞=mob.ravager.roar 3 0.8|准备冲撞时刨地=mob.ravager.step 3 0.6|冲撞途中撞上墙壁=mob.wither.break_block 2 0.7|眩晕=mob.ravager.stun 1 0.8–1.2|眩晕后咆哮=mob.ravager.roar 1 0.8–1.2|在袭击中获胜=mob.ravager.celebrate 1 0.8–1.2}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=劫掠兽现在会沿直线冲撞玩家，并撞穿途中的薄墙。;;劫掠兽受到致命伤害时，现在可能再次冲撞。;;由掠夺者骑乘的劫掠兽现在可以作为头领出现。}}

## 你知道吗

- 劫掠兽撞上墙壁时播放的是[[凋灵]]破坏方块的音效，音高低于原版。
- 劫掠兽不属于灾厄村民，因此名为“Johnny”的[[卫道士]]会攻击它。

## 画廊

{{gallery|mob:ravager:gore@0.25=低头刨地的劫掠兽|stage:encounter_march=带领行军的劫掠兽骑士|height=160}}

## 参见

- {{EntityLink|掠夺者}}
- {{EntityLink|僵尸骑士}}
- [[行军]]
- [[头领]]

## 导航

{{Navbox|mobs}}
