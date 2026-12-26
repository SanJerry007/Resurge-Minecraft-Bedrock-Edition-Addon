// 僵尸村民：赌徒。下一击有多重是提前掷好的，头顶的光亮出点数；打中别人或者挨了打，就重新掷。
import { world } from '@minecraft/server';
import CONFIG from '../config.js';
import { COLOR, sparkle } from '../core/fx.js';
import { memoryOf, mind } from '../core/mind.js';
import { above } from '../core/space.js';

const { range: RANGE, faces: FACES } = CONFIG.dice;
const TYPE = 'minecraft:zombie_villager_v2';

function roll(mob) {
  let r = Math.random();
  const face = FACES.findIndex((f) => (r -= f.share) < 0);
  mob.triggerEvent(FACES[face].event);
  return (memoryOf(mob).dice = face);
}

mind([TYPE], (mob, { gap, own }) => {
  const face = own.dice ?? roll(mob);
  if (gap < RANGE) sparkle(mob.dimension, above(mob.getHeadLocation(), 0.8), COLOR[FACES[face].color], 3, 0.15);
});

world.afterEvents.entityHurt.subscribe(({ hurtEntity, damageSource: { cause, damagingEntity: foe } }) => {
  if (cause === 'entityAttack' && foe?.isValid && foe.typeId === TYPE) roll(foe);
  if (hurtEntity.typeId !== TYPE || !hurtEntity.isValid) return;
  hurtEntity.dimension.playSound('note.pling', hurtEntity.location, { pitch: 0.6 + roll(hurtEntity) * 0.5 }); // 点数越大，音越高
});
