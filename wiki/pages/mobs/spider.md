---
title: 蜘蛛
category: 实体, 敌对生物, 节肢生物
alias: Spider, 小蜘蛛#小蜘蛛, Spiderling, 蜘蛛骑士#蜘蛛骑士, Spider Jockey, 蛛丝球#吐网, Web Ball
also: spiderling, web_ball
brief: 会吐网、合围并在死后生出小蜘蛛的节肢生物
almanac: 有网的地方就有它。你一跑，它就在你脚前结网，站住了打。倒下时会炸出一窝小的，留点力气。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]（亮度等级不高于11时）<br>[[中立生物]]（亮度等级高于11时）
|images=:mob:spider=蜘蛛+mob:spiderling=小蜘蛛
|second=生成[[#小蜘蛛|小蜘蛛]]}}

**蜘蛛（Spider）**是一种可以攀爬墙壁的[[mcw:节肢生物|节肢生物]]，在黑暗中会主动攻击玩家。它能够吐出蛛网减缓玩家的移动，成群时会包围玩家，死亡后可能生成小蜘蛛。

## 生成

### 自然生成

| 生物群系 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| [[mcw:主世界|主世界]]大部分生物群系（[[mcw:硫黄洞穴|硫黄洞穴]]、[[冰洞]]除外） | 100 | 1 | 0–7 |
| [[冰洞]] | 50 | 1 | 0–7 |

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

### 来袭
{{main|头领|遭遇}}

蜘蛛会在[[血月]]和[[魂月]]的来袭中出现。在[[mcw:森林|森林]]、[[mcw:丛林|丛林]]和[[mcw:针叶林|针叶林]]的地表，玩家还可能在夜间遇到由蜘蛛和[[洞穴蜘蛛]]组成的[[蛛巢]]。

蜘蛛骑士是[[头领]]之一，每次出现{{config:captains/spider_jockey/0/count}}只，可能带领血月和魂月的最后一次来袭，也会出现在蛛巢中。作为头领的蜘蛛带有名称“蜘蛛骑士”。

## 变种

### 小蜘蛛

{{thumb|stage:spider_burst|从死亡的蜘蛛体内钻出的小蜘蛛}}

**小蜘蛛（Spiderling）**是蜘蛛或[[洞穴蜘蛛]]死亡后生成的小型蜘蛛，不会自然生成，可以使用[[mcw:刷怪蛋|刷怪蛋]]或[[mcw:命令|命令]]{{cmd|/summon}}生成。它与蜘蛛有以下差别：

{{wikitable|center}}
| | 蜘蛛 | 小蜘蛛 |
|---|---|---|
| [[mcw:生命值|生命值]] | {{hp|@:components/minecraft:health/value}} | {{hp|spiderling:components/minecraft:health/value}} |
| 近战伤害（普通难度） | {{hp|@:components/minecraft:attack/damage}} | {{hp|spiderling:components/minecraft:attack/damage}} |
| 移动速度 | {{@:components/minecraft:movement/value}} | {{spiderling:components/minecraft:movement/value}} |
| 高度 | 0.9格 | 0.18格 |
| 宽度 | 1.4格 | 0.27格 |
| 经验 | 5 | 1 |

小蜘蛛不受亮度影响，始终主动攻击{{spiderling:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家和[[铁傀儡]]，不需要看见目标。小蜘蛛会攀爬墙壁和扑向目标，但不会吐网或合围，死亡时不掉落[[线]]和[[蜘蛛眼]]。

小蜘蛛在生成{{spiderling:components/minecraft:timer/time}}秒后消失。

## 掉落物

{{DropTable}}

蜘蛛在夜间被玩家杀死时还可能掉落[[月亮碎片]]。作为头领的蜘蛛骑士死亡时额外掉落{{config:raid/captain_debris}}个月亮碎片。

### 经验值

蜘蛛被玩家杀死时掉落{{xp|5}}经验，小蜘蛛被玩家杀死时掉落{{xp|1}}经验。

## 行为

### 攻击

当所处位置的[[mcw:亮度|亮度等级]]不高于11时，蜘蛛会主动攻击可以看见的玩家、[[铁傀儡]]和[[雪傀儡]]；亮度等级高于11时，蜘蛛只会反击攻击它的生物。蜘蛛接近目标时会向其扑跃，在普通难度下每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害。

蜘蛛可以攀爬墙壁，在[[蜘蛛网]]中移动时不会减速，并会躲避{{@:components/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格内没有蜷缩的[[犰狳]]。

### 吐网

{{thumb|stage:spider_web|向远离的玩家吐网的蜘蛛}}

蜘蛛看见距离为{{config:spider/web/range/0}}至{{config:spider/web/range/1}}格的玩家时，若符合以下任一条件，则会向该玩家吐出一团**蛛网（Web Ball）**：

- 玩家正以超过每秒1.6格的速度远离蜘蛛。
- 玩家的位置比蜘蛛高3格以上。

不符合上述条件时，蜘蛛每0.5秒有{{pct config:spider/web/idle_chance}}的概率吐网。处于亮度等级8或以上位置的蜘蛛不会吐网，除非它曾在较暗处接近过玩家。

吐网前，蜘蛛会停止移动{{convert|config:spider/web/warn_ticks}}，发出尖锐的叫声，头部冒出[[mcw:粒子|烟雾粒子]]。蜘蛛会根据玩家的移动方向预判落点，预判的程度随[[月亮等级]]提高：

{{Moon table|预判的程度=pct config:spider/web/lead}}

蛛网击中生物或方块后消失：

- 被击中的生物获得[[缓慢]]II，持续{{config:spider/web/slow_seconds}}秒，同时其所在位置出现一个[[蜘蛛网]]。蛛网不造成伤害。
- 击中方块时，蜘蛛网出现在落点。
- [[mcw:节肢生物|节肢生物]]不受蛛网影响。

由此产生的蜘蛛网会在{{config:spider/web/stay_seconds}}秒后消失。当游戏规则{{gamerule|mobGriefing}}为`false`时，蛛网只施加缓慢效果，不会产生蜘蛛网。

每只蜘蛛吐网后需要等待{{config:spider/web/cooldown_seconds}}秒才能再次吐网，同一名玩家在{{config:spider/web/gap_seconds}}秒内只会成为一次吐网的目标。

### 合围

{{thumb|stage:spider_circle|包围玩家的五只蜘蛛|side=left}}

月亮等级不低于{{config:spider/pack/level}}时，若玩家半径16格内有至少{{config:spider/pack/size}}只蜘蛛或[[洞穴蜘蛛]]，则能够看见玩家且与玩家的高度差小于3格的蜘蛛会进行合围。

参与合围的蜘蛛接近玩家后不立即攻击，而是环绕玩家移动，均匀分布在半径{{config:spider/pack/ring}}格的圆周上。当八成以上的蜘蛛就位，或合围持续了{{config:spider/pack/wait_seconds}}秒后，玩家处会响起一声低沉的叫声，{{convert|12}}后圆周上的所有蜘蛛同时扑向玩家，并获得速度II（2秒）。

扑击后，附近的蜘蛛在{{config:spider/pack/rest_seconds}}秒内以通常的方式攻击，之后可以再次合围。环绕途中遇到悬崖的蜘蛛会停止环绕。

### 第二条命
{{main|死而复生}}

蜘蛛死亡时，有一定概率从体内钻出数只[[#小蜘蛛|小蜘蛛]]。概率和数量由月亮等级决定：

{{Moon table|概率=pct config:spider/burst_chance|小蜘蛛的数量=config:spider/spiderlings}}

[[魂月]]期间，蜘蛛死亡时必定生成小蜘蛛。掉入[[mcw:虚空|虚空]]的蜘蛛，以及被玩家手持[[断生之刃]]以近战攻击杀死的蜘蛛不会生成小蜘蛛。

每次生成的小蜘蛛中，有一只在死亡时可能掉落[[残魂]]。

### 月亮活动

[[血月]]期间，蜘蛛获得速度I和跳跃提升II，死亡时生成小蜘蛛的概率和数量均高于[[满月]]。[[金月]]期间，蜘蛛有机会成为镀金怪物。

## 音效

{{Sound table|空闲时随机播放=mob.spider.say 1.0 0.8–1.2|受伤=mob.spider.say 1.0 0.8–1.2|死亡=mob.spider.death 1.0 0.8–1.2|移动=mob.spider.step 0.35 0.9–1.1|准备吐网=mob.spider.say 1.5 1.8|合围后即将扑击=mob.spider.say 2.0 0.6|钻出小蜘蛛=mob.slime.squish 1.0 1.4|小蜘蛛空闲、受伤=mob.spider.say 0.6 1.5–1.9|小蜘蛛死亡=mob.spider.death 0.6 1.5–1.9|小蜘蛛移动=mob.spider.step 0.15 1.4–1.6}}

## 数据值

### ID

| 名称 | 命名空间ID | 本地化键名 |
|---|---|---|
| {{EntityLink|蜘蛛}} | `minecraft:spider` | `entity.spider.name` |
| {{EntityLink|小蜘蛛|id=spiderling}} | `resurge:spiderling` | `entity.resurge:spiderling.name` |
| 蛛网 | `resurge:web_ball` | `entity.resurge:web_ball.name` |

## 历史

{{HistoryTable|0.4.0=蜘蛛现在会向玩家吐出蛛网。;;三只以上的蜘蛛现在会合围玩家并同时扑击。;;加入了小蜘蛛，蜘蛛死亡后可能生成小蜘蛛。;;蜘蛛骑士现在可以作为头领出现。}}

## 你知道吗

- 小蜘蛛使用与蜘蛛相同的模型和纹理，大小为蜘蛛的45%。
- 蛛网可以击中玩家以外的生物，被击中的生物同样会减速。

## 画廊

{{gallery|stage:spider_jockey_kinds=由骷髅、流浪者、沼骸和焦骷髅骑乘的蜘蛛骑士|mob:web_ball=蛛网|height=160}}

## 参见

- {{EntityLink|洞穴蜘蛛}}
- {{EntityLink|骷髅}}
- {{ItemLink|蛛网护符}}

## 导航

{{Navbox|mobs}}
