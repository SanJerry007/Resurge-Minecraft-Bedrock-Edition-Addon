---
title: 末影螨
category: 实体, 敌对生物, 节肢生物
alias: Endermite
brief: 会跟随末影珍珠瞬移的小型节肢生物
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|second=形成裂隙，传送附近的玩家}}

**末影螨（Endermite）**是一种小型[[mcw:节肢生物|节肢生物]]，由玩家使用[[末影珍珠]]或[[末影人]]逃离死亡时产生。它会跟随使用末影珍珠的玩家瞬移，死亡前可能形成将玩家传送走的裂隙。

## 生成

末影螨不会自然生成，只会以下列方式产生。

### 末影珍珠

玩家使用的末影珍珠落地时，有5%的概率在落点生成一只末影螨。

除此之外，落点附近约3格处还可能额外生成一只末影螨，概率由[[月亮等级]]决定：

{{Moon table|概率=pct config:endermite/spawn_chance}}

额外的末影螨在玩家到达落点后约{{convert|config:endermite/warn_ticks}}出现。当游戏规则{{gamerule|doMobSpawning}}为`false`时，末影珍珠不会在落点生成末影螨，但仍可能额外生成末影螨。

### 末影人

末影人受到致命伤害并触发[[死而复生]]时，会在原处留下一只末影螨。

## 掉落物

末影螨不掉落物品，在夜间被玩家杀死时可能掉落[[月亮碎片]]。

### 经验值

末影螨被玩家杀死时掉落{{xp|3}}经验。

## 行为

### 攻击

末影螨会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/within_radius}}格内可以看见的玩家和末影人，在普通难度下每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害。末影人也会主动攻击末影螨。

### 跟随末影珍珠

{{thumb|stage:endermite_chase|跟随玩家瞬移到落点周围的末影螨和末影人}}

玩家投出末影珍珠时，以下生物会在末影珍珠落地后跟随玩家瞬移：

- 玩家半径{{config:endermite/chase_range}}格内的所有末影螨，无论其是否正在攻击该玩家。
- 玩家半径{{config:endermite/chase_range}}格内所有被激怒的末影人。

玩家到达落点后，周围约3格处会出现紫色[[mcw:粒子|粒子]]并响起末影人的凝视声，{{convert|config:endermite/warn_ticks}}后上述生物出现在粒子所在的位置。若玩家在到达落点时死亡，则它们不会瞬移。

这一行为在所有[[mcw:维度|维度]]中均会发生。

### 第二条命
{{main|死而复生}}

{{thumb|stage:endermite_rift|末影螨形成的裂隙}}

末影螨受到[[mcw:伤害|致命伤害]]时，有一定概率不立即死亡，而是形成一道**裂隙（Rift）**：

{{Moon table|概率=pct config:endermite/rift_chance}}

裂隙以末影螨为中心，由一圈半径{{config:endermite/rift_radius}}格的紫色粒子标出，持续{{convert|config:endermite/rift_ticks}}。裂隙消失时，仍处于该范围内的玩家会被传送至约{{config:endermite/throw_distance}}格外的地面，末影螨随后死亡。裂隙不造成伤害，也不影响其他生物。若附近没有能够站立的位置，则玩家不会被传送。

[[魂月]]期间，末影螨受到致命伤害时必定形成裂隙。形成裂隙的末影螨死亡时可能掉落[[残魂]]。

### 月亮活动

[[血月]]期间，末影螨获得速度I和跳跃提升II。[[金月]]期间，末影螨有机会成为镀金怪物。

## 音效

{{Sound table|空闲时随机播放=mob.endermite.say 1.0 0.8–1.2|受伤=mob.endermite.hit 1.0 0.8–1.2|死亡=mob.endermite.kill 1.0 0.8–1.2|移动=mob.endermite.step 0.15 1.0|即将跟随玩家瞬移=mob.endermen.stare 1.0 1.4|跟随玩家瞬移、玩家被裂隙传送=mob.endermen.portal 1.0 1.3|形成裂隙=portal.trigger 0.6 1.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=末影螨现在会跟随使用末影珍珠的玩家瞬移。;;玩家使用末影珍珠时，现在可能额外生成一只末影螨。;;末影螨受到致命伤害时现在可能形成裂隙。}}

## 你知道吗

- 由末影人留下的末影螨会受到其他末影人的攻击。
- 裂隙的粒子与末影人瞬移时的粒子颜色相同。

## 画廊

{{gallery|mob:endermite=末影螨|stage:enderman_echo=末影人在原处留下的末影螨|height=160}}

## 参见

- {{EntityLink|末影人}}
- {{EntityLink|蠹虫}}
- {{ItemLink|残影护符}}

## 导航

{{Navbox|mobs}}
