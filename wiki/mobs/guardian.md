守卫者单独一只不难对付，麻烦的是第二只。

### 电网

两只守卫者相距 {{config:guardian/net/length}} 格以内，中间又没有墙挡着时，会拉起一道看得见的电网。离这条线 {{config:guardian/net/width}} 格以内会被电，每半秒一次。

{{moontable 每次伤害=config:guardian/net/damage}}

### 放电

受到致命一击时，有概率开始蓄电，周围亮起一圈光点。{{ticks config:guardian/shock/warn_ticks}} 秒后，{{config:guardian/shock/radius}} 格以内泡在水里的玩家受到 {{config:guardian/shock/damage}} 点伤害。

{{moontable 触发概率=pct config:guardian/shock_chance}}

### 对策

- 先盯住一只打。少一只，电网就断一道。
- 电网和放电都只伤水里的人。用海绵吸出一块空地，站在上面就不怕电。
- 看到光圈就往外游。
