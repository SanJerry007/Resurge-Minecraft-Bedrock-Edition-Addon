---
title: 死而复生
category: 生物机制, 游戏内容
alias: Rebirth, 第二条命, 逝者不休, 死门, 冰封
brief: 怪物受到致命伤害时不死亡的机制
icon: item:resurge:ear_knife
---
{{for|僵尸和骷髅狂暴的其他原因|狂暴}}

**死而复生（Rebirth）**是指怪物受到[[mcw:伤害|致命伤害]]时不[[mcw:死亡|死亡]]，而是以另一种状态继续行动的机制。

## 机制

### 触发

怪物受到致命伤害时，游戏会进行一次判定。若判定成功，则该次伤害不生效，怪物的[[mcw:生命值|生命值]]保持在受到伤害之前的数值，并进入第二条命。每只怪物只进行一次判定。

以下情况不会进行判定，怪物会直接死亡：

- 怪物掉入[[mcw:虚空|虚空]]，或被[[mcw:命令|命令]]杀死。
- 玩家手持[[断生之刃]]，以[[mcw:近战攻击|近战攻击]]造成致命伤害。
- [[蠹虫]]脚下的方块不是石质方块。
- [[远古守卫者]]半径{{config:elder_guardian/devour_range}}格内没有[[守卫者]]。

### 概率

判定成功的概率由[[月亮等级]]决定：

{{Moon table|僵尸、尸壳、极寒之噬、溺尸、骷髅=pct config:rebirth/chance
|流浪者、沼骸、焦骷髅=pct config:archer/last/chance
|苦力怕=pct config:creeper/last_fuse_chance
|蜘蛛、洞穴蜘蛛=pct config:spider/burst_chance
|末影人=pct config:enderman/echo_chance
|末影螨=pct config:endermite/rift_chance
|女巫=pct config:witch/bats_chance
|幻翼=pct config:phantom/dive_chance
|蠹虫=pct config:silverfish/dive_chance
|旋风人=pct config:breeze/storm_chance
|守卫者=pct config:guardian/shock_chance
|远古守卫者=pct config:elder_guardian/devour_chance
|卫道士=pct config:illager/vindicator/berserk_chance
|唤魔者=pct config:illager/evoker/totem_chance
|劫掠兽=pct config:ravager/last_chance}}

在[[魂月]]期间，判定必定成功。

[[蜘蛛]]和[[洞穴蜘蛛]]的判定在死亡之后进行，因此被命令杀死时仍会生成[[小蜘蛛]]。

## 第二条命

### 狂暴
{{main|狂暴}}

{{thumb|stage:zombie_undying|处于逝者不休状态的僵尸}}

[[僵尸]]、[[尸壳]]、[[溺尸]]和[[骷髅]]的判定成功后，有{{pct config:rebirth/rage_share}}的概率转化为对应的狂暴生物，其余情况下进入逝者不休或死门状态。

### 逝者不休

**逝者不休（Undying）**是僵尸、尸壳和溺尸的一种状态。进入该状态的生物获得{{effects zombie:events/resurge:undying/queue_command/command}}，每{{zombie:component_groups/resurge:send_event/minecraft:damage_over_time/time_between_hurt}}秒受到{{hp|zombie:component_groups/resurge:send_event/minecraft:damage_over_time/damage_per_hurt}}伤害，直至死亡。

在此期间，该生物会不断向半径{{zombie:component_groups/resurge:send_event/minecraft:behavior.send_event/event_choices/0/max_activation_range}}格内未狂暴的僵尸类生物发出信号，每次信号使目标有{{weight zombie:events/resurge:random_rage/randomize 1}}的概率狂暴。

### 死门

{{thumb|stage:skeleton_deaths_door|处于死门状态的骷髅}}

**死门（Death's Door）**是骷髅的一种状态。进入该状态的骷髅获得{{effects skeleton:events/resurge:undying/sequence/2/queue_command/command}}，持弓时每次射击的间隔缩短至{{skeleton:component_groups/resurge:death_door_ranged_mode/minecraft:behavior.ranged_attack/attack_interval}}秒，每{{skeleton:component_groups/resurge:death_door_property/minecraft:damage_over_time/time_between_hurt}}秒受到{{hp|skeleton:component_groups/resurge:death_door_property/minecraft:damage_over_time/damage_per_hurt}}伤害，直至死亡。在此期间攻击该骷髅的生物会受到{{hp|config:death_door_reflect}}伤害。

### 冰封

{{thumb|stage:rebirth_seal|封在冰中的极寒之噬}}

[[极寒之噬]]的判定成功后，会将自身封入两块[[浮冰]]中，持续{{config:frostbite/seal_seconds}}秒。在此期间，极寒之噬免疫伤害。持续时间结束时，极寒之噬破冰而出，转化为[[狂暴极寒之噬]]，并使半径{{config:frostbite/shatter_radius}}格内的玩家受到{{config:frostbite/shatter_seconds}}秒的[[mcw:冰冻（状态效果）|霜冻]]II效果。

若任意一块浮冰在此期间被破坏，则极寒之噬死亡。浮冰由玩家破坏时，极寒之噬视为被该玩家杀死。

当游戏规则{{gamerule|mobGriefing}}为`false`，或所在位置无法放置浮冰时，极寒之噬会直接转化为狂暴极寒之噬。

### 其他生物

| 生物 | 第二条命 | 结果 |
|---|---|---|
| {{EntityLink|苦力怕}} | 生命值变为1，并立即点燃自身 | 爆炸 |
| {{EntityLink|蜘蛛}}、{{EntityLink|洞穴蜘蛛}} | 生成1至5只小蜘蛛，数量随月亮等级增加 | 死亡 |
| {{EntityLink|流浪者}} | {{ticks config:archer/last/warn_ticks}}秒后使半径{{config:archer/last/radius}}格内的玩家获得缓慢IV（5秒），并造成{{hp|config:archer/last/frost_damage}}冰冻伤害 | 死亡 |
| {{EntityLink|沼骸}} | {{ticks config:archer/last/warn_ticks}}秒后使半径{{config:archer/last/radius}}格内的玩家获得中毒II（8秒） | 死亡 |
| {{EntityLink|焦骷髅}} | 生命值变为最大值的50%，{{ticks config:archer/last/warn_ticks}}秒后使半径{{config:archer/last/radius}}格内的玩家失明3秒，并移动至约9格外 | 存活 |
| {{EntityLink|末影人}} | 生命值变为最大值的50%，瞬移至约10格外，并在原处生成一只末影螨 | 存活 |
| {{EntityLink|末影螨}} | 形成裂隙，{{ticks config:endermite/rift_ticks}}秒后将半径{{config:endermite/rift_radius}}格内的玩家传送至约{{config:endermite/throw_distance}}格外 | 死亡 |
| {{EntityLink|女巫}} | 化为{{config:witch/bats}}只[[蝙蝠]]，其中一只为真身；{{config:witch/bats_seconds}}秒后真身恢复为女巫，拥有最大生命值的50% | 存活 |
| {{EntityLink|幻翼}} | 在{{ticks config:phantom/dive_ticks}}秒内俯冲至48格内最近的玩家处并爆炸，不破坏方块 | 死亡 |
| {{EntityLink|卫道士}} | 生命值变为最大值的{{pct config:illager/vindicator/berserk_health}}，获得力量I和速度II，并攻击所有生物，持续{{config:illager/vindicator/berserk_seconds}}秒 | 死亡 |
| {{EntityLink|唤魔者}} | 生命值变为最大值的50%，并获得速度II（5秒） | 存活 |
| {{EntityLink|劫掠兽}} | 生命值变为1，向32格内最近的玩家冲撞一次 | 死亡 |
| {{EntityLink|守卫者}} | {{ticks config:guardian/shock/warn_ticks}}秒后放电，对半径{{config:guardian/shock/radius}}格内处于水中的玩家造成{{hp|config:guardian/shock/damage}}伤害 | 死亡 |
| {{EntityLink|远古守卫者}} | 吞噬半径{{config:elder_guardian/devour_range}}格内的守卫者，生命值变为最大值的{{pct config:elder_guardian/devour_heal}}乘以吞噬的数量，不超过最大值 | 存活 |
| {{EntityLink|蠹虫}} | 钻入脚下的方块，{{ticks config:silverfish/dive_ticks}}秒后以全部生命值出现 | 存活 |
| {{EntityLink|旋风人}} | 形成持续{{ticks config:breeze/storm/ticks}}秒的旋风，吸引{{config:breeze/storm/pull_range}}格内的玩家，结束时将{{config:breeze/storm/radius}}格内的玩家抛起 | 死亡 |

## 残魂
{{main|残魂}}

处于第二条命的怪物死亡时，若半径{{config:soul/range}}格内有玩家，则有{{pct config:soul/chance}}的概率掉落1个残魂，魂月期间必定掉落。[[蜘蛛]]的残魂由其中一只[[小蜘蛛]]掉落。因[[mcw:爆炸|爆炸]]而消失的[[苦力怕]]不会掉落残魂。

[[狂暴]]生物死亡时按相同的规则掉落残魂，但因满月或血月转化的狂暴生物除外。

## 历史

{{HistoryTable|0.3.0=僵尸、尸壳、溺尸和骷髅的狂暴判定由受到攻击时改为受到致命伤害时。;;加入了逝者不休和死门，代替原有的呐喊。
|0.3.2=将逝者不休和死门的抗性提升等级由III提高至IV。;;将死门造成的持续伤害由每0.5秒2点降低至每0.8秒1点。
|0.4.0=极寒之噬、流浪者、沼骸、焦骷髅、苦力怕、蜘蛛等更多怪物现在拥有第二条命。;;加入了残魂。}}

## 你知道吗

- 逝者不休和死门的抗性提升等级相同，但前者使生物移动得更慢，后者使生物移动得更快。

## 画廊

{{gallery|stage:spider_burst=由蜘蛛生成的小蜘蛛|stage:stray_burst=即将释放寒气的流浪者|stage:rebirth_bats=由女巫化成的蝙蝠|stage:rebirth_rift=末影螨形成的裂隙|stage:rebirth_devour=吞噬守卫者的远古守卫者|stage:silverfish_dive=钻入石头的蠹虫|height=170}}

## 参见

- {{MoonLink|血月}}
- {{MoonLink|魂月}}
- {{ItemLink|断生之刃}}

## 导航

{{Navbox|features}}
