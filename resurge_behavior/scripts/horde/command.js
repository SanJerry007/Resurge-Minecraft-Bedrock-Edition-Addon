// 指挥：组队、分方向、算路线、分工。
import { system, world } from '@minecraft/server';
import { bagCount } from '../core/bag.js';
import { kindAt } from '../core/blocks.js';
import { findPath } from '../core/path.js';
import { keyOf, takePosts, wallsOf } from '../core/posts.js';
import { canSee } from '../core/senses.js';
import { SIDES, cell, center, distance, flat, shift } from '../core/space.js';
import { isNearPath, standing } from '../core/walker.js';
import { DANGER, DIG, SQUAD, THINK, deaths, release, squads } from './state.js';

const STUCK = SQUAD.stuck_seconds * 20;
const HIT = 1.8; // 够得到目标的距离
const TOUCH = 2.5; // 看得见目标时，一步就能够到
const CLOSE = 4; // 到了这么近就直接冲
const REACH = 2; // 比它高出或者低下这么多就够不着
const SIGHT = 8; // 路通了，又看得见目标，这么远就开始冲
const MISS = SQUAD.miss_seconds * 20;
const ENOUGH = 3, FLURRY = 40; // 目标每秒最多挨两下。FLURRY 刻里有 ENOUGH 只打中过，差不多就到顶了
const STALL = 60; // 工程这么久没有一点进展就换条路线
const GAP = 2; // 突破口之间至少隔开的格数
const RUN_UP = 6; // 拿矛的要退开这么远，再冲过来
let nextSquad = 1;

// 人够就多开几路，每路至少 route_min 只；一支小队最多 size 只
export function assignSquads(dim, members, target, level) {
  const cap = SQUAD.size[level], routes = SQUAD.routes[level]; // 一路占一个方向：正面、背后、左、右，和 SIDES 的顺序一致
  const want = Math.max(Math.ceil(members.length / cap), Math.min(routes, Math.floor(members.length / SQUAD.route_min)));
  const share = Math.ceil(members.length / want), mine = [...squads.values()].filter((q) => q.target.id === target.id);
  for (const q of mine) q.count = 0;
  for (const s of members) if (s.squad?.target.id === target.id) s.squad.count++;
  mine.sort((a, b) => b.count - a.count);
  for (const q of mine.splice(want)) squads.delete(q.id); // 队伍太多，解散最小的
  for (const q of mine) Object.assign(q, { members: [], target, dim, level });

  let loose = [];
  for (const s of members) (mine.includes(s.squad) && s.squad.members.length <= share && s.squad.members.length < cap ? s.squad.members : loose).push(s);
  while (loose.length) {
    const s = loose.shift(), near = (a, b) => distance(a.pos, s.pos) - distance(b.pos, s.pos);
    let q = mine.length < want ? undefined : mine.filter((o) => o.members.length < cap).sort((a, b) => (a.members[0] && b.members[0] ? near(a.members[0], b.members[0]) : a.members.length - b.members.length))[0];
    if (!q) {
      const used = mine.map((o) => o.slot), slot = SIDES.findIndex((_, i) => i < routes && !used.includes(i));
      q = { id: nextSquad++, dim, target, level, members: [], slot: slot < 0 ? mine.length % routes : slot, best: Infinity, bestAt: system.currentTick, nextPlan: 0 };
      squads.set(q.id, q);
      mine.push(q);
      loose.sort(near);
      for (const m of loose.splice(0, share - 1)) { m.squad = q; q.members.push(m); }
    }
    s.squad = q;
    q.members.push(s);
  }
  // 总要有一支正面进攻
  if (!mine.some((q) => q.slot === 0)) {
    const lead = mine.filter((q) => q.members.length).sort((a, b) => distance(a.members[0].pos, target.pos) - distance(b.members[0].pos, target.pos))[0];
    lead.slot = 0;
    lead.plan = undefined;
  }
}

const mates = (q) => [...squads.values()].filter((o) => o.target.id === q.target.id);
export const rivalsOf = (q) => mates(q).filter((o) => o !== q && o.slot !== q.slot);
const recent = (tick) => system.currentTick - (tick ?? -MISS) < MISS;
// 正在打，或者站在远处看得见目标、扔得着，或者刚到跟前，或者隔着一点距离被打了：先放开它自己打
const fighting = (s) => recent(s.blow) || (s.throws && s.sees && s.dist > CLOSE) || (recent(s.close) && (s.dist < HIT || (s.sees && (s.dist < TOUCH || recent(s.hurt)))));
const helpless = (s) => s.dist <= CLOSE && !recent(s.blow) && !recent(s.close); // 就在跟前，却怎么也打不着
const hitting = (q) => mates(q).flatMap((o) => o.members.filter(fighting));

// 除了花的时间，还要避开：同伴死过的地方、已经有同伴在打的位置、别队的突破口、不归自己的方向
function routeCost(q, goal) {
  const near = deaths.filter((d) => d.dim === q.dim.id), taken = new Set(), now = system.currentTick, full = new Set(hitting(q).map((s) => keyOf(s.feet)));
  for (const o of rivalsOf(q)) for (const p of o.plan?.steps ?? []) {
    if (!p.dig.length && !p.place) continue;
    for (let x = -GAP; x <= GAP; x++) for (let z = -GAP; z <= GAP; z++) for (let y = -1; y <= 1; y++) taken.add(keyOf(shift(p, x, y, z)));
  }
  let side;
  if (q.slot && !(q.anySide > now)) {
    const front = mates(q).find((o) => o.slot === 0)?.members[0] ?? q.members[0];
    const len = flat(front.pos, goal) || 1, fx = (front.pos.x - goal.x) / len, fz = (front.pos.z - goal.z) / len, [a, b] = SIDES[q.slot];
    side = { x: fx * a - fz * b, z: fz * a + fx * b };
  }
  const dead = q.deadEnd?.until > now ? q.deadEnd : undefined;
  if (!near.length && !taken.size && !full.size && !side && !dead) return undefined;
  return (x, y, z, working) => {
    let cost = 0;
    for (const d of near) if (Math.hypot(d.x - x, d.y - y, d.z - z) <= DANGER.radius) cost += DANGER.cost;
    if (full.has(`${x},${y},${z}`) || (working && taken.has(`${x},${y},${z}`))) cost += SQUAD.spread_seconds;
    if (dead && x === dead.x && y === dead.y && z === dead.z) cost += SQUAD.spread_seconds;
    if (side) {
      const dx = x - goal.x, dz = z - goal.z, h = Math.hypot(dx, dz);
      if (h < 12 && (dx * side.x + dz * side.z) / (h || 1) < 0.5) {
        if (working ? h > 1 : h > 2 && h < 4) cost += SQUAD.spread_seconds;
        else cost += 0.3; // 绕大一点的弧线
      }
    }
    return cost;
  };
}

// 侧翼不追目标现在的位置，而是赶到它将要到的位置
function goalOf(q, level) {
  const { pos, speed } = q.target, t = SQUAD.intercept_seconds[level] * 20;
  if (q.slot && t && Math.hypot(speed.x, speed.z) > 0.05) {
    const ahead = standing(q.dim, { x: pos.x + speed.x * t, y: pos.y, z: pos.z + speed.z * t });
    if (kindAt(q.dim, ahead).open && kindAt(q.dim, shift(ahead, 0, -1, 0)).floor) return ahead;
  }
  return standing(q.dim, pos);
}

// crew 是要走这条路的队员，lead 是带头的
function requestPlan(q, lead, crew, work, level) {
  const able = work ? crew.filter((s) => s.able) : [], hands = Math.min(DIG.workers, SQUAD.engineers[level], able.length);
  const strong = able.reduce((a, s) => (s.tier.max_hardness > a.tier.max_hardness ? s : a), lead), goal = goalOf(q, level), at = { ...q.target.pos };
  q.planning = true;
  findPath({
    dim: q.dim, from: lead.feet, to: goal, beside: true, alone: crew.length < 2, fall: SQUAD.drop, extraCost: routeCost(q, goal),
    icy: q.members.some((s) => s.icy),
    ...(work && {
      maxHardness: strong.tier.max_hardness, digSpeed: strong.tier.dig_speed * hands,
      placeSeconds: strong.tier.place_seconds, blocks: able.reduce((n, s) => n + bagCount(s.bag), 0),
    }),
  }).then((found) => {
    const t = system.currentTick;
    q.planning = false;
    q.nextPlan = t + 40;
    if (q.slot && !found?.complete) { q.anySide = t + 200; return; } // 这一侧进不去，改成哪边快走哪边
    // 自己找不到完整的路，别队找到了，就跟着别队走
    const open = !found?.complete && rivalsOf(q).find((o) => o.plan?.complete)?.plan;
    if (open) { q.plan = open; return; }
    if (!found) { q.nextPlan = q.giveUp = t + 60; return; }
    const keep = new Set(found.steps.flatMap((p) => [keyOf(shift(p, 0, -1, 0)), ...(p.place ? [keyOf(p.place)] : [])]));
    q.plan = { steps: found.steps, complete: found.complete, target: at, frontier: 0, keep, at: t, busyAt: t, left: Infinity };
    q.poised = q.holdSince = undefined;
  });
}

// 从 at 起有没有一面能一步步退开，够拿矛的助跑
const hasRoom = (dim, at) => SIDES.some(([a, b]) => {
  let c = at;
  for (let i = 0; i < RUN_UP && c; i++) {
    c = [0, 1, -1].map((y) => shift(c, a, y, b)).find((n) => kindAt(dim, n).open && kindAt(dim, shift(n, 0, 1, 0)).open && kindAt(dim, shift(n, 0, -1, 0)).floor);
  }
  return !!c;
});

// 踩在目标头上时，脚下是目标，不是地面
function footing(dim, pos, target) {
  const at = cell(pos), t = cell(target);
  return at.x === t.x && at.z === t.z && pos.y - target.y > 1 && pos.y - target.y < 3 ? at : standing(dim, pos);
}

const isReady = (dim, step) => step.dig.every((c) => kindAt(dim, c).open) && (!step.place || kindAt(dim, step.place).floor);

// 看清每只现在的处境。别队算路线时也要用，所以先全都看完，再一队一队下命令
export function survey(q, now) {
  const { dim, target, members } = q;
  if (!q.spot || distance(q.spot, target.pos) > 1.5) { q.spot = { ...target.pos }; q.spotAt = now; } // 目标在跑就重新计时
  for (const s of members) {
    s.dist = distance(s.pos, target.pos);
    s.feet = footing(dim, s.pos, target.pos);
    s.close = s.dist <= CLOSE && Math.abs(target.pos.y - s.feet.y) < REACH ? Math.max(s.close ?? now, q.spotAt) : undefined; // 从什么时候起就在跟前
    s.sees = (s.dist < SIGHT || s.icy || s.throws) && canSee(s.mob, target.entity);
  }
}

export function command(q, now) {
  const { dim, target, members, level } = q;
  const nearest = (list) => list.reduce((a, s) => (a && a.dist <= s.dist ? a : s), undefined);
  if (nearest(members).dist < SIGHT) {
    const room = hasRoom(dim, standing(dim, target.pos));
    for (const s of members) if (s.lunges && s.room !== room) {
      s.room = room;
      s.mob.triggerEvent(room ? 'resurge:lunge' : 'resurge:stab'); // 站不开的地方退不得，贴上去捅
    }
  }
  // 有人已经打上了，就换掉队的里面最近的一只带路，把剩下的也带过去。洞口太窄挤不进去的，另开一个口
  const contact = members.some(fighting), behind = members.filter((s) => s.free && !fighting(s) && (s.dist > CLOSE || helpless(s)));
  if (nearest(members).dist <= CLOSE && mates(q).flatMap((o) => o.members).filter((s) => now - s.blow < FLURRY).length >= ENOUGH) q.enoughAt = now;
  const enough = now - q.enoughAt < FLURRY; // 后面的等着补位就行，不用一会儿动手一会儿又停下
  if (q.contact !== contact) q.best = Infinity;
  q.contact = contact;
  if (enough || (contact && !behind.length)) { // 都打上了，各打各的。没修完的路留着，有谁够不着了再接着修
    if (q.plan?.frontier < q.plan?.steps.length) q.plan.busyAt = now; else q.plan = undefined;
    q.canWork = false;
    for (const s of members) { s.role = 'charger'; release(s); }
    return;
  }
  const crew = contact ? behind : members, lead = nearest(crew);
  // 目标在跑、或者正在接近，都不算卡住
  if (lead.dist < q.best - 0.5 || !q.anchor || distance(q.anchor, target.pos) > 1.5) {
    q.best = lead.dist;
    q.bestAt = now;
    q.anchor = { ...target.pos };
  }
  const walked = now - (q.plan?.doneAt ?? now) > 60; // 路走完了还没碰到目标，重新算
  if (walked) q.nextPlan = now;
  if (q.plan && (walked || distance(q.plan.target, target.pos) > 4 || now - q.plan.at > 1200)) q.plan = undefined;

  const canWork = world.gameRules.mobGriefing, builder = nearest(crew.filter((s) => s.able));
  const stuck = now - q.bestAt >= STUCK || now - (q.edgeAt ?? -99) < THINK * 2;
  q.canWork = canWork && !!builder;
  const wing = q.slot > 0 && !(q.anySide > now), scout = builder ?? crew.find((s) => s.free);
  if (!q.plan && !q.planning && now >= q.nextPlan && (wing && lead.dist > CLOSE ? scout : q.canWork && stuck)) {
    // 同一方向的小队共用一条路线
    const peers = mates(q).filter((o) => o !== q && o.slot === q.slot);
    const shared = peers.find((o) => o.plan && distance(o.plan.target, target.pos) <= 4 && isNearPath(o.plan.steps, lead.pos));
    if (shared) q.plan = shared.plan;
    else if (!peers.some((o) => o.planning)) requestPlan(q, scout, crew, q.canWork, level);
  }

  let frontier = 0, places = 0;
  const steps = q.plan?.steps ?? [];
  if (q.plan) {
    while (frontier < steps.length && isReady(dim, steps[frontier])) frontier++;
    if (frontier !== q.plan.frontier) { q.plan.busyAt = now; q.plan.left = Infinity; }
    q.plan.frontier = frontier;
    if (frontier < steps.length) q.plan.doneAt = undefined;
    else if (!q.plan.doneAt) { // 刚打通，跟前的几只也重新计时，先让它们自己打
      q.plan.doneAt = q.spotAt = now;
      for (const s of members) s.close &&= now;
    }
    for (const p of steps) if (p.place && !kindAt(dim, p.place).floor) places++;
  }
  // 柱子垫起来以后，下面的就上不去了。要走这条路的一只都不在上面，就另算一条
  const tall = steps.slice(0, frontier).findLastIndex((p) => p.pillar);
  if (tall >= 0 && !crew.some((s) => steps.slice(tall, frontier).some((p) => flat(s.pos, center(p)) < 1 && s.pos.y > p.y - 0.6))) {
    q.plan = undefined;
    q.nextPlan = now;
    return;
  }
  const working = frontier < steps.length && q.canWork;

  // 工兵：离工地近、背包里有货的优先，正在干的不轻易换，走不过去的排在最后
  const site = steps[Math.max(0, frontier - 1)], needHard = working ? hardest(dim, steps[frontier]) : -1;
  const ranked = working ? crew.filter((s) => s.able && s.tier.max_hardness >= needHard)
    .map((s) => ({ s, cost: distance(s.pos, center(site)) - Math.min(bagCount(s.bag), 8) * 0.3 - (s.role === 'engineer' ? 3 : 0) - (s === q.head ? 1 : 0) + (s.dry > now || s.walker.lost(steps) ? 20 : 0) }))
    .sort((a, b) => a.cost - b.cost).slice(0, SQUAD.engineers[level]).map((r) => r.s) : [];
  const stock = members.reduce((n, s) => n + bagCount(s.bag), 0);
  // 没人能走近工地，也没人在干活：这条路废了，下次绕开这一格
  if (working) {
    const left = Math.min(...ranked.map((s) => distance(s.pos, center(site))));
    if (left < q.plan.left - 0.3) { q.plan.left = left; q.plan.busyAt = now; }
    if (now - q.plan.busyAt > STALL) {
      q.deadEnd = { ...steps[frontier], until: now + 400 };
      q.plan = undefined;
      q.nextPlan = now;
      for (const s of members) release(s);
      return;
    }
  }

  q.lastWork = steps.findLastIndex((p) => !isReady(dim, p));

  const workers = ranked.slice(0, working && wallsOf(dim, steps[frontier]).length ? undefined : 1); // 挖可以一起挖，放只要一只
  [q.head] = workers;
  const tower = steps.findIndex((p) => p.pillar), bridged = steps.some((p) => p.place), waiting = [], away = (s) => s.trip?.steps.length;
  for (const s of members) {
    s.role = workers.includes(s) ? 'engineer' : working && places > stock && s.able && crew.includes(s) ? 'hauler' : 'charger';
    if (s.role !== 'charger' && away(s)) {
      s.post = undefined;
      s.walker.follow(s.trip.steps);
    } else if (s.role === 'engineer') continue;
    else if (!s.free || (s.dist < (working || bridged ? TOUCH : s.sees ? SIGHT : CLOSE) && !helpless(s))) release(s); // 到跟前了，放开它自己打。桥窄，过完再放
    else if (!q.plan) { if (!q.planning) release(s); } // 新的路线马上就有，先照旧的走，不用放开又收回来
    else if (working && s.icy && s.sees) release(s); // 看得见就扔冰球，不用干等
    else if (working || tower >= 0) waiting.push(s);
    else if (distance(s.pos, center(steps.at(-1))) < 1) { // 走到头了
      if (distance(steps.at(-1), target.pos) > CLOSE) q.plan.doneAt = 0; else release(s); // 目标没往这边来，就站在这里等新的路线
    } else {
      s.post = undefined;
      s.walker.follow(steps);
    }
  }
  const last = Math.min(working ? frontier - 2 : steps.length - 1, tower < 0 ? Infinity : tower - 1); // 其余的跟在后面，不进只能站一只的柱子
  if (q.plan) {
    const rivals = mates(q).filter((o) => o !== q), hands = workers.filter((s) => !away(s)), front = keyOf(site);
    if (working && rivals.some((o) => o.members.includes(o.head) && o.head.post === front)) { // 别队的已经站在那里动手了，能一起挖就到旁边帮忙，不能就等着
      if (wallsOf(dim, steps[frontier]).length) hands.unshift(undefined); else waiting.push(...hands.splice(0));
    }
    const held = [...rivals.flatMap((o) => o.members.map((s) => s.post)), ...hitting(q).map((s) => keyOf(s.feet))];
    takePosts(q, hands, waiting, last, held).forEach(release);
  }
  for (const s of members) s.walker.watch = s.gaze;
}

function hardest(dim, step) {
  return Math.max(-1, ...step.dig.map((c) => kindAt(dim, c).dig?.hardness ?? -1));
}
