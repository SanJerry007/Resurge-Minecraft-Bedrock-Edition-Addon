---
title: 末影人
category: 实体, 中立生物
alias: Enderman
brief: 会搬走墙壁并瞬移到玩家背后的中立生物
almanac: 火把灭了一路，是它走过去了，过一会儿自己会亮。倒下的那个是影子，它在你身后，马上回头。
---
{{vanilla page}}

{{Infobox entity|type=[[中立生物]]
|damage=<b>近战攻击：</b><br>{{AutoDmg|@:components/minecraft:attack/damage}}
|speed=平时：{{@:component_groups/minecraft:enderman_calm/minecraft:movement/value}}<br>被激怒：{{@:component_groups/minecraft:enderman_angry/minecraft:movement/value}}
|second=瞬移至远处，并留下一只[[末影螨]]}}

**末影人（Enderman）**是一种能够瞬移的高大[[中立生物]]。在夜晚的[[mcw:主世界|主世界]]中，它可能搬走房屋的墙壁，或逐步瞬移至玩家身边；被激怒后，它会瞬移到玩家背后。

## 生成

### 自然生成

| 地点 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| [[mcw:主世界|主世界]]大部分生物群系 | 10 | 1–2 | 0–7 |
| [[mcw:下界荒地|下界荒地]]、[[灵魂沙峡谷]] | 6 | 1 | 0–7 |
| [[mcw:诡异森林|诡异森林]] | 10 | 1 | 不限 |
| [[mcw:末地|末地]] | 10 | 4 | 不限 |

在主世界和[[下界]]，[[mcw:难度|和平难度]]下不会生成末影人。

### 来袭
{{main|月亮活动|遭遇}}

末影人会在[[血月]]和[[魂月]]的来袭中出现。周围没有其他玩家的玩家还可能在深夜遇到[[低语]]，来袭者全部为末影人，由作为[[头领]]的[[嘎枝]]带领。

## 掉落物

{{DropTable}}

末影人在夜间被玩家杀死时还可能掉落[[月亮碎片]]。搬走过墙壁的末影人还会归还[[#搬走墙壁|搬走的方块]]。

### 经验值

末影人被玩家杀死时掉落{{xp|5}}经验。

## 行为

### 激怒

玩家在{{@:components/minecraft:looked_at/search_radius}}格内注视末影人，或任何生物攻击末影人时，末影人会被激怒，持续{{@:component_groups/minecraft:enderman_angry/minecraft:angry/duration}}秒。戴着[[mcw:雕刻南瓜|雕刻南瓜]]的玩家注视末影人不会将其激怒。被激怒的末影人移动速度提高，在普通难度下每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害。

末影人会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的[[末影螨]]。

末影人接触[[水]]或雨时会持续受到伤害，并会随机瞬移以躲避[[mcw:弹射物|弹射物]]。末影人还会拾取和放置部分方块。

### 瞬移至背后

{{thumb|stage:enderman_blink|瞬移至玩家背后的末影人}}

在主世界，被激怒的末影人与玩家的距离小于12格时，可能瞬移至玩家背后约2格处并面向玩家。概率由[[月亮等级]]决定：

{{Moon table|每0.5秒的概率=pct config:enderman/blink/chance}}

瞬移前，落点会出现紫色[[mcw:粒子|粒子]]并响起瞬移的声音，{{convert|config:enderman/blink/warn_ticks}}后末影人出现。每次瞬移后需要等待{{config:enderman/blink/cooldown_seconds}}秒才能再次进行。若玩家背后没有能够容纳末影人的空间，则不会瞬移。

### 搬走墙壁

{{thumb|stage:enderman_steal|准备搬走墙壁的末影人}}

在主世界的[[mcw:夜晚|夜晚]]，未被激怒的末影人与玩家之间有墙壁阻挡时，可能瞬移至墙外并搬走一个方块。以下末影人会搬走墙壁：

- [[血月]]期间的所有末影人。
- 在来袭或[[低语]]中出现的末影人。
- 月亮等级不低于{{config:enderman/steal/level}}，且玩家正被[[蜂群小队]]追踪时，附近的所有末影人。

被搬走的方块需要满足以下条件：

- 与玩家的头部处于同一高度，位于玩家东、南、西、北方向之一，距离不超过{{config:enderman/steal/reach}}格，且是该方向上的第一个方块。
- [[mcw:硬度|硬度]]不超过{{config:enderman/steal/hardness}}，且不是[[箱子]]等容器。
- 外侧有能够容纳末影人的空间。

若有多个方块符合条件，则随机选取一个。末影人瞬移至该方块外侧后，方块处会出现紫色粒子并响起低沉的叫声，{{convert|config:enderman/steal/warn_ticks}}后方块消失，末影人瞬移至距离玩家约12格的位置。末影人在此期间被激怒时，方块不会被搬走。

对于同一名玩家，两次搬走墙壁至少间隔{{config:enderman/steal/every_seconds}}秒。距离玩家40格或更远的末影人不会搬走墙壁。

末影人死亡或[[mcw:生物生成|消失]]时，它搬走的所有方块会以[[mcw:物品|物品]]形式掉落在它所在的位置。

处于水中的玩家不会受到影响。当游戏规则{{gamerule|mobGriefing}}为`false`时，末影人不会搬走墙壁。

### 逼近

{{thumb|stage:enderman_creep|血月期间逐步接近玩家的末影人|width=300}}

在主世界的夜晚，血月期间的末影人以及在来袭或低语中出现的末影人，会在未被激怒时每{{config:enderman/creep/every_seconds}}秒向玩家瞬移一次，每次接近{{config:enderman/creep/step}}格。每次瞬移后，玩家会听到末影人的凝视声。

末影人与玩家的距离不超过{{config:enderman/creep/strike_distance}}格时会被激怒并开始攻击。玩家处于水中时，末影人停止接近。

### 第二条命
{{main|死而复生}}

{{thumb|stage:enderman_echo|末影人瞬移至远处，并在原处留下末影螨|side=left}}

末影人受到[[mcw:伤害|致命伤害]]时，有一定概率不死亡，而是将[[mcw:生命值|生命值]]恢复至最大值的50%，瞬移至约10格外，并在原处生成一只末影螨：

{{Moon table|概率=pct config:enderman/echo_chance}}

[[魂月]]期间必定触发。{{convert|40}}后，末影人会攻击对其造成致命伤害的生物。

### 月亮活动

血月期间，末影人获得力量I。[[金月]]期间，末影人有机会成为镀金怪物。

## 音效

{{Sound table|空闲时随机播放=mob.endermen.idle 1.0 0.8–1.2|受伤=mob.endermen.hit 1.0 0.8–1.2|死亡=mob.endermen.death 1.0 0.8–1.2|被激怒=mob.endermen.scream 1.0 0.8–1.2|被玩家注视=mob.endermen.stare 1.0 1.0|瞬移=mob.enderman.portal 1.0 1.0|即将瞬移至玩家背后=mob.endermen.portal 1.0 1.4|准备搬走墙壁=mob.endermen.idle 2.0 0.5|搬走墙壁=mob.endermen.portal 1.0 0.7|向玩家逼近=mob.endermen.stare 0.4 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=末影人现在会在夜间搬走玩家房屋的墙壁，并在死亡时归还。;;血月期间和来袭中的末影人现在会逐步瞬移至玩家身边。;;被激怒的末影人现在会瞬移至玩家背后。;;末影人受到致命伤害时现在可能瞬移逃离，并留下一只末影螨。}}

## 你知道吗

- 末影人归还的方块不保留[[mcw:方块状态|方块状态]]和朝向。
- 玩家使用[[末影珍珠]]时，附近被激怒的末影人会随末影螨一同瞬移至落点。

## 画廊

{{gallery|mob:enderman=末影人|stage:enderman_taken=墙壁被搬走后，僵尸能够看见屋内的玩家|height=160}}

## 参见

- {{EntityLink|末影螨}}
- {{EntityLink|嘎枝}}
- {{ItemLink|残影护符}}
- [[低语]]

## 导航

{{Navbox|mobs}}
