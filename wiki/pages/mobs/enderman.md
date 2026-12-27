---
title: 末影人
category: 实体, 中立生物
alias: Enderman, 熄灭的火把#熄灭的火把
also: dead_torch, shade
brief: 使附近的火把熄灭的瞬移生物
almanac: 火把灭了一路，是它走过去了，过一会儿自己会亮。倒下的那个有时只是影子，它在你身后，马上回头。
---
{{vanilla page}}

{{Infobox entity|type=[[中立生物]]
|damage=<b>近战攻击：</b><br>{{AutoDmg|@:components/minecraft:attack/damage}}
|speed=平时：{{@:component_groups/minecraft:enderman_calm/minecraft:movement/value}}<br>被激怒：{{@:component_groups/minecraft:enderman_angry/minecraft:movement/value}}
|second=出现在玩家身后}}

**末影人（Enderman）**是一种能够瞬移的高大[[中立生物]]。在[[mcw:主世界|主世界]]中，它会使附近的火把暂时熄灭；受到玩家的[[mcw:伤害|致命伤害]]时，它可能倒下后出现在玩家身后。

## 生成

### 自然生成

| 地点 | 生成权重 | 每群数量 | 亮度 |
|---|---|---|---|
| [[mcw:主世界|主世界]]大部分生物群系 | 10 | 1–2 | 0–7 |
| [[mcw:下界荒地|下界荒地]]、[[灵魂沙峡谷]] | 6 | 1 | 0–7 |
| [[mcw:诡异森林|诡异森林]] | 10 | 1 | 不限 |
| [[mcw:末地|末地]] | 10 | 4 | 不限 |

在主世界和[[下界]]，[[mcw:难度|和平难度]]下不会生成末影人。

### 月亮活动和遭遇
{{main|月亮活动|遭遇}}

[[血月]]的来袭者中可能包括末影人。在血月的夜晚，主世界中的末影人获得持续至夜晚结束的[[力量]]I效果，在[[日蚀]]的夜晚则获得[[速度]]I效果。

在主世界的地下深处可能发生[[灭灯]]：玩家周围的火把逐一熄灭，随后黑暗中出现数只静止不动的末影人。玩家注视或攻击其中任意一只时，它们全部被激怒；否则，它们在{{config:encounters/kinds/dark/seconds}}秒后消失。

## 掉落物

{{DropTable}}

末影人死亡时还会掉落它拿着的方块。在夜间被玩家杀死时，末影人还可能掉落[[月亮碎片]]。

### 经验值

末影人被玩家杀死时掉落{{xp|5}}[[mcw:经验|经验]]。

## 行为

### 激怒

玩家在{{@:components/minecraft:looked_at/search_radius}}格内注视末影人，或任何生物攻击末影人时，末影人会被激怒，持续{{@:component_groups/minecraft:enderman_angry/minecraft:angry/duration}}秒。戴着[[mcw:雕刻南瓜|雕刻南瓜]]的玩家注视末影人不会将其激怒。被激怒的末影人移动速度提高，在普通难度下每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害。

末影人会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的[[末影螨]]。

末影人会随机瞬移，被激怒后还可能瞬移至{{@:components/minecraft:teleport/target_distance}}格以外的目标附近。被[[mcw:弹射物|弹射物]]击中时，末影人会瞬移躲避。末影人接触[[水]]或雨时会持续受到伤害。

当[[mcw:游戏规则|游戏规则]]{{gamerule|mobGriefing}}为`true`时，末影人会拾取和放置[[草方块]]、[[沙子]]等部分方块。

### 熄灭光源

{{thumb|stage:enderman_torches|末影人经过后，路旁的火把熄灭|width=350}}

在主世界，末影人会使附近点燃的光源熄灭。它每0.5秒检查一次周围，使水平{{config:enderman/snuff/range}}格、垂直{{config:enderman/snuff/height}}格以内距离最近的一个光源熄灭，被方块遮挡的光源除外。与所有玩家相距超过48格的末影人不会使光源熄灭。

{{wikitable|center}}
| 光源 | 结果 |
|---|---|
| {{BlockLink|火把}}<br>{{BlockLink|灵魂火把}}<br>{{BlockLink|铜火把}} | 变为[[#熄灭的火把|熄灭的火把]] |
| {{BlockLink|蜡烛}}<br>{{BlockLink|带蜡烛的蛋糕}}<br>{{BlockLink|营火}}<br>{{BlockLink|灵魂营火}} | 熄灭 |
| {{ItemLink|灯笼}}<br>{{BlockLink|南瓜灯}}<br>{{BlockLink|红石火把}}<br>其他光源 | 不受影响 |

光源熄灭时冒出一缕烟雾。{{config:lights/back_seconds}}秒后，光源自动重新点燃；若此时所在的[[mcw:区块|区块]]没有加载，则在区块重新加载后点燃。

当游戏规则{{gamerule|mobGriefing}}为`false`时，末影人不会使光源熄灭。

### 熄灭的火把

{{thumb|stage:dead_torches|点燃的火把，以及地面和墙上熄灭的火把|width=200|side=left}}

**熄灭的火把**是火把、灵魂火把和铜火把熄灭后的方块，名称仍为“火把”。它不发光，没有[[mcw:碰撞箱|碰撞箱]]，并保留原来的种类和朝向。

熄灭的火把可以徒手或使用任意工具立即破坏，掉落1支熄灭前的火把。它在被[[水]]冲毁、被[[活塞]]推动或失去支撑时同样会掉落。[[mcw:创造模式|创造模式]]的物品栏中没有熄灭的火把。

### 第二条命
{{main|死而复生}}

{{thumb|stage:enderman_shadow|末影人的身体化为黑色的灰尘，末影人出现在玩家身后|width=350}}

末影人在主世界受到玩家的致命伤害时，有概率倒下后出现在玩家身后：

{{Moon table|触发概率=pct config:enderman/shadow/chance}}

倒地的末影人在{{convert|config:second_life/still_ticks}}内静止不动，也不会受到伤害，随后身体化为黑色的灰尘。与此同时，末影人出现在玩家身后{{config:enderman/shadow/distance}}格处，面向玩家，[[mcw:生命值|生命值]]变为最大值的{{pct config:enderman/shadow/health}}。若玩家身后和两侧没有能够容纳末影人的空间，或这些位置被方块遮挡，则它出现在倒下的位置。

出现后，末影人发出低沉的叫声，{{convert|config:enderman/shadow/wait_ticks}}后开始攻击玩家；在此期间受到伤害时，它立即开始攻击。每只末影人只进行一次判定，物品和经验在其最终死亡时掉落。

## 音效

{{Sound table|空闲时随机播放=mob.endermen.idle 1.0 0.8–1.2|受伤=mob.endermen.hit 1.0 0.8–1.2|死亡=mob.endermen.death 1.0 0.8–1.2|被激怒=mob.endermen.scream 1.0 0.8–1.2|被玩家注视=mob.endermen.stare 1.0 1.0|瞬移=mob.enderman.portal 1.0 1.0|倒下=mob.endermen.death 1.0 1.0|出现在玩家身后=mob.endermen.idle 1.0 0.6|方块/光源熄灭=extinguish.candle 1.0 0.8|方块/光源重新点燃=fire.ignite 0.3 1.0}}

## 数据值

### ID

| 名称 | 命名空间ID | 本地化键名 |
|---|---|---|
| {{EntityLink|末影人}} | `minecraft:enderman` | `entity.enderman.name` |
| 末影人（在[[灭灯]]中静止不动时） | `resurge:shade` | `entity.resurge:shade.name` |
| 熄灭的火把 | `resurge:dead_torch` | `tile.torch.name` |

### 方块状态

熄灭的火把具有以下方块状态：

| 方块属性 | 默认值 | 接受值 | 描述 |
|---|---|---|---|
| `resurge:kind` | `"torch"` | `"torch"`<br>`"soul_torch"`<br>`"copper_torch"` | 熄灭前的火把种类。 |
| `resurge:side` | `"unknown"` | `"unknown"`<br>`"top"`<br>`"north"`<br>`"west"`<br>`"south"`<br>`"east"` | 支撑火把的方块所在的方向。`"unknown"`和`"top"`表示火把立在地面上。 |

## 历史

{{HistoryTable|0.4.0=末影人现在会使附近的火把、蜡烛和营火暂时熄灭。;;加入了熄灭的火把。;;末影人受到玩家的致命伤害时，现在可能出现在玩家身后。}}

## 你知道吗

- [[书籍]]《井下》的作者写道：“火把从里头往外灭。提灯不灭。”

## 画廊

{{gallery|mob:enderman=末影人|mob:enderman:fallen=倒地的末影人|block:resurge:dead_torch=熄灭的火把|height=160}}

## 参见

- [[灭灯]]
- {{MoonLink|血月}}
- [[死而复生]]

## 导航

{{Navbox|mobs}}
