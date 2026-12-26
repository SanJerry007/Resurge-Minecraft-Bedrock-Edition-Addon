// 行军：一群怪物沿同一条路走向目标，走近了就交还给原版 AI。
import { system } from '@minecraft/server';
import { alive } from './health.js';
import { marching } from './mind.js';
import { findPath } from './path.js';
import { SIDES, cell, center, distance } from './space.js';
import { drive, standing } from './walker.js';

const REPLAN = 100;
const WIDE = ['minecraft:ravager', 'minecraft:zombie_horse', 'minecraft:skeleton_horse', 'minecraft:spider', 'minecraft:slime'];
const columns = new Set();

// 走到离目标 until 格为止。pace 是全队统一的步速，一起到；写 0 就各走各的步子
export function march(mobs, target, { until = 14, pace = 0.42 } = {}) {
  const units = mobs.map((mob) => {
    const unit = drive(mob);
    marching.add(mob.id);
    if (pace) unit.boost = pace / (mob.getComponent('minecraft:movement')?.defaultValue ?? pace);
    if (WIDE.includes(mob.typeId)) unit.half = 0.8;
    return unit;
  });
  columns.add({ units, target, until, due: 0 });
}

// 卡在树中间两秒，就跨到路线的下一格
function unstick(unit) {
  const pos = unit.mob.location;
  unit.stuck = unit.steps && !unit.done && unit.spot && distance(pos, unit.spot) < 0.3 ? unit.stuck + 1 : 0;
  unit.spot = pos;
  if (unit.stuck < 4) return;
  unit.stuck = 0;
  unit.mob.teleport(center(unit.steps[Math.min(unit.at + 1, unit.end)]));
}

function plan(column, now) {
  const lead = column.units[0].mob, dim = lead.dimension;
  column.due = now + REPLAN;
  // 队里有身子宽的，就走宽敞的地方：身边每有一面墙，当作多走两步
  const extraCost = column.units.some((unit) => unit.half > 0.5)
    ? (x, y, z, _, at) => SIDES.reduce((cost, [dx, dz]) => cost + (at(x + dx, y + 1, z + dz).open ? 0 : 0.5), 0) : undefined;
  findPath({ dim, from: standing(dim, lead.location), to: cell(column.target.location), near: 3, extraCost }).then((path) => {
    column.lost = !path;
    if (!path) return;
    const units = column.units.filter((unit) => alive(unit.mob)), apart = units.filter((unit) => !unit.follow(path.steps));
    column.units = units.filter((unit) => !apart.includes(unit));
    for (const unit of column.units) unit.watch = () => (column.target.isValid ? column.target.getHeadLocation() : undefined);
    if (apart.length) columns.add({ ...column, units: apart, due: apart.length < units.length ? 0 : now + REPLAN }); // 离这条路太远的，另走一条
  });
}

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
    if (!column.units.length) columns.delete(column);
    else if (now >= column.due) plan(column, now);
  }
}, 10);
