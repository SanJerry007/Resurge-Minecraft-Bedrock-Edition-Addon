---
title: 史莱姆
category: 实体, 敌对生物
alias: Slime
brief: 死亡后分裂，碎块会重新合并的敌对生物
almanac: 打散以后剩下的碎块会互相找过去，重新合成一只，越合越大。听见黏在一起的声音，打掉其中一块就合不成。碎块要清干净，一块也别留。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|damage=小型史莱姆没有攻击能力<br><b>近战攻击（中型）：</b><br>{{AutoDmg|@:component_groups/minecraft:slime_medium/minecraft:attack/damage}}<br><b>近战攻击（大型）：</b><br>{{AutoDmg|@:component_groups/minecraft:slime_large/minecraft:attack/damage}}<br><b>近战攻击（巨大）：</b><br>{{AutoDmg|@:component_groups/resurge:slime_huge/minecraft:attack/damage}}
|second=碎块重新合并}}

**史莱姆（Slime）**是一种依靠跳跃移动的[[敌对生物]]，死亡时分裂为更小的史莱姆。没有被杀死的碎块会两两合并，重新成为更大的史莱姆。

## 生成

### 自然生成

史莱姆在[[mcw:主世界|主世界]]的以下位置生成，[[mcw:难度#和平|和平难度]]下不会生成：

- [[mcw:沼泽|沼泽]]和[[红树林沼泽]]中Y=51至Y=69之间、[[mcw:亮度|亮度]]不超过7的位置。[[月相]]越接近[[满月]]，生成的概率越高；[[新月]]时不会在此生成。
- 约占[[mcw:区块|区块]]总数十分之一的“史莱姆区块”中低于Y=40的位置，不受亮度限制。

自然生成的史莱姆有大型、中型和小型三种，概率相同。[[mcw:试炼密室|试炼密室]]中的部分[[试炼刷怪笼]]也会生成史莱姆。拥有[[mcw:渗浆|渗浆]]效果的生物死亡时，会产生2只中型史莱姆。

### 月亮活动
{{main|月亮活动}}

[[血月]]的来袭者中可能包括史莱姆。在血月的夜晚，主世界中的史莱姆获得持续至夜晚结束的[[跳跃提升]]II效果，在[[日蚀]]的夜晚则获得跳跃提升III效果。

## 变种

{{thumb|stage:slime_sizes|由左至右：巨大、大型、中型和小型史莱姆|width=240|side=left}}

史莱姆的体型决定其最大[[mcw:生命值|生命值]]、[[mcw:伤害|伤害]]、尺寸和[[mcw:移动速度|移动速度]]。小型、中型和大型史莱姆可以自然生成，**巨大史莱姆**只能由[[#第二条命|合并]]产生。

| 体型 | 最大生命值 | 伤害（[[mcw:难度#普通|普通难度]]） | [[mcw:碰撞箱|高度和宽度]] | 移动速度 |
|---|---|---|---|---|
| 小型 | {{hp|@:component_groups/minecraft:slime_small/minecraft:health/max}} | 无 | {{@:component_groups/minecraft:slime_small/minecraft:collision_box/height}}格 | {{@:component_groups/minecraft:slime_small/minecraft:movement/value}} |
| 中型 | {{hp|@:component_groups/minecraft:slime_medium/minecraft:health/max}} | {{hp|@:component_groups/minecraft:slime_medium/minecraft:attack/damage}} | {{@:component_groups/minecraft:slime_medium/minecraft:collision_box/height}}格 | {{@:component_groups/minecraft:slime_medium/minecraft:movement/value}} |
| 大型 | {{hp|@:component_groups/minecraft:slime_large/minecraft:health/max}} | {{hp|@:component_groups/minecraft:slime_large/minecraft:attack/damage}} | {{@:component_groups/minecraft:slime_large/minecraft:collision_box/height}}格 | {{@:component_groups/minecraft:slime_large/minecraft:movement/value}} |
| 巨大 | {{hp|@:component_groups/resurge:slime_huge/minecraft:health/max}} | {{hp|@:component_groups/resurge:slime_huge/minecraft:attack/damage}} | {{@:component_groups/resurge:slime_huge/minecraft:collision_box/height}}格 | {{@:component_groups/resurge:slime_huge/minecraft:movement/value}} |

## 掉落物

只有小型史莱姆会掉落[[黏液球]]：

{{DropTable|loot_tables/entities/slime.json}}

史莱姆在夜间被玩家杀死时还可能掉落[[月亮碎片]]。

### 经验值

史莱姆被玩家杀死时掉落的[[mcw:经验|经验]]取决于体型：小型为{{xp|1}}，中型为{{xp|2}}，大型为{{xp|4}}，巨大为{{xp|8}}。

## 行为

### 攻击

史莱姆会主动攻击能够看见的玩家、[[铁傀儡]]和[[雪傀儡]]，并对接触到的上述目标造成[[mcw:近战攻击|近战攻击]]伤害。中型和大型史莱姆的两次伤害之间间隔{{@:component_groups/minecraft:slime_large/minecraft:area_attack/damage_cooldown}}秒，巨大史莱姆间隔{{@:component_groups/resurge:slime_huge/minecraft:area_attack/damage_cooldown}}秒。小型史莱姆同样会接近目标，但不造成伤害。

### 移动

史莱姆只能通过[[mcw:跳跃|跳跃]]移动，每次跳跃之间有短暂的停顿，发现目标后停顿缩短。史莱姆不会绕过墙壁或避开悬崖，只会朝目标的方向前进。

史莱姆免疫渗浆效果。

### 分裂

{{thumb|stage:slime_split|由1只大型史莱姆分裂出的4只中型史莱姆|width=240}}

中型、大型和巨大史莱姆死亡时，分裂为2至4只小一级的史莱姆，即**碎块**。参与[[血月]]来袭的史莱姆，在天亮时倒下或随[[头领]]一同倒下时不会分裂。

### 第二条命
{{main|死而复生}}

一段时间内没有被杀死的碎块，会与另一只碎块合并。所需的时间从分裂时开始计算，取决于[[月亮等级]]：

{{Moon table|等待时间（秒）=config:slime/merge_seconds}}

表中的0表示不会合并。自然生成的史莱姆也不会合并。

{{thumb|stage:slime_merge|两只中型碎块互相靠近，即将合并|width=280}}

等待时间结束后，碎块会寻找{{config:slime/merge_range}}格内能够看见、体型相同且同样结束等待的碎块。两只碎块转向对方，朝彼此跳跃，发出黏稠的声音，中间出现绿色的[[mcw:粒子|粒子]]；{{convert|config:slime/warn_ticks}}后，它们合并为1只大一级的史莱姆，生命值为两者之和。周围的空间不足以容纳合并后的史莱姆，或两只碎块与所有玩家的距离均超过48格时，合并不会开始。

若其中一只碎块在合并完成前死亡，或两者未能互相靠近，则合并取消，留存的碎块重新开始等待。

合并后的史莱姆经过同样的等待时间可以继续合并，直至成为巨大史莱姆。它死亡时仍会分裂，但分裂出的史莱姆不会再次合并。

## 音效

{{Sound table|受伤或死亡=mob.slime.small 1.0 0.8–1.2|中型、大型或巨大史莱姆跳跃和落地=mob.slime.big 1.0 0.64–0.96|小型史莱姆跳跃和落地=mob.slime.small 1.0 0.64–0.96|两只碎块互相靠近=dig.honey_block 1.5 0.6|碎块合并=mob.slime.big 1.5 0.7}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=史莱姆分裂出的碎块现在会重新合并。;;加入了只能由合并产生的巨大史莱姆。}}

## 你知道吗

- 体型每大一级，史莱姆的最大生命值变为4倍，而合并只会使两只碎块的生命值相加，因此刚合并的史莱姆的生命值不超过最大值的一半。
- 1只大型史莱姆分裂为4只中型史莱姆时，这些碎块足以先合并为2只大型史莱姆，再合并为1只巨大史莱姆。

## 画廊

{{gallery|stage:slime_swamp=沼泽中的史莱姆|stage:slime_huge=巨大史莱姆和玩家|height=200}}

## 参见

- {{EntityLink|女巫}}
- {{MoonLink|血月}}
- [[死而复生]]

## 导航

{{Navbox|mobs}}
