// 走位：让一只生物沿着算好的路线走，脸朝着走的方向。官方没有「走到某处」的接口，这里先把身子借过来，再用冲量推着走。
import { system } from '@minecraft/server';
import { kindAt } from './blocks.js';
import { engage, face, free, isBusy, steer, take } from './body.js';
import { HIGH } from './charge.js';
import { alive } from './health.js';
import { lying } from './mind.js';
import { findPath } from './path.js';
import { cell, center, distance, flat, shift } from './space.js';

const JOIN = 8; // 离路线这么近才跟着走
const LOOK = 6; // 最多往前看几格，用来拉直路线
const NEAR = 0.2, LOOSE = 0.34; // 离格子正中这么近就算站定；站定以后被挤开一点，不用转身走回来
const RUN = 0.28; // 躲开时每刻跑多远
const HOP = 0.46, LEAP = 0.6; // 跳上一格，跳过一格半高的栅栏和墙
const AROUND = 400; // 绕过去的路最多找多少格

// 生物站着的格子。半砖上算上面一格，跳起来时算脚下的地面
export function standing(dim, pos) {
  let c = cell(pos);
  if (kindAt(dim, c).floor) c = shift(c, 0, 1, 0);
  for (let i = 0; i < 2 && kindAt(dim, shift(c, 0, -1, 0)).open; i++) c = shift(c, 0, -1, 0);
  return c;
}

export const arrived = (pos, step) => flat(pos, center(step)) < 0.35 && Math.abs(pos.y - step.y) < 0.6;
export const isNearPath = (steps, pos) => steps.some((p) => distance(center(p), pos) <= JOIN);

// 从 pos 直线走到 step 是否一路平坦
function straight(dim, pos, step, half) {
  const aim = center(step), d = flat(pos, aim), n = Math.ceil(d * 2), y = step.y;
  const sx = -(aim.z - pos.z) / d * half, sz = (aim.x - pos.x) / d * half; // 身体两侧
  for (let i = 1; i <= n; i++) for (const k of [-1, 1]) {
    const c = { x: Math.floor(pos.x + (aim.x - pos.x) * i / n + sx * k), y, z: Math.floor(pos.z + (aim.z - pos.z) * i / n + sz * k) };
    if (!kindAt(dim, c).open || !kindAt(dim, shift(c, 0, 1, 0)).open || !kindAt(dim, shift(c, 0, -1, 0)).floor) return false;
  }
  return true;
}

// 推一把，让它这一刻以每刻 (x, z) 的速度走
function push(mob, x, z, y = 0) {
  const v = mob.getVelocity();
  mob.applyImpulse({ x: x - v.x, y, z: z - v.z });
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
  }

  // 沿 steps 走到第 end 格，再站到 post。从最近的一格加入，离得太远返回 false
  follow(steps, end = steps.length - 1, post = undefined) {
    if (this.steps !== steps) {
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

  // 直着走不到路线上，就找一段路绕过去
  join() {
    const { mob, steps, at } = this, dim = mob.dimension, pos = mob.location;
    this.way = undefined;
    if (flat(pos, center(steps[at])) < 1.5 || straight(dim, pos, steps[at], this.half)) return;
    findPath({ dim, from: standing(dim, pos), to: steps[at], near: 0, limit: AROUND }).then((found) => {
      if (this.steps !== steps || !found?.complete || !mob.isValid) return;
      this.way = Object.assign(new Walker(mob), { boost: this.boost, half: this.half });
      this.way.follow(found.steps);
    });
  }

  // 交还给原版 AI
  release() {
    if (this.steps) free(this.mob);
    this.steps = this.post = this.watch = this.settled = this.way = undefined;
  }

  get done() { return !!this.steps && !this.way && this.at >= this.end; }

  // 每刻调用一次
  tick(now) {
    const { mob, steps } = this, pos = mob.location, dim = mob.dimension;
    if (!steps || lying.has(mob.id)) return;
    if (this.way) {
      this.way.tick(now);
      if (!this.way.steps || arrived(mob.location, steps[this.at])) this.way = undefined;
      return;
    }
    take(mob, 10);
    if (isBusy(mob)) return;
    const off = (i) => distance(pos, center(steps[i]));
    while (this.at < this.end && (arrived(pos, steps[this.at]) || off(this.at + 1) < off(this.at))) this.at++;
    // 平地上能斜着切过去就不沿格子拐弯
    if (now % 4 === 0 && mob.isOnGround) for (let i = Math.min(this.at + LOOK, this.end); i > this.at; i--) {
      if (off(i) > LOOK) continue;
      const level = steps.slice(this.at, i + 1).every((p) => p.y === steps[this.at].y);
      if (level && Math.abs(pos.y - steps[i].y) < 0.6 && straight(dim, pos, steps[i], this.half)) { this.at = i; break; }
    }
    const step = this.done && this.post && (off(this.at) < 1.6 || straight(dim, pos, this.post, this.half)) ? this.post : steps[this.at], aim = center(step), d = flat(pos, aim);
    if (d > JOIN + LOOK || pos.y < step.y - 3) return this.release(); // 掉队了，重新归队
    const home = this.done && step === (this.post ?? steps[this.at]) && d < (this.settled && distance(this.settled, aim) < 0.1 ? LOOSE : NEAR);
    this.settled = home && Math.abs(pos.y - step.y) < 0.6 ? aim : undefined;
    if (this.settled || (home && pos.y > step.y)) return this.stand(); // 正往下落的也是
    const top = (mob.getComponent('minecraft:movement')?.defaultValue ?? 0.3) * 0.6 * this.boost, speed = Math.min(top, d), far = d || 1;
    const x = (aim.x - pos.x) / far * speed, z = (aim.z - pos.z) / far * speed;
    const front = cell({ x: pos.x + Math.sign(x) * 0.6 * Math.min(1, Math.abs(x) * 8), y: step.y, z: pos.z + Math.sign(z) * 0.6 * Math.min(1, Math.abs(z) * 8) });
    const shaft = this.at < this.end && steps[this.at + 1].y < step.y; // 下一步就是往下跳
    if (!shaft && step.y <= pos.y + 0.1 && step.y > pos.y - 0.5 && !kindAt(dim, shift(front, 0, -1, 0)).floor) return this.stand(); // 前面还没有地面，等人搭好或冻住
    const up = step.y > pos.y + 0.4 && mob.isOnGround && d < 1.5;
    const pace = d > (mob.isOnGround ? 0.05 : 0.6) ? steer(mob, x, z, this.done ? this.watch?.() : undefined) : 1; // 转过身来才迈开步子。快落到地方了就不再转
    push(mob, x * pace, z * pace, up && pace ? (HIGH.test(dim.getBlock(shift(step, 0, -1, 0))?.typeId) ? LEAP : HOP) : 0);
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
