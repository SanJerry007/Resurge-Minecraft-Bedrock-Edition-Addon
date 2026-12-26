---
title: 蠹虫
category: 实体, 敌对生物, 节肢生物
alias: Silverfish
brief: 能够钻过石墙的小型节肢生物
almanac: 墙里有抓挠声，往下掉灰，它就要从那儿钻出来。石头挡不住它，木板可以。打倒以后它有时会钻回石头，过一会儿再出来，把那块石头挖掉。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|spawn=[[mcw:要塞|要塞]]的[[mcw:刷怪笼|刷怪笼]]<br>[[mcw:被虫蚀的方块|被虫蚀的方块]]<br>{{slink||月亮活动}}
|second=钻回石头中恢复生命值}}

**蠹虫（Silverfish）**是一种小型的[[mcw:节肢生物|节肢生物]]，能够钻过石墙接近玩家。受到[[mcw:伤害|致命伤害]]时，它可能钻回脚下的石头中，恢复生命值后再次出现。

## 生成

### 自然生成

蠹虫不会在[[mcw:生物群系|生物群系]]中自然生成。[[mcw:要塞|要塞]]的末地传送门房间中有一个蠹虫刷怪笼。[[mcw:被虫蚀的方块|被虫蚀的方块]]被破坏时会生成一只蠹虫。受到[[mcw:寄生|寄生]]效果影响的生物受伤时也可能生成蠹虫。

### 月亮活动
{{main|月亮活动}}

{{thumb|stage:silverfish_raid|从洞穴的石墙中钻出的蠹虫|width=280}}

[[血月]]的来袭者出现时，位于地表以下{{config:encounters/depth}}格或更深处的玩家不会遇到地面上的怪物，而是遇到从石墙中钻出的蠹虫，每次{{config:moon/events/blood/size}}只。它们从玩家能够看见的一面石墙中钻出，该石墙与玩家相距不超过{{config:silverfish/wall/1}}格；若附近没有这样的石墙，则不会出现蠹虫。

出现之前，墙面冒出沙尘状的[[mcw:粒子|粒子]]，并传出爬行声。{{convert|config:silverfish/infest_ticks}}后，第一只蠹虫钻出，此后每{{convert|config:silverfish/gap_ticks}}钻出一只。若该处的方块被破坏，或其外侧被方块堵住，则剩余的蠹虫改为从另一处墙面钻出。

在血月的夜晚，主世界中的蠹虫获得持续至夜晚结束的[[速度]]I和[[跳跃提升]]II效果，在[[日蚀]]的夜晚则获得速度II效果。

## 掉落物

蠹虫不掉落常规物品，在夜间被玩家杀死时可能掉落[[月亮碎片]]。

### 经验值

蠹虫被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]。在石头中死亡的蠹虫掉落1个经验球，{{slink||钻墙}}。

## 行为

### 攻击

蠹虫会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]和[[守夜人]]，在普通难度下每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害。蠹虫不会被节肢生物、骷髅类生物和[[女巫]]激怒。

获得目标后，蠹虫会使半径{{@:component_groups/minecraft:silverfish_angry/minecraft:angry/broadcast_range}}格内的其他蠹虫攻击同一目标，并在受伤时唤醒附近被虫蚀的方块中的蠹虫。与原版不同，没有目标的蠹虫不会钻入石头，也不会使石头变为被虫蚀的方块。

### 钻墙

{{thumb|stage:silverfish_tunnel|钻过房屋的石墙后出现的蠹虫}}

当玩家与蠹虫相距不超过{{config:silverfish/range}}格，且蠹虫看不见玩家时，若两者之间的墙壁符合以下全部条件，则蠹虫会钻入墙壁，从另一侧出现：

- 蠹虫与玩家连线上的第一堵墙厚度不超过{{config:silverfish/depth}}格。
- 该处墙壁全部由需要[[mcw:镐|镐]]挖掘且[[mcw:硬度|硬度]]不超过{{config:silverfish/hardness}}的方块组成，例如[[石头]]、[[圆石]]、[[石砖]]和[[深板岩]]。[[熔炉]]等容器除外。
- 蠹虫距离墙壁不超过2.5格，或脚下是符合上述要求的方块。

{{thumb|stage:silverfish_planks|夹有木板的石墙，蠹虫无法通过|width=200|side=left}}

墙壁中夹有[[mcw:木板|木板]]、[[泥土]]或[[黑曜石]]等方块时，蠹虫无法通过。

蠹虫钻入石头后不可见，也不会受到攻击。钻墙所需的时间为{{convert|config:silverfish/warn_ticks}}，每移动1格增加{{convert|config:silverfish/ticks_per_block}}。在此期间，出口处的墙面不断冒出沙尘状的粒子，并传出爬行声。若蠹虫正在穿过的任意方块被破坏，或出口被方块堵住，则蠹虫死亡。

钻出的蠹虫保留原有的[[mcw:生命值|生命值]]，发现目标的距离提高至{{@:component_groups/resurge:out_of_wall/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格，{{convert|config:silverfish/rest_ticks}}后才能再次钻墙。

### 第二条命
{{main|死而复生}}

{{thumb|stage:silverfish_dive|钻入脚下石头的蠹虫|width=200}}

蠹虫受到致命伤害时，若脚下是能够钻入的石质方块，则有概率立即钻入其中：

{{Moon table|触发概率=pct config:silverfish/dive_chance}}

蠹虫的生命值恢复至最大值，{{convert|config:silverfish/dive_ticks}}后从原处钻出。在此期间，该处的地面冒出沙尘状的粒子。破坏该方块或在其上方放置方块，会使蠹虫死亡。每只蠹虫只进行一次判定。

### 移动与抗性

蠹虫可以在[[细雪]]上行走，免疫[[mcw:寄生|寄生]]效果。蠹虫属于节肢生物，会受到[[mcw:节肢杀手|节肢杀手]]魔咒的额外伤害。

## 音效

{{Sound table|空闲时随机播放=mob.silverfish.say 1.0 0.8–1.2|受伤=mob.silverfish.hit 1.0 0.8–1.2|死亡=mob.silverfish.kill 1.0 0.8–1.2|移动=mob.silverfish.step 0.35 1.0|在石头中爬行=mob.silverfish.step 2.0 0.6|从石头中钻出=mob.silverfish.say 1.0 1.0|在石头中死亡=mob.silverfish.kill 1.0 1.0|方块/石头被钻开=dig.stone 0.7 0.8}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.2.6=蠹虫不再反击节肢生物、骷髅和女巫。;;骷髅现在会召唤蠹虫。
|0.4.0=蠹虫现在会钻过石墙接近玩家。;;血月期间，蠹虫现在会袭击位于地下深处的玩家。;;蠹虫受到致命伤害时，现在可能钻回石头中恢复生命值。;;骷髅不再召唤蠹虫。}}

## 画廊

{{gallery|mob:silverfish=蠹虫|stage:silverfish_scratch=蠹虫钻出之前，墙面冒出沙尘状的粒子|height=160}}

## 参见

- {{EntityLink|洞穴蜘蛛}}
- {{MoonLink|血月}}
- [[死而复生]]

## 导航

{{Navbox|mobs}}
