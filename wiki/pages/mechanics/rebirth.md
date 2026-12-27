---
title: 死而复生
category: 生物机制, 游戏内容
alias: Rebirth, 第二条命, 逝者不休#逝者不休, 死门#死门, 冰封#冰封
brief: 怪物受到致命伤害时有概率不死亡的机制
icon: item:resurge:ear_knife
---
{{for|生物转化为狂暴形态的其他方式|狂暴}}

{{thumb|stage:rebirth_fallen|受到致命伤害后倒地的僵尸、骷髅、苦力怕和蜘蛛|width=330}}

**死而复生（Rebirth）**是部分[[mcw:怪物|怪物]]受到[[mcw:伤害|致命伤害]]时有概率不[[mcw:死亡|死亡]]，而是重新起身或以其他形式继续行动的机制。触发后的阶段称为怪物的**第二条命**。

## 触发

### 判定

怪物受到致命伤害时会进行一次判定。判定成功时，该次伤害不生效，怪物的[[mcw:生命值|生命值]]保持不变，并进入第二条命；判定失败时，怪物死亡。每只怪物只进行一次判定，再次受到致命伤害时必定死亡。

以下情况下不会进行判定，怪物直接死亡：

- 怪物掉入[[mcw:虚空|虚空]]，或被[[mcw:命令|命令]]杀死。
- 怪物是[[头领]]。头领的坐骑不受此限制。
- 怪物是来袭者，因头领全部死亡或天亮而倒下。

部分生物还需要满足额外的条件，不满足时同样直接死亡：

| 生物 | 条件 |
|---|---|
| {{EntityLink|末影人}} | 位于[[mcw:主世界|主世界]]，且致命伤害由玩家造成 |
| {{EntityLink|幻翼}} | 上方没有方块遮挡 |
| {{EntityLink|守卫者}} | 位于[[水]]中 |
| {{EntityLink|蠹虫}} | 脚下的方块适合使用[[mcw:镐|镐]]破坏，且[[mcw:硬度|硬度]]不超过{{config:silverfish/hardness}} |

### 割耳刀
{{main|割耳刀}}

{{thumb|stage:ear_knife_cut|玩家使用割耳刀攻击僵尸|width=280}}

玩家主手持有割耳刀，以[[mcw:近战攻击|近战攻击]]造成致命伤害时，怪物直接死亡，不会触发死而复生，也不会倒地等待[[唤魔者]]唤醒。

### 概率

判定成功的概率取决于生物的种类和当时的[[月亮等级]]：

{{Moon table|僵尸、尸壳、极寒之噬、溺尸、骷髅=pct config:rebirth/chance
|流浪者、沼骸、焦骷髅=pct config:archer/burst/chance
|苦力怕=pct config:creeper/last_fuse_chance
|蜘蛛、洞穴蜘蛛=pct config:spider/burst_chance
|末影人=pct config:enderman/shadow/chance
|女巫=pct config:witch/bats_chance
|幻翼=pct config:phantom/crash/chance
|蠹虫=pct config:silverfish/dive_chance
|旋风人=pct config:breeze/storm_chance
|守卫者=pct config:guardian/shock_chance
|劫掠兽=pct config:ravager/last_chance
|卫道士=pct config:illager/vindicator/berserk_chance
|唤魔者=pct config:illager/evoker/totem_chance}}

月亮等级为0时，所有怪物都不会触发死而复生。

## 倒地

{{thumb|stage:rebirth_rise|倒地的僵尸起身，并转化为狂暴僵尸|width=300}}

多数怪物在判定成功后发出死亡时的叫声并倒在地上，身体落地时发出闷响，扬起少量灰尘。倒地的怪物在{{convert|config:second_life/still_ticks}}内静止不动，不会受到伤害，也不会造成伤害。身后没有足够的空间时，怪物先转向能够躺下的一侧再倒下；位于浅水中的怪物倒在水底。四周都没有足够的空间，或者正在[[mcw:骑乘|骑乘]]其他生物时，怪物停在原处，上身前倾并垂下头，静止的时间相同。位于深水中的怪物同样如此，并逐渐沉向水底。骑在倒地的怪物身上的生物会掉下来。[[僵尸]]、[[尸壳]]或[[溺尸]]正在转化为其他亡灵时倒地，转化随之中止。

静止结束后的表现取决于生物的种类：

| 表现 | 生物 |
|---|---|
| 用{{convert|config:second_life/rise_ticks}}起身，并发出低沉的叫声。起身的过程中仍不会受到伤害 | {{EntityLink|僵尸}}、{{EntityLink|尸壳}}、{{EntityLink|溺尸}}、{{EntityLink|骷髅}}、{{EntityLink|卫道士}}、{{EntityLink|唤魔者}} |
| 不再起身，静止结束后直接开始第二条命 | {{EntityLink|流浪者}}、{{EntityLink|沼骸}}、{{EntityLink|焦骷髅}}、{{EntityLink|苦力怕}}、{{EntityLink|蜘蛛}}、{{EntityLink|洞穴蜘蛛}}、{{EntityLink|末影人}}、{{EntityLink|女巫}} |
| 不会倒地，立即开始第二条命 | {{EntityLink|极寒之噬}}、{{EntityLink|幻翼}}、{{EntityLink|蠹虫}}、{{EntityLink|旋风人}}、{{EntityLink|守卫者}}、{{EntityLink|劫掠兽}} |

## 第二条命

下表列出了各种生物的第二条命，表中的范围均以该生物为中心：

| 生物 | 表现 | 期间能否受到伤害 | 结果 |
|---|---|---|---|
| {{EntityLink|僵尸}}<br>{{EntityLink|尸壳}}<br>{{EntityLink|溺尸}} | {{pct config:rebirth/rage_share}}的概率转化为[[狂暴]]生物，其余情况下进入[[#逝者不休|逝者不休]]状态 | {{tc|yes|能}} | 继续行动 |
| {{EntityLink|骷髅}} | {{pct config:rebirth/rage_share}}的概率转化为[[狂暴骷髅]]，其余情况下进入[[#死门|死门]]状态 | {{tc|yes|能}} | 继续行动 |
| {{EntityLink|极寒之噬}} | 将自身[[#冰封|封入浮冰]]，持续{{config:frostbite/seal_seconds}}秒 | {{tc|no|不能}} | 转化为[[狂暴极寒之噬]] |
| {{EntityLink|流浪者}} | {{ticks config:archer/burst/warn_ticks}}秒后释放寒霜，对半径{{config:archer/burst/radius}}格内的玩家造成{{hp|config:archer/burst/frost_damage}}伤害，并使其获得{{config:archer/burst/frost_seconds}}秒的[[缓慢]]IV | {{tc|no|不能}} | 死亡 |
| {{EntityLink|沼骸}} | {{ticks config:archer/burst/warn_ticks}}秒后散播孢子，使半径{{config:archer/burst/radius}}格内的玩家获得{{config:archer/burst/spore_seconds}}秒的[[中毒]]I | {{tc|no|不能}} | 死亡 |
| {{EntityLink|焦骷髅}} | {{ticks config:archer/burst/warn_ticks}}秒后扬起沙尘，使半径{{config:archer/burst/radius}}格内的玩家获得{{config:archer/burst/sand_seconds}}秒的[[失明]] | {{tc|no|不能}} | 死亡 |
| {{EntityLink|苦力怕}} | 生命值变为{{hp|1}}，在原地点燃自身，{{creeper:component_groups/minecraft:forced_exploding/minecraft:explode/fuse_length}}秒后爆炸 | {{tc|yes|能}} | 爆炸 |
| {{EntityLink|蜘蛛}}<br>{{EntityLink|洞穴蜘蛛}} | 体内钻出{{config:spider/spiderlings/1}}至{{config:spider/spiderlings/5}}只[[小蜘蛛]]，数量随月亮等级增加 | {{tc|no|不能}} | 死亡 |
| {{EntityLink|末影人}} | 身体化为黑色的灰尘，末影人出现在玩家身后{{config:enderman/shadow/distance}}格处，生命值变为最大值的{{pct config:enderman/shadow/health}} | {{tc|yes|能}} | 继续行动 |
| {{EntityLink|女巫}} | 化为{{config:witch/bats}}只[[蝙蝠]]，{{config:witch/bats_seconds}}秒后重新出现，生命值变为最大值的{{pct config:witch/bats_health}} | {{tc|partial|杀死作为真身的蝙蝠会使女巫死亡}} | 继续行动 |
| {{EntityLink|幻翼}} | 升入空中，再砸向{{config:phantom/crash/range}}格内最近的玩家，对落点半径{{config:phantom/crash/radius}}格内的玩家造成{{hp|config:phantom/crash/damage}}伤害 | {{tc|yes|能}} | 死亡 |
| {{EntityLink|蠹虫}} | 恢复全部生命值并钻入脚下的方块，{{ticks config:silverfish/dive_ticks}}秒后从原处钻出 | {{tc|partial|破坏该方块或堵住出口会使蠹虫死亡}} | 继续行动 |
| {{EntityLink|旋风人}} | 生命值变为{{hp|1}}，化为旋风，{{ticks config:breeze/storm/warn_ticks}}秒后将{{config:breeze/storm/range}}格内的玩家和生物拉向中心，持续{{ticks config:breeze/storm/ticks}}秒 | {{tc|yes|能}} | 死亡 |
| {{EntityLink|守卫者}} | {{ticks config:guardian/shock/warn_ticks}}秒后放电，对半径{{config:guardian/shock/radius}}格内位于水中、没有被方块阻隔的玩家造成{{hp|config:guardian/shock/damage}}伤害 | {{tc|no|不能}} | 死亡 |
| {{EntityLink|劫掠兽}} | 生命值变为{{hp|1}}，向32格内最近的玩家再次冲撞，附近没有玩家时立即死亡 | {{tc|yes|能}} | 死亡 |
| {{EntityLink|卫道士}} | 生命值变为最大值的{{pct config:illager/vindicator/berserk_health}}，获得[[力量]]I和[[速度]]II，生命值在{{config:illager/vindicator/berserk_seconds}}秒内耗尽 | {{tc|yes|能}} | 死亡 |
| {{EntityLink|唤魔者}} | 使用一个[[不死图腾]]，生命值变为最大值的{{pct config:illager/evoker/totem_health}} | {{tc|yes|能}} | 继续行动 |

怪物进入第二条命时不会掉落物品和[[mcw:经验|经验]]，直到最终死亡。以死亡告终的第二条命结束时，怪物视为被当初造成致命伤害的生物杀死，[[mcw:战利品表|战利品]]和经验正常掉落。

### 逝者不休

{{thumb|stage:zombie_undying|处于逝者不休状态的僵尸使附近的同类接连狂暴|width=300}}

**逝者不休（Undying）**是僵尸、尸壳和溺尸起身后的一种状态。处于该状态的生物站在原地，注视目标，反复仰头发出呻吟，每次呻吟使半径{{zombie:component_groups/resurge:send_event/minecraft:behavior.send_event/event_choices/0/max_activation_range}}格内的一只僵尸、尸壳、极寒之噬或溺尸转化为对应的[[狂暴]]生物。第一次转化发生在约1秒后，此后约每0.75秒一次。[[头领]]、倒在地上或被封入浮冰的生物，以及同样处于该状态的生物不会被转化。附近没有可以转化的生物时，它缓慢地走向目标。

该状态使生物每秒失去{{hp|2}}生命值，直至死亡，并持续拥有以下[[mcw:状态效果|状态效果]]：{{effects zombie:events/resurge:undying/queue_command/command}}。在此期间，生物不会[[挖掘]]和[[搭建]]。

### 死门
{{main|骷髅}}

**死门（Death's Door）**是骷髅起身后的一种状态。处于该状态的骷髅拥有{{hp|skeleton:component_groups/resurge:death_door_property/minecraft:health/value}}生命值，不断颤抖并落下灰色的粒子，每{{skeleton:component_groups/resurge:death_door_property/minecraft:damage_over_time/time_between_hurt}}秒失去{{hp|skeleton:component_groups/resurge:death_door_property/minecraft:damage_over_time/damage_per_hurt}}生命值，约12秒后死亡。

在此期间，骷髅的射击间隔缩短至{{skeleton:component_groups/resurge:death_door_ranged_mode/minecraft:behavior.ranged_attack/attack_interval}}秒。以近战攻击、[[mcw:弹射物|弹射物]]、[[mcw:重锤|重锤]]、魔法或[[mcw:监守者#音爆|音爆]]伤害该骷髅的生物，每次受到{{hp|config:death_door_reflect}}[[mcw:伤害类型|魔法伤害]]。

### 冰封
{{main|极寒之噬}}

{{thumb|stage:frostbite_seal|封入浮冰的极寒之噬，白点标出破冰时影响的范围|width=300}}

极寒之噬受到致命伤害后，将自身封入2块[[浮冰]]中，持续{{config:frostbite/seal_seconds}}秒。冰封的结果取决于浮冰是否完好：

- 浮冰保持完好时，极寒之噬破冰而出，转化为狂暴极寒之噬，并使半径{{config:frostbite/shatter_radius}}格内的玩家获得{{config:frostbite/shatter_seconds}}秒的[[霜冻]]II效果。
- 任意一块浮冰被破坏时，极寒之噬立即死亡。浮冰由玩家破坏时，极寒之噬视为被该玩家杀死。

[[mcw:游戏规则|游戏规则]]{{gamerule|mobGriefing}}为`false`，或所在位置无法放置浮冰时，极寒之噬立即转化为狂暴极寒之噬。

## 唤醒
{{main|唤魔者}}

{{thumb|stage:evocation_illager_raise|唤魔者举起双手，唤醒倒地的掠夺者|width=300}}

唤魔者能够使倒地的同伴重新站起。[[掠夺者]]，以及判定失败的[[卫道士]]受到致命伤害时，若{{config:illager/evoker/range}}格内有存活的唤魔者，并且自身没有骑乘其他生物，则会倒在地上等待唤醒，在此期间不会受到伤害。

唤魔者举起双手，{{ticks config:illager/evoker/ritual_ticks}}秒后使其中一只起身，生命值为最大值的{{pct config:illager/evoker/raised_health}}。唤魔者在举起双手时受到伤害会使唤醒中断。附近不再有存活的唤魔者，或同伴倒地{{config:illager/evoker/fallen_seconds}}秒后仍没有被唤醒时，倒地的同伴死亡。每只掠夺者和卫道士只能以这种方式倒地一次。

## 没有第二条命的生物

上表未列出的生物没有第二条命，包括[[僵尸村民]]、[[远古守卫者]]、[[恼鬼]]、小蜘蛛和所有狂暴生物。

以下两种生物具有类似的机制，同样取决于月亮等级：

- 玩家在夜晚破坏[[嘎枝]]的[[嘎枝之心]]后，附近的苍白橡木原木中有概率长出新的嘎枝之心。
- [[史莱姆]]分裂出的碎块在一段时间后重新合并。

{{Moon table|长出新嘎枝之心的概率=pct config:creaking/reroot_chance|碎块合并前的时间（秒）=config:slime/merge_seconds}}

表中的0表示不会合并。

## 历史

{{HistoryTable|0.3.0=僵尸、尸壳、溺尸和骷髅现在只在受到致命伤害时狂暴，不再在受到普通攻击时狂暴。;;加入了逝者不休和死门，代替原有的呐喊。
|0.3.2=将逝者不休和死门的抗性提升由III级提高至IV级。;;将死门造成的持续伤害由每0.5秒2点降低至每0.8秒1点。
|0.4.0=极寒之噬、流浪者、沼骸、焦骷髅、苦力怕、蜘蛛等更多怪物现在拥有第二条命。;;怪物触发死而复生后，现在会先倒在地上静止片刻。;;处于逝者不休状态的生物现在每次呻吟都会使一只附近的僵尸类生物狂暴。;;处于死门状态的骷髅现在拥有15点生命值，不再获得状态效果，对攻击者造成的伤害由1点提高至2点。;;加入了割耳刀。}}

## 画廊

{{gallery|stage:skeleton_deaths_door=玩家攻击处于死门状态的骷髅|stage:stray_burst=即将释放寒霜的流浪者|stage:spider_burst=从蜘蛛体内钻出的小蜘蛛|stage:enderman_shadow=出现在玩家身后的末影人|stage:witch_bats=由女巫化成的蝙蝠|stage:phantom_crash=砸向玩家的幻翼|stage:silverfish_dive=钻入石头的蠹虫|height=170}}

## 参见

- {{ItemLink|割耳刀}}
- [[狂暴]]
- [[月亮等级]]
- {{EntityLink|唤魔者}}

## 导航

{{Navbox|features}}
