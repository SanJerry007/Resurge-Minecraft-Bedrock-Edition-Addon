---
title: 流浪者
category: 实体, 敌对生物, 亡灵生物
alias: Stray
brief: 死后释放寒气的骷髅变种
almanac: 地上有霜，是它站过。它也凑齐了一起放箭，中箭的人走不快。倒下时会炸开一圈霜，打完退开几步。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|damage=**近战攻击：**<br>{{AutoDmg|@:component_groups/minecraft:melee_attack/minecraft:attack/damage}}<br>附加缓慢I（{{@:component_groups/minecraft:melee_attack/minecraft:attack/effect_duration}}秒）<br>**远程攻击：**<br>{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_range/max}}格内，附加30秒[[缓慢]]I<br>简单、普通：间隔{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_interval/min}}秒<br>困难：间隔{{@:component_groups/minecraft:ranged_attack_hard/minecraft:behavior.ranged_attack/attack_interval/min}}秒
|equipment={{ItemLink|弓}}<br>随机盔甲，{{slink||自然生成的装备}}
|second={{slink||死而复生}}}}

**流浪者（Stray）**是[[骷髅]]的变种，生成于积雪的生物群系，射出的箭会使目标减速。它受到致命伤害后可能释放寒气，冻伤附近的玩家。

## 生成

### 自然生成

{{wikitable|center}}
| 生物群系 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| 积雪的陆地生物群系（[[冰洞]]除外） | 120 | 1–2 | 0–7 |
| [[mcw:冻洋|冻洋]]、[[mcw:冰冻深海|冰冻深海]] | 120 | 1–2 | 0–7 |
| 冰洞 | 10 | 1–2 | 0–7 |

在陆地生物群系中，流浪者只在地表生成。在冻洋和冰冻深海中，流浪者只在高度为60至66格的位置生成。[[mcw:难度#和平|和平难度]]下不会生成。

在[[蜘蛛骑士]]中，流浪者可能代替骷髅成为骑手，参见[[蜘蛛]]。

### 来袭
{{main|遭遇|头领}}

在寒冷和积雪的生物群系，参加[[血月]]和[[魂月]]来袭的骷髅由流浪者代替，[[骷髅骑兵]]的骑手也是如此。在积雪的生物群系中，[[骨雨]]也由流浪者组成。

### 转化

{{thumb|stage:skeleton_freeze|陷入细雪的骷髅和转化后的流浪者}}

没有穿戴[[mcw:皮革盔甲|皮革盔甲]]的骷髅在[[细雪]]中停留{{skeleton:component_groups/in_powder_snow/minecraft:timer/time/min}}秒后会转化为流浪者，并保留原有的装备。处于[[死门]]状态的骷髅不会转化。

## 掉落物

{{DropTable}}

标有[A]的箭为[[mcw:药箭|迟缓之箭]]。

流浪者在夜间被玩家杀死时还可能掉落[[月亮碎片]]，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

### 自然生成的装备

流浪者生成时必定持有弓，并可能穿着盔甲，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

### 经验值

流浪者被玩家杀死时掉落{{xp|5}}经验，每件装备额外提供{{xp|1|3}}经验。

## 行为

### 攻击

流浪者会主动攻击可以看见的玩家、[[铁傀儡]]和不在水中的幼年[[海龟]]。持有[[弓]]时，流浪者向{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_range/max}}格内的目标射箭，在[[mcw:难度|简单和普通难度]]下的间隔为{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_interval/min}}秒，困难难度下为{{@:component_groups/minecraft:ranged_attack_hard/minecraft:behavior.ranged_attack/attack_interval/min}}秒。射出的[[箭]]附有30秒的[[缓慢]]I效果。

没有弓或处于水下的流浪者改用[[mcw:近战攻击|近战攻击]]，在普通难度下每次造成{{hp|@:component_groups/minecraft:melee_attack/minecraft:attack/damage}}伤害，并施加{{@:component_groups/minecraft:melee_attack/minecraft:attack/effect_duration}}秒的缓慢效果。

流浪者会躲避{{@:components/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格内的[[狼]]，不会被[[旋风人]]激怒。

### 射击技巧
{{main|骷髅}}

流浪者会像骷髅一样预判目标的移动方向，在目标接近至{{config:archer/retreat/distance}}格以内时向后跳开，并在玩家瞄准它射击时闪避。这些行为的强度由[[月亮等级]]决定：

{{Moon table|预判的程度=pct config:archer/lead|后跳的概率=pct config:archer/retreat/chance|闪避的概率=pct config:archer/dodge_chance}}

月亮等级不低于{{config:archer/volley/level}}时，若有至少{{config:archer/volley/size}}只骷髅类弓箭手能够看见同一名玩家，则它们会同时向该玩家射击。流浪者在齐射时射出的箭不附带缓慢效果。

### 死而复生
{{main|死而复生}}

{{thumb|stage:stray_burst|准备释放寒气的流浪者}}

流浪者受到[[mcw:伤害|致命伤害]]时有概率不立即死亡，概率由月亮等级决定，[[魂月]]期间必定触发：

{{Moon table|触发的概率=pct config:archer/last/chance}}

触发后，流浪者停止移动，周围出现一圈浅蓝色的[[mcw:粒子|粒子]]。{{convert|config:archer/last/warn_ticks}}后，半径{{config:archer/last/radius}}格内的玩家受到{{hp|config:archer/last/frost_damage}}[[mcw:冰冻|冰冻]]伤害，并获得缓慢IV（5秒），流浪者随即死亡。

在此期间杀死流浪者可以阻止寒气释放。流浪者死亡时可能掉落[[残魂]]。

### 移动与抗性

流浪者会在阳光下[[mcw:着火|着火]]，并寻找阴影躲避。流浪者免疫冰冻，不会[[mcw:溺水|溺水]]，踩踏[[mcw:脆冰|脆冰]]时不会使其碎裂。

### 生物族群
{{main|亡灵生物}}

流浪者属于亡灵生物，会受到[[mcw:亡灵杀手|亡灵杀手]]魔咒的额外伤害，被[[瞬间治疗]]伤害，被[[瞬间伤害]]治疗，并且免疫[[中毒]]和[[生命恢复]]效果。

### 月亮活动

[[满月]]和[[血月]]不会使流浪者[[狂暴]]。血月期间，流浪者获得[[速度]]I。

## 音效

{{Sound table|空闲时随机播放=mob.stray.ambient 1.0 0.8–1.2|受伤=mob.stray.hurt 1.0 0.8–1.2|死亡=mob.stray.death 1.0 0.8–1.2|移动=mob.stray.step 1.0 1.0|射箭=random.bow 1.0 1.0|准备齐射=crossbow.loading.start 1.5 0.6|触发第二条命=random.glass 1.5 0.7}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=流浪者现在会预判射击、齐射、后跳和闪避。;;流浪者现在拥有第二条命，会在死亡前释放寒气。}}

## 画廊

{{gallery|stage:skeleton_kinds=骷髅、流浪者、沼骸和焦骷髅|stage:spider_jockey_kinds=由不同骷髅类生物骑乘的蜘蛛骑士|height=170}}

## 参见

- {{EntityLink|沼骸}}
- {{EntityLink|焦骷髅}}
- {{EntityLink|极寒之噬}}

## 导航

{{Navbox|mobs}}
