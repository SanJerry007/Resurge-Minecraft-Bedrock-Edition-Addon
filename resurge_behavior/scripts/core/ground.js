// 找地面：给来袭的怪物挑出生点。
import { kindAt, shift } from './blocks.js';

const TREE = /leaves|_log$|_wood$|mushroom_block/;

// (x, z) 这一列里最高的、不在树上的落脚点。没有返回 undefined
export function groundAt(dim, x, z) {
  let top;
  try { top = dim.getTopmostBlock({ x, z }); } catch { /* 未加载 */ }
  if (!top) return undefined;
  for (let y = top.y, low = top.y - 24; y > low; y--) {
    const c = { x, y, z }, kind = kindAt(dim, c);
    if (kind.liquid) return undefined;
    if (!kind.floor || TREE.test(dim.getBlock(c).typeId)) continue;
    const feet = shift(c, 0, 1, 0);
    return kindAt(dim, feet).open && kindAt(dim, shift(feet, 0, 1, 0)).open ? feet : undefined;
  }
  return undefined;
}

// 以 around 为中心、朝 angle 方向 distance 格处，挑 count 个互相靠近的暗处
export function darkSpots(dim, around, angle, distance, count) {
  const cx = around.x + Math.cos(angle) * distance, cz = around.z + Math.sin(angle) * distance, spots = [];
  for (let i = 0; i < count * 6 && spots.length < count; i++) {
    const feet = groundAt(dim, Math.floor(cx + (Math.random() - 0.5) * 10), Math.floor(cz + (Math.random() - 0.5) * 10));
    if (feet && Math.abs(feet.y - around.y) < 24 && dim.getLightLevel(feet) <= 7) spots.push(feet);
  }
  return spots;
}
