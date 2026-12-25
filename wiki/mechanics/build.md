僵尸够不到目标时，会用背包里的方块给自己开路。连续 {{config:squad/stuck_seconds}} 秒没有更接近目标，就会开始动手。

- **垫高**：目标在上方时，跳起来往脚下放方块。头顶被挡住时，会先挪到旁边。
- **铺路**：前面是深坑、虚空或液体时，在边缘停下，向前一格一格地铺。

普通形态每 {{config:tiers/normal/place_seconds}} 秒放一块，狂暴形态每 {{config:tiers/raged/place_seconds}} 秒放一块。

### 限制

- 搭出来的方块 {{config:limits/placed_seconds}} 秒后碎裂。
- 全世界最多同时存在 {{config:limits/placed_max}} 块。
- 全服每秒最多挖 {{config:limits/digs_per_second}} 块、放 {{config:limits/places_per_second}} 块。
- 游戏规则 `mobGriefing` 关闭时，不挖也不搭。
