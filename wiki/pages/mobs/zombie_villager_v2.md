---
title: 僵尸村民
category: 实体, 敌对生物, 亡灵生物
alias: Zombie Villager, 怪人村民, 幼年僵尸村民
brief: 攻击伤害随机变化的亡灵敌对生物
almanac: 它头顶有一点忽明忽暗的光，光越亮，下一拳越重。等光暗下去再靠近。它还治得好，用虚弱药水和金苹果。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=空闲:mob:zombie_villager_v2=成年+mob:zombie_villager_v2:baby=幼年;武装:mob:zombie_villager_v2:iron_armor+iron_sword
|damage=<b>近战攻击：</b><br>{{@:components/minecraft:attack/damage/min}}–{{@:components/minecraft:attack/damage/max}}（普通难度）<br>附加虚弱（{{@:components/minecraft:attack/effect_duration}}秒）
|speed=成年：{{@:component_groups/adult/minecraft:movement/value}}<br>幼年：{{@:component_groups/baby/minecraft:movement/value}}
|equipment={{slink||武装僵尸村民}}}}

**僵尸村民（Zombie Villager）**是[[僵尸]]的变种，是一种外观与[[村民]]相似的亡灵[[敌对生物]]。僵尸村民移动缓慢，每次攻击的伤害随机决定，头顶的光会显示下一次攻击的强弱。

## 生成

### 自然生成

僵尸村民与僵尸使用相同的生成条件。自然生成的僵尸有概率由僵尸村民代替：

| 生物群系 | 代替僵尸的概率 |
|---|---|
| [[冰封洞穴]]和硫黄洞穴 | 9% |
| 其他可以生成僵尸的生物群系 | 5% |

[[mcw:难度#和平|和平难度]]下不会生成僵尸村民。自然生成的僵尸村民中，{{weight @:events/minecraft:entity_spawned/sequence/0/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/sequence/0/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/sequence/0/randomize 2}}为会寻找坐骑的幼年。

### 村民转化

[[村民]]被僵尸类生物杀死时，可能转化为僵尸村民，概率由[[mcw:难度|难度]]决定：

| 难度 | 转化概率 |
|---|---|
| 简单 | 0% |
| 普通 | 50% |
| 困难 | 100% |

转化后的僵尸村民保留村民的职业、生物群系服装和交易内容。

## 变种

### 幼年僵尸村民

幼年僵尸村民的行为与成年僵尸村民相同，但移动速度更快，高0.98格，宽0.49格，且不会长大。会寻找坐骑的幼年僵尸村民可以骑乘半径{{@:component_groups/jockey/minecraft:behavior.find_mount/within_radius}}格内的多种生物。

### 武装僵尸村民

僵尸村民生成时可能持有[[mcw:武器|武器]]或穿着[[mcw:盔甲|盔甲]]，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

## 掉落物

{{DropTable|loot_tables/entities/zombie.json}}

僵尸村民被玩家或已驯服的[[狼]]杀死时，有25%的概率掉落自然生成的装备。僵尸村民拾取的装备必定掉落。

夜晚被玩家杀死的僵尸村民有概率额外掉落1个[[月亮碎片]]：

{{Moon table|掉落概率=pct config:debris_chance}}

### 经验值

成年僵尸村民被玩家杀死时掉落{{xp|8}}经验，每件装备额外提供{{xp|1|4}}经验；幼年僵尸村民掉落{{xp|16}}经验，每件装备额外提供{{xp|1|8}}经验。僵尸村民因其他原因死亡时掉落{{xp|0|1}}经验。

## 行为

### 攻击目标

僵尸村民会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]和[[守夜人]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的村民、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]和[[海龟]]，僵尸村民只有在看见时才会攻击。

处于[[尸臭]]状态的玩家和穿着全套[[尸皮套装]]的玩家不会被僵尸村民视为目标。

### 攻击的强弱

{{thumb|stage:zombie_villager_v2_dice|头顶显示三种光的僵尸村民|width=300}}

僵尸村民的下一次[[mcw:近战攻击|近战攻击]]分为三档，提前随机决定。玩家在{{config:dice/range}}格内时，僵尸村民头顶会出现对应颜色的光：

| 光 | 概率 | 伤害 |
|---|---|---|
| 青绿色 | {{pct config:dice/faces/0/share}} | {{@:component_groups/resurge:dice_low/minecraft:attack/damage/min}}–{{@:component_groups/resurge:dice_low/minecraft:attack/damage/max}} |
| 黄绿色 | {{pct config:dice/faces/1/share}} | {{@:component_groups/resurge:dice_mid/minecraft:attack/damage/min}}–{{@:component_groups/resurge:dice_mid/minecraft:attack/damage/max}} |
| 红色 | {{pct config:dice/faces/2/share}} | {{@:component_groups/resurge:dice_high/minecraft:attack/damage/min}}–{{@:component_groups/resurge:dice_high/minecraft:attack/damage/max}} |

表中为普通难度下的伤害。以下情况会重新决定强弱：

- 僵尸村民的近战攻击造成伤害。
- 僵尸村民受到任意来源的伤害。此时会播放一声提示音，音高越高，下一次攻击越强。

每次近战攻击还会施加{{@:components/minecraft:attack/effect_duration}}秒的[[虚弱]]效果。

### 减速光环

僵尸村民每{{@:components/minecraft:mob_effect/cooldown_time}}秒会对{{@:components/minecraft:mob_effect/effect_range}}格内的攻击目标施加{{@:components/minecraft:mob_effect/effect_time}}秒的[[缓慢]]效果，不需要击中目标。

### 移动与抗性

僵尸村民的移动速度约为僵尸的一半，但跳跃能力更强，并可以攀爬墙壁。

| 属性 | 数值 |
|---|---|
| 跳跃强度 | {{@:components/minecraft:jump.static/jump_power}}（僵尸为0.42） |
| [[mcw:击退抗性|击退抗性]] | {{@:components/minecraft:knockback_resistance/value}} |
| 受到的伤害 | 减少{{pct_rest @:components/minecraft:damage_sensor/triggers/1/damage_multiplier}} |
| 受到的[[mcw:伤害#摔落伤害|摔落伤害]] | 先减少4点，再减少{{pct_rest @:components/minecraft:damage_sensor/triggers/0/damage_multiplier}} |

僵尸村民不会在阳光下[[mcw:着火|着火]]，不会[[mcw:溺水|溺水]]，且免疫[[mcw:冰冻|冰冻]]。

僵尸村民不会[[狂暴]]，不会触发[[死而复生]]，也不会[[挖掘]]或[[搭建]]。

### 治愈

{{thumb|stage:zombie_villager_v2_cure|玩家手持金苹果，准备治愈穿戴铁质盔甲的僵尸村民|width=300}}

玩家对处于虚弱效果下的僵尸村民使用[[金苹果]]后，僵尸村民开始颤抖，虚弱效果消失，并在数分钟后转化为[[村民]]。附近的[[铁栏杆]]和[[床]]可以略微缩短所需的时间。

治愈完成后，僵尸村民携带的全部装备都会掉落，包括生成时自带的装备。幼年僵尸村民会转化为幼年村民。

### 拾取物品和破坏方块

僵尸村民有概率拾取半径{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。僵尸村民不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]和[[滴水石锥]]。

在困难难度下，僵尸村民可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]，僵尸则需要{{zombie:components/minecraft:annotation.break_door/break_time}}秒。僵尸村民会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和[[细雪]]，并会主动寻找并踩碎[[海龟蛋]]。

## 音效

{{Sound table|空闲时随机播放=mob.zombie_villager.say|受伤=mob.zombie_villager.hurt|死亡=mob.zombie_villager.death|开始治愈=mob.zombie.remedy|治愈完成=mob.zombie.unfect|受伤后重新决定攻击的强弱=note.pling 1 0.6–1.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.2.3=修改了僵尸村民的属性，将其近战攻击伤害由3改为1至50。;;僵尸村民现在可以携带装备，被治愈后装备全部掉落。
|0.2.6=僵尸村民现在可以攀爬墙壁。
|0.3.0=将近战攻击伤害由1至50改为1至100。;;近战攻击现在施加虚弱效果，不再施加缓慢效果。;;僵尸村民现在会使6格内的攻击目标获得缓慢效果。;;将生命值由44提高至48，并使受到的伤害减少8%。;;将击退抗性由50%提高至64%。;;降低了移动速度和攻击距离。
|0.3.2=将缓慢效果的时长由30秒缩短至8秒。
|0.4.0=僵尸村民头顶现在会显示下一次攻击的强弱。;;僵尸村民现在会在受到伤害后重新决定下一次攻击的强弱。;;僵尸村民现在可以持有矛和穿着铜质盔甲。;;治愈僵尸村民后获得的交易折扣降低。}}

## 你知道吗

- 僵尸村民的单次近战攻击伤害最高为100，是玩家初始[[mcw:生命值|生命值]]的5倍。
- 僵尸村民的[[mcw:掉落物|掉落物]]与僵尸相同，因此可能掉落[[僵尸的头]]和僵尸刷怪蛋。

## 画廊

{{gallery|mob:zombie_villager_v2=成年僵尸村民|mob:zombie_villager_v2:baby=幼年僵尸村民|mob:zombie_villager_v2:iron_spear=持有铁矛的僵尸村民|mob:zombie_villager_v2:golden_armor=穿着金质盔甲的僵尸村民|mob:villager_v2=僵尸村民治愈后转化成的村民}}

## 参见

- {{EntityLink|僵尸}}
- [[mcw:教程:治愈僵尸村民|教程:治愈僵尸村民]]

## 导航

{{Navbox|mobs}}
