狂暴骷髅会用闪电反击，还能靠能量屏障挡下伤害。

{{include fly}}

{{include silverfish}}

{{include archer}}

### 能量反击

受到攻击、弹射物、魔法或音爆伤害时，平时有 {{pct config:raged_skeleton/thunder_chance}} 的概率、充能时有 {{pct config:raged_skeleton/thunder_chance_powered}} 的概率，用闪电劈向攻击者。

### 能量屏障

同样的伤害也可能被完全挡下，并让它进入充能。致命伤害被挡下的概率是 {{pct config:raged_skeleton/barrier_chance_fatal}}，非致命伤害由月相决定：

{{moontable 挡下的概率=pct config:raged_skeleton/barrier_chance}}

### 充能

被闪电击中，或触发能量屏障后进入充能，持续 {{@:component_groups/resurge:power_mode_controller/minecraft:timer/time}} 秒。

- 获得{{effects @:events/resurge:has_power/sequence/0/queue_command/command}}。
- 射箭间隔缩短到 {{@:component_groups/resurge:power_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/min}}–{{@:component_groups/resurge:power_ranged_mode/minecraft:behavior.ranged_attack/attack_interval/max}} 秒。

{{include kin}}
