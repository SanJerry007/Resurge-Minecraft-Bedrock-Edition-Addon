---
title: 月相检测仪
category: 物品, 工具
alias: Moon Detector, 检测仪
brief: 显示当天月相并预报月亮活动的工具
ids: moon_detector
---
{{Infobox item|images=平静:item:resurge:moon_detector;血月:item:resurge:moon_detector_blood;魂月:item:resurge:moon_detector_soul;金月:item:resurge:moon_detector_gold;杂波:item:resurge:moon_detector_noise}}

**月相检测仪（Moon Detector）**是一种显示当天[[月相]]的[[mcw:物品|物品]]，能在正午预报当晚的[[月亮活动]]，并在[[遭遇]]来临前指示怪物所在的方向。

## 获取

### 合成

{{Crafting}}

## 用途

月相检测仪以两种方式显示信息：表盘显示月相和活动的种类，拿在主手时[[mcw:快捷栏|快捷栏]]上方显示波形。显示信息不需要按下使用键，也不会消耗物品。月相检测仪没有[[mcw:耐久度|耐久度]]。

### 表盘

{{thumb|mob:player:moon_detector|手持月相检测仪的玩家|width=150}}

表盘中央为当天的月相，在每天的{{time|0}}变为下一种：

{{gallery|item:resurge:moon_detector=[[满月]]|item:resurge:moon_detector_1=[[亏凸月]]|item:resurge:moon_detector_2=[[下弦月]]|item:resurge:moon_detector_3=[[残月]]|item:resurge:moon_detector_4=[[新月]]|item:resurge:moon_detector_5=[[蛾眉月]]|item:resurge:moon_detector_6=[[上弦月]]|item:resurge:moon_detector_7=[[盈凸月]]|height=64}}

若当天有[[月亮活动]]，则从{{time|config:detector/from}}起，整个表盘变为该活动的颜色，顶端的指示灯亮起，月亮下方出现对应的短波。{{time|config:moon/dawn}}活动结束时，表盘恢复原状。表盘变色后仍会显示月相。

在以下情况中，表盘布满杂波，只显示月相，不显示当天是否有月亮活动：

- 玩家遭到[[遭遇]]。杂波从征兆出现时开始，持续45秒。
- 玩家处于[[mcw:下界|下界]]或[[mcw:末地|末地]]。
<!-- 45 = config encounters/warn_seconds + fade_seconds；怪物在 warn_seconds + raid/warn_seconds = 30 秒时出现 -->

表盘会在以下位置更新：

| 位置 | 更新的时机 | 显示的样式 |
|---|---|---|
| 物品栏、快捷栏和副手 | 样式改变后的1秒内 | 月相、月亮活动和杂波 |
| 刚合成、拾取或从容器中取出的月相检测仪 | 进入物品栏时 | 月相、月亮活动和杂波 |
| [[箱子]]、[[木桶]]等作为方块的[[mcw:容器|容器]] | 容器被打开时 | 月相和月亮活动 |

[[mcw:末影箱|末影箱]]、[[物品展示框]]和[[mcw:运输矿车|运输矿车]]中的月相检测仪，以及[[mcw:物品（实体）|掉落在地上]]的月相检测仪不会更新，其表盘停留在离开物品栏时的样式。更新表盘时，物品的自定义名称会保留。

当表盘变为月亮活动或杂波的样式时，携带月相检测仪的玩家会听到一声对应的音效，无需将其拿在手中。其他玩家听不到这一音效。进入下界或末地时不会播放音效。

拿在手中的月相检测仪是立体的，月亮凸出于表盘，其下方有8根按波形的节奏伸缩的短柱。表盘不受周围[[mcw:亮度|亮度]]的影响，在黑暗中同样清晰。

### 波形

{{thumb|stage:moon_detector_waves|各种波形，从上到下依次为平静、血月、魂月、金月，以及平静时出现的一格杂波|width=320}}

玩家将月相检测仪拿在主手时，快捷栏上方会依次显示小表盘、一条由{{config:detector/cells}}格组成并向左移动的波，以及一个读数。波的形状、颜色和速度由当前的月亮活动决定，每经过一个周期播放一次音效，只有持有者能听到：

{{wikitable|center|caption=各种信号}}
| 信号 | 颜色 | 读数 | 周期 | 波形 | 音效 |
|---|---|---|---|---|---|
| 平静 | 灰色 | {{config:detector/signs/calm/hz/0}}至{{config:detector/signs/calm/hz/4}} | 1.6至3.2秒 | 平缓起伏的波 | 一声轻响 |
| {{MoonLink|血月}} | 红色 | {{config:detector/signs/blood/hz/0}} | 0.8秒 | 一高一低相连的两个尖峰 | 一声心跳和两声低沉的敲击 |
| {{MoonLink|魂月}} | 青色 | {{config:detector/signs/soul/hz/0}} | 1.6秒 | 两次短促的振荡，后一次较弱 | 一声低沉的风铃声和较轻的回声 |
| {{MoonLink|金月}} | 金色 | {{config:detector/signs/gold/hz/0}} | 1秒 | 四个等高的波峰 | 四声一重一轻交替的铃声 |

月亮活动的信号与表盘同时出现，从当天的{{time|config:detector/from}}持续至{{time|config:moon/dawn}}。平静时，读数和波的速度由[[月亮等级]]决定，月亮等级越高，读数越大，波移动得越快：

{{wikitable|center}}
| | {{MoonLink|新月}} | {{MoonLink|残月}}<br>{{MoonLink|蛾眉月}} | {{MoonLink|下弦月}}<br>{{MoonLink|上弦月}} | {{MoonLink|亏凸月}}<br>{{MoonLink|盈凸月}} | {{MoonLink|满月}} |
|---|---|---|---|---|---|
| **读数** | {{config:detector/signs/calm/hz/0}} | {{config:detector/signs/calm/hz/1}} | {{config:detector/signs/calm/hz/2}} | {{config:detector/signs/calm/hz/3}} | {{config:detector/signs/calm/hz/4}} |
| **周期** | 3.2秒 | 2.67秒 | 2.29秒 | 2秒 | 1.6秒 |

<!-- 周期 = 16 ÷ config detector/signs/*/speed ÷ 20 -->
快捷栏上方显示附加包的其他提示时，波形会暂停约2.5秒。将月相检测仪拿在副手时，只有表盘发生变化，不会显示波形。

### 预兆

在发生月亮活动的日子，表盘到正午才会变色，但波形从{{time|0}}起就会出现异常：波的某一格偶尔变为白色的杂波，同时发出一声咔嗒声。杂波的位置随机，出现的频率和强度从日出到正午逐渐增加，正午前平均每秒出现约2次。此时的波形和读数仍与平静时相同，因此只能得知当晚有月亮活动，不能得知种类。

### 指示遭遇
{{main|遭遇}}

{{thumb|stage:moon_detector_encounter|尸潮从玩家的左前方接近，月相检测仪的表盘布满杂波|width=360}}

遭遇的征兆出现后，读数开始在10.0至99.0之间不断变化，波形的{{config:detector/cells}}格中有一格变为杂波，其位置表示怪物相对于玩家视线的方向：

| 杂波的位置 | 怪物的方向 | 与视线的夹角 |
|---|---|---|
| 最左侧 | 左侧和左后方 | 67.5°以上 |
| 左侧第二格 | 左前方 | 22.5°至67.5° |
| 正中 | 正前方 | 22.5°以内 |
| 右侧第二格 | 右前方 | 22.5°至67.5° |
| 最右侧 | 右侧和右后方 | 67.5°以上 |

玩家转动视角时，杂波的位置随之移动。杂波的强度和咔嗒声的频率在{{config:encounters/warn_seconds}}秒内逐渐增加至最大，咔嗒声在玩家正对怪物的方向时最为密集，平均每秒约7次。其余四格仍显示当前的月亮活动或平静的波形。怪物约在征兆出现30秒后到达，再经过约15秒，杂波消失。

指示的方向在征兆出现时确定，此后不会改变。若怪物到达时该方向的落脚点不足，则怪物会从其他方向到达。

若玩家处于地下深处，则遭遇的[[蠹虫]]从四周的石头中钻出，此时杂波的位置与蠹虫的实际位置无关。

### 其他维度

在下界和末地，五格波形全部变为杂波，读数不断变化，平均每2秒发出一次咔嗒声。快捷栏上方的小表盘仍显示当天的月相和月亮活动。返回[[mcw:主世界|主世界]]后，月相检测仪在1秒内恢复正常。

## 音效

{{Sound table|玩家/平静的波形=note.hat 0.2 0.7|玩家/血月的波形和表盘变色=mob.warden.heartbeat 0.7 1.2|玩家/血月的波形的第一声敲击=note.hat 0.35 0.5|玩家/血月的波形的第二声敲击=note.hat 0.25 0.45|玩家/魂月的波形和表盘变色=note.chime 0.5 0.6|玩家/魂月的波形的回声=note.chime 0.15 0.6|玩家/金月的波形的重音和表盘变色=note.bell 0.3 1.5|玩家/金月的波形的轻音=note.bell 0.15 1.5|玩家/波形中出现杂波=note.hat 0.2至0.7 1.2至2.0|玩家/表盘变为杂波=power.on.sculk_sensor 0.6 1.3}}

## 数据值

### ID

{{ID table}}

表盘的每种样式都是一个单独的物品，共40个。它们的名称相同，其中只有平静的满月样式可以合成，并出现在[[mcw:创造模式物品栏|创造模式物品栏]]中，其余样式通过表盘的更新得到。其他样式的命名空间ID为`resurge:moon_detector`依次加上下表中的两个后缀：

| 信号 | 后缀 | 月相 | 后缀 |
|---|---|---|---|
| 平静 | 无 | 满月 | 无 |
| 血月 | `_blood` | 亏凸月 | `_1` |
| 魂月 | `_soul` | 下弦月 | `_2` |
| 金月 | `_gold` | 残月 | `_3` |
| 杂波 | `_noise` | 新月 | `_4` |
| | | 蛾眉月 | `_5` |
| | | 上弦月 | `_6` |
| | | 盈凸月 | `_7` |

例如，血月当天为新月时，月相检测仪的命名空间ID为`resurge:moon_detector_blood_4`。所有样式都带有[[mcw:物品标签|物品标签]]`resurge:moon_detector`。

## 历史

{{HistoryTable|0.4.0=加入了月相检测仪。}}

## 你知道吗

- 月相检测仪显示的月相属于当天的夜晚，因此白天也可以得知当晚的月相。
- 使用[[月之权杖]]使月相变化后，表盘会在1秒内变为新的月相。
- 使用命令[[命令/moon|/resurge:moon]]指定的月亮活动同样会显示在月相检测仪上。

## 画廊

{{gallery|mob:player:moon_detector_blood=血月|mob:player:moon_detector_soul=魂月|mob:player:moon_detector_gold=金月|mob:player:moon_detector_noise=杂波|height=170}}

## 参见

- {{ItemLink|月历}}
- {{ItemLink|月之权杖}}
- [[mcw:时钟|时钟]]

## 导航

{{Navbox|items}}

{{Navbox|features}}
