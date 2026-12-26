---
title: 怪事
id: oddity
category: 世界事件, 游戏内容
alias: Oddity, 小怪事
brief: 只被一名玩家察觉、不造成伤害的偶发现象
icon: item:minecraft:spyglass
---
{{distinguish|遭遇}}

**怪事（Oddity）**是偶尔发生在单独一名玩家周围的现象，只有该玩家能够看到或听到，不造成任何伤害。

## 发生

每名玩家平均每游玩{{config:odd/hours}}小时遇到一件怪事。只有在以下条件全部满足时才会发生：

- 玩家位于[[mcw:主世界|主世界]]，并且进入世界已满{{config:odd/settle_minutes}}分钟。
- 当天没有[[月亮活动]]，玩家附近也没有[[遭遇]]。
- 玩家在{{config:odd/calm_seconds}}秒内没有攻击过生物，也没有受到伤害。
- 玩家{{config:odd/alone}}格内没有其他玩家，{{config:odd/monsters}}格内没有怪物。

游戏先随机选出一种怪事，再等待该种怪事所需的情形出现。经过{{config:odd/patience_minutes}}分钟仍未出现时，游戏会改选另一种。同一种怪事至少间隔{{config:odd/again_hours}}小时的游玩时间，每名玩家最多遇到{{config:odd/max}}次，其中远处的人影最多{{config:odd/kinds/figure/max}}次。

## 种类

| 名称 | 情形 | 现象 |
|---|---|---|
| 脚步声 | 夜晚或位于地表以下{{config:odd/kinds/steps/depth}}格以下时，连续行走{{config:odd/kinds/steps/walk_seconds}}秒以上后停下 | 身后约{{config:odd/kinds/steps/behind}}格处再传来{{config:odd/kinds/steps/count}}声脚步声 |
| 挖掘声 | 在地表以下{{config:odd/kinds/dig/depth}}格以下连续挖掉{{config:odd/kinds/dig/blocks}}个方块 | 旁边{{config:odd/kinds/dig/beside/0}}至{{config:odd/kinds/dig/beside/1}}格处的石头中传来挖掘声，在玩家停手约{{config:odd/kinds/dig/after_seconds}}秒后停止 |
| 敲门声 | 夜晚位于室内，{{config:odd/kinds/knock/within}}格内有关闭的木门 | 门外传来{{config:odd/kinds/knock/count}}声敲门声，{{config:odd/kinds/knock/again_seconds}}秒后重复一次 |
| 停下的村民 | 白天看到{{config:odd/kinds/stare/within}}格内的至少{{config:odd/kinds/stare/villagers}}名[[村民]] | 这些村民同时停下，朝西方看{{config:odd/kinds/stare/seconds}}秒 |
| 床 | 在[[床]]上睡到即将天亮 | 视角移到床的上方，玩家看见自己躺在床上，约2秒后恢复 |
| 远处的人影 | 夜晚位于露天处 | {{config:odd/kinds/figure/distance/0}}至{{config:odd/kinds/figure/distance/1}}格外的高处站着一个人影，被注视{{config:odd/kinds/figure/seen_seconds}}秒或玩家走到{{config:odd/kinds/figure/near}}格以内后消失 |
| 检测仪 | 手持[[月相检测仪]]{{config:odd/kinds/detector/held_seconds}}秒以上 | 波形全部变为杂波，持续{{config:odd/kinds/detector/fit_seconds}}秒，或有一格杂波指向附近的墙，持续{{config:odd/kinds/detector/point_seconds}}秒 |

附加包没有说明这些现象的原因。

## 历史

{{HistoryTable|0.4.0=加入了怪事。}}

## 参见

- [[遭遇]]
- {{MoonLink|现身}}
- {{ItemLink|月相检测仪}}

## 导航

{{Navbox|features}}
