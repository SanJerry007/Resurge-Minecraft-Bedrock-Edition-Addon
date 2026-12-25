劫掠兽是一头活的攻城锤。

### 冲锋

你在 {{config:ravager/distance}} 格以外时，它会停下来咆哮，地上扬起一条尘土，那就是它要冲的路线。{{ticks config:ravager/warn_ticks}} 秒后它沿着这条线直冲过来，撞到你造成 {{config:ravager/damage}} 点伤害并把你撞飞。两次冲锋至少间隔 {{config:ravager/cooldown_seconds}} 秒。

### 撞墙

冲锋路上的墙，硬度不超过 {{config:ravager/max_hardness}} 的会被撞出一个三格宽、三格高的洞，例如木板、圆石、石砖和砖块。深板岩和黑曜石撞不开。

不管撞没撞开，它都会晕 2 秒，醒来后大吼一声，把旁边的人震开。

### 最后一冲

受到致命一击时，有概率撑住最后一口气，再冲一次才倒下。

{{moontable 触发概率=pct config:ravager/last_chance}}

### 对策

- 冲锋一旦开始就不会拐弯，看到尘土往旁边走两步。
- 引它去撞墙，趁它发晕的 2 秒打，在它吼之前退开。
