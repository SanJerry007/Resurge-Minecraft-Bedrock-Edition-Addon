// 劫掠兽：攻城锤。刨地、咆哮，然后沿直线冲过来，撞穿不够硬的墙。撞上任何墙都会晕一会儿。
import { world } from '@minecraft/server';
import CONFIG from '../config.js';
import { cell, kindAt } from '../core/blocks.js';
import { COLOR, sparkle } from '../core/fx.js';
import { during, memoryOf, mind } from '../core/mind.js';
import { secondLife } from '../core/second_life.js';
import { flat, nearestPlayer, playersIn } from '../core/senses.js';
import { hold } from '../core/walker.js';

const R = CONFIG.ravager;
const TYPE = 'minecraft:ravager';
const at = (p, dir, ahead, aside, up) => ({ x: p.x + dir.x * ahead - dir.z * aside, y: p.y + up, z: p.z + dir.z * ahead + dir.x * aside });

// 身前三格宽、三格高的墙。只有脚下一格高的坎能跨过去，不算
function wallAhead(mob, dir) {
  const dim = mob.dimension, cells = new Map();
  let high = false;
  for (const aside of [-0.9, 0, 0.9]) for (const up of [0, 1, 2]) {
    const c = cell(at(mob.location, dir, 1.7, aside, up + 0.1));
    if (!kindAt(dim, c).floor) continue;
    cells.set(`${c.x},${c.y},${c.z}`, c);
    high ||= up > 0;
  }
  return high ? [...cells.values()] : [];
}

function crash(mob, wall) {
  const dim = mob.dimension;
  dim.playSound('random.explode', mob.location, { pitch: 0.7, volume: 2 });
  if (world.gameRules.mobGriefing) for (const c of wall) {
    if (kindAt(dim, c).dig?.hardness <= R.max_hardness) dim.runCommand(`setblock ${c.x} ${c.y} ${c.z} air destroy`);
  }
  mob.triggerEvent('minecraft:become_stunned');
}

function charge(mob, target, done) {
  const dim = mob.dimension, own = memoryOf(mob), from = mob.location, to = target.location, d = flat(from, to) || 1;
  const dir = { x: (to.x - from.x) / d, z: (to.z - from.z) / d }, hit = new Set();
  own.charging = true;
  dim.playSound('mob.ravager.roar', from, { pitch: 0.8, volume: 3 });
  during(mob, R.warn_ticks, (n) => { // 地上扬起的尘土就是它要冲的路线
    hold(mob, 4);
    mob.lookAt(to);
    if (n % 5 === 0) for (let i = 2; i <= R.run_ticks * R.speed; i += 2) sparkle(dim, at(from, dir, i, 0, 0.4), COLOR.dust, 2, 0.7);
  }, () => during(mob, R.run_ticks, () => {
    const v = mob.getVelocity(), p = mob.location;
    mob.applyImpulse({ x: dir.x * R.speed - v.x, y: 0, z: dir.z * R.speed - v.z });
    for (const foe of playersIn(dim, { location: p, maxDistance: 2.6 })) {
      if (hit.has(foe.id)) continue;
      hit.add(foe.id);
      foe.applyDamage(R.damage, { cause: 'entityAttack', damagingEntity: mob });
      foe.applyKnockback({ x: dir.x * R.knock, z: dir.z * R.knock }, 0.5);
    }
    const wall = wallAhead(mob, dir);
    if (!wall.length) return true;
    crash(mob, wall);
    return false;
  }, () => {
    own.charging = false;
    done?.();
  }));
}

mind([TYPE], (mob, { target, gap, own, now }) => {
  const [min, max] = R.distance;
  if (own.charging || now < (own.rest ?? 0) || gap < min || gap > max || Math.abs(target.location.y - mob.location.y) > 3) return;
  own.rest = now + R.cooldown_seconds * 20;
  charge(mob, target);
});

// 倒下之前再冲一次
secondLife(TYPE, {
  chance: R.last_chance,
  begin(mob) {
    const target = nearestPlayer(mob, 32);
    if (!target) return void mob.kill();
    mob.getComponent('minecraft:health').setCurrentValue(1);
    charge(mob, target, () => { if (mob.isValid) mob.kill(); });
  },
});
