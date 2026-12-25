末影人是偷墙的贼。躲在屋里并不能让它放过你。

### 偷墙

你待在四面有墙的地方时，末影人会闪到墙外，对着一块墙蓄力 {{ticks config:enderman/steal/warn_ticks}} 秒，墙上冒出紫色光点，然后把这块墙搬走。每位玩家每 {{config:enderman/steal/every_seconds}} 秒最多被偷一块，硬度超过 {{config:enderman/steal/hardness}} 的方块它搬不动，例如黑曜石。

残月夜里所有末影人都会这么做。平时要月亮亮到弦月以上，而且正有僵尸围攻你，它们才来帮忙。

杀死它，被偷走的方块会全部掉落。

### 逼近

残月夜，末影人每 {{config:enderman/creep/every_seconds}} 秒向你闪近一步，到 {{config:enderman/creep/strike_distance}} 格以内就动手，不需要你看它。

### 闪到背后

被激怒的末影人会闪到你身后。身后先响起声音、冒出光点，{{ticks config:enderman/blink/warn_ticks}} 秒后它才出现。

{{moontable 每半秒的概率=pct config:enderman/blink/chance}}

### 残影

受到致命一击时，有概率只是打中了影子：本体带着一半生命从远处回来，原地留下一只末影螨。末影人见到末影螨会先去打它。

{{moontable 触发概率=pct config:enderman/echo_chance}}

### 对策

- 站在水里，末影人不会靠近。
- 偷墙时打它一下，它就偷不成了，但你也激怒了它。
- 背靠墙站，它没有地方闪到你身后。
