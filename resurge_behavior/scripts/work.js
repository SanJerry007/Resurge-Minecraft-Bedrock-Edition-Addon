// 干活：背包、挖方块、放方块，以及全服的速度上限。
import { world, system, ItemStack } from '@minecraft/server';
import CONFIG from './config.js';
import { hardnessOf, kindAt, materialOf, shift } from './blocks.js';

const { dig: DIG, limits: LIMITS } = CONFIG;
const PLACED_KEY = 'resurge:placed_blocks';
const BAG_KEY = 'resurge:bag';
const START = { normal: 'minecraft:dirt', raged: 'minecraft:cobblestone' };

// getMoonPhase: 0 为满月，4 为新月。返回 0（新月）到 4（满月）
export const moonLevel = () => Math.abs(4 - world.getMoonPhase());

// ---- 背包：{ 方块类型: 数量 }，存在生物身上，重进世界不丢 ----
export function openBag(mob, tierName) {
  const saved = mob.getDynamicProperty(BAG_KEY);
  if (saved !== undefined) return JSON.parse(saved);
  const count = CONFIG.tiers[tierName].start_blocks[moonLevel()];
  const bag = count ? { [START[tierName]]: count } : {};
  mob.setDynamicProperty(BAG_KEY, JSON.stringify(bag));
  return bag;
}
export const bagCount = (bag) => Object.values(bag).reduce((a, b) => a + b, 0);
export function putInBag(mob, bag, type, count) {
  bag[type] = (bag[type] ?? 0) + count;
  if (bag[type] <= 0) delete bag[type];
  mob.setDynamicProperty(BAG_KEY, JSON.stringify(bag));
}
export function giveBlocks(from, fromBag, to, toBag, count) {
  for (const [type, has] of Object.entries(fromBag)) {
    const n = Math.min(has, count);
    if (n <= 0) break;
    putInBag(from, fromBag, type, -n);
    putInBag(to, toBag, type, n);
    count -= n;
  }
}
export function dropBag(dim, at, bag) {
  for (const [type, has] of Object.entries(bag)) {
    const n = Math.min(64, Math.round(has * CONFIG.death_drop));
    if (n) dim.spawnItem(new ItemStack(type, n), at);
  }
}

// ---- 全服每秒上限 ----
const budget = { digs: LIMITS.digs_per_second, places: LIMITS.places_per_second };
system.runInterval(() => {
  budget.digs = LIMITS.digs_per_second;
  budget.places = LIMITS.places_per_second;
}, 20);

// ---- 挖 ----
const sites = new Map(); // 正在挖的方块 -> { type, left, workers, touched }
const keyOf = (dim, c) => `${dim.id}|${c.x},${c.y},${c.z}`;
export const workersAt = (dim, c) => sites.get(keyOf(dim, c))?.workers.size ?? 0;

// 挖 ticks 刻。挖穿返回 true。同一个方块的进度由所有工人共享。hold 为真时只差一点，先不挖穿。
export function digBlock(mob, bag, bagSize, speed, target, ticks, hold = false) {
  const dim = mob.dimension, kind = kindAt(dim, target);
  if (kind.open) return true;
  if (!kind.dig) return false;
  const key = keyOf(dim, target), block = dim.getBlock(target), now = system.currentTick;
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
  if (site.left > 0 || budget.digs <= 0) {
    if (now - site.hit >= 6) {
      site.hit = now;
      dim.playSound(`hit.${kind.dig.sound}`, middle);
      dim.spawnParticle('minecraft:basic_crit_particle', middle);
    }
    return false;
  }
  budget.digs--;
  sites.delete(key);
  const material = materialOf(block.typeId);
  if (material && bagCount(bag) < bagSize) {
    block.setType('minecraft:air');
    dim.playSound(`dig.${kind.dig.sound}`, middle);
    putInBag(mob, bag, material, 1);
  } else {
    dim.runCommand(`setblock ${target.x} ${target.y} ${target.z} air destroy`); // 装不下的照常掉落
  }
  return true;
}

// ---- 放 ----
let placed = []; // [维度, x, y, z, 方块, 到期时间]
let placedDirty = false;
world.afterEvents.worldLoad.subscribe(() => {
  // 重启后游戏刻可能从头计，到期时间不能晚于从现在起的一整段
  const latest = system.currentTick + LIMITS.placed_seconds * 20;
  placed = JSON.parse(world.getDynamicProperty(PLACED_KEY) ?? '[]').map((p) => [...p.slice(0, 5), Math.min(p[5], latest)]);
});

export function placeBlock(mob, bag, target) {
  const dim = mob.dimension;
  const type = Object.keys(bag).sort((a, b) => hardnessOf.get(b) - hardnessOf.get(a))[0]; // 先用硬的，不容易被玩家挖断
 
  if (!type || budget.places <= 0 || placed.length >= LIMITS.placed_max || kindAt(dim, target).floor) return false;
  const block = dim.getBlock(target);
  if (!block) return false;
  budget.places--;
  block.setType(type);
  dim.playSound('dig.gravel', target);
  putInBag(mob, bag, type, -1);
  placed.push([dim.id, target.x, target.y, target.z, type, system.currentTick + LIMITS.placed_seconds * 20]);
  placedDirty = true;
  return true;
}

// 每秒清理到期的方块和没人继续挖的进度。区块没加载时留到下次；被换成别的方块就不动它。
system.runInterval(() => {
  const now = system.currentTick;
  for (const [key, site] of sites) if (now - site.touched > 100) sites.delete(key);
  placed = placed.filter(([dimId, x, y, z, type, due]) => {
    if (now < due) return true;
    let block;
    try { block = world.getDimension(dimId).getBlock({ x, y, z }); } catch { /* 未加载 */ }
    if (!block) return true;
    if (block.typeId === type) {
      block.setType('minecraft:air');
      block.dimension.playSound('dig.gravel', block.location);
    }
    placedDirty = true;
    return false;
  });
  if (placedDirty) world.setDynamicProperty(PLACED_KEY, JSON.stringify(placed));
  placedDirty = false;
}, 20);

// 附近能挖来当建材的方块，不挖自己脚下和 keep 里的格子
export function findMaterial(dim, feet, maxHardness, keep) {
  let best, bestCost = Infinity;
  const r = DIG.gather_range;
  for (let y = -1; y <= 2; y++) for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) {
    if (y < 0 && !x && !z) continue;
    const c = shift(feet, x, y, z), kind = kindAt(dim, c);
    if (!kind.dig || kind.dig.hardness > maxHardness || keep.has(`${c.x},${c.y},${c.z}`)) continue;
    if (!kindAt(dim, shift(c, 0, 1, 0)).open && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => kindAt(dim, shift(c, a, 0, b)).open)) continue;
    const cost = kind.dig.seconds + Math.hypot(x, y, z) / 2 + (y < 0 ? 0.5 : 0);
    if (cost < bestCost && materialOf(dim.getBlock(c).typeId)) { best = c; bestCost = cost; }
  }
  return best;
}
