触发后，{{weight @:events/resurge:random_select_rage/randomize 0}} 的概率直接狂暴，{{weight @:events/resurge:random_select_rage/randomize 1}} 的概率进入逝者不休。

### 逝者不休

- 获得{{effects @:events/resurge:random_select_rage/randomize/1/queue_command/command}}。
- 每 {{@:component_groups/resurge:send_event/minecraft:damage_over_time/time_between_hurt}} 秒受到 {{@:component_groups/resurge:send_event/minecraft:damage_over_time/damage_per_hurt}} 点伤害，直到死亡。
- 不断向 {{@:component_groups/resurge:send_event/minecraft:behavior.send_event/event_choices/0/max_activation_range}} 格内的僵尸族发出信号，每次有 {{weight @:events/resurge:random_rage/randomize 1}} 的概率让对方狂暴。
