骷髅会飞，还会召唤蠹虫。

{{include fly}}

{{include silverfish}}

{{include moon-rage}}

{{include reborn}}

触发后，{{weight @:events/resurge:random_select_rage/randomize 0}} 的概率直接狂暴，{{weight @:events/resurge:random_select_rage/randomize 1}} 的概率进入死门。

### 死门

- 获得{{effects @:events/resurge:random_select_rage/randomize/1/queue_command/command}}。
- 每 {{@:component_groups/resurge:death_door_property/minecraft:damage_over_time/time_between_hurt}} 秒受到 {{@:component_groups/resurge:death_door_property/minecraft:damage_over_time/damage_per_hurt}} 点伤害，直到死亡。
- 射箭间隔缩短到 {{@:component_groups/resurge:death_door_ranged_mode/minecraft:behavior.ranged_attack/attack_interval_min}}–{{@:component_groups/resurge:death_door_ranged_mode/minecraft:behavior.ranged_attack/attack_interval_max}} 秒。
- 被攻击时，反弹 {{digits @:component_groups/resurge:damage_reborn/minecraft:damage_sensor/triggers/3/on_damage/event}} 点真实伤害。

### 激发

被闪电击中时立刻狂暴。
