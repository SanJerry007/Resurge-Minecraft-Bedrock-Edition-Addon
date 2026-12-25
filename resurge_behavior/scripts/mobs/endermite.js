// 末影螨：珍珠的影子。你扔珍珠逃跑，盯着你的末影螨和末影人会跟到落点；被打死时撕开裂隙，把圈里的人甩出去。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { center, distance } from '../core/blocks.js';
import { COLOR, ring, sparkle } from '../core/fx.js';
import { spotAround } from '../core/ground.js';
import { during, memoryOf } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { secondLife } from '../core/second_life.js';
import { playersIn } from '../core/senses.js';

const M = CONFIG.endermite;
const TYPE = 'minecraft:endermite', PEARL = 'minecraft:ender_pearl';
const chasers = new Map(); // 珍珠 id -> { thrower, mobs }

const appear = (dim, feet, who) => {
  dim.playSound('mob.endermen.portal', center(feet), { pitch: 1.3 });
  return who.isValid && who.teleport(center(feet), { keepVelocity: false });
};

world.afterEvents.entitySpawn.subscribe(({ entity: pearl }) => {
  if (!pearl.isValid || pearl.typeId !== PEARL) return;
  const thrower = pearl.getComponent('minecraft:projectile')?.owner;
  if (thrower?.typeId !== 'minecraft:player') return;
  const near = { location: thrower.location, maxDistance: M.chase_range }, dim = thrower.dimension;
  const angry = dim.getEntities({ type: 'minecraft:enderman', ...near }).filter((e) => memoryOf(e).angry);
  chasers.set(pearl.id, { thrower, mobs: [...dim.getEntities({ type: TYPE, ...near }), ...angry] });
});

world.afterEvents.entityRemove.subscribe(({ removedEntityId: id }) => {
  const chase = chasers.get(id);
  if (!chase) return;
  chasers.delete(id);
  // 等珍珠把人送到
  system.runTimeout(() => {
    const { thrower, mobs } = chase;
    if (!thrower.isValid || thrower.getComponent('minecraft:health').currentValue <= 0) return;
    const dim = thrower.dimension, at = thrower.location;
    const spots = mobs.map(() => spotAround(dim, at, 3)).filter(Boolean);
    if (Math.random() < M.spawn_chance[moonLevel()]) {
      const feet = spotAround(dim, at, 3);
      if (feet) system.runTimeout(() => dim.spawnEntity(TYPE, center(feet)), M.warn_ticks);
    }
    if (!spots.length) return;
    dim.playSound('mob.endermen.stare', at, { pitch: 1.4 });
    for (let t = 0; t < M.warn_ticks; t += 4) system.runTimeout(() => { for (const c of spots) sparkle(dim, { x: c.x + 0.5, y: c.y + 0.6, z: c.z + 0.5 }, COLOR.void, 4, 0.5); }, t);
    system.runTimeout(() => spots.forEach((c, i) => appear(dim, c, mobs[i])), M.warn_ticks);
  }, 3);
});

secondLife(TYPE, {
  chance: M.rift_chance,
  begin(mob) {
    const dim = mob.dimension, at = mob.location;
    dim.playSound('portal.trigger', at, { pitch: 1.6, volume: 0.6 });
    during(mob, M.rift_ticks, (n) => {
      if (n % 5 === 0) ring(dim, at, COLOR.void, M.rift_radius);
    }, () => {
      for (const p of playersIn(dim, { location: at, maxDistance: M.rift_radius })) {
        const feet = spotAround(dim, p.location, M.throw_distance);
        if (feet && distance(center(feet), at) > M.rift_radius) appear(dim, feet, p);
      }
      mob.kill();
    });
  },
});
