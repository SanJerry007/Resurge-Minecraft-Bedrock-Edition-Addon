离目标 {{config:squad/range}} 格以内、追同一个目标的僵尸会组成小队，每 {{config:squad/think_seconds}} 秒重新分工一次。

{{moontable 小队人数=config:squad/size | 工兵=config:squad/engineers | 进攻方向=config:squad/routes}}

### 分工

| 角色 | 行动 |
| --- | --- |
| 工兵 | 挖墙、垫高和铺路，全队走同一条通道 |
| 运输 | 就近挖材料，在 {{config:squad/share_range}} 格内交给工兵 |
| 突击 | 有路可走时直接冲向目标，通道打开后跟着通过 |

离得近、背包里有方块的僵尸优先担任工兵。工兵死亡后，会有同伴补上。

### 多路围攻

同一个目标的几支小队会从不同方向进攻：第一支正面进攻，其余的依次分到背后和两侧。每 {{config:squad/route_min}} 只僵尸可以多开一路。

- 各队避开彼此的突破口，不会挤在同一个洞。
- 只差最后一块方块时，会等其他几路就位，一起破墙。
- 目标在移动时，侧翼小队会赶往目标将要到达的位置。

{{moontable 互相等待的秒数=config:squad/sync_seconds | 预判目标几秒后的位置=config:squad/intercept_seconds}}

### 选择路线

走不通时，小队把走路、跳跃、挖墙、铺路和垫高都折算成时间，选总时间最短的路线。绕路更快就绕路，挖穿更快就挖穿，墙上有较软的方块时会挑软的挖，也会向下挖到躲在地下的目标。

### 避开危险

有同伴死去的地方，{{config:danger/seconds}} 秒内会被当作危险区域，{{config:danger/radius}} 格范围内尽量绕开。
