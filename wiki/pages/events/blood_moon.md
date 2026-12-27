---
title: 血月
id: blood
category: 世界事件, 游戏内容
alias: Blood Moon, 红月
brief: 所有怪物得到强化并多次来袭的月亮活动
icon: moon:血月
---
{{for|月亮活动的通用规则|月亮活动|只针对附近玩家的小规模袭击|遭遇}}

{{thumb|moon:血月|血月期间的月亮|width=275}}

{{relevant tutorial|教程:度过血月}}

**血月（Blood Moon）**是[[mcw:主世界|主世界]]随机发生的一种[[月亮活动]]。血月当晚月亮呈红色，所有怪物得到强化，并多次向玩家来袭。

## 生成
{{main|月亮活动}}

任意[[月相]]的日子都可能发生血月。每4次月亮活动中有{{config:moon/events/blood/share}}次为血月，平均约每16天发生一次。

具有[[mcw:权限等级|权限]]的玩家可以使用[[命令/moon|命令]]{{cmd|/resurge:moon 血月}}将当天指定为血月。

## 行为

### 预兆

{{thumb|stage:blood_moon_gaze|处于露天位置的村民停下脚步，望向月亮|width=350}}

- 从日出起，[[月相检测仪]]的波形中偶尔出现杂波。{{time|config:detector/from}}起，表盘变为红色。
- {{time|config:moon/events/blood/gaze/at}}，每名玩家{{config:moon/events/blood/gaze/range}}格内处于露天位置的[[村民]]同时停下，望向月亮{{config:moon/events/blood/gaze/seconds}}秒。正在睡眠的村民，以及16格内有僵尸族的村民除外。

### 天空

{{time|config:moon/dusk}}至{{time|config:moon/dawn}}期间，月亮呈红色，主世界的[[mcw:雾|雾]]也变为红色。血月当天，[[mcw:天气|天气]]从日出起保持晴朗，直至夜晚结束。

### 来袭

{{thumb|stage:blood_moon_raid|血月的最后一次来袭，怪物从两个方向接近玩家|width=350}}

血月期间共有{{config:moon/events/blood/count}}次来袭，每次的时间在一定范围内随机：

{{Raid times|blood}}

相距{{config:raid/party}}格以内的玩家视为一组，各组分别受到来袭。每次来袭有{{config:moon/events/blood/size}}只怪物，从{{config:moon/events/blood/sides}}个随机的方向出现，每个方向各占一半，两个方向的夹角不小于60°。组内每多一名玩家，来袭者和头领的数量增加{{pct config:raid/extra_player}}。

来袭者的数量同时受到已有怪物的限制：玩家64格内的怪物总数不超过{{config:raid/mob_cap}}只，主世界的怪物总数不超过{{config:raid/world_cap}}只，后者的余量由各组玩家平分。最后一次来袭至少会生成3只怪物。

处于[[mcw:创造模式|创造模式]]和[[mcw:旁观模式|旁观模式]]，以及停留在死亡界面的玩家不会受到来袭。[[mcw:游戏规则|游戏规则]]{{gamerule|doMobSpawning}}为`false`时，血月仍会发生，怪物也会得到强化，但不会来袭。

### 出现的方式

来袭者出现前{{config:raid/warn_seconds}}秒，玩家会听到它们从来袭的方向发出的叫声，叫声比平时低沉。同时，该方向16格处的地面上扬起灰尘。玩家在此期间离开原地超过6格时，来袭者改为出现在玩家新位置的同一个方向上。

{{thumb|stage:blood_moon_rise|来袭的亡灵生物从草地下爬出|width=300}}

不同的来袭者以不同的方式出现：

| 来袭者 | 位置 | 方式 |
|---|---|---|
| {{EntityLink|僵尸}}、{{EntityLink|骷髅}}及其变种，包括骑乘僵尸马和骷髅马的头领 | 距离玩家{{config:raid/distance}}格的地面 | 从地下爬出，历时{{ticks config:climb/rise_ticks/0}}至{{ticks config:climb/rise_ticks/1}}秒 |
| {{EntityLink|幻翼}} | 距离玩家{{config:raid/distance}}格的地面上方20格 | 直接出现 |
| {{EntityLink|溺尸}}，从水中来袭时 | 距离玩家{{config:raid/distance}}格、深度不少于2格的水中，最深在水面以下6格 | 直接出现，随后浮起并游向玩家 |
| 其他怪物 | 来袭的方向上，距离玩家{{config:raid/hide/0}}至{{config:raid/farthest}}格、没有被玩家看见的地面 | 直接出现，随后走向玩家 |

这些位置的[[mcw:亮度|亮度]]均不超过7，前三种位置与玩家的高度差小于24格。脚下的方块[[mcw:硬度|硬度]]超过{{config:tiers/normal/max_hardness}}时，例如[[石头]]和[[mcw:木板|木板]]，僵尸和骷髅以“其他怪物”的方式出现。来袭的方向上没有不被玩家看见的地面时，“其他怪物”在该方向的远处出现。

正在爬出地面的怪物不会受到伤害，也不会移动和攻击。从地下爬出的和直接出现的来袭者各成一队，后者出现后立即动身。每队沿同一条路线以相同的速度走向玩家，彼此拉开距离，在距离玩家14格以内时散开。僵尸族以[[蜂群小队]]的方式行进，[[幻翼]]自行接近玩家。[[溺尸]]径直游向玩家，同样在14格以内时散开。其他来袭者在水中且距离玩家超过{{config:raid/stray}}格时，径直游向玩家，并跃上高出水面不超过1格的岸边。

来袭者射出的箭和三叉戟在碰到其他来袭者前消失，来袭者不会因此受伤或互相攻击。[[苦力怕]]的爆炸仍会伤害附近的来袭者。

### 来袭者

每次来袭时，按权重从下表中抽取{{config:moon/events/blood/mix}}种生物，各组玩家分别判定。每只来袭者的种类再从这几种中按权重决定：

{{Cast table|blood}}

僵尸和骷髅会根据生成位置的[[mcw:生物群系|生物群系]]替换为当地的变种：

| 生物群系 | 僵尸 | 骷髅 |
|---|---|---|
| 积雪的生物群系 | {{EntityLink|极寒之噬}} | {{EntityLink|流浪者}} |
| [[沙漠]] | {{EntityLink|尸壳}} | {{EntityLink|焦骷髅}} |
| [[沼泽]]、[[红树林沼泽]] | {{EntityLink|僵尸}} | {{EntityLink|沼骸}} |

玩家四周的陆地不足时，来袭者可以从水中出现，从水中出现的全部为[[溺尸]]。玩家四周既没有符合上述条件的地面，也没有足够深的水时，来袭者全部为[[幻翼]]，出现在高于玩家10格的空中。若该处的地面更高，则出现在地面上方。

来袭的僵尸族不会主动攻击村民，参见[[生物关系]]。

### 头领
{{main|头领}}

最后一次来袭由[[头领]]带领，种类从来袭时间表所列的三种中等概率选出，各组玩家分别判定。头领与第一个方向的来袭者一起出现，并计入来袭者的总数。来袭者从水中出现时，头领为{{config:captains/nautilus_rider/0/count}}只[[鹦鹉螺骑士]]；来袭者全部为幻翼时，没有头领。

头领全部死亡后，同一次来袭的其余怪物倒下死亡，不掉落战利品。

### 地下深处

{{thumb|stage:blood_moon_silverfish|蠹虫从石墙的同一处依次钻出|width=300}}

处于地表以下{{config:encounters/depth}}格及更深处的玩家不会受到上述来袭。处于地表以下超过10格，且四周既没有符合上述条件的地面，也没有足够深的水时，同样如此。头顶有水体时，以水底作为地表。取而代之，每名这样的玩家每次受到{{config:moon/events/blood/size}}只[[蠹虫]]的攻击，数量不受玩家人数和已有怪物的影响。

玩家{{config:silverfish/wall/1}}格内能够看见的一处石墙先传出{{ticks config:silverfish/infest_ticks}}秒的爬行声，并落下灰尘，随后蠹虫从中依次钻出，每{{ticks config:silverfish/gap_ticks}}秒1只。附近有多处石墙时，优先选择蠹虫钻出后能够直接走到玩家身边的一处。石墙由需要[[mcw:镐|镐]]挖掘且[[mcw:硬度|硬度]]不超过{{config:silverfish/hardness}}的方块组成。该处的方块被破坏，或者出口被堵住时，剩余的蠹虫从另一处石墙钻出。附近没有石墙时，不会出现蠹虫。

### 生物强化
{{main|月亮}}

夜晚期间，[[月亮等级]]为{{config:moon/events/blood/level}}级，高于[[满月]]的4级。主世界的每只怪物会获得持续至夜晚结束的[[mcw:状态效果|状态效果]]：

{{Gift table|blood}}

下表列出了部分能力与满月时的对比：

{{wikitable|center}}
| 生物 | 能力 | 满月 | 血月 |
|---|---|---|---|
| 僵尸、尸壳、极寒之噬、溺尸、骷髅 | [[死而复生|第二条命]]的触发概率 | {{pct config:rebirth/chance/4}} | {{pct config:rebirth/chance/5}} |
| 流浪者、沼骸、焦骷髅 | 第二条命的触发概率 | {{pct config:archer/burst/chance/4}} | {{pct config:archer/burst/chance/5}} |
| 蜘蛛、洞穴蜘蛛 | 第二条命的触发概率 | {{pct config:spider/burst_chance/4}} | {{pct config:spider/burst_chance/5}} |
| 苦力怕 | 第二条命的触发概率 | {{pct config:creeper/last_fuse_chance/4}} | {{pct config:creeper/last_fuse_chance/5}} |
| 女巫 | 第二条命的触发概率 | {{pct config:witch/bats_chance/4}} | {{pct config:witch/bats_chance/5}} |
| 末影人 | 第二条命的触发概率 | {{pct config:enderman/shadow/chance/4}} | {{pct config:enderman/shadow/chance/5}} |
| 幻翼 | 第二条命的触发概率 | {{pct config:phantom/crash/chance/4}} | {{pct config:phantom/crash/chance/5}} |
| 幻翼 | 携带幼年僵尸的概率 | {{pct config:phantom/cargo/chance/4}} | {{pct config:phantom/cargo/chance/5}} |
| 狂暴僵尸及其变种 | 每秒进入[[猎杀]]的概率 | {{pct config:hunt/chance_per_second/4}} | {{pct config:hunt/chance_per_second/5}} |
| 僵尸及其变种 | 每支[[蜂群小队]]的成员上限 | {{config:squad/size/4}} | {{config:squad/size/5}} |
| 骷髅及其变种 | 齐射的间隔 | {{config:archer/volley/every_seconds/4}}秒 | {{config:archer/volley/every_seconds/5}}秒 |
| 蜘蛛 | 结网的间隔 | {{config:spider/web/cooldown_seconds/4}}秒 | {{config:spider/web/cooldown_seconds/5}}秒 |
| 苦力怕 | 周围长出的高草丛数量 | {{config:creeper/grass/cells/4}} | {{config:creeper/grass/cells/5}} |
| 史莱姆 | 碎块合并前的时间 | {{config:slime/merge_seconds/4}}秒 | {{config:slime/merge_seconds/5}}秒 |

与满月的夜晚相同，僵尸、尸壳、极寒之噬、溺尸和骷髅会在入夜后的{{config:moon_rage_seconds}}秒内陆续[[狂暴]]，头领和处于骑乘状态的生物除外。

### 睡眠

从{{time|config:moon/dusk}}起，直至{{time|config:moon/dawn}}，玩家无法在[[床]]上睡眠，但仍可以设置[[mcw:出生点|重生点]]。

### 掉落物

血月当晚，怪物除原有的[[mcw:掉落|掉落物]]外，还会掉落以下物品：

{{wikitable|center}}
| 物品 | 数量 | 条件 | 概率 |
|---|---|---|---|
| {{ItemLink|月亮碎片}} | 1 | 怪物被玩家杀死 | {{pct config:debris_chance/5}} |
| {{ItemLink|猩红结晶}} | 1 | 狂暴生物被玩家杀死 | {{pct config:moon/events/blood/crystal_chance}} |
| {{ItemLink|月之石}}<br>{{ItemLink|月亮碎片}}<br>{{ItemLink|月神恩赐}} | {{range|1|3}}<br>{{range|1|3}}<br>1 | 狂暴生物死亡 | {{pct loot specials/moon_loot:pools/0/conditions/0/chance}}（掉落其中一种） |
| {{ItemLink|月亮碎片}} | {{config:raid/captain_debris}} | 头领受到致命伤害 | 100% |
| {{ItemLink|猩红结晶}} | 1 | 头领受到致命伤害 | 100% |

### 结束

{{time|config:moon/dawn}}时，仍然存活的来袭者全部倒下死亡，不掉落战利品。没有加载的来袭者在白天重新加载时消失。自然生成的怪物不受影响。

{{thumb|stage:moon_gift_bed|天亮后，月神恩赐出现在玩家的床边|width=300}}

在同一次血月中至少经历{{config:moon/events/blood/stand}}次来袭，并且此后没有[[mcw:死亡|死亡]]的玩家，会在天亮后获得1个[[月神恩赐]]。来袭发生时处于主世界即视为经历，包括处于地下深处的玩家。玩家死亡后，次数重新计算。

玩家距离自己的[[床]]不超过{{config:moon/events/blood/bed_range}}格时，月神恩赐出现在床边，否则出现在玩家身后或侧后方{{config:moon/events/blood/behind}}格处。它只会出现在没有玩家看见的位置，出现时没有声音和提示，此后也不会因时间过长而消失。玩家处于其他[[mcw:维度|维度]]时，月神恩赐在其返回主世界后出现。

## 音效

{{Sound table|敌对生物/来袭前的叫声：僵尸=mob.zombie.say 4 0.7|敌对生物/来袭前的叫声：骷髅=mob.skeleton.say 4 0.7|敌对生物/来袭前的叫声：蜘蛛、洞穴蜘蛛=mob.spider.say 4 0.7|敌对生物/来袭前的叫声：苦力怕=mob.creeper.say 4 0.7|敌对生物/来袭前的叫声：女巫=mob.witch.ambient 4 0.7|敌对生物/来袭前的叫声：末影人=mob.endermen.idle 4 0.7|敌对生物/来袭前的叫声：幻翼=mob.phantom.idle 4 0.7|敌对生物/来袭前的叫声：史莱姆=mob.slime.big 4 0.7|敌对生物/来袭前的叫声：僵尸骑士=mob.horse.zombie.idle 4 0.7|敌对生物/来袭前的叫声：骷髅骑兵=mob.horse.skeleton.idle 4 0.7|敌对生物/石墙中的爬行声=mob.silverfish.step 2 0.6|敌对生物/蠹虫钻出石墙=dig.stone 0.7 0.8}}

## 数据值

| 名称 | 类型 | 含义 |
|---|---|---|
| `resurge:stood` | 玩家的动态属性 | 经历来袭的游戏天数和当天经历的次数，以空格分隔。玩家死亡时清除，天亮后获得月神恩赐或次数不足时也会清除 |
| `resurge_wave` | [[mcw:命令/tag|标签]] | 该生物是来袭者 |

## 历史

{{HistoryTable|0.4.0=加入了血月。}}

## 你知道吗

- [[新月]]当天发生血月时，月亮等级同样为{{config:moon/events/blood/level}}级。
- 相邻两次来袭至少相隔1000游戏刻（50秒），最多相隔2800游戏刻（2分20秒）。<!-- every ± jitter -->

## 画廊

{{gallery|mob:player:moon_detector_blood=血月当天的[[月相检测仪]]|mob:zombie_horse:rider=[[僵尸骑士]]|mob:skeleton_horse:rider=[[骷髅骑兵]]|stage:spider_jockey=[[蜘蛛骑士]]}}

## 参见

- {{MoonLink|日蚀}}
- {{MoonLink|现身}}
- {{ItemLink|猩红结晶}}
- {{ItemLink|月神恩赐}}
- {{ItemLink|月相检测仪}}

## 导航

{{Navbox|features}}
