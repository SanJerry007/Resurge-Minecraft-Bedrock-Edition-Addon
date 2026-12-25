史莱姆打散之后，还会自己聚回来。

### 重组

{{config:slime/merge_range}} 格内有三只一样大的史莱姆，而且都已经存活了一段时间，就会合成一只大一号的。月亮越亮，合得越快。

{{moontable 合并前的秒数（0 为不会合并）=config:slime/merge_seconds}}

### 粘住

被大史莱姆撞到，会减速 {{config:slime/stick_seconds}} 秒。

### 史莱姆王

峨眉月[炼药夜](#night)最后一波的头领，有四格多高。

- **压顶**：蹲下蓄力，地上亮起一圈绿光，{{ticks config:slime/king/warn_ticks}} 秒后它跳起来压向那里，圈内的人受到 {{config:slime/king/damage}} 点伤害。离得远时它会一路跳过来，树林也挡不住它。
- **吞噬**：站在圈中间会被它吞进肚子，最多 {{config:slime/king/hold_seconds}} 秒。在里面打它 {{config:slime/king/release_damage}} 点伤害，它就会把你吐出来。
- **碎而复聚**：倒下后碎成几只大史莱姆。{{config:slime/king/regrow_seconds}} 秒后还剩两只以上，它们就会聚回一只史莱姆王，每只碎块给它 {{config:slime/king/piece_health}} 点生命。聚回来的只有这一次机会。

### 对策

- 地上亮起绿圈就往外走。
- 史莱姆王碎开以后，马上把那几只大的清掉。
- 平时从小的开始清，别只顾着打大的。
- 用水流或围墙把它们隔开，凑不够三只就合不起来。
