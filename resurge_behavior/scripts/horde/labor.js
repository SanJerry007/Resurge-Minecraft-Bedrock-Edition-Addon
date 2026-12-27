// 干活：挖、铺、垫、备料、互相接济。
import { system } from '@minecraft/server';
import { bagCount, giveBlocks, putInBag } from '../core/bag.js';
import { hardnessOf, kindAt, materialOf } from '../core/blocks.js';
import { face, isBusy, work } from '../core/body.js';
import { chop } from '../core/dig.js';
import { findPath } from '../core/path.js';
import { blockers, placeBlock } from '../core/place.js';
import { keyOf, reaches, wallsOf } from '../core/posts.js';
import { SIDES, center, distance, shift } from '../core/space.js';
import { arrived, hold, standing } from '../core/walker.js';
import { rivalsOf } from './command.js';
import { DIG, SQUAD, THINK, WORK, release } from './state.js';

const HOP = 0.5; // 原地跳起来，三刻以后离地将近一格，方块正好垫进去
const DEEP = 5; // 前面有这么深，就先在边缘停下，等小队决定跳下去、绕路还是铺路

// 附近能挖来当建材的方块，不挖自己脚下和 keep 里的格子
function findMaterial(dim, feet, maxHardness, keep) {
  let best, bestCost = Infinity;
  const r = DIG.gather_range;
  for (let y = -1; y <= 2; y++) for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) {
    if (y < 0 && !x && !z) continue;
    const c = shift(feet, x, y, z), kind = kindAt(dim, c);
    if (!kind.dig || kind.dig.hardness > maxHardness || keep.has(`${c.x},${c.y},${c.z}`)) continue;
    if (!kindAt(dim, shift(c, 0, 1, 0)).open && !SIDES.some(([a, b]) => kindAt(dim, shift(c, a, 0, b)).open)) continue;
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
    hold(mob, WORK * 3);
    if (q.target.entity.isValid) face(mob, q.target.entity.getHeadLocation());
    return;
  }
}

// 只差最后一块时先别挖穿，等其他几路也就位，一起破墙
function waitForOthers(q, now) {
  const limit = SQUAD.sync_seconds[q.level] * 20;
  q.poised = now;
  if (!limit || !rivalsOf(q).some((o) => o.canWork && o.plan && o.lastWork >= 0 && !(now - o.poised < THINK))) return false;
  q.holdSince ??= now;
  return now - q.holdSince < limit;
}

function dig(s, target, now, wait = false) {
  if (s.squad.plan) s.squad.plan.busyAt = now;
  chop(s.mob, { bag: s.bag, bagSize: s.bagSize, speed: s.tier.dig_speed * (s.hunt > now ? DIG.hunt_speed : 1), target, hold: wait });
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
  if (reaches(s.pos, s.quarry)) dig(s, s.quarry, now);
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

// 没有方块了：和旁边有方块的同伴面对面，递过来几块。身边谁也没有就自己去挖
function supply(s, now) {
  const { mob, pos, squad } = s;
  const giver = squad.members.filter((m) => m !== s && m.mob.isValid && bagCount(m.bag) > (m.role === 'engineer' ? 2 : 0) && distance(m.pos, pos) <= SQUAD.share_range)
    .sort((a, b) => distance(a.pos, pos) - distance(b.pos, pos))[0];
  if (giver) {
    if (isBusy(giver.mob)) return;
    work(mob, giver.mob.getHeadLocation(), 'give', () => {});
    work(giver.mob, mob.getHeadLocation(), 'give', () => {
      if (!mob.isValid) return;
      giveBlocks(giver.mob, giver.bag, mob, s.bag, 4);
      mob.dimension.playSound('random.pop', mob.location);
    });
  } else if (!gather(s, now) && s.barren) {
    s.dry = now + 100; // 身边什么都没有，换一只来
    if (squad.members.every((m) => !m.able || m.dry > now)) abandon(squad, now);
  }
}

// 占着一格的同伴能不能跳起来让开：站得不比它低，头顶上也有地方
function hops({ dimension, location }, target) {
  const c = standing(dimension, location);
  return c.y >= target.y && kindAt(dimension, shift(c, 0, 2, 0)).open;
}

// 放一块背包里最硬的方块，不容易被玩家挖断。jump 为真时先跳起来，趁身子在半空垫到脚下。同伴占着那一格，就一起跳，跳不开就等它走
function put(s, target, now, jump) {
  const { mob, bag, squad } = s, crowd = () => blockers(mob.dimension, target, mob);
  if (crowd().some((e) => e.typeId === 'minecraft:player' || !hops(e, target))) return;
  s.ready = now + s.tier.place_seconds * 20;
  work(mob, center(target, 0.5), 'place', () => {
    const [type] = Object.keys(bag).sort((a, b) => hardnessOf.get(b) - hardnessOf.get(a));
    if ((jump && mob.location.y < target.y + 0.95) || !placeBlock(mob.dimension, target, type, { by: mob })) return;
    putInBag(mob, bag, type, -1);
    if (squad.plan) squad.plan.busyAt = system.currentTick;
  }, () => {
    for (const e of crowd()) if (e.isOnGround) e.applyImpulse({ x: 0, y: HOP, z: 0 });
    if (!jump) return;
    const { x, z } = mob.location, aim = center(target), v = mob.getVelocity();
    mob.applyImpulse({ x: (aim.x - x) / 6 - v.x, y: HOP, z: (aim.z - z) / 6 - v.z }); // 落地时正好在格子中间
  });
}

export function build(s, now) {
  const plan = s.squad.plan, step = plan?.steps[plan.frontier], dim = s.mob.dimension;
  if (!step) return;
  const here = plan.steps[Math.max(0, plan.frontier - 1)], atFront = arrived(s.pos, here);
  if (!atFront && !s.walker.settled) return;
  const walls = wallsOf(dim, step);
  if (walls.length) {
    const last = walls.length === 1 && s.squad.lastWork === plan.frontier && !step.place;
    if (reaches(s.pos, walls[0])) dig(s, walls[0], now, last && waitForOthers(s.squad, now));
    return;
  }
  if (!step.place || kindAt(dim, step.place).floor) {
    plan.frontier++;
    if (plan.frontier === plan.steps.length) release(s); // 打通了，马上冲进去
    else if (s.walker.steps === plan.steps && !s.walker.post) s.walker.end = Math.max(s.walker.end, plan.frontier - 1); // 去拿材料的路上，走的是另一条路
    return;
  }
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
  if (!bagCount(s.bag)) supply(s, now);
  else if (atFront && now >= s.ready && (!step.pillar || s.mob.isOnGround)) put(s, step.place, now, step.pillar);
}
