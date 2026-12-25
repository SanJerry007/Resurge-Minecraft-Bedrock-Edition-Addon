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

// 在 around 周围 radius 格处找一个能站的地方，先试 angle 方向
export function spotAround(dim, around, radius, { angle = Math.random() * Math.PI * 2, height = 2 } = {}) {
  for (let i = 0; i < 8; i++) {
    const a = angle + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.7;
    const feet = footing(dim, Math.floor(around.x + Math.cos(a) * radius), Math.floor(around.y), Math.floor(around.z + Math.sin(a) * radius), { reach: 5, height });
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

// 以 around 为中心、朝 angle 方向 distance 格处，挑 count 个互相靠近的暗处。sea 为真时水里也算
export function darkSpots(dim, around, angle, distance, count, sea = false) {
  const cx = around.x + Math.cos(angle) * distance, cz = around.z + Math.sin(angle) * distance, spots = [];
  for (let i = 0; i < count * 6 && spots.length < count; i++) {
    const x = Math.floor(cx + (Math.random() - 0.5) * 10), z = Math.floor(cz + (Math.random() - 0.5) * 10);
    const feet = groundAt(dim, x, z) ?? (sea ? seaAt(dim, x, z) : undefined);
    if (feet && Math.abs(feet.y - around.y) < 24 && dim.getLightLevel(feet) <= 7) spots.push(feet);
  }
  return spots;
}
