// 僵尸村民：赌徒。下一击有多重是提前掷好的，头顶的光越多越亮，这一下越重；打中别人或者挨了打，就重新掷。
import { MolangVariableMap, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { memoryOf, mind } from '../core/mind.js';
import { speedOf } from '../core/senses.js';
import { above } from '../core/space.js';

const { range: RANGE, faces: FACES } = CONFIG.dice;
const TYPE = 'minecraft:zombie_villager_v2';

// 光只亮半秒，跟着它走的方向飘，看起来一直在头顶
function shine(mob, { lights, glow }) {
  const map = new MolangVariableMap(), { x, z } = speedOf(mob);
  Object.entries({ lights, glow, x, z, speed: Math.hypot(x, z) * 20 }).forEach(([name, value]) => map.setFloat(`variable.${name}`, value));
  mob.dimension.spawnParticle('resurge:dice', above(mob.getHeadLocation(), 0.7), map);
}

function roll(mob) {
  let r = Math.random();
  const face = FACES.findIndex((f) => (r -= f.share) < 0);
  mob.triggerEvent(FACES[face].event);
  shine(mob, FACES[face]);
  return (memoryOf(mob).dice = face);
}

mind([TYPE], (mob, { gap, own }) => {
  const face = own.dice ?? roll(mob);
  if (gap < RANGE) shine(mob, FACES[face]);
});

world.afterEvents.entityHurt.subscribe(({ hurtEntity, damageSource: { cause, damagingEntity: foe } }) => {
  if (cause === 'entityAttack' && foe?.isValid && foe.typeId === TYPE) roll(foe);
  if (hurtEntity.typeId !== TYPE || !hurtEntity.isValid) return;
  hurtEntity.dimension.playSound('note.pling', hurtEntity.location, { pitch: 0.5 + roll(hurtEntity) * 0.2, volume: 0.6 }); // 光越亮，音越高
});
