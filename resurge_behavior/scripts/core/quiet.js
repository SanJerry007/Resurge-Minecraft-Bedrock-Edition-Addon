// 安静：有些时候、有些地方，怪物不会自己冒出来。脚本派来的带着 WAVE 标签，不受影响。
import { world } from '@minecraft/server';
import { WAVE } from './senses.js';

const rules = [];
export const keepOut = (rule) => rules.push(rule); // rule(mob) 说是，刚冒出来的这一只就当场拿掉
world.afterEvents.entitySpawn.subscribe(({ entity: mob, cause }) => {
  if (rules.length && cause === 'Spawned' && mob.isValid && mob.matches({ families: ['monster'] }) && !mob.hasTag(WAVE) && rules.some((rule) => rule(mob))) mob.remove();
});
