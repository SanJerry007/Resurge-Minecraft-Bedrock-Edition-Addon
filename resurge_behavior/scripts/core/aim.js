// 瞄准：按目标现在的速度预判落点，再算出发射速度（格/刻）。
import { flat, speedOf } from './senses.js';

// lead 从 0（瞄你现在的位置）到 1（瞄你将要到的位置）。aside 是往旁边偏的格数，用来封走位
export function aim(from, target, { speed, gravity, lead = 1, aside = 0 }) {
  const head = target.getHeadLocation(), v = speedOf(target), t0 = flat(from, head) / speed;
  const at = { x: head.x + v.x * t0 * lead, y: head.y - 0.5, z: head.z + v.z * t0 * lead };
  const d = flat(from, at) || 1;
  at.x += -(at.z - from.z) / d * aside;
  at.z += (at.x - from.x) / d * aside;
  const t = Math.max(1, flat(from, at) / speed);
  return { x: (at.x - from.x) / t, y: (at.y - from.y) / t + gravity * t / 2, z: (at.z - from.z) / t };
}

// 从 mob 的头部射出一枚弹射物
export function shoot(mob, type, velocity, spawnEvent) {
  const from = mob.getHeadLocation(), n = Math.hypot(velocity.x, velocity.y, velocity.z) || 1;
  const shot = mob.dimension.spawnEntity(type, { x: from.x + velocity.x / n, y: from.y, z: from.z + velocity.z / n }, { spawnEvent });
  const projectile = shot.getComponent('minecraft:projectile');
  projectile.owner = mob;
  projectile.shoot(velocity);
  return shot;
}
