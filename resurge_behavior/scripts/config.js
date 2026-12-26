// 脚本用到的全部数值。wiki 直接读取这个文件，所以里面只能写 JSON 和 // 注释。
// 长度为 5 的数组依次对应月亮亮度 0、1/4、1/2、3/4、1（新月到满月）。
export default {
  "mobs": {
    "minecraft:zombie": "normal",
    "minecraft:husk": "normal",
    "minecraft:frostbite": "normal",
    "resurge:zombie_raged": "raged",
    "resurge:husk_raged": "raged",
    "resurge:frostbite_raged": "raged",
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
    "miss_seconds": 3, // 到了跟前却这么久没打中，就当作打不着，另开一个口
    "drop": 8, // 挖穿屋顶或跳下悬崖，最多落这么深
    "share_range": 8 // 运输在这个距离内把方块交给工兵
  },
  "danger": { "seconds": 60, "radius": 3, "cost": 2 }, // 同伴死过的地方，寻路时绕开
  "limits": {
    "digs_per_second": 10, // 全服上限
    "places_per_second": 10,
    "placed_max": 400,
    "placed_seconds": 60, // 搭的方块多久后碎裂
    "ice_max": 400, // 全服同时冻住的水面
    "path_nodes": 2400 // 一次寻路最多展开的格子
  },
  "night": { // 夜晚的时间用游戏时间表示，13000 入夜，23000 天亮
    "omen_time": 12400,
    "waves": [14000, 16500, 19000],
    "dawn_time": 23000,
    "wave_size": [0, 4, 6, 8, 11], // 每位玩家每波面对的数量
    "sides": [0, 1, 1, 2, 3], // 从几个方向来
    "extra_player": 0.6, // 一伙人里每多一位玩家，数量增加的比例
    "distance": [22, 30],
    "warn_seconds": 5, // 号角响起后多久到
    "mob_cap": 60, // 玩家周围已经有这么多怪物时不再增加
    "world_cap": 200, // 整个世界已经有这么多时也不再增加，人多的服务器才跑得动
    "max_depth": 24, // 躲在比地面低这么多的地方，来的就换成蠹虫
    "awake_level": 3, // 月亮亮到这个等级，夜里睡不着
    "reward_debris": [0, 2, 3, 4, 6], // 撑过整夜得到的月亮碎片
    "gift_level": 4, // 亮到这个等级，撑过整夜再得一份月神恩赐
    "captain_debris": 2, // 每个头领倒下时掉落的月亮碎片
    "first_night": { "name": "初夜", "color": "§8", "hint": "月亮红了，但它还没注意到你。趁今晚把房子盖好。", "sound": "ambient.cave" }, // 新世界的第一晚
    "stars": [ // 顺序同月相：满月、亏凸月、下弦月、残月、新月、峨眉月、上弦月、盈凸月。last 是最后一波才出现的头领，倒下时掉落月亮碎片，alone 表示自己会赶路
      { "name": "尸潮", "color": "§4", "hint": "它们会挖墙，也会从背后来。", "sound": "mob.zombie.say", "mobs": [["minecraft:zombie", 8], ["minecraft:skeleton", 2]],
        "last": { "hint": "马蹄声近了，站到墙后面去。", "mobs": [{ "name": "僵尸骑士", "type": "minecraft:zombie_horse", "event": "minecraft:spawn_adult", "count": 2, "rider": "minecraft:zombie", "rider_event": "minecraft:spawn_as_rider", "gear": { "slot.weapon.mainhand": "iron_spear", "slot.armor.head": "iron_helmet" } }] } },
      { "name": "骨雨", "color": "§f", "hint": "站着不动就是靶子，带上盾牌。", "sound": "mob.skeleton.say", "mobs": [["minecraft:skeleton", 7], ["minecraft:zombie", 3]],
        "last": { "hint": "它们绕着你跑，先射马。", "mobs": [{ "name": "骷髅骑兵", "type": "minecraft:skeleton_horse", "event": "minecraft:spring_trap", "count": 3, "rider": "minecraft:skeleton", "gear": { "slot.armor.head": "iron_helmet" } }] } },
      { "name": "蛛网", "color": "§2", "hint": "跑得越直，网来得越准。", "sound": "mob.spider.say", "mobs": [["minecraft:spider", 8], ["minecraft:cave_spider", 2]],
        "last": { "hint": "墙挡不住它们，背上还有弓。", "mobs": [{ "name": "蜘蛛骑士", "type": "minecraft:spider", "event": "minecraft:entity_spawned_with_biome_specific_jockey", "count": 3 }] } },
      { "name": "低语", "color": "§5", "hint": "看好你的墙。", "sound": "mob.endermen.stare", "mobs": [["minecraft:enderman", 6], ["minecraft:zombie", 4]],
        "last": { "hint": "一个要盯着看，一个千万别看。", "mobs": [{ "name": "嘎枝", "type": "minecraft:creaking", "count": 2 }] } },
      { "name": "静夜", "color": "§8", "hint": "今晚没有东西会来，好好睡一觉。", "sound": "ambient.cave" },
      { "name": "炼药", "color": "§d", "hint": "先找到女巫，别的都不急。", "sound": "mob.witch.ambient", "mobs": [["minecraft:witch", 3], ["minecraft:slime", 4], ["minecraft:zombie", 3]],
        "last": { "hint": "地面在抖，别站在它要落下的地方。", "mobs": [{ "name": "史莱姆王", "type": "minecraft:slime", "event": "resurge:spawn_king", "count": 1, "alone": true }] } },
      { "name": "行军", "color": "§6", "hint": "听见号角就该上墙了。", "sound": "mob.pillager.idle", "mobs": [["minecraft:pillager", 6], ["minecraft:vindicator", 3]],
        "last": { "hint": "先除掉举手念咒的那个。", "mobs": [{ "name": "唤魔者", "type": "minecraft:evocation_illager", "count": 1 }, { "name": "劫掠兽", "type": "minecraft:ravager", "count": 1 }] } },
      { "name": "空袭", "color": "§9", "hint": "记得抬头，也别忘了脚下的嘶嘶声。", "sound": "mob.phantom.idle", "mobs": [["minecraft:phantom", 5], ["minecraft:creeper", 5]],
        "last": { "hint": "风会把你推出去，离边缘远一点。", "mobs": [{ "name": "旋风人", "type": "minecraft:breeze", "count": 2 }] } }
    ],
    "sea_last": { "hint": "它们骑着东西冲过来了，快上岸。", "mobs": [{ "name": "鹦鹉螺骑士", "type": "minecraft:zombie_nautilus", "count": 2, "rider": "minecraft:drowned" }] } // 四面都是水时，换成它们
  },
  "rebirth": { // 亡灵受到致命一击时死而复生
    "chance": [0, 0.03125, 0.0625, 0.125, 0.25],
    "rage_share": 0.6 // 复生后直接狂暴的占比，其余进入逝者不休或死门
  },
  "hunt": { "chance_per_second": [0.01, 0.015, 0.02, 0.025, 0.03], "seconds": 8 },
  "moon_rage_seconds": 30, // 满月夜开始后，普通亡灵在这么久之内陆续狂暴；满月夜结束后同样陆续平静
  "death_door_reflect": 1, // 死门状态的骷髅受到攻击时，反伤给攻击者的真实伤害
  "dice": { // 僵尸村民提前掷好下一击的轻重，头顶的光就是点数
    "range": 20, // 离你多近时看得见光
    "faces": [ // share 是掷到的机会，伤害范围写在实体文件的同名组件组里
      { "event": "resurge:dice_low", "share": 0.2, "color": "dust" },
      { "event": "resurge:dice_mid", "share": 0.3, "color": "gold" },
      { "event": "resurge:dice_high", "share": 0.5, "color": "blood" }
    ]
  },
  "husk": {
    "barren_seconds": 4, // 每隔多久让脚下的土壤贫瘠一级
    "barren": {
      "minecraft:farmland": "minecraft:podzol",
      "minecraft:mud": "minecraft:dirt",
      "minecraft:grass_block": "minecraft:dirt",
      "minecraft:podzol": "minecraft:coarse_dirt",
      "minecraft:dirt": "minecraft:coarse_dirt",
      "minecraft:grass_path": "minecraft:coarse_dirt",
      "minecraft:dirt_with_roots": "minecraft:coarse_dirt",
      "minecraft:coarse_dirt": "minecraft:gravel",
      "minecraft:gravel": "minecraft:sand"
    }
  },
  "frostbite": { // 两个数的依次是普通、狂暴形态
    "path_radius": [2, 3], // 冻住多少格内的水面
    "ice_seconds": 20, // 冻住的水面多久后化开
    "ball_seconds": [3, 5], // 冰球打中后霜冻多久
    "seal_seconds": 3, // 把自己封在冰里多久
    "shatter_radius": 4, // 破冰时冻住多少格内的玩家
    "shatter_seconds": 5
  },
  "creeper": {
    "last_fuse_chance": [0, 0.1, 0.2, 0.35, 0.5], // 致命一击后引爆自己的概率
    "patience_seconds": 4, // 被盯着时最多忍多久
    "breach_distance": 6, // 隔着墙离你这么近，就炸墙
    "breach_hardness": 10, // 硬度超过它的墙炸不开，不去白费力气
    "breach_seconds": 4, // 同一只每隔多久重新找一次路
    "retreat": 5 // 引线点燃时，这个距离内的亡灵会退开
  },
  "spider": {
    "web": {
      "range": [5, 18], "speed": 1.3, "warn_ticks": 14, // 吐网前嘶叫的时间，20 刻为 1 秒
      "lead": [0, 0.25, 0.5, 0.75, 1], // 预判的准度，1 为完全预判
      "cooldown_seconds": 8, "gap_seconds": 4, // 同一只的间隔；同一位玩家两次被瞄准的间隔
      "idle_chance": 0.05, // 你没有逃跑时，每半秒也有这个概率吐网
      "stay_seconds": 6, "slow_seconds": 2
    },
    "pack": { "level": 2, "size": 3, "ring": 6, "wait_seconds": 4, "rest_seconds": 5 }, // 从弦月起，至少几只，围多大一圈
    "burst_chance": [0, 0.15, 0.3, 0.45, 0.6],
    "spiderlings": [1, 1, 2, 3, 4]
  },
  "archer": {
    "gravity": 0.05,
    "lead": [0, 0.25, 0.5, 0.75, 1], // 预判的准度，1 为完全预判
    "spread": [0.5, 0.35, 0.25, 0.15, 0.1], // 箭的散布，越大越歪
    "volley": { "level": 2, "size": 3, "max": 7, "range": 32, "every_seconds": 8, "warn_ticks": 24 }, // 从弦月起，至少几只，最多几只一起
    "retreat": { "distance": 4.5, "chance": [0, 0.3, 0.5, 0.7, 0.9], "cooldown_seconds": 5 },
    "dodge_chance": [0, 0.2, 0.35, 0.5, 0.7],
    "last": { "chance": [0, 0.1, 0.2, 0.3, 0.4], "warn_ticks": 30, "radius": 4, "frost_damage": 4 } // 流浪者、沼骸、焦骷髅的第二条命
  },
  "enderman": {
    "steal": { "hardness": 5, "reach": 6, "warn_ticks": 30, "every_seconds": 7, "level": 2 }, // 平时月亮亮到这个等级，才会帮围攻的僵尸偷墙
    "creep": { "every_seconds": 3, "step": 6, "strike_distance": 4 }, // 残月夜每次靠近多少，多近就动手
    "blink": { "chance": [0.05, 0.1, 0.15, 0.2, 0.25], "cooldown_seconds": 4, "warn_ticks": 8 }, // 每半秒的概率
    "echo_chance": [0, 0.1, 0.2, 0.3, 0.4]
  },
  "witch": {
    "range": 14, "every_seconds": 5, "keep_distance": 6, "splash": 3,
    "heal": 10, "heal_below": 0.7, // 亡灵的生命低于这个比例，就扔疗伤药
    "fury_level": 2, "fury_seconds": 10, // 从弦月起，没人受伤时改扔狂躁药
    "bats_chance": [0, 0.15, 0.3, 0.45, 0.6], "bats": 6, "bats_seconds": 10
  },
  "slime": {
    "merge_seconds": [0, 10, 8, 6, 5], "merge_range": 4, "stick_seconds": 2, // 0 为不会合并
    "king": {
      "distance": [4, 18], "every_seconds": 7, "travel_seconds": 3, "warn_ticks": 24, "fly_ticks": 18, "height": 6, "radius": 4, "damage": 6, // 离得比 18 格远就每 3 秒跳近一次；蓄力多久，飞多久，跳多高，压中多大一圈
      "hold_seconds": 5, "release_damage": 12, // 吞住多久，打它多少伤害才吐出来
      "regrow_seconds": 10, "regrow_range": 8, "piece_health": 12 // 碎块多久不清掉就聚回来，每只碎块给它多少生命
    }
  },
  "phantom": {
    "cargo_chance": [0, 0, 0.3, 0.6, 0.8], "drop_range": 8, // 带着小僵尸的概率，水平方向离你多近才投
    "knock": 1.4,
    "dive_chance": [0, 0.1, 0.2, 0.3, 0.4], "dive_ticks": 28, "blast": 4
  },
  "illager": {
    "pillager": { "cover_seconds": 12, "return_distance": 4, "reload_ticks": 28 }, // 木板多久后消失；离旧木板多近就跑回去躲
    "vindicator": {
      "range": 24, "max_hardness": 3, "dig_speed": 3, // 只砍斧头能砍的方块
      "berserk_chance": [0, 0.15, 0.3, 0.45, 0.6], "berserk_seconds": 6, "berserk_health": 0.3
    },
    "evoker": {
      "range": 16, "ritual_ticks": 60, "fallen_seconds": 20, "cooldown_seconds": 8, // 叫回多远、倒下多久以内的同伴
      "guard_range": 8, // 这个距离内有恼鬼时，箭伤不到唤魔者
      "totem_chance": [0, 0.15, 0.3, 0.45, 0.6]
    }
  },
  "ravager": {
    "distance": [5, 16], "cooldown_seconds": 10, "warn_ticks": 30, "run_ticks": 24, "speed": 0.8,
    "damage": 8, "knock": 2,
    "max_hardness": 2, // 硬度不超过它的墙会被撞穿
    "last_chance": [0, 0.15, 0.3, 0.45, 0.6]
  },
  "rider": {
    "circle": { "radius": [10, 14], "speed": 0.45, "lost": 26 }, // 绕着你跑的半径和速度，离得比 lost 还远就重新找路
    "charge": { "distance": [7, 18], "every_seconds": 7, "warn_ticks": 26, "run_ticks": 26, "speed": 0.9, "damage": 7, "knock": 2, "fall_seconds": 3 } // 撞墙后被甩下马，晕多久
  },
  "drowned": {
    "every_seconds": [16, 12, 10, 8, 6], // 同一位玩家两次被抓或被掀船的间隔
    "grab": { "range": 2.5, "warn_ticks": 16, "seconds": 3, "pull": -0.07 },
    "capsize": { "range": 3.5, "warn_ticks": 30, "still_speed": 0.12 }, // 船比这更快就顶不到
    "trident": { "gravity": 0.1, "lead": [0, 0.25, 0.5, 0.75, 1], "spread": [0.5, 0.35, 0.25, 0.15, 0.1] }
  },
  "guardian": {
    "net": { "length": 8, "width": 1.2, "damage": [1, 1, 2, 2, 3] }, // 相距多近会拉起电网，离线多近会被电，每半秒的伤害
    "shock_chance": [0, 0.15, 0.3, 0.45, 0.6],
    "shock": { "warn_ticks": 30, "radius": 5, "damage": 5 }
  },
  "elder_guardian": {
    "range": 16, "every_seconds": [24, 21, 18, 15, 12], "warn_ticks": 30, "pull_ticks": 50, "pull": 0.3,
    "shock": { "warn_ticks": 16, "radius": 5, "damage": 7 }, // 漩涡结束时放电
    "devour_range": 20, "devour_heal": 0.15, "devour_chance": [0.2, 0.4, 0.6, 0.8, 1] // 每吞一只守卫者恢复的生命比例
  },
  "silverfish": {
    "range": 12, "hardness": 3.5, "depth": 5, // 离你多近开始钻墙，钻得动多硬的石头，最厚几格
    "warn_ticks": 24, "ticks_per_block": 5, "rest_ticks": 40, // 钻墙的时间是预兆加上每格的时间，然后歇多久
    "infest_ticks": 60, // 你躲在地底时，墙里传来声音多久后钻出来
    "dive_ticks": 70, "dive_chance": [0, 0.15, 0.3, 0.45, 0.6]
  },
  "endermite": {
    "chase_range": 24, "warn_ticks": 24, // 扔珍珠时离你这么近的会跟过去
    "spawn_chance": [0, 0.08, 0.16, 0.24, 0.32], // 珍珠落地时带出一只末影螨的概率，另算原版的 5%
    "rift_chance": [0, 0.15, 0.3, 0.45, 0.6], "rift_ticks": 30, "rift_radius": 3, "throw_distance": 8
  },
  "creaking": {
    "range": 8, "reroot_ticks": 80, // 从多远以内挑新家，多久长好
    "reroot_chance": [0, 0.25, 0.5, 0.75, 1]
  },
  "breeze": {
    "gust": { "radius": 9, "every_seconds": [14, 12, 10, 8, 7], "warn_ticks": 26, "power": 1.6, "lift": 0.5 },
    "storm_chance": [0, 0.15, 0.3, 0.45, 0.6],
    "storm": { "ticks": 50, "pull_range": 9, "pull": 0.09, "radius": 3.5, "lift": 1.1 }
  },
  "moonitar": {
    "arena": 40, "patience_seconds": 20, // 祭坛周围多大算战场，没人应战多久后离开
    "speed": 0.5, "hit_cap": 15, // 移动速度（格/刻），一下最多受到的伤害
    "rest_ticks": 40, "pause_ticks": 60, "stun_ticks": 70, // 两招之间歇多久，换命时无敌多久，被打晕多久
    "experience": 300, // 每级月亮的经验奖励
    "first_reward": "resurge:moon_scepter", // 每个玩家首次击败时得到
    "rewards": { "resurge:moon_gift": 1, "resurge:moon_rock": 2, "resurge:soul": 2 }, // 每个参战的玩家，每级月亮得到几个
    "lives": [ // 亮度等级加一就是命数，从第一条开始
      { "name": "月刃", "hint": "光弧亮起时，绕到它背后。", "moves": ["bolts", "slash"] },
      { "name": "月潮", "hint": "浪贴着地面来，跳起来。", "moves": ["tide", "slash", "bolts"] },
      { "name": "月影", "hint": "背后有月亮的才是真身。", "moves": ["shades", "slash", "tide"] },
      { "name": "月锚", "hint": "先打碎光柱下的锚。", "moves": ["anchors", "slash", "bolts"] },
      { "name": "满月", "hint": "不要停下脚步。", "moves": ["meteors", "slash", "tide", "bolts"] }
    ],
    "bolts": { "count": 4, "warn_ticks": 24, "gap_ticks": 7, "speed": 1.1, "lead": [0, 0.4, 0.6, 0.8, 1] },
    "slash": { "reach": 8, "half_degrees": 55, "approach_ticks": 16, "warn_ticks": 24, "damage": 9 },
    "tide": { "warn_ticks": 30, "radius": 20, "speed": 0.5, "damage": 7 },
    "shades": { "count": 3, "seconds": 14, "every_ticks": 28, "warn_ticks": 14, "break_damage": 25 },
    "anchors": { "count": 3, "distance": 9, "health": 12, "seconds": 30, "heal_per_second": 1 },
    "meteors": { "seconds": 7, "every_ticks": 16, "warn_ticks": 30, "radius": 3, "damage": 10 },
    "eclipse": { "seconds": 12, "heart_health": 20, "distance": [7, 11] }
  },
  "watcher": { "range": 28, "step": 4, "heal": 1, "forgive": 32 }, // 守夜人：看多远，离开灯多远，夜里每秒恢复多少生命，天亮后你离他多远才消气
  "golem": { // 铁傀儡
    "sweep": { "range": 3, "damage": 8, "knock": 1, "lift": 0.4 }, // 打中一只怪物时，这么近的其他怪物也挨一下
    "rise_health": 75, // 散架后修到这么多生命就重新站起来
    "fight_seconds": 10, // 被怪物打过之后这么久，闪电和火造成的伤害也算怪物的
    "mend": { "range": 16, "per_second": 2 } // 白天这么近有村民时，每秒修好多少
  },
  "grave": { // 墓地里的坟，每座只醒一次
    "range": 7, "light": 7, // 夜里走到这么近，坟上又没有灯照着，就可能醒
    "chance": [0, 0.1, 0.2, 0.3, 0.5], // 每 1.5 秒醒来的概率，0 为叫不醒
    "crowd": [0, 2, 3, 5, 8], // 周围已经有这么多亡灵时先不醒
    "noise": 12, // 开箱子的动静传多远，听见的全会醒
    "warn_ticks": 36, // 坟土抖动多久后爬出来
    "stones": [ // 碑上的字写着里面是谁
      { "text": "铁匠。盔甲是他自己打的。", "mobs": [{ "type": "minecraft:zombie", "gear": { "slot.weapon.mainhand": "iron_sword", "slot.armor.head": "iron_helmet", "slot.armor.chest": "iron_chestplate" } }] },
      { "text": "弓手。箭袋随他下葬。", "mobs": [{ "type": "minecraft:skeleton", "gear": { "slot.armor.head": "leather_helmet" } }] },
      { "text": "母亲和两个孩子。", "mobs": [{ "type": "minecraft:zombie" }, { "type": "minecraft:zombie", "event": "minecraft:as_baby" }, { "type": "minecraft:zombie", "event": "minecraft:as_baby" }] },
      { "text": "矿工。手里还攥着镐。", "mobs": [{ "type": "minecraft:zombie", "gear": { "slot.weapon.mainhand": "iron_pickaxe" } }] },
      { "text": "名字被人刮掉了。", "mobs": [{ "type": "resurge:zombie_raged" }] },
      { "text": "兄弟俩，生前就爱打架。", "mobs": [{ "type": "minecraft:zombie", "gear": { "slot.weapon.mainhand": "stone_sword" } }, { "type": "minecraft:zombie", "gear": { "slot.weapon.mainhand": "wooden_axe" } }] },
      { "text": "渔夫。三天后才捞上来。", "mobs": [{ "type": "minecraft:drowned" }] },
      { "text": "披着尸皮混进尸群，偏偏赶上满月。", "mobs": [{ "type": "resurge:zombie_raged", "gear": { "slot.armor.chest": "resurge:zombie_leather_chestplate" } }] },
      { "text": "空的，留给下一位。", "mobs": [], "loot": "blocks/empty_grave" }
    ]
  },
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
  "soul": { "chance": 0.5, "range": 16 }, // 死过一次的怪物倒下时，附近有玩家才会留下残魂
  "charms": {
    "health": 10, // 触发后恢复到多少生命
    "creeper": { "radius": 5, "damage": 24 },
    "enderman": { "distance": 14, "hidden_seconds": 6 },
    "spider": { "radius": 7, "seconds": 6 },
    "phantom": { "lift": 1.6, "seconds": 10 },
    "skeleton": { "seconds": 8, "health": 12 } // 死门持续多久，走出来时有多少生命
  },
  "items": {
    "red_core": { "seconds": 16, "after_seconds": 10 }, // 狂暴多久，之后虚弱多久
    "blue_core": { "seconds": 16 },
    "lightning_core": { "range": 48, "bolts": 3 },
    "moon_silk": { "seconds": 20 },
    "zombie_leather": { "seconds": 60 },
    "zombie_suit": { "exposed_seconds": 20 }, // 尸皮套装：动手之后多久，僵尸才又认不出你
    "zombie_brain": { "experience": [30, 60] },
    "night_watcher": { "bonus_damage": [2, 4, 6, 8, 10], "slow_seconds": 3 }, // 随月相变化
    "thunder_trident": { "return_seconds": 1 },
    "moon_scepter": { "rest_days": 2 },
    "ritual_stone": { "health": 2, "max_uses": 10, "hunted_minutes": 20 }
  }
};
