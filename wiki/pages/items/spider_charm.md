---
title: 蛛网护符
category: 物品, 护符
alias: Spider Charm
brief: 抵挡致命伤害并困住附近怪物的护符
---
{{Infobox item}}

**蛛网护符（Spider Charm）**是一种[[护符]]，能够抵挡一次[[mcw:伤害|致命伤害]]，并困住玩家周围的怪物。

## 获取

### 合成

{{Crafting}}

获得[[残魂]]后，配方会在[[mcw:配方书|配方书]]中解锁。

### 战利品箱

{{LootChestItem}}

## 用途
{{main|护符}}

放在[[mcw:副手|副手]]的蛛网护符会在玩家受到致命伤害时抵消该次伤害，将玩家的[[mcw:生命值|生命值]]变为{{hp|config:charms/health}}，随后消失。掉入[[mcw:虚空|虚空]]或被[[mcw:命令|命令]]杀死时，蛛网护符不会生效。

### 困住怪物

{{thumb|stage:spider_charm_use|被蛛网护符困住的怪物}}

蛛网护符生效时，会产生以下效果：

- 半径{{config:charms/spider/radius}}格内的所有怪物获得[[缓慢]]X，持续{{config:charms/spider/seconds}}秒。
- 上述怪物所在的位置各出现一个[[蜘蛛网]]，{{config:charms/spider/seconds}}秒后消失。
- 玩家获得[[速度]]II，持续{{config:charms/spider/seconds}}秒。

蜘蛛网只能出现在没有被其他方块占据的位置，一次最多产生{{config:limits/places_per_second}}个。没有被蜘蛛网覆盖的怪物仍会受到缓慢效果影响。

部分[[亡灵生物]]会破坏接触到的蜘蛛网，但仍会因缓慢效果而无法移动。被困住的怪物仍然可以攻击相邻的玩家，持有[[弓]]的怪物仍然可以射击。

与[[蜘蛛]]吐出的蛛网不同，蛛网护符产生的蜘蛛网不受游戏规则{{gamerule|mobGriefing}}影响。

## 音效

{{Sound table|玩家/护符生效=random.totem 1.0 1.0|玩家/困住怪物=mob.spider.death 1.0 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=加入了蛛网护符。}}

## 你知道吗

- 蛛网护符的合成材料[[线]]是蜘蛛的掉落物。

## 参见

- {{EntityLink|蜘蛛}}
- {{ItemLink|残魂}}

## 导航

{{Navbox|items}}
