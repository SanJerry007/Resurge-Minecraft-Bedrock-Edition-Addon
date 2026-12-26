// 挖方块：时间只看硬度，几只生物可以合挖一块。一下一下地挖：手落到底的那一刻才有声音，方块也在那一刻碎开。
import { system } from '@minecraft/server';
import CONFIG from '../config.js';
import { bagCount, putInBag } from './bag.js';
import { kindAt, materialOf, quota } from './blocks.js';
import { isBusy, work } from './body.js';
import { TONE, motes } from './fx.js';
import { SIDES, center, shift } from './space.js';

const { dig: DIG, limits: LIMITS } = CONFIG;
const STROKE = 10; // 一下最多算挖了这么多刻
const sites = new Map(); // 正在挖的方块 -> { type, left, workers, touched }，workers 是每只上一次落手的时间
const allow = quota(LIMITS.digs_per_second);
system.runInterval(() => {
  const now = system.currentTick;
  for (const [key, site] of sites) if (now - site.touched > 100) sites.delete(key); // 没人接着挖，进度作废
}, 20);

// 竹子和仙人掌断一节，上面的全会掉一地，所以整根一起清掉
const STALKS = ['minecraft:bamboo', 'minecraft:cactus'];
function clearStalk(dim, at, type) {
  let up = 0;
  while (dim.getBlock(shift(at, 0, up, 0))?.typeId === type) up++;
  while (up--) dim.getBlock(shift(at, 0, up, 0)).setType('minecraft:air');
}

// 加入这一块的工人，人满了、挖不动、或者已经挖穿了返回 undefined
function join(mob, target) {
  const dim = mob.dimension, { dig } = kindAt(dim, target), now = system.currentTick;
  if (!dig) return undefined;
  const key = `${dim.id}|${target.x},${target.y},${target.z}`, type = dim.getBlock(target).typeId;
  let site = sites.get(key);
  if (site?.type !== type) sites.set(key, site = { key, type, dig, left: dig.seconds * 20, workers: new Map() });
  for (const [id, at] of site.workers) if (now - at > 25) site.workers.delete(id);
  if (!site.workers.has(mob.id)) {
    if (site.workers.size >= DIG.workers) return undefined;
    site.workers.set(mob.id, now);
  }
  site.touched = now;
  return site;
}

// 灰从露在外面的每一面掉下来，墙里面的人也看得见
const FACES = [...SIDES.map(([x, z]) => [x, 0, z]), [0, 1, 0], [0, -1, 0]];
function shed(dim, target, middle) {
  for (const [x, y, z] of FACES) {
    if (kindAt(dim, shift(target, x, y, z)).open) motes(dim, shift(middle, x * 0.8, y * 0.8, z * 0.8), TONE.dust, 2, 0.25);
  }
}

// 落一下手，算上从它上一次落手到现在的时间，挖碎了就返回 true。同一个方块的进度由所有工人共享。hold 为真时先不挖穿。
// bag 为 undefined 时挖下来的方块直接掉落。
export function digBlock(mob, { bag, bagSize = 0, speed, target, hold = false }) {
  const site = join(mob, target), dim = mob.dimension, now = system.currentTick;
  if (!site) return false;
  site.left -= Math.min(STROKE, now - site.workers.get(mob.id)) * speed;
  site.workers.set(mob.id, now);
  const { type, dig: { sound } } = site, middle = center(target, 0.5);
  if (hold || site.left > STROKE * speed / 2 || !allow(dim, target)) {
    dim.playSound(`hit.${sound}`, middle);
    shed(dim, target, middle);
    return false;
  }
  sites.delete(site.key);
  const material = bag && materialOf(type);
  if (STALKS.includes(type)) clearStalk(dim, target, type);
  else if (material && bagCount(bag) < bagSize) {
    dim.getBlock(target).setType('minecraft:air');
    dim.playSound(`dig.${sound}`, middle);
    motes(dim, middle, TONE.dust, 5, 0.4);
    putInBag(mob, bag, material, 1);
  } else {
    dim.runCommand(`setblock ${target.x} ${target.y} ${target.z} air destroy`); // 装不下的照常掉落
  }
  return true;
}

// 看着它挥一下手。要挖多久就一直调用，会一下接一下。hold 为真、又只差最后一下时停手，站在那里等
export function chop(mob, job) {
  if (isBusy(mob)) return;
  const site = join(mob, job.target);
  if (site && !(job.hold && site.left <= STROKE * job.speed)) work(mob, center(job.target, 0.5), 'swing', () => digBlock(mob, job));
}
