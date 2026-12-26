---
title: 流浪者
category: 实体, 敌对生物, 亡灵生物
alias: Stray
brief: 倒下后释放寒霜的骷髅变种
almanac: 地上有霜，是它站过。它也凑齐了一起放箭，中箭的人走不快。倒下时可能炸开一圈霜，打完退开几步。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=平时:mob:stray;拉弓:mob:stray:draw@1.4;倒地:mob:stray:fallen
|damage=**近战攻击：**<br>{{AutoDmg|@:component_groups/minecraft:melee_attack/minecraft:attack/damage}}<br>附加缓慢I（{{@:component_groups/minecraft:melee_attack/minecraft:attack/effect_duration}}秒）<br>**远程攻击：**<br>{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_range/max}}格内，附加30秒[[缓慢]]I<br>简单、普通：间隔{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_interval/min}}秒<br>困难：间隔{{@:component_groups/minecraft:ranged_attack_hard/minecraft:behavior.ranged_attack/attack_interval/min}}秒
|equipment={{ItemLink|弓}}<br>随机盔甲，{{slink||自然生成的装备}}
|second=[[#第二条命|释放寒霜]]}}

**流浪者（Stray）**是[[骷髅]]的变种，生成于积雪的生物群系，射出的箭会使目标减速。受到[[mcw:伤害|致命伤害]]时，它可能倒在地上，片刻后释放寒霜，冻伤附近的玩家。

## 生成

### 自然生成

{{wikitable|center}}
| 生物群系 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| 积雪的陆地生物群系（[[冰封洞穴]]除外） | 120 | 1–2 | 0–7 |
| [[mcw:冻洋|冻洋]]、[[mcw:冰冻深海|冰冻深海]] | 120 | 1–2 | 0–7 |
| 冰封洞穴 | 10 | 1–2 | 0–7 |

在冰封洞穴中，流浪者在地表和地下均可生成。在其他陆地生物群系中，流浪者只在地表生成。在冻洋和冰冻深海中，流浪者只在高度为60至66格的位置生成。[[mcw:难度#和平|和平难度]]下不会生成。

除冰封洞穴外，在上述生物群系自然生成的流浪者有{{weight @:events/change_to_skeleton/sequence/1/randomize 0}}的概率在{{@:component_groups/minecraft:revert_to_skeleton/minecraft:transformation/delay/value}}秒后转化为骷髅，位于地下时必定转化。

在[[蜘蛛骑士]]中，流浪者可能代替骷髅成为骑手，参见[[蜘蛛]]。

### 来袭
{{main|血月|守灵|骨雨}}

在积雪的生物群系，[[血月]]和[[守灵]]来袭中的骷髅由流浪者代替，[[骷髅骑兵]]的骑手也是如此。碑文为“弓手。箭袋随他下葬。”的[[墓碑]]下的骷髅，在这些生物群系中同样由流浪者代替。

在积雪的生物群系，玩家在[[mcw:夜晚|夜间]]遭遇的[[骨雨]]由流浪者组成。

### 转化

{{thumb|stage:skeleton_freeze|陷入细雪的骷髅和转化后的流浪者}}

没有穿戴[[mcw:皮革盔甲|皮革盔甲]]的骷髅在[[细雪]]中停留{{skeleton:component_groups/in_powder_snow/minecraft:timer/time/min}}秒后会转化为流浪者，并保留原有的装备。处于[[死门]]状态的骷髅不会转化。

## 掉落物

{{DropTable}}

流浪者在夜间被玩家杀死时还可能掉落[[月亮碎片]]，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

### 自然生成的装备

流浪者生成时必定持有弓，并可能穿着盔甲，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

### 经验值

流浪者被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]，每件装备额外提供{{xp|1|3}}经验。

## 行为

{{thumb|stage:stray_trail|流浪者在经过的地面上留下的粒子|width=220}}

附近48格内有处于[[mcw:生存模式|生存模式]]或[[mcw:冒险模式|冒险模式]]的玩家时，流浪者每半秒落下一粒浅蓝色的[[mcw:粒子|粒子]]。粒子落在它经过的地面上，随后很快消失。

### 第二条命
{{main|死而复生}}

{{thumb|stage:stray_burst|流浪者即将释放寒霜，玩家离开灰白色粒子围成的范围|width=350}}

流浪者受到致命伤害时，有概率不立即死亡，而是倒在地上：

{{Moon table|触发概率=pct config:archer/burst/chance}}

倒地的流浪者先在{{convert|config:second_life/still_ticks}}内静止不动。随后，地面上出现一圈以它为中心、半径为{{config:archer/burst/radius}}格的灰白色粒子，同时传出音高逐渐升高的响声。{{convert|config:archer/burst/warn_ticks}}后，流浪者释放寒霜并死亡，掉落的物品和经验与被直接杀死时相同。

释放寒霜时仍处于圈内的玩家受到{{hp|config:archer/burst/frost_damage}}[[mcw:冰冻|冰冻]]伤害，并获得持续{{config:archer/burst/frost_seconds}}秒的缓慢IV效果。寒霜不会被墙壁阻挡，对玩家以外的生物没有影响。

倒地的流浪者不会受到伤害，因此玩家无法阻止它释放寒霜。主手持有[[割耳刀]]的玩家以[[mcw:近战攻击|近战攻击]]杀死流浪者时，它会直接死亡。掉入[[mcw:虚空|虚空]]或被[[mcw:命令|命令]]杀死的流浪者，以及作为[[头领]]的流浪者也会直接死亡。

### 齐射
{{main|骷髅}}

[[月亮等级]]不低于{{config:archer/volley/level}}时，流浪者会与玩家附近的其他骷髅类生物一同[[骷髅#齐射|齐射]]。此时流浪者可以攻击{{config:archer/volley/range}}格内的玩家，射出的箭同样附有缓慢效果。

### 攻击

流浪者会主动攻击可以看见的玩家、[[铁傀儡]]和不在水中的幼年[[海龟]]。持有[[弓]]时，流浪者向{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_range/max}}格内的目标射箭，在[[mcw:难度|简单和普通难度]]下的间隔为{{@:component_groups/minecraft:ranged_attack/minecraft:behavior.ranged_attack/attack_interval/min}}秒，困难难度下为{{@:component_groups/minecraft:ranged_attack_hard/minecraft:behavior.ranged_attack/attack_interval/min}}秒。射出的[[箭]]附有30秒的[[缓慢]]I效果。

没有弓或处于水下的流浪者改用[[mcw:近战攻击|近战攻击]]，在普通难度下每次造成{{hp|@:component_groups/minecraft:melee_attack/minecraft:attack/damage}}伤害，并施加{{@:component_groups/minecraft:melee_attack/minecraft:attack/effect_duration}}秒的缓慢效果。

流浪者会躲避{{@:components/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格内的[[狼]]，不会被[[旋风人]]激怒。

流浪者向玩家射击时会预判玩家的移动。预判的程度和箭的散布由月亮等级决定，数值与[[骷髅#预判与散布|骷髅]]相同。

### 移动与抗性

流浪者会在阳光下[[mcw:着火|着火]]，并寻找阴影躲避。流浪者免疫冰冻，不会[[mcw:溺水|溺水]]，踩踏[[mcw:脆冰|脆冰]]时不会使其碎裂。

### 生物族群
{{main|亡灵生物}}

流浪者属于亡灵生物，会受到[[mcw:亡灵杀手|亡灵杀手]]魔咒的额外伤害，被[[瞬间治疗]]伤害，被[[瞬间伤害]]治疗，并且免疫[[中毒]]和[[生命恢复]]效果。

### 月亮活动
{{main|月亮活动}}

[[满月]]和血月不会使流浪者[[狂暴]]。在血月的夜晚，主世界中的流浪者获得持续至夜晚结束的[[速度]]I效果，在[[日蚀]]的夜晚则获得速度II效果。

## 音效

{{Sound table|空闲时随机播放=mob.stray.ambient 1.0 0.8–1.2|受伤=mob.stray.hurt 1.0 0.8–1.2|死亡=mob.stray.death 1.0 0.8–1.2|移动=mob.stray.step 1.0 1.0|射箭=random.bow 1.0 1.0|准备齐射=crossbow.loading.start 3.0 0.5|齐射=random.bow 2.0 0.8|倒地=mob.stray.death 1.0 1.0|即将释放寒霜=block.frosted_ice.break 1.5 0.41–0.73|释放寒霜=random.glass 2.0 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=流浪者现在会预判玩家的移动，并会与其他骷髅类生物同时放箭。;;流浪者受到致命伤害时，现在可能倒地并释放寒霜。}}

## 你知道吗

- 流浪者释放寒霜前的响声，是[[mcw:霜冰|霜冰]]破碎的声音。
- 流浪者齐射时的射程为{{config:archer/volley/range}}格，超过其自身射程的两倍。

## 画廊

{{gallery|stage:stray_frost=流浪者释放寒霜的瞬间|stage:spider_jockey_kinds=由骷髅、流浪者、沼骸和焦骷髅骑乘的蜘蛛骑士|height=170}}

## 参见

- {{EntityLink|沼骸}}
- {{EntityLink|焦骷髅}}
- {{EntityLink|极寒之噬}}

## 导航

{{Navbox|mobs}}
