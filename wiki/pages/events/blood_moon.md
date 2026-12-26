---
title: 血月
id: blood
category: 世界事件, 游戏内容
alias: Blood Moon, 红月
brief: 所有怪物得到强化并多次来袭的月亮活动
icon: moon:血月
---
{{for|月亮活动的通用规则|月亮活动|只针对附近玩家的小规模袭击|遭遇}}

{{thumb|moon:血月|血月期间的月亮|width=275}}

{{relevant tutorial|教程:度过血月}}

**血月（Blood Moon）**是[[mcw:主世界|主世界]][[mcw:夜晚|夜晚]]随机发生的一种[[月亮活动]]。血月期间月亮呈红色，所有怪物得到不同程度的强化，并会多次来袭。

## 生成

### 触发

任意[[月相]]的夜晚都可能发生月亮活动，月亮越接近满月，概率越大：

{{Phase table}}

游戏根据[[mcw:世界种子|世界种子]]和天数判定当晚是否有月亮活动，因此重新进入世界或更改时间不会改变结果。以下夜晚不会发生月亮活动：

- 新世界的前{{config:moon/first_day}}个夜晚。
- 上一次月亮活动之后的{{config:moon/gap}}个夜晚。

自上一次月亮活动起，每经过一个没有活动的夜晚，概率增加基础值的{{pct config:moon/rise}}。例如，满月的基础概率为{{pct config:moon/chance/4}}，若此前已有3个夜晚没有活动，则为48.13%。<!-- 算例，改动 chance 或 rise 后重算 -->

每5次月亮活动为一组，其中{{config:moon/events/blood/share}}次为血月，另外两次为[[魂月]]和[[金月]]，次序随机。<ref group="注">每经过40个[[mcw:昼夜更替|Minecraft日]]会重新开始一组。按此规则计算，平均约每13个夜晚发生一次血月，其中约五分之二在满月。</ref>

具有[[mcw:权限等级|权限]]的玩家可以使用[[命令]]{{cmd|/resurge:moon 血月}}将当晚指定为血月。

### 来袭者

每次来袭按权重从下表中选出{{config:moon/events/blood/mix}}种生物，再由这几种生物按权重组成队伍：

{{Cast table|blood}}

[[僵尸]]和[[骷髅]]会根据生成位置的[[mcw:生物群系|生物群系]]替换为当地的变种：

| 生物群系 | 僵尸 | 骷髅 |
|---|---|---|
| 积雪和寒冷的生物群系 | {{EntityLink|极寒之噬}} | {{EntityLink|流浪者}} |
| [[mcw:沙漠|沙漠]] | {{EntityLink|尸壳}} | {{EntityLink|焦骷髅}} |
| [[mcw:沼泽|沼泽]]、[[mcw:红树林沼泽|红树林沼泽]] | {{EntityLink|僵尸}} | {{EntityLink|沼骸}} |

最后一次来袭由一组[[头领]]带领，从来袭时间表所列的头领中等概率选出。

若玩家四周均为水域，则来袭者全部为[[溺尸]]，头领为[[鹦鹉螺骑士]]。若玩家四周没有可以生成怪物的地面，则来袭者全部为[[幻翼]]，且没有头领。

## 行为

### 天空

发生血月的当天，[[mcw:天气|天气]]会从日出起保持晴朗，直至夜晚结束。{{time|config:moon/dusk}}起月亮变为红色，{{time|config:moon/dawn}}恢复原状。

### 预兆

发生血月的当天，主世界中的所有玩家会先后听到两次来自东方的声音：{{time|config:moon/hum}}的一声低沉的心跳，以及{{time|config:moon/dusk}}月亮升起时的一声雷鸣。

[[月相检测仪]]的表盘从当天{{time|config:detector/from}}起变为红色，其波形从日出起就会偶尔出现杂波。

### 来袭

{{thumb|stage:blood_moon_raid|来袭的怪物从两个方向接近玩家|width=320}}

血月期间共有{{config:moon/events/blood/count}}次来袭，每次的时间在一定范围内随机：

{{Raid times|blood}}

每次来袭有{{config:moon/events/blood/size}}只怪物，分别从{{config:moon/events/blood/sides}}个方向出现，两个方向的夹角不小于60°。怪物出现在距离玩家{{config:raid/distance}}格、[[mcw:亮度|亮度]]为7及以下的位置。出现前{{config:raid/warn_seconds}}秒，玩家会先听到来袭者从该方向发出的叫声。

相距{{config:raid/party}}格以内的玩家视为一组，每组分别受到来袭。组内每多一名玩家，来袭者和头领的数量增加{{pct config:raid/extra_player}}。当玩家64格内已有{{config:raid/mob_cap}}只怪物，或世界中已有{{config:raid/world_cap}}只怪物时，来袭者的数量会相应减少，但最后一次来袭至少会生成3只怪物。

{{thumb|stage:encounter_gnaw|地下深处的玩家受到从石头中钻出的蠹虫攻击|width=250}}

处于地表以下{{config:encounters/depth}}格或更深处的玩家不会受到上述来袭，而是会受到{{config:moon/events/blood/size}}只从石头中钻出的[[蠹虫]]的攻击。正在与[[月神]]战斗的玩家不会受到来袭。

当游戏规则{{gamerule|doMobSpawning}}为`false`时，血月仍会发生，怪物也会得到强化，但不会来袭。[[mcw:难度|和平难度]]下不会发生血月。

### 生物强化
{{main|月亮}}

血月期间，所有怪物的能力按{{config:moon/events/blood/level}}级[[月亮等级]]计算，高于[[满月]]的4级。同时，主世界中除[[月神]]外的每只怪物都会获得持续至夜晚结束的[[mcw:状态效果|状态效果]]：

{{Gift table}}

下表列出了部分能力与满月时的对比：

| 生物 | 能力 | 满月 | 血月 |
|---|---|---|---|
| 僵尸、尸壳、极寒之噬、溺尸、骷髅 | [[死而复生]]的概率 | {{pct config:rebirth/chance/4}} | {{pct config:rebirth/chance/5}} |
| 狂暴僵尸及其变种 | 每秒进入[[猎杀]]的概率 | {{pct config:hunt/chance_per_second/4}} | {{pct config:hunt/chance_per_second/5}} |
| 僵尸及其变种 | [[蜂群小队]]的最大数量 | {{config:squad/size/4}} | {{config:squad/size/5}} |
| 骷髅及其变种 | 齐射的间隔 | {{config:archer/volley/every_seconds/4}}秒 | {{config:archer/volley/every_seconds/5}}秒 |
| 骷髅及其变种 | 玩家射箭时横移躲避的概率 | {{pct config:archer/dodge_chance/4}} | {{pct config:archer/dodge_chance/5}} |
| 苦力怕 | 受到致命伤害后点燃自身的概率 | {{pct config:creeper/last_fuse_chance/4}} | {{pct config:creeper/last_fuse_chance/5}} |
| 苦力怕 | 被注视时停留的时间 | {{config:creeper/patience_seconds/4}}秒 | {{config:creeper/patience_seconds/5}}秒 |
| 蜘蛛、洞穴蜘蛛 | 死亡时生成的小蜘蛛数量 | {{config:spider/spiderlings/4}} | {{config:spider/spiderlings/5}} |
| 末影人 | 战斗中每0.5秒瞬移至玩家背后的概率 | {{pct config:enderman/blink/chance/4}} | {{pct config:enderman/blink/chance/5}} |
| 女巫 | 受到致命伤害后化为蝙蝠的概率 | {{pct config:witch/bats_chance/4}} | {{pct config:witch/bats_chance/5}} |
| 幻翼 | 携带幼年僵尸的概率 | {{pct config:phantom/cargo_chance/4}} | {{pct config:phantom/cargo_chance/5}} |
| 溺尸 | 将同一名玩家拖入水中或掀翻其船的间隔 | {{config:drowned/every_seconds/4}}秒 | {{config:drowned/every_seconds/5}}秒 |
| 远古守卫者 | 漩涡的间隔 | {{config:elder_guardian/every_seconds/4}}秒 | {{config:elder_guardian/every_seconds/5}}秒 |
| 旋风人 | 狂风的间隔 | {{config:breeze/gust/every_seconds/4}}秒 | {{config:breeze/gust/every_seconds/5}}秒 |

与满月相同，血月的夜晚中僵尸、尸壳、极寒之噬、溺尸和骷髅会陆续[[狂暴]]。

### 睡眠

从{{time|config:moon/dusk}}起，玩家无法在[[床]]上睡眠，但仍可以设置[[mcw:出生点|重生点]]。

### 结束

{{time|config:moon/dawn}}时，尚未被杀死的来袭者会消失，且不掉落物品。自上一次[[mcw:死亡|死亡]]后经历过至少{{config:moon/events/blood/stand}}次来袭的玩家会获得1个[[月神恩赐]]，出现在玩家上方2格处。来袭次数不会随世界保存，重新进入世界后从零开始计算。

血月期间，被玩家杀死的怪物有{{pct config:debris_chance/5}}的概率额外掉落1个[[月亮碎片]]。头领受到致命伤害时，每只掉落{{config:raid/captain_debris}}个月亮碎片。

## 音效

{{Sound table|环境/血月当天的第11000刻=mob.warden.heartbeat 0.5 0.7|环境/血月当天的第12400刻=ambient.weather.thunder 0.8 0.6|玩家/获得月神恩赐=random.levelup 1 0.7}}

## 历史

{{HistoryTable|0.4.0=加入了血月。}}

## 你知道吗

- 月亮活动的判定只取决于世界种子和天数，因此种子相同的两个世界会在同一天发生血月。

## 画廊

{{gallery|moon:血月=血月期间的月亮|moon:满月=满月时的月亮|mob:player:moon_detector_blood=血月当天的[[月相检测仪]]|mob:zombie_horse:rider=可能带领最后一次来袭的[[僵尸骑士]]|mob:skeleton_horse:rider=可能带领最后一次来袭的[[骷髅骑兵]]|stage:captain_nautilus=在水域中带领来袭的[[鹦鹉螺骑士]]}}

## 参见

- {{MoonLink|魂月}}
- {{MoonLink|金月}}
- {{ItemLink|月相检测仪}}

## 注释

{{notelist}}

## 导航

{{Navbox|features}}
