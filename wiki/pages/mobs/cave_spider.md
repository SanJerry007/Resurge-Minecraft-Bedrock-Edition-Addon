---
title: 洞穴蜘蛛
category: 实体, 敌对生物, 节肢生物
alias: Cave Spider
brief: 体型较小、攻击附带中毒效果的蜘蛛
almanac: 个头小，一格高的缝也钻得过来，先把缝堵上。咬到就中毒。你一跑，它也在你脚前结网，倒下时一样可能钻出一窝小的。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]（亮度等级不高于11时）<br>[[中立生物]]（亮度等级高于11时）
|damage=<b>近战攻击：</b><br>{{AutoDmg|2}}<br><b>附加中毒：</b><br>普通：{{@:component_groups/minecraft:spider_poison_normal/minecraft:attack/effect_duration}}秒<br>困难：{{@:component_groups/minecraft:spider_poison_hard/minecraft:attack/effect_duration}}秒
|second=生成[[小蜘蛛]]}}

**洞穴蜘蛛（Cave Spider）**是一种体型小于[[蜘蛛]]的[[mcw:节肢生物|节肢生物]]，[[mcw:近战攻击|近战攻击]]会使目标[[中毒]]。它与蜘蛛一样会在逃跑的玩家前方结网，受到[[mcw:伤害|致命伤害]]时可能钻出数只[[小蜘蛛]]。

## 生成

### 自然生成

| 生物群系 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| [[mcw:硫黄洞穴|硫黄洞穴]] | 20 | 1 | 0–7 |

洞穴蜘蛛只在地下自然生成，[[mcw:难度|和平难度]]下不会生成。[[mcw:废弃矿井|废弃矿井]]中的[[mcw:刷怪笼|刷怪笼]]也会生成洞穴蜘蛛。

### 骑手

{{thumb|stage:cave_spider_jockey|由骷髅骑乘的洞穴蜘蛛}}

每只洞穴蜘蛛生成时有1%的概率由一只[[骷髅]]骑乘。[[mcw:夜晚|夜晚]]地表的骑手可能为[[流浪者]]、[[沼骸]]或[[焦骷髅]]，取决于所在的[[mcw:生物群系|生物群系]]，规则与[[蜘蛛骑士]]相同。由洞穴蜘蛛承载的骑手不是[[头领]]。

### 月亮活动和遭遇
{{main|月亮活动|遭遇}}

[[血月]]的来袭者中可能包括洞穴蜘蛛。在[[mcw:森林|森林]]、[[mcw:丛林|丛林]]和[[mcw:针叶林|针叶林]]的地表，夜间发生的[[蛛巢]]由蜘蛛和洞穴蜘蛛组成，除头领外，洞穴蜘蛛约占五分之一。

在血月的夜晚，主世界中的洞穴蜘蛛获得持续至夜晚结束的[[速度]]I和[[跳跃提升]]II效果，在[[日蚀]]的夜晚则获得速度II效果。

## 掉落物

{{DropTable}}

洞穴蜘蛛在夜间被玩家杀死时还可能掉落[[月亮碎片]]。

### 经验值

洞穴蜘蛛被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]。

## 行为

### 攻击

洞穴蜘蛛在[[mcw:亮度|亮度等级]]不高于11时主动攻击可以看见的玩家、[[铁傀儡]]和[[雪傀儡]]，亮度等级高于11时只会反击攻击它的生物。洞穴蜘蛛会扑向目标，每次[[mcw:近战攻击|近战攻击]]在普通难度下造成{{hp|@:component_groups/minecraft:spider_poison_normal/minecraft:attack/damage}}伤害，并附加[[中毒]]效果：

{{wikitable|center}}
| [[mcw:难度|难度]] | 中毒的持续时间 |
|---|---|
| 简单 | 无 |
| 普通 | {{@:component_groups/minecraft:spider_poison_normal/minecraft:attack/effect_duration}}秒 |
| 困难 | {{@:component_groups/minecraft:spider_poison_hard/minecraft:attack/effect_duration}}秒 |

{{thumb|stage:cave_spider_gap|穿过墙上一格高的开口的洞穴蜘蛛|side=left}}

洞穴蜘蛛高0.5格、宽0.7格，可以通过1格宽、1格高的通道。它能够攀爬墙壁，在[[蜘蛛网]]中移动时不会减速，并会躲避{{@:components/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格内没有蜷缩的[[犰狳]]。

### 结网
{{main|蜘蛛}}

{{thumb|stage:cave_spider_web|在矿井中向逃跑的玩家前方吐出蛛网的洞穴蜘蛛|width=350}}

玩家逃离洞穴蜘蛛时，洞穴蜘蛛会向玩家的前方吐出蛛网，规则与蜘蛛相同。与玩家相距{{config:spider/web/range/0}}至{{config:spider/web/range/1}}格的洞穴蜘蛛发出嘶叫声并停止移动，{{convert|config:spider/web/warn_ticks}}后吐出蛛网，在地面上一圈白点标示的位置结出最多5个[[蜘蛛网]]。蜘蛛网在{{config:spider/web/stay_seconds}}秒后消失。

### 第二条命
{{main|死而复生}}

洞穴蜘蛛受到致命伤害时，有概率翻倒在地，{{convert|config:second_life/still_ticks}}后从体内钻出数只小蜘蛛。概率和数量与蜘蛛相同：

{{Moon table|触发概率=pct config:spider/burst_chance|小蜘蛛的数量=config:spider/spiderlings}}

从洞穴蜘蛛体内钻出的小蜘蛛，攻击时不附加中毒效果。每只洞穴蜘蛛只进行一次判定。

## 音效

{{Sound table|空闲时随机播放=mob.spider.say 1.0 0.8–1.2|受伤=mob.spider.say 1.0 0.8–1.2|死亡=mob.spider.death 1.0 0.8–1.2|移动=mob.spider.step 0.35 0.9–1.1|准备吐网=mob.cat.hiss 4.0 0.55|翻倒=mob.spider.death 1.0 1.0|钻出小蜘蛛=mob.slime.squish 1.5 0.6|方块/结出蜘蛛网=place.web 2.0 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=洞穴蜘蛛现在会在逃跑的玩家前方结出蜘蛛网。;;洞穴蜘蛛受到致命伤害时，现在可能从体内钻出小蜘蛛。}}

## 画廊

{{gallery|mob:cave_spider=洞穴蜘蛛|mob:cave_spider:spit@0.6=准备吐网的洞穴蜘蛛|mob:cave_spider:fallen=翻倒的洞穴蜘蛛|mob:spiderling=小蜘蛛|height=140}}

## 参见

- {{EntityLink|蜘蛛}}
- {{EntityLink|蠹虫}}
- [[蛛巢]]

## 导航

{{Navbox|mobs}}
