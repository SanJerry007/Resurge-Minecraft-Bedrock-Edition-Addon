---
title: 幻翼
category: 实体, 敌对生物, 亡灵生物
alias: Phantom
brief: 会投下幼年僵尸的飞行亡灵敌对生物
almanac: 先看见影子从头顶过去。它会往下扔小僵尸，站到屋檐下就扔不着。被打死时它可能直直砸下来，从正下面走开。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|second=升至玩家上方并砸落}}

**幻翼（Phantom）**是一种会飞行的亡灵[[敌对生物]]，在玩家长时间未睡觉时生成。它可能在玩家头顶投下[[僵尸|幼年僵尸]]；受到[[mcw:伤害|致命伤害]]时，它可能升至玩家上方并砸落。

## 生成

### 自然生成

玩家连续3个[[mcw:昼夜更替|Minecraft日]]未睡觉时，幻翼会在其上空生成，生成位置的[[mcw:亮度|亮度]]不超过7。玩家在[[床]]上睡觉或[[mcw:死亡|死亡]]会重新开始计时。玩家头顶有阻挡天空光照的方块时，幻翼不会生成。[[mcw:难度#和平|和平难度]]下不会生成。

当[[mcw:游戏规则|游戏规则]]{{gamerule|doInsomnia}}为`false`时，幻翼不会自然生成。

### 月亮活动
{{main|月亮活动}}

[[血月]]的来袭者中可能包括幻翼，它们出现在地面以上约20格处，与玩家是否睡觉无关。如果玩家周围没有可供怪物站立的地面，例如玩家位于空中的建筑中，则该次来袭者全部为幻翼。

在血月的夜晚，主世界中的幻翼获得持续至夜晚结束的[[力量]]I效果，在[[日蚀]]的夜晚则获得[[速度]]II效果。

## 掉落物

{{DropTable}}

幻翼在夜间被玩家杀死时还可能掉落[[月亮碎片]]。

### 经验值

幻翼被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]。

## 行为

### 攻击

幻翼会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家，不会反击其他生物。幻翼平时在目标上方{{@:components/minecraft:behavior.circle_around_anchor/height_above_target_range/min}}至{{@:components/minecraft:behavior.circle_around_anchor/height_above_target_range/max}}格处盘旋，每隔一段时间俯冲一次，击中玩家后飞回高处。幻翼在普通难度下的每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害。

幻翼会远离{{@:components/minecraft:behavior.avoid_mob_type/max_dist}}格内的[[猫]]和[[豹猫]]。

### 亡灵特性
{{main|亡灵生物}}

幻翼属于[[亡灵生物]]，会在阳光下[[mcw:着火|着火]]，不会[[mcw:溺水|溺水]]，并且免疫[[mcw:冰冻|冰冻]]。

### 投下僵尸

{{thumb|stage:phantom_cargo|幻翼抓着幼年僵尸飞到玩家头顶|width=280}}

幻翼可能携带一只幼年僵尸，并在玩家头顶将其投下。每只幻翼只进行一次判定，概率取决于[[月亮等级]]：

{{Moon table|携带幼年僵尸的概率=pct config:phantom/cargo/chance}}

携带幼年僵尸的幻翼在外观上与其他幻翼没有区别。在夜间满足以下全部条件时，幻翼会投下幼年僵尸：

- 幻翼与玩家的水平距离不超过{{config:phantom/cargo/range}}格，且比玩家高至少{{config:phantom/cargo/height}}格。
- 玩家头顶没有方块，且脚下1.5格内有地面或[[水]]。

幻翼发出一声鸣叫，下方出现被它抓着的幼年僵尸，玩家所在的地面上则出现半径{{config:phantom/cargo/radius}}格的一圈白点和黑色的灰尘。{{convert|config:phantom/cargo/warn_ticks}}后，幻翼飞到圆圈的正上方并松开僵尸。僵尸落地时，仍处于圆圈内的玩家受到{{hp|config:phantom/cargo/damage}}伤害并被推开。圆圈出现后位置不再改变。

幼年僵尸在下落期间拥有[[抗性提升]]V，不会受到[[mcw:伤害#摔落伤害|摔落伤害]]，落地后与其他幼年僵尸相同。若幻翼在松开僵尸之前死亡，则僵尸从当时的位置落下，不会对玩家造成砸落的伤害。

### 第二条命
{{main|死而复生}}

{{thumb|stage:phantom_crash|幻翼砸向地面，玩家离开白点围成的圆圈|width=300}}

幻翼受到致命伤害时，有概率升入空中，再向玩家砸落：

{{Moon table|触发概率=pct config:phantom/crash/chance}}

幻翼上方有方块遮挡时不会触发。触发时，幻翼选定{{config:phantom/crash/range}}格内最近的玩家当时所处的位置，附近没有玩家时则选定自身下方，地面上出现半径{{config:phantom/crash/radius}}格的一圈白点。它在{{convert|config:phantom/crash/rise_ticks}}内升至该位置上方至少{{config:phantom/crash/height}}格处，再用{{convert|config:phantom/crash/fall_ticks}}笔直砸落。

落地时，圆圈内的玩家受到{{hp|config:phantom/crash/damage}}伤害并被推开，幻翼随即死亡，掉落的物品和经验与被直接杀死时相同。砸落不会破坏方块。若幻翼在落地之前再次受到致命伤害，则立即死亡，不会造成砸落的伤害。

## 音效

{{Sound table|空闲时随机播放=mob.phantom.idle 10 0.8–1.2|扇动翅膀=mob.phantom.flap 10 0.8–1.2|俯冲=mob.phantom.swoop 10 0.95–1.05|攻击=mob.phantom.bite 10 0.8–1.2|受伤=mob.phantom.hurt 10 0.8–1.2|死亡=mob.phantom.death 10 0.8–1.2|抓着幼年僵尸接近玩家=mob.phantom.swoop 4 0.5|受到致命伤害后升空=mob.phantom.death 4 0.5|幼年僵尸或幻翼砸在地上=damage.fallbig 2 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=幻翼现在可能携带幼年僵尸，并在玩家头顶投下。;;幻翼受到致命伤害时，现在可能升至玩家上方并砸落。}}

## 你知道吗

- 幼年僵尸在幻翼开始接近玩家头顶时才会生成，因此提前杀死幻翼不会出现僵尸。

## 画廊

{{gallery|mob:phantom=幻翼|mob:phantom:plunge@0.4=升空的幻翼|mob:phantom:plunge@2=砸落的幻翼|mob:zombie:baby+dangle@0.3=被幻翼抓着的幼年僵尸|height=150}}

## 参见

- {{EntityLink|僵尸}}
- {{MoonLink|血月}}
- [[死而复生]]

## 导航

{{Navbox|mobs}}
