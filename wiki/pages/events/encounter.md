---
title: 遭遇
category: 世界事件, 游戏内容
alias: Encounter, 尸潮#尸潮, 骨雨#骨雨, 蛛巢#蛛巢, 低语#低语, 炼药#炼药, 行军#行军, 空袭#空袭, 暗流#暗流, 蛀空#蛀空
brief: 一种怪物在玩家附近集结并来袭的随机事件
icon: mob:pillager
---
{{distinguish|月亮活动}}

{{thumb|stage:encounter_horde|尸潮从一个方向接近村庄|width=320}}

**遭遇（Encounter）**是[[mcw:主世界|主世界]]中随机发生的一种小规模袭击，由一种或两种怪物在玩家附近集结并来袭。来袭者的种类由玩家所在的位置和时间决定。

## 生成

### 触发

游戏每{{config:encounters/check_seconds}}秒对主世界中的每组玩家进行一次判定，有{{pct config:encounters/chance}}的概率发生遭遇。<ref group="注">在持续满足条件的情况下，平均每50分钟发生一次。</ref>相距{{config:raid/party}}格以内的玩家视为一组。处于[[mcw:创造模式|创造模式]]或[[mcw:旁观模式|旁观模式]]的玩家，以及正在与[[月神]]战斗的玩家不参与判定。

以下情况不会发生遭遇：

- 世界处于前{{config:encounters/first_day}}个[[mcw:昼夜更替|Minecraft日]]。
- 组内任意一名玩家正在[[床]]上睡眠。
- 组内任意一名玩家上一次遭遇发生在{{config:encounters/rest_days}}个Minecraft日以内。
- 当天有[[月亮活动]]，且时间已过{{time|config:encounters/event_clear}}。
- 游戏难度为[[mcw:难度#和平|和平]]，或游戏规则{{gamerule|doMobSpawning}}为`false`。

若判定成功，则从符合地点和时间条件的遭遇中等概率选出一种。如果符合条件的不止一种，则不会选中与该组玩家上一次遭遇相同的种类。没有符合条件的种类时，不会发生遭遇。

具有[[mcw:权限等级|权限]]的玩家可以使用[[命令/encounter|命令]]{{cmd|/resurge:encounter}}立即触发指定的遭遇，此时不检查上述任何条件。

### 地点

每组玩家的位置以其中一名玩家为准，按下表从上到下的次序判定：

| 地点 | 条件 |
|---|---|
| 地下深处 | 低于地表{{config:encounters/depth}}格或以上 |
| 地下 | 低于地表超过6格，不足{{config:encounters/depth}}格；不会发生任何遭遇 |
| 海上 | 处于[[海洋]]类生物群系，并乘坐[[mcw:船|船]]或位于[[水]]中 |
| 高处 | 高度不低于Y={{config:encounters/height}} |
| 附近有村庄 | 40格内有至少{{config:encounters/villagers}}名[[村民]] |
| 地表 | 不符合以上任何一项 |

地表指该处最高的可供站立的方块，不计[[树叶]]和[[mcw:原木|原木]]，因此屋顶也会被视为地表。

地表的遭遇还受[[mcw:生物群系|生物群系]]限制。在[[mcw:风袭丘陵|风袭丘陵]]、[[河流]]、[[沙滩]]、[[mcw:樱花树林|樱花树林]]、[[mcw:繁花森林|繁花森林]]和[[mcw:蘑菇岛|蘑菇岛]]等没有对应遭遇的生物群系中，只会发生[[#低语|低语]]。

### 数量

来袭者的总数由遭遇开始时的[[月亮等级]]决定，其中包括头领：

{{Moon table|来袭者的数量=config:encounters/size}}

遭遇不会在月亮活动的夜晚自然发生，因此血月的数量只适用于由命令触发的遭遇。

组内每多一名玩家，来袭者和头领的数量增加{{pct config:raid/extra_player}}。当玩家64格内已有{{config:raid/mob_cap}}只怪物，或世界中已有{{config:raid/world_cap}}只怪物时，来袭者的数量会相应减少，但有头领的遭遇至少会生成3只。

### 预兆

遭遇开始后，玩家附近会先出现持续{{config:encounters/warn_seconds}}秒的预兆，每{{ticks config:encounters/sign_ticks}}秒重复一次，内容随种类而不同。多数预兆的声音从来袭者所在的方向传来。

{{thumb|stage:moon_detector_encounter|手持月相检测仪的玩家和接近的尸潮|width=260}}

预兆期间，[[月相检测仪]]的表盘布满杂波，手持时还会显示来袭者的方向。预兆结束{{config:encounters/fade_seconds}}秒后，表盘恢复原状。

预兆结束时，玩家会听到来袭者的叫声，再经过{{config:raid/warn_seconds}}秒后来袭者出现。蛀空没有这一阶段。

### 来袭

来袭者从同一个方向出现，位于距离玩家{{config:raid/distance}}格的地面上。生成位置的[[mcw:亮度|亮度]]不超过7，行军和暗流不受亮度限制。若玩家四周没有符合条件的位置，则遭遇不会发生，但空袭除外。

若玩家四周的陆地不足，则来袭者从水中出现，全部为[[溺尸]]，头领为[[鹦鹉螺骑士]]。

来袭者中的[[僵尸]]和[[骷髅]]会根据生成位置的生物群系替换为当地的变种，规则与[[血月]]相同。

## 种类

下表列出了九种遭遇。

{{wikitable|center}}
| 名称 | 地点 | 时间 | 来袭者 | 头领 |
|---|---|---|---|---|
| [[#尸潮|尸潮]] | 附近有[[mcw:村庄|村庄]] | {{time|13000}}至{{time|21000}} | {{EntityLink|僵尸}} | {{config:captains/zombie_knight/0/count}}只[[僵尸骑士]] |
| [[#骨雨|骨雨]] | 平原、热带草原、沙漠、恶地、积雪的生物群系 | {{time|13000}}至{{time|21000}} | {{EntityLink|骷髅}} | {{config:captains/skeleton_rider/0/count}}只[[骷髅骑兵]] |
| [[#蛛巢|蛛巢]] | 森林、丛林、针叶林 | {{time|13000}}至{{time|21000}} | {{EntityLink|蜘蛛}}<br>{{EntityLink|洞穴蜘蛛}} | {{config:captains/spider_jockey/0/count}}只[[蜘蛛骑士]] |
| [[#低语|低语]] | 地表，周围没有其他玩家 | {{time|18000}}至{{time|22000}} | {{EntityLink|末影人}} | {{config:captains/creaking/0/count}}只[[嘎枝]] |
| [[#炼药|炼药]] | 沼泽、红树林沼泽 | {{time|13000}}至{{time|21000}} | {{EntityLink|女巫}}<br>{{EntityLink|史莱姆}} | {{config:captains/slime_king/0/count}}只[[史莱姆王]] |
| [[#行军|行军]] | 平原、热带草原、沙漠、针叶林 | {{time|1000}}至{{time|10000}} | {{EntityLink|掠夺者}}<br>{{EntityLink|卫道士}} | {{config:captains/warlord/0/count}}只[[唤魔者]]和{{config:captains/warlord/1/count}}只[[劫掠兽]] |
| [[#空袭|空袭]] | 高处 | {{time|13000}}至{{time|21000}} | {{EntityLink|幻翼}}<br>{{EntityLink|苦力怕}} | {{config:captains/breeze/0/count}}只[[旋风人]] |
| [[#暗流|暗流]] | 海上 | {{time|0}}至{{time|22000}} | {{EntityLink|溺尸}} | {{config:captains/nautilus_rider/0/count}}只[[鹦鹉螺骑士]] |
| [[#蛀空|蛀空]] | 地下深处 | 全天 | {{EntityLink|蠹虫}} | 无 |

### 尸潮

**尸潮（Horde）**发生在夜晚的村庄附近，来袭者为[[僵尸]]，由{{config:captains/zombie_knight/0/count}}只[[僵尸骑士]]带领。在寒冷的生物群系中，僵尸会替换为[[极寒之噬]]，在[[沙漠]]中则替换为[[尸壳]]。

预兆为每6秒响起一次的钟声，以及从来袭方向传来的僵尸叫声。钟声来自玩家水平40格、垂直12格内的[[钟]]，没有钟时从来袭方向传来。

尸潮中的僵尸只会将玩家、[[铁傀儡]]等视为目标，不会主动攻击村民。

### 骨雨

{{thumb|stage:encounter_bones|沙漠中的骨雨，来袭的骷髅替换为焦骷髅|width=240}}

**骨雨（Bone Rain）**发生在夜晚的[[mcw:平原|平原]]、[[mcw:热带草原|热带草原]]、[[沙漠]]、[[mcw:恶地|恶地]]、[[雪原]]、[[mcw:冰刺之地|冰刺之地]]和积雪的山地，来袭者为[[骷髅]]，由{{config:captains/skeleton_rider/0/count}}只[[骷髅骑兵]]带领。骷髅在积雪的生物群系中替换为[[流浪者]]，在沙漠中替换为[[焦骷髅]]。

预兆为落在玩家周围5至12格处的[[箭]]，每次最多3支，并伴有骷髅的叫声。箭不会落在玩家3格以内，30秒后消失。

### 蛛巢

{{thumb|stage:encounter_webs|森林中的蛛巢，蜘蛛骑士位于右侧|width=240}}

**蛛巢（Spider Nest）**发生在夜晚的[[mcw:森林|森林]]、[[mcw:针叶林|针叶林]]和[[mcw:丛林|丛林]]，包括它们的大多数变种，来袭者为[[蜘蛛]]和[[洞穴蜘蛛]]，由{{config:captains/spider_jockey/0/count}}只[[蜘蛛骑士]]带领。除头领外，来袭者的比例如下：

{{Cast table|webs}}

预兆为玩家周围3至10格内的树上逐渐出现[[蜘蛛网]]，每次最多1个，并伴有蜘蛛的叫声。蜘蛛网在75秒后消失。当游戏规则{{gamerule|mobGriefing}}为`false`时，不会出现蜘蛛网。

### 低语

{{thumb|stage:encounter_whispers|低语中的末影人和嘎枝，玩家身后出现紫色光点|width=240}}

**低语（Whispers）**发生在深夜，不限生物群系，来袭者为[[末影人]]，由{{config:captains/creaking/0/count}}只[[嘎枝]]带领。只有当玩家64格内没有其他玩家时才会发生。

预兆为玩家身后约6格处闪现的紫色光点，以及末影人传送或发怒的声音。

低语中的末影人不需要被注视就会接近玩家，每{{config:enderman/creep/every_seconds}}秒瞬移一次，每次靠近约{{config:enderman/creep/step}}格，距离不足{{config:enderman/creep/strike_distance}}格时开始攻击。当游戏规则{{gamerule|mobGriefing}}为`true`时，它们还可能搬走遮挡玩家的方块。

### 炼药

{{thumb|stage:encounter_brew|沼泽中的炼药，女巫上方升起绿色光点|width=240}}

**炼药（Brew）**发生在夜晚的[[mcw:沼泽|沼泽]]和[[红树林沼泽]]，来袭者为[[女巫]]和[[史莱姆]]，由{{config:captains/slime_king/0/count}}只[[史莱姆王]]带领。除头领外，来袭者的比例如下：

{{Cast table|brew}}

预兆为距离玩家14格处升起的绿色光点，以及女巫的笑声，二者都位于来袭者的方向。

### 行军

{{thumb|stage:encounter_march|由唤魔者和劫掠兽带领的行军|width=240}}

**行军（March）**发生在白天的平原、热带草原、沙漠和针叶林，来袭者为[[掠夺者]]和[[卫道士]]，由{{config:captains/warlord/0/count}}只[[唤魔者]]和{{config:captains/warlord/1/count}}只[[劫掠兽]]带领。除头领外，来袭者的比例如下：

{{Cast table|march}}

预兆为每12秒响起一次的号角声，与[[mcw:袭击|袭击]]中的号角相同，从来袭者的方向传来。

行军与原版的[[mcw:灾厄巡逻队|灾厄巡逻队]]相互独立，不会带有[[mcw:不祥旗帜|不祥旗帜]]。

### 空袭

{{thumb|stage:encounter_wings|山顶上的空袭，幻翼从上方接近，苦力怕和旋风人从地面接近|width=240}}

**空袭（Air Raid）**发生在夜晚的高处，来袭者为[[幻翼]]和[[苦力怕]]，由{{config:captains/breeze/0/count}}只[[旋风人]]带领。幻翼出现在地面上方20格处。除头领外，来袭者的比例如下：

{{Cast table|wings}}

预兆为玩家上方16格处的紫色光点和幻翼的叫声。

若玩家四周没有可以站立的位置，例如位于悬空的平台上，则来袭者全部为幻翼，且没有头领。

### 暗流

{{thumb|stage:encounter_tide|暗流中的溺尸和鹦鹉螺骑士包围一艘船|width=240}}

**暗流（Undertow）**发生在海上，除第22000刻至次日日出外全天均可发生，来袭者为[[溺尸]]，由{{config:captains/nautilus_rider/0/count}}只[[鹦鹉螺骑士]]带领。

预兆为玩家脚下出现的气泡，以及敲击木头的声音。

若玩家四周的水面开阔，溺尸和鹦鹉螺骑士从深度至少2格的水中出现。若玩家靠近岸边，则它们也可能从陆地上出现。

### 蛀空

{{thumb|stage:encounter_gnaw|蠹虫从四周的石头中钻出，围住地下深处的玩家|width=240}}

**蛀空（Gnawing）**发生在地下深处，全天均可发生，来袭者为[[蠹虫]]，没有头领。

预兆为玩家头顶掉落的灰尘，以及蠹虫爬行的声音。

预兆结束后，蠹虫从玩家{{config:silverfish/range}}格内暴露在外的石质方块中钻出，约需{{ticks config:silverfish/infest_ticks}}秒。组内的每名玩家分别受到来袭，数量不随玩家人数增加，也不受怪物数量上限的限制。若玩家周围没有石质方块，则不会出现蠹虫。

蠹虫钻出方块之前，破坏该方块会使其中的蠹虫死亡。

## 行为

### 行进

来袭者出现后会沿同一条路线走向玩家，并保持相同的速度，在距离玩家14格以内时散开，恢复各自的行为。僵尸及其变种以[[蜂群小队]]的方式行进，骷髅、[[史莱姆王]]和水中的生物自行接近玩家。

### 头领
{{main|头领}}

除蛀空外，每种遭遇都由固定的头领带领。头领受到致命伤害时掉落{{config:raid/captain_debris}}个[[月亮碎片]]。

### 结束

遭遇没有波次，也没有完成的奖励。未被杀死的来袭者不会在天亮时统一消失，而是与自然生成的怪物一样[[mcw:生物生成#消失|消失]]，其中的亡灵生物会在阳光下[[mcw:着火|着火]]。

## 音效

{{Sound table|敌对生物/尸潮的预兆（钟声）=block.bell.hit 3 0.8|敌对生物/尸潮的预兆（僵尸的叫声）=mob.zombie.say 3 0.6|敌对生物/骨雨的预兆=mob.skeleton.say 3 0.6|敌对生物/蛛巢的预兆=mob.spider.say 3 0.6|敌对生物/低语的预兆（传送）=mob.endermen.portal 0.6 0.5|敌对生物/低语的预兆（发怒）=mob.endermen.stare 0.6 0.5|敌对生物/炼药的预兆=mob.witch.ambient 3 0.7|敌对生物/行军的预兆=raid.horn 5 0.8|敌对生物/空袭的预兆（鸣叫）=mob.phantom.idle 4 0.6|敌对生物/空袭的预兆（俯冲）=mob.phantom.swoop 4 0.6|敌对生物/暗流的预兆=hit.wood 2 0.5|敌对生物/蛀空的预兆=mob.silverfish.step 2 0.5}}

## 数据值

遭遇的记录保存在玩家的动态属性中，离开并重新进入世界后仍然有效：

| 动态属性 | 类型 | 含义 |
|---|---|---|
| `resurge:met` | 数字 | 上一次遭遇发生时的游戏天数 |
| `resurge:met_kind` | 字符串 | 上一次遭遇的种类 |

`resurge:met_kind`的值与遭遇的对应关系如下：

| 遭遇 | 值 | 遭遇 | 值 | 遭遇 | 值 |
|---|---|---|---|---|---|
| 尸潮 | `horde` | 低语 | `whispers` | 空袭 | `wings` |
| 骨雨 | `bones` | 炼药 | `brew` | 暗流 | `tide` |
| 蛛巢 | `webs` | 行军 | `march` | 蛀空 | `gnaw` |

## 历史

{{HistoryTable|0.4.0=加入了遭遇，共有九种。}}

## 你知道吗

- 行军是唯一只在白天发生的遭遇。
- 由于每次遭遇的判定以一组玩家为单位，同伴的上一次遭遇也会推迟整组玩家的下一次遭遇。

## 画廊

{{gallery|mob:zombie_horse:rider=[[僵尸骑士]]|mob:skeleton_horse:rider=[[骷髅骑兵]]|stage:spider_jockey=[[蜘蛛骑士]]|mob:creaking=[[嘎枝]]|mob:evocation_illager=[[唤魔者]]|mob:ravager=[[劫掠兽]]|mob:breeze=[[旋风人]]}}

## 参见

- {{MoonLink|血月}}
- {{ItemLink|月相检测仪}}
- [[mcw:灾厄巡逻队|灾厄巡逻队]]
- [[mcw:僵尸围城|僵尸围城]]

## 注释

{{notelist}}

## 导航

{{Navbox|features}}
