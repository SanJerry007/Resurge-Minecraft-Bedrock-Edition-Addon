// 提示特效：出手前的光点和声音，让人看得懂接下来会发生什么。
import { MolangVariableMap } from '@minecraft/server';
import { around, shift } from './space.js';

export const COLOR = { ice: [0.6, 0.9, 1], poison: [0.35, 0.75, 0.2], dust: [0.85, 0.7, 0.4], blood: [0.85, 0.1, 0.1], moon: [0.75, 0.7, 1], heal: [1, 0.4, 0.7], void: [0.6, 0.2, 0.9], gold: [1, 0.8, 0.2], soul: [0.25, 0.85, 0.9], resin: [1, 0.45, 0.1], wind: [0.8, 0.9, 1] };

function light(dim, [red, green, blue], points) {
  const map = new MolangVariableMap();
  map.setColorRGB('variable.color', { red, green, blue });
  for (const p of points) if (dim.isChunkLoaded(p)) dim.spawnParticle('minecraft:colored_flame_particle', p, map);
}

// 在 at 周围 spread 格内撒 count 个光点
export function sparkle(dim, at, color, count = 6, spread = 0.6) {
  const r = () => (Math.random() - 0.5) * 2 * spread;
  light(dim, color, Array.from({ length: count }, () => shift(at, r(), r() * 0.6, r())));
}

// 地上一圈光点，标出范围
export function ring(dim, at, color, radius) {
  const n = Math.ceil(radius * 6);
  light(dim, color, Array.from({ length: n }, (_, i) => around(at, i / n * Math.PI * 2, radius, 0.2)));
}
