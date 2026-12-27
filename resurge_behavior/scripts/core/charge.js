// 冲锋：先转身对准，再扬起尘土标出路线，然后沿着它直线冲过去，把路上的玩家撞到一边。劫掠兽和僵尸骑士共用。
// 尘土一起，路线就定了，不再跟着玩家变：往旁边让开就躲过了。
import { kindAt } from './blocks.js';
import { TONE, motes } from './fx.js';
import { alive } from './health.js';
import { during, lying, memoryOf } from './mind.js';
import { playersIn } from './senses.js';
import { above, flat } from './space.js';

const DEGREE = Math.PI / 180;
export const yawTo = (from, to) => Math.atan2(to.z - from.z, to.x - from.x) / DEGREE - 90;
export const facing = (yaw) => ({ x: -Math.sin(yaw * DEGREE), z: Math.cos(yaw * DEGREE) });
export const bend = (yaw, to) => ((to - yaw) % 360 + 540) % 360 - 180; // 从 yaw 转到 to 还差几度
export const swing = (yaw, to, most) => yaw + Math.max(-most, Math.min(most, bend(yaw, to))); // 转过去，一次最多 most 度

export const halt = (mob) => mob.addEffect('slowness', 4, { amplifier: 9, showParticles: false }); // 压住原版 AI 自己的走动
const WALL = Infinity, GAP = -Infinity;
export const HIGH = /fence|_wall$/; // 有一格半高，跨不上去

// 从高度 y 走进 (x, z) 这一列，脚落在多高：跨得上一格，下得去 drop 格。水和更深的坑都不去。第三格高的树叶不碍事
function level(dim, x, y, z, tall, drop) {
  const kind = (h) => kindAt(dim, { x, y: h, z }), type = (h) => dim.getBlock({ x, y: h, z })?.typeId;
  let feet = y;
  if (kind(y).floor) feet++;
  else while (feet > y - drop && kind(feet - 1).open) feet--;
  if (!kind(feet - 1).floor) return GAP;
  for (let h = 0; h < tall; h++) {
    const { open, liquid } = kind(feet + h);
    if (liquid) return GAP;
    if (!open && !(h > 1 && type(feet + h)?.endsWith('leaves'))) return WALL;
  }
  return HIGH.test(type(feet - 1)) ? WALL : feet;
}

// 身子朝 dir 走的时候，左右各处离中线多远。方方的身子斜着走，占的地方更宽
export function breadth(dir, half) {
  const wide = half * (Math.abs(dir.x) + Math.abs(dir.z)), n = Math.ceil(wide / 0.7);
  return Array.from({ length: n * 2 + 1 }, (_, i) => wide * (i / n - 1));
}

// 贴着地面从 from 朝 dir 走 reach 格。steps 是每半格的落脚点，走不通时 end 是 'wall' 或 'gap'。
// 身体宽 half * 2、高 tall，肯往下跳 drop 格。seen 记下看过的列，连着看几个方向时共用一份。
// 站在边沿上、身子中间已经悬空的，肯先挪一格回到实处
export function lane(dim, from, dir, reach, { half, tall, drop = 3 }, seen = new Map()) {
  const steps = [], sides = breadth(dir, half);
  let y = Math.floor(from.y + 0.5), hung = level(dim, Math.floor(from.x), y, Math.floor(from.z), tall, drop) === GAP;
  for (let d = 0.5; d <= reach; d += 0.5) {
    const p = { x: from.x + dir.x * d, z: from.z + dir.z * d };
    const feet = sides.map((side) => {
      const x = Math.floor(p.x - dir.z * side), z = Math.floor(p.z + dir.x * side), key = `${x},${y},${z}`;
      if (!seen.has(key)) seen.set(key, level(dim, x, y, z, tall, drop));
      return seen.get(key);
    });
    if (feet.includes(WALL)) return { steps, end: 'wall' };
    const gap = feet[(feet.length - 1) / 2] === GAP, top = Math.max(...feet);
    if (gap && (!hung || d > 1 || top === GAP)) return { steps, end: 'gap' };
    hung &&= gap;
    y = top;
    steps.push({ ...p, y });
  }
  return { steps };
}

// 每刻正好前进 speed 格。rise 是前面高出几格，要跳上去，true 就是一格。读到的速度还没有算这一刻的摩擦，要先扣掉
export function pace(mob, dir, speed, rise) {
  const v = mob.getVelocity(), grounded = mob.isOnGround, left = grounded ? 0.546 : 0.91;
  mob.applyImpulse({ x: dir.x * speed - v.x * left, y: rise && grounded ? 0.18 + 0.28 * rise : 0, z: dir.z * speed - v.z * left });
}

// c 是配置里的 { warn_ticks, past, turn, speed, damage, knock }，past 是冲过你身后几格。body 是身体的 { half, tall }，face(yaw) 让它转过去。
// ready(n, way) 在扬尘的时候每刻调用一次，way 是 { dir, steps, end }：冲的方向，另外两个和 lane 返回的一样。
// 撞上墙时调用 crash(dir, at)，at 是墙跟前的落脚点，返回 true 就是撞穿了，接着跑。停下来时调用 done
export function charge(mob, target, c, body, { attacker = mob, face, ready, crash, done }) {
  const dim = mob.dimension, own = memoryOf(mob), hit = new Set();
  let yaw = mob.getRotation().y;
  const fit = () => alive(attacker) && !lying.has(attacker.id); // 骑手倒下了就不冲了
  const stop = () => {
    own.charging = false;
    done?.();
  };
  // 身前和身侧挨着的玩家，每位只撞一次。往斜前方甩开，免得落在它正前方又挨一下
  const strike = (p, dir) => {
    for (const foe of playersIn(dim, { location: p, maxDistance: 4 })) {
      const x = foe.location.x - p.x, z = foe.location.z - p.z, front = x * dir.x + z * dir.z, side = x * dir.z - z * dir.x, out = side < 0 ? -0.8 : 0.8;
      if (hit.has(foe.id) || front < -body.half || front > body.half + c.speed + 0.3 || Math.abs(side) > body.half + 0.4 || Math.abs(foe.location.y - p.y) > 2) continue;
      hit.add(foe.id);
      foe.applyDamage(c.damage, { cause: 'ramAttack', damagingEntity: attacker.isValid ? attacker : mob });
      foe.applyKnockback({ x: (dir.x * 0.6 + dir.z * out) * c.knock, z: (dir.z * 0.6 - dir.x * out) * c.knock }, 0.4);
    }
  };

  own.charging = true;
  const { x, z } = mob.getVelocity(), ease = Math.hypot(x, z);
  during(mob, 180 / c.turn, (n) => { // 一边收住脚一边转过来
    if (!target.isValid) return false;
    const to = yawTo(mob.location, target.location);
    face(yaw = swing(yaw, to, c.turn));
    halt(mob);
    pace(mob, facing(yaw), Math.max(0, ease - n * 0.05));
    return n < 5 || Math.abs(bend(yaw, to)) > 1;
  }, () => {
    if (!fit() || !target.isValid) return stop();
    const from = mob.location, reach = flat(from, target.location) + c.past, dir = facing(yaw), way = { dir, ...lane(dim, from, dir, reach, body) }, { steps, end } = way;
    let length = steps.length / 2 + ({ wall: 2, gap: -body.half - 0.5 }[end] ?? 0); // 坑和水跟前收住脚
    during(mob, c.warn_ticks, (n) => {
      face(yaw);
      halt(mob);
      pace(mob, dir, 0);
      ready?.(n, way);
      if (n % 5 === 1) for (let i = 3; i < steps.length; i += 3) motes(dim, above(steps[i], 0.2), TONE.dust, 2, 0.5);
    }, () => {
      if (!fit()) return stop();
      let far = 0, stuck = 0;
      during(mob, reach / c.speed * 2, (n) => {
        const p = mob.location, ran = flat(from, p), next = lane(dim, p, dir, body.half + c.speed * 5, body), free = next.steps.length / 2 - body.half;
        face(yaw);
        halt(mob);
        strike(p, dir);
        stuck = ran > far + 0.05 ? 0 : stuck + 1;
        far = Math.max(far, ran);
        if (next.end === 'wall' && free < c.speed || stuck > 8) {
          if (!crash(dir, next.steps.at(-1) ?? { ...p, y: Math.floor(p.y + 0.5) })) return false;
          length = reach;
        }
        const left = Math.min(length - ran, next.end === 'gap' ? free - 0.5 : Infinity);
        if (left < 0.2) return false;
        pace(mob, dir, Math.min(c.speed, n * 0.1, left * 0.3), next.steps.some((s) => s.y > p.y + 0.5));
      }, stop);
    });
  });
}
