// 幻翼：从头顶投下小僵尸，把站在高处的人撞下去，临死前俯冲同归于尽。
import { world } from '@minecraft/server';
import CONFIG from '../config.js';
import { cell, distance, kindAt, shift } from '../core/blocks.js';
import { COLOR, ring, sparkle } from '../core/fx.js';
import { during, mind } from '../core/mind.js';
import { isNight, moonLevel } from '../core/moon.js';
import { secondLife } from '../core/second_life.js';
import { flat, nearestPlayer } from '../core/senses.js';

const P = CONFIG.phantom;
const TYPE = 'minecraft:phantom';

mind([TYPE], (mob, { target, own }) => {
  own.cargo ??= Math.random() < P.cargo_chance[moonLevel()];
  const p = mob.location, t = target.location;
  if (!own.cargo || !isNight() || flat(p, t) > P.drop_range || p.y - t.y < 8) return;
  own.cargo = false;
  const dim = mob.dimension;
  dim.playSound('mob.phantom.swoop', p, { pitch: 0.6, volume: 4 });
  const baby = dim.spawnEntity('minecraft:zombie', { x: p.x, y: p.y - 1, z: p.z }, { spawnEvent: 'minecraft:as_baby' });
  baby.addEffect('slow_falling', 400, { showParticles: false });
  baby.addEffect('fire_resistance', 100, { showParticles: false });
  sparkle(dim, p, COLOR.void, 10, 0.8);
});

// 脚下四周都是空的，算站在柱子或悬崖边
const perched = (p) => {
  const c = cell(p.location);
  let drops = 0;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if ([1, 2, 3].every((d) => kindAt(p.dimension, shift(c, dx, -d, dz)).open)) drops++;
  return drops >= 2;
};
world.afterEvents.entityHurt.subscribe(({ hurtEntity: p, damageSource }) => {
  const by = damageSource.damagingEntity;
  if (p.typeId !== 'minecraft:player' || by?.typeId !== TYPE || !by.isValid || !perched(p)) return;
  const v = by.getVelocity(), d = Math.hypot(v.x, v.z) || 1;
  p.applyKnockback({ x: v.x / d * P.knock, z: v.z / d * P.knock }, 0.35);
});

// ---- 殉爆：拖着黑烟扎向你，别站在原地 ----
secondLife(TYPE, {
  chance: P.dive_chance,
  begin(mob) {
    const dim = mob.dimension, target = nearestPlayer(mob, 48);
    if (!target) return void mob.kill();
    const aim = target.location;
    dim.playSound('mob.phantom.death', aim, { pitch: 0.5, volume: 3 });
    during(mob, P.dive_ticks, (n) => {
      if (n % 6 === 1) ring(dim, aim, COLOR.blood, P.blast);
      dim.spawnParticle('minecraft:basic_smoke_particle', mob.location);
      const p = mob.location, left = Math.max(1, P.dive_ticks - n), v = mob.getVelocity();
      mob.applyImpulse({ x: (aim.x - p.x) / left - v.x, y: (aim.y + 0.5 - p.y) / left - v.y, z: (aim.z - p.z) / left - v.z });
      return distance(p, aim) > 1.2;
    }, () => {
      dim.createExplosion(distance(mob.location, aim) < 4 ? aim : mob.location, P.blast / 2, { breaksBlocks: false, source: mob });
      if (mob.isValid) mob.kill();
    });
  },
});
