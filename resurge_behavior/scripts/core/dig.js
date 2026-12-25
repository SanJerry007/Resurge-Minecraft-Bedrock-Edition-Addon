// 挖方块：时间只看硬度，几只生物可以合挖一块，全服每秒挖掘数有上限。
import { system } from '@minecraft/server';
import CONFIG from '../config.js';
import { bagCount, putInBag } from './bag.js';
import { kindAt, materialOf, shift } from './blocks.js';

const { dig: DIG, limits: LIMITS } = CONFIG;
const sites = new Map(); // 正在挖的方块 -> { type, left, workers, touched, hit }
let budget = LIMITS.digs_per_second;
system.runInterval(() => {
  budget = LIMITS.digs_per_second;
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

// 挖 ticks 刻，挖穿返回 true。同一个方块的进度由所有工人共享。hold 为真时只差一点，先不挖穿。
// bag 为 undefined 时挖下来的方块直接掉落。
export function digBlock(mob, { bag, bagSize = 0, speed, target, ticks, hold = false }) {
  const dim = mob.dimension, kind = kindAt(dim, target);
  if (kind.open) return true;
  if (!kind.dig) return false;
  const key = `${dim.id}|${target.x},${target.y},${target.z}`, block = dim.getBlock(target), now = system.currentTick;
  let site = sites.get(key);
  if (!site || site.type !== block.typeId) {
    sites.set(key, site = { type: block.typeId, left: kind.dig.seconds * 20, workers: new Map(), touched: now, hit: 0 });
  }
  for (const [id, at] of site.workers) if (now - at > 20) site.workers.delete(id);
  if (!site.workers.has(mob.id) && site.workers.size >= DIG.workers) return false;
  site.workers.set(mob.id, now);
  site.touched = now;
  site.left -= ticks * speed;
  if (hold) site.left = Math.max(site.left, 1);
  const middle = { x: target.x + 0.5, y: target.y + 0.5, z: target.z + 0.5 };
  if (site.left > 0 || budget <= 0) {
    if (now - site.hit >= 6) {
      site.hit = now;
      dim.playSound(`hit.${kind.dig.sound}`, middle);
      dim.spawnParticle('minecraft:basic_crit_particle', middle);
    }
    return false;
  }
  budget--;
  sites.delete(key);
  if (STALKS.includes(site.type)) {
    clearStalk(dim, target, site.type);
    return true;
  }
  const material = bag && materialOf(block.typeId);
  if (material && bagCount(bag) < bagSize) {
    block.setType('minecraft:air');
    dim.playSound(`dig.${kind.dig.sound}`, middle);
    putInBag(mob, bag, material, 1);
  } else {
    dim.runCommand(`setblock ${target.x} ${target.y} ${target.z} air destroy`); // 装不下的照常掉落
  }
  return true;
}
