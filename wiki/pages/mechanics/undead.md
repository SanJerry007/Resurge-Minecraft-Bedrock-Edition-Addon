---
title: 亡灵生物
category: 生物机制, 游戏内容
alias: Undead
brief: 附加包中亡灵生物的共同特征
icon: item:minecraft:rotten_flesh
---
{{vanilla page}}

**亡灵生物（Undead）**是一种[[mcw:生物族群|生物族群]]，包括[[僵尸]]、[[骷髅]]及其变种。在附加包中，多数亡灵生物可以[[死而复生]]，部分会在[[满月]]和[[血月]]的夜晚[[狂暴]]。

## 生物列表

{{thumb|stage:undead_kinds|八种未狂暴的亡灵生物|width=340}}

以下亡灵生物的行为或属性被附加包修改，或由附加包加入：

{{Family list|undead}}

[[凋灵]]、[[凋灵骷髅]]、[[僵尸猪灵]]和[[僵尸疣猪兽]]等原版亡灵生物没有被附加包修改。[[守夜人]]具有骷髅的外形，但平时不属于亡灵生物，只有在被玩家激怒后才成为亡灵生物。

## 特征

### 原版特征

亡灵生物具有以下来自原版的特征：

- 被[[瞬间伤害]]治疗，被[[瞬间治疗]]伤害。
- 免疫[[中毒]]和[[生命恢复]]效果。
- 被带有[[mcw:亡灵杀手|亡灵杀手]]魔咒的武器攻击时，受到额外伤害。
- 不会[[mcw:溺水|溺水]]。

### 阳光下着火

部分亡灵生物在白天暴露于阳光下时会[[mcw:着火|着火]]，[[狂暴]]生物均不会因阳光着火：

{{wikitable|center}}
| 亡灵生物 | 是否在阳光下着火 |
|---|---|
| {{EntityLink|僵尸}} | {{tc|yes}} |
| {{EntityLink|极寒之噬}} | {{tc|yes}} |
| {{EntityLink|僵尸骑士}}（僵尸马） | {{tc|yes}} |
| {{EntityLink|骷髅}} | {{tc|yes}} |
| {{EntityLink|流浪者}} | {{tc|yes}} |
| {{EntityLink|沼骸}} | {{tc|yes}} |
| {{EntityLink|幻翼}} | {{tc|yes}} |
| {{EntityLink|尸壳}} | {{tc|no}} |
| {{EntityLink|溺尸}} | {{tc|no}} |
| {{EntityLink|僵尸村民}} | {{tc|no}} |
| {{EntityLink|焦骷髅}} | {{tc|no}} |
| {{EntityLink|骷髅骑兵}}（骷髅马） | {{tc|no}} |
| 狂暴生物 | {{tc|no}} |

原版中的溺尸和僵尸村民会在阳光下着火，在附加包中则不会。

### 死而复生
{{main|死而复生}}

僵尸、尸壳、溺尸、极寒之噬、骷髅、流浪者、沼骸、焦骷髅和幻翼受到[[mcw:伤害|致命伤害]]时，有概率不立即死亡，而是进入第二条命。概率由[[月亮等级]]决定：

{{Moon table|僵尸、尸壳、溺尸、极寒之噬、骷髅=pct config:rebirth/chance|流浪者、沼骸、焦骷髅=pct config:archer/last/chance|幻翼=pct config:phantom/dive_chance}}

[[魂月]]期间，这些生物必定进入第二条命。处于第二条命的亡灵生物死亡时，可能掉落[[残魂]]。

### 狂暴
{{main|狂暴}}

僵尸、尸壳、极寒之噬、溺尸和骷髅可以转化为对应的狂暴生物。在满月和血月的夜晚，这五种生物会在{{config:moon_rage_seconds}}秒内陆续狂暴，并在天亮后恢复。

### 呼唤同类

{{thumb|stage:zombie_night|夜晚聚集的僵尸}}

僵尸、尸壳、极寒之噬、溺尸、骷髅、[[僵尸村民]]和所有狂暴生物受到玩家攻击后，半径{{skeleton:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的同类会将该玩家视为目标。被其他生物攻击时不会呼唤同类。

## 与其他生物的关系
{{main|生物关系}}

### 女巫

{{thumb|stage:undead_witch|治疗亡灵生物的女巫}}

[[女巫]]会支援{{config:witch/range}}格内可以看见的亡灵生物，每{{config:witch/every_seconds}}秒投掷一瓶药水，影响落点{{config:witch/splash}}格内的所有亡灵生物：

- 有亡灵生物的[[mcw:生命值|生命值]]低于最大值的{{pct config:witch/heal_below}}时，女巫投掷疗伤药，恢复{{hp|config:witch/heal}}生命值。
- 没有亡灵生物受伤，月亮等级不低于{{config:witch/fury_level}}，且附近有至少3只亡灵生物时，女巫投掷狂躁药，给予[[力量]]I和[[速度]]II，持续{{config:witch/fury_seconds}}秒。

### 苦力怕

{{thumb|stage:creeper_retreat|从被点燃的苦力怕旁退开的亡灵生物}}

[[苦力怕]]被点燃后，半径{{config:creeper/retreat}}格内的亡灵生物会向远离它的方向退开。

### 玩家

处于尸臭状态的玩家不会被僵尸类生物视为目标，穿着全套[[尸皮套装]]的玩家不会被未狂暴的僵尸类生物视为目标，参见[[尸皮]]。骷髅类生物不受两者影响。

玩家使用[[祭石]]提高生命值上限后的{{config:items/ritual_stone/hunted_minutes}}分钟内，追赶该玩家的僵尸会按满月的水平组成[[蜂群小队]]。

[[守夜人之弓]]在夜间射出的箭对亡灵生物造成额外伤害，并给予[[缓慢]]II，持续{{config:items/night_watcher/slow_seconds}}秒：

{{Moon table|额外伤害=config:items/night_watcher/bonus_damage}}

## 历史

{{HistoryTable|0.1.0=修改了僵尸、尸壳和溺尸的属性、生成规则和掉落物。
|0.1.1=加入了狂暴僵尸，僵尸现在会在满月时狂暴。
|0.3.0=僵尸、尸壳、溺尸和骷髅现在会在受到致命伤害时复生。
|0.4.0=更多亡灵生物现在可以死而复生。;;女巫现在会治疗和强化亡灵生物。;;亡灵生物现在会远离被点燃的苦力怕。;;亡灵生物现在只在受到玩家攻击时呼唤20格内的同类。}}

## 画廊

{{gallery|mob:zombie_raged=狂暴僵尸|mob:skeleton_raged=狂暴骷髅|mob:zombie_horse=僵尸马|mob:phantom=幻翼|height=150}}

## 参见

- [[生物关系]]
- [[死而复生]]
- [[狂暴]]
- [[墓地]]

## 导航

{{Navbox|features}}
