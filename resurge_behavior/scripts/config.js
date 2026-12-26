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
      "place_seconds": 0.6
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
    "share_range": 3 // 工兵的方块用完了，站在这个距离内的同伴递给他
  },
  "danger": { "seconds": 60, "radius": 3, "cost": 2 }, // 同伴死过的地方，寻路时绕开
  "limits": {
    "digs_per_second": 10, // 一片地方（64×64 格）每秒最多挖几块、放几块
    "places_per_second": 10,
    "placed_max": 250, // 一片地方最多同时有几块搭的方块、冻住的水面、变成沙的土地
    "ice_max": 400,
    "sand_max": 400,
    "placed_seconds": 60, // 搭的方块多久后碎裂
    "path_nodes": 2400 // 一次寻路最多展开的格子
  },
  "moon": { // 月亮活动：全世界一起的一天，天空换上活动的颜色。时间用游戏时间表示，6000 正午，13000 入夜，23000 天亮
    "first_day": 3, // 新世界的前几天不会有
    "gap": 3, // 一次活动之后，至少安静几夜
    "chance": [0.03, 0.05, 0.08, 0.15, 0.35], "rise": 0.125, // 这一天有活动的机会；上一次活动之后每安静一夜，机会增加基础值的这么多
    "dusk": 12400, "dawn": 23000, // 天空变色和变回来的时间，日蚀从它自己的 noon 开始
    "events": { // tint 是天空的颜色，share 是一袋签里有几支，level 是怪物至少有多聪明，sleep 是能不能睡觉，gifts 是整夜的药水效果，没写到的用 other
      "blood": { "name": "血月", "tint": [1, 0.24, 0.2], "share": 2, "level": 5, "sleep": false,
        "count": 4, "from": 13600, "every": 1900, "jitter": 900, "size": 10, "sides": 2, // 来袭几次，从 from 起每隔 every 一次，各自再晚 0 到 jitter
        "cast": [["minecraft:zombie", 6], ["minecraft:skeleton", 5], ["minecraft:spider", 4], ["minecraft:creeper", 4], ["minecraft:witch", 2], ["minecraft:enderman", 2], ["minecraft:phantom", 2], ["minecraft:cave_spider", 1], ["minecraft:slime", 1]], "mix": 3, // 每次从里面抽几种，凑成一队
        "leaders": ["zombie_knight", "skeleton_rider", "spider_jockey"], // 最后一次带一个头领，抽到谁是谁
        "gaze": { "at": 13200, "range": 48, "seconds": 6 }, // 月亮刚升起来的时候，离玩家这么近、又在露天的村民一起停下，抬头看它几秒
        "stand": 2, "reward": "resurge:moon_gift", "bed_range": 24, "behind": [3, 5], // 至少撑过几次，天亮后得到什么；离自己的床这么近就放在床边，不然放在身后几格
        "crystal_chance": 0.25, // 被玩家杀死的狂暴亡灵留下猩红结晶的机会，头领必留一个
        "gifts": {
          "zombie": [["strength", 0]], "skeleton": [["speed", 0]], "creeper": [["speed", 0]], "arthropod": [["speed", 0], ["jump_boost", 1]],
          "enderman": [["strength", 0]], "witch": [["regeneration", 0]], "slime": [["jump_boost", 1]], "phantom": [["strength", 0]],
          "illager": [["resistance", 0]], "ravager": [["resistance", 0]], "guardian": [["strength", 0]], "warden": [], "other": [["speed", 0]]
        } },
      "eclipse": { "name": "日蚀", "tint": [0.32, 0.3, 0.36], "share": 1, "level": 3, "sleep": false,
        "warn": 4000, "noon": 6000, "rush_seconds": 75, // 远处响一声的时间；正午起用多少秒冲到入夜
        "night_speed": 2, // 入夜以后时间快几倍
        "embers": { "first_seconds": 4, "every_seconds": [11, 15], "radius": [6, 14], "height": 24, "fall_seconds": 3, "lie_seconds": 9 }, // 冲到入夜的这段时间里，余烬落在露天的玩家身边：多久落第一颗，之后多久一颗，落在几格外，从多高落下，落多久，没人捡留多久
        "gifts": {
          "zombie": [["speed", 0]], "skeleton": [["speed", 1]], "creeper": [["speed", 0]], "arthropod": [["speed", 1]],
          "enderman": [["speed", 0]], "witch": [["speed", 1]], "slime": [["jump_boost", 2]], "phantom": [["speed", 1]],
          "illager": [["speed", 0]], "ravager": [["speed", 0]], "guardian": [["speed", 1]], "warden": [], "other": [["speed", 0]]
        } },
      "visitor": { "name": "现身", "tint": [0.84, 0.87, 0.88], "share": 1, "level": 0, "sleep": true,
        "distance": 40, "step": 8, "pause": [4, 30], "sight": 64, // 一开始站多远；没人看就近多少。多久没人看才动：到了跟前，刚出现时。多远以内算看着他
        "outside": [4, 6], "knock_seconds": [40, 80], // 屋里的人他够不着，停在门外几格，隔多久敲三下
        "leave": 3, "take": 2.5, "beat_seconds": 2, // 看着他走到几格内，他就不见了；没看住，他到背后几格，再过多久眼前一黑
        "away": [60, 90], "ring": [4, 5, 6, 7, 8, 10], "ring_radius": [6, 8], "still_seconds": 3 } // 醒来在多远以外，身边围着几只、离多远，多久以后它们才动
    }
  },
  "vigil": { // 守灵
    "range": 24, "alone_seconds": 60, // 祭坛周围多远算在场；没人在场这么久，就作罢
    "waves": [ // 依次来袭的都有谁，写几行就来几次。起来得太早，再来的也是最后一行
      [["minecraft:zombie", 1]],
      [["minecraft:skeleton", 3], ["minecraft:spider", 2]],
      [["minecraft:zombie", 3], ["minecraft:skeleton", 2], ["minecraft:spider", 1]]
    ],
    "leaders": ["zombie_knight", "skeleton_rider", "spider_jockey"], // 最后一次带一个头领，抽到谁是谁
    "size": [6, 7, 8, 9, 10, 12], "wave_seconds": 75, // 每次几只，最多等多久来下一次
    "area": 64, "clear": 16, // 周围这么大一片，守灵的时候不再自己冒出怪物，来袭的停下时也都倒在这一片里；静下来以后，走到离祭坛这么近的怪物就倒下
    "silence_seconds": 5, "wait_seconds": 60, // 打完以后静多久；多久没人躺下，就再来一次
    "pause_seconds": [1.5, 3], "last_seconds": 8, // 躺着的时候，两件事之间静多久；最后那段安静有多久，比别的都长
    "health": 2, "max_uses": 10 // 躺过去的人多几点生命上限，最多几次。和 entities/player.json 里写的一样
  },
  "risen": { "after_seconds": 6, "near": 16 }, // 守过灵的人死后，那里多久站起来一个他；有人走到这么近，被看着也起来
  "odd": { // 没有来由的小事，不伤人，只有一个人看得见
    "hours": 3, "again_hours": 20, "max": 3, // 平均玩多久轮到一件，同一件至少隔多久，每件最多几次
    "settle_minutes": 10, "calm_seconds": 60, // 刚进世界多久之内、打斗和受伤以后多久之内没有
    "alone": 48, "monsters": 16, // 这么近有别的玩家、有怪物时没有
    "patience_minutes": 20, // 轮到以后先定下一件，等合适的时候。等这么久还没有就换一件
    "kinds": {
      "steps": { "walk_seconds": 4, "stop_ticks": 8, "depth": 8, "count": 2, "behind": 3.6, "stride": 1.67 }, // 走多久再停下才有，几刻不动算停下，白天要在地下多深；身后还有几步，从多远开始，一步多长
      "dig": { "depth": 16, "blocks": 8, "beside": [5, 7], "after_seconds": 1.8, "max_seconds": 90 }, // 多深，先挖几块；在旁边几格；最后一下以后他再挖多久
      "knock": { "within": 12, "inside_seconds": 20, "again_seconds": 2 }, // 离门多近，关着门待了多久；隔多久再敲一遍
      "stare": { "time": [1000, 11000], "villagers": 3, "within": 24, "seconds": 8 }, // 眼前有几位村民，多近，看多久
      "bed": { "from_ticks": 58, "to_ticks": 96, "height": 2.2 }, // 睡满 100 刻天就亮，从哪一刻看到哪一刻；从多高的地方往下看
      "figure": { "max": 1, "distance": [50, 60], "rise": 2, "seen_seconds": 2, "near": 40, "last": 24, "blink_seconds": [0.1, 0.1, 0.3], "wait_seconds": 40 }, // 站多远，至少高出多少；看满多久、走到多近就趁你没看着时不见；一直盯着走到多近，就在你眨眼时不见，合上、闭着、睁开各多久（加起来不能少于半秒）；没人看见时站多久
      "detector": { "held_seconds": 5, "fit_seconds": 0.4, "point_seconds": 5, "wall": 8 } // 拿了多久；抖多久，指着墙多久，墙在几格以内
    }
  },
  "second_life": { "still_ticks": 25, "rise_ticks": 9 }, // 倒下以后躺多久，起来用多久。和 animations/body 里的动作一样长
  "debris_chance": [0.03, 0.05, 0.08, 0.12, 0.16, 0.2], // 夜里被玩家杀死的怪物掉落月亮碎片的机会
  "raid": { // 一队怪物从同一个方向赶来
    "distance": [22, 30], // 从多远来
    "hide": [28, 34, 38], "farthest": 41, // 爬不出土的，从这么远的地方走过来，再远也不超过多少。离人 44 格以外，游戏会把怪物收走
    "stray": 20, // 离人比这还远，就是走散了，重新往这边走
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
      "minecraft:zombie_horse": "mob.horse.zombie.idle", "minecraft:skeleton_horse": "mob.horse.skeleton.idle",
      "minecraft:ravager": "mob.ravager.roar"
    }
  },
  "captains": { // 头领，总是骑着东西来。倒下时掉落月亮碎片，它这一队剩下的也一起倒下。count 是来几个
    "zombie_knight": [{ "name": "僵尸骑士", "type": "minecraft:zombie_horse", "event": "minecraft:spawn_adult", "count": 2, "rider": "minecraft:zombie", "rider_event": "minecraft:spawn_as_rider", "gear": { "slot.weapon.mainhand": "iron_spear", "slot.armor.head": "iron_helmet" } }],
    "skeleton_rider": [{ "name": "骷髅骑兵", "type": "minecraft:skeleton_horse", "event": "minecraft:spring_trap", "count": 3, "rider": "minecraft:skeleton", "gear": { "slot.armor.head": "iron_helmet" } }],
    "spider_jockey": [{ "name": "蜘蛛骑士", "type": "minecraft:spider", "event": "minecraft:entity_spawned_with_biome_specific_jockey", "count": 3 }],
    "ravager_rider": [{ "name": "劫掠兽骑士", "type": "minecraft:ravager", "count": 1, "rider": "minecraft:pillager" }],
    "nautilus_rider": [{ "name": "鹦鹉螺骑士", "type": "minecraft:zombie_nautilus", "count": 2, "rider": "minecraft:drowned" }]
  },
  "detector": { // 月相检测仪
    "from": 6000, // 血月和日蚀那天，表盘从什么时候起变样
    "cells": 5, // 动作栏上的波有几格，两格是一道波
    // hz 是显示的读数，speed 是每秒走过几道波。写五个数的依次对应新月到满月，新月是一条直线，也没有声音
    // beats 是一道波里的几声响：[走到波的哪里, 声音, 音高, 音量]。改了 speed 要重新运行 tools/moon_detector.py，拿在手里的那个也照着动
    "calm": { "hz": [0, 0.5, 1, 1.5, 2], "speed": [0, 0.25, 0.4, 0.55, 0.75], "beats": [[0.25, "note.hat", 0.7, 0.2]] },
    "eclipse": { "hz": 9.9, "speed": 2.5 }, // 从早上起越走越快，到 from 时走到这里，天亮才停
    "blood": { "hz": 6.6, "speed": 1.25, "beats": [[0.06, "mob.warden.heartbeat", 1.2, 0.7], [0.06, "note.hat", 0.5, 0.35], [0.38, "note.hat", 0.45, 0.25]] },
    "tremble": 2, // 血月那天早上，波每秒抖几下，从 0 涨到这么多
    "noise": { // 杂波，指着遭遇来的方向。写两个数的是最弱到最强
      "call": ["power.on.sculk_sensor", 1.3, 0.6], // 遭遇开始时在包里响的一声：[声音, 音高, 音量]
      "click": "note.hat", "pitch": [1.2, 2], "volume": [0.2, 0.7], "per_second": [1, 7], // 咔嗒声，正对着它时最密
      "aside": 0.3 // 它在正侧面和背后时，咔嗒声少到几成
    }
  },
  "encounters": { // 遭遇：一种怪物在一伙玩家身边集结。来的是谁，看他们在哪、什么时候
    "first_day": 3, // 新世界的前几天不会有
    "check_seconds": 60, "chance": 0.02, // 每隔多久掷一次，每次的机会
    "rest_days": 4, // 一次之后至少隔几天
    "event_clear": 11000, // 有月亮活动的日子，过了这个时间就不再有遭遇
    "warn_seconds": 25, "sign_ticks": 60, "fade_seconds": 20, // 征兆持续多久，多久一次；它们到了以后多久月相检测仪恢复平静
    "size": [4, 5, 6, 8, 10, 12],
    "depth": 24, "villagers": 3, // 比地面低多少算地底，附近有几位村民算村庄
    "kinds": { // time 是游戏时间，biomes 是群系标签，light 是出现的地方最亮多少
      "horde": { "name": "尸潮", "place": "village", "time": [13000, 21000], "mobs": [["minecraft:zombie", 1]], "captain": "zombie_knight" },
      "bones": { "name": "骨雨", "place": "land", "biomes": ["plains", "savanna", "desert", "frozen", "mesa"], "time": [13000, 21000], "mobs": [["minecraft:skeleton", 1]], "captain": "skeleton_rider" },
      "webs": { "name": "蛛巢", "place": "land", "biomes": ["forest", "jungle", "taiga"], "time": [13000, 21000], "mobs": [["minecraft:spider", 8], ["minecraft:cave_spider", 2]], "captain": "spider_jockey" },
      "march": { "name": "行军", "place": "land", "biomes": ["plains", "savanna", "taiga", "desert"], "time": [1000, 10000], "light": 15, "mobs": [["minecraft:pillager", 6], ["minecraft:vindicator", 3]], "captain": "ravager_rider" },
      "tide": { "name": "暗流", "place": "sea", "time": [0, 22000], "light": 15, "mobs": [["minecraft:drowned", 1]], "captain": "nautilus_rider" },
      "dark": { "name": "灭灯", "place": "deep", "time": [0, 24000], "mobs": [["minecraft:enderman", 1]],
        "lights": 4, "range": 16, "height": 8, // 身边至少点着几支火把；多远以内的会灭，上下各几格
        "step_ticks": 30, "hush_ticks": 30, // 隔多久灭一支，火把太多就灭得快些，warn_seconds 之内灭完；全黑以后多久它们才站在那里
        "count": [2, 2, 3, 3, 4, 5], "distance": [5, 14], "light": 7, // 站着几只，离你多远，站的地方最多多亮
        "gaze": 0.98, "look_ticks": 8, // 视线离它的眼睛多近算看着，越接近 1 越要正对着；看多久它们就动手
        "seconds": 10, "back_ticks": 8 } // 站多久就走；走了以后隔多久亮回来一支
    }
  },
  "rebirth": { // 亡灵受到致命一击时死而复生
    "chance": [0, 0.03125, 0.0625, 0.125, 0.25, 0.4],
    "rage_share": 0.6 // 复生后直接狂暴的占比，其余进入逝者不休或死门
  },
  "hunt": { "chance_per_second": [0.01, 0.015, 0.02, 0.025, 0.03, 0.05], "stare_ticks": 14, "seconds": 8 }, // 先停下来盯着你看 stare_ticks 刻
  "moon_rage_seconds": 30, // 满月和血月开始后，普通亡灵在这么久之内陆续狂暴；天亮后同样陆续平静
  "death_door_reflect": 2, // 死门状态的骷髅每挨一下，打它的人也掉这么多血，盔甲挡不住
  "dice": { // 僵尸村民提前掷好下一击的轻重，头顶的光越亮，这一下越重
    "range": 24, // 离你多近时看得见光
    "faces": [ // share 是掷到的机会，lights 是几点光，glow 是多亮。伤害范围写在实体文件的同名组件组里
      { "event": "resurge:dice_low", "share": 0.2, "lights": 1, "glow": 0.4 },
      { "event": "resurge:dice_mid", "share": 0.3, "lights": 3, "glow": 0.7 },
      { "event": "resurge:dice_high", "share": 0.5, "lights": 9, "glow": 1 }
    ]
  },
  "husk": { // 尸壳脚下的土地变成沙，长在上面的草也枯掉
    "sand_seconds": 600, // 多久以后变回原来的样子
    "soil": ["minecraft:grass_block", "minecraft:dirt", "minecraft:coarse_dirt", "minecraft:podzol", "minecraft:mycelium", "minecraft:dirt_with_roots", "minecraft:mud", "minecraft:moss_block"],
    "plants": ["minecraft:short_grass", "minecraft:fern", "minecraft:short_dry_grass", "minecraft:bush", "minecraft:leaf_litter", "minecraft:wildflowers", "minecraft:dandelion", "minecraft:poppy", "minecraft:azure_bluet", "minecraft:oxeye_daisy", "minecraft:cornflower"]
  },
  "frostbite": { // 两个数的依次是普通、狂暴形态
    "path_radius": [1, 2], // 冻住多少格内的水面
    "ice_seconds": 20, // 冻住的水面多久后化开
    "seal_seconds": 3, // 把自己封在冰里多久
    "shatter_radius": 4, // 破冰时冻住多少格内的玩家
    "shatter_seconds": 5
  },
  "creeper": {
    "last_fuse_chance": [0, 0.1, 0.2, 0.35, 0.5, 0.7], // 倒下以后又点着引线的概率
    "grass": {
      "cells": [0, 4, 6, 8, 10, 12], // 一只身边最多长出几格高草
      "stay_seconds": 180, // 它走了或者死了，草还留多久
      "max": 300 // 全世界同时最多长出几格
    },
    "lurk_distance": 6, // 藏在草里时，你离它这么近才出来
    "reveal_seconds": 5, // 挨了打或点过引线，这么久以内藏不住
    "breach_distance": 6, // 隔着墙离你这么近，就炸墙
    "breach_hardness": 10, // 硬度超过它的墙炸不开，不去白费力气
    "breach_seconds": 4, // 同一只每隔多久重新找一次路
    "retreat": 5 // 引线点燃时，这个距离内的亡灵会退开
  },
  "spider": {
    "web": {
      "range": [5, 18], "warn_ticks": 20, // 嘶叫以后过多久吐出来，20 刻为 1 秒
      "speed": 1.4, "ahead": 1, // 网飞得多快；落在你脚前几格
      "radius": 1.5, "stay_seconds": 6,
      "cooldown_seconds": [20, 16, 12, 10, 8, 6], // 同一只隔多久再吐
      "gap_seconds": 4 // 同一位玩家两次被瞄准的间隔
    },
    "burst_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8],
    "spiderlings": [1, 1, 2, 3, 4, 5]
  },
  "linger": { "after_ticks": 20, "range": [2.5, 32], "seconds": 30, "slip": 3 }, // 骷髅和水里的溺尸在原地待了这么久还够不着这么远的你，就停下来盯着你，最多看多久；你走开 slip 格它才再动
  "archer": {
    "gravity": 0.05,
    "lead": [0, 0.25, 0.5, 0.75, 1, 1], // 预判的准度，1 为完全预判
    "spread": [0.5, 0.35, 0.25, 0.15, 0.1, 0.05], // 箭的散布，越大越歪
    "volley": { // 从弦月起，至少 size 只看得见你才一起拉弓，最多 max 只
      "level": 2, "size": 3, "max": 7, "range": 32, "every_seconds": [8, 8, 8, 8, 8, 5],
      "draw_ticks": 30, // 弓弦响到放箭，20 刻为 1 秒
      "fan": 0.6, // 相邻两支箭错开几格
      "weight": 1.5, // 一起放箭的每多一只，打中你的那一下就多这么多伤害
      "speed": { "skeleton": 2, "skeleton_raged": 3, "stray": 1.6, "bogged": 1.6, "parched": 1.6 }, // 箭速，格每刻
      "tips": { "stray": ["slowness", 30], "bogged": ["poison", 5], "parched": ["weakness", 11] } // 箭上带的效果和秒数，和它们平时射的一样
    },
    "burst": { // 流浪者、沼骸、焦骷髅的第二条命
      "chance": [0, 0.1, 0.2, 0.3, 0.4, 0.6], "warn_ticks": 30, "radius": 4,
      "frost_damage": 4, "frost_seconds": 5, "spore_seconds": 8, "sand_seconds": 4
    }
  },
  "lights": { "back_seconds": 60 }, // 被弄灭的火把、蜡烛和营火多久后自己亮回来。和 blocks/dead_torch.json 的 minecraft:tick 一样长
  "enderman": {
    "snuff": { "range": 4, "height": 3 }, // 经过时弄灭多远以内的火把，上下各几格
    "shadow": { "chance": [0, 0.1, 0.2, 0.3, 0.4, 0.6], "distance": 2.5, "wait_ticks": 30, "health": 0.5 } // 倒下的只是影子的机会，它自己站到你身后多远，多久以后动手，还有几成生命
  },
  "witch": {
    "range": 14, "heal_below": 0.7, "every_seconds": 5, // 多远以内的怪物生命低于这个比例，她就扔药，隔多久一次
    "warn_ticks": 20, "splash": 3, "heal": 10, // 扔之前咕嘟多久；药瓶碎开时多近的怪物恢复多少生命
    "bats_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8], "bats": 6, "bats_seconds": 10, "bats_health": 0.5 // 散成几只蝙蝠，多久以后回来，还有几成生命
  },
  "slime": { "merge_seconds": [0, 10, 8, 6, 5, 3], "merge_range": 6, "warn_ticks": 24 }, // 碎块多久没清掉就去找同样大小的合起来，0 为不会；最远隔几格；粘多久才合成
  "phantom": {
    "cargo": { // 往下扔小僵尸
      "chance": [0, 0, 0.3, 0.6, 0.8, 1], "range": 10, "height": 8, // 水平方向离你多近、至少比你高多少才扔
      "warn_ticks": 24, "radius": 1.5, "damage": 4 // 抓着它飞到圈的正上方要多久；圈多大；砸中的伤害
    },
    "crash": { // 第二条命
      "chance": [0, 0.1, 0.2, 0.3, 0.4, 0.6], "range": 32, "height": 12, // 离它多近才会被瞄上；至少升到这么高再砸下来
      "rise_ticks": 16, "fall_ticks": 16, "radius": 3, "damage": 8
    }
  },
  "illager": {
    "pillager": { "cover_seconds": 30, "return_distance": 4, "reload_ticks": 28 }, // 木板多久后消失；离旧木板多近就跑回去躲；躲多久
    "vindicator": {
      "range": 24, "max_hardness": 3, "dig_speed": 3, // 只劈斧头能劈的方块
      "berserk_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8], "berserk_seconds": 6, "berserk_health": 0.5 // 起来时有几成生命，这么久以后正好流光
    },
    "evoker": {
      "range": 16, "fallen_seconds": 15, // 他在这么近的地方，倒下的同伴就先躺着，等这么久
      "ritual_ticks": 60, "cooldown_seconds": 6, "raised_health": 0.5, // 举手多久他们才起来，隔多久叫下一个，起来时有几成生命
      "totem_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8], "totem_health": 0.5
    }
  },
  "ravager": {
    "distance": [5, 16], "every_seconds": 10, // 离你多远时冲，多久冲一次
    "turn": 10, "warn_ticks": 30, "rest_ticks": 20, // 对准你时每刻转几度，然后刨地扬尘多久；冲完歇多久
    "speed": 0.6, "past": 6, "damage": 8, "knock": 2, // 每刻跑几格，冲过你身后几格
    "max_hardness": 3, "mend_seconds": 60, // 一格厚、硬度不超过它的墙会被撞穿；洞多久以后补好
    "last_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8]
  },
  "rider": {
    "circle": { "radius": [10, 14], "speed": 0.28, "turn": 8, "lost": 26 }, // 逆时针的绕里圈，顺时针的绕外圈，迎面不相撞。每刻跑几格、最多转几度，离得比 lost 还远就重新找路
    "charge": {
      "distance": [7, 18], "every_seconds": 8, "between_seconds": 3, // 离你多远时冲；同一匹马多久冲一次；几匹马轮流冲，前后至少隔多久
      "turn": 12, "warn_ticks": 26, // 对准你时每刻转几度，然后刨地扬尘多久
      "speed": 0.62, "past": 8, "damage": 7, "knock": 1.6, // 每刻跑几格，冲过你身后几格
      "fall_seconds": 3 // 撞墙后人和马晕多久
    }
  },
  "drowned": {
    "every_seconds": [20, 16, 14, 12, 10, 8], // 同一位玩家两次被抓或被掀船的间隔
    "reach": 3, "swim": 0.16, // 离船底或者你的脚下多近才动手；动手时每刻游几格
    "capsize": {
      "still_speed": 0.1, "knocks": 3, "knock_ticks": 14, // 船比这更快就敲不着；敲几下，隔多久一下
      "slip": 1.5, "up": 0.35, "aside": 0.25 // 敲的时候船挪开这么远就算躲过了；掀翻时往上和往旁边的力气
    },
    "grab": { "warn_ticks": 24, "hold": 1.2, "seconds": 3, "pull": -0.05 }, // 冒泡多久以后抓住脚；那时离得比 hold 还远就抓空了；往下拽多久
    "trident": { "gravity": 0.1, "lead": [0, 0.25, 0.5, 0.75, 1, 1], "spread": [0.5, 0.35, 0.25, 0.15, 0.1, 0.05] },
    "bolt": { "warn_ticks": 24, "radius": 3, "every_seconds": 8 } // 狂暴溺尸的三叉戟落地多久以后落雷，雷劈多宽；同一只多久才引一次
  },
  "guardian": {
    "net": {
      "range": 16, "length": 8, "every_seconds": 10, // 你在这么近时两只才拉网，它们相距多近拉得起来，同一只多久拉一次
      "warn_ticks": 24, "seconds": 3, // 火花亮多久以后才电人，然后电多久
      "width": 1.2, "damage": [1, 1, 2, 2, 3, 4] // 离线多近会被电，每 0.6 秒的伤害
    },
    "shock_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8],
    "shock": { "warn_ticks": 40, "radius": 4, "damage": 5 } // 不动以后多久放电，电多远
  },
  "elder_guardian": {
    "range": 14, "every_seconds": [26, 23, 20, 17, 14, 12],
    "warn_ticks": 30, "pull_ticks": 70, "pull": 0.04, // 漩涡转多久以后开始吸，吸多久，每刻的力气
    "shock": { "warn_ticks": 24, "radius": 5, "damage": 7 } // 吸完以后放电
  },
  "silverfish": {
    "range": 12, "hardness": 3.5, "depth": 5, // 离你多近开始钻墙，钻得动多硬的石头，最厚几格
    "warn_ticks": 24, "ticks_per_block": 5, "rest_ticks": 40, // 钻墙的时间是预兆加上每格的时间，然后歇多久
    "infest_ticks": 60, "gap_ticks": 8, "wall": [2, 8], // 你躲在地底时，墙里传来声音多久后开始出来，隔多久一只；挑离你多远的墙
    "dive_ticks": 70, "dive_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8] // 致命一击之后在石头里躲多久
  },
  "creaking": {
    "range": 8, "height": 3, "reroot_ticks": 100, // 新的心长在多近的原木里，最多高出几格，多久长好
    "reroot_chance": [0, 0.25, 0.5, 0.75, 1, 1]
  },
  "breeze": { // 倒下以后化成的旋风
    "storm_chance": [0, 0.15, 0.3, 0.45, 0.6, 0.8],
    "storm": {
      "warn_ticks": 24, "ticks": 70, // 先光转多久，再吸多久。加起来和 animations/second_life 里的动作一样长
      "range": 9, "pull": 0.04, // 吸多远，每刻的力气
      "radius": 2, "height": 5, "lift": 5 // 离中间这么近会被卷起来，最高卷多高，漂浮效果的等级
    }
  },
  "watcher": { // 守夜人
    "range": 28, "step": 4, "heal": 1, // 看多远，离开灯多远，夜里每秒恢复多少生命
    "pause_ticks": 24, "talk_ticks": 50, // 你跟他说话，他看着你多久才开口，一共看多久
    "stare_ticks": 30, "leash": 32, "forgive": 32 // 翻脸以后先看你多久，追到离灯多远为止，天亮后你离他多远才消气
  },
  "golem": { // 铁傀儡
    "sweep": { "range": 3, "damage": 8, "knock": 1, "lift": 0.4 }, // 打中一只怪物时，这么近的其他怪物也挨一下
    "rise_health": 75, // 散架后修到这么多生命就重新站起来
    "fight_seconds": 10, // 被怪物打过之后这么久，闪电和火造成的伤害也算怪物的
    "mend": { "range": 16, "per_second": 2 } // 白天这么近有村民时，每秒修好多少
  },
  "climb": { "rise_ticks": [26, 42] }, // 亡灵从土里爬出来，最快和最慢要多久
  "grave": { // 墓地里的坟，每座只醒一次
    "range": 7, "light": 7, // 夜里走到这么近，坟上又没有灯照着，就可能醒
    "chance": [0, 0.1, 0.2, 0.3, 0.5, 1], // 每 1.5 秒醒来的概率，0 为叫不醒
    "crowd": [0, 2, 3, 5, 8, 12], // 周围已经有这么多亡灵时先不醒
    "noise": 12, // 开箱子的动静传多远，听见的全会醒
    "warn_ticks": 36, "stare_ticks": 20, // 坟土抖动多久；爬出来站定以后，看着吵醒他的人多久
    "rest_seconds": [20, 40], // 坟土被压着，他在底下敲过一阵以后，隔多久才又敲
    "stones": [ // 碑上的字写着里面是谁
      { "text": "铁匠。盔甲是他自己打的。", "mobs": [{ "type": "minecraft:zombie", "event": "minecraft:as_adult", "gear": { "slot.weapon.mainhand": "iron_sword", "slot.armor.head": "iron_helmet", "slot.armor.chest": "iron_chestplate" } }] },
      { "text": "弓手。箭袋随他下葬。", "mobs": [{ "type": "minecraft:skeleton", "gear": { "slot.armor.head": "leather_helmet" } }] },
      { "text": "母亲和两个孩子。", "mobs": [{ "type": "minecraft:zombie", "event": "minecraft:as_adult" }, { "type": "minecraft:zombie", "event": "minecraft:as_baby" }, { "type": "minecraft:zombie", "event": "minecraft:as_baby" }] },
      { "text": "矿工。手里还攥着镐。", "mobs": [{ "type": "minecraft:zombie", "event": "minecraft:as_adult", "gear": { "slot.weapon.mainhand": "iron_pickaxe" } }] },
      { "text": "名字被人刮掉了。", "mobs": [{ "type": "resurge:zombie_raged", "event": "resurge:as_adult" }] },
      { "text": "兄弟俩，生前就爱打架。", "mobs": [{ "type": "minecraft:zombie", "event": "minecraft:as_adult", "gear": { "slot.weapon.mainhand": "stone_sword" } }, { "type": "minecraft:zombie", "event": "minecraft:as_adult", "gear": { "slot.weapon.mainhand": "wooden_axe" } }] },
      { "text": "渔夫。三天后才捞上来。", "mobs": [{ "type": "minecraft:drowned", "event": "minecraft:as_adult" }] },
      { "text": "披着尸皮混进尸群，偏偏赶上满月。", "mobs": [{ "type": "resurge:zombie_raged", "event": "resurge:as_adult", "gear": { "slot.armor.chest": "resurge:zombie_leather_chestplate" } }] },
      { "text": "{name}\n死过 {deaths} 次。", "mobs": [] } // 看碑的人自己。里面是空的
    ]
  },
  "raged_skeleton": {
    "charge_seconds": [2, 2.5, 3, 3.5, 4, 5], // 亮着：挡下所有攻击，还电回去
    "rest_seconds": 4, // 灭着：这时才打得动
    "warn_ticks": 20, // 亮起来之前先噼啪响多久
    "shock": 2 // 电回去的伤害
  },
  "death_drop": 0.5, // 死亡时掉落背包里的比例
  "respawn": [["resistance", 10, 4], ["strength", 10, 0], ["absorption", 30, 1], ["night_vision", 30, 1]], // 复活后的保护：效果、秒、等级（0 为 1 级）
  "latch": { "seconds": 5, "health": 10 }, // 门闩：受到致命一击后有多久去杀一只怪物，杀到了恢复到多少生命
  "almanac": { "range": 16 }, // 月历：离这么近又看见了，就算见过
  "items": {
    "red_core": { "seconds": 16, "after_seconds": 10 }, // 狂暴多久，之后虚弱多久
    "blue_core": { "seconds": 16 },
    "lightning_core": { "range": 48, "bolts": 3 },
    "moon_silk": { "seconds": 20 },
    "zombie_leather": { "seconds": 60 },
    "zombie_suit": { "exposed_seconds": 20 }, // 尸皮套装：动手之后多久，僵尸才又认不出你
    "zombie_brain": { "experience": [30, 60] },
    "night_watcher": { "bonus_damage": [2, 4, 6, 8, 10, 12], "slow_seconds": 3 }, // 随月相变化
    "thunder_trident": { "return_seconds": 1 }
  }
};
