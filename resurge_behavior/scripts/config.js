// 脚本用到的全部数值。wiki 直接读取这个文件，所以里面只能写 JSON 和 // 注释。
// 随月相变化的数组，前五个依次对应新月、蛾眉月和残月、弦月、凸月、满月，第六个是血月。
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
      "start_blocks": [0, 2, 4, 6, 8, 12], // 出生自带的方块
      "bag_size": [0, 4, 8, 12, 16, 24], // 背包上限，为 0 时不挖也不搭
      "max_hardness": 1, // 能挖的最高硬度
      "dig_speed": 1,
      "place_seconds": 0.8
    },
    "raged": {
      "start_blocks": [4, 8, 12, 16, 20, 28],
      "bag_size": [16, 24, 32, 40, 48, 64],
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
    "size": [1, 3, 4, 5, 6, 7], // 每支小队最多几只
    "engineers": [1, 1, 2, 2, 3, 3], // 每支小队的工兵数量
    "routes": [1, 1, 2, 3, 4, 4], // 最多从几个方向进攻：正面、背后、左、右
    "route_min": 3, // 每多开一路至少要有几只
    "spread_seconds": 4, // 在别队的突破口或不归自己的方向动工，每格多算几秒
    "sync_seconds": [0, 0, 1, 2, 3, 3], // 各路约好同时破墙，最多互相等几秒
    "intercept_seconds": [0, 0, 0.5, 1, 1.5, 2], // 侧翼赶往目标几秒后的位置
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
  "moon": { // 月亮活动：全世界一起的一夜，月亮换上活动的颜色。时间用游戏时间表示，13000 入夜，23000 天亮
    "first_day": 3, // 新世界的前几天不会有
    "gap": 3, // 一次活动之后，至少安静几夜
    "chance": [0.03, 0.05, 0.08, 0.15, 0.35], "rise": 0.125, // 这一夜有活动的机会；上一次活动之后每安静一夜，机会增加基础值的这么多
    "hum": 11000, "dusk": 12400, "dawn": 23000, // 下午听见低鸣、月亮变色和变回来的时间
    "events": { // tint 是月亮的颜色，share 是一袋签里有几支，level 是怪物至少有多聪明，sleep 是能不能睡觉。hum 是下午的低鸣，call 是月亮升起时东边传来的一声：[声音, 音高, 音量]。count 是来袭几次，从 from 起每隔 every 一次，各自再晚 0 到 jitter
      "blood": { "name": "血月", "tint": [1, 0.24, 0.2], "share": 3, "level": 5, "sleep": false,
        "hum": ["mob.warden.heartbeat", 0.7, 0.5], "call": ["ambient.weather.thunder", 0.6, 0.8],
        "count": 4, "from": 13600, "every": 1900, "jitter": 900, "size": 10, "sides": 2,
        "cast": [["minecraft:zombie", 6], ["minecraft:skeleton", 5], ["minecraft:spider", 4], ["minecraft:creeper", 4], ["minecraft:witch", 2], ["minecraft:enderman", 2], ["minecraft:phantom", 2], ["minecraft:cave_spider", 1], ["minecraft:slime", 1]], "mix": 3, // 每次从里面抽几种，凑成一队
        "leaders": ["zombie_knight", "skeleton_rider", "spider_jockey", "creaking", "slime_king", "breeze"], // 最后一次带一个头领，抽到谁是谁
        "stand": 2, "reward": "resurge:moon_gift", // 至少撑过几次，天亮时得到什么
        "gifts": { // 整夜的药水效果，谁得到什么。没写到的用 other
          "zombie": [["strength", 0]], "skeleton": [["speed", 0]], "creeper": [["speed", 0]], "arthropod": [["speed", 0], ["jump_boost", 1]],
          "enderman": [["strength", 0]], "witch": [["regeneration", 0]], "slime": [["jump_boost", 1]], "phantom": [["strength", 0]],
          "illager": [["resistance", 0]], "ravager": [["resistance", 0]], "guardian": [["strength", 0]], "warden": [], "other": [["speed", 0]]
        } },
      "soul": { "name": "魂月", "tint": [0.4, 0.92, 0.95], "share": 1, "level": 3, "sleep": false,
        "hum": ["ambient.soulsand_valley.mood", 1, 0.5], "call": ["ambient.soulsand_valley.additions", 0.8, 0.9],
        "count": 2, "from": 14000, "every": 2500, "jitter": 1000, "size": 6, "sides": 1,
        "cast": [["minecraft:zombie", 6], ["minecraft:skeleton", 5], ["minecraft:spider", 4], ["minecraft:creeper", 4], ["minecraft:witch", 2], ["minecraft:enderman", 2]], "mix": 3,
        "leaders": ["zombie_knight", "skeleton_rider", "spider_jockey"],
        "rise": 20000, "light": 7, "fallen_max": 40 }, // 倒下的怪物什么时候再站起来，那里最亮多少，最多记住几只
      "gold": { "name": "金月", "tint": [1, 0.78, 0.28], "share": 1, "level": 2, "sleep": true,
        "hum": ["chime.amethyst_block", 0.8, 0.6], "call": ["beacon.activate", 0.8, 0.7],
        "gilded": { "minecraft:zombie": 0.25, "minecraft:skeleton": 0.25, "minecraft:spider": 0.25, "minecraft:creeper": 0.2, "minecraft:witch": 0.5, "minecraft:enderman": 0.5, "other": 0.3 }, // 镀金的机会
        "effects": [["health_boost", 4], ["resistance", 0], ["speed", 0]], "bonus": 2, "debris": 2 } // 镀金后的效果；倒下时按自己的掉落表多掉几份，再加几个月亮碎片
    }
  },
  "debris_chance": [0.03, 0.05, 0.08, 0.12, 0.16, 0.2], // 夜里被玩家杀死的怪物掉落月亮碎片的机会
  "raid": { // 一队怪物从同一个方向赶来
    "distance": [22, 30],
    "warn_seconds": 5, // 听见它们的叫声后多久到
    "party": 48, // 这个距离内的玩家算作一伙
    "extra_player": 0.6, // 一伙人里每多一位玩家，数量增加的比例
    "mob_cap": 60, // 玩家周围已经有这么多怪物时不再增加
    "world_cap": 200, // 整个世界已经有这么多时也不再增加，人多的服务器才跑得动
    "captain_debris": 3, // 每个头领倒下时掉落的月亮碎片
    "sea_captain": "nautilus_rider", // 四面都是水时，头领换成它
    "voices": { // 来之前先听见它们叫
      "minecraft:zombie": "mob.zombie.say", "minecraft:skeleton": "mob.skeleton.say", "minecraft:spider": "mob.spider.say", "minecraft:cave_spider": "mob.spider.say",
      "minecraft:creeper": "mob.creeper.say", "minecraft:enderman": "mob.endermen.idle", "minecraft:witch": "mob.witch.ambient", "minecraft:slime": "mob.slime.big",
      "minecraft:phantom": "mob.phantom.idle", "minecraft:pillager": "raid.horn", "minecraft:vindicator": "mob.vindicator.idle", "minecraft:drowned": "mob.drowned.say",
      "minecraft:zombie_horse": "mob.horse.zombie.idle", "minecraft:skeleton_horse": "mob.horse.skeleton.idle", "minecraft:creaking": "mob.creaking.activate",
      "minecraft:evocation_illager": "mob.evocation_illager.ambient", "minecraft:ravager": "mob.ravager.roar", "minecraft:breeze": "mob.breeze.idle_ground"
    }
  },
  "captains": { // 头领，倒下时掉落月亮碎片。alone 表示自己会赶路
    "zombie_knight": [{ "name": "僵尸骑士", "type": "minecraft:zombie_horse", "event": "minecraft:spawn_adult", "count": 2, "rider": "minecraft:zombie", "rider_event": "minecraft:spawn_as_rider", "gear": { "slot.weapon.mainhand": "iron_spear", "slot.armor.head": "iron_helmet" } }],
    "skeleton_rider": [{ "name": "骷髅骑兵", "type": "minecraft:skeleton_horse", "event": "minecraft:spring_trap", "count": 3, "rider": "minecraft:skeleton", "gear": { "slot.armor.head": "iron_helmet" } }],
    "spider_jockey": [{ "name": "蜘蛛骑士", "type": "minecraft:spider", "event": "minecraft:entity_spawned_with_biome_specific_jockey", "count": 3 }],
    "creaking": [{ "name": "嘎枝", "type": "minecraft:creaking", "count": 2 }],
    "slime_king": [{ "name": "史莱姆王", "type": "minecraft:slime", "event": "resurge:spawn_king", "count": 1, "alone": true }],
    "warlord": [{ "name": "唤魔者", "type": "minecraft:evocation_illager", "count": 1 }, { "name": "劫掠兽", "type": "minecraft:ravager", "count": 1 }],
    "breeze": [{ "name": "旋风人", "type": "minecraft:breeze", "count": 2 }],
    "nautilus_rider": [{ "name": "鹦鹉螺骑士", "type": "minecraft:zombie_nautilus", "count": 2, "rider": "minecraft:drowned" }]
  },
  "detector": { // 月相检测仪
    "from": 6000, // 有月亮活动的日子，表盘从什么时候起变色；在这之前越抖越密
    "cells": 5, // 动作栏上的波有几格
    // row 是 font/glyph_F7.png 的第几行，speed 是波每刻走几列，16 列一圈；hz 是显示的读数。写五个数的依次对应新月到满月
    // beats 是一圈里走到第几列响一声：[列, 声音, 音高, 音量]
    "signs": {
      "calm": { "row": 0, "color": "§7", "hz": ["0.4", "0.8", "1.2", "1.6", "2.0"], "speed": [0.25, 0.3, 0.35, 0.4, 0.5], "beats": [[4, "note.hat", 0.7, 0.2]] },
      "blood": { "row": 1, "color": "§c", "hz": ["6.6"], "speed": [1], "beats": [[1, "mob.warden.heartbeat", 1.2, 0.7], [1, "note.hat", 0.5, 0.35], [6, "note.hat", 0.45, 0.25]] },
      "soul": { "row": 2, "color": "§b", "hz": ["4.4"], "speed": [0.5], "beats": [[2, "note.chime", 0.6, 0.5], [10, "note.chime", 0.6, 0.15]] },
      "gold": { "row": 3, "color": "§6", "hz": ["8.8"], "speed": [0.8], "beats": [[0, "note.bell", 1.5, 0.3], [4, "note.bell", 1.5, 0.15], [8, "note.bell", 1.5, 0.3], [12, "note.bell", 1.5, 0.15]] }
    },
    "noise": { "row": 4, "beats": [[0, "power.on.sculk_sensor", 1.3, 0.6]] } // 遭遇的杂波：从第几行起是三种强弱，表盘刚变样时响的一声
  },
  "encounters": { // 遭遇：一种怪物在一伙玩家身边集结。来的是谁，看他们在哪、什么时候
    "first_day": 3, // 新世界的前几天不会有
    "check_seconds": 60, "chance": 0.02, // 每隔多久掷一次，每次的机会
    "rest_days": 4, // 一次之后至少隔几天
    "event_clear": 11000, // 有月亮活动的日子，过了这个时间就不再有遭遇
    "warn_seconds": 25, "sign_ticks": 60, "fade_seconds": 20, // 动静持续多久，多久一次；到了以后多久月相检测仪恢复平静
    "size": [4, 5, 6, 8, 10, 12],
    "depth": 24, "height": 110, "villagers": 3, // 比地面低多少算地底，多高算高处，附近有几位村民算村庄
    "kinds": { // time 是游戏时间，biomes 是群系标签，light 是出现的地方最亮多少
      "horde": { "name": "尸潮", "place": "village", "time": [13000, 21000], "mobs": [["minecraft:zombie", 1]], "captain": "zombie_knight" },
      "bones": { "name": "骨雨", "place": "land", "biomes": ["plains", "savanna", "desert", "frozen", "mesa"], "time": [13000, 21000], "mobs": [["minecraft:skeleton", 1]], "captain": "skeleton_rider" },
      "webs": { "name": "蛛巢", "place": "land", "biomes": ["forest", "jungle", "taiga"], "time": [13000, 21000], "mobs": [["minecraft:spider", 8], ["minecraft:cave_spider", 2]], "captain": "spider_jockey" },
      "whispers": { "name": "低语", "place": "land", "alone": true, "time": [18000, 22000], "mobs": [["minecraft:enderman", 1]], "captain": "creaking" },
      "brew": { "name": "炼药", "place": "land", "biomes": ["swamp", "mangrove_swamp"], "time": [13000, 21000], "mobs": [["minecraft:witch", 3], ["minecraft:slime", 5]], "captain": "slime_king" },
      "march": { "name": "行军", "place": "land", "biomes": ["plains", "savanna", "taiga", "desert"], "time": [1000, 10000], "light": 15, "mobs": [["minecraft:pillager", 6], ["minecraft:vindicator", 3]], "captain": "warlord" },
      "wings": { "name": "空袭", "place": "high", "time": [13000, 21000], "mobs": [["minecraft:phantom", 5], ["minecraft:creeper", 4]], "captain": "breeze" },
      "tide": { "name": "暗流", "place": "sea", "time": [0, 22000], "light": 15, "mobs": [["minecraft:drowned", 1]], "captain": "nautilus_rider" },
      "gnaw": { "name": "蛀空", "place": "deep", "time": [0, 24000], "mobs": [["minecraft:silverfish", 1]] }
    }
  },
  "rebirth": { // 亡灵受到致命一击时死而复生
    "chance": [0, 0.03125, 0.0625, 0.125, 0.25, 0.4],
    "rage_share": 0.6 // 复生后直接狂暴的占比，其余进入逝者不休或死门
  },
  "hunt": { "chance_per_second": [0.01, 0.015, 0.02, 0.025, 0.03, 0.05], "seconds": 8 },
  "moon_rage_seconds": 30, // 满月和血月开始后，普通亡灵在这么久之内陆续狂暴；天亮后同样陆续平静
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
    "last_fuse_chance": [0, 0.1, 0.2, 0.35, 0.5, 0.7], // 致命一击后引爆自己的概率
    "patience_seconds": [4, 4, 4, 4, 4, 0], // 被盯着时最多忍多久
    "breach_distance": 6, // 隔着墙离你这么近，就炸墙
    "breach_hardness": 10, // 硬度超过它的墙炸不开，不去白费力气
    "breach_seconds": 4, // 同一只每隔多久重新找一次路
    "retreat": 5 // 引线点燃时，这个距离内的亡灵会退开
  },
  "spider": {
    "web": {
      "range": [5, 18], "speed": 1.3, "warn_ticks": 14, // 吐网前嘶叫的时间，20 刻为 1 秒
      "lead": [0, 0.25, 0.5, 0.75, 1, 1], // 预判的准度，1 为完全预判
      "cooldown_seconds": 8, "gap_seconds": 4, // 同一只的间隔；同一位玩家两次被瞄准的间隔
      "idle_chance": 0.05, // 你没有逃跑时，每半秒也有这个概率吐网
      "stay_seconds": 6, "slow_seconds": 2
    },
    "pack": { "level": 2, "size": 3, "ring": 6, "wait_seconds": 4, "rest_seconds": 5 }, // 从弦月起，至少几只，围多大一圈
    "burst_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8],
    "spiderlings": [1, 1, 2, 3, 4, 5]
  },
  "archer": {
    "gravity": 0.05,
    "lead": [0, 0.25, 0.5, 0.75, 1, 1], // 预判的准度，1 为完全预判
    "spread": [0.5, 0.35, 0.25, 0.15, 0.1, 0.05], // 箭的散布，越大越歪
    "volley": { "level": 2, "size": 3, "max": 7, "range": 32, "every_seconds": [8, 8, 8, 8, 8, 5], "warn_ticks": 24 }, // 从弦月起，至少几只，最多几只一起
    "retreat": { "distance": 4.5, "chance": [0, 0.3, 0.5, 0.7, 0.9, 1], "cooldown_seconds": 5 },
    "dodge_chance": [0, 0.2, 0.35, 0.5, 0.7, 0.85],
    "last": { "chance": [0, 0.1, 0.2, 0.3, 0.4, 0.6], "warn_ticks": 30, "radius": 4, "frost_damage": 4 } // 流浪者、沼骸、焦骷髅的第二条命
  },
  "enderman": {
    "steal": { "hardness": 5, "reach": 6, "warn_ticks": 30, "every_seconds": 7, "level": 2 }, // 平时月亮亮到这个等级，才会帮围攻的僵尸偷墙
    "creep": { "every_seconds": 3, "step": 6, "strike_distance": 4 }, // 低语和血月里，每次靠近多少，多近就动手
    "blink": { "chance": [0.05, 0.1, 0.15, 0.2, 0.25, 0.4], "cooldown_seconds": 4, "warn_ticks": 8 }, // 每半秒的概率
    "echo_chance": [0, 0.1, 0.2, 0.3, 0.4, 0.6]
  },
  "witch": {
    "range": 14, "every_seconds": 5, "keep_distance": 6, "splash": 3,
    "heal": 10, "heal_below": 0.7, // 亡灵的生命低于这个比例，就扔疗伤药
    "fury_level": 2, "fury_seconds": 10, // 从弦月起，没人受伤时改扔狂躁药
    "bats_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8], "bats": 6, "bats_seconds": 10
  },
  "slime": {
    "merge_seconds": [0, 10, 8, 6, 5, 3], "merge_range": 4, "stick_seconds": 2, // 0 为不会合并
    "king": {
      "distance": [4, 18], "every_seconds": 7, "travel_seconds": 3, "warn_ticks": 24, "fly_ticks": 18, "height": 6, "radius": 4, "damage": 6, // 离得比 18 格远就每 3 秒跳近一次；蓄力多久，飞多久，跳多高，压中多大一圈
      "hold_seconds": 5, "release_damage": 12, // 吞住多久，打它多少伤害才吐出来
      "regrow_seconds": 10, "regrow_range": 8, "piece_health": 12 // 碎块多久不清掉就聚回来，每只碎块给它多少生命
    }
  },
  "phantom": {
    "cargo_chance": [0, 0, 0.3, 0.6, 0.8, 1], "drop_range": 8, // 带着小僵尸的概率，水平方向离你多近才投
    "knock": 1.4,
    "dive_chance": [0, 0.1, 0.2, 0.3, 0.4, 0.6], "dive_ticks": 28, "blast": 4
  },
  "illager": {
    "pillager": { "cover_seconds": 12, "return_distance": 4, "reload_ticks": 28 }, // 木板多久后消失；离旧木板多近就跑回去躲
    "vindicator": {
      "range": 24, "max_hardness": 3, "dig_speed": 3, // 只砍斧头能砍的方块
      "berserk_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8], "berserk_seconds": 6, "berserk_health": 0.3
    },
    "evoker": {
      "range": 16, "ritual_ticks": 60, "fallen_seconds": 20, "cooldown_seconds": 8, // 叫回多远、倒下多久以内的同伴
      "guard_range": 8, // 这个距离内有恼鬼时，箭伤不到唤魔者
      "totem_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8]
    }
  },
  "ravager": {
    "distance": [5, 16], "cooldown_seconds": 10, "warn_ticks": 30, "run_ticks": 24, "speed": 0.8,
    "damage": 8, "knock": 2,
    "max_hardness": 2, // 硬度不超过它的墙会被撞穿
    "last_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8]
  },
  "rider": {
    "circle": { "radius": [10, 14], "speed": 0.45, "lost": 26 }, // 绕着你跑的半径和速度，离得比 lost 还远就重新找路
    "charge": { "distance": [7, 18], "every_seconds": 7, "warn_ticks": 26, "run_ticks": 26, "speed": 0.9, "damage": 7, "knock": 2, "fall_seconds": 3 } // 撞墙后被甩下马，晕多久
  },
  "drowned": {
    "every_seconds": [16, 12, 10, 8, 6, 4], // 同一位玩家两次被抓或被掀船的间隔
    "grab": { "range": 2.5, "warn_ticks": 16, "seconds": 3, "pull": -0.07 },
    "capsize": { "range": 3.5, "warn_ticks": 30, "still_speed": 0.12 }, // 船比这更快就顶不到
    "trident": { "gravity": 0.1, "lead": [0, 0.25, 0.5, 0.75, 1, 1], "spread": [0.5, 0.35, 0.25, 0.15, 0.1, 0.05] }
  },
  "guardian": {
    "net": { "length": 8, "width": 1.2, "damage": [1, 1, 2, 2, 3, 4] }, // 相距多近会拉起电网，离线多近会被电，每半秒的伤害
    "shock_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8],
    "shock": { "warn_ticks": 30, "radius": 5, "damage": 5 }
  },
  "elder_guardian": {
    "range": 16, "every_seconds": [24, 21, 18, 15, 12, 9], "warn_ticks": 30, "pull_ticks": 50, "pull": 0.3,
    "shock": { "warn_ticks": 16, "radius": 5, "damage": 7 }, // 漩涡结束时放电
    "devour_range": 20, "devour_heal": 0.15, "devour_chance": [0.2, 0.4, 0.6, 0.8, 1, 1] // 每吞一只守卫者恢复的生命比例
  },
  "silverfish": {
    "range": 12, "hardness": 3.5, "depth": 5, // 离你多近开始钻墙，钻得动多硬的石头，最厚几格
    "warn_ticks": 24, "ticks_per_block": 5, "rest_ticks": 40, // 钻墙的时间是预兆加上每格的时间，然后歇多久
    "infest_ticks": 60, // 你躲在地底时，墙里传来声音多久后钻出来
    "dive_ticks": 70, "dive_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8]
  },
  "endermite": {
    "chase_range": 24, "warn_ticks": 24, // 扔珍珠时离你这么近的会跟过去
    "spawn_chance": [0, 0.08, 0.16, 0.24, 0.32, 0.5], // 珍珠落地时带出一只末影螨的概率，另算原版的 5%
    "rift_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8], "rift_ticks": 30, "rift_radius": 3, "throw_distance": 8
  },
  "creaking": {
    "range": 8, "reroot_ticks": 80, // 从多远以内挑新家，多久长好
    "reroot_chance": [0, 0.25, 0.5, 0.75, 1, 1]
  },
  "breeze": {
    "gust": { "radius": 9, "every_seconds": [14, 12, 10, 8, 7, 5], "warn_ticks": 26, "power": 1.6, "lift": 0.5 },
    "storm_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8],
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
    "chance": [0, 0.1, 0.2, 0.3, 0.5, 1], // 每 1.5 秒醒来的概率，0 为叫不醒
    "crowd": [0, 2, 3, 5, 8, 12], // 周围已经有这么多亡灵时先不醒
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
    "barrier_chance": [0.015625, 0.0208, 0.0278, 0.037, 0.0476, 0.0625], // 完全挡下一次伤害，并进入充能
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
    "night_watcher": { "bonus_damage": [2, 4, 6, 8, 10, 12], "slow_seconds": 3 }, // 随月相变化
    "thunder_trident": { "return_seconds": 1 },
    "moon_scepter": { "rest_days": 2 },
    "ritual_stone": { "health": 2, "max_uses": 10, "hunted_minutes": 20 }
  }
};
