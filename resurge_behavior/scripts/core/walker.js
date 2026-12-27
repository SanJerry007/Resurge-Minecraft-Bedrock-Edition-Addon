// 走位：让一只生物沿着算好的路线走，脸朝着走的方向。官方没有「走到某处」的接口，这里先把身子借过来，再用冲量推着走。
import { system } from '@minecraft/server';
import { kindAt } from './blocks.js';
import { engage, face, free, isBusy, steer, take } from './body.js';
import { HIGH } from './charge.js';
import { alive } from './health.js';
import { lying, memoryOf } from './mind.js';
import { findPath } from './path.js';
import { SIDES, cell, center, distance, flat, same, shift } from './space.js';

const JOIN = 8; // 离路线这么近才跟着走
const LOOK = 6; // 最多往前看几格，用来拉直路线
const NEAR = 0.2, LOOSE = 0.34; // 离格子正中这么近就算站定；站定以后被挤开一点，不用走回来
const SHUFFLE = 0.6, SLOW = 0.08; // 差这么一点就到，不转身，看着该看的地方慢慢挪过去；每刻最多挪多远
const SHOVE = 12, REST = 20; // 挤了这么多刻也没走近一点，前面是让别的身子挡住了，歇这么多刻再试
const RUN = 0.28; // 躲开时每刻跑多远
const STEP = 0.57; // 坎不超过这么高，抬脚就跨上去了
const HOP = 0.46, LEAP = 0.6; // 跳上一格，跳上一格半
const AROUND = 400; // 绕过去的路最多找多少格
const BARE = 60, BRIEF = 6; // 前面没有地面，最多等这么多刻让人搭好；自己绕过去的那一段没有人搭，等一会儿就算了
const RETRY = 40; // 走不过去的路线，过这么多刻再试

// 生物站着的格子。半砖上算上面一格，跳起来时算脚下的地面
export function standing(dim, pos) {
  let c = cell(pos);
  if (kindAt(dim, c).floor) c = shift(c, 0, 1, 0);
  for (let i = 0; i < 2 && kindAt(dim, shift(c, 0, -1, 0)).open; i++) c = shift(c, 0, -1, 0);
  return c;
}

// 脚在不在这一格里。踩着半砖、活板门会低一点，厚雪会把脚垫高
const onto = (pos, step) => pos.y > step.y - 0.9 && pos.y < step.y + 0.95;
export const arrived = (pos, step) => flat(pos, center(step)) < 0.35 && onto(pos, step);
export const isNearPath = (steps, pos) => steps.some((p) => distance(center(p), pos) <= JOIN);

// 朝 (x, z) 方向走进这一格，脚底落在多高
function sole(dim, c, x, z) {
  const block = dim.getBlock(c), under = block?.below(), state = (name) => under.permutation.getState(name);
  if (!under) return c.y; // 未加载
  if (block.typeId === 'minecraft:snow_layer') return c.y + block.permutation.getState('height') / 8;
  if (HIGH.test(under.typeId)) return c.y + 0.5;
  if (under.typeId.endsWith('_slab') && state('minecraft:vertical_half') === 'bottom' && !under.typeId.includes('double')) return c.y - 0.5;
  if (under.typeId.endsWith('trapdoor') && !state('upside_down_bit')) return c.y - 0.8;
  if (under.typeId.endsWith('_stairs') && !state('upside_down_bit')) { // 从矮的那一头上楼梯，先踩到半格高
    const [a, b] = SIDES[state('weirdo_direction')];
    if (x * a + z * b > 0) return c.y - 0.5;
  }
  return c.y;
}

// 从 pos 直线走到 step 是否一路平坦
function straight(dim, pos, step, half) {
  const aim = center(step), d = flat(pos, aim), n = Math.ceil(d * 2), y = step.y, dx = (aim.x - pos.x) / d, dz = (aim.z - pos.z) / d;
  const wide = half * (Math.abs(dx) + Math.abs(dz)), sx = -dz * wide, sz = dx * wide; // 身体两侧，斜着走更宽
  for (let i = 1; i <= n; i++) for (const k of [-1, 1]) {
    const c = { x: Math.floor(pos.x + (aim.x - pos.x) * i / n + sx * k), y, z: Math.floor(pos.z + (aim.z - pos.z) * i / n + sz * k) };
    if (!kindAt(dim, c).open || !kindAt(dim, shift(c, 0, 1, 0)).open || !kindAt(dim, shift(c, 0, -1, 0)).floor) return false;
  }
  return true;
}

// 往 (x, z) 走的时候，身子一侧挂在墙角上，就先横着让开。返回这一刻该往哪边走
function dodge({ mob, half }, x, z) {
  const { x: px, y, z: pz } = mob.location, speed = Math.hypot(x, z), a = Math.sign(x), b = Math.sign(z);
  const shut = (i, k) => !kindAt(mob.dimension, cell({ x: px + i, y: y + 0.6, z: pz + k })).open;
  if (a && b && !shut(a * (half + 0.05), b * half) && !shut(a * half, b * (half + 0.05))) {
    if (shut(a * (half + 0.05), -b * half)) return [0, b * speed];
    if (shut(-a * half, b * (half + 0.05))) return [a * speed, 0];
  }
  return [x, z];
}

// 推一把，让它照 (x, z) 走这一刻，踩在地上只走得出七成。读到的速度还没有扣掉这一刻的阻力，不先扣掉，站着的时候会来回抖。
// 一刻里推第二次，只补上和头一次差的那一点，不然会越推越远
function push(mob, x, z, y = 0) {
  const own = memoryOf(mob), tick = system.currentTick, left = mob.isInWater ? 0.8 : mob.isOnGround ? 0.546 : 0.91, to = { tick, x: x / (2 - left), z: z / (2 - left) };
  let from = own.pushed;
  if (from?.tick !== tick) {
    const v = mob.getVelocity();
    from = { x: v.x * left, z: v.z * left };
  }
  mob.applyImpulse({ x: to.x - from.x, y, z: to.z - from.z });
  own.pushed = to;
}

export class Walker {
  constructor(mob) {
    this.mob = mob;
    this.steps = undefined;
    this.at = this.end = 0;
    this.post = undefined; // 走到头以后，站到旁边的这一格
    this.watch = undefined; // 站着的时候看哪里，是一个返回位置的函数
    this.settled = undefined; // 已经在该站的地方站定了，就是那个地方
    this.boost = 1; // 步速倍率
    this.half = 0.3; // 半个身子的宽度
    this.way = undefined; // 和路线中间隔着东西时，绕到路线上去的那一段，自己也是一个 Walker
    this.seeking = false; // 正在找这一段，还没接过身子
    this.cut = undefined; // 走不过去的路线 { steps, from, until }，from 是站在哪里走不过去
    this.ahead = undefined; // 上一次走近了一点是什么时候 { step, d, since }
    this.rest = 0; // 让别的身子挡住了，歇到这一刻
    this.bare = undefined; // 从什么时候起在等前面的地面
    this.wait = BARE;
  }

  // 沿 steps 走到第 end 格，再站到 post。从最近的一格加入，离得太远、或者中间隔着绕不过去的东西，返回 false
  follow(steps, end = steps.length - 1, post = undefined) {
    if (this.steps !== steps) {
      if (this.lost(steps)) return false;
      const pos = this.mob.location;
      let best = -1, bestDist = JOIN;
      steps.slice(0, end + 1).forEach((p, i) => {
        const d = distance(pos, center(p));
        if (d <= bestDist) { best = i; bestDist = d; }
      });
      if (best < 0) {
        this.release();
        return false;
      }
      this.steps = steps;
      this.at = best;
      this.join();
    }
    this.end = end;
    this.post = post;
    if (this.at > end) this.at = end;
    return true;
  }

  // 直着走不到路线上，就找一段路绕过去。找路的时候还照原来的走
  join() {
    const { mob, steps, at } = this, dim = mob.dimension, pos = mob.location, from = standing(dim, pos), step = steps[at];
    this.way = this.settled = undefined;
    this.seeking = Math.abs(from.y - step.y) > 1 || (flat(pos, center(step)) >= 1.5 && !straight(dim, pos, step, this.half));
    if (!this.seeking) return;
    findPath({ dim, from, to: step, near: 0, limit: AROUND }).then((found) => {
      if (this.steps !== steps || !mob.isValid) return;
      this.seeking = false;
      if (!found?.complete) return this.drop();
      this.way = Object.assign(new Walker(mob), { steps: found.steps, end: found.steps.length - 1, boost: this.boost, half: this.half, wait: BRIEF });
    });
  }

  // 交还给原版 AI
  release() {
    if (this.steps) free(this.mob);
    this.steps = this.post = this.watch = this.settled = this.way = this.bare = undefined;
  }

  // 这条路线走不过去，先放下
  drop() {
    const { steps } = this;
    this.release();
    this.cut = { steps, from: this.mob.location, until: system.currentTick + RETRY };
  }

  // 刚发现从这里走不上这条路线
  lost(steps) { return this.cut?.steps === steps && distance(this.cut.from, this.mob.location) < 2 && system.currentTick < this.cut.until; }

  get blocked() { return system.currentTick < this.rest; }

  get done() { return !!this.steps && !this.way && !this.seeking && this.at >= this.end; }

  // 每刻调用一次
  tick(now) {
    const { mob, steps, ahead } = this, pos = mob.location, dim = mob.dimension;
    this.ahead = undefined;
    if (!steps || this.seeking || lying.has(mob.id)) return;
    if (this.way) {
      this.way.tick(now);
      if (!this.way.steps) return this.drop(); // 半路掉下去了
      if (this.way.settled || arrived(mob.location, steps[this.at])) this.way = undefined;
      return;
    }
    take(mob, 10);
    if (isBusy(mob)) return;
    const off = (i) => distance(pos, center(steps[i]));
    while (this.at < this.end && (arrived(pos, steps[this.at]) || (mob.isOnGround && off(this.at + 1) < off(this.at)))) this.at++;
    // 平地上能斜着切过去就不沿格子拐弯
    if (now % 4 === 0 && mob.isOnGround) for (let i = Math.min(this.at + LOOK, this.end); i > this.at; i--) {
      if (off(i) > LOOK) continue;
      const level = steps.slice(this.at, i + 1).every((p) => p.y === steps[this.at].y);
      if (level && onto(pos, steps[i]) && straight(dim, pos, steps[i], this.half)) { this.at = i; break; }
    }
    const step = this.done && this.post && (off(this.at) < 1.6 || straight(dim, pos, this.post, this.half)) ? this.post : steps[this.at], aim = center(step), d = flat(pos, aim);
    if (d > JOIN + LOOK) return this.release(); // 掉队了，重新归队
    if (mob.isOnGround && pos.y < step.y - 1.5 && standing(dim, pos).y < step.y - 1) return this.join(); // 从路上掉下来了
    const home = this.done && step === (this.post ?? steps[this.at]) && d < (this.settled && distance(this.settled, aim) < 0.1 ? LOOSE : NEAR);
    this.settled = home && onto(pos, step) ? aim : undefined;
    if (this.settled || (home && pos.y > step.y)) return this.stand(); // 正往下落的也是
    const at = this.done && d < SHUFFLE && onto(pos, step) ? this.watch?.() : undefined;
    if (at) {
      face(mob, at);
      return push(mob, (aim.x - pos.x) / d * Math.min(SLOW, d), (aim.z - pos.z) / d * Math.min(SLOW, d));
    }
    const top = (mob.getComponent('minecraft:movement')?.defaultValue ?? 0.3) * 0.6 * this.boost, speed = Math.min(top, d), far = d || 1;
    const x = (aim.x - pos.x) / far * speed, z = (aim.z - pos.z) / far * speed;
    const front = cell({ x: pos.x + Math.sign(x) * 0.6 * Math.min(1, Math.abs(x) * 8), y: step.y, z: pos.z + Math.sign(z) * 0.6 * Math.min(1, Math.abs(z) * 8) });
    const shaft = this.at < this.end && steps[this.at + 1].y < step.y, ledge = kindAt(dim, shift(front, 0, -1, 0)).floor; // 下一步就是往下跳；前面有没有地方落脚
    const tall = (c) => sole(dim, c, x, z) - pos.y, rise = Math.max(ledge ? tall(front) : 0, d < 1.5 ? tall(step) : 0), up = rise > STEP && mob.isOnGround;
    if (!shaft && !ledge && (up ? !kindAt(dim, shift(step, 0, -1, 0)).floor : pos.y > step.y - (mob.isOnGround ? 0.9 : 0.1) && onto(pos, step))) { // 该踩的那块还没搭好、没冻住，或者让别人挖走了
      this.bare ??= now;
      return now - this.bare > this.wait ? this.drop() : this.stand();
    }
    this.bare = undefined;
    if (this.blocked) return this.stand();
    this.ahead = ahead && same(ahead.step, step) && d > ahead.d - 0.1 ? ahead : { step, d, since: now };
    if (now - this.ahead.since > SHOVE) this.rest = now + REST;
    const pace = d > (mob.isOnGround ? 0.05 : 0.6) ? steer(mob, x, z, this.done ? this.watch?.() : undefined) : 1; // 转过身来才迈开步子。快落到地方了就不再转
    const [dx, dz] = onto(pos, step) ? dodge(this, x, z) : [x, z];
    push(mob, dx * pace, dz * pace, up && pace ? (rise > 1.3 ? LEAP : HOP) : 0);
  }

  stand() {
    push(this.mob, 0, 0);
    const at = this.watch?.();
    if (at) face(this.mob, at);
  }
}

// 原地站住
export function hold(mob, ticks) {
  take(mob, ticks);
  push(mob, 0, 0);
}

// 转过身，背对 from 跑开。骑着别的生物时由坐骑带着走，不去转它
export function flee(mob, from, ticks) {
  if (mob.getComponent('minecraft:riding')) return;
  engage(mob, ticks, () => {
    const p = mob.location, d = flat(p, from) || 1, x = (p.x - from.x) / d, z = (p.z - from.z) / d;
    const pace = RUN * steer(mob, x, z);
    push(mob, x * pace, z * pace);
  });
}

// 自动走位：拿到的 Walker 每刻自己走，不用再调 tick
const driven = new Map();
export function drive(mob) {
  let walker = driven.get(mob.id);
  if (!walker) driven.set(mob.id, walker = new Walker(mob));
  return walker;
}
system.runInterval(() => {
  const now = system.currentTick;
  for (const [id, walker] of driven) {
    if (!alive(walker.mob)) driven.delete(id);
    else if (walker.steps) walker.tick(now);
  }
}, 1);
