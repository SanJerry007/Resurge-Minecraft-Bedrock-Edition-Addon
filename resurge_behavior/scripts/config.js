// 僵尸族脚本 AI 的全部数值。wiki 直接读取这个文件，所以里面只能写 JSON 和 // 注释。
// 长度为 5 的数组依次对应月亮亮度 0、1/4、1/2、3/4、1（新月到满月）。
export default {
  "mobs": {
    "minecraft:zombie": "normal",
    "minecraft:husk": "normal",
    "resurge:zombie_raged": "raged",
    "resurge:husk_raged": "raged",
    "resurge:drowned_raged": "raged"
  },
  "tiers": {
    "normal": {
      "start_blocks": [0, 2, 4, 6, 8], // 出生自带的方块
      "bag_size": [0, 4, 8, 12, 16], // 背包上限，为 0 时不挖也不搭
      "max_hardness": 1, // 能挖的最高硬度
      "dig_speed": 1,
      "place_seconds": 0.8
    },
    "raged": {
      "start_blocks": [4, 8, 12, 16, 20],
      "bag_size": [16, 24, 32, 40, 48],
      "max_hardness": 3,
      "dig_speed": 1.5,
      "place_seconds": 0.4
    }
  },
  "dig": {
    "seconds_per_hardness": 2.5, // 单只、速度为 1 时，每点硬度要挖多少秒
    "min_seconds": 0.25,
    "hunt_speed": 2, // 猎杀期间挖掘速度的倍率
    "hunt_seconds": 8,
    "workers": 3, // 最多几只合挖一块
    "reach": 3,
    "gather_range": 6 // 缺方块时在多大范围里找材料
  },
  "squad": {
    "range": 32, // 追同一个目标、且在这个距离内的僵尸组成小队
    "size": [1, 3, 5, 8, 12],
    "engineers": [1, 1, 2, 2, 3], // 工兵数量
    "flankers": [0, 0, 0, 2, 4], // 包抄数量
    "think_seconds": 0.5,
    "stuck_seconds": 1, // 这么久没有更接近目标，才开始挖和搭
    "share_range": 8 // 运输在这个距离内把方块交给工兵
  },
  "danger": { "seconds": 60, "radius": 3, "cost": 2 }, // 同伴死过的地方，寻路时绕开
  "limits": {
    "digs_per_second": 10, // 全服上限
    "places_per_second": 10,
    "placed_max": 400,
    "placed_seconds": 60, // 搭的方块多久后碎裂
    "path_nodes": 1200 // 一次寻路最多展开的格子
  },
  "skeleton": { "powered_seconds": 16, "reach": 4 }, // 狂暴骷髅充能时会挖开挡住视线的方块
  "death_drop": 0.5 // 死亡时掉落背包里的比例
};
