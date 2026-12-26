// 走位：让一只生物沿着算好的路线走。官方没有「走到某处」的接口，这里用冲量推着走，
// 同时用缓慢效果压住原版 AI 的移动，免得两边拉扯。
import { system } from '@minecraft/server';
import { kindAt } from './blocks.js';
import { alive } from './health.js';
import { during, lying } from './mind.js';
import { cell, center, distance, flat, shift } from './space.js';

const JOIN = 8; // 离路线这么近才跟着走
const LOOK = 6; // 最多往前看几格，用来拉直路线
const fleeing = new Map(); // 正在躲开的生物 id -> 到什么时候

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

export class Walker {
  constructor(mob) {
    this.mob = mob;
    this.steps = undefined;
    this.at = this.end = 0;
    this.boost = 1; // 步速倍率
    this.half = 0.3; // 半个身子的宽度
    this.held = false;
  }

  // 沿 steps 走到第 end 格。从最近的一格加入，离得太远返回 false
  follow(steps, end = steps.length - 1) {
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
    }
    this.end = end;
    if (this.at > end) this.at = end;
    return true;
  }

  // 交还给原版 AI
  release() {
    if (this.steps && this.mob.isValid) this.mob.removeEffect('slowness');
    this.steps = undefined;
    this.held = false;
  }

  get done() { return !!this.steps && this.at >= this.end; }

  // 每刻调用一次
  tick(now) {
    const { mob, steps } = this, pos = mob.location;
    if (!steps || lying.has(mob.id) || now < (fleeing.get(mob.id) ?? 0)) return;
    if (now % 8 === 0 || !this.held) {
      mob.addEffect('slowness', 12, { amplifier: 9, showParticles: false });
      this.held = true;
    }
    const off = (i) => distance(pos, center(steps[i]));
    while (this.at < this.end && (arrived(pos, steps[this.at]) || off(this.at + 1) < off(this.at))) this.at++;
    // 平地上能斜着切过去就不沿格子拐弯
    if (now % 4 === 0 && mob.isOnGround) for (let i = Math.min(this.at + LOOK, this.end); i > this.at; i--) {
      if (off(i) > LOOK) continue;
      const level = steps.slice(this.at, i + 1).every((p) => p.y === steps[this.at].y);
      if (level && Math.abs(pos.y - steps[i].y) < 0.6 && straight(mob.dimension, pos, steps[i], this.half)) { this.at = i; break; }
    }
    const step = steps[this.at], aim = center(step), d = flat(pos, aim);
    if (d > JOIN + LOOK || pos.y < step.y - 3) return this.release(); // 掉队了，重新归队
    const v = mob.getVelocity(), top = (mob.getComponent('minecraft:movement')?.defaultValue ?? 0.3) * 0.6 * this.boost, speed = Math.min(top, d);
    let x = d > 0.1 ? (aim.x - pos.x) / d * speed : 0, z = d > 0.1 ? (aim.z - pos.z) / d * speed : 0, y = 0;
    const front = cell({ x: pos.x + Math.sign(x) * 0.6 * Math.min(1, Math.abs(x) * 8), y: step.y, z: pos.z + Math.sign(z) * 0.6 * Math.min(1, Math.abs(z) * 8) });
    if (step.y <= pos.y + 0.1 && !kindAt(mob.dimension, shift(front, 0, -1, 0)).floor && step.y > pos.y - 0.5) { x = 0; z = 0; } // 前面还没有地面，等人搭好或冻住
    if (step.y > pos.y + 0.4 && mob.isOnGround && d < 1.5) y = 0.46;
    mob.applyImpulse({ x: x - v.x, y, z: z - v.z });
  }

}

// 原地站住
export function hold(mob, ticks) {
  mob.addEffect('slowness', ticks, { amplifier: 9, showParticles: false });
  const v = mob.getVelocity();
  mob.applyImpulse({ x: -v.x, y: 0, z: -v.z });
}

// 背对 from 退开
export function flee(mob, from, ticks) {
  fleeing.set(mob.id, system.currentTick + ticks);
  during(mob, ticks, () => {
    const p = mob.location, d = flat(p, from) || 1, v = mob.getVelocity();
    mob.applyImpulse({ x: (p.x - from.x) / d * 0.22 - v.x, y: 0, z: (p.z - from.z) / d * 0.22 - v.z });
  }, () => fleeing.delete(mob.id));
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
