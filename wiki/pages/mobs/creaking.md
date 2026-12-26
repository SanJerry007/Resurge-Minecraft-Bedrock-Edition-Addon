---
title: 嘎枝
category: 实体, 敌对生物
alias: Creaking
brief: 由嘎枝之心生成的敌对生物
almanac: 看着它，它就不动，打它没有用。找到长着心的那棵树，把心挖掉。夜里挖掉以后，旁边的树里有时会再长出一颗，也要挖掉。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|speed=被观察时：0<br>未被观察时：{{@:component_groups/minecraft:mobile/minecraft:movement/value}}
|spawn=由[[嘎枝之心]]在夜间或[[mcw:雷暴|雷暴]]期间生成
|second=附近长出[[#新的嘎枝之心|新的嘎枝之心]]}}

**嘎枝（Creaking）**是一种由[[嘎枝之心]]生成的[[敌对生物]]，被玩家观察时不能移动或攻击。嘎枝之心在夜间被玩家破坏后，附近的苍白橡木中可能长出新的嘎枝之心。

## 生成

{{thumb|stage:creaking_heart|苍白橡树中的嘎枝之心，以及它生成的嘎枝|width=300}}

嘎枝之心位于[[mcw:苍白之园|苍白之园]]的部分[[mcw:树|苍白橡树]]中，两端都与同一方向的[[mcw:原木|苍白橡木原木]]相连时才能激活。在夜间或[[mcw:雷暴|雷暴]]期间，激活的嘎枝之心会在周围生成一只与其绑定的嘎枝。

与嘎枝之心绑定的嘎枝在以下情况下消失：

- 嘎枝之心被破坏。
- 夜晚结束。
- 与嘎枝之心的距离超过34格。

被[[命名牌]]命名的嘎枝不会因为后两种情况消失。

## 掉落物

由嘎枝之心生成的嘎枝不会掉落物品或[[mcw:经验|经验]]。

## 行为

### 被玩家观察

{{thumb|stage:creaking_watch|被玩家观察的嘎枝停在原地|width=300}}

嘎枝起初不会攻击玩家，被{{@:component_groups/minecraft:neutral/minecraft:looked_at/search_radius}}格内的玩家观察后激活，开始追赶该玩家。激活的嘎枝每次[[mcw:近战攻击|近战攻击]]在普通难度下造成{{hp|@:components/minecraft:attack/damage}}伤害，两次攻击之间间隔{{@:component_groups/minecraft:hostile_unobserved/minecraft:behavior.melee_box_attack/cooldown_time}}秒。

激活的嘎枝被{{@:component_groups/minecraft:hostile/minecraft:looked_at/search_radius}}格内的玩家观察时，不能移动、转身、攻击或被推动。嘎枝位于玩家视线两侧各60°以内，且没有被不透明的方块遮挡时，视为正在被观察。戴有[[mcw:雕刻南瓜|雕刻南瓜]]的玩家不会使激活的嘎枝停止移动。

### 免疫伤害

与嘎枝之心绑定的嘎枝只会受到[[mcw:虚空|虚空]]和[[mcw:命令|命令]]造成的伤害，破坏其绑定的嘎枝之心才能将其消灭。玩家攻击嘎枝时，嘎枝与嘎枝之心之间会出现[[mcw:粒子|粒子]]，指示嘎枝之心的位置。通过[[刷怪蛋]]或命令生成的嘎枝没有绑定嘎枝之心，会正常受到伤害。

### 新的嘎枝之心

{{thumb|stage:creaking_reroot|嘎枝之心被破坏后，铁锈色的尘土流向另一棵树的原木|width=300}}

玩家在夜间破坏嘎枝之心后，附近的一根苍白橡木原木中有概率长出新的嘎枝之心：

{{Moon table|触发概率=pct config:creaking/reroot_chance}}

该原木从符合以下条件的苍白橡木原木中随机选取：

- 东西和南北方向上与原嘎枝之心相距不超过{{config:creaking/range}}格，低于原嘎枝之心不超过{{config:creaking/range}}格，高于原嘎枝之心不超过{{config:creaking/height}}格。
- 与原嘎枝之心的距离不小于2格。
- 沿其自身的朝向，两端紧邻的方块都是苍白橡木原木。

铁锈色的尘土从原嘎枝之心的位置流向该原木，原木周围每秒扬起一次尘土，并发出嘎枝之心的声音。{{convert|config:creaking/reroot_ticks}}后，该原木变为嘎枝之心，朝向保持不变。若该原木在此之前被破坏，则不会长出新的嘎枝之心。

新的嘎枝之心同样可以生成嘎枝。

以下情况下，附近不会长出新的嘎枝之心：

- 被破坏的嘎枝之心不是随苍白之园生成的，例如由玩家放置，或是后来长出的。
- 嘎枝之心在白天被破坏，或被玩家以外的来源破坏，例如[[mcw:爆炸|爆炸]]。
- 附近没有符合条件的苍白橡木原木。
- 游戏规则{{gamerule|mobGriefing}}为`false`。

### 月亮活动
{{main|月亮活动}}

在[[血月]]和[[日蚀]]的夜晚，[[mcw:主世界|主世界]]中的嘎枝获得持续至夜晚结束的[[速度]]I效果。

## 音效

{{Sound table|空闲时随机播放=mob.creaking.ambient 1.0 1.0|被激活=mob.creaking.activate 1.0 1.0|失去目标=mob.creaking.deactivate 1.0 1.0|攻击=mob.creaking.attack 1.0 1.0|被观察而停止移动=mob.creaking.freeze 1.0 1.0|恢复移动=mob.creaking.unfreeze 1.0 1.0|移动=mob.creaking.step 0.8 1.0|由嘎枝之心生成=mob.creaking.spawn 1.0 1.0|死亡=mob.creaking.death 1.0 1.0|方块/原木正在变为嘎枝之心=block.creaking_heart.ambient 2.0 0.7|方块/原木周围扬起尘土=block.creaking_heart.trail 2.0 0.7|方块/原木变为嘎枝之心=block.creaking_heart.spawn_mob 2.0 0.7|方块/原木在变为嘎枝之心前被破坏=mob.creaking.death 2.0 0.7}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=玩家在夜间破坏嘎枝之心后，附近的苍白橡木原木中现在可能长出新的嘎枝之心。}}

## 你知道吗

- 由玩家放置的苍白橡木原木中同样可以长出嘎枝之心。
- [[mcw:灾厄村民|灾厄村民]]会远离8格内的嘎枝。

## 画廊

{{gallery|mob:creaking=嘎枝|block:creaking_heart=嘎枝之心|height=170}}

## 参见

- {{BlockLink|嘎枝之心}}
- {{EntityLink|旋风人}}
- [[死而复生]]

## 导航

{{Navbox|mobs}}
