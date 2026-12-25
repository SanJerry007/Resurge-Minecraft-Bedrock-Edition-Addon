// 第二条命：受到致命一击时，按月相决定是死去，还是以另一种方式继续。
//   secondLife('minecraft:zombie', { chance: [0, ...], begin(mob, killer) {} })
// 每只生物只掷一次骰。begin 在下一刻执行，那时生物还活着，血量停在被打之前。
import { system, world } from '@minecraft/server';
import { moonLevel } from './moon.js';

const FINAL = ['void', 'selfDestruct', 'suicide', 'override']; // 掉进虚空、被指令杀死，不给第二条命
const lives = new Map(); // 类型 -> { chance, begin, allow }
const spent = new Set(); // 掷过骰的生物 id

export const secondLife = (typeId, spec) => lives.set(typeId, spec);
// 已经处在第二条命里的生物，不再复生
export const spend = (mob) => spent.add(mob.id);

world.beforeEvents.entityHurt.subscribe((event) => {
  const { hurtEntity: mob, damageSource } = event, spec = lives.get(mob.typeId);
  if (event.cancel || !spec || spent.has(mob.id)) return;
  // 事件触发时，血量已经是扣除之后的数
  if (mob.getComponent('minecraft:health').currentValue > 0 || FINAL.includes(damageSource.cause)) return;
  if (spec.allow && !spec.allow(mob, damageSource)) return;
  spent.add(mob.id);
  if (Math.random() >= spec.chance[moonLevel()]) return;
  event.cancel = true;
  const killer = damageSource.damagingEntity;
  system.run(() => { if (mob.isValid) spec.begin(mob, killer?.isValid ? killer : undefined); });
});
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => spent.delete(removedEntityId));
