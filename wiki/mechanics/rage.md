僵尸、尸壳、溺尸和骷髅都有平静与狂暴两种形态。

### 怎样会狂暴

- 满月的夜晚，会在 {{zombie:component_groups/resurge:moon_rage_timer/minecraft:timer/time}} 秒内狂暴，天亮后恢复。
- 受到致命一击时死而复生，其中一部分直接狂暴。
- 附近有同类处于逝者不休，收到了它的信号。
- 骷髅被闪电击中。

### 死而复生

{{moontable 触发概率=rebirth zombie}}

僵尸族触发后，{{weight zombie:events/resurge:random_select_rage/randomize 0}} 的概率狂暴，{{weight zombie:events/resurge:random_select_rage/randomize 1}} 的概率进入逝者不休。骷髅对应的是死门。

### 逝者不休

获得{{effects zombie:events/resurge:random_select_rage/randomize/1/queue_command/command}}，每 {{zombie:component_groups/resurge:send_event/minecraft:damage_over_time/time_between_hurt}} 秒受到 {{zombie:component_groups/resurge:send_event/minecraft:damage_over_time/damage_per_hurt}} 点伤害，并不断煽动周围的僵尸族狂暴，直到死亡。

### 死门

骷髅获得{{effects skeleton:events/resurge:random_select_rage/randomize/1/queue_command/command}}，攻击加快，并反弹受到的攻击。每 {{skeleton:component_groups/resurge:death_door_property/minecraft:damage_over_time/time_between_hurt}} 秒受到 {{skeleton:component_groups/resurge:death_door_property/minecraft:damage_over_time/damage_per_hurt}} 点伤害，直到死亡。
