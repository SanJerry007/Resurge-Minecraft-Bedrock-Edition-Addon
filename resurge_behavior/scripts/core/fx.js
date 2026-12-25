// 提示特效：出手前的光点和声音，让人看得懂接下来会发生什么。
import { MolangVariableMap } from '@minecraft/server';

export const COLOR = { ice: [0.6, 0.9, 1], poison: [0.35, 0.75, 0.2], dust: [0.85, 0.7, 0.4], blood: [0.85, 0.1, 0.1], moon: [0.75, 0.7, 1], heal: [1, 0.4, 0.7], void: [0.6, 0.2, 0.9], gold: [1, 0.8, 0.2], resin: [1, 0.45, 0.1], wind: [0.8, 0.9, 1] };

// 在 at 周围 spread 格内撒 count 个光点
export function sparkle(dim, at, [red, green, blue], count = 6, spread = 0.6) {
  const map = new MolangVariableMap(), r = () => (Math.random() - 0.5) * 2 * spread;
  map.setColorRGB('variable.color', { red, green, blue });
  for (let i = 0; i < count; i++) {
    const p = { x: at.x + r(), y: at.y + r() * 0.6, z: at.z + r() };
    if (dim.isChunkLoaded(p)) dim.spawnParticle('minecraft:colored_flame_particle', p, map);
  }
}

// 地上一圈光点，标出范围
export function ring(dim, at, color, radius) {
  const map = new MolangVariableMap(), n = Math.ceil(radius * 6);
  map.setColorRGB('variable.color', { red: color[0], green: color[1], blue: color[2] });
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, p = { x: at.x + Math.cos(a) * radius, y: at.y + 0.2, z: at.z + Math.sin(a) * radius };
    if (dim.isChunkLoaded(p)) dim.spawnParticle('minecraft:colored_flame_particle', p, map);
  }
}
