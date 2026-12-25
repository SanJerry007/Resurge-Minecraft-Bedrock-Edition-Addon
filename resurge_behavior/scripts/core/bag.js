// 背包：{ 方块类型: 数量 }，存在生物身上，重进世界不丢。
import { ItemStack } from '@minecraft/server';
import CONFIG from '../config.js';
import { moonLevel } from './moon.js';

const KEY = 'resurge:bag';
const START = { normal: 'minecraft:dirt', raged: 'minecraft:cobblestone' };

export function openBag(mob, tierName) {
  const saved = mob.getDynamicProperty(KEY);
  if (saved !== undefined) return JSON.parse(saved);
  const count = CONFIG.tiers[tierName].start_blocks[moonLevel()];
  const bag = count ? { [START[tierName]]: count } : {};
  mob.setDynamicProperty(KEY, JSON.stringify(bag));
  return bag;
}
export const bagCount = (bag) => Object.values(bag).reduce((a, b) => a + b, 0);

export function putInBag(mob, bag, type, count) {
  bag[type] = (bag[type] ?? 0) + count;
  if (bag[type] <= 0) delete bag[type];
  mob.setDynamicProperty(KEY, JSON.stringify(bag));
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
