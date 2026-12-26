---
title: 嘎枝
category: 实体, 敌对生物
alias: Creaking
brief: 由嘎枝之心生成的敌对生物
almanac: 看着它，它就不动，打它没有用。找到长着心的那棵树，把心挖掉。旁边的树里会再长出一颗，也要挖掉。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|speed=被观察时：0<br>未被观察时：0.4
|spawn=由[[嘎枝之心]]在夜间生成，{{slink||生成}}}}

**嘎枝（Creaking）**是一种由[[嘎枝之心]]生成的[[敌对生物]]，被玩家观察时无法移动或攻击。嘎枝之心在夜间被破坏后，附近的[[苍白橡木原木]]可能变为新的嘎枝之心。

## 生成

### 嘎枝之心

嘎枝之心位于[[mcw:苍白之园|苍白之园]]的部分[[mcw:树|苍白橡树]]中。夜间或[[mcw:雷暴|雷暴]]时，激活的嘎枝之心会在周围生成一只与其绑定的嘎枝。嘎枝之心的两端需要与同一方向的苍白橡木原木相连才能激活。

{{thumb|stage:creaking_heart|嵌有嘎枝之心的苍白橡树和它生成的嘎枝}}

### 头领
{{main|头领}}

嘎枝可以作为[[头领]]出现，每次2只，多名玩家聚集在一起时数量可能增加：

- 玩家于深夜独自位于地表，且周围没有其他玩家时，可能发生由[[末影人]]组成的[[遭遇]]“低语”，由嘎枝带领。
- [[血月]]的最后一次来袭由随机的一组头领带领，嘎枝是其中之一。

## 变种

### 作为头领的嘎枝

作为头领出现的嘎枝没有绑定嘎枝之心，与由嘎枝之心生成的嘎枝有以下差别：

| | 由嘎枝之心生成 | 作为头领出现 |
|---|---|---|
| 受到的伤害 | 免疫除[[mcw:虚空|虚空]]和[[mcw:命令|命令]]以外的伤害 | 正常受到伤害，[[mcw:生命值|生命值]]为{{hp|@:components/minecraft:health/max}} |
| 杀死的方式 | 破坏所绑定的嘎枝之心 | 造成任意伤害 |
| 初始状态 | 失活，被玩家观察后激活 | 激活 |
| 活动范围 | 所绑定的嘎枝之心附近 | 不受限制 |
| 死亡时掉落 | 无 | {{config:raid/captain_debris}}个[[月亮碎片]] |

血月期间，这两种嘎枝均获得[[速度]]I。

## 掉落物

嘎枝死亡时不会掉落物品或[[mcw:经验|经验]]。作为头领的嘎枝受到致命伤害时，掉落{{config:raid/captain_debris}}个月亮碎片。夜间被玩家直接杀死的嘎枝还有概率额外掉落1个月亮碎片。

## 行为

### 攻击

激活的嘎枝会追赶并攻击玩家，每次[[mcw:近战攻击|近战攻击]]在普通难度下造成{{hp|@:components/minecraft:attack/damage}}伤害，两次攻击之间间隔{{@:component_groups/minecraft:hostile_unobserved/minecraft:behavior.melee_box_attack/cooldown_time}}秒。嘎枝不会攻击其他生物。

未激活的嘎枝被{{@:component_groups/minecraft:neutral/minecraft:looked_at/search_radius}}格内的玩家观察时会被激活。

### 被玩家观察

激活的嘎枝被{{@:component_groups/minecraft:hostile/minecraft:looked_at/search_radius}}格内的玩家观察时，不能移动、转身、攻击或被推动。嘎枝位于玩家[[mcw:视角|视线]]两侧各60°以内且没有被遮挡时，视为正在被观察。[[玻璃]]等透明方块不会遮挡视线。

戴有[[mcw:雕刻南瓜|雕刻南瓜]]的玩家不会使嘎枝停止移动。

### 移动与抗性

嘎枝可以直接走上1格高的方块。嘎枝免疫[[mcw:冰冻|冰冻]]。[[mcw:灾厄村民|灾厄村民]]会远离8格内的嘎枝。

### 嘎枝之心的转移

{{thumb|stage:creaking_reroot|嘎枝之心被破坏后，光点流向另一根苍白橡木原木}}

玩家在夜间破坏嘎枝之心后，附近的一块苍白橡木原木有概率变为新的嘎枝之心。概率取决于当晚的[[月亮|月亮等级]]：

{{Moon table|变为新嘎枝之心的概率=pct config:creaking/reroot_chance}}

新的位置从被破坏的嘎枝之心周围{{config:creaking/range}}格的立方体范围内随机选取，需要满足以下条件：

- 与原位置的距离不小于2格。
- 原木的两端与其他苍白橡木原木相连，且连接的方向与该原木的朝向一致。

选定后，橙色光点会从原位置流向该原木，并在其周围聚集。{{convert|config:creaking/reroot_ticks}}后，该原木变为嘎枝之心，朝向保持不变。如果该原木在此之前被破坏，则不会产生新的嘎枝之心。范围内没有符合条件的原木时，也不会产生新的嘎枝之心。

新的嘎枝之心与自然生成的相同，可以生成嘎枝；在夜间被破坏时，会再次进行判定。原嘎枝之心所绑定的嘎枝仍会消失，不会与新的嘎枝之心绑定。

玩家以外的原因破坏嘎枝之心时，例如[[mcw:爆炸|爆炸]]，不会触发转移。白天破坏嘎枝之心同样不会触发转移。

## 音效

{{Sound table|空闲时随机播放=mob.creaking.ambient 1 1|被激活=mob.creaking.activate 1 1|失活=mob.creaking.deactivate 1 1|攻击=mob.creaking.attack 1 1|被观察而停止移动=mob.creaking.freeze 1 1|恢复移动=mob.creaking.unfreeze 1 1|移动=mob.creaking.step 0.8 1|生成=mob.creaking.spawn 1 1|死亡=mob.creaking.death 1 1|方块/嘎枝之心正在转移=block.creaking_heart.trail 2 1|方块/嘎枝之心完成转移=block.creaking_heart.spawn_mob 2 1|方块/正在变化的原木被破坏=mob.creaking.death 1 1}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=夜间破坏嘎枝之心后，附近的苍白橡木原木现在可能变为新的嘎枝之心。;;嘎枝现在会作为头领出现。}}

## 你知道吗

- 玩家放置的苍白橡木原木同样可以变为嘎枝之心。
- 作为头领的嘎枝只有{{hp|1}}生命值，是生命值最低的头领。

## 画廊

{{gallery|mob:creaking=嘎枝|stage:creaking_heart=苍白橡树旁的嘎枝|stage:creaking_reroot=嘎枝之心的转移|block:creaking_heart=嘎枝之心}}

## 参见

- {{EntityLink|末影人}}
- [[头领]]
- [[遭遇]]

## 导航

{{Navbox|mobs}}
