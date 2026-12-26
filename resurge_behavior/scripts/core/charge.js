// 冲锋：先扬起尘土标出路线，再沿直线冲过去，撞飞路上的玩家。劫掠兽和僵尸骑士共用。
import { kindAt } from './blocks.js';
import { COLOR, sparkle } from './fx.js';
import { during, memoryOf } from './mind.js';
import { playersIn } from './senses.js';
import { cell, flat } from './space.js';
import { hold } from './walker.js';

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

// c 是配置里的 { warn_ticks, run_ticks, speed, damage, knock }。撞墙时调用 crash(墙的格子)，停下来时调用 done
export function charge(mob, target, c, { attacker = mob, crash, done } = {}) {
  const dim = mob.dimension, own = memoryOf(mob), from = mob.location, to = target.location, d = flat(from, to) || 1;
  const dir = { x: (to.x - from.x) / d, z: (to.z - from.z) / d }, hit = new Set();
  own.charging = true;
  during(mob, c.warn_ticks, (n) => { // 地上扬起的尘土就是它要冲的路线
    hold(mob, 4);
    mob.lookAt(to);
    if (n % 5 === 0) for (let i = 2; i <= c.run_ticks * c.speed; i += 2) sparkle(dim, at(from, dir, i, 0, 0.4), COLOR.dust, 2, 0.7);
  }, () => during(mob, c.run_ticks, () => {
    const v = mob.getVelocity(), p = mob.location;
    mob.applyImpulse({ x: dir.x * c.speed - v.x, y: 0, z: dir.z * c.speed - v.z });
    for (const foe of playersIn(dim, { location: p, maxDistance: 2.6 })) {
      if (hit.has(foe.id)) continue;
      hit.add(foe.id);
      foe.applyDamage(c.damage, { cause: 'entityAttack', damagingEntity: attacker.isValid ? attacker : mob });
      foe.applyKnockback({ x: dir.x * c.knock, z: dir.z * c.knock }, 0.5);
    }
    const wall = wallAhead(mob, dir);
    if (!wall.length) return true;
    crash(wall);
    return false;
  }, () => {
    own.charging = false;
    done?.();
  }));
}
