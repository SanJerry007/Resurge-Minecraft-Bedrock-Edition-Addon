// 背包：{ 方块类型: 数量 }，存在生物身上，重进世界不丢。背包里有东西的，左手捧着下一块要放的。
import { ItemStack, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { hardnessOf } from './blocks.js';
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
// 下一块放什么：最硬的，不容易被玩家挖断
export const topOf = (bag) => Object.keys(bag).sort((a, b) => hardnessOf.get(b) - hardnessOf.get(a))[0];

const OTHERS = ['nautilus_shell', 'shield', 'totem_of_undying']; // 左手里可能本来就拿着的，不去动它
const held = new Map(); // 生物 id -> 左手里的方块，拿着别的东西的记成 undefined
export function hold(mob, bag) {
  const type = topOf(bag) ?? 'air', first = !held.has(mob.id), old = held.get(mob.id);
  if (!first && (!old || type === old)) return;
  const run = (command) => mob.runCommand(command).successCount > 0;
  held.set(mob.id, type);
  if (first && run(`replaceitem entity @s slot.weapon.offhand 0 keep ${type}`)) return;
  if (first && OTHERS.some((item) => run(`testfor @s[hasitem={item=${item},location=slot.weapon.offhand}]`))) held.set(mob.id, undefined);
  else run(`replaceitem entity @s slot.weapon.offhand 0 ${type}`); // 变身以后手里还是原来那块，也换掉
}
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => held.delete(removedEntityId));

export function putInBag(mob, bag, type, count) {
  bag[type] = (bag[type] ?? 0) + count;
  if (bag[type] <= 0) delete bag[type];
  mob.setDynamicProperty(KEY, JSON.stringify(bag));
  if (held.has(mob.id)) hold(mob, bag);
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
