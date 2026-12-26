---
title: 复生Wiki:编辑指南
category: 复生Wiki
alias: 编辑指南
brief: 页面的文件格式、章节次序、模板和文字规范
icon: item:minecraft:writable_book
---
{{for|本站的来历和许可|关于复生Wiki}}

**编辑指南**说明复生Wiki页面的文件格式、章节次序、模板和文字规范。

## 修改页面

1. 点击页面上方或标题右侧的“编辑”，GitHub会打开该页面的源文件。
2. 修改内容，填写说明并提交。没有写入权限时，GitHub会建立派生仓库并发起拉取请求。
3. 修改合并后，网站会自动重新生成。

在本地生成网站需要Python 3.12或更高版本。在命令后写出页面的文件名时，只生成这些页面：

```
pip install markdown-it-py numpy pillow
python tools/wiki.py
python tools/wiki.py --out preview zombie husk
```

页面中的数值、表格和图片在生成网站时从附加包的文件中读取。引用了不存在的名称、数值或小节时，生成会停止并指出所在的页面。

## 页面文件

每个页面是`wiki/pages/`中的一个文件，文件名就是网址。生物、物品、方块和结构的文件名与命名空间ID的后半部分相同。

| 文件夹 | 内容 |
|---|---|
| `mobs` | 生物 |
| `items`、`blocks` | 物品和方块 |
| `structures` | 生成结构 |
| `events` | 月亮活动和遭遇 |
| `mechanics` | 游戏机制 |
| `commands` | 命令 |
| `lists` | 列表 |
| `tutorials` | 教程 |
| `main` | 首页和说明页 |

版本页由`更新日志.md`生成，分类页由`wiki/categories.json`生成，导航框的内容位于`wiki/navboxes.json`，侧边栏和通知位于`wiki/site.json`。

文件的开头是页头，其后是Markdown正文：

```
---
title: 月亮碎片
category: 物品, 原材料
alias: Moon Debris
brief: 夜间死亡的怪物和头领掉落的材料
id: moon_debris
---
{{Infobox item}}

**月亮碎片（Moon Debris）**是一种由怪物在夜间掉落的材料。

## 获取

### 生物掉落物

{{Drop sources}}
```

| 页头 | 内容 |
|---|---|
| `title` | 页面标题 |
| `category` | 所属的分类，必须是`wiki/categories.json`中的名称 |
| `alias` | 同样指向本页的名称，包括英文名、旧名和常见叫法；`尸臭#尸臭`指向本页的小节 |
| `brief` | 显示在搜索结果中的一句话，25字以内，末尾不加句号 |
| `id`、`ids` | 命名空间ID的后半部分，与文件名不同或一页介绍多个事物时填写 |
| `also` | 由本页一并介绍的其他实体 |
| `chests`、`goods` | 结构的战利品表 |
| `icon` | 在导航框和搜索结果中代表本页的图标，例如`item:minecraft:clock` |
| `almanac` | [[月历]]中这种生物的两三句话，只用于生物页面，不填写就不会出现在月历里 |

## 页面结构

页面从上到下依次为：顶注，信息框，教程指示框，简介，目录，正文，参见，注释，参考，导航。目录在标题不少于4个时自动出现。

简介是一到两句定义，主语加粗并带英文名。正文从二级标题开始，各类页面的二级标题依照下表的次序，没有内容的省略：

| 页面 | 二级标题 |
|---|---|
| 生物 | 生成，变种，掉落物，行为，音效，数据值，历史，你知道吗，画廊，参见，导航 |
| 物品 | 获取，用途，音效，数据值，历史，你知道吗，画廊，导航 |
| 方块 | 生成，获取，破坏，用途，数据值，历史，你知道吗，画廊，导航 |
| 结构 | 生成，生物，结构，战利品，数据值，历史，你知道吗，画廊，参见，导航 |
| 月亮活动 | 生成，行为，数据值，历史，你知道吗，画廊，参见，导航 |
| 机制 | 依照“组成、规则、数值、影响”的次序自定，其后为历史，画廊，参见，导航 |
| 命令 | 语法，参数，结果，示例，历史，参见，导航 |
| 教程 | 依照准备、寻找、应对、结束的次序自定，其后为参见，导航 |

一项内容只在一个页面中完整叙述，其他页面用一两句话概括，并在小节标题下用`{{main|页面}}`指向该页面。例如死而复生的判定规则位于“[[死而复生]]”，各生物的页面只写该生物自己的表现。

## 链接

| 写法 | 指向 |
|---|---|
| `[[月亮]]` | 标题或别名为“月亮”的页面 |
| `[[月亮|月相]]` | 同上，显示为“月相” |
| `[[月亮#月相]]`、`[[#掉落物|掉落物]]` | 页面中的小节、本页的小节 |
| `[[骨头]]` | 本站没有页面的原版物品、方块、生物、状态效果和生物群系，自动指向[[mcw:Minecraft Wiki|Minecraft Wiki]] |
| `[[mcw:区域难度|区域难度]]` | Minecraft Wiki中的其他条目，或本站有同名页面时原版的条目 |
| `[文字](https://example.com)` | 其他网站 |

名称在一个小节中第一次出现时链接，同一段落内不重复，标题和代码中不放链接。

## 数值

附加包中的数值用路径引用，附加包修改后页面随之更新：

| 写法 | 结果 |
|---|---|
| `{{config:hunt/seconds}}` | `scripts/config.js`中的数值：{{config:hunt/seconds}} |
| `{{pct config:death_drop}}` | 概率：{{pct config:death_drop}} |
| `{{convert|config:grave/warn_ticks}}` | 游戏刻和秒：{{convert|config:grave/warn_ticks}} |
| `{{time|config:moon/dusk}}` | 一天中的时刻：{{time|config:moon/dusk}} |
| `{{zombie_raged:components/minecraft:health/value}}` | 实体文件中的数值：{{zombie_raged:components/minecraft:health/value}} |
| `{{@:components/minecraft:health/value}}` | 同上，实体为本页的生物 |
| `{{hp|8}}`、`{{hp|config:death_door_reflect}}` | 生命值和伤害：{{hp|8}} |
| `{{range|2|4}}` | 区间：{{range|2|4}} |

## 模板

### 顶注和提示

| 模板 | 用途 |
|---|---|
| `{{vanilla page}}` | 附加包修改过的原版生物，指向Minecraft Wiki中的同名条目 |
| `{{main|页面|页面}}` | 小节的主条目 |
| `{{see also|页面|页面}}` | 相关页面 |
| `{{about|本条目的内容|其他内容|页面}}` | 区分同名内容 |
| `{{for|其他内容|页面}}` | 指向其他内容 |
| `{{redirect|名称|其他内容|页面}}` | 说明重定向 |
| `{{distinguish|页面}}` | 区分相似的名称 |
| `{{relevant tutorial|页面}}` | 指向教程 |
| `{{msgbox|标题|文字|icon=物品ID|type=yellow}}` | 消息框，加`mini=1`时用于小节 |
| `{{quote|文字|人物|出处}}` | 引文 |

### 图标和文字

图标链接用于信息框、表格、列表和导航框，不用于正文段落。

| 模板 | 结果 |
|---|---|
| `{{EntityLink|僵尸}}` | {{EntityLink|僵尸}} |
| `{{ItemLink|月之石}}` | {{ItemLink|月之石}} |
| `{{BlockLink|月石砖}}` | {{BlockLink|月石砖}} |
| `{{EffectLink|速度}}` | {{EffectLink|速度}} |
| `{{MoonLink|满月}}` | {{MoonLink|满月}} |
| `{{cmd|/resurge:moon 血月}}` | {{cmd|/resurge:moon 血月}} |
| `{{key|潜行}}` | {{key|潜行}} |
| `{{gamerule|mobGriefing}}` | {{gamerule|mobGriefing}} |
| `{{tc|yes}}`、`{{tc|no|文字}}`、`{{tc|partial}}` | 带底色的单元格 |
| `<ref>来源</ref>`、`<ref group="注">说明</ref>` | 参考和注释，页面末尾需要有`{{reflist}}`或`{{notelist}}` |

### 信息框

`{{Infobox entity}}`、`{{Infobox item}}`、`{{Infobox block}}`、`{{Infobox structure}}`和`{{Infobox command}}`从附加包中读取生命值、伤害、耐久度、ID等内容，参数只用于补充：

| 参数 | 用于 | 内容 |
|---|---|---|
| `images` | 所有信息框 | `平时:mob:zombie=成年+mob:zombie:baby=幼年;狂暴:mob:zombie_raged`，分号分隔标签页，加号分隔同一标签页中的图片，等号后为图注 |
| `type` | 生物 | 敌对生物、中立生物或友好生物 |
| `spawn`、`equipment`、`second` | 生物 | 生成地点、天然装备、第二条命的表现 |
| `damage`、`speed` | 生物 | 无法从文件中读取时手工填写 |
| `renewable` | 物品、方块 | 不可再生时填写`否` |
| `biomes`、`height`、`mobs` | 结构 | 生物群系、生成高度、生物 |

### 表格

普通表格使用Markdown语法，在表格的上一行写`{{wikitable|sortable center|caption=标题}}`可以添加排序、居中和标题。以下模板从附加包中生成表格：

| 模板 | 内容 |
|---|---|
| `{{DropTable}}`、`{{Drop sources}}` | 生物的掉落物、掉落某物品的生物 |
| `{{LootChest|chests/watchtower|标题}}`、`{{LootChestItem}}` | 箱子中的战利品、含有某物品的箱子 |
| `{{Book table|文件名=相关条目}}` | 成书的书名、作者和内容，取自`loot_tables/books/` |
| `{{Crafting}}`、`{{Smelting}}`、`{{Crafting usage}}` | 合成配方、烧炼配方、以本物品为材料的配方 |
| `{{Spawn table}}`、`{{Equipment table}}` | 自然生成的条件、自然生成的装备 |
| `{{Moon table|行名=config:rebirth|行名=pct config:dice}}` | 随月亮等级变化的数值。加上`blood=no`时省略血月一列 |
| `{{Phase table}}` | 八种月相 |
| `{{Raid times|blood}}`、`{{Cast table|blood}}`、`{{Gift table|blood|eclipse}}` | 月亮活动的来袭时间、来袭者、怪物获得的状态效果 |
| `{{Captain table}}`、`{{Encounter table}}` | 头领、遭遇 |
| `{{Dig table|cobblestone|oak_planks}}`、`{{Hardness table}}` | 若干方块或所有方块的挖掘时间 |
| `{{Target table|zombie|husk}}`、`{{Family list|undead}}` | 生物的攻击目标、族群的成员 |
| `{{Structure blocks}}`、`{{Layers}}` | 结构的构成方块、逐层平面图 |
| `{{ID table}}`、`{{Block states table|状态=描述}}` | 命名空间ID、方块状态 |
| `{{Sound table|受伤=mob.zombie_raged.hurt}}` | 音效；由脚本播放时在ID后写音量和音高 |
| `{{HistoryTable|0.3.0=加入了X。|0.4.0=将X改为Y。;;移除了Z。}}` | 历史，旧版本在前，双分号分隔同一版本的多项改动 |
| `{{Navbox|mobs}}` | 导航框：`mobs`、`items`、`blocks`、`features`、`commands`、`versions`、`tutorials` |
| `{{Box list|items/工具}}`、`{{Box grid|mobs/敌对生物/僵尸类}}` | 导航框中一组页面的列表、头像网格 |
| `{{Block table}}`、`{{All recipes}}`、`{{Version list}}` | 所有方块、所有配方、所有版本 |

### 图片

| 模板 | 用途 |
|---|---|
| `{{thumb|图片|图注|width=250|side=left}}` | 缩略图，默认靠右 |
| `{{picture|图片|width=300|alt=说明}}` | 不带边框的图片，用于表格 |
| `{{gallery|图片=图注|图片=图注|height=120}}` | 画廊 |

图片由附加包和原版的模型、材质渲染而成，用名称引用：

| 名称 | 图片 |
|---|---|
| `mob:zombie_raged` | 生物；可以加状态、盔甲和手持物品，例如`mob:zombie:baby`、`mob:creeper:charged`、`mob:zombie:iron_armor+iron_sword`。`mob:zombie:fallen`为倒地的样子，`mob:zombie:swing@0.2`为动画`animation.resurge.swing`第0.2秒的样子 |
| `item:resurge:moon_rock` | 物品 |
| `block:resurge:gravestone` | 方块 |
| `structure:graveyard` | 结构；加`:back`、`:left`、`:right`改变方向 |
| `moon:满月`、`moon:血月` | 月相和月亮活动 |
| `scene:graveyard`、`scene:moon_altar:血月` | 夜空下的结构 |
| `stage:dig_wall` | 由`wiki/stages/dig_wall.json`描述的场景 |

图注写明图中的内容，末尾不加句号。

场景由方块、生物和光点组成，从东南方向观看：

```
{
  "blocks": {"g": "grass_block", "c": "cobblestone", "s": ["oak_stairs", {"weirdo_direction": 0}]},
  "floors": [
    ["ggggg", "ggggg", "ggggg"],
    ["....c", "...sc", "....c"]
  ],
  "mobs": [["zombie:iron_pickaxe", 2, 1, 1, "east"], ["creeper", 0, 1, 2, "south"]],
  "items": [["resurge:cold_ember", 0, 1, 1]],
  "motes": [["dust", 4, 1.5, 1, 0.4, 10]],
  "rings": [[2, 1, 1, 2.5]],
  "bolts": [[4, 1, 1, 5]]
}
```

| 键 | 内容 |
|---|---|
| `blocks` | 字母代表的方块，需要时附上方块状态 |
| `floors` | 从最低一层起的每一层；每一行是由北到南的一排，每个字母是由西到东的一个方块，`.`为空气 |
| `structure` | 一座结构的名称，代替`floors`，或者与它一起使用 |
| `mobs` | 生物，脚下位置的东西、上下、南北坐标（从0开始，以格计），朝向 |
| `items` | 地上或空中的物品：命名空间ID，三个坐标 |
| `motes` | 灰尘：颜色，三个坐标，散布半径，数量；颜色的名称位于`scripts/core/fx.js` |
| `rings` | 地上的一圈白点：三个坐标，半径 |
| `bolts` | 落下的闪电：三个坐标，高度 |
| `yaw` | 观看的方向：`-135`东南（默认），`135`西南，`45`西北，`-45`东北 |
| `night` | 夜晚的背景，空字符串为普通夜晚，也可以是月亮活动的名称；此时`floors`可以为空，生物站在草地上 |

## 文字规范

### 语气

- 使用第三人称、陈述句和现在时，称“玩家”，生物用“它”。教程可以用“你”。
- 只写当前版本的内容，改动写入“历史”一节。
- 写明条件、对象、范围、概率、持续时间和例外；没有依据的内容不写。
- 不使用比喻、拟人、感叹号、评价和劝告；攻略写入教程。

### 用词

| 使用 | 不使用 |
|---|---|
| 生成 | 刷新、刷出 |
| 生命值 | 血量、血 |
| 概率 | 几率、运气 |
| 攻击目标、追踪 | 仇恨、锁定 |
| 命令 | 指令 |
| 魔咒 | 附魔（指锋利、保护等时） |
| 生物群系 | 群系 |
| 友好生物 | 友善生物 |
| 破坏、挖掘 | 挖掉、敲掉 |

### 名称

- 物品、方块、生物、生物群系和状态效果使用游戏内显示的中文名称。官方中文Minecraft Wiki使用Java版的译名，名称不同时写入简介和`alias`，例如“**极寒之噬（Frostbite）**，在Java版中称为**冻尸**”。
- 英文名只出现在简介的首句和术语第一次定义处。
- 游戏内的文字使用引号，书名和作品名使用书名号，命令、命名空间ID和文件名使用等宽字体。

### 数字

- 使用阿拉伯数字，数字与单位之间不加空格：`5只`、`3格`、`20%`。
- 游戏刻后注明秒：`160游戏刻（8秒）`。时刻写作`第13000刻（19:00）`。
- 状态效果和魔咒的等级使用大写拉丁字母：`缓慢IV`。
- 范围写明形状：`半径16格内`、`水平半径16格、垂直半径8格内`。

### 历史

- 只记录已发布的版本和正在测试的版本，每项改动一句：`加入了X。`、`将X由A改为B。`、`X不再Y。`
- 不写原因和评价，不写错误修复。
