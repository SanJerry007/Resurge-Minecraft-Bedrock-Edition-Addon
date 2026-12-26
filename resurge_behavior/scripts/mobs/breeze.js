// 旋风人：原版的打法一点没变。倒下时可能化成一阵旋风，把旁边的都吸过去卷到半空，转几秒就散。
// 吸得比走路慢，走得开；往里再打中一下，它当场就散。
import { world } from '@minecraft/server';
import CONFIG from '../config.js';
import { TONE, motes } from '../core/fx.js';
import { healthOf } from '../core/health.js';
import { during } from '../core/mind.js';
import { secondLife } from '../core/second_life.js';
import { canSee, playersIn } from '../core/senses.js';
import { above, around, direction, flat } from '../core/space.js';
import { hold } from '../core/walker.js';

const { storm: STORM, storm_chance: CHANCE } = CONFIG.breeze;
const storms = new Set(); // 已经化成旋风的生物 id

// 卷起来的灰：越往上圈越大
function whirl(dim, at, n, size) {
  for (let arm = 0; arm < 3; arm++) {
    const up = (n * 0.05 + arm / 3) % 1;
    motes(dim, around(at, n * 0.45 + arm * 2.1, (0.6 + up * 1.6) * size, up * STORM.height * size), TONE.ash, 1, 0.1);
  }
}
function suck(mob, at) {
  const dim = mob.dimension, near = { location: at, maxDistance: STORM.range };
  for (const one of [...playersIn(dim, near), ...dim.getEntities({ ...near, families: ['mob'] })]) {
    if (one.id === mob.id || !canSee(mob, one)) continue;
    const d = direction(one.location, at), k = STORM.pull * (one.isOnGround ? 1 : 0.2); // 在空中没有地面拉着，力气要小
    one.applyImpulse({ x: (d.x - d.z * 0.5) * k, y: 0, z: (d.z + d.x * 0.5) * k });
    if (flat(one.location, at) < STORM.radius && one.location.y < at.y + STORM.height) one.addEffect('levitation', 6, { amplifier: STORM.lift, showParticles: false });
  }
}

function burst(mob) {
  mob.dimension.playSound('wind_charge.burst', mob.location, { pitch: 0.6, volume: 2 });
  motes(mob.dimension, above(mob.location, 1), TONE.ash, 24, 1.2);
}

secondLife('minecraft:breeze', {
  chance: CHANCE,
  begin(mob) {
    const dim = mob.dimension;
    let at; // 落地以后钉在离地一点点的地方，踩着地它会跳走
    storms.add(mob.id);
    healthOf(mob).setCurrentValue(1);
    mob.playAnimation('animation.resurge.whirlwind');
    dim.playSound('mob.breeze.inhale', mob.location, { pitch: 0.5, volume: 3 });
    during(mob, STORM.warn_ticks + STORM.ticks, (n) => {
      hold(mob, 4);
      if (at) mob.teleport(at); else if (mob.isOnGround) at = above(mob.location, 0.1);
      if (n % 16 === 1) dim.playSound('mob.breeze.whirl', mob.location, { pitch: 0.6, volume: 3 });
      whirl(dim, mob.location, n, Math.min(1, n / STORM.warn_ticks));
      if (n > STORM.warn_ticks) suck(mob, mob.location);
    }, () => {
      storms.delete(mob.id);
      burst(mob);
      mob.kill();
    });
  },
});
// 化成旋风以后不再吐风弹
world.afterEvents.entitySpawn.subscribe(({ entity }) => {
  if (entity.isValid && entity.typeId === 'minecraft:breeze_wind_charge_projectile' && storms.has(entity.getComponent('minecraft:projectile').owner?.id)) entity.remove();
});
// 还转着就被打中，当场散掉
world.afterEvents.entityDie.subscribe(({ deadEntity: mob }) => {
  if (!storms.has(mob.id)) return;
  mob.playAnimation('animation.resurge.whirl_out');
  burst(mob);
}, { entityTypes: ['minecraft:breeze'] });
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => storms.delete(removedEntityId));
