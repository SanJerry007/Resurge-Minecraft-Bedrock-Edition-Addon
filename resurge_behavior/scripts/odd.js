// 没有来由的小事。不伤人，只给一个人看见，月历里也没有。
// 每位玩家玩上几小时才轮到一件。轮到以后先定下是哪一件，再等它合适的时候：走着走着停下、在地下挖矿、夜里关着门待在屋里……等不到就换一件。
import { BlockVolume, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { hardnessOf, kindAt } from './core/blocks.js';
import { stare } from './core/body.js';
import { groundAt } from './core/ground.js';
import { eventOn, isNight } from './core/moon.js';
import { canSee, isWatching } from './core/senses.js';
import { SIDES, above, around, cell, center, direction, distance, flat, shift } from './core/space.js';
import { holding, twitch } from './detector.js';
import { near } from './encounters.js';
import { depthOf } from './raid.js';
import { figure } from './visitor.js';

const O = CONFIG.odd, { steps: STEPS, dig: DIG, knock: KNOCK, stare: STARE, bed: BED, figure: FIGURE, detector: FIT } = O.kinds;
const STATE = 'resurge:odd'; // 玩家的属性：{ played 玩了几秒, due 玩到几秒时轮到下一件, seen: { 名字: [几次, 上次是玩到几秒时] } }
const DOORS = [...hardnessOf.keys()].filter((id) => /_door$/.test(id) && !/iron|copper/.test(id));

const any = (list) => list[Math.floor(Math.random() * list.length)];
const from = ([low, high]) => low + Math.random() * (high - low);
const hear = (p, sound, location, volume = 1, pitch = 1) => p.playSound(sound, { location, volume, pitch });
const later = (p, ticks, act) => system.runTimeout(() => { if (p.isValid) act(); }, ticks);
const openSky = (dim, { x, y, z }) => (dim.getTopmostBlock({ x: Math.floor(x), z: Math.floor(z) })?.y ?? -Infinity) < y + 1.5; // 脚边的草和雪不算
// 从 eye 往 at 看过去，far 格以内有没有东西挡着。草和花挡不住
const hidden = (dim, eye, at, far = distance(eye, at)) => !!dim.getBlockFromRay(eye, direction(eye, at), { maxDistance: far, includePassableBlocks: false });

// 方块踩上去、敲上去是哪一类声音：先看名字，再看拿什么工具挖。脚步和镐声的音高、音量都照原版
const NAMED = [[/deepslate/, 'deepslate'], [/grass_block|leaves|moss|mycelium/, 'grass'], [/sand$|_powder$/, 'sand'], [/snow/, 'snow']];
const soundOf = (dim, at) => NAMED.find(([name]) => name.test(dim.getBlock(at)?.typeId ?? ''))?.[1] ?? kindAt(dim, at).dig?.sound ?? 'stone';

// ---- 正在挖的玩家 ----
const mining = new Map(); // 玩家 id -> { on 手里正挖着, last 上次动手, ends 最近几块挖完的时间 }
function note({ id }, on, done) {
  const now = system.currentTick, old = mining.get(id), ends = old && now - old.last < 200 ? old.ends : [];
  mining.set(id, { on, last: now, ends: done ? [...ends, now].slice(-DIG.blocks) : ends });
}
world.afterEvents.playerStartBreakingBlock.subscribe(({ player }) => note(player, true));
world.afterEvents.playerCancelBreakingBlock.subscribe(({ player }) => note(player, false));
world.afterEvents.playerBreakBlock.subscribe(({ player }) => note(player, false, true));
const idle = (id) => { const { on, last } = mining.get(id); return on ? 0 : system.currentTick - last; };

// 他挖的那一格，连同四周都得是石头
const inRock = (dim, { x, y, z }) => ![-1, 0, 1].some((a) => [-1, 0, 1].some((b) => [-1, 0, 1].some((c) => !kindAt(dim, { x: x + a, y: y + b, z: z + c }).floor)));
function digBeside(p, dim, spot, [dx, dz]) {
  const { ends } = mining.get(p.id), pace = Math.max(12, Math.min(40, Math.round((ends.at(-1) - ends[0]) / (ends.length - 1)) + 2)); // 比你慢一点点，两边的声音才分得开
  let at = spot, n = 0;
  const run = system.runInterval(() => {
    if (!p.isValid || idle(p.id) > DIG.after_seconds * 20 || n++ > DIG.max_seconds * 20 || distance(p.location, at) < 3.5 || !inRock(dim, at)) return system.clearRun(run);
    const kind = soundOf(dim, at);
    if (n % pace === 0) {
      hear(p, `dig.${kind}`, center(at), 1, 0.8 + Math.random() * 0.2);
      at = shift(at, dx, 0, dz);
    } else if (n % pace % 5 === 3) hear(p, `hit.${kind}`, center(at), 0.37, 0.5);
    return undefined;
  });
}

// 屋门外面敲得着的地方。门关着，玩家在里面，门外露天。没有就是 undefined
function doorOf(p) {
  const { dimension: dim } = p, me = cell(p.location), far = KNOCK.within;
  const doors = dim.getBlocks(new BlockVolume(shift(me, -far, -2, -far), shift(me, far, 2, far)), { includeTypes: DOORS }, true);
  for (const at of doors.getBlockLocationIterator()) {
    const { upper_block_bit: upper, open_bit: open } = dim.getBlock(at).permutation.getAllStates();
    if (upper || open) continue;
    const side = SIDES.find(([dx, dz]) => (me.x - at.x) * dx + (me.z - at.z) * dz < 0 && kindAt(dim, shift(at, dx, 0, dz)).open && [1, 2, 3].some((k) => openSky(dim, shift(at, dx * k, 0, dz * k))));
    if (side) return { at, knock: shift(center(at, 1.2), side[0] * 0.5, 0, side[1] * 0.5) };
  }
  return undefined;
}

// 站在远处的那个人：被看了一会儿，或者你走近了，就趁你没看着的时候不见。你一路盯着走到跟前，就在你眨眼的时候不见
function stand(p, him) {
  figures.set(p.id, him);
  const dim = him.dimension, [shut, closed, open] = FIGURE.blink_seconds;
  let seen = 0, n = 0;
  const run = system.runInterval(() => {
    let wait = 0;
    if (him.isValid && p.isValid && p.dimension.id === dim.id) {
      const eye = p.getHeadLocation(), head = him.getHeadLocation(), gap = distance(eye, head);
      const unseen = !isWatching(p, head, 0.3) || [0.3, 1, 1.7].every((h) => hidden(dim, eye, above(him.location, h))); // 从脚到头都挡住了才算
      if (!unseen && isWatching(p, head, 0.97) && (seen += 2) === 10) happened(p, 'figure');
      n += 2;
      if (gap > FIGURE.last && !(unseen && (seen >= FIGURE.seen_seconds * 20 || gap < FIGURE.near || n > FIGURE.wait_seconds * 20))) return;
      if (!unseen) {
        p.camera.fade({ fadeColor: { red: 0, green: 0, blue: 0 }, fadeTime: { fadeInTime: shut, holdTime: closed, fadeOutTime: open } });
        wait = Math.round((shut + closed / 2) * 20);
      }
    }
    system.runTimeout(() => { if (him.isValid) him.remove(); }, wait);
    system.clearRun(run);
  }, 2);
}

// ---- 每一件。轮到以后每刻看一次是不是时候，发生了就返回 true。own 是这次等待里记下的东西，n 是等了几刻 ----
const TRY = {
  // 走着走着停下，身后还有两步。踩的是你刚走过的地方，快慢和你一样
  steps(p, own) {
    const at = p.location, path = own.path ??= [], last = path.at(-1), gap = last ? flat(at, last) : Infinity;
    if (gap > 0.1) {
      if (gap > 2) path.length = 0; // 刚开始走，或者被传送走了
      path.push({ ...at, n: own.n, ground: p.isOnGround });
      if (path.length > STEPS.walk_seconds * 20 + 1) path.shift();
      return false;
    }
    if (own.n - last.n < STEPS.stop_ticks) return false; // 网络一卡也会有几刻不动
    const walked = path.splice(0), before = walked.find(({ n }) => last.n - n <= 20), speed = flat(before, last) / (last.n - before.n);
    // 蹲着走没有脚步声，骑马坐船比跑还快
    if (last.n - walked[0].n < STEPS.walk_seconds * 20 || speed < 0.1 || speed > 0.4 || !p.isOnGround || (!isNight() && depthOf(p) < STEPS.depth)) return false;
    const beat = Math.round(STEPS.stride / speed);
    for (let i = 0; i < STEPS.count; i++) {
      let k = walked.length - 1;
      for (let gone = 0; k > 0 && (gone < STEPS.behind - i * STEPS.stride || !walked[k].ground); k--) gone += flat(walked[k], walked[k - 1]);
      const spot = walked[k], lying = /snow_layer|carpet/.test(p.dimension.getBlock(spot)?.typeId ?? ''), kind = soundOf(p.dimension, shift(spot, 0, lying ? 0 : -0.2, 0));
      later(p, Math.max(0, beat - STEPS.stop_ticks + 2) + i * beat, () => hear(p, `step.${kind}`, spot, kind === 'sand' ? 0.15 : 0.3)); // 比你慢半拍
    }
    return true;
  },
  // 在地下挖了一阵，旁边的石头里也有人在挖。你停下，他过一会儿也停
  dig(p) {
    const { dimension: dim } = p, mine = mining.get(p.id);
    if (!mine || mine.ends.length < DIG.blocks || idle(p.id) || depthOf(p) < DIG.depth) return false;
    const v = p.getViewDirection(), ahead = Math.abs(v.x) > Math.abs(v.z) ? [Math.sign(v.x), 0] : [0, Math.sign(v.z)], far = Math.round(from(DIG.beside));
    const spot = [1, -1].map((side) => shift(cell(p.location), -ahead[1] * side * far, 1, ahead[0] * side * far)).find((at) => inRock(dim, at));
    if (spot) digBeside(p, dim, spot, ahead);
    return !!spot;
  },
  // 夜里在屋里，有人敲门。三下，过一会儿又三下，再没有了
  knock(p, own) {
    if (own.n % 20) return false;
    const door = isNight() && !openSky(p.dimension, p.location) && doorOf(p);
    own.inside = door ? (own.inside ?? 0) + 1 : 0;
    if (!door || own.inside < KNOCK.inside_seconds) return false;
    const [sound, pitch, volume] = KNOCK.sound;
    for (const start of [0, (KNOCK.count - 1) * KNOCK.every_ticks + KNOCK.again_seconds * 20]) {
      for (let i = 0; i < KNOCK.count; i++) {
        later(p, start + i * KNOCK.every_ticks, () => {
          if (p.dimension.getBlock(door.at)?.permutation.getState('open_bit') === false) hear(p, sound, door.knock, volume, pitch + Math.random() * 0.06);
        });
      }
    }
    return true;
  },
  // 白天的村子里，眼前的村民同时停下，都朝西看。会正好看着你的不算
  stare(p, own) {
    const { dimension: dim, location: at } = p, t = world.getTimeOfDay();
    if (own.n % 20 || t < STARE.time[0] || t > STARE.time[1]) return false;
    const folk = dim.getEntities({ type: 'minecraft:villager_v2', location: at, maxDistance: STARE.within }).filter((v) => !v.hasComponent('minecraft:is_baby') && direction(v.location, at).x > -0.5);
    if (folk.filter((v) => isWatching(p, v.getHeadLocation(), 0.75) && canSee(p, v)).length < STARE.villagers) return false;
    stare(folk, shift(at, -500, 30, 0), STARE.seconds);
    return true;
  },
  // 天快亮的时候，从上往下看见自己躺着
  bed(p, own) {
    const all = world.getAllPlayers(), asleep = all.filter((q) => q.isSleeping).length;
    own.slept = p.isSleeping && asleep >= all.length * world.gameRules.playersSleepingPercentage / 100 ? (own.slept ?? 0) + 1 : 0;
    if (own.slept !== BED.from_ticks) return false;
    // 人的位置算在枕头那半张床上，床的 direction 是从床尾朝向床头：0 南，1 西，2 北，3 东
    const { dimension: dim, location } = p, yaw = dim.getBlock(location).permutation.getState('direction') * 90, middle = around(location, (yaw - 90) * Math.PI / 180, 0.7);
    const roof = dim.getBlockFromRay(above(middle, 0.5), { x: 0, y: 1, z: 0 }, { maxDistance: BED.height })?.block, height = Math.min(BED.height, (roof?.y ?? Infinity) - middle.y - 0.2);
    if (height < 1.4) return false;
    p.camera.setCamera('minecraft:free', { location: above(middle, height), rotation: { x: 90, y: yaw } });
    let n = BED.from_ticks;
    const run = system.runInterval(() => {
      if (p.isValid && p.isSleeping && n++ < BED.to_ticks) return;
      if (p.isValid) p.camera.clear();
      system.clearRun(run);
    });
    return true;
  },
  // 很远的高处站着一个人，身后是天。朝你刚才看过的方向，趁你没看着那边的时候站上去
  figure(p, own) {
    if (own.n % 10 || figures.get(p.id)?.isValid || !isNight() || !openSky(p.dimension, p.location)) return false;
    const { dimension: dim, location: at } = p, v = p.getViewDirection(), looked = own.looked ??= [];
    looked.push(Math.atan2(v.z, v.x));
    if (looked.length > 20) looked.shift();
    const spot = cell(around(at, any(looked) + (Math.random() - 0.5) * 0.6, from(FIGURE.distance)));
    if (!dim.isChunkLoaded(spot)) return false;
    const feet = groundAt(dim, spot.x, spot.z);
    if (!feet || feet.y < at.y + FIGURE.rise || !openSky(dim, feet)) return false;
    const head = center(feet, 1.6);
    if (isWatching(p, head, 0.3) || hidden(dim, p.getHeadLocation(), head, FIGURE.distance[1] * 2) || dim.getPlayers({ location: feet, maxDistance: O.alone }).length) return false;
    const him = figure(p, center(feet));
    if (him) stand(p, him);
    return false; // 被看见了才算
  },
  // 手里的检测仪自己抖一下，或者有一格杂波指着墙
  detector(p, own) {
    own.held = holding(p) ? (own.held ?? 0) + 1 : 0;
    if (own.held < FIT.held_seconds * 20) return false;
    const eye = p.getHeadLocation(), walls = Array.from({ length: 8 }, (_, i) => i * Math.PI / 4).filter((angle) => hidden(p.dimension, eye, around(eye, angle, FIT.wall)));
    if (walls.length && Math.random() < 0.5) twitch(p, FIT.point_seconds, any(walls));
    else twitch(p, FIT.fit_seconds);
    return true;
  },
};

// ---- 轮到谁、轮到哪一件 ----
const states = new Map(), turns = new Map(); // 玩家 id -> 上面那个属性；玩家 id -> { p, kind, own, since } 正在等的那一件
const joined = new Map(), fought = new Map(), figures = new Map(); // 玩家 id -> 什么时候进来的、什么时候打过架、远处的那个人
const pause = () => O.hours * 3600 * (0.5 + Math.random()); // 离下一件还有几秒
const passed = (times, p, seconds) => system.currentTick - (times.get(p.id) ?? -Infinity) > seconds * 20;
const save = (p, s) => p.setDynamicProperty(STATE, JSON.stringify(s));
function stateOf(p) {
  if (!states.has(p.id)) states.set(p.id, JSON.parse(p.getDynamicProperty(STATE) ?? 'null') ?? { played: 0, due: pause(), seen: {} });
  return states.get(p.id);
}
function happened(p, kind) {
  const s = stateOf(p);
  s.seen[kind] = [(s.seen[kind]?.[0] ?? 0) + 1, s.played];
  s.due = s.played + pause();
  save(p, s);
  turns.delete(p.id);
}
// 平平常常的时候：不是有活动的日子，没有遭遇，没在打斗，附近没有别人，也没有怪物
function calm(p) {
  const { dimension: dim, location } = p;
  return dim.id === 'minecraft:overworld' && passed(joined, p, O.settle_minutes * 60) && passed(fought, p, O.calm_seconds) && !eventOn(world.getDay()) && !near(p)
    && dim.getPlayers({ location, maxDistance: O.alone }).length === 1 && !dim.getEntities({ families: ['monster'], location, maxDistance: O.monsters }).length;
}

system.runInterval(() => {
  for (const p of world.getPlayers({ excludeGameModes: ['Creative', 'Spectator'] })) {
    const s = stateOf(p), turn = turns.get(p.id);
    if (++s.played % 60 === 0) save(p, s);
    if (s.played < s.due || !calm(p)) turns.delete(p.id);
    else if (!turn || s.played - turn.since > O.patience_minutes * 60) {
      const left = Object.keys(TRY).filter((kind) => {
        const [times, last] = s.seen[kind] ?? [0, -Infinity];
        return kind !== turn?.kind && times < (O.kinds[kind].max ?? O.max) && s.played - last > O.again_hours * 3600;
      });
      if (left.length) turns.set(p.id, { p, kind: any(left), own: { n: 0 }, since: s.played });
    }
  }
}, 20);
system.runInterval(() => {
  for (const [id, { p, kind, own }] of turns) {
    own.n++;
    if (!p.isValid) turns.delete(id);
    else if (TRY[kind](p, own)) happened(p, kind);
  }
});

world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => { if (initialSpawn) joined.set(player.id, system.currentTick); });
world.afterEvents.entityHurt.subscribe(({ hurtEntity, damageSource: { damagingEntity } }) => {
  for (const e of [hurtEntity, damagingEntity]) if (e?.typeId === 'minecraft:player') fought.set(e.id, system.currentTick);
});
world.afterEvents.playerLeave.subscribe(({ playerId }) => { for (const map of [states, turns, joined, fought, figures, mining]) map.delete(playerId); });
