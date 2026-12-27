// 找地面：给来袭的怪物挑出生点。
import { world } from '@minecraft/server';
import { kindAt } from './blocks.js';
import { around, cell, shift } from './space.js';

const TREE = /leaves|_log$|_wood$|mushroom_block/;
const EVENING = 12000; // 从这一刻起，只有天光照着的地方也算暗，不用等天黑透

// (x, z) 这一列里最高的方块，不算水。没有或者未加载，返回 undefined
export function topAt(dim, x, z) {
  try { return dim.getTopmostBlock({ x, z }); } catch { return undefined; }
}

// (x, z) 这一列里最高的实心方块，树和水都不算
export function bedAt(dim, x, z) {
  const top = topAt(dim, x, z)?.y ?? -Infinity;
  for (let y = top; y > top - 24; y--) if (kindAt(dim, { x, y, z }).floor && !TREE.test(dim.getBlock({ x, y, z })?.typeId)) return { x, y, z };
  return undefined;
}

// (x, z) 这一列里最高的、不在树上也不在水里的落脚点。没有返回 undefined
export function groundAt(dim, x, z) {
  const bed = bedAt(dim, x, z), feet = bed && shift(bed, 0, 1, 0);
  return feet && kindAt(dim, feet).open && !dim.getBlock(feet).isWaterlogged && kindAt(dim, shift(feet, 0, 1, 0)).open ? feet : undefined; // 高海草里看着是空的，其实在水底
}

// (x, z) 这一列里离高度 y 最近的落脚点，头顶要有 height 格空位
export function footing(dim, x, y, z, { reach = 4, height = 2 } = {}) {
  for (let i = 0; i <= reach * 2; i++) {
    const feet = { x, y: y + (i % 2 ? -1 : 1) * Math.ceil(i / 2), z };
    if (!kindAt(dim, shift(feet, 0, -1, 0)).floor) continue;
    let free = true;
    for (let h = 0; h < height; h++) free &&= kindAt(dim, shift(feet, 0, h, 0)).open;
    if (free) return feet;
  }
  return undefined;
}

// (x, z) 这一列是两格以上深的水时，返回水面下一格
function seaAt(dim, x, z) {
  const top = topAt(dim, x, z);
  if (!top) return undefined;
  let y = top.y, depth = 0;
  while (depth < 64 && kindAt(dim, { x, y: y + 1, z }).liquid) { y++; depth++; }
  return depth >= 2 ? { x, y: y - 1, z, sea: true } : undefined;
}

// 从 from 朝 angle 方向走 away 格，在那里挑 count 个互相靠近、各不相同、亮度不超过 light 的地方。sea 为真时水里也算
export function darkSpots(dim, from, angle, away, count, { sea = false, light = 7 } = {}) {
  const middle = around(from, angle, away), spots = [];
  const most = Math.max(light, world.getTimeOfDay() < EVENING ? 0 : dim.getSkyLightLevel({ ...from, y: dim.heightRange.max - 1 }));
  for (let i = 0; i < count * 6 && spots.length < count; i++) {
    const { x, z } = cell(shift(middle, (Math.random() - 0.5) * 10, 0, (Math.random() - 0.5) * 10));
    const feet = groundAt(dim, x, z) ?? (sea ? seaAt(dim, x, z) : undefined);
    if (feet && Math.abs(feet.y - from.y) < 24 && dim.getLightLevel(feet) <= most && !spots.some((spot) => spot.x === x && spot.z === z)) spots.push(feet);
  }
  return spots;
}
