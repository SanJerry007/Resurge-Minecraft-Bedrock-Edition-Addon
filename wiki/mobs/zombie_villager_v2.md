僵尸村民是个赌徒。它走得很慢，但每一击有多重全看运气，可能只掉一点血，也可能直接致命。它会爬墙，不怕阳光。

### 掷骰子

下一击的点数是提前掷好的。离你 {{config:dice/range}} 格以内时，它头顶的光就是点数：

| 光 | 机会 | 伤害 |
| --- | --- | --- |
| 灰 | {{pct config:dice/faces/0/share}} | {{@:component_groups/resurge:dice_low/minecraft:attack/damage/min}}–{{@:component_groups/resurge:dice_low/minecraft:attack/damage/max}} |
| 金 | {{pct config:dice/faces/1/share}} | {{@:component_groups/resurge:dice_mid/minecraft:attack/damage/min}}–{{@:component_groups/resurge:dice_mid/minecraft:attack/damage/max}} |
| 红 | {{pct config:dice/faces/2/share}} | {{@:component_groups/resurge:dice_high/minecraft:attack/damage/min}}–{{@:component_groups/resurge:dice_high/minecraft:attack/damage/max}} |

打中别人，或者自己挨了打，它都会重新掷一次。挨打时能听见一声响，音越高点数越大。头顶是红光时别站在它面前，先用箭打它一下。

### 仇视

每 {{@:components/minecraft:mob_effect/cooldown_time}} 秒对 {{@:components/minecraft:mob_effect/effect_range}} 格内的目标施加 {{@:components/minecraft:mob_effect/effect_time}} 秒缓慢。

{{include kin}}
