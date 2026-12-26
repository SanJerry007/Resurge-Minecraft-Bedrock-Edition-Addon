---
title: 苦力怕
category: 实体, 敌对生物
alias: Creeper, 闪电苦力怕#闪电苦力怕, Charged Creeper
brief: 藏身于高草丛并会炸开墙壁的敌对生物
almanac: 草一下子长高的地方，它走过。它躲在高草里，从外面看不见，绕开走，或者把草割掉。倒下时它有时会自己点着引线，再补一下，来不及就跑。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=普通:mob:creeper;闪电:mob:creeper:charged
|damage=<b>爆炸威力：</b><br>普通：{{@:component_groups/minecraft:exploding/minecraft:explode/power}}<br>闪电苦力怕：{{@:component_groups/minecraft:charged_exploding/minecraft:explode/power}}
|second=倒地后点燃自身}}

**苦力怕（Creeper）**是一种会接近玩家并[[mcw:爆炸|爆炸]]的[[敌对生物]]。它经过的草地会长出[[mcw:高草丛|高草丛]]，它在高草丛中不可见；受到[[mcw:伤害|致命伤害]]时，它可能倒在地上并点燃自身。

## 生成

### 自然生成

| 生物群系 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| [[mcw:主世界|主世界]]大部分生物群系（[[mcw:硫黄洞穴|硫黄洞穴]]除外） | 100 | 1 | 0–7 |
| [[mcw:硫黄洞穴|硫黄洞穴]] | 50 | 2 | 0–7 |

苦力怕在地表和地下均可生成，[[mcw:难度|和平难度]]下不会生成。

### 月亮活动
{{main|月亮活动}}

[[血月]]的来袭者中可能包括苦力怕。在血月和[[日蚀]]的夜晚，主世界中的苦力怕获得持续至夜晚结束的[[速度]]I效果。

## 变种

### 闪电苦力怕

{{thumb|mob:creeper:charged|闪电苦力怕|width=140}}

苦力怕被[[mcw:闪电束|闪电]]击中后会变为**闪电苦力怕（Charged Creeper）**，且不会受到闪电的伤害。闪电苦力怕的爆炸威力为{{@:component_groups/minecraft:charged_exploding/minecraft:explode/power}}，是普通苦力怕的2倍，其余行为与普通苦力怕相同，包括藏身、炸墙和第二条命。

## 掉落物

<div class="loot"><div class="table-wrap"><table class="wikitable">
<thead><tr><th rowspan="3">物品</th><th colspan="12">数量范围 / 掉落概率 / 平均数量</th></tr>
<tr><th colspan="3">无抢夺</th><th colspan="3">抢夺I</th><th colspan="3">抢夺II</th><th colspan="3">抢夺III</th></tr>
<tr><th>范围</th><th>概率</th><th>平均</th><th>范围</th><th>概率</th><th>平均</th><th>范围</th><th>概率</th><th>平均</th><th>范围</th><th>概率</th><th>平均</th></tr></thead>
<tbody><tr><td>{{ItemLink|火药}}</td><td>0–2</td><td>66.67%</td><td>1.00</td><td>0–3</td><td>66.67%</td><td>1.33</td><td>0–4</td><td>66.67%</td><td>1.67</td><td>0–5</td><td>66.67%</td><td>2.00</td></tr>
<tr><td>[[mcw:音乐唱片|音乐唱片]]<sup>[A][B]</sup></td><td>1</td><td>100%</td><td>1.00</td><td>1</td><td>100%</td><td>1.00</td><td>1</td><td>100%</td><td>1.00</td><td>1</td><td>100%</td><td>1.00</td></tr></tbody></table></div>
<ol class="refs alpha"><li>仅当被[[骷髅]]、[[流浪者]]、[[沼骸]]或[[焦骷髅]]杀死时。</li><li>下列之一：13、Cat、Blocks、Chirp、Far、Mall、Mellohi、Stal、Strad、Ward、11、Wait，概率相同。</li></ol></div>

苦力怕在夜间被玩家杀死时还可能掉落[[月亮碎片]]。因爆炸而消失的苦力怕不掉落任何物品。

### 经验值

苦力怕被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]。

## 行为

### 攻击

苦力怕会追踪可以看见的玩家。与玩家的距离缩短至{{@:components/minecraft:target_nearby_sensor/inside_range}}格以内时，苦力怕会点燃自身，{{@:component_groups/minecraft:exploding/minecraft:explode/fuse_length}}秒后爆炸，爆炸威力为{{@:component_groups/minecraft:exploding/minecraft:explode/power}}。若玩家在此期间离开至{{@:components/minecraft:target_nearby_sensor/outside_range}}格以外，或离开苦力怕的视线，则苦力怕取消爆炸。

当[[mcw:游戏规则|游戏规则]]{{gamerule|mobGriefing}}为`false`时，苦力怕的爆炸不会破坏方块。

苦力怕会躲避{{@:components/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格内的[[猫]]和[[豹猫]]。玩家对苦力怕使用[[打火石]]可以将其强制点燃，被强制点燃的苦力怕不会取消爆炸。

### 高草丛

{{thumb|stage:creeper_grass|苦力怕经过的草地长出高草丛，最近经过的格子中仍是矮草丛|width=350}}

苦力怕在[[草方块]]上移动时，经过的格子会长出[[mcw:矮草丛|矮草丛]]，{{convert|20}}后变为高草丛。苦力怕静止不动时，它的脚下先长出高草丛，随后逐渐扩展至周围的草方块。草方块上方的两格都没有方块，或只有一丛矮草丛时，才能长出高草丛。

每只苦力怕能够维持的高草丛数量取决于[[月亮等级]]，超出时最早长出的一丛先消失：

{{Moon table|高草丛的数量=config:creeper/grass/cells}}

苦力怕死亡，或与所有玩家相距超过48格后，由它产生的高草丛继续保留{{config:creeper/grass/stay_seconds}}秒，随后恢复为原来的空气或矮草丛，不掉落物品。世界中最多同时存在{{config:creeper/grass/max}}丛由苦力怕产生的高草丛。当游戏规则{{gamerule|mobGriefing}}为`false`时，草地不会长出高草丛。

### 藏身

{{thumb|stage:creeper_lurk|从高草丛中走出并接近玩家的苦力怕}}

苦力怕站在高草丛或[[mcw:大型蕨|大型蕨]]中时不可见，自然生成的高草丛和大型蕨同样有效。看见玩家后，藏身的苦力怕停留在原地，直至玩家与其相距不超过{{config:creeper/lurk_distance}}格，才会走出并接近玩家。

离开高草丛或大型蕨，或所在的高草丛被破坏后，苦力怕立即现形。苦力怕受到伤害或被点燃时同样会现形，并且在此后的{{config:creeper/reveal_seconds}}秒内不会再次隐藏。

### 炸墙

{{thumb|stage:creeper_breach|在墙外准备爆炸的苦力怕，另一只在后方等待|width=350}}

苦力怕看不见24格内的玩家时，会寻找通往玩家的路径。对每名玩家，同一时间只有距离最近的一只苦力怕负责寻路和炸墙：

- 若存在通往玩家的路径，则附近的苦力怕都会沿该路径接近。
- 若路径被阻断，则负责炸墙的苦力怕移动至能够到达的最近位置，在符合条件时将自身点燃，炸开墙壁。
- 其余苦力怕在距离玩家不足9格时停止移动，等待墙壁被炸开。

负责炸墙的苦力怕每{{config:creeper/breach_seconds}}秒重新寻路一次。只有同时满足以下条件时，苦力怕才会炸墙：

- 与玩家的距离不超过{{config:creeper/breach_distance}}格，高度差不超过4格。
- 两者之间的第一个方块的[[mcw:硬度|硬度]]不超过{{config:creeper/breach_hardness}}。[[箱子]]等容器和无法破坏的方块不会成为炸墙的目标。
- 游戏规则{{gamerule|mobGriefing}}为`true`。

因炸墙而点燃的苦力怕不会取消爆炸。由于[[黑曜石]]的硬度为50，苦力怕不会尝试炸开黑曜石墙壁。

### 亡灵生物的避让

{{thumb|stage:creeper_retreat|在苦力怕点燃后散开的僵尸和骷髅|side=left}}

苦力怕点燃{{convert|10}}后，半径{{config:creeper/retreat}}格内的[[亡灵生物]]会向远离苦力怕的方向移动{{convert|18}}。无论苦力怕以何种方式点燃，亡灵生物都会避让。

### 第二条命
{{main|死而复生}}

{{thumb|stage:creeper_fallen|倒在地上、尚未点燃自身的苦力怕}}

苦力怕受到致命伤害时，有概率不死亡，而是倒在地上：

{{Moon table|触发概率=pct config:creeper/last_fuse_chance}}

苦力怕倒地时取消正在进行的爆炸，并在{{convert|config:second_life/still_ticks}}内静止不动，不发出声音，也不会受到伤害。随后它的[[mcw:生命值|生命值]]变为1，并在原地点燃自身，{{@:component_groups/minecraft:forced_exploding/minecraft:explode/fuse_length}}秒后爆炸。这次爆炸不会因玩家远离而取消，在爆炸之前将其杀死可以阻止爆炸。每只苦力怕只进行一次判定。无法取消爆炸的苦力怕受到致命伤害时直接死亡，包括被强制点燃、因炸墙而点燃的苦力怕，以及已经点燃的闪电苦力怕。

## 音效

{{Sound table|受伤=mob.creeper.say 1.0 0.8–1.2|死亡=mob.creeper.death 1.0 0.8–1.2|倒地=mob.creeper.death 1.0 1.0|即将爆炸=mob.creeper.fuse 1.0 0.5|爆炸=random.explode 1.0 1.0|方块/草地长出高草丛=dig.grass 0.5 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=苦力怕现在会使经过的草地长出高草丛，并在高草丛中隐藏。;;苦力怕现在会炸开阻挡在它与玩家之间的墙壁。;;苦力怕点燃后，附近的亡灵生物现在会避让。;;苦力怕受到致命伤害时，现在可能倒地并点燃自身。}}

## 你知道吗

- 在新月的日子，苦力怕不会使草地长出高草丛，但仍可以隐藏在自然生成的高草丛中。
- 苦力怕炸墙前只检查墙壁最外侧的一个方块，不考虑墙壁的厚度。

## 画廊

{{gallery|mob:creeper=苦力怕|mob:creeper:charged=闪电苦力怕|mob:creeper:fallen=倒地的苦力怕|stage:creeper_hole=墙壁被炸开后进入房屋的苦力怕|height=160}}

## 参见

- {{EntityLink|幻翼}}
- {{MoonLink|血月}}
- [[死而复生]]

## 导航

{{Navbox|mobs}}
