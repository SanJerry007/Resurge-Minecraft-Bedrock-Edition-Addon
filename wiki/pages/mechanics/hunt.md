---
title: 猎杀
category: 生物机制, 游戏内容
alias: Hunt
brief: 狂暴的僵尸类生物追踪目标时短暂强化的机制
icon: item:resurge:red_energy_core
---
{{for|生物转化为狂暴形态的机制|狂暴}}

{{thumb|stage:hunt_chase|追击玩家的狂暴生物|width=300}}

**猎杀（Hunt）**是狂暴的僵尸类生物在追踪目标时短暂强化自身的机制。

## 机制

### 可以猎杀的生物

以下生物可以进入猎杀状态：

- {{EntityLink|狂暴僵尸}}
- {{EntityLink|狂暴尸壳}}
- {{EntityLink|狂暴极寒之噬}}
- {{EntityLink|狂暴溺尸}}

未狂暴的[[僵尸]]、[[尸壳]]、[[极寒之噬]]和[[溺尸]]，以及[[狂暴骷髅]]不会猎杀。

### 触发

{{thumb|stage:hunt_golem|围攻铁傀儡的狂暴生物}}

{{config:squad/range}}格内存在目标时，上述生物每{{config:squad/think_seconds}}秒进行一次判定，成功时进入猎杀状态。目标为[[mcw:生存模式|生存模式]]或[[mcw:冒险模式|冒险模式]]的玩家、[[铁傀儡]]、[[雪傀儡]]和[[守夜人]]，且不需要被看见。处于尸臭状态的玩家不会引发猎杀，参见[[尸皮]]；穿着全套[[尸皮套装]]的玩家仍会引发猎杀。

概率由[[月亮等级]]决定，每只生物独立判定：

{{Moon table|每秒的概率=pct config:hunt/chance_per_second}}

猎杀在三个维度、白天和夜晚均可触发。处于猎杀状态的生物在状态结束前不会再次触发。

### 效果

猎杀持续{{config:hunt/seconds}}秒。在此期间，生物获得以下强化：

- {{effects husk_raged:events/resurge:hunt_mode/sequence/0/queue_command/command}}。
- [[mcw:击退抗性|击退抗性]]提高。
- [[挖掘]]速度变为原来的{{config:dig/hunt_speed}}倍。

猎杀不会提高移动速度、[[mcw:近战攻击|近战攻击]]的伤害和[[搭建]]的速度，也不会改变生物能够破坏的方块。目标在猎杀期间离开追踪范围或死亡时，效果仍会持续至结束。

## 数值

### 击退抗性

击退抗性由生物的种类和所处的环境决定：

| 生物 | 环境 | 平时 | 猎杀期间 |
|---|---|---|---|
| {{EntityLink|狂暴僵尸}} | 任意 | {{zombie_raged:component_groups/resurge:normal_knockback/minecraft:knockback_resistance/value}} | {{zombie_raged:component_groups/resurge:hunt_knockback/minecraft:knockback_resistance/value}} |
| {{EntityLink|狂暴极寒之噬}} | 任意 | {{frostbite_raged:component_groups/resurge:normal_knockback/minecraft:knockback_resistance/value}} | {{frostbite_raged:component_groups/resurge:hunt_knockback/minecraft:knockback_resistance/value}} |
| {{EntityLink|狂暴尸壳}} | [[沙漠]]和[[沙滩]] | {{husk_raged:component_groups/resurge:in_biome_normal_knockback/minecraft:knockback_resistance/value}} | {{husk_raged:component_groups/resurge:in_biome_hunt_knockback/minecraft:knockback_resistance/value}} |
| {{EntityLink|狂暴尸壳}} | 其他生物群系 | {{husk_raged:component_groups/resurge:out_biome_normal_knockback/minecraft:knockback_resistance/value}} | {{husk_raged:component_groups/resurge:out_biome_hunt_knockback/minecraft:knockback_resistance/value}} |
| {{EntityLink|狂暴溺尸}} | 水中或雨中 | {{drowned_raged:component_groups/resurge:wet_normal_knockback/minecraft:knockback_resistance/value}} | {{drowned_raged:component_groups/resurge:wet_hunt_knockback/minecraft:knockback_resistance/value}} |
| {{EntityLink|狂暴溺尸}} | 其他位置 | {{drowned_raged:component_groups/resurge:dry_normal_knockback/minecraft:knockback_resistance/value}} | {{drowned_raged:component_groups/resurge:dry_hunt_knockback/minecraft:knockback_resistance/value}} |

### 挖掘时间

{{thumb|stage:hunt_dig|猎杀期间合作破坏木墙的狂暴生物}}

下表比较部分方块的挖掘时间，括号内为三只生物共同挖掘时的时间：

{{Dig table|dirt|cobblestone|oak_planks|glass}}

生物位于[[水]]中、正在[[mcw:骑乘|骑乘]]其他生物，或游戏规则{{gamerule|mobGriefing}}为`false`时，猎杀期间同样不会挖掘。

## 历史

{{HistoryTable|0.1.8=提高了猎杀的概率。
|0.3.0=将猎杀的持续时间由10秒缩短至8秒。;;猎杀不再恢复24点生命值，改为获得抗性提升I。;;猎杀期间击退抗性现在会提高。;;在水中猎杀的生物不再破坏方块。
|0.4.0=猎杀的生物不再瞬间破坏接触到的方块，改为以更快的速度挖掘。;;狂暴极寒之噬可以猎杀。}}

## 你知道吗

- [[蓝色能量核心]]使玩家获得与猎杀相同的状态效果，即[[伤害吸收]]IV和[[抗性提升]]I。

## 画廊

{{gallery|mob:zombie_raged=狂暴僵尸|mob:husk_raged=狂暴尸壳|mob:frostbite_raged=狂暴极寒之噬|mob:drowned_raged=狂暴溺尸}}

## 参见

- [[狂暴]]
- [[挖掘]]
- [[蜂群小队]]
- [[月亮等级]]

## 导航

{{Navbox|features}}
