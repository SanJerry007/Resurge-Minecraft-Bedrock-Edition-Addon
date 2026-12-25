追同一个目标、相距不超过 {{config:squad/range}} 格的僵尸会组成小队，每 {{config:squad/think_seconds}} 秒重新分工一次。

{{moontable 小队人数=config:squad/size | 工兵=config:squad/engineers | 包抄=config:squad/flankers}}

### 分工

| 角色 | 行动 |
| --- | --- |
| 工兵 | 挖墙、垫高和铺路，全队走同一条通道 |
| 运输 | 就近挖材料，在 {{config:squad/share_range}} 格内交给工兵 |
| 突击 | 有路可走时直接冲向目标 |
| 包抄 | 绕到目标的侧面或背后 |

离得近、背包里有方块的僵尸优先担任工兵。工兵死亡后，会有同伴补上。

### 避开危险

有同伴死去的地方，{{config:danger/seconds}} 秒内会被当作危险区域，{{config:danger/radius}} 格范围内尽量绕开。
