骷髅在墙外射不到你时，会放出蠹虫。石头房子挡得住箭，挡不住虫子。

### 钻墙

离你 {{config:silverfish/range}} 格以内、又被墙挡着时，它会钻进石头，从你这一侧的墙里爬出来。先听见沙沙声，看见墙上冒出灰尘，{{ticks config:silverfish/warn_ticks}} 秒之后才会出来，离得越远越久。

- 只钻得动用镐挖、硬度不超过 {{config:silverfish/hardness}} 的方块，最多连着钻 {{config:silverfish/depth}} 格。
- 它爬出来的那块石头如果有虫蚀的版本，就会变成虫蚀方块。挖开虫蚀方块又会跑出一只。
- 生物破坏方块的规则关闭时，它照样能钻，但不会留下虫蚀方块。

### 地底

夜里躲到比地面低 {{config:night/max_depth}} 格以上的地方，来袭的怪物找不到你，来的会换成蠹虫：四周的石头里响起沙沙声，{{ticks config:silverfish/infest_ticks}} 秒后陆续钻出来。每波数量见[夜晚](#mech-night)。

### 假死

受到致命一击时，如果脚下是石头，它有概率缩回石头里，{{ticks config:silverfish/dive_ticks}} 秒后满血回来。每只只有一次。

{{moontable 触发概率=pct config:silverfish/dive_chance}}

### 对策

- 墙里夹一层木板、泥土、羊毛或玻璃，它就钻不过来。
- 挖掉冒灰尘的那块石头，能把它碾死在里面。
- 在出口前面放一个方块，它就再也出不来。
