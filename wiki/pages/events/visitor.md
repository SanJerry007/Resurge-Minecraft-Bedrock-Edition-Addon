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

{{thumb|moon:现身|现身当晚的月亮|width=275}}

**现身（Visitor）**是[[mcw:主世界|主世界]]随机发生的一种[[月亮活动]]。现身当晚不生成怪物，每组玩家附近会出现一个没有面孔的人影。

## 生成
{{main|月亮活动}}

任意[[月相]]的日子都可能发生现身。每4次月亮活动中有{{config:moon/events/visitor/share}}次为现身，平均约每32天发生一次。

具有[[mcw:权限等级|权限]]的玩家可以使用[[命令/moon|命令]]{{cmd|/resurge:moon 现身}}将当天指定为现身。

### 人影

入夜后，每组玩家周围约{{config:moon/events/visitor/distance}}格处会出现1个人影，相距{{config:raid/party}}格以内的玩家视为一组。人影具有玩家的外形，但没有面孔。它的外观取自组内的一名玩家：

- 头顶显示该玩家的名称。
- 身穿该玩家身上的[[mcw:盔甲|盔甲]]。
- 左手拿着该玩家主手中的物品。

处于地下深处的玩家不会遇到人影，直至其返回地表。

## 行为

### 环境

现身期间，主世界不会自然生成怪物，[[mcw:雾|雾]]变得浓密，昆虫的声音和音乐也会停止。月亮变为灰白色。

### 移动

人影始终面朝玩家。只要组内有任意一名玩家看着人影，人影就不会移动。

当人影连续{{config:moon/events/visitor/unseen_seconds}}秒没有被看见时，它会出现在距离玩家更近约{{config:moon/events/visitor/step}}格的位置。该位置必须露天、可以站立，并且当时不在任何玩家的视野中。

人影不会打开门，也不会进入建筑。玩家处于室内时，人影停在建筑外{{config:moon/events/visitor/outside/0}}至{{config:moon/events/visitor/outside/1}}格处，每隔约{{config:moon/events/visitor/knock_seconds}}秒发出三声敲门声。

### 靠近

玩家看着人影并走到{{config:moon/events/visitor/leave}}格以内时，人影消失，原地留下1颗[[一颗牙|牙]]。此后至天亮，该组玩家不会再遇到人影，怪物也仍然不会生成。

### 带走

人影在没有被看见时到达距离玩家{{config:moon/events/visitor/take}}格以内的位置后，该玩家的画面变黑，随后在{{config:moon/events/visitor/away/0}}至{{config:moon/events/visitor/away/1}}格外的地面上醒来，周围是一圈背对玩家的怪物。怪物的种类取决于当地的生物群系，数量取决于[[月亮等级]]：

{{Moon table|怪物的数量=config:moon/events/visitor/ring}}

怪物在{{config:moon/events/visitor/still_seconds}}秒后开始行动。玩家醒来后的最初几秒不会受到伤害。

### 攻击

玩家攻击人影时，人影会消失，并立即出现在该玩家身后3格处。

### 月相检测仪
{{main|月相检测仪}}

现身当晚，[[月相检测仪]]的读数为人影与玩家之间的距离，并有一格杂波指向人影所在的方向。

### 睡眠

现身期间，玩家可以正常睡眠。

### 结束

天亮时，人影消失。附加包没有说明人影的来历。

## 历史

{{HistoryTable|0.4.0=加入了现身。}}

## 参见

- {{MoonLink|血月}}
- {{MoonLink|日蚀}}
- {{ItemLink|一颗牙}}
- {{ItemLink|月相检测仪}}

## 导航

{{Navbox|features}}
