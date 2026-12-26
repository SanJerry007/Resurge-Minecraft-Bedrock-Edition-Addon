---
title: 蠹虫
category: 实体, 敌对生物, 节肢生物
alias: Silverfish
brief: 能够钻过石墙的小型节肢生物
almanac: 墙里有抓挠声，往下掉灰，它就要从那儿钻出来。石头挡不住它，木板可以。打倒了它会钻回石头，过一会儿再出来，把那块石头挖掉。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|spawn=[[mcw:要塞|要塞]]的[[mcw:刷怪笼|刷怪笼]]<br>[[mcw:被虫蚀的方块|被虫蚀的方块]]<br>{{slink||召唤}}
|second={{slink||假死}}}}

**蠹虫（Silverfish）**是一种小型的[[mcw:节肢生物|节肢生物]]，能够钻过石墙接近玩家。它会由[[骷髅]]召唤，也会从地下深处的岩石中出现。

## 生成

### 原版方式

[[mcw:要塞|要塞]]的末地传送门房间中有一个蠹虫刷怪笼。[[mcw:被虫蚀的方块|被虫蚀的方块]]被破坏时会生成一只蠹虫。受到[[mcw:寄生|寄生]]效果影响的生物受伤时也可能生成蠹虫。

### 召唤

{{thumb|stage:skeleton_silverfish|召唤蠹虫的骷髅}}

骷髅的目标在{{skeleton:components/minecraft:behavior.summon_entity/summon_choices/0/max_activation_range}}格内时，骷髅会召唤{{skeleton:components/minecraft:behavior.summon_entity/summon_choices/0/sequence/0/num_entities_spawned}}只蠹虫。[[狂暴骷髅]]同样可以召唤蠹虫。被骷髅召唤的蠹虫在{{skeleton:components/minecraft:behavior.summon_entity/summon_choices/0/sequence/0/entity_lifespan}}秒后消失。

### 地下来袭
{{main|遭遇}}

[[血月]]和[[魂月]]来袭时，处于地面以下{{config:encounters/depth}}格或更深处的玩家不会遭遇地面上的怪物，而是会遭到蠹虫袭击。蠹虫从玩家周围{{config:silverfish/range}}格内裸露的石质方块中钻出，每次血月来袭至多{{config:moon/events/blood/size}}只，魂月至多{{config:moon/events/soul/size}}只。

停留在同样深度的玩家还可能遇到[[蛀空]]，出现的蠹虫数量由[[月亮等级]]决定：

{{Moon table|蠹虫的数量=config:encounters/size}}

蠹虫出现前，岩石表面会冒出沙尘状的[[mcw:粒子|粒子]]，并传出爬行声。{{ticks config:silverfish/infest_ticks}}秒后，蠹虫陆续钻出。

## 掉落物

蠹虫死亡时不会掉落常规物品。蠹虫在夜间被玩家杀死时可能掉落[[月亮碎片]]，触发过假死的蠹虫死亡时可能掉落[[残魂]]。

### 经验值

蠹虫被玩家杀死时掉落{{xp|5}}经验。在岩石中爬行的蠹虫被杀死时掉落一个[[mcw:经验|经验球]]。

## 行为

### 攻击

蠹虫会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]和[[守夜人]]，在普通难度下每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害。蠹虫不会被节肢生物、骷髅类生物和[[女巫]]激怒。

获得目标后，蠹虫会使半径{{@:component_groups/minecraft:silverfish_angry/minecraft:angry/broadcast_range}}格内的其他蠹虫攻击同一目标，并在受伤时唤醒附近被虫蚀的方块中的蠹虫。没有目标的蠹虫会钻入石质方块，使其变为被虫蚀的方块。

### 钻墙

{{thumb|stage:silverfish_tunnel|钻过石墙接近玩家的蠹虫}}

当蠹虫看不见{{config:silverfish/range}}格内的目标时，若两者之间的墙壁符合以下条件，则蠹虫会钻入墙壁，从另一侧出现：

- 蠹虫与玩家连线上的第一堵墙厚度不超过{{config:silverfish/depth}}格。
- 该处墙壁全部由需要[[mcw:镐|镐]]挖掘且[[mcw:硬度|硬度]]不超过{{config:silverfish/hardness}}的方块组成，例如[[石头]]、[[圆石]]、[[mcw:石砖|石砖]]和[[深板岩]]。
- 蠹虫距离墙壁不超过2.5格，或脚下是符合上述要求的方块。

{{thumb|stage:silverfish_planks|夹有木板的石墙}}

墙壁中含有[[mcw:木板|木板]]、[[泥土]]或[[黑曜石]]等方块时，蠹虫无法通过。

蠹虫钻入后从地面消失。所需时间为{{convert|config:silverfish/warn_ticks}}，每移动1格增加{{convert|config:silverfish/ticks_per_block}}。在此期间，出口处的墙面不断冒出沙尘状的粒子，并传出爬行声。以下情况会阻止蠹虫出现：

- 蠹虫正在穿过的任意方块被破坏时，蠹虫死亡，并掉落一个经验球。
- 出口被方块堵住时，蠹虫无法钻出，并就此消失。

钻出的蠹虫保留原有的[[mcw:生命值|生命值]]。当游戏规则{{gamerule|mobGriefing}}为`true`时，出口处的石头、圆石、深板岩和各类石砖会变为被虫蚀的方块。

### 假死
{{main|死而复生}}

蠹虫受到[[mcw:伤害|致命伤害]]时，若脚下是可以钻入的石质方块，则有概率钻入其中，而不是死亡。概率由月亮等级决定，魂月期间必定触发：

{{Moon table|假死的概率=pct config:silverfish/dive_chance}}

{{convert|config:silverfish/dive_ticks}}后，蠹虫以全部生命值从原处钻出。在此期间破坏该方块会杀死蠹虫，堵住方块上方会使蠹虫无法钻出。钻出后的蠹虫不会再次假死。

### 移动与抗性

蠹虫可以在[[细雪]]上行走，免疫[[mcw:寄生|寄生]]效果。蠹虫属于节肢生物，会受到[[mcw:节肢杀手|节肢杀手]]魔咒的额外伤害。

### 月亮活动

血月期间，蠹虫获得[[速度]]I和[[跳跃提升]]II。

## 音效

{{Sound table|空闲时随机播放=mob.silverfish.say 1.0 0.8–1.2|受伤=mob.silverfish.hit 1.0 0.8–1.2|死亡=mob.silverfish.kill 1.0 0.8–1.2|移动=mob.silverfish.step 0.35 1.0|在岩石中爬行=mob.silverfish.step 2.0 0.6|从岩石中钻出=mob.silverfish.say 1.0 1.0|在岩石中被杀死=mob.silverfish.kill 1.0 1.0}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.2.6=蠹虫不再反击节肢生物、骷髅和女巫。;;骷髅现在会召唤蠹虫。
|0.4.0=蠹虫现在会钻过石墙接近玩家。;;蠹虫现在会袭击处于地下深处的玩家。;;蠹虫现在拥有第二条命，会在受到致命伤害时假死。}}

## 画廊

{{gallery|stage:silverfish_dive=钻入地面假死的蠹虫|stage:encounter_gnaw=蛀空|height=170}}

## 参见

- {{EntityLink|骷髅}}
- {{EntityLink|末影螨}}

## 导航

{{Navbox|mobs}}
