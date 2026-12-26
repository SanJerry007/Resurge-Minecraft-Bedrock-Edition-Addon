// 骑兵：原版的马不会带着骑手追人，这里替它们驾马。
//   僵尸骑士 绕着你跑，看准了就踏地扬尘，沿直线冲过来。撞上墙会被甩下马
//   骷髅骑兵 绕着你跑，边跑边射，射箭的事归 archers.js 管
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { charge } from '../core/charge.js';
import { alive } from '../core/health.js';
import { march } from '../core/march.js';
import { marching, memoryOf } from '../core/mind.js';
import { fooled, playersIn } from '../core/senses.js';
import { cell, flat, shift } from '../core/space.js';
import { hold } from '../core/walker.js';

const { circle: CIRCLE, charge: CHARGE } = CONFIG.rider;
const LANCER = 'minecraft:zombie_horse', ARCHER = 'minecraft:skeleton_horse';
const riding = new Map(); // 马 id -> { horse, target, side, radius }
const riderOf = (horse) => horse.getComponent('minecraft:rideable')?.getRiders().find((r) => r.typeId !== 'minecraft:player');

function lance(horse, rider, target) {
  horse.dimension.playSound('mob.horse.zombie.angry', horse.location, { pitch: 0.7, volume: 3 });
  riding.delete(horse.id);
  charge(horse, target, CHARGE, {
    attacker: rider,
    crash() {
      horse.dimension.playSound('mob.horse.zombie.hit', horse.location, { volume: 2 });
      horse.getComponent('minecraft:rideable').ejectRiders();
      hold(horse, CHARGE.fall_seconds * 20);
      if (rider.isValid) hold(rider, CHARGE.fall_seconds * 20);
    },
  });
}

system.runInterval(() => {
  const now = system.currentTick;
  for (const type of [LANCER, ARCHER]) for (const horse of world.getDimension('overworld').getEntities({ type })) {
    const own = memoryOf(horse), rider = riderOf(horse), target = rider && playersIn(horse.dimension, { location: horse.location, maxDistance: 48, closest: 8 }).find((p) => !fooled(rider, p));
    if (!target || marching.has(horse.id) || own.charging) { riding.delete(horse.id); continue; }
    const gap = flat(horse.location, target.location), [near, far] = CHARGE.distance;
    if (gap > CIRCLE.lost) { // 跟丢了就重新找路过去
      riding.delete(horse.id);
      march([horse], target);
      continue;
    }
    own.rest ??= now + 40;
    if (type === LANCER && now >= own.rest && gap >= near && gap <= far && Math.abs(target.location.y - horse.location.y) < 3) {
      own.rest = now + CHARGE.every_seconds * 20;
      lance(horse, rider, target);
      continue;
    }
    const r = riding.get(horse.id) ?? { horse, side: Math.random() < 0.5 ? 1 : -1, radius: CIRCLE.radius[0] + Math.random() * (CIRCLE.radius[1] - CIRCLE.radius[0]) };
    r.target = target;
    riding.set(horse.id, r);
    hold(horse, 15); // 压住原版 AI，走位全由下面推着走
  }
}, 10);

// 前面是两格高的墙、深坑或水
function blocked(dim, c) {
  if (!kindAt(dim, shift(c, 0, 1, 0)).open || !kindAt(dim, shift(c, 0, 2, 0)).open) return true;
  return ![0, -1, -2, -3].some((y) => kindAt(dim, shift(c, 0, y, 0)).floor);
}
system.runInterval(() => {
  const now = system.currentTick;
  for (const [id, r] of riding) {
    const { horse, target } = r;
    if (!alive(horse) || !target.isValid) { riding.delete(id); continue; }
    const p = horse.location, t = target.location, d = flat(p, t) || 1, out = { x: (p.x - t.x) / d, z: (p.z - t.z) / d };
    const pull = Math.max(-1.5, Math.min(1.5, (r.radius - d) / 3)); // 太近往外跑，太远往里靠
    const x = -out.z * r.side + out.x * pull, z = out.x * r.side + out.z * pull, n = Math.hypot(x, z) / CIRCLE.speed;
    if (now % 5 === 0 && now > (r.turned ?? 0) && blocked(horse.dimension, cell({ x: p.x + x / n * 5, y: p.y, z: p.z + z / n * 5 }))) {
      r.side = -r.side;
      r.turned = now + 20;
      continue;
    }
    const v = horse.getVelocity();
    horse.applyImpulse({ x: (x / n - v.x) * 0.4, y: 0, z: (z / n - v.z) * 0.4 });
    horse.setRotation({ x: 0, y: Math.atan2(z, x) * 180 / Math.PI - 90 });
    if (now % 12 === 0) horse.dimension.playSound('mob.horse.gallop', p);
  }
}, 1);
