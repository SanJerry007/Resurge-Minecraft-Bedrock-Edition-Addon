// 独自开路：看不见目标时找一条能走、能挖的路，挖通了继续走。每次思考调用一次。几只挖到一处，就各站各的位子，够不着的在后面排着。
import { system } from '@minecraft/server';
import { kindAt } from './blocks.js';
import { chop } from './dig.js';
import { alive } from './health.js';
import { memoryOf } from './mind.js';
import { findPath } from './path.js';
import { keyOf, reaches, takePosts } from './posts.js';
import { center, distance } from './space.js';
import { drive, standing } from './walker.js';

const REPLAN = 160, RETRY = 80;
let beat = 0;
const crew = new Map(); // 正在开路的生物 id -> { walker, pos, feet, post, seen }，seen 是上次思考的时间

// 站到自己的位子上：离得最近的站到墙跟前，别的站到旁边
function stand(s, dim, steps, next) {
  for (const [id, { seen }] of crew) if (s.seen - seen > 20) crew.delete(id); // 死了，或者不挖了
  const others = [...crew.values()].filter((o) => o !== s), front = steps[Math.max(0, next - 1)], off = ({ pos }) => distance(pos, center(front));
  const led = others.some((o) => o.post === keyOf(front) && off(o) <= off(s));
  if (takePosts({ dim, plan: { steps, frontier: next } }, led ? [undefined, s] : [s], [], next - 2, others.map((o) => o.post)).length) s.walker.release();
  crew.set(s.walker.mob.id, s);
}

// 门劈开一半，另一半也就没了，所以只算一半的工夫，不然他会绕开门去劈旁边的墙
const door = (dim, speed) => (x, y, z, changed) => (changed && dim.getBlock({ x, y, z })?.typeId.endsWith('_door') ? -kindAt(dim, { x, y, z }).dig.seconds / speed : 0);

// only 限定能挖的种类，例如 'wood' 只挖斧头能砍的方块
export function breach(mob, target, now, { maxHardness, digSpeed, only }) {
  const dim = mob.dimension, own = memoryOf(mob), job = own.breach, feet = standing(dim, mob.location);
  if (job?.planning) return;
  if (!job || now >= job.due || distance(job.goal, target.location) > 4) {
    const next = own.breach = { planning: true, goal: target.location };
    findPath({ dim, from: feet, to: standing(dim, target.location), maxHardness, digSpeed, only, extraCost: door(dim, digSpeed) }).then((path) => {
      next.planning = false;
      next.steps = path?.steps;
      next.due = system.currentTick + (path ? REPLAN : RETRY);
    });
    return;
  }
  if (!job.steps) return;
  const { steps } = job, shut = (c) => !kindAt(dim, c).open, walker = drive(mob), next = steps.findIndex((step) => step.dig.some(shut)), wall = steps[next]?.dig.find(shut);
  if (wall) stand(Object.assign(crew.get(mob.id) ?? { walker }, { pos: mob.location, feet, seen: now }), dim, steps, next);
  else walker.follow(steps);
  walker.watch = () => (wall ? center(wall, 0.5) : target.isValid ? target.getHeadLocation() : undefined);
  if (!wall || !walker.settled || !reaches(mob.location, wall)) return;
  job.due = now + REPLAN;
  own.beat ??= beat = (beat + 3) % 10; // 几只一起劈，各有各的节拍
  system.runTimeout(() => { if (alive(mob) && own.breach === job) chop(mob, { speed: digSpeed, target: wall }); }, own.beat);
}

export function endBreach(mob) {
  const own = memoryOf(mob);
  if (!own.breach) return;
  own.breach = undefined;
  crew.delete(mob.id);
  drive(mob).release();
}
