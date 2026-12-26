蜘蛛专门对付逃跑的人。直线逃跑、站上高处都会招来蛛网。

### 吐网

蜘蛛看见你逃跑或站在高处时，会停下抬头嘶叫，然后吐出一团蛛网。被击中会减速 {{config:spider/web/slow_seconds}} 秒，脚下留下一格蛛网，{{config:spider/web/stay_seconds}} 秒后消失。你站着不动，它偶尔也会吐一团过来。

月亮越亮，它越会算你下一步跑到哪里。1 是完全预判，0 是只瞄你现在的位置。

{{moontable 预判=config:spider/web/lead}}

射程是 {{config:spider/web/range}} 格，同一只蜘蛛每 {{config:spider/web/cooldown_seconds}} 秒吐一次，同一位玩家每 {{config:spider/web/gap_seconds}} 秒最多被瞄准一次。

### 围猎

弦月起，{{config:spider/pack/size}} 只以上的蜘蛛会先绕着你围成一圈，到齐后低吼一声，同时扑上来，然后退开重新围。

### 破腹

死亡时有概率钻出小蜘蛛。小蜘蛛有 {{spiderling:components/minecraft:health/value}} 点生命，存活 {{spiderling:components/minecraft:timer/time}} 秒。

{{moontable 破腹的概率=pct config:spider/burst_chance | 小蜘蛛数量=config:spider/spiderlings}}

### 对策

- 听到尖锐的嘶叫就急转弯，网会落在你原本要去的地方。
- 用剑割开脚下的蛛网。
- 围圈时背靠墙，别让它们围满一圈；先打掉一只，不够 {{config:spider/pack/size}} 只就围不起来。
