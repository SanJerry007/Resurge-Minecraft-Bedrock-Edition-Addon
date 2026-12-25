离目标 {{config:squad/range}} 格以内、追同一个目标的僵尸会组成小队，每 {{config:squad/think_seconds}} 秒重新分工一次。

{{moontable 小队人数=config:squad/size | 工兵=config:squad/engineers | 包抄=config:squad/flankers}}

### 分工

| 角色 | 行动 |
| --- | --- |
| 工兵 | 挖墙、垫高和铺路，全队走同一条通道 |
| 运输 | 就近挖材料，在 {{config:squad/share_range}} 格内交给工兵 |
| 突击 | 有路可走时直接冲向目标，通道打开后跟着通过 |
| 包抄 | 绕开主攻方向，从目标背后接近 |

离得近、背包里有方块的僵尸优先担任工兵。工兵死亡后，会有同伴补上。

### 选择路线

走不通时，小队把走路、跳跃、挖墙、铺路和垫高都折算成时间，选总时间最短的路线。绕路更快就绕路，挖穿更快就挖穿，也会向下挖到躲在地下的目标。

### 避开危险

有同伴死去的地方，{{config:danger/seconds}} 秒内会被当作危险区域，{{config:danger/radius}} 格范围内尽量绕开。
