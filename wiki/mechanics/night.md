每种月相的夜晚都有自己的主角，月亮也有自己的颜色。八天一个轮回，抬头看一眼就知道今晚谁会来。

{{nights}}

### 一夜的流程

- {{clock config:night/omen_time}}，天空给出预兆，告诉你今晚是什么夜。想早点知道，打开[月历](#item-almanac)，它能看到后面七夜。
- {{clock config:night/waves}}，各来袭一次。先响号角，声音从它们来的方向传来，{{config:night/warn_seconds}} 秒后出现在 {{config:night/distance}} 格外的暗处。
- 来袭的僵尸和骷髅是当地的样子：雪地和寒冷的森林里是[极寒之噬](#frostbite)和[流浪者](#stray)，沙漠里是[尸壳](#husk)和[焦骷髅](#parched)，沼泽里的骷髅是[沼骸](#bogged)。
- 最后一波有头领带队，来之前会报上它的名字。新世界的前两晚没有头领。每个头领倒下时掉落 {{config:night/captain_debris}} 个月亮碎片，倒下后又复生的也算。
- 有了[月之权杖](#item-moon_scepter)，可以在白天把月相往前拨一天，今晚就换成下一种夜晚。
- {{clock config:night/dawn_time}}，天亮。撑过的波数越多，月亮碎片越多。中途死亡，之前撑过的波数作废。

### 人多的时候

同一处每多一位玩家，来袭的数量增加 {{pct config:night/extra_player}}。周围的怪物达到 {{config:night/mob_cap}} 只，或者整个世界达到 {{config:night/world_cap}} 只以后不再增加，只有最后一波的头领照样会来。

### 怎样躲过去

- 月亮不太亮的夜晚可以睡过去。盈凸月、满月和亏凸月的夜晚睡不着，床只能用来设重生点；新世界的前两晚月亮还没醒透，可以睡。
- 躲在海上没有用：四面都是水的时候，来的会换成溺尸，头领是 {{captains config:night/sea_last}}。
- 躲到地底也不安全：比地面低 {{config:night/max_depth}} 格以上的地方，来袭找不到你，来的会换成从石头里钻出来的[蠹虫](#silverfish)。
- 光照高于 7 的地方不会出现来袭的生物。它们会挑暗处够多的方向来，只照亮一侧没有用。
- 难度为和平，或游戏规则 `doMobSpawning` 关闭时，没有来袭。
