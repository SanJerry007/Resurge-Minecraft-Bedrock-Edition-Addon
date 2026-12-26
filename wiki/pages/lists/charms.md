---
title: 护符
category: 物品
alias: Charm
brief: 放在副手时能抵挡一次致命伤害的物品
icon: item:resurge:spider_charm
---
{{for|怪物受到致命伤害时的类似机制|死而复生}}

**护符（Charm）**是一类放在[[mcw:副手|副手]]时能够抵挡一次[[mcw:伤害|致命伤害]]的[[物品]]。护符共有五种，生效后各产生一种不同的效果，随后消失。

## 物品列表

附加包中共有以下五种护符：

| 护符 | 效果 | 对应的怪物 |
|---|---|---|
| {{ItemLink|爆破护符}} | 对半径{{config:charms/creeper/radius}}格内的怪物造成{{hp|config:charms/creeper/damage}}爆炸伤害，并将其击退 | {{EntityLink|苦力怕}} |
| {{ItemLink|残影护符}} | 将玩家传送至约{{config:charms/enderman/distance}}格外，并给予隐身（{{config:charms/enderman/hidden_seconds}}秒） | {{EntityLink|末影人}} |
| {{ItemLink|蛛网护符}} | 使半径{{config:charms/spider/radius}}格内的怪物无法移动{{config:charms/spider/seconds}}秒，并给予玩家速度II（{{config:charms/spider/seconds}}秒） | {{EntityLink|蜘蛛}} |
| {{ItemLink|死门护符}} | 使玩家在{{config:charms/skeleton/seconds}}秒内不会死亡，在此期间杀死一只怪物即可存活 | {{EntityLink|骷髅}} |
| {{ItemLink|腾空护符}} | 将玩家抛向空中，并给予缓降（{{config:charms/phantom/seconds}}秒）和速度II（{{config:charms/phantom/seconds}}秒） | {{EntityLink|幻翼}} |

## 获取

### 合成

每种护符由3个[[残魂]]、1个[[月之石]]和1个原版材料合成：

{{Crafting|creeper_charm}}
{{Crafting|enderman_charm}}
{{Crafting|spider_charm}}
{{Crafting|skeleton_charm}}
{{Crafting|phantom_charm}}

获得残魂后，所有护符的配方会在[[mcw:配方书|配方书]]中解锁。

### 战利品箱

五种护符都可以在[[墓地]]的[[箱子]]中找到，每种护符的概率相同：

{{LootChestItem|creeper_charm}}

## 用途

### 生效条件

{{thumb|stage:spider_charm_use|蛛网护符生效后，被困住的怪物}}

护符只有放在副手时才会生效，放在主手、[[mcw:快捷栏|快捷栏]]或[[mcw:物品栏|物品栏]]中时没有效果。副手持有护符的玩家受到致命伤害时，会依次发生以下事件：

1. 该次伤害被抵消，护符从副手消失。
2. 玩家的[[mcw:生命值|生命值]]变为{{hp|config:charms/health}}。若玩家的最大生命值低于该数值，则变为最大生命值。
3. 玩家周围出现与[[不死图腾]]相同的[[mcw:粒子|粒子]]并响起音效。
4. 产生该种护符的效果。

护符生效时，玩家原有的[[mcw:状态效果|状态效果]]不会被清除。每个护符只能使用一次。

掉入[[mcw:虚空|虚空]]或被[[mcw:命令|命令]]{{cmd|/kill}}杀死时，护符不会生效。

### 护符的比较

{{wikitable|center}}
| | 爆破护符 | 残影护符 | 蛛网护符 | 死门护符 | 腾空护符 |
|---|---|---|---|---|---|
| 生效后的生命值 | {{config:charms/health}} | {{config:charms/health}} | {{config:charms/health}} | 1 | {{config:charms/health}} |
| 对怪物造成伤害 | {{tc|yes}} | {{tc|no}} | {{tc|no}} | {{tc|no}} | {{tc|no}} |
| 使玩家离开原处 | {{tc|no}} | {{tc|yes}} | {{tc|no}} | {{tc|no}} | {{tc|yes}} |
| 给予玩家的状态效果 | {{tc|none}} | [[隐身]] | [[速度]]II | [[力量]]II | [[缓降]]、[[速度]]II |
| 效果的持续时间 | 立即生效 | {{config:charms/enderman/hidden_seconds}}秒 | {{config:charms/spider/seconds}}秒 | {{config:charms/skeleton/seconds}}秒 | {{config:charms/phantom/seconds}}秒 |

死门护符生效后，玩家在{{config:charms/skeleton/seconds}}秒内不会受到伤害，但必须在此期间杀死一只怪物，否则会在时间结束时死亡。

### 限制

护符的最大堆叠数量为1，没有[[mcw:耐久度|耐久度]]。由于副手只能放置一个物品，玩家每次只能使用一种护符，生效后需要重新在副手中放入护符。

[[mcw:难度|游戏难度]]和[[月亮等级]]不影响护符的效果。

## 音效

{{Sound table|玩家/护符生效=random.totem 1.0 1.0|玩家/爆破护符的效果=random.explode 1.0 1.0|玩家/残影护符的效果=mob.endermen.portal 1.0 1.0|玩家/蛛网护符的效果=mob.spider.death 1.0 0.6|玩家/死门护符的效果=mob.wither.ambient 1.0 1.4|玩家/腾空护符的效果=mob.phantom.swoop 2.0 1.0}}

## 数据值

### ID

{{ID table|creeper_charm|enderman_charm|spider_charm|skeleton_charm|phantom_charm}}

## 历史

{{HistoryTable|0.4.0=加入了爆破护符、残影护符、蛛网护符、死门护符和腾空护符。}}

## 画廊

{{gallery|stage:creeper_charm_use=爆破护符击退附近的怪物|stage:enderman_charm_use=残影护符将玩家传送至远处|height=160}}

## 参见

- {{ItemLink|残魂}}
- {{ItemLink|断生之刃}}
- [[死而复生]]

## 导航

{{Navbox|items}}
