苦力怕是亡灵的爆破手。僵尸挖不动的墙，由它来开。

### 潜行

你盯着它时，它站着不动，最多忍 {{config:creeper/patience_seconds}} 秒。你一转身，它就加速靠近。

### 爆破

隔着墙进不去时，苦力怕会找到离你最近的位置，走到 {{config:creeper/breach_distance}} 格以内把墙炸开。同一时间只派一只，其余的在后面等，炸出能走的路就一起冲进来。两次爆破至少间隔 {{config:creeper/breach_seconds}} 秒。

引线点燃后，{{config:creeper/retreat}} 格内的亡灵会先退开。

### 临终引信

受到致命一击时，有概率不死，而是点燃自己。

{{moontable 点燃的概率=pct config:creeper/last_fuse_chance}}

### 对策

- 用眼睛钉住它，或者趁它不动时用弓解决。
- 听到嘶嘶声就再补一刀：点燃后的苦力怕只剩 1 点生命，打死就不会爆炸，还可能留下[残魂](#item-soul)。
- 硬度超过 {{config:creeper/breach_hardness}} 的方块它炸不开，也不会去试，例如黑曜石。
- 游戏规则 `mobGriefing` 关闭时，它不会炸墙。
