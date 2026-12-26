月亮的主人，主世界的最后一战。它飘在离地不高的地方，剑够得着。

### 召唤

1. 找一块露天的平地，用[月石砖](#item-moonstone_bricks)铺一块 3×3 的祭坛，或者修好野外的[月祭坛](#moon_altar)。
2. 在主世界的夜里拿着[祭石](#item-ritual_stone)，对着祭坛使用。

新月没有月亮，祭石不会回应。天亮了，或者 {{config:moonitar/patience_seconds}} 秒没有人应战，月神会离开，祭石留在祭坛上。

祭坛周围 {{config:moonitar/arena}} 格是战场。没有名牌的怪物会从战场上消失，当晚的来袭也不会来打扰正在应战的玩家。

### 命数

月亮越亮，月神的命越多：峨眉月和残月两条，每亮一级多一条，满月五条。它身边绕着的小月亮，就是剩下的命。

每条命换一种打法，屏幕上会给出提示。所有招式都先亮光再伤人，都不会破坏方块。

| 命 | 绝招 | 怎么躲 |
| --- | --- | --- |
| 月刃 | 贴过来，斩开面前 {{config:moonitar/slash/reach}} 格的扇形 | 光弧亮起后方向就不变了，绕到它背后 |
| 月潮 | 一圈浪从祭坛贴着地面推开，直到 {{config:moonitar/tide/radius}} 格外 | 浪到脚下时跳起来，或者站到高处 |
| 月影 | 分出 {{config:moonitar/shades/count}} 个影子，绕着你放箭 | 背后有月亮的才是真身，打疼它影子就散 |
| 月锚 | 升起 {{config:moonitar/anchors/count}} 个锚，用光柱护住自己并疗伤 | 打碎所有的锚，它会跌下来，好一会儿动弹不得 |
| 满月 | 月石从天上砸下来，圈亮在哪里就砸在哪里 | 一直朝一个方向跑 |

它还会蓄力连发 {{config:moonitar/bolts/count}} 支月光箭，月亮越亮，越会预判你往哪里跑。箭穿不过方块。

招式之间它会落到你身边歇 {{ticks config:moonitar/rest_ticks}} 秒，这是还手的时候。一次攻击最多造成 {{config:moonitar/hit_cap}} 点伤害。

### 月蚀

最后一条命打完，天地一片漆黑，月之心藏在附近。循着心跳声，在 {{config:moonitar/eclipse/seconds}} 秒内打碎它，月神才真正倒下；来不及，它就带着一半生命回来，但不会再有第二次月蚀。

用[断生之刃](#item-severing_blade)打完最后一条命，不会有月蚀。

### 奖励

每个参战的玩家都有一份，月亮越亮越多：[月神恩赐](#item-moon_gift)、[月之石](#item-moon_rock)、[残魂](#item-soul)和经验。首次击败它，还能得到[月之权杖](#item-moon_scepter)。
