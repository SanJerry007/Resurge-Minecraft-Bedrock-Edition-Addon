# entity.husk

## desertification

**循环：**是

**周期：**4s

**描述：**按顺序将脚下方块进行替换。

| 时间 | 命令                                                         |
| ---- | ------------------------------------------------------------ |
| 0.00 | /execute if block ~~-1~ gravel run setblock ~~-1~ sand replace<br />/execute if block ~~-1~ coarse_dirt run setblock ~~-1~ gravel replace<br />/execute if block ~~-1~ dirt_with_roots run setblock ~~-1~ coarse_dirt replace<br />/execute if block ~~-1~ grass_path run setblock ~~-1~ coarse_dirt replace<br />/execute if block ~~-1~ dirt run setblock ~~-1~ coarse_dirt replace<br />/execute if block ~~-1~ podzol run setblock ~~-1~ coarse_dirt replace<br />/execute if block ~~-1~ grass_block run setblock ~~-1~ dirt replace<br />/execute if block ~~-1~ mud run setblock ~~-1~ dirt replace<br />/execute if block ~~-1~ farmland run setblock ~~-1~ podzol replace |

```mermaid
graph LR
	耕地 --> 灰化土
	灰化土 --> 砂土
	草方块 --> 泥土
	泥土 --> 砂土
	砂土 --> 砂砾
	砂砾 --> 沙子
```


## biome_detector

**循环：**是

**周期：**2s

**描述：**触发 resurge:check_biome 事件，根据所处群系是否为沙漠/沙滩，切换群系强化。
