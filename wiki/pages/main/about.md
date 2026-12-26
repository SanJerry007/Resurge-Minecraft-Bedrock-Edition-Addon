---
title: 复生Wiki:关于
category: 复生Wiki
alias: 关于复生Wiki
icon: item:minecraft:book
brief: 本站的内容来源、许可和参与方法
---
{{for|附加包本身|复生|页面的写法|编辑指南}}

**复生Wiki**是关于Minecraft基岩版附加包《[[复生]]》的中文百科，目前有{{count|articles}}个条目和{{count|files}}张图片，内容对应版本{{count|version}}。

## 内容

条目分为[[生物]]、[[物品]]、[[方块]]、[[生成结构]]、[[月亮活动|世界事件]]、游戏机制、[[命令]]、[[教程]]和[[版本记录]]。复生没有修改的内容不在收录范围内，条目中提到时链接到中文[[mcw:Minecraft Wiki|Minecraft Wiki]]。

网站由复生的源代码仓库生成：

| 内容 | 来源 |
|---|---|
| 正文 | `wiki/pages/`中的Markdown文件 |
| 生命值、伤害、掉落物、概率等数值和表格 | 生成网站时从行为包和资源包的文件中读取 |
| 生物、物品、方块和结构的图片 | 生成网站时由模型、材质和结构文件渲染 |
| 版本页 | `更新日志.md` |
| 方块的硬度 | [EndstoneMC Bedrock Data](https://github.com/EndstoneMC/bedrock-data) |

仓库更新后，网站会自动重新生成。每个页面的修改记录可以通过页面上方的“查看历史”查看，全站的修改记录位于[[最近更改]]。

## 参与

任何人都可以修改条目，方法见[[编辑指南]]。对附加包或本站的问题和建议可以在[GitHub]($repo/issues)上提出。

## 许可

本站的正文和程序与复生一同以GNU通用公共许可证第3版（GPL-3.0）发布。方块的硬度数据来自EndstoneMC Bedrock Data，以知识共享署名4.0（CC BY 4.0）许可使用。

图片中原版生物、物品和方块的模型与材质归Mojang Studios所有，生成网站时取自Mojang公开的[bedrock-samples](https://github.com/Mojang/bedrock-samples)。

本站的版式参照中文Minecraft Wiki。本站与Minecraft Wiki、Mojang Studios和Microsoft没有从属关系，也不是Minecraft官方产品。

## 参见

- [[编辑指南]]
- [[特殊:所有页面|所有页面]]
- [[分类]]
