// 守卫者：两只之间会拉起电网，濒死时放电，水里的人都会被电到。
// 远古守卫者：掀起漩涡把你吸过去，快死时吞掉身边的守卫者。
import CONFIG from '../config.js';
import { distance } from '../core/blocks.js';
import { COLOR, ring, sparkle } from '../core/fx.js';
import { during, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { secondLife } from '../core/second_life.js';
import { blockBetween, canSee, direction, playersIn } from '../core/senses.js';

const { guardian: G, elder_guardian: E } = CONFIG;
const GUARDIAN = 'minecraft:guardian', ELDER = 'minecraft:elder_guardian';

// 电网：两只守卫者靠得够近，中间就拉起一道电，穿过去会被电
const toLine = (p, a, b) => {
  const ab = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z }, len = ab.x ** 2 + ab.y ** 2 + ab.z ** 2 || 1;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * ab.x + (p.y - a.y) * ab.y + (p.z - a.z) * ab.z) / len));
  return distance(p, { x: a.x + ab.x * t, y: a.y + ab.y * t, z: a.z + ab.z * t });
};
mind([GUARDIAN], (mob, { gap }) => {
  if (gap > 20 || !mob.isInWater) return;
  const dim = mob.dimension, a = mob.location;
  const mate = dim.getEntities({ type: GUARDIAN, location: a, maxDistance: G.net.length, closest: 4 }).find((e) => e.id > mob.id); // 每一对只算一次
  if (!mate || blockBetween(dim, a, mate.location)) return;
  const b = mate.location, n = Math.ceil(distance(a, b) * 1.5);
  for (let i = 1; i < n; i++) sparkle(dim, { x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n + 0.4, z: a.z + (b.z - a.z) * i / n }, COLOR.ice, 1, 0.1);
  for (const p of playersIn(dim, { location: a, maxDistance: G.net.length + 2 })) {
    if (!p.isInWater || toLine(p.location, a, b) > G.net.width) continue;
    p.applyDamage(G.net.damage[moonLevel()], { cause: 'lightning' });
    dim.playSound('conduit.attack', p.location);
  }
});

// 放电：只伤水里的人
function shock(mob, { warn_ticks, radius, damage }, end) {
  const dim = mob.dimension;
  dim.playSound('conduit.activate', mob.location, { pitch: 1.4, volume: 2 });
  during(mob, warn_ticks, (n) => { if (n % 6 === 0) ring(dim, mob.location, COLOR.ice, radius); }, () => {
    const at = mob.location;
    sparkle(dim, at, COLOR.ice, 40, radius * 0.7);
    dim.playSound('conduit.attack', at, { volume: 3 });
    for (const p of playersIn(dim, { location: at, maxDistance: radius })) if (p.isInWater) p.applyDamage(damage, { cause: 'lightning' });
    end?.();
  });
}
secondLife(GUARDIAN, { chance: G.shock_chance, begin: (mob) => shock(mob, G.shock, () => { if (mob.isValid) mob.kill(); }) });

mind([ELDER], (mob, { gap, own, now }) => {
  if (gap > E.range || now < (own.vortex ?? 0)) return;
  own.vortex = now + E.every_seconds[moonLevel()] * 20;
  const dim = mob.dimension;
  dim.playSound('mob.elderguardian.curse', mob.location, { pitch: 0.6, volume: 2 });
  during(mob, E.warn_ticks, (n) => { if (n % 5 === 0) ring(dim, mob.location, COLOR.void, E.range * (1 - n / E.warn_ticks) + 1); }, () => {
    during(mob, E.pull_ticks, () => {
      for (const p of playersIn(dim, { location: mob.location, maxDistance: E.range })) {
        if (!p.isInWater || !canSee(mob, p) || distance(p.location, mob.location) < 2.5) continue; // 躲到墙后就吸不动
        const d = direction(p.location, mob.location);
        p.applyKnockback({ x: d.x * E.pull, z: d.z * E.pull }, d.y * E.pull);
      }
    }, () => shock(mob, E.shock));
  });
});

const mealsNear = (mob) => mob.dimension.getEntities({ type: GUARDIAN, location: mob.location, maxDistance: E.devour_range });
secondLife(ELDER, {
  chance: E.devour_chance,
  allow: (mob) => mealsNear(mob).length > 0,
  begin(mob) {
    const dim = mob.dimension, health = mob.getComponent('minecraft:health'), meals = mealsNear(mob);
    for (const meal of meals) {
      sparkle(dim, meal.location, COLOR.blood, 12, 0.6);
      meal.remove();
    }
    health.setCurrentValue(Math.min(health.effectiveMax, health.effectiveMax * E.devour_heal * meals.length));
    dim.playSound('mob.elderguardian.hit', mob.location, { pitch: 0.5, volume: 3 });
  },
});
