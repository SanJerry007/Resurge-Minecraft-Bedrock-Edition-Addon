---
title: 沼骸
category: 实体, 敌对生物, 亡灵生物
alias: Bogged
brief: 倒下后散播孢子的骷髅变种
almanac: 地上有绿色的霉点，是它站过。它也凑齐了一起放箭，中箭的人会中毒。倒下时可能炸开一圈孢子，打完退开几步。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=平时:mob:bogged;拉弓:mob:bogged:draw@1.4;倒地:mob:bogged:fallen
|damage=**近战攻击：**<br>{{AutoDmg|@:component_groups/minecraft:melee_attack/minecraft:attack/damage}}<br>**远程攻击：**<br>{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_range/max}}格内，附加5秒[[中毒]]I<br>简单、普通：间隔{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_interval/min}}秒<br>困难：间隔{{@:component_groups/minecraft:ranged_attack_hard/minecraft:behavior.ranged_attack/attack_interval/min}}秒
|equipment={{ItemLink|弓}}<br>随机盔甲，{{slink||自然生成的装备}}
|second=[[#第二条命|散播孢子]]}}

**沼骸（Bogged）**是[[骷髅]]的变种，生成于沼泽和红树林沼泽，射出的箭带有毒素。受到[[mcw:伤害|致命伤害]]时，它可能倒在地上，片刻后散播孢子，使附近的玩家中毒。

## 生成

### 自然生成

{{wikitable|center}}
| 生物群系 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| [[mcw:沼泽|沼泽]]、[[红树林沼泽]] | 40 | 1–2 | 0–7 |

沼骸只在地表生成，[[mcw:难度#和平|和平难度]]下不会生成。

在[[蜘蛛骑士]]中，沼骸可能代替骷髅成为骑手，参见[[蜘蛛]]。

### 来袭
{{main|血月|守灵}}

在沼泽和红树林沼泽，[[血月]]和[[守灵]]来袭中的骷髅由沼骸代替，[[骷髅骑兵]]的骑手也是如此。碑文为“弓手。箭袋随他下葬。”的[[墓碑]]下的骷髅，在这些生物群系中同样由沼骸代替。

## 掉落物

{{DropTable}}

沼骸在夜间被玩家杀死时还可能掉落[[月亮碎片]]，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

### 自然生成的装备

沼骸生成时必定持有弓，并可能穿着盔甲，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

### 经验值

沼骸被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]，每件装备额外提供{{xp|1|3}}经验。

### 剪下蘑菇

玩家对沼骸使用[[剪刀]]时，沼骸头部的蘑菇会消失，并掉落2个蘑菇，每个蘑菇有50%的概率为[[红色蘑菇]]，50%的概率为[[棕色蘑菇]]。每只沼骸只能剪一次。

## 行为

{{thumb|stage:bogged_trail|沼骸在经过的地面上留下的粒子|width=220}}

附近48格内有处于[[mcw:生存模式|生存模式]]或[[mcw:冒险模式|冒险模式]]的玩家时，沼骸每半秒落下一粒暗绿色的[[mcw:粒子|粒子]]。粒子落在它经过的地面上，随后很快消失。

### 第二条命
{{main|死而复生}}

{{thumb|stage:bogged_burst|沼骸即将散播孢子，玩家离开灰白色粒子围成的范围|width=350}}

沼骸受到致命伤害时，有概率不立即死亡，而是倒在地上：

{{Moon table|触发概率=pct config:archer/burst/chance}}

倒地的沼骸先在{{convert|config:second_life/still_ticks}}内静止不动。随后，地面上出现一圈以它为中心、半径为{{config:archer/burst/radius}}格的灰白色粒子，同时传出音高逐渐升高的响声。{{convert|config:archer/burst/warn_ticks}}后，沼骸散播孢子并死亡，掉落的物品和经验与被直接杀死时相同。

散播孢子时仍处于圈内的玩家获得持续{{config:archer/burst/spore_seconds}}秒的中毒I效果。孢子不会被墙壁阻挡，对玩家以外的生物没有影响。

倒地的沼骸不会受到伤害，因此玩家无法阻止它散播孢子。主手持有[[割耳刀]]的玩家以[[mcw:近战攻击|近战攻击]]杀死沼骸时，它会直接死亡。掉入[[mcw:虚空|虚空]]或被[[mcw:命令|命令]]杀死的沼骸，以及作为[[头领]]的沼骸也会直接死亡。

### 齐射
{{main|骷髅}}

[[月亮等级]]不低于{{config:archer/volley/level}}时，沼骸会与玩家附近的其他骷髅类生物一同[[骷髅#齐射|齐射]]。此时沼骸可以攻击{{config:archer/volley/range}}格内的玩家，射出的箭同样附有中毒效果。

### 攻击

沼骸会主动攻击可以看见的玩家、[[铁傀儡]]和不在水中的幼年[[海龟]]。持有[[弓]]时，沼骸向{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_range/max}}格内的目标射箭，在[[mcw:难度|简单和普通难度]]下的间隔为{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_interval/min}}秒，困难难度下为{{@:component_groups/minecraft:ranged_attack_hard/minecraft:behavior.ranged_attack/attack_interval/min}}秒。射出的[[箭]]附有5秒的[[中毒]]I效果。

没有弓或处于水下的沼骸改用[[mcw:近战攻击|近战攻击]]，在普通难度下每次造成{{hp|@:component_groups/minecraft:melee_attack/minecraft:attack/damage}}伤害。

沼骸会躲避{{@:components/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格内的[[狼]]，不会被[[旋风人]]激怒。

沼骸向玩家射击时会预判玩家的移动。预判的程度和箭的散布由月亮等级决定，数值与[[骷髅#预判与散布|骷髅]]相同。

### 移动与抗性

沼骸会在阳光下[[mcw:着火|着火]]，并寻找阴影躲避。沼骸免疫[[mcw:冰冻|冰冻]]，不会[[mcw:溺水|溺水]]。

### 生物族群
{{main|亡灵生物}}

沼骸属于亡灵生物，会受到[[mcw:亡灵杀手|亡灵杀手]]魔咒的额外伤害，被[[瞬间治疗]]伤害，被[[瞬间伤害]]治疗，并且免疫中毒和[[生命恢复]]效果。

### 月亮活动
{{main|月亮活动}}

[[满月]]和血月不会使沼骸[[狂暴]]。在血月的夜晚，主世界中的沼骸获得持续至夜晚结束的[[速度]]I效果，在[[日蚀]]的夜晚则获得速度II效果。

## 音效

{{Sound table|空闲时随机播放=mob.bogged.ambient 1.0 0.8–1.2|受伤=mob.bogged.hurt 1.0 0.8–1.2|死亡=mob.bogged.death 1.0 0.8–1.2|移动=mob.bogged.step 1.0 1.0|射箭=random.bow 1.0 1.0|准备齐射=crossbow.loading.start 3.0 0.5|齐射=random.bow 2.0 0.8|倒地=mob.bogged.death 1.0 1.0|即将散播孢子=break.spore_blossom 1.5 0.41–0.73|散播孢子=mob.slime.squish 2.0 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=沼骸现在会预判玩家的移动，并会与其他骷髅类生物同时放箭。;;沼骸受到致命伤害时，现在可能倒地并散播孢子。}}

## 你知道吗

- 沼骸散播孢子前的响声，是[[mcw:孢子花|孢子花]]被破坏的声音。
- 沼骸齐射时的射程为{{config:archer/volley/range}}格，超过其自身射程的两倍。

## 画廊

{{gallery|stage:bogged_spores=沼骸散播孢子的瞬间|stage:spider_jockey_kinds=由骷髅、流浪者、沼骸和焦骷髅骑乘的蜘蛛骑士|height=170}}

## 参见

- {{EntityLink|流浪者}}
- {{EntityLink|焦骷髅}}
- {{EntityLink|女巫}}

## 导航

{{Navbox|mobs}}
