---
title: 守卫者
category: 实体, 敌对生物
alias: Guardian, 电网#电网
brief: 会拉起电网并在濒死时放电的水生敌对生物
almanac: 两只之间有电光，是它们拉起的电网，别从中间穿过去。把它们引开，一只一只打。倒下时会放一次电，先离开水。
---
{{vanilla page}}

{{about|普通的守卫者|其强化变种|远古守卫者}}

{{Infobox entity|type=[[敌对生物]]
|spawn=[[mcw:海底神殿|海底神殿]]
|damage=<b>激光：</b><br>普通：{{guardian:components/minecraft:attack/damage}}<br><b>电网：</b><br>{{range|1|4}}<br><b>放电：</b><br>{{config:guardian/shock/damage}}
|second=[[#放电|放电]]}}

**守卫者（Guardian）**是一种生成于[[mcw:海底神殿|海底神殿]]的水生[[敌对生物]]。相邻的两只守卫者之间会形成电网，受到致命伤害的守卫者可能释放电流。

## 生成

守卫者会在[[mcw:海底神殿|海底神殿]]范围内的[[水]]中持续生成，规则与原版相同，[[mcw:难度|和平难度]]下不会生成。《[[复生]]》没有改变守卫者的生成数量。

## 掉落物

{{DropTable}}

[[mcw:夜晚|夜晚]]被玩家杀死的守卫者有概率额外掉落1个[[月亮碎片]]，概率由[[月亮等级]]决定：

{{Moon table|掉落月亮碎片的概率=pct config:debris_chance}}

守卫者在[[死而复生|第二条命]]期间死亡时，若半径{{config:soul/range}}格内有玩家，则有{{pct config:soul/chance}}的概率掉落1个[[残魂]]，[[魂月]]期间必定掉落。

### 经验值

守卫者被玩家杀死时掉落{{xp|10}}经验。

## 行为

守卫者会在水中游动，离开水后会在陆地上弹跳。守卫者不会[[mcw:溺水|溺水]]，被玩家接近时会游开。

### 攻击

守卫者会主动攻击{{guardian:components/minecraft:follow_range/value}}格内能够看见的玩家、[[鱿鱼]]、[[mcw:发光鱿鱼|发光鱿鱼]]和[[美西螈]]。守卫者通过[[mcw:守卫者#攻击|激光]]攻击，激光充能完成后，在普通难度下造成{{hp|guardian:components/minecraft:attack/damage}}伤害，并附加少量[[mcw:伤害#魔法伤害|魔法伤害]]。以近战方式攻击守卫者的生物会受到尖刺的伤害。以上特性与原版相同。

### 电网

{{thumb|stage:guardian_net|三只守卫者之间的两道电网，光点标出电流的位置|width=300}}

当两只守卫者的距离不超过{{config:guardian/net/length}}格时，两者之间会形成一道电网，由一排光点标出。电网需要同时满足以下条件：

- 守卫者位于水中。
- 守卫者半径20格内有可以攻击的玩家。
- 两只守卫者之间没有方块阻隔。

位于水中且距离电网不超过{{config:guardian/net/width}}格的玩家每0.5秒受到一次伤害。伤害由月亮等级决定：

{{Moon table|每次伤害=config:guardian/net/damage}}

每只守卫者至多主动与一只守卫者相连，但可以同时被多只守卫者连接，因此成群的守卫者可以形成多道电网。电网会随守卫者移动，任意一方死亡或离开范围后消失。

电网造成的伤害属于闪电伤害，可以被[[mcw:盔甲|盔甲]]减少。位于电网中的其他生物不会受到伤害，离开水面的玩家也不会受到伤害。

### 放电
{{main|死而复生}}

{{thumb|stage:guardian_shock|即将放电的守卫者，光圈标出放电的范围|width=300}}

守卫者受到致命伤害时，有概率不立即死亡，而是开始放电。概率由月亮等级决定，[[魂月]]期间必定触发：

{{Moon table|放电的概率=pct config:guardian/shock_chance}}

守卫者先发出{{ticks config:guardian/shock/warn_ticks}}秒的预警，期间周围出现半径{{config:guardian/shock/radius}}格的光圈。预警结束时，半径{{config:guardian/shock/radius}}格内所有位于水中的玩家受到{{hp|config:guardian/shock/damage}}伤害，守卫者随后死亡。

| 阶段 | 持续时间 | 效果 |
|---|---|---|
| 预警 | {{ticks config:guardian/shock/warn_ticks}}秒 | 每0.3秒出现一次光圈，守卫者仍可移动和攻击 |
| 放电 | 瞬间 | 对范围内位于水中的玩家造成{{hp|config:guardian/shock/damage}}伤害 |

在预警期间再次杀死守卫者可以阻止放电。被玩家手持[[断生之刃]]以[[mcw:近战攻击|近战攻击]]杀死的守卫者不会放电，掉入[[mcw:虚空|虚空]]或被[[mcw:命令/kill|命令]]杀死的守卫者也不会放电。

### 被吞噬

[[远古守卫者]]受到致命伤害时，可能吞噬半径{{config:elder_guardian/devour_range}}格内的所有守卫者以恢复生命值。被吞噬的守卫者直接消失，不会放电，也不会掉落物品和经验。

### 月亮活动

[[血月]]期间，[[mcw:主世界|主世界]]的守卫者获得[[mcw:力量（状态效果）|力量]]I，电网的伤害和放电的概率均高于[[满月]]。[[魂月]]期间，被玩家杀死的守卫者可能在后半夜重新站起。[[金月]]期间，新生成的守卫者有概率成为镀金怪物。

## 音效

{{Sound table|空闲时随机播放=mob.guardian.ambient|受伤=mob.guardian.hit|死亡=mob.guardian.death|在陆地上弹跳=mob.guardian.flop|电网伤害玩家=conduit.attack|放电前预警=conduit.activate 2.0 1.4|放电=conduit.attack 3.0 1.0}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=守卫者之间现在会形成电网。;;守卫者受到致命伤害时现在可能放电。}}

## 你知道吗

- 电网和放电使用了[[潮涌核心]]的音效。
- 离开水面可以同时避免电网和放电的伤害，但不能避免激光的伤害。

## 画廊

{{gallery|mob:guardian=守卫者|mob:elder_guardian=远古守卫者|height=160}}

## 参见

- {{EntityLink|远古守卫者}}
- {{EntityLink|溺尸}}
- [[死而复生]]
- [[残魂]]

## 导航

{{Navbox|mobs}}
