---
title: 幻翼
category: 实体, 敌对生物, 亡灵生物
alias: Phantom
brief: 会空投僵尸并俯冲攻击的飞行敌对生物
almanac: 先看见影子从头顶过去。它会往下扔小僵尸，站到屋檐下就扔不着。倒下时它直直砸下来，从正下面走开。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|second=俯冲并爆炸，{{slink||俯冲爆炸}}}}

**幻翼（Phantom）**是一种会飞行的亡灵[[敌对生物]]，在玩家长时间未睡觉时生成。幻翼可能携带[[僵尸|幼年僵尸]]，并在玩家上方将其投下。

## 生成

### 自然生成

玩家连续3个[[mcw:昼夜更替|Minecraft日]]未睡觉时，幻翼会在其上空生成，生成位置的[[mcw:亮度|亮度]]不超过7。玩家在[[床]]上睡觉或[[mcw:死亡|死亡]]会重新开始计时。玩家头顶有阻挡天空光照的方块时，幻翼不会生成。[[mcw:难度#和平|和平难度]]下不会生成。

当游戏规则{{gamerule|doInsomnia}}为`false`时，幻翼不会自然生成。

### 遭遇与月亮活动
{{main|遭遇|月亮活动}}

以下方式生成的幻翼与玩家是否睡觉无关：

- 玩家于夜间位于Y={{config:encounters/height}}及以上的高处时，可能发生由幻翼和[[苦力怕]]组成的遭遇“空袭”，由[[旋风人]]带领。
- [[血月]]的来袭生物中可能包含幻翼。血月期间，幻翼获得[[力量]]I。
- 玩家周围没有可供其他生物落脚的地面，例如位于空中的建筑中时，来袭的生物全部为幻翼。

来袭的幻翼出现在地面以上约20格处。

## 掉落物

{{DropTable}}

夜间被玩家杀死的幻翼有概率掉落1个[[月亮碎片]]。处于第二条命的幻翼死亡时，可能掉落[[残魂]]，{{slink||俯冲爆炸}}。

### 经验值

幻翼被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]。

## 行为

### 攻击

幻翼会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家，不会反击其他生物。幻翼平时在目标上方{{@:components/minecraft:behavior.circle_around_anchor/height_above_target_range/min}}至{{@:components/minecraft:behavior.circle_around_anchor/height_above_target_range/max}}格处盘旋，每隔一段时间俯冲一次，击中玩家后飞回高处。幻翼在普通难度下的每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害。

幻翼会远离{{@:components/minecraft:behavior.avoid_mob_type/max_dist}}格内的[[猫]]和[[豹猫]]。

### 亡灵特性
{{main|亡灵生物}}

幻翼属于[[亡灵生物]]，会在阳光下[[mcw:着火|着火]]，不会[[mcw:溺水|溺水]]，并且免疫[[mcw:冰冻|冰冻]]。[[女巫]]会治疗和强化附近的幻翼。

### 投下僵尸

{{thumb|stage:phantom_cargo|幻翼在玩家上方投下幼年僵尸}}

幻翼有概率携带一只幼年僵尸，概率取决于当晚的[[月亮|月亮等级]]：

{{Moon table|携带幼年僵尸的概率=pct config:phantom/cargo_chance}}

每只幻翼只在首次接近玩家时判定一次。携带僵尸的幻翼在外观上没有区别。在夜间，当幻翼与玩家的水平距离不超过{{config:phantom/drop_range}}格，且比玩家至少高8格时，会投下所携带的僵尸，并出现紫色光点。每只幻翼最多投下一只僵尸。

投下的僵尸拥有20秒的[[缓降]]和5秒的[[抗火]]，因此不会受到[[mcw:伤害#摔落伤害|摔落伤害]]。落地后，它的行为与其他幼年僵尸相同，也可以加入[[蜂群小队]]。

### 撞落玩家

{{thumb|stage:phantom_knock|幻翼撞击站在石柱上的玩家|side=left}}

幻翼击中站在高处边缘的玩家时，会将玩家沿自身的飞行方向撞出，[[mcw:击退|击退]]距离比普通攻击更远。高处边缘是指玩家东、南、西、北四个方向中，至少有两个方向的相邻位置在脚下3格内没有方块。站在单格石柱、墙顶或悬崖拐角处的玩家均符合这一条件。

玩家站在其他位置时，受到的击退与原版相同。

### 俯冲爆炸
{{main|死而复生}}

{{thumb|stage:phantom_dive|幻翼俯冲时，爆炸位置周围出现红色光圈}}

幻翼受到[[mcw:伤害|致命伤害]]时，有概率向最近的玩家俯冲并[[mcw:爆炸|爆炸]]：

{{Moon table|俯冲并爆炸的概率=pct config:phantom/dive_chance}}

俯冲的目标是48格内最近的玩家在俯冲开始时所处的位置，该位置出现半径{{config:phantom/blast}}格的红色光圈。幻翼拖着黑烟飞向目标，在抵达时或{{convert|config:phantom/dive_ticks}}后爆炸并死亡，爆炸威力为2。爆炸会对附近的玩家和其他生物造成伤害，但不会破坏方块，与游戏规则{{gamerule|mobGriefing}}无关。

俯冲期间，玩家的移动不会改变幻翼的目标。若幻翼在抵达之前被杀死，则不会爆炸。若48格内没有玩家，则幻翼会直接死亡。

被[[断生之刃]]杀死的幻翼不会俯冲。

## 音效

{{Sound table|空闲时随机播放=mob.phantom.idle 10 0.8–1.2|扇动翅膀=mob.phantom.flap 10 0.8–1.2|俯冲=mob.phantom.swoop 10 0.95–1.05|攻击=mob.phantom.bite 10 0.8–1.2|受伤=mob.phantom.hurt 10 0.8–1.2|死亡=mob.phantom.death 10 0.8–1.2|投下僵尸=mob.phantom.swoop 4 0.6|受到致命伤害后开始俯冲=mob.phantom.death 3 0.5}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=幻翼现在可能携带幼年僵尸，并在玩家上方投下。;;幻翼现在会将站在高处的玩家撞落。;;幻翼死亡时可能俯冲并爆炸。}}

## 你知道吗

- 幼年僵尸在投下时才会生成，因此在投下之前杀死幻翼不会出现僵尸。
- [[腾空护符]]使用[[幻翼膜]]合成，生效时播放幻翼俯冲的音效。

## 画廊

{{gallery|mob:phantom=幻翼|stage:phantom_cargo=投下幼年僵尸|stage:phantom_knock=撞落玩家|stage:phantom_dive=俯冲}}

## 参见

- {{ItemLink|腾空护符}}
- {{EntityLink|旋风人}}
- {{EntityLink|僵尸}}
- [[遭遇]]

## 导航

{{Navbox|mobs}}
