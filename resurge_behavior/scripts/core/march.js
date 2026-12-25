// 行军：一群怪物沿同一条路走向目标，走近了就交还给原版 AI。
import { system } from '@minecraft/server';
import { cell, distance } from './blocks.js';
import { marching } from './mind.js';
import { findPath } from './path.js';
import { drive, standing } from './walker.js';

const REPLAN = 100;
const PACE = 0.42; // 全队统一的步速，一起到
const columns = new Set();

export function march(mobs, target, until = 14) {
  const units = mobs.map((mob) => {
    const unit = drive(mob);
    marching.add(mob.id);
    unit.boost = PACE / (mob.getComponent('minecraft:movement')?.defaultValue ?? PACE);
    return unit;
  });
  columns.add({ units, target, until, due: 0 });
}

function plan(column, now) {
  const lead = column.units[0].mob, dim = lead.dimension;
  column.due = now + REPLAN;
  findPath({ dim, from: standing(dim, lead.location), to: cell(column.target.location), near: 3 }).then((path) => {
    if (path) for (const unit of column.units) if (unit.mob.isValid) unit.follow(path.steps);
  });
}

system.runInterval(() => {
  const now = system.currentTick;
  for (const column of columns) {
    const { target } = column;
    column.units = column.units.filter((unit) => {
      if (!unit.mob.isValid) return false;
      const near = !target.isValid || target.dimension.id !== unit.mob.dimension.id || distance(unit.mob.location, target.location) < column.until;
      if (near) {
        unit.release();
        unit.boost = 1;
        marching.delete(unit.mob.id);
      }
      return !near;
    });
    if (!column.units.length) columns.delete(column);
    else if (now >= column.due) plan(column, now);
  }
}, 10);
