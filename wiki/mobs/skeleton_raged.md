狂暴骷髅会用闪电反击，还能靠能量屏障挡下伤害。

{{include fly}}

{{include silverfish}}

### 能量反击

受到攻击、弹射物、魔法或音爆伤害时，平时有 {{one_in @:component_groups/resurge:damage_stage0/minecraft:damage_sensor/triggers/3/on_damage/filters/all_of/1/any_of/0/all_of/1/value}} 的概率、充能时有 {{one_in @:component_groups/resurge:damage_stage0/minecraft:damage_sensor/triggers/3/on_damage/filters/all_of/1/any_of/1/all_of/1/value}} 的概率，用闪电劈向攻击者。

### 能量屏障

同样的伤害也可能被完全挡下，并让它进入充能。

{{moontable 非致命伤害=barrier @ 1 | 致命伤害=barrier @ 0}}

### 充能

被闪电击中，或触发能量屏障后进入充能，持续 {{@:component_groups/resurge:power_mode_controller/minecraft:timer/time}} 秒。

- 获得{{effects @:events/resurge:has_power/sequence/0/queue_command/command}}。
- 射箭间隔缩短到 {{@:component_groups/resurge:power_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/min}}–{{@:component_groups/resurge:power_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/max}} 秒。
