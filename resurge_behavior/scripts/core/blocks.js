// 方块的性质：能不能穿过、能不能站、要挖多久、能不能当建材。
import CONFIG from '../config.js';
import { HARDNESS, MATERIALS } from './hardness.js';

export const hardnessOf = new Map(Object.entries(HARDNESS).flatMap(([h, names]) => names.split(' ').map((n) => [`minecraft:${n}`, Number(h)])));
const materials = new Set(MATERIALS.split(' ').map((n) => `minecraft:${n}`));
const TURNS_INTO = {
  'minecraft:stone': 'minecraft:cobblestone',
  'minecraft:deepslate': 'minecraft:cobbled_deepslate',
  'minecraft:grass_block': 'minecraft:dirt',
  'minecraft:mycelium': 'minecraft:dirt',
  'minecraft:podzol': 'minecraft:dirt',
};
const WALL = { open: false, floor: true, liquid: false, water: false, dig: undefined };
const kinds = new Map();

// 挖掘只看硬度。硬度为负（不可破坏）、表里没有的方块和容器挖不动。
function digInfo(block) {
  const hardness = hardnessOf.get(block.typeId) ?? -1;
  if (hardness < 0 || block.getComponent('inventory')) return undefined;
  const tags = block.getTags(), tool = (t) => tags.includes(`minecraft:is_${t}_item_destructible`);
  return {
    hardness,
    seconds: Math.max(CONFIG.dig.min_seconds, hardness * CONFIG.dig.seconds_per_hardness),
    sound: tool('axe') ? 'wood' : tool('pickaxe') ? 'stone' : tool('shovel') ? 'gravel' : 'cloth',
  };
}

// open 能穿过，floor 能站，liquid 是水或岩浆，water 是水。未加载或超出高度的位置当作挖不动的墙
export function kindAt(dim, pos) {
  let block;
  try { block = dim.getBlock(pos); } catch { /* 超出世界高度 */ }
  if (!block) return WALL;
  let kind = kinds.get(block.typeId);
  if (!kind) {
    const liquid = block.isLiquid, open = !liquid && (block.isAir || !block.isLiquidBlocking('Water'));
    kind = { open, liquid, water: liquid && block.typeId.endsWith('water'), floor: !open && !liquid, dig: open || liquid ? undefined : digInfo(block) };
    kinds.set(block.typeId, kind);
  }
  return kind;
}

// 挖下来能装进背包的方块，返回放进背包的类型
export function materialOf(typeId) {
  return materials.has(typeId) ? TURNS_INTO[typeId] ?? typeId : undefined;
}

export const cell = ({ x, y, z }) => ({ x: Math.floor(x), y: Math.floor(y + 0.01), z: Math.floor(z) });
export const shift = (c, x, y, z) => ({ x: c.x + x, y: c.y + y, z: c.z + z });
export const same = (a, b) => a.x === b.x && a.y === b.y && a.z === b.z;
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
export const center = (c) => ({ x: c.x + 0.5, y: c.y, z: c.z + 0.5 });
