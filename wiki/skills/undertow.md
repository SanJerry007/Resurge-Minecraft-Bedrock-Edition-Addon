### 拖人下水

你在水里，溺尸游到你 {{config:drowned/grab/range}} 格以内时，会抓住你的脚往下拖。先是一阵气泡，{{ticks config:drowned/grab/warn_ticks}} 秒后开始下沉，持续 {{config:drowned/grab/seconds}} 秒。打中它，它就松手。

### 掀船

船停在溺尸头顶时，船底会咚咚作响，{{ticks config:drowned/capsize/warn_ticks}} 秒后整条船被掀翻，你会掉进水里。船不会坏，追上去还能再坐。一直划着就掀不到。

同一位玩家两次被抓或被掀船之间，至少隔一段时间：

{{moontable 间隔（秒）=config:drowned/every_seconds}}

### 三叉戟预判

拿着三叉戟时，会算上你移动的方向。

{{moontable 预判=config:drowned/trident/lead | 散布=config:drowned/trident/spread}}
