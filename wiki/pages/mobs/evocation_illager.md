---
title: 唤魔者
category: 实体, 敌对生物, 灾厄村民
alias: Evoker
brief: 召唤尖牙与恼鬼并唤回同伴的灾厄村民
almanac: 倒下的同伴又站起来，是他在叫，先找到他。他身上带着一个不死图腾，要放倒两次。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|damage={{slink||施法}}
|spawn=[[mcw:林地府邸|林地府邸]]<br>[[mcw:袭击|袭击]]<br>[[遭遇]]“行军”
|second=使用不死图腾，{{slink||使用不死图腾}}}}

**唤魔者（Evoker）**是一种能够召唤[[mcw:唤魔者尖牙|尖牙]]和[[恼鬼]]的[[mcw:灾厄村民|灾厄村民]]。唤魔者会将倒下的[[掠夺者]]和[[卫道士]]唤回，死亡时掉落[[不死图腾]]。

## 生成

### 自然生成

唤魔者在[[mcw:林地府邸|林地府邸]]生成时于部分房间内生成，此后不会再次生成。唤魔者还会参与[[mcw:袭击|袭击]]，有时骑乘[[劫掠兽]]。唤魔者不会自然消失。

### 遭遇
{{main|遭遇|头领}}

唤魔者是遭遇“行军”的[[头领]]之一，与劫掠兽一同带领掠夺者和卫道士。行军发生在白天的[[mcw:平原|平原]]、[[mcw:热带草原|热带草原]]、[[沙漠]]和[[mcw:针叶林|针叶林]]。

[[血月]]期间，唤魔者获得[[抗性提升]]I。

## 掉落物

{{DropTable}}

作为头领的唤魔者受到致命伤害时，掉落{{config:raid/captain_debris}}个[[月亮碎片]]，无论它是否进入第二条命。夜间被玩家杀死的唤魔者还有概率掉落1个月亮碎片。处于第二条命的唤魔者死亡时，可能掉落[[残魂]]，{{slink||使用不死图腾}}。

### 经验值

唤魔者死亡时掉落{{xp|10}}[[mcw:经验|经验]]。

## 行为

### 索敌

唤魔者会主动攻击32格内的以下目标：

| 目标 | 条件 |
|---|---|
| 玩家、[[村民]]和[[流浪商人]] | 无需看见目标 |
| [[铁傀儡]]、[[雪傀儡]]、[[守夜人]]和[[生物关系|僵尸族]] | 需要看见目标 |

受到攻击时，唤魔者会反击除灾厄村民以外的攻击者。唤魔者会远离8格内的玩家和[[嘎枝]]。

### 施法

唤魔者没有[[mcw:近战攻击|近战攻击]]，通过施法进行攻击。施法时，唤魔者举起双臂，周围出现有颜色的[[mcw:粒子|粒子]]：

| 法术 | 条件 | 效果 | 冷却时间 |
|---|---|---|---|
| <span class="nowrap">环形尖牙</span> | 目标在3格以内 | 在自身周围召唤两圈尖牙，内圈5个，外圈8个 | 5秒 |
| <span class="nowrap">直线尖牙</span> | 目标在3格以外 | 向目标方向召唤一列16个尖牙 | 5秒 |
| <span class="nowrap">召唤恼鬼</span> | 16格内的恼鬼少于8只 | 在自身周围召唤3只恼鬼 | 17秒 |
| <span class="nowrap">绵羊变色</span> | 16格内有蓝色的[[mcw:绵羊|绵羊]] | 将其变为红色 | 5秒 |

### 唤回同伴

{{thumb|stage:evocation_illager_recall|唤魔者唤回倒下的掠夺者}}

[[mcw:生存模式|生存模式]]或[[mcw:冒险模式|冒险模式]]的玩家位于唤魔者48格内时，唤魔者可以唤回死亡的掠夺者或卫道士。同伴需要满足以下条件：

- 死亡时间不超过{{config:illager/evoker/fallen_seconds}}秒。
- 死亡的位置距离唤魔者不超过{{config:illager/evoker/range}}格。
- 没有被唤回过。

唤回的过程持续{{convert|config:illager/evoker/ritual_ticks}}，在此期间唤魔者停留在原地，头顶出现紫色光点，同伴死亡的位置出现紫色光圈。完成后，该位置生成一只同种的灾厄村民，其生命值为最大生命值的一半。

唤魔者在此期间受到任何[[mcw:伤害|伤害]]时，唤回会中断，并发出熄灭的声音。中断后，该同伴无法再被唤回。

无论唤回完成还是中断，唤魔者都需要经过{{config:illager/evoker/cooldown_seconds}}秒才能再次唤回。每次只能唤回一只同伴，有多只时优先唤回最早死亡的一只。唤魔者不会唤回其他唤魔者、恼鬼或劫掠兽。

### 恼鬼的保护

唤魔者{{config:illager/evoker/guard_range}}格内有恼鬼时，不会受到[[mcw:弹射物|弹射物]]的伤害，伤害改为由其中一只恼鬼承受。近战攻击和[[mcw:爆炸|爆炸]]不受影响。具体机制见[[恼鬼]]。

唤魔者死亡后，它周围的恼鬼会随之消失。

### 使用不死图腾
{{main|死而复生}}

唤魔者受到致命伤害时，有概率使用一个不死图腾：

{{Moon table|使用不死图腾的概率=pct config:illager/evoker/totem_chance}}

使用后，唤魔者的[[mcw:生命值|生命值]]恢复至最大生命值的一半，并获得5秒的[[速度]]II。唤魔者的行为不发生其他变化，也不会在一段时间后自行死亡。每只唤魔者最多使用一次。

使用不死图腾不会影响唤魔者的掉落物，唤魔者再次死亡时仍会掉落1个不死图腾。

被[[断生之刃]]杀死的唤魔者不会使用不死图腾。

## 音效

{{Sound table|空闲时随机播放=mob.evocation_illager.ambient 1 0.8–1.2|施法=mob.evocation_illager.cast_spell 1 0.8–1.2|准备召唤尖牙=mob.evocation_illager.prepare_attack 1 0.8–1.2|准备召唤恼鬼=mob.evocation_illager.prepare_summon 1 0.8–1.2|准备使绵羊变色=mob.evocation_illager.prepare_wololo 1 0.8–1.2|在袭击中获胜=mob.evocation_illager.celebrate 1 0.8–1.2|受伤=mob.evocation_illager.hurt 1 0.8–1.2|死亡=mob.evocation_illager.death 1 0.8–1.2|开始唤回同伴=mob.evocation_illager.prepare_wololo 2 1|完成唤回同伴=mob.evocation_illager.cast_spell 2 1|唤回同伴被中断=random.fizz 1 1|使用不死图腾=random.totem 2 1}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.3.0=唤魔者与僵尸族现在会互相主动攻击。;;唤魔者的索敌范围现在为32格。;;唤魔者现在会攻击幼年村民。
|0.4.0=唤魔者现在会唤回死亡的掠夺者和卫道士。;;唤魔者附近的恼鬼现在会为其抵挡弹射物。;;唤魔者死亡时可能使用不死图腾。;;唤魔者现在会作为头领出现。}}

## 你知道吗

- 被唤回的灾厄村民是新生成的个体，不会保留原有的名称和装备。
- 唤回会受到任何来源的伤害影响，包括[[mcw:火|火]]和[[中毒]]造成的伤害。

## 画廊

{{gallery|mob:evocation_illager=唤魔者|stage:evocation_illager_recall=唤回掠夺者|stage:vex_guard=恼鬼保护唤魔者|stage:pillager_march=行军}}

## 参见

- {{EntityLink|恼鬼}}
- {{EntityLink|掠夺者}}
- {{EntityLink|卫道士}}
- {{ItemLink|不死图腾}}
- [[头领]]

## 导航

{{Navbox|mobs}}
