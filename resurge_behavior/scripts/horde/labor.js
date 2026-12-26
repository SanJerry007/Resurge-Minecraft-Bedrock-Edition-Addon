// 干活：挖、铺、垫、备料、互相接济。
import { system } from '@minecraft/server';
import { bagCount, giveBlocks, putInBag } from '../core/bag.js';
import { center, distance, hardnessOf, kindAt, materialOf, shift } from '../core/blocks.js';
import { digBlock } from '../core/dig.js';
import { findPath } from '../core/path.js';
import { placeBlock } from '../core/place.js';
import { flat } from '../core/senses.js';
import { arrived, hold, standing } from '../core/walker.js';
import { rivalsOf } from './command.js';
import { DIG, SQUAD, THINK, WORK, keyOf, release } from './state.js';

const DEEP = 5; // 比寻路愿意跳的高度更深，就在边缘停下

// 附近能挖来当建材的方块，不挖自己脚下和 keep 里的格子
function findMaterial(dim, feet, maxHardness, keep) {
  let best, bestCost = Infinity;
  const r = DIG.gather_range;
  for (let y = -1; y <= 2; y++) for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) {
    if (y < 0 && !x && !z) continue;
    const c = shift(feet, x, y, z), kind = kindAt(dim, c);
    if (!kind.dig || kind.dig.hardness > maxHardness || keep.has(`${c.x},${c.y},${c.z}`)) continue;
    if (!kindAt(dim, shift(c, 0, 1, 0)).open && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => kindAt(dim, shift(c, a, 0, b)).open)) continue;
    const cost = kind.dig.seconds + Math.hypot(x, y, z) / 2 + (y < 0 ? 0.5 : 0);
    if (cost < bestCost && materialOf(dim.getBlock(c).typeId)) { best = c; bestCost = cost; }
  }
  return best;
}

// 没有跟着路线的生物冲向深渊时，先在边缘停住，等小队拿出办法
export function guardEdge(s, now) {
  const q = s.squad, { mob } = s;
  if (!q?.canWork || q.giveUp > now || !s.able || !mob.isOnGround) return;
  const pos = mob.location, t = q.target.pos, dim = mob.dimension, feet = standing(dim, pos);
  if (t.y - pos.y < 1 - DEEP) return;
  const steps = [[Math.sign(t.x - pos.x), 0, Math.abs(t.x - pos.x)], [0, Math.sign(t.z - pos.z), Math.abs(t.z - pos.z)]].sort((a, b) => b[2] - a[2]);
  for (const [x, z, size] of steps) {
    if (size < 0.8) continue;
    const front = shift(feet, x, 0, z);
    if (!kindAt(dim, front).open) continue;
    for (let d = 1; d <= DEEP; d++) if (!kindAt(dim, shift(front, 0, -d, 0)).open) return;
    q.edgeAt = now;
    hold(s.mob, WORK * 3);
    return;
  }
}

const reaches = (s, c) => distance({ ...s.pos, y: s.pos.y + 1 }, { x: c.x + 0.5, y: c.y + 0.5, z: c.z + 0.5 }) <= DIG.reach;

// 只差最后一块时先别挖穿，等其他几路也就位，一起破墙
function waitForOthers(q, now) {
  const limit = SQUAD.sync_seconds[q.level] * 20;
  q.poised = now;
  if (!limit || !rivalsOf(q).some((o) => o.canWork && o.plan && o.lastWork >= 0 && !(now - o.poised < THINK))) return false;
  q.holdSince ??= now;
  return now - q.holdSince < limit;
}

function dig(s, target, now, hold = false) {
  if (s.squad.plan) s.squad.plan.busyAt = now;
  s.mob.lookAt({ x: target.x + 0.5, y: target.y + 0.5, z: target.z + 0.5 });
  return digBlock(s.mob, { bag: s.bag, bagSize: s.bagSize, speed: s.tier.dig_speed * (s.hunt > now ? DIG.hunt_speed : 1), target, ticks: WORK, hold });
}

// 就近挖一块材料，够不着就先走过去。附近没有可挖的返回 false
export function gather(s, now) {
  const dim = s.mob.dimension;
  if (s.quarry && !kindAt(dim, s.quarry).dig) s.quarry = s.trip = undefined;
  if (!s.quarry && now >= (s.nextLook ?? 0)) {
    s.nextLook = now + 20;
    const keep = new Set(s.squad.plan?.keep);
    for (const m of s.squad.members) keep.add(keyOf(shift(m.feet, 0, -1, 0)));
    s.quarry = findMaterial(dim, standing(dim, s.pos), s.tier.max_hardness, keep);
    s.barren = !s.quarry;
  }
  if (!s.quarry) return false;
  if (reaches(s, s.quarry)) dig(s, s.quarry, now);
  else if (!s.trip) {
    const { quarry } = s;
    s.trip = { steps: [] };
    findPath({ dim, from: standing(dim, s.pos), to: quarry, near: 2 }).then((found) => {
      if (s.quarry !== quarry) return;
      if (found?.complete) s.trip = { steps: found.steps };
      else { s.quarry = s.trip = undefined; s.nextLook = system.currentTick + 100; }
    });
  }
  return true;
}

function abandon(q, now) {
  q.plan = undefined;
  q.nextPlan = q.giveUp = now + 200;
  for (const m of q.members) release(m);
}

function supply(s, now) {
  const giver = s.squad.members.filter((m) => m !== s && m.mob.isValid && bagCount(m.bag) > (m.role === 'engineer' ? 2 : 0) && distance(m.pos, s.pos) <= SQUAD.share_range)
    .sort((a, b) => bagCount(b.bag) - bagCount(a.bag))[0];
  if (giver) {
    giveBlocks(giver.mob, giver.bag, s.mob, s.bag, 4);
    s.mob.dimension.playSound('random.pop', s.pos);
  } else if (!gather(s, now) && s.barren) {
    s.dry = now + 100; // 身边什么都没有，换一只来
    if (s.squad.members.every((m) => !m.able || m.dry > now)) abandon(s.squad, now);
  }
}

// 放一块背包里最硬的方块，不容易被玩家挖断
function put(s, target) {
  const type = Object.keys(s.bag).sort((a, b) => hardnessOf.get(b) - hardnessOf.get(a))[0];
  if (!type || !placeBlock(s.mob.dimension, target, type, { by: s.mob })) return false;
  putInBag(s.mob, s.bag, type, -1);
  if (s.squad.plan) s.squad.plan.busyAt = system.currentTick;
  return true;
}

export function build(s, now) {
  const plan = s.squad.plan, step = plan?.steps[plan.frontier], dim = s.mob.dimension;
  if (!step || !s.walker.done || s.jump) return;
  const walls = step.dig.filter((c) => !kindAt(dim, c).open);
  if (walls.length) {
    const last = walls.length === 1 && s.squad.lastWork === plan.frontier && !step.place;
    if (reaches(s, walls[0])) dig(s, walls[0], now, last && waitForOthers(s.squad, now));
    return;
  }
  if (!step.place || kindAt(dim, step.place).floor) { plan.frontier++; s.walker.end = Math.max(s.walker.end, plan.frontier - 1); return; }
  // 动工前先就近把方块备够，免得铺到半路断货
  if (!plan.stocked) {
    const need = plan.steps.filter((p) => p.place && !kindAt(dim, p.place).floor).length;
    const have = s.squad.members.reduce((n, m) => n + bagCount(m.bag), 0);
    if (have < need && bagCount(s.bag) < s.bagSize) {
      if (!gather(s, now) && s.barren && !s.squad.members.some((m) => m.quarry)) abandon(s.squad, now); // 附近没有材料，过不去
      return;
    }
    plan.stocked = true;
    s.trip = s.quarry = undefined;
  }
  if (!bagCount(s.bag)) return supply(s, now);
  const here = plan.steps[Math.max(0, plan.frontier - 1)];
  if (now < s.ready) return;
  if (step.pillar) {
    if (flat(s.pos, center(here)) > 0.4 || s.pos.y < here.y - 0.1) return;
    s.jump = { base: step.place, until: now + 20 };
    // 僵尸会贴着柱子悬空，所以不看有没有落地，直接给足起跳速度
    s.mob.applyImpulse({ x: 0, y: 0.46 - s.mob.getVelocity().y, z: 0 });
    s.ready = now + s.tier.place_seconds * 20;
  } else if (arrived(s.pos, here) && put(s, step.place)) s.ready = now + s.tier.place_seconds * 20;
}

// 跳到一格高时把方块垫到脚下
export function finishJump(s, now) {
  const pos = s.mob.location, aim = center(s.jump.base), v = s.mob.getVelocity();
  s.pos = pos;
  s.mob.applyImpulse({ x: (aim.x - pos.x) * 0.3 - v.x, y: 0, z: (aim.z - pos.z) * 0.3 - v.z });
  const up = pos.y >= s.jump.base.y + 1;
  if (up) put(s, s.jump.base);
  if (up || now > s.jump.until) s.jump = undefined;
}
