---
title: 命令
category: 命令
alias: Commands, 指令
brief: 《复生》加入的四条命令
icon: block:minecraft:command_block
---
{{vanilla page}}

{{thumb|block:minecraft:command_block|命令方块|width=150}}

**命令（Commands）**是通过输入文本执行的高级功能。《复生》在[[mcw:命令|原版命令]]之外加入了四条命令，用于控制[[月相]]、[[月亮活动]]和[[遭遇]]。

## 使用

命令可以在[[mcw:聊天栏|聊天栏]]中输入，也可以由[[mcw:命令方块|命令方块]]执行。在聊天栏中输入时，命令前需要添加斜杠`/`。

使用《复生》的命令需要满足以下条件：

- 世界已启用[[mcw:作弊|作弊]]。
- 执行者的[[mcw:权限等级|权限等级]]不低于1，即拥有管理员权限的玩家或命令方块。

所有命令都位于命名空间`resurge`下，因此不会与原版命令冲突，例如{{cmd|/resurge:raid}}与原版Java版的{{cmd|/raid}}没有关联。输入{{cmd|/resurge:}}后，游戏会列出所有命令和可用的参数。

命令的参数值为中文，与游戏语言无关。

## 语法表示

在各命令的页面中，语法使用以下符号表示：

| 符号 | 含义 |
|---|---|
| 普通文字 | 按原样输入 |
| `<名称: 类型>` | 必需的参数，需要替换为合适的值 |
| `[名称: 类型]` | 可选的参数，可以省略 |

《复生》的命令使用以下类型的参数：

| 类型 | 含义 |
|---|---|
| `resurge:phase` | 枚举，八种月相之一 |
| `resurge:event` | 枚举，三种月亮活动之一，或`平静` |
| `resurge:kind` | 枚举，六种遭遇之一 |
| `Boolean` | 布尔值，`true`或`false` |

## 命令列表

| 命令 | 参数 | 描述 |
|---|---|---|
| [[命令/night|/resurge:night]] | `<phase: resurge:phase>` | 将时间推进至指定月相的傍晚 |
| [[命令/moon|/resurge:moon]] | `<event: resurge:event>` | 指定当天的月亮活动 |
| [[命令/encounter|/resurge:encounter]] | `<kind: resurge:kind>` | 触发指定的遭遇 |
| [[命令/raid|/resurge:raid]] | `[last: Boolean]` | 在夜晚立即使怪物来袭一次 |

### 执行条件

{{wikitable|center}}
| 命令 | 命令方块 | 和平难度 | 时间限制 | 作用范围 |
|---|---|---|---|---|
| [[命令/night|/resurge:night]] | {{tc|yes|可用}} | {{tc|yes|可用}} | 无 | 整个世界 |
| [[命令/moon|/resurge:moon]] | {{tc|yes|可用}} | {{tc|no|执行失败}} | 无 | 整个世界 |
| [[命令/encounter|/resurge:encounter]] | {{tc|partial|需配合{{cmd|/execute}}}} | {{tc|no|执行失败}} | 无 | 执行者所在的一组玩家 |
| [[命令/raid|/resurge:raid]] | {{tc|yes|可用}} | {{tc|no|执行失败}} | 仅夜晚 | 主世界中的所有玩家 |

除上述命令外，部分原版命令也可以作用于《复生》的内容，例如使用[[mcw:命令/summon|{{cmd|/summon}}]]生成附加包中的生物，或使用[[mcw:命令/give|{{cmd|/give}}]]获得附加包中的物品。

## 历史

{{HistoryTable|0.4.0=加入了{{cmd|/resurge:night}}、{{cmd|/resurge:moon}}、{{cmd|/resurge:encounter}}和{{cmd|/resurge:raid}}。}}

## 参见

- [[月亮]]
- [[月亮活动]]
- [[mcw:命令|命令]]

## 导航

{{Navbox|commands}}
