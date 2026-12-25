远古守卫者是海底神殿的主人。

### 漩涡

你在 {{config:elder_guardian/range}} 格以内时，它会发出低沉的叫声，一圈光点向它收拢。{{ticks config:elder_guardian/warn_ticks}} 秒后漩涡开始，把看得见的玩家吸向它，持续 {{ticks config:elder_guardian/pull_ticks}} 秒。漩涡停下时它会放电，{{config:elder_guardian/shock/radius}} 格以内泡在水里的玩家受到 {{config:elder_guardian/shock/damage}} 点伤害。

{{moontable 两次漩涡的间隔（秒）=config:elder_guardian/every_seconds}}

### 吞食

受到致命一击时，如果 {{config:elder_guardian/devour_range}} 格以内还有守卫者，它有概率把它们全部吞掉，每只恢复 {{pct config:elder_guardian/devour_heal}} 的生命。

{{moontable 触发概率=pct config:elder_guardian/devour_chance}}

### 对策

- 光点收拢时躲到墙后，漩涡吸不动你。
- 最后一击之前，先把附近的守卫者清干净。
