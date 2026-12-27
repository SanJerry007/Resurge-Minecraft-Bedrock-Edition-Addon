---
title: 唤魔者
category: 实体, 敌对生物, 灾厄村民
alias: Evoker
brief: 召唤尖牙与恼鬼并唤醒同伴的灾厄村民
almanac: 倒下的同伴又站起来，是他在叫，先找到他。他举着双手的时候打中他，就断了。他带着不死图腾，倒下以后有时还会站起来。
---
{{vanilla page}}

{{Infobox entity|type=[[敌对生物]]
|images=施法:mob:evocation_illager;倒地:mob:evocation_illager:fallen
|damage={{slink||施法}}
|spawn=[[mcw:林地府邸|林地府邸]]<br>[[mcw:袭击|袭击]]
|second=使用[[#使用不死图腾|不死图腾]]}}

**唤魔者（Evoker）**是一种能够召唤[[mcw:唤魔者尖牙|尖牙]]和[[恼鬼]]的[[mcw:灾厄村民|灾厄村民]]。唤魔者会唤醒附近倒地的[[掠夺者]]和[[卫道士]]，受到[[mcw:伤害|致命伤害]]后可能使用[[不死图腾]]重新站起。

## 生成
{{main|mcw:林地府邸|mcw:袭击}}

{{thumb|stage:evocation_illager_mansion|林地府邸房间内的唤魔者和卫道士|width=300}}

唤魔者随林地府邸一同生成于部分房间内，此后不会再次生成。唤魔者还会参与袭击，自第5波开始出现，第7波中有1只骑乘[[劫掠兽]]。唤魔者不会自然消失。

与掠夺者和卫道士不同，唤魔者不会在[[行军]]中出现。

## 掉落物

{{DropTable}}

唤魔者在夜间被玩家杀死时还可能掉落1个[[月亮碎片]]。

### 经验值

唤魔者死亡时掉落{{xp|10}}[[mcw:经验|经验]]，无论是否被玩家杀死。

## 行为

### 唤醒同伴

{{thumb|stage:evocation_illager_raise|唤魔者举起双手，唤醒倒地的掠夺者|width=300}}

{{config:illager/evoker/range}}格内有存活的唤魔者时，受到致命伤害的[[掠夺者#第二条命|掠夺者]]和[[卫道士#被唤魔者唤醒|卫道士]]会倒在地上等待唤醒，在此期间不会受到伤害，也不会行动。唤魔者会唤醒其中符合以下条件的一只：

- 倒地的时间超过{{convert|config:second_life/still_ticks}}。
- 与唤魔者的距离小于{{config:illager/evoker/range}}格，且两者之间没有方块阻隔。
- 没有正在被其他唤魔者唤醒。

唤醒持续{{convert|config:illager/evoker/ritual_ticks}}。唤魔者停在原地，面向倒地的同伴举起双手，同伴身上不断扬起尘土。完成后，同伴重新站起，生命值为最大值的{{pct config:illager/evoker/raised_health}}，名称和装备保持不变。

唤魔者在唤醒期间受到任何来源的伤害时，唤醒中断，同伴仍然倒在地上。唤醒完成后，唤魔者需要经过{{config:illager/evoker/cooldown_seconds}}秒才能再次唤醒；若唤醒中断，则从原定完成的时刻开始计算，此后唤魔者可以再次唤醒同一只同伴。

若同伴在{{config:illager/evoker/fallen_seconds}}秒内没有被唤醒，或{{config:illager/evoker/range}}格内不再有存活的唤魔者，则倒地的同伴死亡。正在被唤醒的同伴不受该时间限制。每只同伴只能倒地等待一次，被唤醒后再次受到致命伤害时直接死亡。正在[[mcw:骑乘|骑乘]]其他生物，或四周没有足够空间躺下的同伴不会倒地等待。

唤魔者不会唤醒其他唤魔者、恼鬼或劫掠兽。与所有玩家相距超过48格的唤魔者不会唤醒同伴。

### 使用不死图腾
{{main|死而复生}}

{{thumb|stage:evocation_illager_totem|使用不死图腾后重新站起的唤魔者|width=300}}

唤魔者受到致命伤害时，有概率倒在地上，随后使用不死图腾重新站起：

{{Moon table|触发概率=pct config:illager/evoker/totem_chance}}

倒地的唤魔者在{{convert|config:second_life/still_ticks}}内静止不动，随后用{{convert|config:second_life/rise_ticks}}起身，在此期间不会受到伤害，也不会施法。起身后，唤魔者的生命值为最大值的{{pct config:illager/evoker/totem_health}}，身边扬起尘土，此后的行为与之前相同。每只唤魔者只进行一次判定。

唤魔者使用不死图腾后，死亡时仍会掉落1个不死图腾。

以下情况下，唤魔者不会使用不死图腾：

- 掉入[[mcw:虚空|虚空]]或被[[mcw:命令|命令]]杀死。
- 被主手持有[[割耳刀]]的玩家以[[mcw:近战攻击|近战攻击]]杀死。

### 施法

{{thumb|stage:evocation_illager_vex|唤魔者和它召唤的恼鬼|width=300}}

唤魔者没有近战攻击，通过施法进行攻击。施法时，唤魔者举起双臂，周围出现有颜色的[[mcw:粒子|粒子]]：

| 法术 | 条件 | 效果 | 冷却时间 |
|---|---|---|---|
| <span class="nowrap">环形尖牙</span> | 目标在3格以内 | 在自身周围召唤两圈尖牙，内圈5个，外圈8个 | 5秒 |
| <span class="nowrap">直线尖牙</span> | 目标在3格以外 | 向目标方向召唤一列16个尖牙 | 5秒 |
| <span class="nowrap">召唤恼鬼</span> | 16格内的恼鬼少于8只 | 在自身周围召唤3只恼鬼 | 17秒 |
| <span class="nowrap">绵羊变色</span> | 16格内有蓝色的[[mcw:绵羊|绵羊]] | 将其变为红色 | 5秒 |

唤魔者的攻击目标、反击规则以及对[[嘎枝]]的躲避与掠夺者相同，参见[[灾厄村民]]。除此之外，唤魔者会远离{{@:components/minecraft:behavior.avoid_mob_type/entity_types/0/max_dist}}格内的玩家，并在站立时转身面向能够看见的最近的玩家。

### 月亮活动
{{main|月亮活动}}

在[[血月]]的夜晚，[[mcw:主世界|主世界]]中的唤魔者获得持续至夜晚结束的[[抗性提升]]I效果，在[[日蚀]]的夜晚则获得[[速度]]I效果。

## 音效

{{Sound table|空闲时随机播放=mob.evocation_illager.ambient 1.0 0.8–1.2|施法=mob.evocation_illager.cast_spell 1.0 0.8–1.2|准备召唤尖牙=mob.evocation_illager.prepare_attack 1.0 0.8–1.2|准备召唤恼鬼=mob.evocation_illager.prepare_summon 1.0 0.8–1.2|准备使绵羊变色=mob.evocation_illager.prepare_wololo 1.0 0.8–1.2|在袭击中获胜=mob.evocation_illager.celebrate 1.0 0.8–1.2|受伤=mob.evocation_illager.hurt 1.0 0.8–1.2|死亡=mob.evocation_illager.death 1.0 0.8–1.2|开始唤醒同伴=mob.evocation_illager.prepare_wololo 2.0 0.7|完成唤醒同伴=mob.evocation_illager.cast_spell 1.5 0.7|倒地=mob.evocation_illager.death 1.0 1.0|起身=mob.evocation_illager.ambient 1.0 0.6|使用不死图腾=random.totem 1.0 0.6}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.3.0=唤魔者与僵尸族现在会互相主动攻击。;;将索敌范围由16格增加至32格。;;袭击中的唤魔者现在会攻击幼年村民。
|0.4.0=唤魔者现在会唤醒倒地的掠夺者和卫道士。;;唤魔者受到致命伤害后，现在可能使用不死图腾重新站起。}}

## 你知道吗

- 唤醒开始时的音效与唤魔者使绵羊变色时的音效相同，音高较低。
- 同伴被唤醒时发出的叫声与其空闲时的叫声相同，音高较低。

## 参见

- {{EntityLink|掠夺者}}
- {{EntityLink|卫道士}}
- {{EntityLink|恼鬼}}
- {{ItemLink|不死图腾}}

## 导航

{{Navbox|mobs}}
