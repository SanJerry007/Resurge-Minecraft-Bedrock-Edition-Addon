---
title: 守卫者
category: 实体, 敌对生物
alias: Guardian, 电网#电网
brief: 会拉起电网并在濒死时放电的水生敌对生物
almanac: 两只之间亮起电光，是它们拉起的电网，别从中间穿过去。打中其中一只，网就断了。倒下以后有时还会放一次电，先离开水。
---
{{vanilla page}}

{{about|普通的守卫者|其强化变种|远古守卫者}}

{{Infobox entity|type=[[敌对生物]]
|images=平时:mob:guardian;即将放电:mob:guardian:limp@0.8
|damage=**激光：**<br>{{AutoDmg|@:components/minecraft:attack/damage}}<br>**电网：**<br>{{hp|1|4}}<br>**放电：**<br>{{hp|config:guardian/shock/damage}}
|spawn=[[mcw:海底神殿|海底神殿]]
|second=[[#放电|放电]]}}

**守卫者（Guardian）**是一种生成于[[mcw:海底神殿|海底神殿]]的水生[[敌对生物]]。两只相邻的守卫者会拉起[[#电网|电网]]，受到[[mcw:伤害|致命伤害]]的守卫者可能在死亡前放电。

## 生成

守卫者在海底神殿范围内的[[水]]中持续生成，[[mcw:难度#和平|和平难度]]下不会生成。

## 掉落物

{{DropTable}}

守卫者在夜间被玩家杀死时还可能掉落1个[[月亮碎片]]。

### 经验值

守卫者被玩家杀死时掉落{{xp|10}}[[mcw:经验|经验]]。

## 行为

### 电网

{{thumb|stage:guardian_net|两只守卫者之间的电网|width=300}}

与玩家相距不超过{{config:guardian/net/range}}格的守卫者会和另一只守卫者拉起一道**电网**。两只守卫者需要同时满足以下条件：

- 相距不超过{{config:guardian/net/length}}格，且两者之间没有方块阻隔。
- 都位于水中。
- 都不属于其他电网，且距离各自上一次拉起电网已有{{config:guardian/net/every_seconds}}秒。

拉起电网后，两只守卫者悬停在原处，互相注视，不发射激光，直到电网消失：

| 阶段 | 持续时间 | 效果 |
|---|---|---|
| 预兆 | {{convert|config:guardian/net/warn_ticks}} | 两只守卫者互相对视，彼此之间出现稀疏的电火花，不会造成伤害 |
| 通电 | {{config:guardian/net/seconds}}秒 | 电火花变得密集，每0.6秒对触碰电网的玩家造成一次伤害 |

位于水中且与电网的距离不超过{{config:guardian/net/width}}格的玩家视为触碰电网，每次受到的伤害由[[月亮等级]]决定：

{{Moon table|每次伤害=config:guardian/net/damage}}

出现以下任意一种情况时，电网提前消失：

- 任意一只守卫者受到伤害、死亡或离开水。
- 两只守卫者的距离超过9格，或两者之间出现方块。
- 两只守卫者{{config:guardian/net/range}}格内没有玩家的时间超过1秒。

电网不会对其他生物造成伤害。

### 放电
{{main|死而复生}}

{{thumb|stage:guardian_shock|即将放电的守卫者，电弧的长度与放电的范围相同|width=300}}

位于水中的守卫者受到致命伤害时，有概率不立即死亡，而是在原处放电：

{{Moon table|触发概率=pct config:guardian/shock_chance}}

守卫者的身体瘫软，悬浮在原处，在{{convert|config:guardian/shock/warn_ticks}}内不断向四周伸出长{{config:guardian/shock/radius}}格的电弧，电弧的声音越来越高。在此期间，守卫者不会移动或攻击，也不会受到伤害。

随后守卫者放电，{{config:guardian/shock/radius}}格内位于水中的玩家受到{{hp|config:guardian/shock/damage}}伤害。与守卫者之间有方块阻隔的玩家不会受到伤害。守卫者在放电后死亡，并正常掉落物品，但不会掉落月亮碎片。

每只守卫者只进行一次判定。以下情况下，守卫者不会放电：

- 受到致命伤害时不在水中。
- 掉入[[mcw:虚空|虚空]]或被[[mcw:命令|命令]]杀死。
- 被主手持有[[割耳刀]]的玩家以[[mcw:近战攻击|近战攻击]]杀死。

### 攻击

守卫者会主动攻击{{@:components/minecraft:follow_range/value}}格内能够看见的玩家、[[鱿鱼]]、[[mcw:发光鱿鱼|发光鱿鱼]]和[[美西螈]]，通过[[mcw:守卫者#攻击|激光]]造成伤害，在普通难度下的基础伤害为{{hp|@:components/minecraft:attack/damage}}。以近战攻击伤害守卫者的生物可能受到尖刺的反伤。玩家接近时，守卫者会游开。

### 月亮活动
{{main|月亮活动}}

在[[血月]]的夜晚，[[mcw:主世界|主世界]]中的守卫者获得持续至夜晚结束的[[力量]]I效果，在[[日蚀]]的夜晚则获得[[速度]]II效果。

## 音效

{{Sound table|在水中空闲时随机播放=mob.guardian.ambient 1.0 0.8–1.2|在陆地上空闲时随机播放=mob.guardian.land_idle 1.0 0.8–1.2|在水中受伤=mob.guardian.hit 1.0 0.8–1.2|在陆地上受伤=mob.guardian.land_hit 1.0 0.8–1.2|在水中死亡=mob.guardian.death 1.0 0.8–1.2|在陆地上死亡=mob.guardian.land_death 1.0 0.8–1.2|在陆地上扑腾=mob.guardian.flop 1.0 0.8–1.2|拉起电网=conduit.activate 1.0 1.4|电网对玩家造成伤害=conduit.attack 1.0 1.0|电网消失=conduit.deactivate 1.0 1.4|受到致命伤害后身体瘫软=mob.guardian.death 2.0 0.6|放电前伸出电弧=conduit.short 2.0 0.7–1.6|放电=conduit.attack 3.0 0.7}}

## 数据值

### ID

{{ID table}}

## 历史

{{HistoryTable|0.4.0=两只相邻的守卫者现在会拉起电网。;;守卫者受到致命伤害时，现在可能在死亡前放电。}}

## 你知道吗

- 电网和放电使用了[[潮涌核心]]的音效。

## 参见

- {{EntityLink|远古守卫者}}
- {{EntityLink|溺尸}}
- [[死而复生]]

## 导航

{{Navbox|mobs}}
