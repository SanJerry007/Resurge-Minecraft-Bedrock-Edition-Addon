// 苦力怕：走过的地方草长得很高，它就藏在高草里，等你走近。草地外面的，还是平常的苦力怕。
// 隔着墙进不去的时候，挑离你最近的地方把墙炸开。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { alive, healthOf } from '../core/health.js';
import { during, lying, memoryOf, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { findPath } from '../core/path.js';
import { secondLife } from '../core/second_life.js';
import { blockBetween } from '../core/senses.js';
import { SIDES, between, cell, center, distance, same, shift } from '../core/space.js';
import { arrived, drive, flee, hold, standing } from '../core/walker.js';
import { hush } from './archers.js';

const C = CONFIG.creeper, { grass: GRASS } = C;
const TYPE = 'minecraft:creeper';
const TALL = 'minecraft:tall_grass', SHORT = 'minecraft:short_grass', AIR = 'minecraft:air';
const COVER = [TALL, 'minecraft:large_fern']; // 高得能藏住它的草，野生的也算
const one = (list) => list[Math.floor(Math.random() * list.length)];
const wallTo = (mob, target) => blockBetween(mob.dimension, mob.getHeadLocation(), target.getHeadLocation());

// ---- 长草。它带出来的草都记着账，到时候缩回原样，重启后接着算 ----
const BOOK = 'resurge:grass';
const blades = new Map(); // 格子 -> { dim, x, y, z, was 原来是空的还是矮草, until }
const spotOf = ({ dim, x, y, z }) => [dim, x, y, z].join();
let changed = false;

function sprout(mob, { x, y, z }) {
  const c = { x, y, z }, block = mob.dimension.getBlock(c), was = block?.typeId, blade = { dim: mob.dimension.id, ...c, was, until: system.currentTick + GRASS.stay_seconds * 20 };
  if (blades.size >= GRASS.max || blades.has(spotOf(blade)) || was !== AIR && was !== SHORT) return undefined;
  if (block.below()?.typeId !== 'minecraft:grass_block' || !block.above()?.isAir) return undefined;
  blades.set(spotOf(blade), blade);
  changed = true;
  block.setType(SHORT);
  mob.dimension.playSound('dig.grass', c, { pitch: 0.6, volume: 0.5 });
  system.runTimeout(() => { if (block.isValid && block.typeId === SHORT && block.above()?.isAir) block.setType(TALL); }, 20);
  return blade;
}
// 被人割掉、换掉的就不管了
function shrink(blade) {
  const block = world.getDimension(blade.dim).getBlock(blade);
  blades.delete(spotOf(blade));
  changed = true;
  if (block.typeId === TALL) block.above().setType(AIR); // 先去掉上半截，免得掉出东西
  if (block.typeId === TALL || block.typeId === SHORT) block.setType(blade.was);
}
world.afterEvents.worldLoad.subscribe(() => {
  const latest = system.currentTick + GRASS.stay_seconds * 20; // 重启后游戏刻可能从头计
  for (const [dim, x, y, z, was, until] of JSON.parse(world.getDynamicProperty(BOOK) ?? '[]')) {
    const blade = { dim, x, y, z, was, until: Math.min(until, latest) };
    blades.set(spotOf(blade), blade);
  }
});
system.runInterval(() => {
  for (const blade of blades.values()) if (system.currentTick >= blade.until && world.getDimension(blade.dim).isChunkLoaded(blade)) shrink(blade);
  if (changed) world.setDynamicProperty(BOOK, JSON.stringify([...blades.values()].map(({ dim, x, y, z, was, until }) => [dim, x, y, z, was, until])));
  changed = false;
}, 20);

// 走过的地方长草；站住的时候，草先从脚下长起来，再往四周爬。多出来的从最早的开始缩回去
function spread(mob, own, now) {
  const most = GRASS.cells[moonLevel()], here = cell(mob.location), from = own.here ?? here;
  own.here = here;
  own.trail = (own.trail ?? []).filter((blade) => blades.has(spotOf(blade)));
  for (const blade of own.trail) blade.until = now + GRASS.stay_seconds * 20;
  if (!most || !mob.isOnGround || !world.gameRules.mobGriefing) return;
  const spots = [];
  if (!same(from, here)) {
    const n = Math.min(4, Math.ceil(distance(from, here)));
    for (let i = 0; i < n; i++) spots.push(cell(between(center(from), center(here), i / n)));
  } else if (!own.trail.some((blade) => same(blade, here))) spots.push(here);
  else if (own.trail.length < most) {
    const [dx, dz] = one(SIDES), root = one(own.trail);
    for (const dy of [0, 1, -1]) spots.push(shift(root, dx, dy, dz));
  }
  for (const c of spots) {
    const blade = sprout(mob, c);
    if (blade) own.trail.push(blade);
  }
  while (own.trail.length > most) own.trail.shift().until = now;
}

// ---- 藏在高草里 ----
const hidden = new Map(); // 生物 id -> 生物
const covered = (mob) => COVER.includes(mob.dimension.getBlock(mob.location)?.typeId);
function hide(mob, own, now) {
  if (now < (own.seen ?? 0) || !covered(mob)) return false;
  hidden.set(mob.id, mob);
  mob.addEffect('invisibility', 30, { showParticles: false });
  return true;
}
function show(mob) {
  hidden.delete(mob.id);
  if (mob.isValid) mob.removeEffect('invisibility');
}
system.runInterval(() => {
  for (const mob of hidden.values()) if (!alive(mob) || lying.has(mob.id) || !covered(mob)) show(mob);
}, 2);
// 挨了打、点着了引线，一时半会儿就藏不住了
function expose(mob) {
  memoryOf(mob).seen = system.currentTick + C.reveal_seconds * 20;
  show(mob);
}
world.afterEvents.entityHurt.subscribe(({ hurtEntity: mob }) => { if (mob.isValid) expose(mob); }, { entityTypes: [TYPE] });

// ---- 围攻 ----
const sieges = new Map(); // 玩家 id -> { mob: 去炸墙的那只, path, due }
function plan(siege, target, now) {
  const { mob } = siege, dim = mob.dimension, from = standing(dim, mob.location);
  siege.due = now + C.breach_seconds * 20;
  siege.path = undefined;
  findPath({ dim, from, to: cell(target.location), near: 2 }).then((path) => { siege.path = path ?? { steps: [{ ...from, dig: [] }] }; });
}

// 这堵墙值不值得炸
function breakable(mob, target) {
  const a = mob.location, b = target.location;
  if (distance(a, b) > C.breach_distance || Math.abs(a.y - b.y) > 4 || !world.gameRules.mobGriefing) return false;
  const wall = wallTo(mob, target);
  return !!wall && kindAt(mob.dimension, wall.location).dig?.hardness <= C.breach_hardness;
}

// 看不见目标：一次只派一只去找路或炸墙，其余的在后面等
function besiege(mob, target, gap, now) {
  let siege = sieges.get(target.id);
  if (!siege || !alive(siege.mob) || distance(siege.mob.location, target.location) > 24) {
    const nearest = mob.dimension.getEntities({ type: TYPE, location: target.location, closest: 1 })[0];
    sieges.set(target.id, siege = { mob: nearest, due: 0 });
  }
  if (siege.mob.id !== mob.id) {
    if (siege.path?.complete) drive(mob).follow(siege.path.steps); // 有路了，一起上
    else if (gap < 9) hold(mob, 12);
    return;
  }
  if (now >= siege.due) return plan(siege, target, now);
  if (!siege.path) return;
  const walker = drive(mob);
  if (!walker.follow(siege.path.steps) || siege.path.complete || !arrived(mob.location, siege.path.steps.at(-1)) || !breakable(mob, target)) return;
  walker.release();
  hold(mob, 40);
  mob.triggerEvent('minecraft:start_exploding_forced');
}

mind([TYPE], (mob, { target, gap, own, now }) => {
  if (own.lit) return;
  spread(mob, own, now);
  const sees = !wallTo(mob, target), waits = sees && gap > C.lurk_distance, { x, z } = mob.getVelocity();
  const safe = (waits || hidden.has(mob.id) || Math.hypot(x, z) < 0.03) && hide(mob, own, now); // 只是从草里穿过去的不藏，不然会一闪一闪的
  if (sees) {
    drive(mob).release();
    if (safe && waits) hold(mob, 12);
  } else if (gap < 24) besiege(mob, target, gap, now);
});

// ---- 引线 ----
const quench = (mob) => mob.triggerEvent('minecraft:stop_exploding');
// 引线点燃，附近的亡灵退开
world.afterEvents.dataDrivenEntityTrigger.subscribe(({ entity, eventId }) => {
  if (!eventId.startsWith('minecraft:start_exploding')) return;
  if (lying.has(entity.id)) return quench(entity); // 刚倒下，你凑过来也点不着
  if (eventId.endsWith('forced') || entity.getComponent('minecraft:is_charged')) memoryOf(entity).lit = true; // 这样点着的灭不掉
  expose(entity);
  system.runTimeout(() => {
    if (!entity.isValid) return;
    const from = entity.location;
    for (const ally of entity.dimension.getEntities({ families: ['undead'], location: from, maxDistance: C.retreat })) {
      hush(ally, 18); // 射手不停手的话，会侧着身子滑出去
      flee(ally, from, 18);
    }
  }, 10);
}, { entityTypes: [TYPE] });

// 第二条命：倒下，引线灭了，没了动静，然后躺在那儿又从头烧起来。烧完之前补一下，它就真的死了
secondLife(TYPE, {
  chance: C.last_fuse_chance, fall: 'creeper', voice: ['mob.creeper.death'], last: true, drop: quench,
  allow: (mob) => !memoryOf(mob).lit, // 引线灭不掉的，打死就是死了
  begin(mob) {
    const facing = mob.getRotation();
    healthOf(mob).setCurrentValue(1);
    mob.triggerEvent('minecraft:start_exploding_forced');
    during(mob, 40, () => {
      hold(mob, 4);
      mob.setRotation(facing);
    });
  },
});
