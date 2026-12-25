### 预判

箭会算上你跑动的方向。月亮越亮算得越准，散得越小。1 是完全预判，0 是只瞄你现在的位置。

{{moontable 预判=config:archer/lead | 散布=config:archer/spread}}

### 齐射

弦月起，{{config:archer/volley/size}} 只以上的射手看得见你时，会一起拉弓，头顶亮起光点，{{ticks config:archer/volley/warn_ticks}} 秒后同时放箭。箭不只瞄准你，还会落在你左右两侧，最多 {{config:archer/volley/max}} 支。每 {{config:archer/volley/every_seconds}} 秒一轮。

### 身法

你靠近到 {{config:archer/retreat/distance}} 格以内，它会往后跳开；你用弓或弩瞄准它，松手的瞬间它可能横移躲开。

{{moontable 后跳的概率=pct config:archer/retreat/chance | 闪避的概率=pct config:archer/dodge_chance}}
