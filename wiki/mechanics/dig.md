僵尸挖方块需要时间，挖到的方块会放进自己的背包，供[搭方块](#build)使用。

### 挖掘时间

单只僵尸每点硬度要挖 {{config:dig/seconds_per_hardness}} 秒，最短 {{config:dig/min_seconds}} 秒。狂暴形态的速度是 {{config:tiers/raged/dig_speed}} 倍，猎杀期间再乘以 {{config:dig/hunt_speed}}。

{{digtimes dirt sand oak_planks stone cobblestone iron_block obsidian}}

- 普通形态最多挖硬度 {{config:tiers/normal/max_hardness}} 的方块，狂暴形态最多挖硬度 {{config:tiers/raged/max_hardness}} 的方块。所有方块见[方块硬度与挖掘时间](#hardness)。
- 箱子、木桶等装有物品的容器不会被挖。
- 最多 {{config:dig/workers}} 只僵尸合挖同一块，速度相加。
- 只能挖到 {{config:dig/reach}} 格以内的方块。

### 背包

每只僵尸出生时自带一些方块，背包满了就不再收集。背包上限为 0 时，既不挖也不搭。

{{moontable 僵尸和尸壳自带=config:tiers/normal/start_blocks | 僵尸和尸壳背包=config:tiers/normal/bag_size | 狂暴形态自带=config:tiers/raged/start_blocks | 狂暴形态背包=config:tiers/raged/bag_size}}

狂暴骷髅不带背包，充能时会挖开 {{config:raged_skeleton/dig_reach}} 格内挡住视线的方块。

死亡时掉落背包里 {{pct config:death_drop}} 的方块。
