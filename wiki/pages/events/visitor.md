---
title: 现身
id: visitor
category: 世界事件, 游戏内容
alias: Visitor, 人影
brief: 没有怪物生成、一个人影出现在玩家周围的月亮活动
icon: moon:现身
also: figure
---
{{for|月亮活动的通用规则|月亮活动}}

{{thumb|stage:visitor_night|现身当晚，玩家远处的人影|width=350}}

**现身（Visitor）**是[[mcw:主世界|主世界]]随机发生的一种[[月亮活动]]。现身当晚不生成怪物，每组玩家附近会出现一个没有面孔的人影。

## 生成
{{main|月亮活动}}

任意[[月相]]的日子都可能发生现身。每4次月亮活动中有{{config:moon/events/visitor/share}}次为现身，平均约每32天发生一次。

具有[[mcw:权限等级|权限]]的玩家可以使用[[命令/moon|命令]]{{cmd|/resurge:moon 现身}}将当天指定为现身。

### 人影

入夜后，每组玩家周围{{config:moon/events/visitor/distance}}格处会出现1个人影，相距{{config:raid/party}}格以内的玩家视为一组。人影具有玩家的外形，但没有面孔。它的外观取自组内随机的一名玩家：

- 头顶显示该玩家的名称，隔着方块时不可见。
- 身穿与该玩家相同的[[mcw:盔甲|盔甲]]。
- 左手拿着与该玩家主手中相同的物品。

处于地表以下{{config:encounters/depth}}格及更深处的玩家不会遇到人影，直至其返回地表。

[[mcw:游戏规则|游戏规则]]{{gamerule|doMobSpawning}}为`false`时，人影不会出现。

## 行为

### 环境

{{thumb|moon:现身|现身当晚的月亮|width=180}}

现身期间，主世界不会自然生成怪物，入夜前已经存在的怪物会在没有被玩家看见时消失。具有名称的怪物、捡起过物品的怪物、[[mcw:灾厄村民|灾厄村民]]、[[劫掠兽]]、[[僵尸村民]]、[[远古守卫者]]、[[mcw:潜影贝|潜影贝]]、[[mcw:监守者|监守者]]和[[mcw:凋灵|凋灵]]不会消失。

[[mcw:雾|雾]]变得浓密，音乐停止，月亮变为灰白色。

### 移动

人影的头部始终朝向最近的玩家，身体只在没有被看着时转动。任意一名玩家看着人影时，人影不会移动。人影位于玩家64格以内、处于视野之中且没有被遮挡时，视为正在被看着。[[玻璃]]、树叶、栅栏和铁栏杆等方块不会遮挡视线。

人影在一段时间没有被看见后，会出现在距离玩家更近{{config:moon/events/visitor/step}}格的位置，新位置传来1声脚步声。人影与玩家相距{{config:moon/events/visitor/distance}}格时，这段时间为{{config:moon/events/visitor/pause/1}}秒；距离越近，时间越短，最短为{{config:moon/events/visitor/pause/0}}秒。人影首次出现后，总是停留{{config:moon/events/visitor/pause/1}}秒。新位置必须位于露天的地面上，并且不在任何玩家的视野中。

### 靠近

{{thumb|stage:visitor_tooth|人影消失后留下的一颗牙|width=300}}

玩家看着人影并走到{{config:moon/events/visitor/leave}}格以内时，人影消失，原地留下1颗[[一颗牙|牙]]。此后至天亮，该组玩家不会再遇到人影，怪物也仍然不会生成。

### 敲门

{{thumb|stage:visitor_door|玩家处于室内时，人影停在门外|width=350}}

玩家处于室内时，人影不会打开门，也不会进入建筑。它停在离玩家最近的门外{{config:moon/events/visitor/outside/0}}至{{config:moon/events/visitor/outside/1}}格处，数秒后敲门3下，此后每隔{{config:moon/events/visitor/knock_seconds/0}}至{{config:moon/events/visitor/knock_seconds/1}}秒再敲3下。附近没有门时，声音来自人影与玩家之间的墙壁。人影被看见，或者与玩家之间没有方块阻隔时，不会敲门。

### 带走

{{thumb|stage:visitor_ring|玩家醒来时，周围的怪物背对玩家|width=350}}

人影在没有被看见时会到达玩家身后{{config:moon/events/visitor/take}}格以内，并同样传来1声脚步声。玩家在此后的{{config:moon/events/visitor/beat_seconds}}秒内没有看向人影时，画面会变黑，随后在{{config:moon/events/visitor/away/0}}至{{config:moon/events/visitor/away/1}}格外的地面上醒来，骑乘的实体留在原地。玩家在这{{config:moon/events/visitor/beat_seconds}}秒内转身看向人影时，人影消失并留下牙。

人影只能站在露天的地面上。玩家与露天的地面相距超过{{config:moon/events/visitor/take}}格时，不会被带走。

玩家醒来时，周围{{config:moon/events/visitor/ring_radius/0}}至{{config:moon/events/visitor/ring_radius/1}}格处围着一圈背对玩家的[[僵尸]]，在沙漠和积雪的[[mcw:生物群系|生物群系]]中为[[尸壳]]或[[极寒之噬]]，数量取决于[[月亮等级]]：

{{Moon table|怪物的数量=config:moon/events/visitor/ring|blood=no}}

玩家能够看清周围后约{{config:moon/events/visitor/still_seconds}}秒，怪物开始依次转身并攻击玩家。在此之前，玩家不会受到伤害，被攻击的怪物会提前转身。天亮时，仍然存活的怪物倒下死亡。

此后至天亮，该组玩家不会再遇到人影。

### 攻击

人影不会受到伤害。玩家使用[[mcw:近战攻击|近战攻击]]或[[mcw:弹射物|弹射物]]命中人影时，人影会立即出现在该玩家身后约3.6格处，原来的位置留下灰尘。玩家在室内攻击人影时，人影会出现在室内，并可以带走该玩家。

### 月相检测仪
{{main|月相检测仪}}

现身当晚，[[月相检测仪]]的表盘变为灰白色，读数为人影与玩家之间的距离，并有一格杂波指向人影所在的方向。白天的读数没有变化。

### 睡眠

现身期间，玩家可以正常睡眠。

### 结束

天亮后，人影不再移动，也不再敲门，在没有被看见时消失。在此之前，玩家看着人影走到{{config:moon/events/visitor/leave}}格以内，人影同样会消失并留下牙。

## 音效

{{Sound table|环境/人影移动到新的位置，音效取决于脚下的方块=step.grass 0.8 0.8|环境/人影敲木门=dig.wood 1.2 0.85–0.91|环境/人影敲其他材质的门或墙壁=dig.stone 1.2 0.85–0.91}}

## 数据值

### ID

{{ID table|figure|mobs=1}}

## 历史

{{HistoryTable|0.4.0=加入了现身。}}

## 你知道吗

- 附加包没有说明人影的来历。
- 人影拿着物品的手与玩家的主手相反，如同玩家在镜子中的样子。

## 画廊

{{gallery|mob:figure=人影|stage:visitor_night=现身当晚的人影|stage:visitor_door=门外的人影|stage:visitor_ring=背对玩家的怪物}}

## 参见

- {{MoonLink|血月}}
- {{MoonLink|日蚀}}
- {{ItemLink|一颗牙}}
- {{ItemLink|月相检测仪}}

## 导航

{{Navbox|features}}
