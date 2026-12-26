// 方位与距离。坐标都写成 { x, y, z }：整数的是格子，带小数的是位置。
export const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]]; // 水平四个方向 [x, z]

export const cell = ({ x, y, z }) => ({ x: Math.floor(x), y: Math.floor(y + 0.01), z: Math.floor(z) }); // 位置所在的格子
export const center = (c, height = 0) => ({ x: c.x + 0.5, y: c.y + height, z: c.z + 0.5 }); // 格子正中，离底面 height 高
export const shift = (p, x, y, z) => ({ x: p.x + x, y: p.y + y, z: p.z + z });
export const above = (p, height) => shift(p, 0, height, 0);
export const around = (p, angle, radius, height = 0) => shift(p, Math.cos(angle) * radius, height, Math.sin(angle) * radius);
export const between = (a, b, t) => shift(a, (b.x - a.x) * t, (b.y - a.y) * t, (b.z - a.z) * t); // t 从 0 到 1，从 a 走到 b

export const same = (a, b) => a.x === b.x && a.y === b.y && a.z === b.z;
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
export const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z); // 只算水平距离
export function direction(from, to) {
  const d = distance(from, to) || 1;
  return { x: (to.x - from.x) / d, y: (to.y - from.y) / d, z: (to.z - from.z) / d };
}
