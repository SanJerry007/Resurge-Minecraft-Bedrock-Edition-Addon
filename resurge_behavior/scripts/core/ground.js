// 找地面：给来袭的怪物挑出生点。
import { world } from '@minecraft/server';
import { kindAt } from './blocks.js';
import { around, cell, shift } from './space.js';

const TREE = /leaves|_log$|_wood$|mushroom_block/;
const EVENING = 12000; // 从这一刻起，只有天光照着的地方也算暗，不用等天黑透

// (x, z) 这一列里最高的、不在树上的落脚点。没有返回 undefined
export function groundAt(dim, x, z) {
  let top;
  try { top = dim.getTopmostBlock({ x, z }); } catch { /* 未加载 */ }
  if (!top) return undefined;
  for (let y = top.y, low = top.y - 24; y > low; y--) {
    const c = { x, y, z }, kind = kindAt(dim, c);
    if (kind.liquid) return undefined;
    if (!kind.floor || TREE.test(dim.getBlock(c)?.typeId)) continue;
    const feet = shift(c, 0, 1, 0);
    return kindAt(dim, feet).open && kindAt(dim, shift(feet, 0, 1, 0)).open ? feet : undefined;
  }
  return undefined;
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

// 离 middle 有 radius 格远的一处能站的地方，先试 angle 方向
export function spotAround(dim, middle, radius, { angle = Math.random() * Math.PI * 2, height = 2 } = {}) {
  for (let i = 0; i < 8; i++) {
    const c = cell(around(middle, angle + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.7, radius)), feet = footing(dim, c.x, c.y, c.z, { reach: 5, height });
    if (feet) return feet;
  }
  return undefined;
}

// (x, z) 这一列是两格以上深的水时，返回水面下一格
function seaAt(dim, x, z) {
  let top;
  try { top = dim.getTopmostBlock({ x, z }); } catch { /* 未加载 */ }
  if (!top) return undefined;
  let y = top.y, depth = 0; // getTopmostBlock 不算水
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
