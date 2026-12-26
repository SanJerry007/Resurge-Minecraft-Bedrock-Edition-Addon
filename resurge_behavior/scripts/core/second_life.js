// 第二条命：受到致命一击时，按月相决定是死去，还是以另一种方式继续。魂月里必定继续。
//   secondLife('minecraft:zombie', { chance: [0, ...], begin(mob, killer) {} })
// 每只生物只掷一次骰。begin 在下一刻执行，那时生物还活着，血量停在被打之前。
// 撑过第二条命的玩家可能得到一缕残魂；死在断生之刃下的生物没有第二条命。
import { ItemStack, system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { alive, beforeHurt, healthOf } from './health.js';
import { eventNow, moonLevel } from './moon.js';
import { nearestPlayer } from './senses.js';

export const FINAL = ['void', 'selfDestruct', 'suicide', 'override']; // 掉进虚空、被指令杀死，不给第二条命
const lives = new Map(); // 类型 -> { chance, begin, allow }
const spent = new Set(); // 掷过骰的生物 id
const reborn = new Set(); // 进入第二条命的生物 id

export const secondLife = (typeId, spec) => lives.set(typeId, spec);
// 已经处在第二条命里的生物，不再复生
export const spend = (mob) => {
  spent.add(mob.id);
  reborn.add(mob.id);
};

const SOUL = CONFIG.soul;
export function leaveSoul(mob) {
  if ((eventNow() === 'soul' || Math.random() < SOUL.chance) && nearestPlayer(mob, SOUL.range)) mob.dimension.spawnItem(new ItemStack('resurge:soul', 1), mob.location);
}

// 按月相掷一次骰，魂月里必中
export const revives = (chance) => eventNow() === 'soul' || Math.random() < chance[moonLevel()];
export const severed = ({ cause, damagingEntity: by }) => cause === 'entityAttack' && by?.typeId === 'minecraft:player'
  && by.getComponent('minecraft:equippable').getEquipment('Mainhand')?.typeId === 'resurge:severing_blade';

beforeHurt((event) => {
  const { hurtEntity: mob, damageSource } = event, spec = lives.get(mob.typeId);
  if (event.cancel || !spec || spent.has(mob.id)) return;
  if (healthOf(mob).currentValue > 0 || FINAL.includes(damageSource.cause)) return;
  if (spec.allow && !spec.allow(mob, damageSource)) return;
  spent.add(mob.id);
  if (severed(damageSource) || !revives(spec.chance)) return;
  event.cancel = true;
  reborn.add(mob.id);
  const killer = damageSource.damagingEntity;
  system.run(() => { if (alive(mob)) spec.begin(mob, killer?.isValid ? killer : undefined); });
});
world.afterEvents.entityDie.subscribe(({ deadEntity: mob }) => { if (mob.isValid && reborn.has(mob.id)) leaveSoul(mob); }); // 自爆的苦力怕当场消失，什么都不留下
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => {
  spent.delete(removedEntityId);
  reborn.delete(removedEntityId);
});
