---
title: 苦力怕
category: 实体, 敌对生物
alias: Creeper, 闪电苦力怕#闪电苦力怕, Charged Creeper
brief: 会在玩家背后接近并炸开墙壁的敌对生物
almanac: 草一下子长高的地方，它走过。它躲在高草里，从外面看不见，绕开走，或者把草割掉。倒下时它会自己点着引线，再补一下，来不及就跑。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=普通:mob:creeper;闪电:mob:creeper:charged
|damage=<b>爆炸威力：</b><br>普通：{{@:component_groups/minecraft:exploding/minecraft:explode/power}}<br>闪电苦力怕：{{@:component_groups/minecraft:charged_exploding/minecraft:explode/power}}
|second=点燃自身并爆炸}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**苦力怕（Creeper）**是一种会接近玩家并[[mcw:爆炸|爆炸]]的[[敌对生物]]。它被玩家注视时会停止移动，玩家移开视线后会加速接近，无法接近玩家时会炸开阻挡的墙壁。

## 生成

### 自然生成

| 生物群系 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| [[mcw:主世界|主世界]]大部分生物群系（[[mcw:硫黄洞穴|硫黄洞穴]]除外） | 100 | 1 | 0–7 |
| [[mcw:硫黄洞穴|硫黄洞穴]] | 50 | 2 | 0–7 |

苦力怕在地表和地下均可生成，[[mcw:难度|和平难度]]下不会生成。

### 来袭
{{main|月亮活动|遭遇}}

苦力怕会在[[血月]]和[[魂月]]的来袭中出现。玩家在夜间处于高处时，可能遇到由[[幻翼]]和苦力怕组成的[[空袭]]。

## 变种

### 闪电苦力怕

{{thumb|mob:creeper:charged|闪电苦力怕|width=140}}

苦力怕被[[mcw:闪电束|闪电]]击中后会变为**闪电苦力怕（Charged Creeper）**，且不会受到闪电的伤害。闪电苦力怕的爆炸威力为{{@:component_groups/minecraft:charged_exploding/minecraft:explode/power}}，是普通苦力怕的2倍，其余行为与普通苦力怕相同，包括炸墙和第二条命。

## 掉落物

<div class="loot"><div class="table-wrap"><table class="wikitable">
<thead><tr><th rowspan="3">物品</th><th colspan="12">数量范围 / 掉落概率 / 平均数量</th></tr>
<tr><th colspan="3">无抢夺</th><th colspan="3">抢夺I</th><th colspan="3">抢夺II</th><th colspan="3">抢夺III</th></tr>
<tr><th>范围</th><th>概率</th><th>平均</th><th>范围</th><th>概率</th><th>平均</th><th>范围</th><th>概率</th><th>平均</th><th>范围</th><th>概率</th><th>平均</th></tr></thead>
<tbody><tr><td>{{ItemLink|火药}}</td><td>0–2</td><td>66.67%</td><td>1.00</td><td>0–3</td><td>66.67%</td><td>1.33</td><td>0–4</td><td>66.67%</td><td>1.67</td><td>0–5</td><td>66.67%</td><td>2.00</td></tr>
<tr><td>[[mcw:音乐唱片|音乐唱片]]<sup>[A][B]</sup></td><td>1</td><td>100.00%</td><td>1.00</td><td>1</td><td>100.00%</td><td>1.00</td><td>1</td><td>100.00%</td><td>1.00</td><td>1</td><td>100.00%</td><td>1.00</td></tr></tbody></table></div>
<ol class="refs alpha"><li>仅当被[[骷髅]]、[[流浪者]]、[[沼骸]]或[[焦骷髅]]杀死时。</li><li>下列之一：13、Cat、Blocks、Chirp、Far、Mall、Mellohi、Stal、Strad、Ward、11、Wait，概率相同。</li></ol></div>

苦力怕在夜间被玩家杀死时还可能掉落[[月亮碎片]]。因爆炸而消失的苦力怕不掉落任何物品。

### 经验值

苦力怕被玩家杀死时掉落{{xp|5}}经验。

## 行为

### 攻击

苦力怕会追踪可以看见的玩家。与玩家的距离缩短至{{@:components/minecraft:target_nearby_sensor/inside_range}}格以内时，苦力怕会点燃自身，{{@:component_groups/minecraft:exploding/minecraft:explode/fuse_length}}秒后爆炸，爆炸威力为{{@:component_groups/minecraft:exploding/minecraft:explode/power}}。若玩家在此期间离开至{{@:components/minecraft:target_nearby_sensor/outside_range}}格以外，或离开苦力怕的视线，则苦力怕取消爆炸。

当游戏规则{{gamerule|mobGriefing}}为`false`时，苦力怕的爆炸不会破坏方块。

苦力怕会躲避{{@:components/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格内的[[猫]]和[[豹猫]]。玩家对苦力怕使用[[打火石]]可以将其强制点燃，被强制点燃的苦力怕不会取消爆炸。

### 注视

{{thumb|stage:creeper_stare|玩家注视前方的苦力怕时，另一只苦力怕从侧面接近}}

苦力怕看见16格内的玩家时，会根据玩家的视线改变移动方式：

- 与玩家相距4格以上，且处于玩家视线方向约45°以内时，苦力怕会停止移动，最长持续{{config:creeper/patience_seconds/4}}秒。
- 玩家注视苦力怕超过该时间后，苦力怕获得速度III并继续接近。
- 玩家没有注视苦力怕，或两者相距不足4格时，苦力怕获得速度II。

玩家移开视线后，注视的时间重新计算。[[血月]]期间，苦力怕被注视时不会停止移动，而是直接以速度III接近。

### 炸墙

{{thumb|stage:creeper_breach|在墙外准备爆炸的苦力怕，另一只在后方等待}}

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

苦力怕受到[[mcw:伤害|致命伤害]]时，有一定概率不死亡，而是将[[mcw:生命值|生命值]]变为1并立即点燃自身，{{@:component_groups/minecraft:forced_exploding/minecraft:explode/fuse_length}}秒后爆炸：

{{Moon table|概率=pct config:creeper/last_fuse_chance}}

[[魂月]]期间必定触发。以这种方式点燃的苦力怕不会因玩家远离而取消爆炸，在爆炸之前将其杀死可以阻止爆炸，此时苦力怕可能掉落[[残魂]]。已经爆炸的苦力怕不会掉落残魂。

### 月亮活动

血月期间，苦力怕获得速度I。[[金月]]期间，苦力怕有机会成为镀金怪物。

## 音效

{{Sound table|受伤=mob.creeper.say 1.0 0.8–1.2|死亡=mob.creeper.death 1.0 0.8–1.2|即将爆炸=mob.creeper.fuse 1.0 0.5|爆炸=random.explode 1.0 1.0}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=苦力怕现在被玩家注视时会停止移动，未被注视时会加速。;;苦力怕现在会炸开阻挡在它与玩家之间的墙壁。;;苦力怕点燃后，附近的亡灵生物现在会避让。;;苦力怕受到致命伤害时现在可能点燃自身。}}

## 你知道吗

- 判定注视时只计算视线方向，不需要准星对准苦力怕。
- 苦力怕炸墙前只检查墙壁最外侧的一个方块，不考虑墙壁的厚度。

## 画廊

{{gallery|mob:creeper=苦力怕|stage:creeper_hole=墙壁被炸开后进入房屋的苦力怕|height=160}}

## 参见

- {{EntityLink|幻翼}}
- {{ItemLink|爆破护符}}
- [[空袭]]

## 导航

{{Navbox|mobs}}
