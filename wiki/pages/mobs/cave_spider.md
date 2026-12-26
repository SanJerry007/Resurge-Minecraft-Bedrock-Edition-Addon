---
title: 洞穴蜘蛛
category: 实体, 敌对生物, 节肢生物
alias: Cave Spider
brief: 体型较小、攻击附带中毒效果的蜘蛛
almanac: 个头小，一格高的缝也钻得过来，先把缝堵上。咬到就中毒。你一跑，它也在你脚前结网，倒下时一样会炸出一窝小的。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]（亮度等级不高于11时）<br>[[中立生物]]（亮度等级高于11时）
|damage=<b>近战攻击：</b><br>{{AutoDmg|2}}<br><b>附加中毒：</b><br>普通：{{@:component_groups/minecraft:spider_poison_normal/minecraft:attack/effect_duration}}秒<br>困难：{{@:component_groups/minecraft:spider_poison_hard/minecraft:attack/effect_duration}}秒
|second=生成[[小蜘蛛]]}}

**洞穴蜘蛛（Cave Spider）**是一种体型小于[[蜘蛛]]的[[mcw:节肢生物|节肢生物]]，近战攻击会使目标[[中毒]]。它与蜘蛛一样能够吐网和合围玩家，死亡后可能生成[[小蜘蛛]]。

## 生成

### 自然生成

| 生物群系 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| [[mcw:硫黄洞穴|硫黄洞穴]] | 20 | 1 | 0–7 |

洞穴蜘蛛只在地下自然生成，[[mcw:难度|和平难度]]下不会生成。[[mcw:废弃矿井|废弃矿井]]中的[[mcw:刷怪笼|刷怪笼]]也会生成洞穴蜘蛛。

### 骑手

{{thumb|stage:cave_spider_jockey|由骷髅骑乘的洞穴蜘蛛}}

每只洞穴蜘蛛生成时有1%的概率由一只[[骷髅]]骑乘。[[mcw:夜晚|夜晚]]地表的骑手可能为[[流浪者]]、[[沼骸]]或[[焦骷髅]]，取决于所在的[[mcw:生物群系|生物群系]]，规则与[[蜘蛛骑士]]相同。由洞穴蜘蛛承载的骑手不是[[头领]]。

### 来袭
{{main|血月|遭遇}}

洞穴蜘蛛会少量出现在[[血月]]的来袭中。在[[mcw:森林|森林]]、[[mcw:丛林|丛林]]和[[mcw:针叶林|针叶林]]的地表，夜间发生的[[蛛巢]]由蜘蛛和洞穴蜘蛛组成，其中洞穴蜘蛛约占五分之一。

## 掉落物

{{DropTable}}

洞穴蜘蛛在夜间被玩家杀死时还可能掉落[[月亮碎片]]。

### 经验值

洞穴蜘蛛被玩家杀死时掉落{{xp|5}}经验。

## 行为

### 攻击

洞穴蜘蛛在[[mcw:亮度|亮度等级]]不高于11时主动攻击可以看见的玩家、[[铁傀儡]]和[[雪傀儡]]，亮度等级高于11时只会反击攻击它的生物。洞穴蜘蛛会扑向目标，每次[[mcw:近战攻击|近战攻击]]在普通难度下造成{{hp|@:component_groups/minecraft:spider_poison_normal/minecraft:attack/damage}}伤害，并附加[[中毒]]效果：

{{wikitable|center}}
| [[mcw:难度|难度]] | 中毒的持续时间 |
|---|---|
| 简单 | 无 |
| 普通 | {{@:component_groups/minecraft:spider_poison_normal/minecraft:attack/effect_duration}}秒 |
| 困难 | {{@:component_groups/minecraft:spider_poison_hard/minecraft:attack/effect_duration}}秒 |

洞穴蜘蛛高0.5格、宽0.7格，可以通过1格宽、1格高的通道。它能够攀爬墙壁，在[[蜘蛛网]]中移动时不会减速，并会躲避{{@:components/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格内没有蜷缩的[[犰狳]]。

### 吐网
{{main|蜘蛛}}

{{thumb|stage:cave_spider_web|在矿井中向玩家吐网的洞穴蜘蛛}}

洞穴蜘蛛会向{{config:spider/web/range/0}}至{{config:spider/web/range/1}}格内可以看见的玩家吐出蛛网，使其获得[[缓慢]]II（{{config:spider/web/slow_seconds}}秒），并在其所在位置留下一个存在{{config:spider/web/stay_seconds}}秒的蜘蛛网。玩家正在远离洞穴蜘蛛，或位置比洞穴蜘蛛高3格以上时，洞穴蜘蛛会优先吐网。

洞穴蜘蛛吐网前会停止移动{{convert|config:spider/web/warn_ticks}}并发出叫声，之后需要等待{{config:spider/web/cooldown_seconds}}秒才能再次吐网。落点的预判程度随[[月亮等级]]提高。当游戏规则{{gamerule|mobGriefing}}为`false`时，不会留下蜘蛛网。

### 合围

{{thumb|stage:cave_spider_pack|与蜘蛛一同包围玩家的洞穴蜘蛛|side=left}}

月亮等级不低于{{config:spider/pack/level}}时，玩家半径16格内的洞穴蜘蛛与蜘蛛合计达到{{config:spider/pack/size}}只即可进行合围。它们会均匀分布在玩家周围半径{{config:spider/pack/ring}}格的圆周上，在一声低沉的叫声后同时扑向玩家。

合围中的洞穴蜘蛛与蜘蛛没有区别，两者可以混合组成同一个包围圈。

### 第二条命
{{main|死而复生}}

洞穴蜘蛛死亡时可能生成小蜘蛛，概率和数量与蜘蛛相同：

{{Moon table|概率=pct config:spider/burst_chance|小蜘蛛的数量=config:spider/spiderlings}}

[[魂月]]期间必定生成。掉入[[mcw:虚空|虚空]]或被玩家手持[[断生之刃]]以近战攻击杀死的洞穴蜘蛛不会生成小蜘蛛。由洞穴蜘蛛生成的小蜘蛛攻击时不附加中毒效果。

### 月亮活动

血月期间，洞穴蜘蛛获得速度I和跳跃提升II。[[金月]]期间，洞穴蜘蛛有机会成为镀金怪物。

## 音效

{{Sound table|空闲时随机播放=mob.spider.say 1.0 0.8–1.2|受伤=mob.spider.say 1.0 0.8–1.2|死亡=mob.spider.death 1.0 0.8–1.2|移动=mob.spider.step 0.35 0.9–1.1|准备吐网=mob.spider.say 1.5 1.8|合围后即将扑击=mob.spider.say 2.0 0.6|钻出小蜘蛛=mob.slime.squish 1.0 1.4}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=洞穴蜘蛛现在会向玩家吐出蛛网。;;三只以上的洞穴蜘蛛和蜘蛛现在会合围玩家并同时扑击。;;洞穴蜘蛛死亡后现在可能生成小蜘蛛。}}

## 画廊

{{gallery|mob:cave_spider=洞穴蜘蛛|mob:spiderling=小蜘蛛|height=140}}

## 参见

- {{EntityLink|蜘蛛}}
- {{EntityLink|蠹虫}}
- {{ItemLink|蛛网护符}}

## 导航

{{Navbox|mobs}}
