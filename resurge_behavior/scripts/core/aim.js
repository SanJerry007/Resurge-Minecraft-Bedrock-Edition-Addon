// 瞄准：按目标现在的速度预判落点，再算出发射速度（格/刻）。
import { system, world } from '@minecraft/server';
import { lying, memoryOf } from './mind.js';
import { moonLevel } from './moon.js';
import { WAVE, playersIn, speedOf } from './senses.js';
import { direction, flat } from './space.js';

// 从 from 抛出去，正好落在 at
export function lob(from, at, { speed, gravity }) {
  const t = Math.max(1, flat(from, at) / speed);
  return { x: (at.x - from.x) / t, y: (at.y - from.y) / t + gravity * t / 2, z: (at.z - from.z) / t };
}

// lead 从 0（瞄你现在的位置）到 1（瞄你将要到的位置）。aside 是往旁边偏的格数，用来封走位。low 是至少瞄到离脚多高，不然射很矮的生物会射到它跟前的地上
export function aim(from, target, { speed, gravity, lead = 1, aside = 0, low = -1 }) {
  const head = target.getHeadLocation(), v = speedOf(target), t = flat(from, head) / speed;
  const at = { x: head.x + v.x * t * lead, y: Math.max(head.y - 0.5, target.location.y + low), z: head.z + v.z * t * lead }, d = flat(from, at) || 1;
  return lob(from, { x: at.x - (at.z - from.z) / d * aside, y: at.y, z: at.z + (at.x - from.x) / d * aside }, { speed, gravity });
}

// 从 mob 的头部射出一枚弹射物
const aimed = new Set(); // 这样射出去的已经瞄好了，不用再改
export function shoot(mob, type, velocity, spawnEvent) {
  const from = mob.getHeadLocation(), n = Math.hypot(velocity.x, velocity.y, velocity.z) || 1;
  const shot = mob.dimension.spawnEntity(type, { x: from.x + velocity.x / n, y: from.y, z: from.z + velocity.z / n }, { spawnEvent });
  const projectile = shot.getComponent('minecraft:projectile');
  aimed.add(shot.id);
  projectile.owner = mob;
  projectile.shoot(velocity);
  befriend(shot, mob);
  return shot;
}

// 一起来袭的不会误伤自己人：箭快碰到同伴时就没了。不然挨了箭的会扑回去，半路上就自己打起来
const allied = new Map(); // 箭 id -> { shot, mob }
// 从 at 出发，每刻走 v，接下来 ticks 刻内会不会碰到这个生物。箭有粗细，盒子要放大一圈
function meets(at, v, { center, extent }, ticks = 1.5) {
  let from = 0, to = ticks;
  for (const k of ['x', 'y', 'z']) {
    const gap = center[k] - at[k], half = extent[k] + 0.4, a = (gap - half) / (v[k] || 1e-9), b = (gap + half) / (v[k] || 1e-9);
    from = Math.max(from, Math.min(a, b));
    to = Math.min(to, Math.max(a, b));
  }
  return from <= to;
}
function spare(shot, mob) {
  const v = shot.isValid && shot.getVelocity(), speed = v && Math.hypot(v.x, v.y, v.z);
  if (!speed || speed < 0.3 || !mob.isValid) return void allied.delete(shot.id);
  const at = shot.location, friends = shot.dimension.getEntities({ tags: [WAVE], location: at, maxDistance: speed * 1.5 + 2 });
  if (friends.some((e) => e.id !== mob.id && meets(at, v, e.getAABB()))) shot.remove();
}
function befriend(shot, mob) {
  if (!mob.hasTag(WAVE)) return;
  allied.set(shot.id, { shot, mob });
  spare(shot, mob);
}
system.runInterval(() => { for (const { shot, mob } of allied.values()) spare(shot, mob); }, 1);

// 让这些生物射出的箭和三叉戟都会预判：射出的瞬间重新瞄准。lead 和 spread 随月相变化，prey(mob) 给出它在打谁，没有就是玩家
const leaders = new Map(); // 类型 -> { gravity, lead, spread, prey, low }
export const leadShots = (types, spec) => types.forEach((type) => leaders.set(type, spec));

world.afterEvents.entitySpawn.subscribe(({ entity: shot }) => {
  if (aimed.delete(shot.id) || !shot.isValid || !/arrow|trident/.test(shot.typeId)) return;
  const projectile = shot.getComponent('minecraft:projectile'), mob = projectile?.owner, spec = mob?.isValid && leaders.get(mob.typeId);
  if (!spec) return;
  if (lying.has(mob.id)) return void shot.remove(); // 躺在地上的不算数
  memoryOf(mob).shot = system.currentTick;
  befriend(shot, mob);
  if (!shot.isValid) return;
  const v = shot.getVelocity(), speed = Math.hypot(v.x, v.y, v.z);
  if (speed < 0.5) return;
  const target = (spec.prey?.(mob) ?? playersIn(shot.dimension, { location: shot.location, maxDistance: 40 })).find((p) => {
    const d = direction(shot.location, p.getHeadLocation());
    return (v.x * d.x + v.y * d.y + v.z * d.z) / speed > 0.9;
  });
  if (!target) return;
  const level = moonLevel(), off = () => (Math.random() - 0.5) * spec.spread[level];
  const w = aim(shot.location, target, { speed, gravity: spec.gravity, lead: spec.lead[level], low: spec.low });
  projectile.shoot({ x: w.x + off(), y: w.y + off() * 0.5, z: w.z + off() });
});
