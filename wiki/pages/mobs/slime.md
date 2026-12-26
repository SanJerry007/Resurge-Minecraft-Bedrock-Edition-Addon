---
title: 史莱姆
category: 实体, 敌对生物
alias: Slime, 史莱姆王#史莱姆王, Slime King#史莱姆王
brief: 会分裂与合并的跳跃移动的敌对生物
almanac: 听见黏在一起的声音，就是碎块在合。碎块不清掉，它们会合回去，越合越大。从小的打起，一块也别留。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=史莱姆:mob:slime=大型+mob:slime=小型;史莱姆王:mob:slime=史莱姆王+mob:player=玩家
|damage=小型史莱姆没有攻击能力<br><b>近战攻击（大型）：</b><br>{{AutoDmg|@:component_groups/minecraft:slime_large/minecraft:attack/damage}}<br><b>近战攻击（中型和史莱姆王）：</b><br>{{AutoDmg|@:component_groups/minecraft:slime_medium/minecraft:attack/damage}}<br><b>落地（史莱姆王）：</b><br>{{hp|config:slime/king/damage}}}}

**史莱姆（Slime）**是一种依靠跳跃移动的[[敌对生物]]，死亡时会分裂为更小的史莱姆。分裂出的史莱姆可以重新合并。**史莱姆王（Slime King）**是体型最大的史莱姆，作为[[头领]]出现。

## 生成

### 自然生成

史莱姆在[[mcw:主世界|主世界]]的以下位置生成，[[mcw:难度#和平|和平难度]]下不会生成：

- [[mcw:沼泽|沼泽]]和[[红树林沼泽]]中Y=51至Y=69之间、[[mcw:亮度|亮度]]不超过7的位置。[[月相]]越接近[[满月]]，生成的概率越高；[[新月]]时不会在此生成。
- 约占[[mcw:区块|区块]]总数十分之一的“史莱姆区块”中低于Y=40的位置，不受亮度限制。

自然生成的史莱姆有大型、中型和小型三种，概率相同。[[mcw:试炼密室|试炼密室]]中的部分[[试炼刷怪笼]]也会生成史莱姆。拥有[[mcw:渗浆|渗浆]]效果的生物死亡时，会产生2只中型史莱姆。

{{thumb|stage:slime_swamp|沼泽中的小型史莱姆}}

### 遭遇与月亮活动
{{main|遭遇|月亮活动}}

玩家于夜间位于沼泽或红树林沼泽时，可能发生由[[女巫]]和史莱姆组成的遭遇“炼药”，史莱姆的数量通常多于女巫。史莱姆也可能出现在[[血月]]的来袭中。血月期间，史莱姆获得[[跳跃提升]]II。

史莱姆王不会自然生成，{{slink||史莱姆王}}。

## 变种

史莱姆的体型决定其[[mcw:生命值|生命值]]、[[mcw:伤害|伤害]]、[[mcw:移动速度|移动速度]]和掉落的[[mcw:经验|经验]]：

| 体型 | 生命值 | 伤害（[[mcw:难度#普通|普通难度]]） | [[mcw:碰撞箱|高度和宽度]] | 移动速度 | 经验 |
|---|---|---|---|---|---|
| 小型 | {{hp|@:component_groups/minecraft:slime_small/minecraft:health/max}} | 无 | {{@:component_groups/minecraft:slime_small/minecraft:collision_box/height}}格 | {{@:component_groups/minecraft:slime_small/minecraft:movement/value}} | {{xp|1}} |
| 中型 | {{hp|@:component_groups/minecraft:slime_medium/minecraft:health/max}} | {{hp|@:component_groups/minecraft:slime_medium/minecraft:attack/damage}} | {{@:component_groups/minecraft:slime_medium/minecraft:collision_box/height}}格 | {{@:component_groups/minecraft:slime_medium/minecraft:movement/value}} | {{xp|2}} |
| 大型 | {{hp|@:component_groups/minecraft:slime_large/minecraft:health/max}} | {{hp|@:component_groups/minecraft:slime_large/minecraft:attack/damage}} | {{@:component_groups/minecraft:slime_large/minecraft:collision_box/height}}格 | {{@:component_groups/minecraft:slime_large/minecraft:movement/value}} | {{xp|4}} |
| 史莱姆王 | {{hp|@:component_groups/resurge:slime_king/minecraft:health/max}} | {{hp|@:component_groups/resurge:slime_king/minecraft:attack/damage}} | {{@:component_groups/resurge:slime_king/minecraft:collision_box/height}}格 | {{@:component_groups/resurge:slime_king/minecraft:movement/value}} | {{xp|8}} |

## 掉落物

只有小型史莱姆会掉落[[黏液球]]：

{{DropTable|loot_tables/entities/slime.json}}

夜间被玩家杀死的史莱姆有概率掉落1个[[月亮碎片]]。以头领身份出现的史莱姆王受到致命伤害时，掉落{{config:raid/captain_debris}}个月亮碎片。

### 经验值

史莱姆被玩家杀死时，掉落的[[mcw:经验|经验]]与体型对应：小型为{{xp|1}}，中型为{{xp|2}}，大型为{{xp|4}}，史莱姆王为{{xp|8}}。

## 行为

### 攻击

史莱姆会主动攻击能够看见的玩家、[[铁傀儡]]和[[雪傀儡]]。除小型史莱姆外，史莱姆会对接触到的上述目标造成[[mcw:近战攻击|近战攻击]]伤害，两次伤害之间间隔{{@:component_groups/minecraft:slime_large/minecraft:area_attack/damage_cooldown}}秒，史莱姆王为{{@:component_groups/resurge:slime_king/minecraft:area_attack/damage_cooldown}}秒。

玩家受到大型史莱姆或史莱姆王的伤害后，会获得{{config:slime/stick_seconds}}秒的[[缓慢]]III。

### 移动

史莱姆只能通过[[mcw:跳跃|跳跃]]移动，每次跳跃之间有短暂的停顿，发现目标后停顿缩短。史莱姆不会绕过墙壁或避开悬崖，只会朝目标的方向前进。

史莱姆免疫渗浆效果。

### 分裂

大型和中型史莱姆死亡时，会分裂为2至4只小一级的史莱姆。史莱姆王死亡时分裂为大型史莱姆。

### 合并

{{thumb|stage:slime_merge|三只小型史莱姆正在合并}}

同一体型的史莱姆聚集在一起时会合并。当{{config:slime/merge_range}}格内有3只小型或中型史莱姆，且每一只都已存在足够长的时间时，它们会消失，并在中间位置生成1只大一级的史莱姆。所需的时间取决于当晚的[[月亮|月亮等级]]：

{{Moon table|合并所需的时间（秒）=config:slime/merge_seconds}}

表中的0表示不会合并。时间从史莱姆首次位于[[mcw:生存模式|生存模式]]或[[mcw:冒险模式|冒险模式]]玩家的48格内时开始计算。大型史莱姆不会继续合并，由史莱姆王分裂出的大型史莱姆除外，{{slink||重新聚合}}。

新生成的史莱姆拥有全部生命值，并需要重新经过相同的时间才能再次合并。

## 史莱姆王
{{see also|头领}}

史莱姆王是体型最大的史莱姆，只会作为头领出现。[[遭遇]]“炼药”由1只史莱姆王带领；[[血月]]的最后一次来袭由随机的一组头领带领，史莱姆王是其中之一。多名玩家聚集在一起时，史莱姆王的数量可能随玩家人数增加。

史莱姆王的[[mcw:击退抗性|击退抗性]]为{{@:component_groups/resurge:slime_king/minecraft:knockback_resistance/value}}，不会被击退。史莱姆王死亡后分裂出的史莱姆可能重新聚合为史莱姆王。

### 跳跃

{{thumb|stage:slime_king_ring|史莱姆王起跳前，落点周围出现绿色光圈}}

当玩家位于{{config:slime/king/distance/0}}至{{config:slime/king/distance/1}}格之间时，史莱姆王每{{config:slime/king/every_seconds}}秒进行一次跳跃：

1. 停止移动{{convert|config:slime/king/warn_ticks}}，并在玩家此时的位置出现半径{{config:slime/king/radius}}格的绿色光圈。
2. 在{{convert|config:slime/king/fly_ticks}}内跃至光圈的中心，最高离地约{{config:slime/king/height}}格。落点不会随玩家移动而改变。
3. 落地时，对{{config:slime/king/radius}}格内的玩家造成{{hp|config:slime/king/damage}}伤害。距离中心不足2格的玩家会被吞入，其余玩家被[[mcw:击退|击退]]。

玩家在{{config:slime/king/distance/1}}格以外时，史莱姆王每{{config:slime/king/travel_seconds}}秒朝玩家跳跃约14格，跳得更高。玩家距离不足{{config:slime/king/distance/0}}格时，史莱姆王不会跳跃，只以普通方式移动和攻击。

史莱姆王在空中时，会[[mcw:挖掘|破坏]]身体周围3格内的[[mcw:树叶|树叶]]。当游戏规则{{gamerule|mobGriefing}}为`false`时，树叶不会被破坏。

### 吞入

被吞入的玩家会被拉向史莱姆王的体内，期间屏幕上显示“被吞进去了，用力打它！”。史莱姆王每次只能吞入一名玩家。满足以下任意一个条件时，玩家会朝自身的视线方向被抛出：

- 被吞入后已经过{{config:slime/king/hold_seconds}}秒。
- 玩家们在此期间对史莱姆王造成了合计{{hp|config:slime/king/release_damage}}的伤害。
- 被吞入的玩家与史莱姆王的距离超过6格。

### 融化

若史莱姆王的落地位置与目标相距超过6格，例如被墙壁阻挡，则它的下一次行动改为融化：史莱姆王停止移动{{convert|config:slime/king/warn_ticks}}，随后[[mcw:传送|传送]]至距离玩家9至15格的一处空旷地面。绿色光圈会在该位置逐渐扩大。附近没有足够大的空间时，史莱姆王不会融化。

### 重新聚合

史莱姆王死亡后，5格内的大型史莱姆均会成为它的碎块。至少2只碎块在{{config:slime/king/regrow_range}}格内存在{{config:slime/king/regrow_seconds}}秒后，会聚合为新的史莱姆王。新史莱姆王的生命值为每只碎块{{hp|config:slime/king/piece_health}}，4只碎块聚合时为{{hp|48}}。

重新聚合的史莱姆王死亡后仍会分裂，但分裂出的史莱姆不会再次聚合为史莱姆王。重新聚合的史莱姆王不是头领，死亡时不会额外掉落[[月亮碎片]]。

## 音效

{{Sound table|受伤或死亡=mob.slime.small 1 0.8–1.2|大型或中型史莱姆跳跃和落地=mob.slime.big 1 0.64–0.96|小型史莱姆跳跃和落地=mob.slime.small 1 0.64–0.96|史莱姆合并=mob.slime.squish 1.5 0.6|史莱姆王准备跳跃=mob.slime.big 3 0.4|史莱姆王起跳=mob.slime.jump 3 0.4|史莱姆王落地=mob.slime.squish 4 0.3|史莱姆王开始融化=mob.slime.squish 3 0.4|史莱姆王在融化后重新出现=mob.slime.big 3 0.4|史莱姆王抛出玩家=mob.slime.attack 2 0.5}}

## 数据值

### ID

{{ID table}}

史莱姆王与普通史莱姆使用同一个命名空间ID，通过[[mcw:实体|实体]]事件`resurge:spawn_king`生成。

## 历史

{{HistoryTable|0.4.0=史莱姆现在会与同一体型的史莱姆合并。;;大型史莱姆现在会使受到伤害的玩家获得缓慢效果。;;加入了史莱姆王。}}

## 你知道吗

- 史莱姆王死亡时，附近原有的大型史莱姆同样会成为碎块，并参与重新聚合。
- [[新月]]的夜晚史莱姆不会合并，但史莱姆王的碎块仍会重新聚合。

## 画廊

{{gallery|mob:slime=史莱姆|stage:slime_swamp=沼泽中的史莱姆|stage:slime_merge=正在合并的史莱姆|stage:slime_king_ring=史莱姆王的落点}}

## 参见

- {{EntityLink|女巫}}
- [[头领]]
- [[遭遇]]

## 导航

{{Navbox|mobs}}
