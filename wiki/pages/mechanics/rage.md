---
title: 狂暴
category: 生物机制, 游戏内容
alias: Rage, 狂暴生物
brief: 部分亡灵生物转化为更强形态的机制
icon: mob:zombie_raged
---
{{for|怪物受到致命伤害后的其他状态|死而复生}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

{{thumb|stage:rage_kinds|五种亡灵生物与它们的狂暴形态|width=300}}

**狂暴（Rage）**是指[[僵尸]]、[[尸壳]]、[[极寒之噬]]、[[溺尸]]和[[骷髅]]转化为狂暴生物的机制。

## 狂暴生物

能够狂暴的生物各有一种狂暴形态。下表列出普通难度下的属性，箭头左侧为狂暴前的数值：

| 狂暴前 | 狂暴生物 | 最大生命值 | 近战攻击伤害 | 移动速度 |
|---|---|---|---|---|
| {{EntityLink|僵尸}} | {{EntityLink|狂暴僵尸}} | {{zombie:components/minecraft:health/max}}→{{zombie_raged:components/minecraft:health/max}} | {{zombie:components/minecraft:attack/damage}}→{{zombie_raged:components/minecraft:attack/damage}} | {{zombie:component_groups/minecraft:zombie_adult/minecraft:movement/value}}→{{zombie_raged:component_groups/resurge:zombie_raged_adult/minecraft:movement/value}} |
| {{EntityLink|尸壳}} | {{EntityLink|狂暴尸壳}} | {{husk:components/minecraft:health/max}}→{{husk_raged:components/minecraft:health/max}} | {{husk:component_groups/resurge:out_biome_property/minecraft:attack/damage}}→{{husk_raged:component_groups/resurge:out_biome_property/minecraft:attack/damage}}<br>沙漠和沙滩：{{husk:component_groups/resurge:in_biome_property/minecraft:attack/damage}}→{{husk_raged:component_groups/resurge:in_biome_property/minecraft:attack/damage}} | {{husk:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}→{{husk_raged:component_groups/resurge:dry_movement_adult/minecraft:movement/value}} |
| {{EntityLink|极寒之噬}} | {{EntityLink|狂暴极寒之噬}} | {{frostbite:components/minecraft:health/max}}→{{frostbite_raged:components/minecraft:health/max}} | {{frostbite:component_groups/minecraft:melee_mode/minecraft:attack/damage}}→{{frostbite_raged:components/minecraft:attack/damage}} | {{frostbite:components/minecraft:movement/value}}→{{frostbite_raged:component_groups/resurge:frostbite_raged_adult/minecraft:movement/value}} |
| {{EntityLink|溺尸}} | {{EntityLink|狂暴溺尸}} | {{drowned:components/minecraft:health/max}}→{{drowned_raged:components/minecraft:health/max}} | {{drowned:component_groups/resurge:dry_property/minecraft:attack/damage}}→{{drowned_raged:component_groups/resurge:dry_property/minecraft:attack/damage}}<br>水中或雨中：{{drowned:component_groups/resurge:wet_property/minecraft:attack/damage}}→{{drowned_raged:component_groups/resurge:wet_property/minecraft:attack/damage}} | {{drowned:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}→{{drowned_raged:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}<br>水中或雨中：{{drowned:component_groups/resurge:wet_movement_adult/minecraft:movement/value}}→{{drowned_raged:component_groups/resurge:wet_movement_adult/minecraft:movement/value}} |
| {{EntityLink|骷髅}} | {{EntityLink|狂暴骷髅}} | {{skeleton:components/minecraft:health/max}}→{{skeleton_raged:components/minecraft:health/max}} | {{skeleton:component_groups/resurge:normal_melee_mode/minecraft:attack/damage}}→{{skeleton_raged:component_groups/resurge:normal_melee_mode/minecraft:attack/damage}} | {{skeleton:components/minecraft:movement/value}}→{{skeleton_raged:components/minecraft:movement/value}} |

[[僵尸村民]]、[[流浪者]]、[[沼骸]]和[[焦骷髅]]不会狂暴。

## 触发

以下情况下，生物会转化为对应的狂暴生物。转化后的狂暴生物保留原有的[[mcw:盔甲|盔甲]]、手持物品和成幼形态。

### 致命伤害
{{main|死而复生}}

生物受到[[mcw:伤害|致命伤害]]时有概率触发[[死而复生]]，使该次伤害不生效。概率由[[月亮等级]]决定：

{{Moon table|触发死而复生的概率=pct config:rebirth/chance}}

触发后，僵尸、尸壳、溺尸和骷髅有{{pct config:rebirth/rage_share}}的概率狂暴，其余情况下进入逝者不休或死门状态。极寒之噬会先将自身封入冰中，若冰在{{config:frostbite/seal_seconds}}秒内没有被破坏，则必定狂暴。

[[魂月]]期间，死而复生必定触发，狂暴在其中所占的比例不变。[[mcw:虚空|虚空]]伤害、[[mcw:命令|命令]]和[[断生之刃]]的[[mcw:近战攻击|近战攻击]]不会触发死而复生。

### 满月和血月

{{thumb|stage:rage_moon|满月夜晚逐渐狂暴的亡灵生物|width=300}}

在[[满月]]和[[血月]]的夜晚，即[[mcw:昼夜更替|游戏时间]]13000至23000之间，三个维度中所有能够狂暴的生物都会受到影响。受到影响的生物开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻狂暴。在当晚稍后生成的生物同样如此。

以下生物不受满月和血月影响：

- 处于[[逝者不休]]或死门状态的生物。
- 封在冰中的极寒之噬。
- 正在[[mcw:骑乘|骑乘]]其他生物的生物。
- [[头领]]。

[[月亮等级]]不会超过世界经过的天数，因此新世界第一天夜晚的满月不会使生物狂暴。

### 逝者不休的信号

{{thumb|stage:rage_signal|逝者不休的僵尸使周围的同类狂暴}}

处于逝者不休状态的僵尸、尸壳和溺尸会不断向半径{{zombie:component_groups/resurge:send_event/minecraft:behavior.send_event/event_choices/0/max_activation_range}}格内的同类发出信号，直至死亡。未狂暴的僵尸、尸壳、极寒之噬和溺尸每收到一次信号，有{{weight zombie:events/resurge:random_rage/randomize 1}}的概率狂暴。

骷髅不会受到信号影响，处于死门状态的骷髅也不会发出信号。

### 闪电

骷髅被[[mcw:闪电束|闪电]]击中时不会受到伤害，而是立即转化为狂暴骷髅。此机制对其他生物无效。

### 直接生成

狂暴生物也会自然生成，条件见各生物的条目。此外，[[墓地]]中的部分[[墓碑]]会生成狂暴僵尸。

## 狂暴形态

除各自的能力外，狂暴生物具有以下共同特征：

- 狂暴僵尸、狂暴尸壳、狂暴极寒之噬和狂暴溺尸受到的伤害减少，在追踪目标时会进入[[猎杀]]状态，并能够更快地[[挖掘]]和[[搭建]]。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]，并可能掉落能量核心等特有的物品。
- 不会再次触发死而复生。
- 受到玩家攻击后，半径{{zombie_raged:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的同类会将该玩家视为目标。

在满月和血月的夜晚，任何狂暴生物死亡时都有{{pct loot specials/moon_loot:pools/0/conditions/0/chance}}的概率额外掉落[[月之石]]、[[月亮碎片]]或[[月神恩赐]]。

狂暴生物死亡时，若半径{{config:soul/range}}格内有玩家，则有{{pct config:soul/chance}}的概率掉落1个[[残魂]]。因满月或血月而狂暴的生物不会掉落残魂。

## 恢复

因满月或血月而狂暴的生物在天亮后恢复，每只生物在{{config:moon_rage_seconds}}秒内的随机时刻转化为原来的生物，并保留装备。以其他方式产生的狂暴生物不会恢复。

| 来源 | 天亮后恢复 | 掉落残魂 |
|---|---|---|
| 满月或血月 | 是 | 否 |
| 致命伤害 | 否 | 是 |
| 逝者不休的信号 | 否 | 是 |
| 闪电 | 否 | 是 |
| 自然生成、墓碑 | 否 | 是 |

## 历史

{{HistoryTable|0.1.1=加入了狂暴僵尸。僵尸在满月时狂暴，受到攻击时也有概率狂暴。
|0.1.4=僵尸受到攻击时狂暴的概率现在由月相决定。;;狂暴僵尸现在有概率在满月结束后恢复。
|0.1.8=加入了狂暴尸壳和狂暴溺尸。
|0.2.3=将溺尸在满月夜晚狂暴的概率由100%降低至50%。
|0.2.9=加入了狂暴骷髅，骷髅被闪电击中时会狂暴。;;将溺尸在满月夜晚狂暴的概率由50%提高至75%。
|0.3.0=生物不再因受到攻击而狂暴，改为在受到致命伤害时有概率狂暴。;;满月时的狂暴和恢复现在发生在30秒内的随机时刻。;;现在只有因满月而狂暴的生物会恢复，且必定恢复。
|0.4.0=加入了狂暴极寒之噬。;;血月现在也会使生物狂暴。;;将狂暴生物在满月夜晚掉落月之石等物品的概率由10%提高至25%，血月夜晚同样会掉落。}}

## 画廊

{{gallery|mob:zombie_raged=狂暴僵尸|mob:husk_raged=狂暴尸壳|mob:frostbite_raged=狂暴极寒之噬|mob:drowned_raged=狂暴溺尸|mob:skeleton_raged:bow=狂暴骷髅}}

## 参见

- [[死而复生]]
- [[猎杀]]
- [[月亮等级]]
- [[亡灵生物]]

## 导航

{{Navbox|features}}
