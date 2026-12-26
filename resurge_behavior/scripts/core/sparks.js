// 气泡和电火花。气泡出了水就没了；电火花只有真的会电人的东西身上才有，别的地方不用。
import { MolangVariableMap } from '@minecraft/server';
import { between, distance, shift } from './space.js';

const spray = (id) => (dim, at, count = 1, spread = 0.2) => {
  const map = new MolangVariableMap(), r = () => (Math.random() * 2 - 1) * spread;
  map.setVector3('variable.direction', { x: 3, y: 3, z: 3 });
  for (let i = 0; i < count; i++) {
    const p = shift(at, r(), r(), r());
    if (dim.isChunkLoaded(p)) dim.spawnParticle(id, p, map);
  }
};
// 在 at 周围 spread 格内撒 count 粒
export const bubbles = spray('minecraft:basic_bubble_particle');
export const sparks = spray('minecraft:electric_spark_particle');
// 从 from 到 to 的一道电，每格 thick 粒，歪歪扭扭
export function arc(dim, from, to, thick) {
  const n = Math.ceil(distance(from, to) * thick);
  for (let i = 0; i <= n; i++) sparks(dim, between(from, to, i / n));
}
