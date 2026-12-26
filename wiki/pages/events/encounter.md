---
title: 遭遇
category: 世界事件, 游戏内容
alias: Encounter, 尸潮#尸潮, 骨雨#骨雨, 蛛巢#蛛巢, 行军#行军, 暗流#暗流, 灭灯#灭灯
brief: 怪物在玩家附近集结并来袭的随机事件
icon: mob:pillager
---
{{distinguish|月亮活动}}

{{thumb|stage:encounter_horde|尸潮从一个方向接近村庄|width=350}}

**遭遇（Encounter）**是[[mcw:主世界|主世界]]随机发生的一种世界事件。玩家附近先出现征兆，随后怪物来袭，种类由玩家所在的位置和时间决定。

## 生成

### 触发

游戏每{{config:encounters/check_seconds}}秒对主世界中的每组玩家进行一次判定，有{{pct config:encounters/chance}}的概率发生遭遇。<ref group="注">在持续满足条件的情况下，平均每50分钟发生一次。</ref>相距{{config:raid/party}}格以内的玩家视为一组，处于[[mcw:创造模式|创造模式]]和[[mcw:旁观模式|旁观模式]]的玩家不参与判定。

遭遇的种类由地点和时间决定，同一地点在同一时间最多只有一种遭遇符合条件。以下情况不会发生遭遇：

- 世界处于前{{config:encounters/first_day}}天。
- 距离组内任意一名玩家上一次经历遭遇不足{{config:encounters/rest_days}}天。参与[[守灵]]同样视为经历遭遇。
- 组内任意一名玩家正在[[床]]上睡眠。
- 当天有[[月亮活动]]，且时间已过{{time|config:encounters/event_clear}}。[[日蚀]]当天以{{time|config:moon/events/eclipse/noon}}为界。
- 玩家四周没有怪物可以出现的位置。
- [[mcw:难度|难度]]为和平，或[[mcw:游戏规则|游戏规则]]{{gamerule|doMobSpawning}}为`false`。

具有[[mcw:权限等级|权限]]的玩家可以使用[[命令/encounter|命令]]{{cmd|/resurge:encounter}}触发指定的遭遇。

### 地点

每组玩家的位置以其中一名玩家为准，按下表从上到下的次序判定：

| 地点 | 条件 | 可能发生的遭遇 |
|---|---|---|
| 地下深处 | 低于地表{{config:encounters/depth}}格及以上 | [[#灭灯|灭灯]] |
| 地下 | 低于地表超过6格，不足{{config:encounters/depth}}格 | 无 |
| 海上 | 处于[[海洋]]类生物群系，并乘坐[[mcw:船|船]]或位于[[水]]中 | [[#暗流|暗流]] |
| 附近有村庄 | 40格内有至少{{config:encounters/villagers}}名[[村民]] | [[#尸潮|尸潮]] |
| 地表 | 不符合以上任何一项 | [[#骨雨|骨雨]]、[[#蛛巢|蛛巢]]、[[#行军|行军]] |

地表指该处最高的可供站立的方块，不计[[树叶]]和[[mcw:原木|原木]]，因此屋顶也会被视为地表。

地表的遭遇还受[[mcw:生物群系|生物群系]]限制。[[沙滩]]、[[mcw:积雪沙滩|积雪沙滩]]、[[mcw:石岸|石岸]]、[[河流]]、[[沼泽]]、[[红树林沼泽]]、[[mcw:草甸|草甸]]、[[mcw:樱花树林|樱花树林]]、[[mcw:繁花森林|繁花森林]]、[[mcw:苍白之园|苍白之园]]、[[mcw:雪林|雪林]]、[[mcw:裸岩山峰|裸岩山峰]]、[[mcw:风袭丘陵|风袭丘陵]]、[[mcw:风袭沙砾丘陵|风袭沙砾丘陵]]和[[mcw:蘑菇岛|蘑菇岛]]中不会发生地表的遭遇。

### 数量

来袭者的总数由遭遇开始时的[[月亮等级]]决定，其中包括头领：

{{Moon table|来袭者的数量=config:encounters/size|灭灯中末影人的数量=config:encounters/kinds/dark/count|blood=no}}

除灭灯外，组内每多一名玩家，来袭者和头领的数量增加{{pct config:raid/extra_player}}，已有怪物对数量的限制与[[血月]]的来袭相同，但至少会生成3只。

## 行为

### 征兆

遭遇从征兆开始，内容随种类而不同，参见[[#种类|种类]]。除灭灯外，征兆持续{{config:encounters/warn_seconds}}秒，最后{{config:raid/warn_seconds}}秒从来袭的方向传来来袭者低沉的叫声，并扬起灰尘。

从征兆开始，到来袭者出现{{config:encounters/fade_seconds}}秒后为止，[[月相检测仪]]的表盘布满杂波，拿在主手时还会指示来袭的方向。灭灯期间，指示的是最先熄灭的光源所在的方向，直至末影人出现{{config:encounters/kinds/dark/seconds}}秒后。

除灭灯外，征兆期间出现以下情况时，遭遇取消，来袭者不会出现：

- 作为位置基准的玩家死亡、退出游戏或离开主世界。
- 遭遇在夜间开始，而来袭者出现之前已经天亮。
- 难度变为和平。

### 来袭
{{main|血月}}

征兆结束时，来袭者从同一个方向出现，方式与血月的来袭者相同：[[僵尸]]、[[骷髅]]及其变种在距离玩家{{config:raid/distance}}格处从地下爬出，其他怪物从更远处没有被玩家看见的地面走来。灭灯中的末影人则直接出现在玩家周围。

僵尸和骷髅会根据生成位置的生物群系替换为当地的变种。玩家四周的陆地不足时，来袭者可以从水中出现，此时为[[溺尸]]，由[[鹦鹉螺骑士]]带领。

行军和暗流的来袭者不受[[mcw:亮度|亮度]]限制，其他遭遇的来袭者只会出现在亮度不超过7的位置。

### 头领
{{main|头领}}

除灭灯外，每种遭遇都由固定的[[头领]]带领。头领全部死亡后，其余来袭者倒下死亡。头领受到致命伤害时掉落{{config:raid/captain_debris}}个[[月亮碎片]]。

### 结束

遭遇只有一次来袭，没有完成的奖励。{{time|config:moon/dawn}}时，仍然存活的来袭者倒下死亡，不掉落战利品。来袭者所在的[[mcw:区块|区块]]在白天重新加载时，来袭者消失。

## 种类

{{Encounter table}}

### 尸潮

**尸潮（Horde）**发生在夜晚的[[mcw:村庄|村庄]]附近，来袭者为[[僵尸]]，由{{config:captains/zombie_knight/0/count}}只[[僵尸骑士]]带领。在积雪的生物群系中，僵尸替换为[[极寒之噬]]，在[[沙漠]]中替换为[[尸壳]]。

征兆为附近的[[钟]]每6秒自行响起1次，钟上同时落下灰尘。玩家水平40格、垂直12格内没有钟时，钟声从来袭的方向传来。

尸潮中的僵尸族不会主动攻击村民，参见[[生物关系]]。

### 骨雨

{{thumb|stage:encounter_bones|沙漠中的骨雨，来袭的骷髅替换为焦骷髅|width=300}}

**骨雨（Bone Rain）**发生在夜晚的[[平原]]、[[热带草原]]、[[沙漠]]、[[恶地]]、[[雪原]]、[[冰刺之地]]、[[冻河]]、[[冻洋]]和积雪的山地，来袭者为[[骷髅]]，由{{config:captains/skeleton_rider/0/count}}只[[骷髅骑兵]]带领。骷髅在积雪的生物群系中替换为[[流浪者]]，在沙漠中替换为[[焦骷髅]]。

征兆为每3秒落下的[[箭]]，每次最多3支，落在玩家周围5至12格处。箭不会落在任何玩家的3格以内，30秒后消失。

### 蛛巢

{{thumb|stage:encounter_webs|森林中的蛛巢，树上出现蜘蛛网|width=300}}

**蛛巢（Spider Nest）**发生在夜晚的[[森林]]、[[针叶林]]、[[丛林]]和它们的大多数变种，来袭者为[[蜘蛛]]和[[洞穴蜘蛛]]，由{{config:captains/spider_jockey/0/count}}只[[蜘蛛骑士]]带领。除头领外，来袭者的比例如下：

{{Cast table|webs}}

征兆为树上逐渐出现的[[蜘蛛网]]，每3秒最多1个，位于玩家周围3至10格处，与原木或树叶相邻。蜘蛛网在75秒后消失。<!-- warn_seconds × 3 -->游戏规则{{gamerule|mobGriefing}}为`false`时，不会出现蜘蛛网。

### 行军

{{thumb|stage:encounter_march|白天的行军，由骑着劫掠兽的掠夺者带领|width=300}}

**行军（March）**发生在白天的平原、热带草原、沙漠和针叶林，来袭者为[[掠夺者]]和[[卫道士]]，由{{config:captains/ravager_rider/0/count}}只[[劫掠兽骑士]]带领。除头领外，来袭者的比例如下：

{{Cast table|march}}

征兆为来袭的方向每12秒响起1次的号角声，与[[mcw:袭击|袭击]]中的号角声相同。该方向14格处每3秒扬起一次灰尘。

### 暗流

{{thumb|stage:encounter_tide|暗流中的溺尸和鹦鹉螺骑士接近船上的玩家|width=300}}

**暗流（Undertow）**发生在海上，除{{time|22000}}至次日日出外全天均可发生，来袭者为溺尸，由{{config:captains/nautilus_rider/0/count}}只[[鹦鹉螺骑士]]带领。

征兆为玩家脚下每3秒传来1次的敲击木头的声音，同时冒出气泡。

来袭者只从深度不少于2格的水中出现，玩家四周没有这样的水域时，暗流不会发生。

### 灭灯

{{thumb|stage:encounter_dark|光源熄灭后，末影人站在玩家周围|width=300}}

**灭灯（Lights Out）**发生在地下深处，全天均可发生，来袭者为[[末影人]]，没有头领。除地点外，灭灯还需要满足以下条件：

- 玩家水平{{config:encounters/kinds/dark/range}}格、垂直{{config:encounters/kinds/dark/height}}格内有至少{{config:encounters/kinds/dark/lights}}个点燃的光源，包括[[火把]]、[[灵魂火把]]、[[铜火把]]、[[蜡烛]]、[[带蜡烛的蛋糕]]、[[营火]]和[[灵魂营火]]。
- 玩家周围{{config:encounters/kinds/dark/distance}}格内有至少2处能够容纳末影人的位置，且与玩家之间没有方块阻隔。
- 游戏规则{{gamerule|mobGriefing}}为`true`。

征兆为光源从最远处开始逐个熄灭，每{{ticks config:encounters/kinds/dark/step_ticks}}秒1个。光源较多时，间隔缩短，使全部光源在{{config:encounters/warn_seconds}}秒内熄灭。[[灯笼]]和[[南瓜灯]]等其他光源不受影响。

光源全部熄灭{{ticks config:encounters/kinds/dark/hush_ticks}}秒后，末影人出现在玩家周围{{config:encounters/kinds/dark/distance}}格处，面朝最近的玩家静止不动。它们只会出现在没有被玩家看见、亮度不超过{{config:encounters/kinds/dark/light}}的位置。末影人静止期间，重新点燃的光源会立即熄灭。此后有两种结果：

- 玩家注视任意一只末影人达到{{ticks config:encounters/kinds/dark/look_ticks}}秒，或攻击任意一只时，所有末影人同时被激怒并攻击玩家。光源在熄灭{{config:lights/back_seconds}}秒后重新点燃。戴着[[mcw:雕刻南瓜|雕刻南瓜]]的玩家注视末影人不会将其激怒。
- 末影人在{{config:encounters/kinds/dark/seconds}}秒内没有被激怒，或者所有玩家离开32格以外时，末影人消失，光源从最近处开始逐个重新点燃，每{{ticks config:encounters/kinds/dark/back_ticks}}秒1个。

## 音效

{{Sound table|敌对生物/尸潮的征兆=block.bell.hit 3 0.8|敌对生物/行军的征兆=raid.horn 5 0.8|敌对生物/暗流的征兆=hit.wood 2 0.5|方块/灭灯的征兆，光源熄灭=extinguish.candle 1 0.8|敌对生物/灭灯中的末影人被激怒=mob.endermen.stare 1 1|方块/灭灯结束，光源重新点燃=fire.ignite 0.3 1|敌对生物/来袭前的叫声：僵尸=mob.zombie.say 4 0.7|敌对生物/来袭前的叫声：僵尸骑士=mob.horse.zombie.idle 4 0.7|敌对生物/来袭前的叫声：骷髅=mob.skeleton.say 4 0.7|敌对生物/来袭前的叫声：骷髅骑兵=mob.horse.skeleton.idle 4 0.7|敌对生物/来袭前的叫声：蜘蛛、洞穴蜘蛛=mob.spider.say 4 0.7|敌对生物/来袭前的号角声：掠夺者=raid.horn 4 0.7|敌对生物/来袭前的叫声：卫道士=mob.vindicator.idle 4 0.7|敌对生物/来袭前的叫声：劫掠兽骑士=mob.ravager.roar 4 0.7|敌对生物/来袭前的叫声：溺尸=mob.drowned.say 4 0.7}}

## 数据值

遭遇的记录保存在玩家的动态属性中，离开并重新进入世界后仍然有效：

| 动态属性 | 类型 | 含义 |
|---|---|---|
| `resurge:met` | 数字 | 上一次遭遇发生时的游戏天数 |
| `resurge:met_kind` | 字符串 | 上一次遭遇的种类 |

`resurge:met_kind`的值与遭遇的对应关系如下：

{{wikitable|center}}
| 遭遇 | 值 | 遭遇 | 值 |
|---|---|---|---|
| 尸潮 | `horde` | 行军 | `march` |
| 骨雨 | `bones` | 暗流 | `tide` |
| 蛛巢 | `webs` | 灭灯 | `dark` |

## 历史

{{HistoryTable|0.4.0=加入了遭遇。}}

## 你知道吗

- 行军是唯一只在白天发生的遭遇。
- [[书籍]]《值夜簿》中写道：“第四夜。钟响了三下。我们村没有钟。”
- 《井下》中写道：“灭了就看脚底下，数到十。别抬头。”

## 画廊

{{gallery|mob:zombie_horse:rider=[[僵尸骑士]]|mob:skeleton_horse:rider=[[骷髅骑兵]]|stage:spider_jockey=[[蜘蛛骑士]]|stage:ravager_rider=[[劫掠兽骑士]]|stage:captain_nautilus=[[鹦鹉螺骑士]]}}

## 参见

- {{MoonLink|血月}}
- [[怪事]]
- {{ItemLink|月相检测仪}}
- [[mcw:灾厄巡逻队|灾厄巡逻队]]
- [[mcw:僵尸围城|僵尸围城]]

## 注释

{{notelist}}

## 导航

{{Navbox|features}}
