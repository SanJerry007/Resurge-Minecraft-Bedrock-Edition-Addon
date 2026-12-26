---
title: 挖掘
category: 生物机制, 游戏内容
alias: Dig, 背包#背包
brief: 僵尸类生物破坏方块以接近目标的机制
icon: item:minecraft:iron_pickaxe
---
{{for|怪物放置方块的机制|搭建}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

{{thumb|stage:dig_wall|正在破坏圆石墙的狂暴僵尸|width=300}}

**挖掘（Dig）**是指[[僵尸]]及其变种在追踪目标的途中逐步破坏[[mcw:方块|方块]]的机制，被破坏的部分方块会成为[[搭建]]的材料。

## 机制

### 可以挖掘的生物

| 形态 | 生物 | 硬度上限 | 速度倍率 |
|---|---|---|---|
| 普通形态 | {{EntityLink|僵尸}}<br>{{EntityLink|尸壳}}<br>{{EntityLink|极寒之噬}} | {{config:tiers/normal/max_hardness}} | {{config:tiers/normal/dig_speed}} |
| 狂暴形态 | {{EntityLink|狂暴僵尸}}<br>{{EntityLink|狂暴尸壳}}<br>{{EntityLink|狂暴极寒之噬}}<br>{{EntityLink|狂暴溺尸}} | {{config:tiers/raged/max_hardness}} | {{config:tiers/raged/dig_speed}} |

成年和幼年个体的挖掘能力相同。未狂暴的[[溺尸]]和[[僵尸村民]]不会挖掘。

以下情况下，这些生物不会挖掘：

- 当前的[[月亮等级]]为0，且该生物处于普通形态。
- 该生物位于[[水]]中，或正在[[mcw:骑乘|骑乘]]其他生物。
- 该生物具有[[mcw:缓慢|缓慢]]效果，包括处于[[逝者不休]]状态的个体。
- 游戏规则{{gamerule|mobGriefing}}为`false`。

### 触发

挖掘由追踪同一目标的生物共同进行，目标为{{config:squad/range}}格内最近的玩家、[[铁傀儡]]、[[雪傀儡]]或[[守夜人]]。[[村民]]不会引发挖掘。[[mcw:创造模式|创造模式]]和[[mcw:旁观模式|旁观模式]]的玩家、处于尸臭状态的玩家不会成为目标；对于普通形态，穿着全套[[尸皮套装]]的玩家也不会成为目标。

同行的生物中，距离目标最近的一只在{{config:squad/stuck_seconds}}秒内没有接近目标时，它们所在的[[蜂群小队]]会计算一条耗时最短的路线，路线上的方块由担任工兵的成员破坏。

挖掘在[[mcw:主世界|主世界]]、[[mcw:下界|下界]]和[[mcw:末地|末地]]中均相同。

### 挖掘范围

生物可以破坏中心距离自身{{config:dig/reach}}格以内的方块，距离从脚部上方1格处开始计算。目标位于下方时，生物会破坏脚下的方块并落入其中，因此屋顶同样会被破坏。

## 挖掘时间

破坏一个方块所需的时间只由方块的[[mcw:硬度|硬度]]和生物的速度倍率决定，与手持的物品无关：

时间（秒） = 硬度 × {{config:dig/seconds_per_hardness}} ÷ 速度倍率

其中硬度 × {{config:dig/seconds_per_hardness}}不足{{config:dig/min_seconds}}时按{{config:dig/min_seconds}}计算。以下是部分方块的挖掘时间，括号内为三只生物共同挖掘时的时间：

{{Dig table|dirt|sand|glass|sandstone|stone|oak_planks|cobblestone|deepslate|iron_door|obsidian}}

处于[[猎杀]]状态的生物，速度倍率变为原来的{{config:dig/hunt_speed}}倍。

### 共同挖掘

{{thumb|stage:dig_workers|共同破坏一个深板岩的三只狂暴生物}}

至多{{config:dig/workers}}只生物可以同时破坏一个方块，各自的进度累加。三只速度相同的生物共同挖掘时，所需的时间为一只的三分之一。

方块的破坏进度不会随生物的死亡或离开而重置，其他生物可以继续挖掘。5秒内没有生物挖掘时，进度清零。

挖掘期间，方块每0.3秒播放一次敲击的音效，并产生[[mcw:粒子|粒子]]。方块不会显示裂纹。

### 全服上限

全部维度中的怪物每秒至多共同破坏{{config:limits/digs_per_second}}个方块。达到上限时，已经完成的挖掘会推迟至下一秒生效。[[卫道士]]的劈砍和[[狂暴骷髅]]的充能计入同一上限。

## 无法破坏的方块

以下方块不会被挖掘：

- 硬度高于生物硬度上限的方块，例如[[黑曜石]]。
- 不可破坏的方块，例如[[基岩]]。
- 具有[[mcw:物品栏|物品栏]]的方块，包括[[箱子]]、[[木桶]]、[[熔炉]]、[[漏斗]]、[[发射器]]和[[潜影盒]]。
- 《[[复生]]》加入的方块，包括[[月石砖]]、[[守夜人的灯]]和[[墓碑]]。

[[水]]和[[熔岩]]不会被挖掘，也不会阻止挖掘。[[mcw:火把|火把]]、[[mcw:草丛|草丛]]等没有碰撞箱的方块不影响移动，因此不会被破坏。

## 背包

**背包**是可以挖掘的生物储存方块的空间。背包中的方块用于[[搭建]]，不会显示在生物手中，也不会因[[mcw:区块|区块]]卸载而丢失。

### 起始方块

普通形态生成时携带[[泥土]]，狂暴形态生成时携带[[圆石]]，数量由生成时的[[月亮等级]]决定。背包容量由当前的月亮等级决定：

{{Moon table|普通形态的起始方块=config:tiers/normal/start_blocks|普通形态的背包容量=config:tiers/normal/bag_size|狂暴形态的起始方块=config:tiers/raged/start_blocks|狂暴形态的背包容量=config:tiers/raged/bag_size}}

使用过[[祭石]]的玩家在{{config:items/ritual_stone/hunted_minutes}}分钟内被追踪时，背包容量按满月计算。

### 收集

被破坏的完整方块会进入背包，不掉落物品。[[mcw:楼梯|楼梯]]、[[mcw:台阶|台阶]]、[[mcw:门|门]]和[[玻璃板]]等不完整的方块，以及背包已满时破坏的方块，会正常掉落。以下方块进入背包时会改变：

| 被破坏的方块 | 进入背包的方块 |
|---|---|
| {{BlockLink|石头}} | {{BlockLink|圆石}} |
| {{BlockLink|深板岩}} | {{BlockLink|深板岩圆石}} |
| {{BlockLink|草方块}}<br>[[mcw:菌丝体|菌丝体]]<br>[[灰化土]] | {{BlockLink|泥土}} |

破坏[[竹子]]或[[仙人掌]]时，该方块及其上方的整株植物一并消失，不会掉落物品，也不会进入背包。

### 死亡掉落

正在追踪目标的生物死亡时，背包中的每种方块掉落{{pct config:death_drop}}，结果四舍五入，每种至多64个。没有追踪目标的生物死亡时不会掉落背包中的方块。

## 其他生物

以下生物通过各自的方式破坏方块，不使用背包：

| 生物 | 条件 | 可以破坏的方块 |
|---|---|---|
| {{EntityLink|卫道士}} | {{config:illager/vindicator/range}}格内有无法看见的玩家 | 适合用[[mcw:斧|斧]]破坏、硬度不超过{{config:illager/vindicator/max_hardness}}的方块，速度倍率为{{config:illager/vindicator/dig_speed}} |
| {{EntityLink|狂暴骷髅}} | 处于充能状态，且视线被遮挡 | {{config:raged_skeleton/dig_reach}}格内硬度不超过{{config:tiers/raged/max_hardness}}的方块，速度倍率为{{config:tiers/raged/dig_speed}} |
| {{EntityLink|苦力怕}} | {{config:creeper/breach_distance}}格内有被墙壁阻隔的玩家 | 爆炸范围内的方块 |
| {{EntityLink|末影人}} | 月亮等级不低于{{config:enderman/steal/level}}，且玩家位于遮蔽物之后 | {{config:enderman/steal/reach}}格内硬度不超过{{config:enderman/steal/hardness}}的方块，每{{config:enderman/steal/every_seconds}}秒至多一个 |
| {{EntityLink|劫掠兽}} | 正在冲撞 | 硬度不超过{{config:ravager/max_hardness}}的方块 |
| {{EntityLink|蠹虫}} | 正在钻地 | 不破坏方块，但可以穿过硬度不超过{{config:silverfish/hardness}}的石质方块 |

被卫道士和狂暴骷髅破坏的方块会正常掉落。

## 方块列表

下表列出了各种方块被一只生物破坏所需的时间：

{{Hardness table}}

## 历史

{{HistoryTable|0.2.9=[[狂暴骷髅]]充能后现在可以破坏方块。
|0.3.0=狂暴生物在水中猎杀时不再破坏方块。
|0.4.0=加入了按硬度计算时间的挖掘，代替原有的在猎杀期间瞬间破坏方块。;;未狂暴的僵尸、尸壳和极寒之噬现在可以挖掘。;;加入了背包。;;竹子和仙人掌改为按硬度破坏。}}

## 你知道吗

- [[被虫蚀的石头]]的硬度为0.75，低于[[石头]]的1.5，因此普通形态可以破坏前者而无法破坏后者。
- 狂暴形态可以破坏深板岩，但由此得到的深板岩圆石硬度为3.5，放置后狂暴形态无法再次破坏。

## 画廊

{{gallery|stage:dig_roof=破坏屋顶的狂暴僵尸|stage:dig_vindicator=劈开木墙的卫道士|height=150}}

## 参见

- {{MoonLink|血月}}
- {{EntityLink|卫道士}}
- [[搭建]]
- [[蜂群小队]]
- [[猎杀]]

## 导航

{{Navbox|features}}
