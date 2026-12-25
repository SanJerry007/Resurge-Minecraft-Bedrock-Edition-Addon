// 独自开路：看不见目标时找一条能走、能挖的路，挖通了继续走。每次思考调用一次。
import { system } from '@minecraft/server';
import { center, distance, kindAt } from './blocks.js';
import { digBlock } from './dig.js';
import { memoryOf } from './mind.js';
import { findPath } from './path.js';
import { drive, standing } from './walker.js';

const REPLAN = 160, RETRY = 80, REACH = 3.2;

// only 限定能挖的种类，例如 'wood' 只挖斧头能砍的方块
export function breach(mob, target, now, { maxHardness, digSpeed, only }) {
  const dim = mob.dimension, own = memoryOf(mob), job = own.breach;
  if (job?.planning) return;
  if (!job || now >= job.due || distance(job.goal, target.location) > 4) {
    const next = own.breach = { planning: true, goal: target.location };
    findPath({ dim, from: standing(dim, mob.location), to: standing(dim, target.location), maxHardness, digSpeed, only }).then((path) => {
      next.planning = false;
      next.steps = path?.steps;
      next.due = system.currentTick + (path ? REPLAN : RETRY);
    });
    return;
  }
  if (!job.steps) return;
  const { steps } = job, shut = (c) => !kindAt(dim, c).open, walker = drive(mob);
  let next = 0;
  while (next < steps.length && !steps[next].dig.some(shut)) next++;
  walker.follow(steps, Math.max(0, next - 1));
  const wall = next < steps.length && walker.done && steps[next].dig.find(shut);
  if (!wall || distance(mob.getHeadLocation(), center(wall)) > REACH) return;
  job.due = now + REPLAN;
  mob.lookAt({ x: wall.x + 0.5, y: wall.y + 0.5, z: wall.z + 0.5 });
  digBlock(mob, { speed: digSpeed, target: wall, ticks: 10 });
}

export function endBreach(mob) {
  const own = memoryOf(mob);
  if (!own.breach) return;
  own.breach = undefined;
  drive(mob).release();
}
