// 临时方块：怪物放下的方块到期会自己碎掉，冻住的水面会化开，变成沙的土地会长回来，不会永久改变地形。
import { BlockPermutation, system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { areaOf, kindAt, quota } from './blocks.js';
import { TONE, motes } from './fx.js';
import { center } from './space.js';

const { limits: LIMITS } = CONFIG, SOIL = new Set(CONFIG.husk.soil);

// 原来是什么。流动的水不用记，旁边的水自己会补上
function before({ typeId, permutation }) {
  const states = permutation.getAllStates();
  if (typeId === 'minecraft:air' || states.liquid_depth) return [];
  return Object.values(states).some(Boolean) ? [typeId, states] : [typeId];
}

// 一条世界属性最多存 32767 个字符，所以名字里的 minecraft: 存成一个字符
const pack = (rows) => JSON.stringify(rows).replaceAll('minecraft:', '~');
const unpack = (text) => JSON.parse(text.replaceAll('~', 'minecraft:'));

// 一本账：哪些格子到期要换回原样。每片地方分开记，各有上限；存在世界里，重启后接着算。ending 是换回去之前要做的事
class Ledger {
  constructor(name, most, ending) {
    this.name = name;
    this.most = most;
    this.ending = ending;
    this.areas = new Map(); // 地方 -> [x, y, z, 方块, 到期的秒数, 原来的方块, 原来的状态][]
    this.dirty = new Set();
    world.afterEvents.worldLoad.subscribe(() => {
      for (const key of world.getDynamicPropertyIds()) if (key.startsWith(`${name} `)) this.areas.set(key.slice(name.length + 1), unpack(world.getDynamicProperty(key)));
    });
    system.runInterval(() => this.settle(), 20);
  }

  full(dim, at) { return this.areas.get(areaOf(dim, at))?.length >= this.most; }

  add(block, type, seconds) {
    const { x, y, z } = block.location, area = areaOf(block.dimension, block.location);
    if (!this.areas.has(area)) this.areas.set(area, []);
    this.areas.get(area).push([x, y, z, type, Math.round(Date.now() / 1000 + seconds), ...before(block)]);
    this.dirty.add(area);
    block.setType(type);
  }

  settle() {
    const now = Date.now() / 1000;
    for (const [area, rows] of this.areas) {
      const dim = world.getDimension(area.split(' ')[0]), left = [...rows].reverse().filter((row) => now < row[4] || !this.undo(dim, row)).reverse(); // 后动的先换回去
      if (left.length === rows.length) continue;
      this.areas.set(area, left);
      this.dirty.add(area);
    }
    for (const area of this.dirty) {
      const rows = this.areas.get(area);
      if (!rows.length) this.areas.delete(area);
      world.setDynamicProperty(`${this.name} ${area}`, rows.length ? pack(rows) : undefined);
    }
    this.dirty.clear();
  }

  // 不等到期，现在就换回原样
  recall(dim, { x, y, z }) {
    const area = areaOf(dim, { x, z }), rows = this.areas.get(area) ?? [], row = rows.find((r) => r[0] === x && r[1] === y && r[2] === z);
    if (!row) return;
    this.areas.set(area, rows.filter((r) => r !== row));
    this.dirty.add(area);
    this.undo(dim, row);
  }

  // 区块没加载就留到下次，返回 false；已经被换成别的方块就不动它
  undo(dim, [x, y, z, type, , back = 'minecraft:air', states]) {
    const at = { x, y, z };
    if (!dim.isChunkLoaded(at)) return false;
    const block = dim.getBlock(at);
    if (block.typeId !== type || (type === 'minecraft:air' && !SOIL.has(block.below().typeId))) return true; // 脚下的土地没回来，草也不回来
    this.ending?.(dim, at);
    block.setPermutation(BlockPermutation.resolve(back, states));
    return true;
  }
}

const built = new Ledger('resurge:built', LIMITS.placed_max, (dim, at) => {
  const { dig } = kindAt(dim, at);
  if (dig) dim.playSound(`dig.${dig.sound}`, at, { volume: 0.5 });
  motes(dim, center(at, 0.5), TONE.dust, 6, 0.5);
});
const iced = new Ledger('resurge:iced', LIMITS.ice_max);
const dried = new Ledger('resurge:dried', LIMITS.sand_max);
const allow = quota(LIMITS.places_per_second);

// 把水面冻成霜冰，过一阵化回水
export function freezeWater(block, seconds) {
  if (!iced.full(block.dimension, block)) iced.add(block, 'minecraft:frosted_ice', seconds);
}
// 把一格土地变成沙，上面的草也枯掉，过一阵长回来
export function dryLand(block, seconds) {
  if (dried.full(block.dimension, block)) return;
  const plant = block.above();
  if (!plant.isAir) dried.add(plant, 'minecraft:air', seconds);
  dried.add(block, 'minecraft:sand', seconds);
}

// 除了 by 自己，还有谁的身子占着这一格，占着就放不下实心方块
export const blockers = (dim, c, by) => ['mob', 'player'].flatMap((family) => dim.getEntities({ families: [family], location: center(c), maxDistance: 2.2 }))
  .filter(({ id, location: p }) => id !== by?.id && Math.abs(p.x - c.x - 0.5) < 0.79 && Math.abs(p.z - c.z - 0.5) < 0.79 && p.y > c.y - 1.8 && p.y < c.y + 0.95);
export const isClear = (dim, target, by) => !blockers(dim, target, by).length;

// by 是放方块的生物
export function placeBlock(dim, target, type, { seconds = LIMITS.placed_seconds, by } = {}) {
  if (kindAt(dim, target).floor || built.full(dim, target)) return false;
  if ((type !== 'minecraft:web' && !isClear(dim, target, by)) || !allow(dim, target)) return false;
  built.add(dim.getBlock(target), type, seconds);
  const { dig } = kindAt(dim, target);
  if (dig) dim.playSound(`dig.${dig.sound}`, target);
  return true;
}
// 把放下的方块提前收走，换回原来的样子
export const recall = (dim, at) => built.recall(dim, at);
