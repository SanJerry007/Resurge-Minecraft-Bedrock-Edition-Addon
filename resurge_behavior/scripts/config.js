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
    "workers": 3, // 最多几只合挖一块
    "reach": 3,
    "gather_range": 6 // 缺方块时在多大范围里找材料
  },
  "squad": {
    "range": 32, // 追同一个目标、且在这个距离内的僵尸组成小队
    "size": [1, 3, 4, 5, 6], // 每支小队最多几只
    "engineers": [1, 1, 2, 2, 3], // 每支小队的工兵数量
    "routes": [1, 1, 2, 3, 4], // 最多从几个方向进攻：正面、背后、左、右
    "route_min": 3, // 每多开一路至少要有几只
    "spread_seconds": 4, // 在别队的突破口或不归自己的方向动工，每格多算几秒
    "sync_seconds": [0, 0, 1, 2, 3], // 各路约好同时破墙，最多互相等几秒
    "intercept_seconds": [0, 0, 0.5, 1, 1.5], // 侧翼赶往目标几秒后的位置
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
    "path_nodes": 2400 // 一次寻路最多展开的格子
  },
  "rebirth": { // 亡灵受到致命一击时死而复生
    "chance": [0, 0.03125, 0.0625, 0.125, 0.25],
    "rage_share": 0.6 // 复生后直接狂暴的占比，其余进入逝者不休或死门
  },
  "hunt": { "chance_per_second": [0.01, 0.015, 0.02, 0.025, 0.03], "seconds": 8 },
  "moon_rage_seconds": 30, // 满月夜开始后，普通亡灵在这么久之内陆续狂暴；满月夜结束后同样陆续平静
  "death_door_reflect": 1, // 死门状态的骷髅受到攻击时，反伤给攻击者的真实伤害
  "raged_skeleton": {
    "barrier_chance": [0.015625, 0.0208, 0.0278, 0.037, 0.0476], // 完全挡下一次伤害，并进入充能
    "barrier_chance_fatal": 0.2,
    "thunder_chance": 0.1, // 用闪电反击
    "thunder_chance_powered": 0.2,
    "powered_seconds": 16,
    "dig_reach": 4 // 充能时挖开这个距离内挡住视线的方块
  },
  "death_drop": 0.5, // 死亡时掉落背包里的比例
  "respawn": [["resistance", 10, 4], ["strength", 10, 0], ["absorption", 30, 1], ["night_vision", 30, 1]], // 复活后的保护：效果、秒、等级（0 为 1 级）
  "items": {
    "red_core": { "seconds": 16, "after_seconds": 10 }, // 狂暴多久，之后虚弱多久
    "blue_core": { "seconds": 16 },
    "lightning_core": { "range": 48, "bolts": 3 },
    "moon_silk": { "seconds": 20 },
    "zombie_leather": { "seconds": 60 },
    "zombie_brain": { "experience": [30, 60] },
    "night_watcher": { "bonus_damage": [2, 4, 6, 8, 10], "slow_seconds": 3 }, // 随月相变化
    "thunder_trident": { "return_seconds": 1 },
    "ritual_stone": { "health": 2, "max_uses": 10, "hunted_minutes": 20 }
  }
};
