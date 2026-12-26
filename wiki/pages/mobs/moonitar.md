---
title: 月神
category: 实体, 敌对生物, Boss生物
alias: Moonitar, 月神幻影#月影, 月之锚#月锚, 月锚, 月光箭#月光箭, 月之心#月蚀, 月蚀#月蚀
also: moonitar_image, moon_anchor, moon_bolt
brief: 在月石砖祭坛上召唤的Boss生物
---
{{for|用于召唤月神的结构|月祭坛}}

{{Infobox entity|type=[[敌对生物]]
|images=平时:mob:moonitar;施放招式:mob:moonitar:casting;幻影:mob:moonitar_image
|damage=<b>[[#月光箭|月光箭]]：</b><br>{{hp|moon_bolt:components/minecraft:projectile/on_hit/impact_damage/damage}}<br><b>[[#月刃|月刃]]：</b><br>{{hp|config:moonitar/slash/damage}}<br><b>[[#月潮|月潮]]：</b><br>{{hp|config:moonitar/tide/damage}}<br><b>[[#满月|坠落的月石]]：</b><br>{{hp|config:moonitar/meteors/damage}}
|speed={{config:moonitar/speed}}格/游戏刻
|spawn=由玩家使用[[祭石]]召唤}}

{{relevant tutorial|教程:击败月神}}

{{quote|我去过一次。它身边绕着几个小月亮，打掉一个，它就换一种打法。|守夜人|《祭坛笔记》}}

**月神（Moonitar）**是一种由玩家在[[月石砖]]祭坛上召唤的[[mcw:Boss生物|Boss生物]]，拥有多条生命，也是[[月之权杖]]的唯一来源。

## 生成

### 召唤

{{thumb|stage:moonitar_summon|玩家对祭坛使用祭石后，月神出现在祭坛上方|width=300}}

9块月石砖水平铺成3×3的平面，即为可以召唤月神的祭坛。自然生成的[[月祭坛]]在补全缺失的月石砖后同样有效。玩家手持[[祭石]]，对准祭坛使用，即可消耗1个祭石并召唤月神。对准的方块可以是9块月石砖中的任意一块，距离不超过7格。

游戏会依次检查以下条件。其中一项不满足时，月神不会出现，祭石也不会消耗，[[mcw:快捷栏|快捷栏]]上方会显示对应的提示：

| 条件 | 不满足时的提示 |
|---|---|
| 对准的月石砖属于一个完整的3×3平面 | “祭坛要用月石砖铺成 3×3” |
| 位于[[mcw:主世界|主世界]]，且时间在{{time|13000}}至{{time|23000}}之间 | “月神只在主世界的夜里回应” |
| [[月亮等级]]不为0 | “今晚没有月亮，祭石没有回应” |
| 祭坛中央的方块上方没有其他方块 | “祭坛上方要看得见天空” |
| 玩家没有处于另一个月神的战斗范围内 | “月神没有回应” |
| [[mcw:难度|游戏难度]]不为和平 | “月神没有回应” |

[[新月]]的月亮等级为0，因此新月的夜晚无法召唤月神。新世界的第一个夜晚的月亮等级同样为0。

若使用祭石时没有对准月石砖，祭石会被用于提升玩家的[[mcw:生命值|生命值]]上限。

召唤成功后，祭坛上会出现一道[[mcw:闪电|闪电]]，月神在祭坛表面上方6格处出现。

### 刷怪蛋和命令

使用刷怪蛋或[[mcw:命令/summon|命令]]生成的月神以生成时的位置作为祭坛的中心，其生命的数量至少为2条。在白天以这种方式生成的月神会立即离开，并留下1个祭石。

## 掉落物

### 奖励

月神没有掉落表。月神被击败时，位于祭坛{{config:moonitar/arena}}格内的每名玩家都会得到一份奖励，数量由召唤时的月亮等级决定。处于[[mcw:创造模式|创造模式]]或[[mcw:旁观模式|旁观模式]]的玩家以及此时已经死亡的玩家没有奖励。

<!-- 每级数量见 config 的 moonitar/rewards 和 moonitar/experience，改动后重算 -->
{{wikitable|center|caption=每名玩家的奖励}}
| 月相 | 月亮等级 | [[月神恩赐]] | [[月之石]] | [[残魂]] | [[mcw:经验|经验]] |
|---|---|---|---|---|---|
| {{MoonLink|蛾眉月}}、{{MoonLink|残月}} | 1 | 1 | 2 | 2 | {{xp|300}} |
| {{MoonLink|上弦月}}、{{MoonLink|下弦月}} | 2 | 2 | 4 | 4 | {{xp|600}} |
| {{MoonLink|盈凸月}}、{{MoonLink|亏凸月}} | 3 | 3 | 6 | 6 | {{xp|900}} |
| {{MoonLink|满月}} | 4 | 4 | 8 | 8 | {{xp|1200}} |

每名玩家第一次击败月神时，还会额外获得1把[[月之权杖]]。

所有物品都以[[mcw:物品（实体）|掉落物]]的形式出现在祭坛中央，不会区分所属的玩家。经验直接给予玩家，不会生成[[mcw:经验|经验球]]。

[[mcw:命令/kill|{{cmd|/kill}}]]等命令会直接杀死月神，此时没有奖励。

## 行为

### 出现

月神出现后会移动到祭坛上方3格处。最初的{{ticks config:moonitar/pause_ticks}}秒内，月神免疫伤害，也不会使用招式。

### 生命

月神拥有多条生命，每条生命的[[mcw:生命值|生命值]]均为{{hp|@:components/minecraft:health/value}}。生命的数量由召唤时的月亮等级决定，不受[[血月]]等[[月亮活动]]影响：

{{wikitable|center}}
| 月相 | 月亮等级 | 生命 | 生命值合计 |
|---|---|---|---|
| {{MoonLink|蛾眉月}}、{{MoonLink|残月}} | 1 | 2条 | 200 |
| {{MoonLink|上弦月}}、{{MoonLink|下弦月}} | 2 | 3条 | 300 |
| {{MoonLink|盈凸月}}、{{MoonLink|亏凸月}} | 3 | 4条 | 400 |
| {{MoonLink|满月}} | 4 | 5条 | 500 |

环绕在月神身边的小月亮的数量，等于当前生命之后剩余的生命数量。

每条生命有不同的名称和招式。进入一条生命时，战斗范围内的玩家会在屏幕中央看到其名称和提示：

| 次序 | 名称 | 提示 | 招式 |
|---|---|---|---|
| 1 | 月刃 | “{{config:moonitar/lives/0/hint}}” | [[#月光箭|月光箭]]、[[#月刃|月刃]] |
| 2 | 月潮 | “{{config:moonitar/lives/1/hint}}” | [[#月潮|月潮]]、月刃、月光箭 |
| 3 | 月影 | “{{config:moonitar/lives/2/hint}}” | [[#月影|月影]]、月刃、月潮 |
| 4 | 月锚 | “{{config:moonitar/lives/3/hint}}” | [[#月锚|月锚]]、月刃、月光箭 |
| 5 | 满月 | “{{config:moonitar/lives/4/hint}}” | [[#满月|坠落的月石]]、月刃、月潮、月光箭 |

月神的生命值降至0时，若仍有剩余的生命，则进入下一条生命：正在使用的招式立即中止，生命值恢复至上限，月神返回祭坛上方3格处，并在{{ticks config:moonitar/pause_ticks}}秒内免疫伤害。最后一条生命耗尽时会发生[[#月蚀|月蚀]]。

### 攻击

月神只会以战斗范围内处于[[mcw:生存模式|生存模式]]或[[mcw:冒险模式|冒险模式]]的玩家为目标。每次使用招式之前，月神会重新选择目标：有40%的概率选择上一名对其造成伤害的玩家，否则选择水平距离最近的玩家。

月神从当前生命的招式中随机选择一种，各招式的概率相等，但有以下限制：

- 不会连续两次使用同一种招式。
- 与目标的水平距离达到18格时，不会使用月刃。
- 没有可用的招式时，使用当前生命的第一种招式。

每种招式结束后，月神会移动到目标身旁约2.5格处，停留{{ticks config:moonitar/rest_ticks}}秒，然后使用下一种招式。停留期间，月神的高度与目标的脚部接近。

月神的招式不会破坏方块。

{{wikitable|center|caption=各招式的伤害和范围}}
| 招式 | 预兆 | 伤害 | 范围 | 可能受到伤害的玩家 |
|---|---|---|---|---|
| [[#月光箭|月光箭]] | {{ticks config:moonitar/bolts/warn_ticks}}秒 | {{hp|moon_bolt:components/minecraft:projectile/on_hit/impact_damage/damage}}每支 | 箭的飞行路线 | 被箭命中的玩家 |
| [[#月刃|月刃]] | {{ticks config:moonitar/slash/warn_ticks}}秒 | {{hp|config:moonitar/slash/damage}} | 月神面前半径{{config:moonitar/slash/reach}}格的扇形 | 范围内的所有玩家 |
| [[#月潮|月潮]] | {{ticks config:moonitar/tide/warn_ticks}}秒 | {{hp|config:moonitar/tide/damage}} | 祭坛周围{{config:moonitar/tide/radius}}格 | 光圈经过时站在地面上的所有玩家 |
| [[#月影|月影]] | {{ticks config:moonitar/shades/warn_ticks}}秒 | {{hp|moon_bolt:components/minecraft:projectile/on_hit/impact_damage/damage}}每支 | 箭的飞行路线 | 被箭命中的玩家 |
| [[#月锚|月锚]] | 无 | {{hp|moon_bolt:components/minecraft:projectile/on_hit/impact_damage/damage}}每支 | 箭的飞行路线 | 被箭命中的玩家 |
| [[#满月|坠落的月石]] | {{ticks config:moonitar/meteors/warn_ticks}}秒 | {{hp|config:moonitar/meteors/damage}} | 每个落点周围{{config:moonitar/meteors/radius}}格 | 范围内的所有玩家 |

#### 月光箭

{{thumb|stage:moonitar_bolts|月神向玩家发射月光箭|width=220}}

月神移动到距离目标约8格、比目标高2.4格的位置，并举起双臂，头顶出现光点。{{ticks config:moonitar/bolts/warn_ticks}}秒后，月神每隔{{ticks config:moonitar/bolts/gap_ticks}}秒向目标发射1支月光箭，共{{config:moonitar/bolts/count}}支。

月光箭以每游戏刻{{config:moonitar/bolts/speed}}格的速度沿直线飞行，不受重力影响。月光箭命中生物时造成{{hp|moon_bolt:components/minecraft:projectile/on_hit/impact_damage/damage}}伤害并将其击退；命中方块后消失，不会穿过方块；没有命中任何物体时在{{moon_bolt:components/minecraft:timer/time}}秒后消失。

月光箭离开月神后不会改变方向，因此在箭飞行期间改变移动方向的玩家可以避开月光箭。目标与月神之间的方块可以阻挡月光箭。

发射时，月神会根据目标的移动速度提前瞄准。提前的程度随召唤时的月亮等级提高，100%表示瞄准目标在箭到达时所处的位置：

{{wikitable|center}}
| 月亮等级 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 提前的程度 | {{pct config:moonitar/bolts/lead/1}} | {{pct config:moonitar/bolts/lead/2}} | {{pct config:moonitar/bolts/lead/3}} | {{pct config:moonitar/bolts/lead/4}} |

#### 月刃

{{thumb|stage:moonitar_slash|三道光弧标出月刃的范围|width=220}}

月神在{{ticks config:moonitar/slash/approach_ticks}}秒内移动到目标身旁约3格处，随后停止移动并面向目标。地面上出现三道光弧，标出一个半径{{config:moonitar/slash/reach}}格、角度为110°的扇形。

光弧出现{{ticks config:moonitar/slash/warn_ticks}}秒后，扇形范围内与月神的垂直距离小于6格的所有玩家受到{{hp|config:moonitar/slash/damage}}伤害并被击退。水平距离不足1格的玩家无论位于哪个方向都会受到伤害。

光弧出现后，月神的朝向和位置不再改变，因此在此期间离开扇形范围或移动到月神背后的玩家不会受到伤害。月刃不受方块阻挡，位于墙后的玩家同样会受到伤害。

目标距离较远时，月神在0.8秒内可能无法到达目标身旁。此时光弧仍会在月神当前的位置出现。

#### 月潮

{{thumb|stage:moonitar_tide|月潮从祭坛向外扩散，跳起的玩家不会受到伤害|width=220}}

月神移动到祭坛上方3格处并举起双臂，祭坛周围的光圈在{{ticks config:moonitar/tide/warn_ticks}}秒内向中心收缩。此后，一圈光点以祭坛为中心贴着地面向外扩散，每秒扩大10格，直至半径{{config:moonitar/tide/radius}}格处。

光圈经过时，站在地面上的玩家受到{{hp|config:moonitar/tide/damage}}伤害，并被向外击退和抛起。每次月潮对同一名玩家最多造成一次伤害。以下玩家不会受到伤害：

- 光圈经过时没有站在地面上，例如正在跳跃的玩家。
- 脚部比祭坛表面高1.5格以上的玩家。
- 脚部比祭坛表面低4格以上的玩家。

月潮的中心始终是祭坛，与月神和目标的位置无关。光圈从祭坛扩散到最远处需要2秒，距离祭坛超过{{config:moonitar/tide/radius}}格的玩家不在月潮的范围内。

#### 月影

{{thumb|stage:moonitar_shades|月神和三个幻影环绕玩家，背后有弯月形光环的是月神|width=220}}

月神分出{{config:moonitar/shades/count}}个月神幻影，与幻影以随机的次序等距排列在目标周围7格处，并缓慢环绕目标旋转，持续{{config:moonitar/shades/seconds}}秒。

在此期间，每隔{{ticks config:moonitar/shades/every_ticks}}秒，月神和幻影中随机一个会向目标发射1支月光箭。发射前{{ticks config:moonitar/shades/warn_ticks}}秒，发射者的头顶会出现光点。

月神幻影与月神的外观相同，但背后没有弯月形的光环，身边也没有小月亮。月神幻影的生命值为{{hp|moonitar_image:components/minecraft:health/value}}，受到伤害后即会消失。杀死幻影不会使月影提前结束，但会减少能够发射月光箭的幻影。若选中的发射者在发射前消失，则这一次不会发射。

月神在月影期间不会免疫伤害。当月神在此期间累计受到{{config:moonitar/shades/break_damage}}点伤害时，所有幻影消失，月神[[#坠落|坠落]]{{ticks config:moonitar/stun_ticks}}秒。若{{config:moonitar/shades/seconds}}秒内没有达到这一数值，则幻影消失，月神继续使用其他招式。

#### 月锚

{{thumb|stage:moonitar_anchors|三个月之锚通过光束为月神提供保护|width=220}}

月神移动到祭坛上方5格处，并在距离祭坛约{{config:moonitar/anchors/distance}}格的三个方向各生成1个月之锚。月之锚位于地面上方，没有合适地面的方向不会生成月之锚。月之锚持续{{config:moonitar/anchors/seconds}}秒，通过光束与月神相连。

只要有月之锚存在，月神就免疫伤害，并且每个月之锚每秒为月神恢复{{hp|config:moonitar/anchors/heal_per_second}}生命值。月神每3秒向战斗范围内随机一名玩家发射1支月光箭。

月之锚不会移动，也不会攻击玩家，可以被近战攻击和[[mcw:弹射物|弹射物]]破坏。月之锚的生命值为{{hp|config:moonitar/anchors/health}}。所有月之锚都被破坏后，月神坠落5.25秒。若{{config:moonitar/anchors/seconds}}秒后仍有月之锚存在，则剩余的月之锚消失，月神继续使用其他招式。

#### 满月

{{thumb|stage:moonitar_meteors|地面上的光圈标出月石的落点|width=220}}

月神移动到祭坛上方4格处并举起双臂，月石在{{config:moonitar/meteors/seconds}}秒内不断从空中坠落。每隔{{ticks config:moonitar/meteors/every_ticks}}秒，战斗范围内的每名玩家附近都会出现一个新的落点，每名玩家共9个。<!-- 7 秒内每 16 刻一次 -->

落点由半径{{config:moonitar/meteors/radius}}格的光圈标出。若玩家正在移动，则落点会向移动的方向偏移，偏移量为玩家在0.6秒内移动的距离。

光圈出现{{ticks config:moonitar/meteors/warn_ticks}}秒后，月石落地，位于落点{{config:moonitar/meteors/radius}}格内的所有玩家受到{{hp|config:moonitar/meteors/damage}}伤害并被击退。落点出现后不会移动，因此在月石落地前离开光圈的玩家不会受到伤害。

多名玩家的落点相互独立，同一名玩家可以同时位于多个落点的范围内。

### 坠落

月影或月锚被玩家中止后，月神会降低到地面附近，在一段时间内不移动，也不使用招式。在此期间月神的头顶会出现光点。坠落的月神不会免疫伤害，结束后立即使用下一种招式。

### 承受伤害

月神单次受到的伤害最多为{{hp|config:moonitar/hit_cap}}，超出的部分无效。该限制不适用于月神幻影、月之锚和月之心。

月神在以下情况中免疫除[[mcw:虚空|虚空]]伤害和命令以外的所有伤害：

- 进入每条生命后的{{ticks config:moonitar/pause_ticks}}秒内。
- 有月之锚存在时。
- 月蚀期间，以及月蚀结束后的2秒内。

### 月蚀

{{thumb|stage:moonitar_eclipse|月蚀期间的月之心|width=220}}

**月蚀（Eclipse）**在月神的最后一条生命耗尽时发生，持续{{config:moonitar/eclipse/seconds}}秒。月蚀期间，月神上升到祭坛上方8格处并[[隐身]]，不使用任何招式，战斗范围内的玩家获得[[黑暗]]效果。

月蚀开始时，距离祭坛{{range|7|11}}格的地面上会出现一颗月之心。月之心与月之锚的外观相同，生命值为{{hp|config:moonitar/eclipse/heart_health}}，每秒发出一次[[监守者]]的心跳声，并在地面上显示半径1.5格的光圈。

- 若月之心在月蚀期间被破坏，则月神被击败。
- 若月之心没有被破坏，则月之心消失，月神以50%的生命值重新出现，并继续使用最后一条生命的招式。生命值再次耗尽时，月神直接被击败，不会再发生月蚀。

玩家手持[[断生之刃]]，以[[mcw:近战攻击|近战攻击]]耗尽月神的最后一条生命时，不会发生月蚀，月神直接被击败。

### 移动

月神漂浮在空中，不受重力影响，可以穿过方块，移动速度最高为每秒10格。使用招式和停留时，月神会随目标的高度升降，但不会低于祭坛表面以下8格，也不会高于祭坛表面以上16格。

### 战斗范围

以祭坛为中心、半径{{config:moonitar/arena}}格的范围是月神的战斗范围。月神存在期间：

- 没有[[命名牌|名称]]的怪物会在1秒内从战斗范围中消失，并且不掉落物品。拥有名称的怪物不受影响，其中包括[[头领]]。
- 位于战斗范围内的玩家不会受到[[血月]]、[[魂月]]的来袭和[[遭遇]]。

### 离开

出现以下情况之一时，月神会离开，并在祭坛上留下1个祭石：

- 时间到达{{time|23000}}。
- 战斗范围内连续{{config:moonitar/patience_seconds}}秒没有处于生存模式或冒险模式的玩家。

此时玩家没有奖励，战斗范围内的玩家会在屏幕中央看到“月神离去”。

若月神所在的[[mcw:区块|区块]]被卸载，或世界被关闭后重新打开，则月神会消失，并且不会留下祭石。

### Boss栏

月神的[[mcw:Boss栏|Boss栏]]会显示给{{@:components/minecraft:boss/hud_range}}格内的玩家，内容为当前这条生命的生命值。Boss栏显示时，天空会变暗。

### 免疫

月神免疫[[mcw:摔落|摔落]]、[[mcw:窒息|窒息]]、[[mcw:溺水|溺水]]、[[mcw:火|火]]、[[熔岩]]、撞击方块和接触[[仙人掌]]等方块造成的伤害。月神不会被[[mcw:击退|击退]]，也不会自然消失。

### 生物族群

月神、月神幻影和月之锚都属于怪物，会被[[铁傀儡]]和[[雪傀儡]]视为攻击目标。[[守夜人]]不会主动攻击月神。

月神不是[[亡灵生物]]，因此[[mcw:亡灵杀手|亡灵杀手]]和[[守夜人之弓]]不会对其造成额外的伤害。月神也不会触发[[死而复生]]。

## 音效

{{Sound table|空闲时随机播放=mob.allay.idle|受伤=hit.amethyst_block|死亡=mob.allay.death|进入一条生命=mob.wither.spawn 2 1.4|失去一条生命=mob.enderdragon.hit 3 0.8|发射月光箭=mob.shulker.shoot 3 1.3|月刃的光弧出现=beacon.power 3 1.6|挥出月刃=item.trident.riptide_1 3 1.4|月潮开始收缩=conduit.activate 3 0.6|月潮向外扩散=entity.generic.splash 3 0.6|分出月神幻影=mob.evocation_illager.prepare_summon 3 0.8|生成月之锚=beacon.activate 3 0.7|月石落地=random.explode 3 1|坠落=mob.ravager.stun 3 1|月之心跳动=mob.warden.heartbeat 4 1|被击败=mob.enderdragon.death 4 1}}

## 数据值

### ID

| 名称 | 命名空间ID | 本地化键名 |
|---|---|---|
| {{EntityLink|月神}} | {{cmd|resurge:moonitar}} | {{cmd|entity.resurge:moonitar.name}} |
| 月神幻影 | {{cmd|resurge:moonitar_image}} | {{cmd|entity.resurge:moonitar_image.name}} |
| 月之锚 | {{cmd|resurge:moon_anchor}} | {{cmd|entity.resurge:moon_anchor.name}} |
| 月光箭 | {{cmd|resurge:moon_bolt}} | {{cmd|entity.resurge:moon_bolt.name}} |

月之心使用月之锚的实体，名称为“月之心”。

### 实体属性

月神拥有以下实体属性，用于控制外观：

| 实体属性 | 类型 | 描述 |
|---|---|---|
| {{cmd|resurge:moons}} | 整数，{{range|0|4}} | 身边小月亮的数量。 |
| {{cmd|resurge:casting}} | 布尔值 | 是否举起双臂。 |

## 历史

{{HistoryTable|0.4.0=加入了月神。}}

## 你知道吗

- [[哨塔]]和[[月祭坛]]中的《祭坛笔记》记录了一位守夜人与月神的战斗，他没有在月蚀期间找到月之心。
- 玩家击败月神时，屏幕中央会显示“月亮从此听你的”，这与[[月之权杖]]可以推进[[月相]]的功能相对应。
- 月神的空闲和死亡音效取自[[悦灵]]，受伤音效取自[[紫水晶块]]。
- 月蚀在满月时同样会发生，而现实中的[[mcw:月亮|月食]]只会发生在满月。

## 画廊

{{gallery|mob:moonitar=月神|mob:moonitar:casting=举起双臂的月神|stage:moonitar_stunned=坠落后的月神|mob:moonitar_image=月神幻影|mob:moon_anchor=月之锚|mob:moon_bolt=月光箭|scene:moon_altar=夜晚的月祭坛}}

## 参见

- {{ItemLink|祭石}}
- {{ItemLink|月之权杖}}
- {{ItemLink|断生之刃}}

## 导航

{{Navbox|mobs}}
