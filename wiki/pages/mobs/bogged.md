---
title: 沼骸
category: 实体, 敌对生物, 亡灵生物
alias: Bogged
brief: 死后散播毒素的骷髅变种
almanac: 地上有菌丝，是它站过。它也凑齐了一起放箭，中箭的人会中毒。倒下时会炸开一圈孢子，打完退开几步。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|damage=**近战攻击：**<br>{{AutoDmg|@:component_groups/minecraft:melee_attack/minecraft:attack/damage}}<br>**远程攻击：**<br>{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_range/max}}格内，附加5秒[[中毒]]I<br>简单、普通：间隔{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_interval/min}}秒<br>困难：间隔{{@:component_groups/minecraft:ranged_attack_hard/minecraft:behavior.ranged_attack/attack_interval/min}}秒
|equipment={{ItemLink|弓}}<br>随机盔甲，{{slink||自然生成的装备}}
|second={{slink||死而复生}}}}

**沼骸（Bogged）**是[[骷髅]]的变种，生成于沼泽和红树林沼泽，射出的箭带有毒素。它受到致命伤害后可能散播毒素，使附近的玩家中毒。

## 生成

### 自然生成

{{wikitable|center}}
| 生物群系 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| [[mcw:沼泽|沼泽]]、[[红树林沼泽]] | 40 | 1–2 | 0–7 |

沼骸只在地表生成，[[mcw:难度#和平|和平难度]]下不会生成。

在[[蜘蛛骑士]]中，沼骸可能代替骷髅成为骑手，参见[[蜘蛛]]。

### 来袭
{{main|遭遇|头领}}

在沼泽和红树林沼泽，参加[[血月]]和[[魂月]]来袭的骷髅由沼骸代替，[[骷髅骑兵]]的骑手也是如此。

## 掉落物

{{DropTable}}

标有[A]的箭为[[mcw:药箭|剧毒之箭]]。

沼骸在夜间被玩家杀死时还可能掉落[[月亮碎片]]，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

### 自然生成的装备

沼骸生成时必定持有弓，并可能穿着盔甲，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

### 经验值

沼骸被玩家杀死时掉落{{xp|5}}经验，每件装备额外提供{{xp|1|3}}经验。

### 剪下蘑菇

玩家对沼骸使用[[剪刀]]时，沼骸头部的蘑菇会消失，并掉落2个蘑菇，每个蘑菇有50%的概率为[[红色蘑菇]]，50%的概率为[[棕色蘑菇]]。每只沼骸只能剪一次。

## 行为

### 攻击

沼骸会主动攻击可以看见的玩家、[[铁傀儡]]和不在水中的幼年[[海龟]]。持有[[弓]]时，沼骸向{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_range/max}}格内的目标射箭，在[[mcw:难度|简单和普通难度]]下的间隔为{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_interval/min}}秒，困难难度下为{{@:component_groups/minecraft:ranged_attack_hard/minecraft:behavior.ranged_attack/attack_interval/min}}秒。射出的[[箭]]附有5秒的[[中毒]]I效果。

没有弓或处于水下的沼骸改用[[mcw:近战攻击|近战攻击]]，在普通难度下每次造成{{hp|@:component_groups/minecraft:melee_attack/minecraft:attack/damage}}伤害。

沼骸会躲避{{@:components/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格内的[[狼]]，不会被[[旋风人]]激怒。

### 射击技巧
{{main|骷髅}}

沼骸会像骷髅一样预判目标的移动方向，在目标接近至{{config:archer/retreat/distance}}格以内时向后跳开，并在玩家瞄准它射击时闪避。这些行为的强度由[[月亮等级]]决定：

{{Moon table|预判的程度=pct config:archer/lead|后跳的概率=pct config:archer/retreat/chance|闪避的概率=pct config:archer/dodge_chance}}

月亮等级不低于{{config:archer/volley/level}}时，若有至少{{config:archer/volley/size}}只骷髅类弓箭手能够看见同一名玩家，则它们会同时向该玩家射击。沼骸在齐射时射出的箭不附带中毒效果。

### 死而复生
{{main|死而复生}}

{{thumb|stage:bogged_burst|准备散播毒素的沼骸}}

沼骸受到[[mcw:伤害|致命伤害]]时有概率不立即死亡，概率由月亮等级决定，[[魂月]]期间必定触发：

{{Moon table|触发的概率=pct config:archer/last/chance}}

触发后，沼骸停止移动，周围出现一圈绿色的[[mcw:粒子|粒子]]。{{convert|config:archer/last/warn_ticks}}后，半径{{config:archer/last/radius}}格内的玩家获得中毒II（8秒），沼骸随即死亡。

在此期间杀死沼骸可以阻止毒素散播。沼骸死亡时可能掉落[[残魂]]。

### 移动与抗性

沼骸会在阳光下[[mcw:着火|着火]]，并寻找阴影躲避。沼骸免疫[[mcw:冰冻|冰冻]]，不会[[mcw:溺水|溺水]]。

### 生物族群
{{main|亡灵生物}}

沼骸属于亡灵生物，会受到[[mcw:亡灵杀手|亡灵杀手]]魔咒的额外伤害，被[[瞬间治疗]]伤害，被[[瞬间伤害]]治疗，并且免疫中毒和[[生命恢复]]效果。

### 月亮活动

[[满月]]和[[血月]]不会使沼骸[[狂暴]]。血月期间，沼骸获得[[速度]]I。

## 音效

{{Sound table|空闲时随机播放=mob.bogged.ambient 1.0 0.8–1.2|受伤=mob.bogged.hurt 1.0 0.8–1.2|死亡=mob.bogged.death 1.0 0.8–1.2|移动=mob.bogged.step 1.0 1.0|射箭=random.bow 1.0 1.0|准备齐射=crossbow.loading.start 1.5 0.6|触发第二条命=mob.slime.squish 1.5 0.7}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=沼骸现在会预判射击、齐射、后跳和闪避。;;沼骸现在拥有第二条命，会在死亡前散播毒素。}}

## 画廊

{{gallery|stage:skeleton_kinds=骷髅、流浪者、沼骸和焦骷髅|stage:spider_jockey_kinds=由不同骷髅类生物骑乘的蜘蛛骑士|height=170}}

## 参见

- {{EntityLink|流浪者}}
- {{EntityLink|焦骷髅}}
- {{EntityLink|女巫}}

## 导航

{{Navbox|mobs}}
