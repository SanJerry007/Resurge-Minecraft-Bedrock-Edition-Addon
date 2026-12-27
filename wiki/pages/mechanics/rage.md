---
title: 狂暴
category: 生物机制, 游戏内容
alias: Rage, 狂暴生物
brief: 部分亡灵生物转化为更强形态的机制
icon: mob:zombie_raged
---
{{for|怪物受到致命伤害后的其他表现|死而复生}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

{{thumb|stage:rage_kinds|五种亡灵生物与它们的狂暴形态|width=300}}

**狂暴（Rage）**是[[僵尸]]、[[尸壳]]、[[极寒之噬]]、[[溺尸]]和[[骷髅]]转化为更强形态的机制。转化后的生物称为**狂暴生物**，具有更高的属性和额外的能力。

## 狂暴生物

能够狂暴的五种生物各有一种狂暴形态。下表列出成年个体在普通难度下的属性，箭头左侧为狂暴前的数值：

| 狂暴前 | 狂暴生物 | 最大生命值 | 近战攻击伤害 | 移动速度 |
|---|---|---|---|---|
| {{EntityLink|僵尸}} | {{EntityLink|狂暴僵尸}} | {{zombie:components/minecraft:health/max}}→{{zombie_raged:components/minecraft:health/max}} | {{zombie:components/minecraft:attack/damage}}→{{zombie_raged:components/minecraft:attack/damage}} | {{zombie:component_groups/minecraft:zombie_adult/minecraft:movement/value}}→{{zombie_raged:component_groups/resurge:zombie_raged_adult/minecraft:movement/value}} |
| {{EntityLink|尸壳}} | {{EntityLink|狂暴尸壳}} | {{husk:components/minecraft:health/max}}→{{husk_raged:components/minecraft:health/max}} | {{husk:component_groups/resurge:off_sand/minecraft:attack/damage}}→{{husk_raged:component_groups/resurge:off_sand/minecraft:attack/damage}}<br>沙子上：{{husk:component_groups/resurge:on_sand/minecraft:attack/damage}}→{{husk_raged:component_groups/resurge:on_sand/minecraft:attack/damage}} | {{husk:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}→{{husk_raged:component_groups/resurge:dry_movement_adult/minecraft:movement/value}} |
| {{EntityLink|极寒之噬}} | {{EntityLink|狂暴极寒之噬}} | {{frostbite:components/minecraft:health/max}}→{{frostbite_raged:components/minecraft:health/max}} | {{frostbite:component_groups/minecraft:melee_mode/minecraft:attack/damage}}→{{frostbite_raged:components/minecraft:attack/damage}} | {{frostbite:components/minecraft:movement/value}}→{{frostbite_raged:component_groups/resurge:frostbite_raged_adult/minecraft:movement/value}} |
| {{EntityLink|溺尸}} | {{EntityLink|狂暴溺尸}} | {{drowned:components/minecraft:health/max}}→{{drowned_raged:components/minecraft:health/max}} | {{drowned:component_groups/resurge:dry_property/minecraft:attack/damage}}→{{drowned_raged:component_groups/resurge:dry_property/minecraft:attack/damage}}<br>水中或雨中：{{drowned:component_groups/resurge:wet_property/minecraft:attack/damage}}→{{drowned_raged:component_groups/resurge:wet_property/minecraft:attack/damage}} | {{drowned:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}→{{drowned_raged:component_groups/resurge:dry_movement_adult/minecraft:movement/value}}<br>水中或雨中：{{drowned:component_groups/resurge:wet_movement_adult/minecraft:movement/value}}→{{drowned_raged:component_groups/resurge:wet_movement_adult/minecraft:movement/value}} |
| {{EntityLink|骷髅}} | {{EntityLink|狂暴骷髅}} | {{skeleton:components/minecraft:health/max}}→{{skeleton_raged:components/minecraft:health/max}} | {{skeleton:component_groups/resurge:normal_melee_mode/minecraft:attack/damage}}→{{skeleton_raged:component_groups/resurge:normal_melee_mode/minecraft:attack/damage}} | {{skeleton:components/minecraft:movement/value}}→{{skeleton_raged:components/minecraft:movement/value}} |

[[僵尸村民]]、[[流浪者]]、[[沼骸]]和[[焦骷髅]]不会狂暴。

### 共同特征

所有狂暴生物都具有以下特征：

- 刚转化的狂暴生物拥有全部生命值，并保留原有的[[mcw:盔甲|盔甲]]、手持物品和成幼形态。
- 受到[[mcw:伤害|致命伤害]]时直接死亡，不会触发[[死而复生]]。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]，并可能掉落能量核心等特有的物品。
- 在[[满月]]或[[血月]]的夜晚死亡时，有{{pct loot specials/moon_loot:pools/0/conditions/0/chance}}的概率额外掉落[[月之石]]、[[月亮碎片]]和[[月神恩赐]]中的一种，因[[mcw:虚空|虚空]]、[[mcw:命令|命令]]或来袭结束而死亡时除外。

### 能力

狂暴僵尸、狂暴尸壳、狂暴极寒之噬和狂暴溺尸在追踪目标时会进入[[猎杀]]状态，并能够[[挖掘]]硬度不超过{{config:tiers/raged/max_hardness}}的方块，例如石头和木板。未狂暴的僵尸、尸壳和极寒之噬只能挖掘硬度不超过{{config:tiers/normal/max_hardness}}的方块，溺尸则不会挖掘。

除此之外，狂暴生物的能力还有以下变化：

- 狂暴尸壳站在[[沙子]]上时，使{{husk_raged:component_groups/resurge:on_sand/minecraft:mob_effect/effect_range}}格内的攻击目标虚弱{{husk_raged:component_groups/resurge:on_sand/minecraft:mob_effect/effect_time}}秒，尸壳为{{husk:component_groups/resurge:on_sand/minecraft:mob_effect/effect_range}}格和{{husk:component_groups/resurge:on_sand/minecraft:mob_effect/effect_time}}秒。
- 狂暴极寒之噬冻结{{config:frostbite/path_radius/1}}格内的水面，极寒之噬为{{config:frostbite/path_radius/0}}格。
- 狂暴溺尸投掷的三叉戟会引来闪电。
- 狂暴骷髅会周期性地充能，充能期间不受多数攻击的伤害，并反击攻击者。

## 触发

生物在以下情况下会狂暴，转化为对应的狂暴生物：

| 触发方式 | 受影响的生物 | 概率 | 夜晚结束后恢复 |
|---|---|---|---|
| [[#致命伤害|受到致命伤害]] | 五种生物 | 由[[月亮等级]]决定 | {{tc|no|否}} |
| [[#满月和血月|满月或血月的夜晚]] | 五种生物 | 必定 | {{tc|yes|是}} |
| [[#逝者不休的召唤|逝者不休的召唤]] | 僵尸、尸壳、极寒之噬、溺尸 | 必定 | {{tc|no|否}} |
| [[#闪电|被闪电击中]] | 骷髅 | 必定 | {{tc|no|否}} |

生物狂暴时发出低沉的吼声，身上落下铁锈色的尘土。

[[头领]]在任何情况下都不会狂暴。

除此之外，狂暴生物也会自然生成，条件见各生物的条目。[[墓地]]的部分[[墓碑]]下埋有狂暴僵尸。

### 致命伤害
{{main|死而复生}}

能够狂暴的生物受到致命伤害时，有概率触发死而复生，使该次伤害不生效：

{{Moon table|触发死而复生的概率=pct config:rebirth/chance}}

触发后，僵尸、尸壳、溺尸和骷髅先倒在地上，起身时有{{pct config:rebirth/rage_share}}的概率狂暴，其余情况下进入[[逝者不休]]或[[死门]]状态。极寒之噬将自身封入[[浮冰]]中，浮冰在{{config:frostbite/seal_seconds}}秒内没有被破坏时必定狂暴。

[[mcw:虚空|虚空]]伤害、[[mcw:命令|命令]]和使用[[割耳刀]]进行的[[mcw:近战攻击|近战攻击]]不会触发死而复生，因此不会使生物狂暴。

### 满月和血月

{{thumb|stage:rage_moon|满月夜晚逐渐狂暴的亡灵生物|width=300}}

在满月和血月的夜晚，即{{time|13000}}至{{time|config:moon/dawn}}之间，三个[[mcw:维度|维度]]中所有能够狂暴的生物都会受到影响。它们开始颤抖，并在{{config:moon_rage_seconds}}秒内的随机时刻狂暴。当晚稍后生成的生物同样如此。夜晚结束时仍未狂暴的生物停止颤抖。

以下生物不受影响：

- 处于逝者不休或死门状态的生物。
- 倒在地上或被封入浮冰的生物。
- 正在[[mcw:骑乘|骑乘]]其他生物的生物。

新世界第一个夜晚的满月不会使生物狂暴，因为月亮等级不会超过世界经过的天数。

### 逝者不休的召唤

{{thumb|stage:rage_signal|逝者不休的僵尸注视玩家，使附近的同类接连狂暴|width=300}}

处于逝者不休状态的僵尸、尸壳和溺尸站在原地，注视目标，反复仰头发出呻吟。每次呻吟都会使半径{{zombie:component_groups/resurge:send_event/minecraft:behavior.send_event/event_choices/0/max_activation_range}}格内的一只僵尸、尸壳、极寒之噬或溺尸狂暴，直至附近没有可以狂暴的生物，或发出召唤的生物死亡。

骷髅、[[头领]]、倒在地上或被封入浮冰的生物，以及同样处于逝者不休状态的生物不会被召唤。处于死门状态的骷髅也不会召唤其他生物。

### 闪电

骷髅被[[mcw:闪电束|闪电]]击中时不会受到伤害，而是立即狂暴。闪电可以是自然产生的，也可以由[[雷电内核]]、[[雷霆三叉戟]]或[[狂暴溺尸]]引来。

## 恢复

因满月或血月而狂暴的生物，会在夜晚结束后的{{config:moon_rage_seconds}}秒内转化为原来的生物，每只生物的转化时刻随机，转化时身上同样落下铁锈色的尘土。恢复后的生物保留装备和成幼形态。

以其他方式产生的狂暴生物不会恢复，包括自然生成的狂暴生物。

## 历史

{{HistoryTable|0.1.1=加入了狂暴僵尸。僵尸在满月时狂暴，受到攻击时也有概率狂暴。
|0.1.4=僵尸受到攻击时狂暴的概率现在由月相决定。;;狂暴僵尸现在有概率在满月结束后恢复。
|0.1.8=加入了狂暴尸壳和狂暴溺尸。
|0.2.3=将溺尸在满月夜晚狂暴的概率由100%降低至50%。
|0.2.9=加入了狂暴骷髅，骷髅被闪电击中时会狂暴。;;将溺尸在满月夜晚狂暴的概率由50%提高至75%。
|0.3.0=生物不再因受到攻击而狂暴，改为在受到致命伤害时有概率狂暴。;;满月时的狂暴和恢复现在发生在30秒内的随机时刻。;;现在只有因满月而狂暴的生物会恢复，且必定恢复。
|0.4.0=加入了狂暴极寒之噬。;;血月的夜晚现在也会使生物狂暴。;;处于逝者不休状态的生物现在每次召唤都会使一只附近的僵尸类生物狂暴。;;将狂暴生物在满月夜晚掉落月之石等物品的概率由10%提高至25%，血月的夜晚现在同样会掉落。}}

## 画廊

{{gallery|stage:rebirth_rise=倒地的僵尸起身，并转化为狂暴僵尸|stage:frostbite_raged_shatter=破冰而出的狂暴极寒之噬|height=170}}

## 参见

- [[死而复生]]
- [[猎杀]]
- [[月亮等级]]
- [[亡灵生物]]

## 导航

{{Navbox|features}}
