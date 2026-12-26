---
title: 远古守卫者
category: 实体, 敌对生物
alias: Elder Guardian, 漩涡#漩涡
brief: 掀起漩涡卷来玩家并放电的水生敌对生物
almanac: 水里起了漩涡，它要把人卷过去，卷到跟前就放电。使劲往外游，或者躲到柱子后面，卷不动，也电不着。
---
{{vanilla page}}

{{about|守卫者的强化变种|普通的守卫者|守卫者}}

{{Infobox entity|type=[[敌对生物]]
|damage=**激光：**<br>{{AutoDmg|@:components/minecraft:attack/damage}}<br>**放电：**<br>{{hp|config:elder_guardian/shock/damage}}
|spawn=[[mcw:海底神殿|海底神殿]]}}

**远古守卫者（Elder Guardian）**是一种生成于[[mcw:海底神殿|海底神殿]]的水生[[敌对生物]]，是[[守卫者]]更强大的变种。远古守卫者会掀起[[#漩涡|漩涡]]，将玩家拉到身边并放电。

## 生成

{{thumb|stage:elder_guardian_size|远古守卫者（左）和守卫者（右）|width=300}}

每座海底神殿生成时包含3只远古守卫者，其中1只位于顶部的房间，另外2只分别位于两个侧翼。远古守卫者不会再次生成，也不会自然消失，但会在[[mcw:难度#和平|和平难度]]下被移除。

## 掉落物

{{DropTable}}

远古守卫者在夜间被玩家杀死时还可能掉落1个[[月亮碎片]]。

### 经验值

远古守卫者被玩家杀死时掉落{{xp|10}}[[mcw:经验|经验]]。

## 行为

### 漩涡

{{thumb|stage:elder_guardian_vortex|远古守卫者掀起漩涡，将玩家拉向自己|width=300}}

远古守卫者能够看见{{config:elder_guardian/range}}格内最近的玩家，且双方都位于[[水]]中时，远古守卫者会掀起**漩涡**。在此期间，远古守卫者悬停在原处，面向该玩家：

| 阶段 | 持续时间 | 效果 |
|---|---|---|
| 预兆 | {{convert|config:elder_guardian/warn_ticks}} | 远古守卫者发出低沉的叫声，6格内的气泡旋转着向它靠拢 |
| 吸引 | {{convert|config:elder_guardian/pull_ticks}} | {{config:elder_guardian/range}}格内位于水中的玩家被拉向远古守卫者 |
| 充能 | {{convert|config:elder_guardian/shock/warn_ticks}} | 吸引停止，远古守卫者向四周伸出长{{config:elder_guardian/shock/radius}}格的电弧 |
| 放电 | 瞬间 | {{config:elder_guardian/shock/radius}}格内位于水中的玩家受到{{hp|config:elder_guardian/shock/damage}}伤害 |

两次漩涡之间的间隔由[[月亮等级]]决定，从漩涡出现时开始计算：

{{Moon table|间隔（秒）=config:elder_guardian/every_seconds}}

以下玩家不会被漩涡吸引：

- 离开水的玩家。
- 与远古守卫者之间有方块阻隔的玩家。
- 距离远古守卫者不足2.5格的玩家。

漩涡的吸引力弱于玩家[[mcw:游泳|疾跑游泳]]的推力，因此玩家可以向外游出漩涡。对远古守卫者造成伤害不会使漩涡中断。远古守卫者死亡后，漩涡立即停止，也不会放电。

### 放电

{{thumb|stage:elder_guardian_shock|远古守卫者放电前向四周伸出电弧，石柱后方的玩家不会受到伤害|width=300}}

远古守卫者只会在漩涡结束时放电，与远古守卫者之间有方块阻隔的玩家不会受到伤害。远古守卫者和守卫者的放电有以下差别：

| | 远古守卫者 | 守卫者 |
|---|---|---|
| 触发条件 | 漩涡结束 | 受到[[mcw:伤害|致命伤害]] |
| 充能时间 | {{convert|config:elder_guardian/shock/warn_ticks}} | {{convert|config:guardian/shock/warn_ticks}} |
| 范围 | {{config:elder_guardian/shock/radius}}格 | {{config:guardian/shock/radius}}格 |
| 伤害 | {{hp|config:elder_guardian/shock/damage}} | {{hp|config:guardian/shock/damage}} |
| 放电之后 | 存活 | 死亡 |

远古守卫者没有[[死而复生|第二条命]]，也不会拉起[[电网]]。

### 攻击

远古守卫者会主动攻击{{@:components/minecraft:follow_range/value}}格内能够看见的玩家、[[鱿鱼]]、[[mcw:发光鱿鱼|发光鱿鱼]]和[[美西螈]]，通过[[mcw:远古守卫者#攻击|激光]]造成伤害，在普通难度下的基础伤害为{{hp|@:components/minecraft:attack/damage}}。以近战攻击伤害远古守卫者的生物会受到尖刺的反伤。玩家接近时，远古守卫者不会游开。

远古守卫者还会使50格内的玩家获得持续5分钟的[[挖掘疲劳]]III效果，不受方块阻隔的影响。

### 月亮活动
{{main|月亮活动}}

在[[血月]]和[[日蚀]]的夜晚，[[mcw:主世界|主世界]]中的远古守卫者获得持续至夜晚结束的[[速度]]I效果。

## 音效

{{Sound table|在水中空闲时随机播放=mob.elderguardian.idle 1.0 0.8–1.2|在陆地上空闲时随机播放=mob.guardian.land_idle 1.0 0.8–1.2|受伤=mob.elderguardian.hit 1.0 0.8–1.2|死亡=mob.elderguardian.death 1.0 0.8–1.2|在陆地上扑腾=mob.elderguardian.flop 1.0 1.0|给予挖掘疲劳效果=mob.elderguardian.curse 1.0 0.8–1.2|掀起漩涡=mob.elderguardian.idle 3.0 0.5|漩涡持续期间=bubble.downinside 3.0 0.7|放电前伸出电弧=conduit.short 2.0 0.7–1.5|放电=conduit.attack 3.0 0.7}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=远古守卫者现在会掀起漩涡，并在漩涡结束时放电。}}

## 你知道吗

- 漩涡出现时的叫声与远古守卫者空闲时的叫声相同，音高较低。

## 参见

- {{EntityLink|守卫者}}
- {{EntityLink|溺尸}}

## 导航

{{Navbox|mobs}}
