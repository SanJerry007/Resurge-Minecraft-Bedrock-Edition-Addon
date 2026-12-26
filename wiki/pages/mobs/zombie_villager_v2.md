---
title: 僵尸村民
category: 实体, 敌对生物, 亡灵生物
alias: Zombie Villager, 怪人村民, 幼年僵尸村民
brief: 攻击伤害随机变化、可被治愈的亡灵敌对生物
almanac: 它头顶飘着几点白光，光点越多越亮，下一拳越重。它每挨一下，光点就会重新变一次。它还治得好，用虚弱药水和金苹果。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=空闲:mob:zombie_villager_v2=成年+mob:zombie_villager_v2:baby=幼年;武装:mob:zombie_villager_v2:iron_armor+iron_sword
|damage=**近战攻击：**<br>{{@:component_groups/resurge:dice_low/minecraft:attack/damage/min}}–{{@:component_groups/resurge:dice_high/minecraft:attack/damage/max}}（普通难度）<br>{{slink||攻击的强弱}}<br>附加虚弱（{{@:component_groups/resurge:dice_low/minecraft:attack/effect_duration}}秒）
|speed=成年：{{@:component_groups/adult/minecraft:movement/value}}<br>幼年：{{@:component_groups/baby/minecraft:movement/value}}
|equipment=武器、工具或盔甲，{{slink||武装僵尸村民}}
|second=无}}

**僵尸村民（Zombie Villager）**是外观与[[村民]]相似的[[僵尸]]变种，可以被治愈为村民。它每次攻击的伤害随机决定，头顶的光点表示下一次攻击的强弱。

## 生成

### 自然生成

僵尸村民会代替部分自然生成的僵尸出现，因此生成条件与僵尸相同，参见[[僵尸#自然生成]]。每只僵尸由僵尸村民代替的概率取决于[[mcw:生物群系|生物群系]]：

{{wikitable|center}}
| 生物群系 | 概率 |
|---|---|
| [[冰封洞穴]]、[[mcw:硫黄洞穴|硫黄洞穴]] | 9% |
| 其他生成僵尸的生物群系 | 5% |

[[mcw:难度#和平|和平难度]]下不会生成僵尸村民。自然生成的僵尸村民中，{{weight @:events/minecraft:entity_spawned/sequence/0/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/sequence/0/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/sequence/0/randomize 2}}为会寻找坐骑的幼年。成年僵尸村民的职业随机决定，服装样式取决于所在的生物群系。

僵尸村民也会生成在[[mcw:村庄#僵尸村庄|僵尸村庄]]和[[mcw:雪屋|雪屋]]的地下室中。

### 村民转化

村民被僵尸类生物杀死时，可能转化为僵尸村民，概率由[[mcw:难度|难度]]决定：

{{wikitable|center}}
| 难度 | 转化概率 |
|---|---|
| 简单 | 0% |
| 普通 | {{weight villager_v2:events/become_zombie/sequence/0/randomize 0}} |
| 困难 | 100% |

转化后的僵尸村民保留村民的职业、服装和交易内容。幼年村民会转化为幼年僵尸村民。

## 变种

### 幼年僵尸村民

幼年僵尸村民的行为与成年僵尸村民相同，但有以下差别：

- 移动速度为{{@:component_groups/baby/minecraft:movement/value}}，成年僵尸村民为{{@:component_groups/adult/minecraft:movement/value}}。
- 高0.98格，宽0.49格，可以穿过一格高的空间。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大，被治愈后成为幼年村民。

会寻找坐骑的幼年僵尸村民可以骑乘半径{{@:component_groups/jockey/minecraft:behavior.find_mount/within_radius}}格内的多种生物，例如[[鸡]]和成年僵尸村民。

### 武装僵尸村民

僵尸村民生成时可能持有[[mcw:武器|武器]]或工具，并可能穿着[[mcw:盔甲|盔甲]]，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

## 掉落物

{{DropTable|loot_tables/entities/zombie.json}}

僵尸村民被玩家或已驯服的[[狼]]杀死时，有25%的概率掉落自然生成的装备，每级[[mcw:抢夺|抢夺]]使该概率提高1%。僵尸村民拾取的装备必定掉落。

僵尸村民在夜间被玩家杀死时还可能掉落1个[[月亮碎片]]，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

### 经验值

成年僵尸村民被玩家杀死时掉落{{xp|8}}经验，每件装备额外提供{{xp|1|4}}经验；幼年僵尸村民掉落{{xp|16}}经验，每件装备额外提供{{xp|1|8}}经验。以其他方式死亡的僵尸村民掉落{{xp|0|1}}经验。

## 行为

### 攻击的强弱

{{thumb|stage:zombie_villager_v2_dice|头顶分别有1个、3个和9个光点的僵尸村民|width=300}}

僵尸村民下一次[[mcw:近战攻击|近战攻击]]的强弱分为三档，提前随机决定。玩家在{{config:dice/range}}格内时，僵尸村民的头顶出现微弱的白色光点，跟随其移动。光点的数量和亮度表示下一次近战攻击的伤害：

{{wikitable|center}}
| 光点的数量 | 光点的亮度 | 概率 | 近战攻击伤害（普通难度） | 提示音的音高 |
|---|---|---|---|---|
| {{config:dice/faces/0/lights}} | {{pct config:dice/faces/0/glow}} | {{pct config:dice/faces/0/share}} | {{@:component_groups/resurge:dice_low/minecraft:attack/damage/min}}–{{@:component_groups/resurge:dice_low/minecraft:attack/damage/max}} | 0.5 |
| {{config:dice/faces/1/lights}} | {{pct config:dice/faces/1/glow}} | {{pct config:dice/faces/1/share}} | {{@:component_groups/resurge:dice_mid/minecraft:attack/damage/min}}–{{@:component_groups/resurge:dice_mid/minecraft:attack/damage/max}} | 0.7 |
| {{config:dice/faces/2/lights}} | {{pct config:dice/faces/2/glow}} | {{pct config:dice/faces/2/share}} | {{@:component_groups/resurge:dice_high/minecraft:attack/damage/min}}–{{@:component_groups/resurge:dice_high/minecraft:attack/damage/max}} | 0.9 |

以下任一情况会重新决定强弱，光点随之改变：

- 僵尸村民的近战攻击造成伤害。
- 僵尸村民受到任意来源的伤害。此时会响起一声提示音，音高由新的强弱决定。

处于[[mcw:创造模式|创造模式]]或[[mcw:旁观模式|旁观模式]]的玩家，以及因[[尸臭]]或[[尸皮套装]]而不会成为目标的玩家，不会使光点出现。

### 攻击

僵尸村民会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]和[[守夜人]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的村民、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]和[[海龟]]，僵尸村民只有在看见时才会攻击。僵尸村民可以在{{@:components/minecraft:follow_range/value}}格内追踪目标。

处于[[尸臭]]状态的玩家和穿着全套[[尸皮套装]]的玩家不会成为僵尸村民的目标，直至他们攻击僵尸类生物。

僵尸村民会使目标获得以下状态效果：

{{wikitable|center}}
| 状态效果 | 持续时间 | 条件 |
|---|---|---|
| {{EffectLink|虚弱}}I | {{@:component_groups/resurge:dice_low/minecraft:attack/effect_duration}}秒 | 被近战攻击击中 |
| {{EffectLink|缓慢}}I | {{@:components/minecraft:mob_effect/effect_time}}秒 | 位于僵尸村民{{@:components/minecraft:mob_effect/effect_range}}格内，每{{@:components/minecraft:mob_effect/cooldown_time}}秒施加一次 |

持有[[mcw:矛|矛]]的僵尸村民先后退至距离目标{{@:components/minecraft:behavior.use_kinetic_weapon/reposition_distance/min}}至{{@:components/minecraft:behavior.use_kinetic_weapon/reposition_distance/max}}格处，再冲向目标进行突刺。

僵尸村民受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的其他僵尸村民会将该玩家视为目标。僵尸村民不会被僵尸类生物和[[女巫]]激怒。

### 治愈

{{thumb|stage:zombie_villager_v2_cure|玩家准备对僵尸村民使用金苹果|width=300}}

玩家对处于虚弱状态的僵尸村民使用[[金苹果]]，可以将其治愈为村民。[[mcw:附魔金苹果|附魔金苹果]]没有此作用。

使用金苹果后，僵尸村民开始颤抖，失去虚弱效果并获得[[力量]]效果，在3至5分钟后转化为村民。在此期间，僵尸村民仍会攻击玩家。{{@:component_groups/to_villager/minecraft:transformation/delay/block_radius}}格内的[[铁栏杆]]和[[床]]会略微缩短所需的时间。

治愈完成后，僵尸村民携带的全部装备都会掉落，包括生成时持有和穿着的装备。治愈后的村民保留原有的交易内容，并向治愈它的玩家提供折扣。

### 移动与抗性

僵尸村民的移动速度为僵尸的一半，但跳跃能力更强。它可以攀爬墙壁，并会从最高{{@:components/minecraft:preferred_path/max_fall_blocks}}格的高处跳下以接近目标。

{{wikitable|center}}
| 属性 | 数值 |
|---|---|
| 跳跃强度 | {{@:components/minecraft:jump.static/jump_power}}（僵尸为0.42） |
| [[mcw:击退抗性|击退抗性]] | {{@:components/minecraft:knockback_resistance/value}} |
| 受到的伤害 | 减少{{pct_rest @:components/minecraft:damage_sensor/triggers/1/damage_multiplier}} |
| 受到的[[mcw:伤害#摔落伤害|摔落伤害]] | 减少4点，其余部分再减少{{pct_rest @:components/minecraft:damage_sensor/triggers/0/damage_multiplier}} |

僵尸村民不会在阳光下[[mcw:着火|着火]]，不会[[mcw:溺水|溺水]]，也不会在水中转化为[[溺尸]]，并且免疫[[mcw:冰冻|冰冻]]。

僵尸村民不会触发[[死而复生]]，也不会[[狂暴]]，处于[[逝者不休]]状态的生物对其发出的召唤没有作用。它同样不会[[挖掘]]、[[搭建]]和加入[[蜂群小队]]。

### 拾取物品

僵尸村民有概率拾取{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。如果新物品的材料更好，僵尸村民会用其替换原有的装备。僵尸村民不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]和[[滴水石锥]]。

### 破坏方块

在困难难度下，僵尸村民可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]，僵尸则需要{{zombie:components/minecraft:annotation.break_door/break_time}}秒。僵尸村民会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]和[[细雪]]，并会寻找水平{{@:components/minecraft:behavior.stomp_turtle_egg/search_range}}格、垂直{{@:components/minecraft:behavior.stomp_turtle_egg/search_height}}格范围内的[[海龟蛋]]，将其踩碎。

### 月亮活动
{{main|月亮活动}}

在[[血月]]的夜晚，[[mcw:主世界|主世界]]中的僵尸村民获得持续至夜晚结束的力量I效果，在[[日蚀]]的夜晚则获得[[速度]]I效果。

[[现身]]开始时，已经存在的僵尸村民不会像其他大多数怪物一样消失。

## 音效

{{Sound table|空闲时随机播放=mob.zombie_villager.say 1.0 0.8–1.2|受伤=mob.zombie_villager.hurt 1.0 0.8–1.2|死亡=mob.zombie_villager.death 1.0 0.8–1.2|移动=mob.zombie.step 0.45 1.0|受伤后重新决定攻击的强弱=note.pling 0.6 0.5–0.9|开始治愈=mob.zombie.remedy 1.0–2.0 0.3–1.0|治愈完成=mob.zombie.unfect 1.0–2.0 0.3–1.0|试图破坏木门=mob.zombie.wood 1.0 1.0|木门被破坏=mob.zombie.woodbreak 1.0 1.0}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.2.3=将僵尸村民的生命值提高至44，近战攻击伤害由3改为1至50，并加入了50%的击退抗性。;;降低了僵尸村民的移动速度，提高了跳跃能力，并减少了受到的摔落伤害。;;僵尸村民现在可以携带装备，被治愈后装备全部掉落。
|0.2.6=僵尸村民现在可以攀爬墙壁。
|0.3.0=将近战攻击伤害由1至50改为1至100。;;近战攻击现在施加虚弱效果，不再施加缓慢效果。;;僵尸村民现在会使6格内的攻击目标获得缓慢效果。;;将生命值由44提高至48，并使受到的伤害减少8%。;;将击退抗性由50%提高至64%。;;降低了移动速度和攻击距离。
|0.3.2=将缓慢效果的时长由30秒缩短至8秒。;;僵尸村民不再拾取线、竹子、仙人掌、甜浆果和滴水石锥。
|0.4.0=将近战攻击的伤害分为三档，僵尸村民头顶的光点现在会表示下一次攻击的强弱。;;僵尸村民现在会在受到伤害后重新决定下一次攻击的强弱。;;僵尸村民现在可以持有矛和穿着铜质盔甲。;;僵尸村民现在免疫冰冻。;;僵尸村民不再隔着墙壁寻找村民。;;僵尸村民不再破坏接触到的仙人掌和竹子。;;僵尸村民现在只在受到玩家攻击时召集同类，范围为20格。;;延长了治愈僵尸村民所需的时间。;;治愈僵尸村民后获得的交易折扣降低，且不再叠加。;;在夜间被玩家杀死的僵尸村民，现在可能掉落月亮碎片。}}

## 你知道吗

- 僵尸村民的近战攻击在普通难度下最多造成100点伤害，是玩家初始[[mcw:生命值|生命值]]的5倍。
- 僵尸村民的[[mcw:掉落物|掉落物]]与僵尸相同，因此可能掉落[[僵尸的头]]和僵尸刷怪蛋。

## 画廊

{{gallery|mob:zombie_villager_v2:iron_spear=持有铁矛的僵尸村民|mob:zombie_villager_v2:copper_armor=穿着铜质盔甲的僵尸村民|mob:zombie_villager_v2:iron_axe=持有铁斧的僵尸村民|mob:villager_v2=僵尸村民治愈后转化成的村民|height=170}}

## 参见

- {{EntityLink|僵尸}}
- {{EntityLink|村民}}
- [[mcw:教程:治愈僵尸村民|教程:治愈僵尸村民]]

## 导航

{{Navbox|mobs}}
