---
title: 远古守卫者
category: 实体, 敌对生物
alias: Elder Guardian, 漩涡#漩涡, 吞噬#吞噬
brief: 会掀起漩涡并吞噬守卫者的水生敌对生物
almanac: 水里起了漩涡，它要把人卷过去，卷到跟前就放电。躲到柱子后面就卷不动。
---
{{vanilla page}}

{{about|守卫者的强化变种|普通的守卫者|守卫者}}

{{Infobox entity|type=[[敌对生物]]
|spawn=[[mcw:海底神殿|海底神殿]]
|damage=<b>激光：</b><br>普通：{{elder_guardian:components/minecraft:attack/damage}}<br><b>放电：</b><br>{{config:elder_guardian/shock/damage}}
|second=[[#吞噬|吞噬]]}}

**远古守卫者（Elder Guardian）**是一种生成于[[mcw:海底神殿|海底神殿]]的水生[[敌对生物]]，是[[守卫者]]更强大的变种。它能够掀起漩涡吸引玩家，并可能在受到致命伤害时吞噬附近的守卫者。

## 生成

每座[[mcw:海底神殿|海底神殿]]生成时会包含3只远古守卫者，一只位于顶层的房间，其余两只分别位于两个侧翼。远古守卫者不会再次生成，规则与原版相同。

## 掉落物

{{DropTable}}

[[mcw:夜晚|夜晚]]被玩家杀死的远古守卫者有概率额外掉落1个[[月亮碎片]]，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

吞噬过守卫者的远古守卫者死亡时，若半径{{config:soul/range}}格内有玩家，则有{{pct config:soul/chance}}的概率掉落1个[[残魂]]，[[魂月]]期间必定掉落。

### 经验值

远古守卫者被玩家杀死时掉落{{xp|10}}经验。

## 行为

远古守卫者不会自然消失，[[mcw:难度|和平难度]]除外。远古守卫者被玩家接近时不会游开。

### 攻击

远古守卫者会主动攻击{{elder_guardian:components/minecraft:follow_range/value}}格内能够看见的玩家、[[鱿鱼]]、[[mcw:发光鱿鱼|发光鱿鱼]]和[[美西螈]]。激光在普通难度下造成{{hp|elder_guardian:components/minecraft:attack/damage}}伤害，并附加少量[[mcw:伤害#魔法伤害|魔法伤害]]。远古守卫者还会使附近的玩家获得[[mcw:挖掘疲劳|挖掘疲劳]]III效果。以上特性与原版相同。

### 漩涡

{{thumb|stage:elder_guardian_vortex|掀起漩涡的远古守卫者，光圈向中心收缩|width=300}}

当半径{{config:elder_guardian/range}}格内有玩家时，远古守卫者会掀起漩涡。漩涡依次分为四个阶段：

| 阶段 | 持续时间 | 效果 |
|---|---|---|
| 预警 | {{ticks config:elder_guardian/warn_ticks}}秒 | 光圈从{{config:elder_guardian/range}}格外向远古守卫者收缩，并响起低沉的叫声 |
| 吸引 | {{ticks config:elder_guardian/pull_ticks}}秒 | 将{{config:elder_guardian/range}}格内位于[[水]]中的玩家拉向远古守卫者 |
| 充能 | {{ticks config:elder_guardian/shock/warn_ticks}}秒 | 周围出现半径{{config:elder_guardian/shock/radius}}格的光圈 |
| 放电 | 瞬间 | 对{{config:elder_guardian/shock/radius}}格内位于水中的玩家造成{{hp|config:elder_guardian/shock/damage}}伤害 |

两次漩涡之间的间隔由月亮等级决定，从预警开始时计算：

{{Moon table|间隔（秒）=config:elder_guardian/every_seconds}}

以下玩家不会被漩涡吸引：

- 离开水面的玩家。
- 与远古守卫者之间有方块阻隔的玩家。
- 距离远古守卫者不足2.5格的玩家。
- 处于[[mcw:创造模式|创造模式]]或[[mcw:旁观模式|旁观模式]]的玩家。

方块只能阻止吸引，不能阻止放电。远古守卫者死亡后，漩涡立即停止。

### 放电

{{thumb|stage:elder_guardian_shock|漩涡结束后充能的远古守卫者，光圈标出放电的范围|width=300}}

远古守卫者的放电只在漩涡结束时发生，不会使其自身死亡。[[守卫者]]的放电则由致命伤害触发，两者的差别如下：

| 项目 | 远古守卫者 | 守卫者 |
|---|---|---|
| 触发 | 漩涡结束 | 受到致命伤害 |
| 预警 | {{ticks config:elder_guardian/shock/warn_ticks}}秒 | {{ticks config:guardian/shock/warn_ticks}}秒 |
| 半径 | {{config:elder_guardian/shock/radius}}格 | {{config:guardian/shock/radius}}格 |
| 伤害 | {{hp|config:elder_guardian/shock/damage}} | {{hp|config:guardian/shock/damage}} |
| 自身 | 存活 | 死亡 |

放电造成的伤害属于闪电伤害，可以被[[mcw:盔甲|盔甲]]减少。

### 吞噬
{{main|死而复生}}

远古守卫者受到致命伤害时，若半径{{config:elder_guardian/devour_range}}格内有守卫者，则有概率吞噬其中的所有守卫者。概率由月亮等级决定，[[魂月]]期间必定触发：

{{Moon table|吞噬的概率=pct config:elder_guardian/devour_chance}}

被吞噬的守卫者直接消失，不掉落物品和经验。每吞噬一只守卫者，远古守卫者恢复最大生命值的{{pct config:elder_guardian/devour_heal}}，7只及以上时恢复全部生命值：

| 守卫者数量 | 吞噬后的生命值 |
|---|---|
| 1 | {{hp|12}} |
| 2 | {{hp|24}} |
| 3 | {{hp|36}} |
| 4 | {{hp|48}} |
| 5 | {{hp|60}} |
| 6 | {{hp|72}} |
| 7及以上 | {{hp|80}} |

每只远古守卫者只会判定一次，吞噬之后再次受到致命伤害时会死亡。若附近没有守卫者，则不进行判定，之后守卫者进入范围时仍可能触发。

被玩家手持[[断生之刃]]以[[mcw:近战攻击|近战攻击]]杀死的远古守卫者不会吞噬守卫者。

### 月亮活动

[[血月]]期间，漩涡的间隔最短，远古守卫者获得[[mcw:速度（状态效果）|速度]]I。远古守卫者不会在[[金月]]期间镀金，也不会在[[魂月]]期间重新站起。

## 音效

{{Sound table|空闲时随机播放=mob.elderguardian.idle|受伤=mob.elderguardian.hit|死亡=mob.elderguardian.death|在陆地上弹跳=mob.elderguardian.flop|给予挖掘疲劳效果=mob.elderguardian.curse|掀起漩涡前预警=mob.elderguardian.curse 2.0 0.6|放电前充能=conduit.activate 2.0 1.4|放电=conduit.attack 3.0 1.0|吞噬守卫者=mob.elderguardian.hit 3.0 0.5}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=远古守卫者现在会掀起漩涡，并在漩涡结束时放电。;;远古守卫者受到致命伤害时现在可能吞噬附近的守卫者。}}

## 你知道吗

- 漩涡的预警使用了给予挖掘疲劳效果时的音效，但音高较低。
- 远古守卫者之间不会互相吞噬，也不会形成[[电网]]。

## 画廊

{{gallery|mob:elder_guardian=远古守卫者|mob:guardian=守卫者|height=160}}

## 参见

- {{EntityLink|守卫者}}
- [[死而复生]]
- [[残魂]]
- {{ItemLink|断生之刃}}

## 导航

{{Navbox|mobs}}
