---
title: 玩家
category: 玩家机制, 游戏内容
alias: Player, 重生保护
brief: 附加包对玩家属性和规则的改动
icon: item:minecraft:golden_apple
---
{{vanilla page}}

**玩家（Player）**是由操作者控制的[[mcw:人类|人类]]实体。附加包修改了玩家[[mcw:重生|重生]]后的状态、[[mcw:饥饿|饥饿]]的消耗速度和[[mcw:生命值|生命值]]上限，并使玩家可以通过物品抵挡致命伤害或避开[[僵尸]]。

## 重生保护

{{thumb|stage:player_respawn|处于重生保护状态的玩家}}

玩家[[mcw:死亡|死亡]]后重生时，会获得以下[[mcw:状态效果|状态效果]]。玩家加入世界时也会获得相同的效果：

{{wikitable|center}}
| 效果 | 等级 | 持续时间 |
|---|---|---|
| {{EffectLink|抗性提升}} | V | {{config:respawn/0/1}}秒 |
| {{EffectLink|力量}} | I | {{config:respawn/1/1}}秒 |
| {{EffectLink|伤害吸收}} | II | {{config:respawn/2/1}}秒 |
| {{EffectLink|夜视}} | II | {{config:respawn/3/1}}秒 |

抗性提升V可以抵消除[[mcw:虚空|虚空]]和[[mcw:命令|命令]]以外的所有伤害，因此玩家在重生后的{{config:respawn/0/1}}秒内几乎不会受到伤害。伤害吸收II提供{{hp|8}}额外生命值。

## 生命值

### 饥饿与生命恢复

玩家通过饥饿值恢复生命时，每恢复{{hp|1}}生命值消耗{{@:components/minecraft:exhaustion_values/heal}}点[[mcw:饥饿#饥饿机制|饥饿消耗度]]，原版为{{vanilla player:components/minecraft:exhaustion_values/heal}}点。因此，玩家以同样的食物可以恢复更多生命值。其他行为的消耗与原版相同。

### 生命值上限
{{main|祭石}}

玩家的初始生命值上限为{{hp|20}}，与原版相同。每使用1个祭石，生命值上限永久提高{{hp|config:items/ritual_stone/health}}，最多可以使用{{config:items/ritual_stone/max_uses}}次：

{{wikitable|center}}
| 使用次数 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 生命值上限 | 20 | 22 | 24 | 26 | 28 | 30 | 32 | 34 | 36 | 38 | 40 |

提高的生命值上限在死亡后保留。玩家使用祭石后的{{config:items/ritual_stone/hunted_minutes}}分钟内，追赶该玩家的僵尸会按[[满月]]的水平行动。

## 抵挡致命伤害
{{main|护符}}

{{thumb|stage:skeleton_charm_door|处于死门状态的玩家}}

玩家[[mcw:副手|副手]]持有护符时，受到的一次[[mcw:伤害|致命伤害]]会被抵消，护符随后消失。五种护符生效后的效果各不相同，其中[[死门护符]]会使玩家进入死门状态。

护符与怪物的[[死而复生]]是不同的机制，生效与否不受[[月亮等级]]影响。

## 隐藏身份
{{main|尸皮|尸皮套装}}

使用尸皮的玩家处于尸臭状态，在{{config:items/zombie_leather/seconds}}秒内不会被僵尸类生物视为目标。穿着全套尸皮套装的玩家不会被未狂暴的僵尸类生物视为目标，且没有时间限制。

攻击僵尸类生物会使两者失效。尸臭状态会立即解除；尸皮套装在{{config:items/zombie_suit/exposed_seconds}}秒内没有再次攻击后重新生效。

## 睡眠

在有[[血月]]或[[魂月]]的日子，玩家在{{time|config:moon/dusk}}之后无法通过[[床]]跳过夜晚。躺下的玩家会立即起身，并看到“周围有怪物在游荡”的提示，但重生点仍会设置在该床处。[[金月]]不影响睡眠。

## 死亡次数

附加包使用[[mcw:记分板|记分板]]记录每名玩家的死亡次数。该记分项的名称为{{cmd|death_count}}，显示名称为“死亡次数榜”，默认不显示。命令{{cmd|/scoreboard objectives setdisplay sidebar death_count}}可以将其显示在屏幕右侧。

## 其他改动

- 玩家首次加入世界时会获得一本[[月历]]。
- 攻击处于[[死门]]状态的骷髅时，玩家会受到{{hp|config:death_door_reflect}}伤害。
- 玩家攻击[[亡灵生物]]后，附近的同类会将该玩家视为目标。

## 历史

{{HistoryTable|0.2.3=玩家重生后现在会获得15秒的抗性提升V和力量I，以及30秒的伤害吸收II。
|0.3.0=调整了玩家重生后获得的效果。
|0.3.2=将玩家恢复生命时的饥饿消耗度由6降低至4。
|0.4.0=现在可以使用祭石提高生命值上限。;;加入了护符。;;玩家在血月和魂月的夜晚无法睡眠。}}

## 参见

- [[护符]]
- {{ItemLink|祭石}}
- {{ItemLink|尸皮}}
- {{BlockLink|墓碑}}

## 导航

{{Navbox|features}}
