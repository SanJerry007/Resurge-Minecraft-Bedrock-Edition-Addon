---
title: 蜘蛛
category: 实体, 敌对生物, 节肢生物
alias: Spider, 小蜘蛛#小蜘蛛, Spiderling, 蜘蛛骑士#蜘蛛骑士, Spider Jockey, 蛛丝球#结网, Web Ball
also: spiderling, web_ball
brief: 在逃跑的玩家前方结网的节肢生物
almanac: 有网的地方就有它。你一跑，它就在你脚前结网，站住了打。倒下时可能钻出一窝小的，留点力气。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]（亮度等级不高于11时）<br>[[中立生物]]（亮度等级高于11时）
|images=:mob:spider=蜘蛛+mob:spiderling=小蜘蛛
|second=生成[[#小蜘蛛|小蜘蛛]]}}

**蜘蛛（Spider）**是一种在黑暗中主动攻击玩家的[[mcw:节肢生物|节肢生物]]，能够攀爬墙壁。它会在逃跑的玩家前方结出[[蜘蛛网]]；受到[[mcw:伤害|致命伤害]]时，体内可能钻出数只[[#小蜘蛛|小蜘蛛]]。

## 生成

### 自然生成

| 生物群系 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| [[mcw:主世界|主世界]]大部分生物群系（[[mcw:硫黄洞穴|硫黄洞穴]]、[[冰封洞穴]]除外） | 100 | 1 | 0–7 |
| [[冰封洞穴]] | 50 | 1 | 0–7 |

蜘蛛在地表和地下均可生成，[[mcw:难度|和平难度]]下不会生成。

### 蜘蛛骑士

{{thumb|stage:spider_jockey|由骷髅骑乘的蜘蛛骑士}}

每只蜘蛛生成时有1%的概率成为**蜘蛛骑士（Spider Jockey）**，即由一只[[骷髅]]骑乘的蜘蛛。在[[mcw:夜晚|夜晚]]的地表，部分生物群系中的骑手有80%的概率由以下生物代替，其余情况下仍为骷髅：

| 生物群系 | 骑手 |
|---|---|
| 积雪的生物群系 | {{EntityLink|流浪者}} |
| [[mcw:沼泽|沼泽]]、[[红树林沼泽]] | {{EntityLink|沼骸}} |
| [[沙漠]] | {{EntityLink|焦骷髅}} |

[[下界]]中的骑手有80%的概率为[[凋灵骷髅]]。白天在地表生成的蜘蛛不会成为蜘蛛骑士。

### 月亮活动和遭遇
{{main|月亮活动|遭遇|守灵}}

[[血月]]和守灵期间的来袭者中可能包括蜘蛛。在[[mcw:森林|森林]]、[[mcw:丛林|丛林]]和[[mcw:针叶林|针叶林]]的地表，玩家还可能在夜间遇到由蜘蛛和[[洞穴蜘蛛]]组成的[[蛛巢]]。

蜘蛛骑士是[[头领]]之一，可能带领血月和守灵的最后一次来袭，也会带领蛛巢。附近只有一名玩家时，每次出现{{config:captains/spider_jockey/0/count}}只蜘蛛骑士，玩家较多时数量增加。此时只有骑手是头领，被骑乘的蜘蛛与其他蜘蛛相同。

在血月的夜晚，主世界中的蜘蛛获得持续至夜晚结束的[[速度]]I和[[跳跃提升]]II效果，在[[日蚀]]的夜晚则获得速度II效果。

## 变种

### 小蜘蛛

{{thumb|mob:spiderling|小蜘蛛|width=160}}

**小蜘蛛（Spiderling）**是从死亡的蜘蛛或[[洞穴蜘蛛]]体内钻出的小型蜘蛛，不会自然生成，可以使用[[mcw:刷怪蛋|刷怪蛋]]或[[mcw:命令|命令]]{{cmd|/summon}}生成。它与蜘蛛有以下差别：

{{wikitable|center}}
| | 蜘蛛 | 小蜘蛛 |
|---|---|---|
| [[mcw:生命值|生命值]] | {{hp|@:components/minecraft:health/value}} | {{hp|spiderling:components/minecraft:health/value}} |
| 近战伤害（普通难度） | {{hp|@:components/minecraft:attack/damage}} | {{hp|spiderling:components/minecraft:attack/damage}} |
| 移动速度 | {{@:components/minecraft:movement/value}} | {{spiderling:components/minecraft:movement/value}} |
| 高度 | 0.9格 | 0.18格 |
| 宽度 | 1.4格 | 0.27格 |
| 经验 | 5 | 1 |

小蜘蛛不受亮度影响，始终主动攻击{{spiderling:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家和[[铁傀儡]]，不需要看见目标。小蜘蛛会攀爬墙壁和扑向目标，但不会结网，也没有第二条命，死亡时不掉落[[线]]和[[蜘蛛眼]]。

小蜘蛛在生成{{spiderling:components/minecraft:timer/time}}秒后死亡。

## 掉落物

{{DropTable}}

蜘蛛和小蜘蛛在夜间被玩家杀死时，还可能掉落[[月亮碎片]]。

### 经验值

蜘蛛被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]，小蜘蛛被玩家杀死时掉落{{xp|1}}经验。

## 行为

### 攻击

当所处位置的[[mcw:亮度|亮度等级]]不高于11时，蜘蛛会主动攻击可以看见的玩家、[[铁傀儡]]和[[雪傀儡]]；亮度等级高于11时，蜘蛛只会反击攻击它的生物。蜘蛛接近目标时会向其扑跃，在普通难度下每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害。

蜘蛛可以攀爬墙壁，在[[蜘蛛网]]中移动时不会减速，并会躲避{{@:components/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格内没有蜷缩的[[犰狳]]。

### 结网

{{thumb|stage:spider_spit|蜘蛛向逃跑的玩家前方吐出蛛网，地上的一圈白点标示落点|width=350}}

玩家逃离蜘蛛时，蜘蛛会向玩家的前方吐出一团**蛛网（Web Ball）**，在落点结出[[蜘蛛网]]。蜘蛛只在满足以下全部条件时吐网：

- 与玩家相距{{config:spider/web/range/0}}至{{config:spider/web/range/1}}格，且两者之间没有方块阻隔。
- 玩家以每秒2格或更快的速度远离蜘蛛。
- 蜘蛛所处位置的亮度等级低于8。曾在这样的亮度下接近至玩家{{config:spider/web/range/1}}格以内的蜘蛛，此后不再受亮度限制。
- [[mcw:游戏规则|游戏规则]]{{gamerule|mobGriefing}}为`true`。

吐网前，蜘蛛停止移动，面向落点抬起身体，并发出嘶叫声，持续{{convert|config:spider/web/warn_ticks}}。蜘蛛根据玩家当时的速度和方向预判落点，使蛛网落在玩家前方{{config:spider/web/ahead}}格处。地面上会出现半径{{config:spider/web/radius}}格的一圈白点，直至蛛网落地。落点确定后不再改变。

{{thumb|stage:spider_web|落在玩家前方的蜘蛛网|side=left}}

蛛网落地后，落点和四周相邻的4格各出现一个蜘蛛网，没有地面的格子除外。蜘蛛网在{{config:spider/web/stay_seconds}}秒后消失。蛛网不会造成伤害；若在途中击中方块或生物，且与落点相距超过2.5格，则蛛网直接消失，不会结出蜘蛛网。

每只蜘蛛再次吐网前需要等待的时间取决于[[月亮等级]]：

{{Moon table|间隔（秒）=config:spider/web/cooldown_seconds}}

同一名玩家在{{config:spider/web/gap_seconds}}秒内只会成为一次吐网的目标。

### 第二条命
{{main|死而复生}}

{{thumb|stage:spider_burst|从蜘蛛体内钻出的小蜘蛛}}

蜘蛛受到致命伤害时，有概率翻倒在地，随后从体内钻出数只[[#小蜘蛛|小蜘蛛]]：

{{Moon table|触发概率=pct config:spider/burst_chance|小蜘蛛的数量=config:spider/spiderlings}}

翻倒的蜘蛛在{{convert|config:second_life/still_ticks}}内静止不动，不发出声音，也不会受到伤害。小蜘蛛钻出后，蜘蛛的身体消失，掉落的物品和经验与被直接杀死时相同。每只蜘蛛只进行一次判定。

## 音效

{{Sound table|空闲时随机播放=mob.spider.say 1.0 0.8–1.2|受伤=mob.spider.say 1.0 0.8–1.2|死亡=mob.spider.death 1.0 0.8–1.2|移动=mob.spider.step 0.35 0.9–1.1|准备吐网=mob.cat.hiss 4.0 0.55|翻倒=mob.spider.death 1.0 1.0|钻出小蜘蛛=mob.slime.squish 1.5 0.6|方块/结出蜘蛛网=place.web 2.0 0.6|小蜘蛛空闲、受伤=mob.spider.say 0.6 1.5–1.9|小蜘蛛死亡=mob.spider.death 0.6 1.5–1.9|小蜘蛛移动=mob.spider.step 0.15 1.4–1.6}}

## 数据值

### ID

| 名称 | 命名空间ID | 本地化键名 |
|---|---|---|
| {{EntityLink|蜘蛛}} | `minecraft:spider` | `entity.spider.name` |
| {{EntityLink|小蜘蛛|id=spiderling}} | `resurge:spiderling` | `entity.resurge:spiderling.name` |
| 蛛网 | `resurge:web_ball` | `entity.resurge:web_ball.name` |

## 历史

{{HistoryTable|0.4.0=蜘蛛现在会在逃跑的玩家前方结出蜘蛛网。;;加入了小蜘蛛，蜘蛛受到致命伤害时，现在可能从体内钻出小蜘蛛。;;蜘蛛骑士现在可以作为头领出现。}}

## 你知道吗

- 小蜘蛛使用与蜘蛛相同的模型和纹理，大小为蜘蛛的45%。
- 蜘蛛吐网前的嘶叫声是[[猫]]的嘶叫声，音高约为原来的一半。

## 画廊

{{gallery|mob:spider:spit@0.6=准备吐网的蜘蛛|mob:web_ball=蛛网|mob:spider:fallen=翻倒的蜘蛛|stage:spider_jockey_kinds=由骷髅、流浪者、沼骸和焦骷髅骑乘的蜘蛛骑士|height=160}}

## 参见

- {{EntityLink|洞穴蜘蛛}}
- {{EntityLink|骷髅}}
- [[蛛巢]]
- [[头领]]

## 导航

{{Navbox|mobs}}
