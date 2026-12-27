// 行军：一群怪物沿同一条路走向目标，走近了就交还给原版 AI。
import { system } from '@minecraft/server';
import { kindAt } from './blocks.js';
import { steer, take } from './body.js';
import { alive } from './health.js';
import { during, lying, marching } from './mind.js';
import { findPath } from './path.js';
import { SIDES, between, cell, center, distance, flat, shift } from './space.js';
import { drive, standing } from './walker.js';

const REPLAN = 100;
const GAP = 1.8, SLOW = 0.75; // 离前面的同伴这么近，就放慢到几成
const REACH = [12, 8, 5, 3, 2]; // 拉直路线时，先试能不能一口气走这么多格
const LEAN = 0.3; // 身子宽的，离墙让开这么远
const WIDE = ['minecraft:ravager', 'minecraft:zombie_horse', 'minecraft:skeleton_horse', 'minecraft:spider', 'minecraft:slime'];
const columns = new Set();

// 走到离目标 until 格为止。pace 是全队统一的步速，一起到；写 0 就各走各的步子
export function march(mobs, target, { until = 14, pace = 0.42 } = {}) {
  const units = mobs.map((mob) => {
    const unit = drive(mob);
    marching.add(mob.id);
    unit.boost = unit.pace = pace ? pace / (mob.getComponent('minecraft:movement')?.defaultValue ?? pace) : 1;
    if (WIDE.includes(mob.typeId)) unit.half = 0.8;
    return unit;
  });
  columns.add({ units, target, until, due: 0 });
}

// 身子宽，下坡时后半截还搭在上一级上，就接着往前走。卡在树中间两秒，就跨到路线的下一格
function unstick(unit) {
  const pos = unit.mob.location, step = unit.steps?.[unit.at];
  unit.stuck = step && !unit.done && unit.spot && distance(pos, unit.spot) < 0.3 ? unit.stuck + 1 : 0;
  unit.spot = pos;
  if (unit.stuck && pos.y > step.y + 0.5 && flat(pos, center(step)) < 0.5) unit.at++;
  if (unit.stuck < 4) return;
  unit.stuck = 0;
  unit.mob.teleport(center(unit.steps[Math.min(unit.at + 1, unit.end)]));
}

// 贴着前面的同伴走，就慢一点，把距离拉开
function space(units) {
  for (const unit of units) {
    const at = unit.mob.location, v = unit.mob.getVelocity();
    const close = units.some(({ mob }) => mob !== unit.mob && flat(at, mob.location) < GAP && (mob.location.x - at.x) * v.x + (mob.location.z - at.z) * v.z > 0);
    unit.boost = unit.pace * (close ? SLOW : 1);
  }
}

// 从 a 直着走到 b，半格半格看脚下：每次最多高低一格，两边肩膀也过得去，就返回沿途的点，一格一个。走不过去什么也不返回
function stroll(dim, a, b, half) {
  const n = Math.ceil(flat(a, b)), kind = (x, y, z) => kindAt(dim, { x: Math.floor(x + 0.5), y, z: Math.floor(z + 0.5) }), points = [a];
  for (let i = 1; i <= n * 2; i++) {
    const { x, z } = between(a, b, i / n / 2), { y } = points.at(-1);
    const level = [y, y + 1, y - 1].find((h) => kind(x, h - 1, z).floor && kind(x, h, z).open && kind(x, h + 1, z).open);
    if (level === undefined) return undefined;
    points.push({ x, y: level, z });
  }
  const sx = (a.z - b.z) / flat(a, b) * half, sz = (b.x - a.x) / flat(a, b) * half;
  const free = points.at(-1).y === b.y && points.every(({ x, y }, i) => {
    const z = points[i].z, near = points.slice(Math.max(0, i - 2), i + 3).map((p) => p.y), top = Math.max(...near), low = Math.min(...near);
    return [1, -1].every((k) => {
      const side = (h) => kind(x + sx * k, h, z + sz * k);
      return side(top).open && side(top + 1).open && (low < y || side(y - 1).floor);
    });
  });
  if (!free) return undefined;
  // 走位时脚前没有地面就会站住：紧挨着往下一级的点跳过去，直接朝下面走
  const firm = ({ x, y, z }, ahead) => kind(x + Math.sign(b.x - a.x) * ahead, y - 1, z + Math.sign(b.z - a.z) * ahead).floor, out = [];
  for (let i = 2; i <= n * 2; i += 2) {
    const p = points[i], before = points[i - 1];
    if (firm(p, 0.35) && (before.y !== p.y || firm(before, 0.6))) out.push(p);
    else if (points[i - 2].y < p.y || !points.slice(i + 1, i + 3).some(({ y }) => y < p.y)) return undefined;
  }
  return out;
}
// 身子宽的要占两格宽：它能往哪几个斜角靠。台阶也算墙。open 问偏开这么多的那一格空不空
const CORNERS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const rooms = (open) => CORNERS.filter(([x, z]) => open(x, 0) && open(0, z) && open(x, z));
// 旁边有墙，就往空的那边让开一点
function lean(dim, step) {
  const free = rooms((dx, dz) => [0, 1].every((h) => kindAt(dim, shift(step, dx, h, dz)).open)), aside = (axis) => LEAN * Math.sign(free.reduce((sum, corner) => sum + corner[axis], 0));
  return { ...step, x: step.x + aside(0), z: step.z + aside(1) };
}
// 算出来的路线只走横竖，在坡上会拐直角。能斜着直走过去的几段都拉直
function* ease(dim, path, half, then) {
  const steps = half > 0.5 ? path.map((step) => lean(dim, step)) : path, out = [steps[0]];
  for (let i = 0; i < steps.length - 1;) {
    let on = 1, line;
    for (const far of REACH) if (i + far < steps.length && (line = stroll(dim, steps[i], steps[i + far], half))) { on = far; break; }
    out.push(...line ?? [steps[i + 1]]);
    i += on;
    yield;
  }
  then(out);
}

function plan(column, now) {
  const lead = column.units[0].mob, dim = lead.dimension;
  column.due = now + REPLAN;
  // 队里有身子宽的，就走宽敞的地方：身边每有一面墙，当作多走两步；会卡住的窄缝，尽量绕开
  const extraCost = column.units.some((unit) => unit.half > 0.5) ? (x, y, z, _, at) => {
    const open = (dx, dz) => at(x + dx, y, z + dz).open && at(x + dx, y + 1, z + dz).open;
    return SIDES.filter(([dx, dz]) => !open(dx, dz)).length * 0.5 + (rooms(open).length ? 0 : 10);
  } : undefined;
  const from = standing(dim, lead.location), to = cell(column.target.location);
  findPath({ dim, from, to, near: 3, extraCost }).then((path) => {
    column.lost = !path?.complete && !(path && distance(path.steps.at(-1), to) < distance(from, to) - 2); // 走了也不会更近
    if (!column.lost) system.runJob(ease(dim, path.steps, Math.max(...column.units.map((unit) => unit.half)) + 0.05, (steps) => follow(column, steps, now)));
  });
}
function follow(column, steps, now) {
  const units = column.units.filter((unit) => alive(unit.mob)), apart = units.filter((unit) => !unit.follow(steps));
  column.units = units.filter((unit) => !apart.includes(unit));
  column.led = true;
  for (const unit of column.units) unit.watch = () => (column.target.isValid ? column.target.getHeadLocation() : undefined);
  if (apart.length) split(column, apart, apart.length < units.length ? 0 : now + REPLAN); // 离这条路太远的，另走一条
}
const split = ({ target, until }, units, due) => columns.add({ units, target, until, due });

system.runInterval(() => {
  const now = system.currentTick;
  for (const column of columns) {
    const { target } = column;
    column.units = column.units.filter((unit) => {
      if (!alive(unit.mob)) return false;
      const near = !target.isValid || target.dimension.id !== unit.mob.dimension.id || distance(unit.mob.location, target.location) < column.until;
      if (near || (column.lost && (!unit.steps || unit.done))) { // 到了，或者再也走不近了
        unit.release();
        unit.boost = 1;
        marching.delete(unit.mob.id);
        return false;
      }
      unstick(unit);
      return true;
    });
    const off = column.led ? column.units.filter((unit) => !unit.steps) : []; // 从坡上掉下去的，马上另找路
    if (off.length) {
      column.units = column.units.filter((unit) => unit.steps);
      split(column, off, 0);
    }
    space(column.units);
    if (!column.units.length) columns.delete(column);
    else if (now >= column.due) plan(column, now);
  }
}, 10);

// 水里没有路线：脸朝着目标直着游，前面被挡住就往上绕，到了岸边一跃而上。离目标 until 格以内，或者在岸上站稳了，就停下
const STROKE = 0.16, DRIFT = 0.08, LEAP = 0.42, HOIST = 0.25; // 每刻往前游几格，往上往下最多几格，跃出水面的劲头，扒着岸往上攀几格
export function swim(mob, target, until) {
  marching.add(mob.id); // 路上不想别的，两处一起推它会甩出去
  during(mob, Infinity, () => {
    if (lying.has(mob.id)) return true;
    if (!target.isValid || distance(mob.location, target.location) < until) return false;
    const p = mob.location, t = target.location, far = flat(p, t) || 1, x = (t.x - p.x) / far, z = (t.z - p.z) / far, v = mob.getVelocity();
    const kind = (dx, dy, dz) => kindAt(mob.dimension, cell(shift(p, dx, dy, dz))), ahead = kind(x * 1.5, 0.3, z * 1.5);
    if (!mob.isInWater && mob.isOnGround && kind(0, -0.5, 0).floor) return false; // 蜘蛛贴在岸边也算着地，要整个上来
    let rise = ahead.liquid ? Math.max(-DRIFT, Math.min(DRIFT, (t.y - 1 - p.y) * 0.1)) : DRIFT;
    if (!mob.isInWater) rise = kind(x * 1.5, 0, z * 1.5).floor && kind(x * 1.5, 1, z * 1.5).open ? HOIST : v.y;
    else if (rise > 0 && !kind(0, 1.5, 0).liquid) { // 已经在水面下了
      if (!ahead.liquid && !kind(x, 2.9, z).open) return false; // 岸太高，让它自己找地方上去
      rise = ahead.liquid ? 0 : LEAP;
    }
    take(mob, 4);
    const pace = STROKE * steer(mob, x, z);
    mob.applyImpulse({ x: x * pace - v.x, y: rise - v.y, z: z * pace - v.z });
    return true;
  }, () => marching.delete(mob.id));
}
