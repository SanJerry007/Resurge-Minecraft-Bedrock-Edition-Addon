---
title: 狂暴僵尸
category: 实体, 敌对生物, 亡灵生物
alias: Raged Zombie, 幼年狂暴僵尸
brief: 由僵尸狂暴后转化而成的亡灵敌对生物
---
{{for|狂暴的触发条件和其他狂暴生物|狂暴}}

{{Infobox entity|type=[[敌对生物]]
|images=:mob:zombie_raged=成年+mob:zombie_raged:baby=幼年
|equipment={{slink||武装狂暴僵尸}}}}

{{relevant tutorial|教程:防御会破坏方块的僵尸}}

**狂暴僵尸（Raged Zombie）**是一种亡灵[[敌对生物]]，由[[僵尸]]在[[狂暴]]后转化而成，也会少量自然生成。

## 生成

### 转化
{{main|狂暴}}

僵尸在以下情况下会转化为狂暴僵尸：

- 受到[[mcw:伤害|致命伤害]]并触发[[死而复生]]时，有{{pct config:rebirth/rage_share}}的概率转化，其余情况下进入逝者不休状态。
- 在[[满月]]或[[血月]]的夜晚，僵尸会在{{config:moon_rage_seconds}}秒内的随机时刻转化。处于[[逝者不休]]状态的僵尸、正在[[mcw:骑乘|骑乘]]其他生物的僵尸和[[头领]]除外。
- 半径{{zombie:component_groups/resurge:send_event/minecraft:behavior.send_event/event_choices/0/max_activation_range}}格内有处于逝者不休状态的僵尸、[[尸壳]]或[[溺尸]]时，每收到一次信号有{{weight zombie:events/resurge:random_rage/randomize 1}}的概率转化。

转化后的狂暴僵尸保留原有的[[mcw:盔甲|盔甲]]、手持物品和成幼形态。

### 自然生成

{{thumb|stage:zombie_raged_night|血月夜晚的狂暴僵尸|width=300}}

{{Spawn table}}

狂暴僵尸在地表和地下均可生成，[[mcw:难度#和平|和平难度]]下不会生成。自然生成的狂暴僵尸中，{{weight @:events/minecraft:entity_spawned/randomize 0}}为成年，{{weight @:events/minecraft:entity_spawned/randomize 1}}为幼年，{{weight @:events/minecraft:entity_spawned/randomize 2}}为会寻找坐骑的幼年。

### 墓地
{{main|墓地}}

{{thumb|stage:zombie_raged_grave|从墓碑下爬出的狂暴僵尸}}

碑文为“名字被人刮掉了。”和“披着尸皮混进尸群，偏偏赶上满月。”的[[墓碑]]下各有一只狂暴僵尸，后者穿有[[尸皮胸甲]]。

## 变种

### 幼年狂暴僵尸

幼年狂暴僵尸的行为与成年狂暴僵尸相同，但有以下差别：

- 移动速度为{{@:component_groups/resurge:zombie_raged_baby/minecraft:movement/value}}，成年为{{@:component_groups/resurge:zombie_raged_adult/minecraft:movement/value}}。
- 高0.95格，宽0.3格。
- 被玩家杀死时掉落更多[[mcw:经验|经验]]。
- 不会长大。
- 部分自然生成的幼年狂暴僵尸会寻找半径{{@:component_groups/resurge:zombie_raged_jockey/minecraft:behavior.find_mount/within_radius}}格内可以骑乘的生物。

### 武装狂暴僵尸

狂暴僵尸自然生成时可能持有[[mcw:武器|武器]]或穿着盔甲，概率随[[mcw:区域难度|区域难度]]提高：

{{Equipment table}}

在[[mcw:难度|简单难度]]下，狂暴僵尸不会持有武器或穿着盔甲。

## 掉落物

{{DropTable}}

在满月或血月的夜晚，狂暴僵尸死亡时还有{{pct loot specials/moon_loot:pools/0/conditions/0/chance}}的概率额外掉落一种物品，其中[[月之石]]和[[月亮碎片]]各占45%，每次{{range|1|3}}个；[[月神恩赐]]占10%，每次1个。

夜晚被玩家杀死的狂暴僵尸还有概率掉落1个月亮碎片，概率随月相变化。

狂暴僵尸死亡时，若半径{{config:soul/range}}格内有玩家，则有{{pct config:soul/chance}}的概率掉落1个[[残魂]]，[[魂月]]期间必定掉落。因满月或血月转化的狂暴僵尸不会掉落残魂。

### 经验值

成年狂暴僵尸被玩家杀死时掉落{{xp|10}}经验，每件装备额外提供{{xp|1|6}}经验；幼年狂暴僵尸掉落{{xp|20}}经验，每件装备额外提供{{xp|1|12}}经验。

## 行为

### 攻击

狂暴僵尸会主动攻击{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/0/max_dist}}格内的玩家、[[铁傀儡]]、[[雪傀儡]]、[[守夜人]]和[[监守者]]，且不需要看见目标。对于{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/1/max_dist}}格内的[[村民]]、[[流浪商人]]和[[mcw:灾厄村民|灾厄村民]]，以及{{@:components/minecraft:behavior.nearest_attackable_target/entity_types/2/max_dist}}格内的[[悦灵]]、[[蜜蜂]]和[[海龟]]，狂暴僵尸只有在看见时才会攻击。

狂暴僵尸在普通难度下的每次[[mcw:近战攻击|近战攻击]]造成{{hp|@:components/minecraft:attack/damage}}伤害。持有[[mcw:矛|矛]]的狂暴僵尸会冲向目标进行刺击。

狂暴僵尸受到玩家攻击后，半径{{@:component_groups/resurge:calling/minecraft:angry/broadcast_range}}格内的同类会将该玩家视为目标。狂暴僵尸不会被僵尸类生物、[[女巫]]、[[旋风人]]和其他狂暴生物激怒。

在血月的夜晚，[[mcw:主世界|主世界]]中的狂暴僵尸会获得[[力量]]I，持续至天亮。

处于尸臭状态的玩家不会被狂暴僵尸视为目标，参见[[尸皮]]。与普通僵尸不同，穿着全套[[尸皮套装]]的玩家仍会受到狂暴僵尸攻击。

### 猎杀
{{main|猎杀}}

追踪目标时，狂暴僵尸每秒都有概率进入猎杀状态，持续{{config:hunt/seconds}}秒：

{{Moon table|每秒的概率=pct config:hunt/chance_per_second}}

猎杀期间，狂暴僵尸获得{{effects @:events/resurge:hunt_mode/sequence/0/queue_command/command}}，[[mcw:击退抗性|击退抗性]]提高至{{@:component_groups/resurge:hunt_knockback/minecraft:knockback_resistance/value}}，挖掘速度变为原来的{{config:dig/hunt_speed}}倍。

### 挖掘与搭建
{{main|挖掘|搭建|蜂群小队}}

{{thumb|stage:zombie_raged_dig|合作破坏圆石墙的狂暴僵尸}}

狂暴僵尸无法接近目标时，会破坏沿途的方块，或放置方块形成阶梯和通道。狂暴僵尸可以破坏[[mcw:硬度|硬度]]不超过{{config:tiers/raged/max_hardness}}的方块，所需时间由方块的硬度决定：

{{Dig table|dirt|oak_planks|cobblestone}}

{{thumb|stage:zombie_raged_build|用圆石搭建阶梯的狂暴僵尸}}

狂暴僵尸每{{config:tiers/raged/place_seconds}}秒可以放置一个方块，放置的方块会在{{config:limits/placed_seconds}}秒后消失。

狂暴僵尸生成时携带一定数量的方块，并会将破坏的方块收入背包：

{{Moon table|生成时携带的方块=config:tiers/raged/start_blocks|背包容量=config:tiers/raged/bag_size}}

狂暴僵尸死亡时掉落背包中{{pct config:death_drop}}的方块。当游戏规则{{gamerule|mobGriefing}}为`false`时，狂暴僵尸不会破坏或放置方块。

### 拾取物品

狂暴僵尸有概率拾取半径{{@:components/minecraft:behavior.pickup_items/max_dist}}格内的物品，并装备其中的武器和盔甲。狂暴僵尸不会拾取[[荧光墨囊]]、[[线]]、[[仙人掌]]、[[竹子]]、[[甜浆果]]和[[滴水石锥]]。

### 移动与抗性

狂暴僵尸可以攀爬墙壁。在困难难度下，狂暴僵尸可以在{{@:components/minecraft:annotation.break_door/break_time}}秒内破坏[[木门]]。狂暴僵尸会破坏接触到的[[蜘蛛网]]、[[mcw:甜浆果丛|甜浆果丛]]、[[细雪]]和[[海龟蛋]]。

狂暴僵尸受到的所有伤害减少{{pct_rest @:components/minecraft:damage_sensor/triggers/damage_multiplier}}。狂暴僵尸不会在阳光下[[mcw:着火|着火]]，不会[[mcw:溺水|溺水]]，也不会转化为[[溺尸]]，并且免疫[[mcw:冰冻|冰冻]]。

### 恢复

天亮后，因满月或血月转化的狂暴僵尸会在{{config:moon_rage_seconds}}秒内转化为僵尸，并保留装备。以其他方式产生的狂暴僵尸不会恢复。

## 音效

{{Sound table|空闲时随机播放=mob.zombie_raged.say|受伤=mob.zombie_raged.hurt|死亡=mob.zombie_raged.death|移动=mob.zombie.step}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.1.1=加入了狂暴僵尸。
|0.1.4=狂暴僵尸现在会掉落物品，其中一部分只在满月时掉落。;;满月结束后，狂暴僵尸有概率转化为僵尸。
|0.1.8=提高了狂暴僵尸的生成概率和进入猎杀状态的概率。;;狂暴僵尸在满月时会缓慢恢复生命值。
|0.2.3=将狂暴僵尸的生成权重减半。
|0.3.0=将狂暴僵尸的生命值由52提高至60，并使其受到的伤害减少8%。;;将近战攻击伤害由7提高至9。;;将击退抗性由0.5降低至0.32。;;将追踪范围由45格缩短至40格。;;将猎杀的持续时间由10秒缩短至8秒，并将恢复生命值改为获得抗性提升I。;;狂暴僵尸不再在满月时恢复生命值。;;加入了会骑乘其他生物的幼年狂暴僵尸。
|0.4.0=狂暴僵尸不再瞬间破坏方块，改为按方块的硬度逐步破坏。;;将尸皮的掉落数量由0至2个改为1至3个。;;将满月夜晚特有掉落物的概率由10%提高至25%，血月夜晚同样会掉落。}}

## 你知道吗

- 狂暴僵尸的脚步声使用了僵尸的音效，其余音效为附加包自带。

## 画廊

{{gallery|mob:zombie_raged=成年狂暴僵尸|mob:zombie_raged:baby=幼年狂暴僵尸|mob:zombie_raged:iron_spear=持有铁矛的狂暴僵尸|mob:zombie_raged:golden_armor=穿着金质盔甲的狂暴僵尸|mob:zombie_raged:chainmail_armor+iron_sword=穿着锁链盔甲、持有铁剑的狂暴僵尸|mob:zombie_raged:diamond_armor+diamond_sword=穿着钻石盔甲、持有钻石剑的狂暴僵尸}}

## 参见

- {{EntityLink|狂暴尸壳}}
- {{EntityLink|狂暴溺尸}}
- {{EntityLink|狂暴极寒之噬}}
- {{EntityLink|狂暴骷髅}}

## 导航

{{Navbox|mobs}}
