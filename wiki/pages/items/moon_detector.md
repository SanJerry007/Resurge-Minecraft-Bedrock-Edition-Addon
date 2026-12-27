---
title: 月相检测仪
category: 物品, 工具
alias: Moon Detector, 检测仪
brief: 显示当天月相、反映月亮活动并指示遭遇方向的工具
ids: moon_detector
---
{{Infobox item|images=平常:item:resurge:moon_detector;血月:item:resurge:moon_detector_blood;日蚀:item:resurge:moon_detector_eclipse;现身:item:resurge:moon_detector_visitor;遭遇:item:resurge:moon_detector_noise;其他维度:item:resurge:moon_detector_dark}}

{{quote|读数正常。|物品说明}}

**月相检测仪（Moon Detector）**是一种显示当天[[月相]]的[[mcw:物品|物品]]，在发生[[月亮活动]]的日子会出现异常，并能指示[[遭遇]]来袭的方向。

## 获取

### 合成

{{Crafting}}

## 用途

月相检测仪以两种方式显示信息：表盘显示月相，拿在主手时[[mcw:快捷栏|快捷栏]]上方显示波形和读数。显示信息不需要按下使用键，也不会消耗物品。月相检测仪没有[[mcw:耐久度|耐久度]]。

### 表盘

{{thumb|mob:player:moon_detector|手持月相检测仪的玩家|width=150}}

表盘中央为当天的月相，在每天的{{time|0}}变为下一种：

{{gallery|item:resurge:moon_detector=[[满月]]|item:resurge:moon_detector_1=[[亏凸月]]|item:resurge:moon_detector_2=[[下弦月]]|item:resurge:moon_detector_3=[[残月]]|item:resurge:moon_detector_4=[[新月]]|item:resurge:moon_detector_5=[[蛾眉月]]|item:resurge:moon_detector_6=[[上弦月]]|item:resurge:moon_detector_7=[[盈凸月]]|height=64}}

物品栏、快捷栏和副手中的表盘在变化发生后的1秒内更新。刚合成、拾取或从容器中取出的月相检测仪会立即更新。[[箱子]]、[[木桶]]等[[mcw:容器|容器]]中的月相检测仪在容器被打开时更新。

[[mcw:末影箱|末影箱]]、[[物品展示框]]和[[mcw:运输矿车|运输矿车]]中的月相检测仪，以及[[mcw:物品（实体）|掉落在地上]]的月相检测仪不会更新。更新表盘时，物品的自定义名称会保留。

### 波形

玩家将月相检测仪拿在主手时，快捷栏上方会依次显示小表盘、一条由{{config:detector/cells}}格组成并向左移动的波，以及一个读数。将月相检测仪拿在副手时，只有表盘发生变化，不会显示波形。

在平常的日子，波形由当天的月相决定。月相越圆，波越高，读数越大，移动得越快。每经过一道波，持有者会听到一声轻响：

{{wikitable|center}}
| 月相 | 波形 | 读数 | 每秒经过的波数 |
|---|---|---|---|
| {{MoonLink|新月}} | {{picture|wave:新月|width=208|alt=新月的波形}} | {{config:detector/calm/hz/0}}.0 | {{config:detector/calm/speed/0}} |
| {{MoonLink|残月}}<br>{{MoonLink|蛾眉月}} | {{picture|wave:蛾眉月|width=208|alt=蛾眉月的波形}} | {{config:detector/calm/hz/1}} | {{config:detector/calm/speed/1}} |
| {{MoonLink|下弦月}}<br>{{MoonLink|上弦月}} | {{picture|wave:上弦月|width=208|alt=上弦月的波形}} | {{config:detector/calm/hz/2}}.0 | {{config:detector/calm/speed/2}} |
| {{MoonLink|亏凸月}}<br>{{MoonLink|盈凸月}} | {{picture|wave:盈凸月|width=208|alt=盈凸月的波形}} | {{config:detector/calm/hz/3}} | {{config:detector/calm/speed/3}} |
| {{MoonLink|满月}} | {{picture|wave:满月|width=208|alt=满月的波形}} | {{config:detector/calm/hz/4}}.0 | {{config:detector/calm/speed/4}} |

快捷栏上方显示附加包的其他文字时，波形会暂停。

### 月亮活动
{{main|月亮活动}}

在发生月亮活动的日子，月相检测仪会出现异常。三种活动的表现各不相同，均在{{time|config:moon/dawn}}结束：

{{wikitable|center}}
| 月亮活动 | 表盘 | 波形 | 读数 | 每秒经过的波数 | 出现时间 |
|---|---|---|---|---|---|
| {{MoonLink|血月}} | 红色 | {{picture|wave:血月|width=208|alt=血月的波形}} | {{config:detector/blood/hz}} | {{config:detector/blood/speed}} | {{time|config:detector/from}} |
| {{MoonLink|日蚀}} | 右侧缺少一块 | {{picture|wave:日蚀|width=208|alt=日蚀的波形}} | {{config:detector/eclipse/hz}} | {{config:detector/eclipse/speed}} | {{time|config:detector/from}} |
| {{MoonLink|现身}} | 灰白色 | {{picture|wave:现身|width=208|alt=现身的波形}} | 人影与玩家的距离 | 与平常相同 | {{time|config:moon/dusk}} |

血月和日蚀在当天的{{time|0}}起就有预兆：

- 血月当天，波的某一格偶尔变为杂波，同时发出一声咔嗒声。从日出到正午，杂波出现得越来越频繁，正午前平均每秒约{{config:detector/tremble}}次。正午时，表盘变为红色，包中的月相检测仪发出一声心跳声。此后波形变为心跳的形状，每次跳动都伴有声音。
- 日蚀当天，读数、波的高度和移动速度从日出起逐渐增加，在正午达到最大，并保持至活动结束。[[新月]]当天发生日蚀时，波形从一条直线开始增加。

现身当天的白天，月相检测仪没有异常。入夜后，如果附近有[[现身|人影]]，读数会变为人影与玩家之间的距离，以格为单位，同时有一格杂波指向人影所在的方向，距离越近，杂波越强。没有人影时，读数与平常相同。

### 指示遭遇
{{main|遭遇}}

{{thumb|stage:moon_detector_encounter|尸潮从玩家的左前方接近|width=350}}

遭遇的征兆出现时，包中的月相检测仪发出一声响声，表盘布满杂波。拿在主手时，读数在10.0至99.0之间不断变化，波形中有一格变为杂波，其位置表示来袭的方向与玩家视线的关系。怪物出现后，杂波改为指向它们所在的方向：

{{picture|wave:遭遇|width=312|alt=遭遇的波形}}

{{wikitable|center}}
| 杂波的位置 | 怪物的方向 | 与视线的夹角 |
|---|---|---|
| 最左侧 | 左侧和左后方 | 67.5°以上 |
| 左侧第二格 | 左前方 | 22.5°至67.5° |
| 正中 | 正前方 | 22.5°以内 |
| 右侧第二格 | 右前方 | 22.5°至67.5° |
| 最右侧 | 右侧和右后方 | 67.5°以上 |

玩家转动视角时，杂波的位置随之移动。杂波的强度和咔嗒声的频率在{{config:encounters/warn_seconds}}秒内逐渐增加至最大。咔嗒声在玩家正对怪物的方向时最为密集，平均每秒最多{{config:detector/noise/per_second/1}}次，怪物位于侧面或背后时减少至{{pct config:detector/noise/aside}}。怪物到达{{config:encounters/fade_seconds}}秒后，月相检测仪恢复原状。

### 其他维度

在[[mcw:下界|下界]]和[[mcw:末地|末地]]，表盘变为黑色，波形为一条直线，读数为0.0，不会发出声音。返回[[mcw:主世界|主世界]]后，月相检测仪在1秒内恢复原状。

## 音效

{{Sound table|玩家/平常的波形=note.hat 0.2 0.7|玩家/血月的波形和表盘变为红色=mob.warden.heartbeat 0.7 1.2|玩家/血月的波形的第一声敲击=note.hat 0.35 0.5|玩家/血月的波形的第二声敲击=note.hat 0.25 0.45|玩家/波形中出现杂波=note.hat 0.2–0.7 1.2–2.0|玩家/表盘布满杂波=power.on.sculk_sensor 0.6 1.3}}

## 数据值

### ID

{{ID table}}

表盘的每种样式都是一个单独的物品，共41个。它们的名称相同，其中只有平常的满月样式可以合成，并出现在[[mcw:创造模式物品栏|创造模式物品栏]]中，其余样式通过表盘的更新得到。其他样式的命名空间ID为`resurge:moon_detector`依次加上下表中的两个后缀：

{{wikitable|center}}
| 样式 | 后缀 | 月相 | 后缀 |
|---|---|---|---|
| 平常 | 无 | 满月 | 无 |
| 血月 | `_blood` | 亏凸月 | `_1` |
| 日蚀 | `_eclipse` | 下弦月 | `_2` |
| 现身 | `_visitor` | 残月 | `_3` |
| 遭遇 | `_noise` | 新月 | `_4` |
| | | 蛾眉月 | `_5` |
| | | 上弦月 | `_6` |
| | | 盈凸月 | `_7` |

例如，血月当天为新月时，月相检测仪的命名空间ID为`resurge:moon_detector_blood_4`。其他维度中的样式不显示月相，命名空间ID为`resurge:moon_detector_dark`。所有样式都带有[[mcw:物品标签|物品标签]]`resurge:moon_detector`。

## 历史

{{HistoryTable|0.4.0=加入了月相检测仪。}}

## 你知道吗

- 月相检测仪显示的月相属于当天的夜晚，因此白天也可以得知当晚的月相。
- 使用命令[[命令/moon|/resurge:moon]]指定的月亮活动同样会反映在月相检测仪上。
- 月相检测仪偶尔会在没有任何活动时出现杂波，参见[[怪事]]。

## 画廊

{{gallery|mob:player:moon_detector_blood=血月|mob:player:moon_detector_eclipse=日蚀|mob:player:moon_detector_visitor=现身|mob:player:moon_detector_noise=遭遇|height=170}}

## 参见

- {{ItemLink|月历}}
- [[月亮活动]]
- [[mcw:时钟|时钟]]

## 导航

{{Navbox|items}}

{{Navbox|features}}
