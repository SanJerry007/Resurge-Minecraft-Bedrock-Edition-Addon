---
title: 头领
category: 世界事件, 游戏内容
alias: Captain, 鹦鹉螺骑士#鹦鹉螺骑士, Nautilus Rider
brief: 骑着坐骑带领来袭者的怪物
icon: mob:skeleton_horse
---
{{distinguish|mcw:袭击队长}}

{{thumb|stage:captain_night|可能带领血月最后一次来袭的僵尸骑士、蜘蛛骑士和骷髅骑兵|width=350}}

**头领（Captain）**是骑着坐骑带领来袭者的[[mcw:怪物|怪物]]，在[[血月]]、[[守灵]]和大多数[[遭遇]]中出现。头领全部倒下后，同一次来袭的其余怪物也一起倒下。

## 生成

头领只随来袭者一同出现，不会自然生成。以其他方式出现的僵尸骑士、骷髅骑兵和蜘蛛骑士都不是头领，例如自然生成的僵尸骑士，以及由[[mcw:骷髅马#骷髅陷阱|骷髅陷阱]]出现的骷髅骑兵。

{{Captain table}}

### 种类的选择

血月的最后一次来袭和守灵的第3次来袭各由一种头领带领，从[[僵尸骑士]]、[[骷髅骑兵]]和[[蜘蛛骑士]]中随机选出，三种的概率相等。除[[灭灯]]以外，每种遭遇都由固定的头领带领。

来袭者从水中出现时，头领一律为[[#鹦鹉螺骑士|鹦鹉螺骑士]]。来袭者全部为[[幻翼]]或[[蠹虫]]时，没有头领。

### 数量

相距{{config:raid/party}}格以内的玩家视为一组。表中为组内只有一名玩家时的数量，每多一名玩家，数量增加{{pct config:raid/extra_player}}，结果四舍五入为整数。

头领计入来袭者的总数，与第一个方向的来袭者一起出现。即使附近的怪物数量已达上限，由头领带领的来袭也至少有3只怪物，并优先生成头领。

### 出现

头领出现前{{config:raid/warn_seconds}}秒，来袭的方向上传来其坐骑低沉的叫声。鹦鹉螺骑士出现前只能听到[[溺尸]]的叫声。

僵尸骑士和骷髅骑兵通常连同坐骑从地下爬出，蜘蛛骑士和劫掠兽骑士从没有被玩家看见的地面走来，鹦鹉螺骑士直接出现在水中，参见[[血月#出现的方式]]。

### 命令

玩家可以在夜晚使用[[命令/raid|命令]]{{cmd|/resurge:raid true}}生成由头领带领的来袭，头领的种类与血月相同。使用[[命令/encounter|命令]]{{cmd|/resurge:encounter}}触发遭遇时，头领同样会出现。

## 行为

头领与其他来袭者一起走向玩家，途中可以跃过[[mcw:栅栏|栅栏]]和[[mcw:石墙|石墙]]。到达玩家附近后，骑手和坐骑恢复各自的行为。

骑手和坐骑不会受到其他怪物的[[mcw:弹射物|弹射物]]伤害，参见[[生物关系]]。

### 骑手与坐骑

头领是骑手，坐骑不是头领。骑手落地或失去坐骑后仍然是头领，仅杀死坐骑不会使头领倒下。

头领受到[[mcw:伤害|致命伤害]]时直接死亡，不会触发[[死而复生]]。头领也不会[[狂暴]]，包括在[[满月]]和血月的夜晚，以及受到[[逝者不休]]的召唤或被[[mcw:闪电束|闪电]]击中时。坐骑不受此限制，例如被骑乘的[[劫掠兽]]受到致命伤害时，仍可能再次冲撞。

### 倒下

{{thumb|stage:captain_fall|头领倒下并掉落月亮碎片，其余来袭者随之倒下|width=300}}

头领受到致命伤害时，在原地掉落{{config:raid/captain_debris}}个[[月亮碎片]]，在血月期间还会掉落1个[[猩红结晶]]。这一掉落与该生物原有的[[mcw:掉落|掉落物]]相互独立，不受[[mcw:抢夺|抢夺]]影响，也与伤害的来源无关。

头领全部倒下0.5秒后，同一次来袭的其余怪物连同坐骑一起倒下死亡，不掉落物品。来袭者狂暴后转化成的生物，以及来袭的[[史莱姆]]分裂出的小型史莱姆，同样会倒下。

头领掉入[[mcw:虚空|虚空]]或被命令[[mcw:命令/kill|/kill]]杀死时视为倒下，但不掉落月亮碎片和猩红结晶。{{time|config:moon/dawn}}时仍然存活的头领与其他来袭者一起倒下，不掉落物品。

## 种类

{{wikitable|center}}
| 头领 | 骑手 | 坐骑 | 骑手的装备 |
|---|---|---|---|
| [[僵尸骑士]] | {{EntityLink|僵尸}}<br>{{hp|zombie:components/minecraft:health/value}} | [[僵尸马]]<br>{{hp|zombie_horse:components/minecraft:health/value}} | {{ItemLink|铁矛}}<br>{{ItemLink|铁头盔}} |
| [[骷髅骑兵]] | {{EntityLink|骷髅}}<br>{{hp|skeleton:components/minecraft:health/value}} | [[骷髅马]]<br>{{hp|skeleton_horse:components/minecraft:health/value}} | {{ItemLink|弓}}<br>{{ItemLink|铁头盔}} |
| [[蜘蛛骑士]] | {{EntityLink|骷髅}}<br>{{hp|skeleton:components/minecraft:health/value}} | {{EntityLink|蜘蛛}}<br>{{hp|spider:components/minecraft:health/value}} | {{ItemLink|弓}} |
| [[劫掠兽骑士]] | {{EntityLink|掠夺者}}<br>{{hp|pillager:components/minecraft:health/value}} | {{EntityLink|劫掠兽}}<br>{{hp|ravager:components/minecraft:health/value}} | {{ItemLink|弩}} |
| [[#鹦鹉螺骑士|鹦鹉螺骑士]] | {{EntityLink|溺尸}}<br>{{hp|drowned:components/minecraft:health/value}} | [[僵尸鹦鹉螺]]<br>{{hp|zombie_nautilus:components/minecraft:health/value}} | 与自然生成的溺尸相同 |

骷髅骑兵和蜘蛛骑士的骑手在积雪的生物群系中为[[流浪者]]，在[[mcw:沼泽|沼泽]]和[[红树林沼泽]]中为[[沼骸]]，在[[沙漠]]中为[[焦骷髅]]。除掠夺者外，骑手还可能穿着随机的[[mcw:盔甲|盔甲]]，与自然生成的同种生物相同。

### 僵尸骑士
{{main|僵尸骑士}}

僵尸骑士环绕玩家奔跑，并沿直线向玩家冲锋。撞上墙壁时，骑手被甩下马，{{config:rider/charge/fall_seconds}}秒后在地面上继续战斗。

### 骷髅骑兵
{{main|骷髅骑兵}}

骷髅骑兵环绕玩家奔跑，同时射箭，并参与附近骷髅的[[骷髅#齐射|齐射]]。骷髅骑兵不会冲锋。

### 蜘蛛骑士
{{main|蜘蛛#蜘蛛骑士}}

蜘蛛骑士由骷髅骑乘蜘蛛组成，带领[[蛛巢]]，也可能带领血月和守灵的最后一次来袭。蜘蛛会在逃跑的玩家前方结网，骷髅则在蜘蛛背上射箭。

### 劫掠兽骑士
{{main|劫掠兽#劫掠兽骑士}}

劫掠兽骑士由掠夺者骑乘劫掠兽组成，只带领[[行军]]。劫掠兽沿直线冲撞玩家，并撞穿途中的薄墙。

### 鹦鹉螺骑士

{{thumb|stage:captain_nautilus|由溺尸骑乘僵尸鹦鹉螺组成的鹦鹉螺骑士|width=230}}

**鹦鹉螺骑士（Nautilus Rider）**由溺尸骑乘[[僵尸鹦鹉螺]]组成，带领[[暗流]]，以及其他从水中出现的来袭。

骑手的行为与其他溺尸相同，可能持有[[三叉戟]]并向玩家投掷，但骑乘期间不会拖拽玩家和掀翻船。僵尸鹦鹉螺的行为与原版相同，会向玩家冲刺。

## 数据值

头领具有以下[[mcw:命令/tag|标签]]：

| 标签 | 含义 |
|---|---|
| `resurge:captain` | 该生物是头领，受到致命伤害时移除 |
| `resurge_wave` | 该生物是来袭者，坐骑同样具有此标签 |

使用命令为任意生物添加标签`resurge:captain`后，该生物受到致命伤害时同样会掉落月亮碎片。

## 历史

{{HistoryTable|0.4.0=加入了头领。}}

## 你知道吗

- 头领倒下之前被杀死的来袭者正常掉落物品，随头领一起倒下的则不掉落。
- 只有一名玩家时，血月的3只骷髅骑兵或蜘蛛骑士共掉落9个月亮碎片和3个猩红结晶，2只僵尸骑士共掉落6个月亮碎片和2个猩红结晶。

## 画廊

{{gallery|mob:zombie_horse:rider=[[僵尸骑士]]|mob:skeleton_horse:rider=[[骷髅骑兵]]|stage:spider_jockey_kinds=不同生物群系中的[[蜘蛛骑士]]|stage:ravager_rider=[[劫掠兽骑士]]|stage:vigil_wave=带领守灵第3次来袭的骷髅骑兵|height=170}}

## 参见

- {{MoonLink|血月}}
- [[守灵]]
- [[遭遇]]
- {{ItemLink|月亮碎片}}

## 导航

{{Navbox|features}}
