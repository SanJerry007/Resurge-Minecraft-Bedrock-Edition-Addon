// 思考循环：每半秒找出玩家附近的怪物，按类型交给各自的脚本。
//   mind(['minecraft:creeper'], (mob, { target, gap, own, now }) => {})
//   target 最近的玩家，gap 与它的距离，own 这只怪物自己的记忆（死后自动清掉），own.hurt 是最近一次受伤的时间
import { system, world } from '@minecraft/server';
import { alive } from './health.js';
import { fooled } from './senses.js';
import { distance } from './space.js';

const EVERY = 10, RANGE = 48;
const minds = new Map(); // 类型 -> 函数
const memories = new Map(); // 生物 id -> 记忆
export const marching = new Set(); // 正在行军的生物 id，到地方之前不思考
export const lying = new Set(); // 倒在地上、还会起来的生物 id，不思考也不走路
const DOWN = 'resurge:lying'; // 实体文件看不到上面这本名单，看的是这个标签：逝者不休的喊声叫不动躺着的
export function layDown(mob) {
  lying.add(mob.id);
  mob.addTag(DOWN);
}
export function getUp(mob) {
  lying.delete(mob.id);
  if (mob.isValid) mob.removeTag(DOWN);
}
world.afterEvents.entityLoad.subscribe(({ entity }) => { if (entity.isValid) entity.removeTag(DOWN); }); // 躺着的时候退出了世界。别的规则可能刚把它收走

export const mind = (types, think) => types.forEach((type) => minds.set(type, think));
export function memoryOf(mob) {
  let own = memories.get(mob.id);
  if (!own) memories.set(mob.id, own = {});
  return own;
}

// 接下来 ticks 刻内每刻执行一次 step，step 返回 false 就提前结束，结束时执行 end。生物死了就作罢
export function during(mob, ticks, step, end) {
  let n = 0;
  const run = system.runInterval(() => {
    const going = alive(mob);
    if (going && n++ < ticks && step?.(n) !== false) return;
    system.clearRun(run);
    if (going) end?.();
  });
}

system.runInterval(() => {
  const now = system.currentTick, near = new Map(); // 生物 id -> { mob, target, gap }
  for (const target of world.getAllPlayers()) {
    if (!alive(target) || ['Creative', 'Spectator'].includes(target.getGameMode())) continue;
    for (const mob of target.dimension.getEntities({ families: ['monster'], location: target.location, maxDistance: RANGE })) {
      if (!minds.has(mob.typeId) || marching.has(mob.id) || lying.has(mob.id) || fooled(mob, target)) continue;
      const gap = distance(mob.location, target.location), old = near.get(mob.id);
      if (!old || gap < old.gap) near.set(mob.id, { mob, target, gap });
    }
  }
  for (const { mob, target, gap } of near.values()) if (alive(mob)) minds.get(mob.typeId)(mob, { target, gap, own: memoryOf(mob), now });
}, EVERY);

world.afterEvents.entityHurt.subscribe(({ hurtEntity: mob }) => {
  if (minds.has(mob.typeId)) memoryOf(mob).hurt = system.currentTick;
});
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => {
  memories.delete(removedEntityId);
  marching.delete(removedEntityId);
  lying.delete(removedEntityId);
});
