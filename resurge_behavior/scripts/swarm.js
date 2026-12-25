// 蜂群：追同一个目标的僵尸分成几支小队围攻。每支小队走不通时算一条最省时间的路线，再分工。
//   第一支小队正面进攻，其余的分到背后和两侧，避开别队的突破口，约好同时破墙，并预判目标往哪跑
//   工兵(engineer)  按路线挖开、铺路、垫高
//   运输(hauler)    方块不够时在手边挖材料，交给附近的工兵
//   突击(charger)   有路就交给原版 AI 直接冲，路线打通的部分跟着走
import { world, system } from '@minecraft/server';
import CONFIG from './config.js';
import { kindAt, cell, shift, distance, center } from './blocks.js';
import { moonLevel, openBag, bagCount, giveBlocks, dropBag, digBlock, placeBlock, findMaterial } from './work.js';
import { findPath } from './path.js';

const { mobs: MOBS, tiers: TIERS, squad: SQUAD, danger: DANGER, dig: DIG } = CONFIG;
const THINK = SQUAD.think_seconds * 20;
const STUCK = SQUAD.stuck_seconds * 20;
const WORK = 2; // 每 2 刻干一次活
const DEEP = 5; // 比寻路愿意跳的高度更深，就在边缘停下
const JOIN = 8; // 离路线这么近才跟着走
const LOOK = 6; // 最多往前看几格，用来拉直路线
const HIT = 1.8; // 够得到目标的距离
const CLOSE = 4; // 侧翼小队到了这么近就直接冲
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]]; // 正面、背后、左、右，相对正面方向 [前, 侧]
const FULL = 4; // 满月的亮度等级
const GAP = 2; // 突破口之间至少隔开的格数
const DIMENSIONS = ['overworld', 'nether', 'the_end'];

export const ants = new Map(); // 生物 id -> 状态
export const squads = new Map(); // 小队 id -> 小队
const deaths = []; // { dim, x, y, z, until }
const trails = new Map(); // 目标 id -> { pos, speed }，用来预判
let nextSquad = 1;

const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const keyOf = (c) => `${c.x},${c.y},${c.z}`;

// 生物站着的格子。半砖上算上面一格，跳起来时算脚下的地面
function standing(dim, pos) {
  let c = cell(pos);
  if (kindAt(dim, c).floor) c = shift(c, 0, 1, 0);
  for (let i = 0; i < 2 && kindAt(dim, shift(c, 0, -1, 0)).open; i++) c = shift(c, 0, -1, 0);
  return c;
}

// ---------------------------------------------------------------- 组队

function enlist(mob, level) {
  let s = ants.get(mob.id);
  if (!s) {
    const tierName = MOBS[mob.typeId];
    ants.set(mob.id, s = { mob, tier: TIERS[tierName], bag: openBag(mob, tierName), role: 'charger', hunt: 0, ready: 0 });
  }
  s.pos = mob.location;
  s.speed = (mob.getComponent('minecraft:movement')?.defaultValue ?? 0.3) * 0.6;
  // 逝者不休有自己的缓慢效果，不去指挥它
  const slow = mob.getEffect('slowness');
  s.free = !(slow && slow.amplifier < 9) && !mob.isInWater;
  equip(s, level);
  return s;
}

function equip(s, level) {
  s.bagSize = s.tier.bag_size[level];
  s.able = s.free && s.bagSize > 0;
}

// 稳定版 API 读不到生物的攻击目标，按实体 JSON 里的索敌规则选最近的一个
function targetsIn(dim) {
  const found = [
    ...dim.getEntities({ type: 'minecraft:player', excludeGameModes: ['Creative', 'Spectator'], excludeTags: ['resurge_scent'] }),
    ...dim.getEntities({ families: ['human'], excludeTypes: ['minecraft:witch'] }),
    ...dim.getEntities({ families: ['friend'] }),
  ];
  return found.map((e) => {
    const pos = e.location, old = trails.get(e.id);
    const raw = old ? { x: (pos.x - old.pos.x) / THINK, z: (pos.z - old.pos.z) / THINK } : { x: 0, z: 0 };
    const speed = Math.hypot(raw.x, raw.z) > 1 ? { x: 0, z: 0 } : raw; // 传送不算移动
    trails.set(e.id, { pos, speed });
    const hunted = e.typeId === 'minecraft:player' && (e.getDynamicProperty('resurge:hunted_until') ?? 0) > Date.now(); // 用过祭石
    return { id: e.id, pos, speed, hunted };
  });
}

// 人够就多开几路，每路至少 route_min 只；一支小队最多 size 只
function assignSquads(dim, members, target, level) {
  const cap = SQUAD.size[level], routes = SQUAD.routes[level];
  const want = Math.max(Math.ceil(members.length / cap), Math.min(routes, Math.floor(members.length / SQUAD.route_min)));
  const share = Math.ceil(members.length / want), mine = [...squads.values()].filter((q) => q.target.id === target.id);
  for (const q of mine) q.count = 0;
  for (const s of members) if (s.squad?.target.id === target.id) s.squad.count++;
  mine.sort((a, b) => b.count - a.count);
  for (const q of mine.splice(want)) squads.delete(q.id); // 队伍太多，解散最小的
  for (const q of mine) { q.members = []; q.target = target; q.dim = dim; }

  let loose = [];
  for (const s of members) (mine.includes(s.squad) && s.squad.members.length <= share && s.squad.members.length < cap ? s.squad.members : loose).push(s);
  while (loose.length) {
    const s = loose.shift(), near = (a, b) => distance(a.pos, s.pos) - distance(b.pos, s.pos);
    let q = mine.length < want ? undefined : mine.filter((o) => o.members.length < cap).sort((a, b) => (a.members[0] && b.members[0] ? near(a.members[0], b.members[0]) : a.members.length - b.members.length))[0];
    if (!q) {
      const used = mine.map((o) => o.slot), slot = SIDES.findIndex((_, i) => i < routes && !used.includes(i));
      q = { id: nextSquad++, dim, target, members: [], slot: slot < 0 ? mine.length % routes : slot, best: Infinity, bestAt: system.currentTick, nextPlan: 0 };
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

// ---------------------------------------------------------------- 小队决策

const rivalsOf = (q) => [...squads.values()].filter((o) => o !== q && o.target.id === q.target.id && o.slot !== q.slot);

// 除了花的时间，还要避开：同伴死过的地方、别队的突破口、不归自己的方向
function routeCost(q, goal) {
  const near = deaths.filter((d) => d.dim === q.dim.id), taken = new Set();
  for (const o of rivalsOf(q)) for (const p of o.plan?.steps ?? []) {
    if (!p.dig.length && !p.place) continue;
    for (let x = -GAP; x <= GAP; x++) for (let z = -GAP; z <= GAP; z++) for (let y = -1; y <= 1; y++) taken.add(keyOf(shift(p, x, y, z)));
  }
  let side;
  if (q.slot && !(q.anySide > system.currentTick)) {
    const front = [...squads.values()].find((o) => o.target.id === q.target.id && o.slot === 0)?.members[0] ?? q.members[0];
    const len = flat(front.pos, goal) || 1, fx = (front.pos.x - goal.x) / len, fz = (front.pos.z - goal.z) / len, [a, b] = SIDES[q.slot];
    side = { x: fx * a - fz * b, z: fz * a + fx * b };
  }
  if (!near.length && !taken.size && !side) return undefined;
  return (x, y, z, working) => {
    let cost = 0;
    for (const d of near) if (Math.hypot(d.x - x, d.y - y, d.z - z) <= DANGER.radius) cost += DANGER.cost;
    if (working && taken.has(`${x},${y},${z}`)) cost += SQUAD.spread_seconds;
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

function requestPlan(q, lead, work, level, now) {
  const able = work ? q.members.filter((s) => s.able) : [], hands = Math.min(DIG.workers, SQUAD.engineers[level], able.length);
  const strong = able.reduce((a, s) => (s.tier.max_hardness > a.tier.max_hardness ? s : a), lead), goal = goalOf(q, level), at = { ...q.target.pos };
  q.planning = true;
  findPath({
    dim: q.dim, from: lead.feet, to: goal, extraCost: routeCost(q, goal),
    ...(work && {
      maxHardness: strong.tier.max_hardness, digSpeed: strong.tier.dig_speed * hands,
      placeSeconds: strong.tier.place_seconds, blocks: able.reduce((n, s) => n + bagCount(s.bag), 0),
    }),
  }).then((found) => {
    const t = system.currentTick;
    q.planning = false;
    q.nextPlan = t + 40;
    if (q.slot && !found?.complete) { q.anySide = t + 200; return; } // 这一侧进不去，改成哪边快走哪边
    if (!found) { q.nextPlan = q.giveUp = t + 60; return; }
    const keep = new Set(found.steps.flatMap((p) => [keyOf(shift(p, 0, -1, 0)), ...(p.place ? [keyOf(p.place)] : [])]));
    q.plan = { steps: found.steps, target: at, frontier: 0, keep, at: t };
    q.poised = q.holdSince = undefined;
  });
}

const isReady = (dim, step) => step.dig.every((c) => kindAt(dim, c).open) && (!step.place || kindAt(dim, step.place).floor);

function command(q, level, now) {
  const { dim, target, members } = q;
  let lead;
  for (const s of members) {
    s.dist = distance(s.pos, target.pos);
    s.feet = standing(dim, s.pos);
    if (!lead || s.dist < lead.dist) lead = s;
  }
  // 目标在跑、或者正在接近，都不算卡住
  if (lead.dist < q.best - 0.5 || !q.anchor || distance(q.anchor, target.pos) > 1.5) {
    q.best = lead.dist;
    q.bestAt = now;
    q.anchor = { ...target.pos };
  }
  if (q.plan && (distance(q.plan.target, target.pos) > 4 || now - q.plan.at > 1200)) q.plan = undefined;
  if (lead.dist < HIT) { q.plan = undefined; q.best = Infinity; q.bestAt = now; }

  const canWork = world.gameRules.mobGriefing, builder = members.filter((s) => s.able).sort((a, b) => a.dist - b.dist)[0];
  const stuck = now - q.bestAt >= STUCK || now - (q.edgeAt ?? -99) < THINK * 2;
  q.canWork = canWork && !!builder;
  const wing = q.slot > 0 && !(q.anySide > now), scout = builder ?? members.find((s) => s.free);
  if (!q.plan && !q.planning && now >= q.nextPlan && (wing ? scout && lead.dist > CLOSE : q.canWork && stuck)) {
    // 同一方向的小队共用一条路线
    const peers = [...squads.values()].filter((o) => o !== q && o.target.id === target.id && o.slot === q.slot);
    const shared = peers.find((o) => o.plan && distance(o.plan.target, target.pos) <= 4 && o.plan.steps.some((p) => distance(center(p), lead.pos) <= JOIN));
    if (shared) q.plan = shared.plan;
    else if (!peers.some((o) => o.planning)) requestPlan(q, scout, q.canWork, level, now);
  }

  let frontier = 0, places = 0;
  const steps = q.plan?.steps ?? [];
  if (q.plan) {
    while (frontier < steps.length && isReady(dim, steps[frontier])) frontier++;
    q.plan.frontier = frontier;
    if (frontier < steps.length) q.plan.doneAt = undefined;
    else if (now - (q.plan.doneAt ??= now) > 60) { q.plan = undefined; q.nextPlan = now; } // 路走完了还没碰到目标，重新算
    for (const p of steps) if (p.place && !kindAt(dim, p.place).floor) places++;
  }
  const working = frontier < steps.length && q.canWork;

  // 工兵：离工地近、背包里有货的优先，正在干的不轻易换
  const site = steps[Math.max(0, frontier - 1)], needHard = working ? hardest(dim, steps[frontier]) : -1;
  const ranked = working ? members.filter((s) => s.able && s.tier.max_hardness >= needHard)
    .map((s) => ({ s, cost: distance(s.pos, center(site)) - Math.min(bagCount(s.bag), 8) * 0.3 - (s.role === 'engineer' ? 3 : 0) + (s.dry > now ? 20 : 0) }))
    .sort((a, b) => a.cost - b.cost).slice(0, SQUAD.engineers[level]).map((r) => r.s) : [];
  const stock = members.reduce((n, s) => n + bagCount(s.bag), 0);

  q.lastWork = steps.findLastIndex((p) => !isReady(dim, p));

  const tower = steps.findIndex((p) => p.pillar);
  for (const s of members) {
    s.role = ranked.includes(s) ? 'engineer' : working && places > stock && s.able ? 'hauler' : 'charger';
    if (s.trip?.steps.length && s.role !== 'charger') follow(s, s.trip.steps, s.trip.steps.length - 1);
    else if (s.role === 'engineer') follow(s, steps, Math.max(0, frontier - 1));
    else if (q.plan && s.free && s.dist > (working ? HIT + 0.7 : CLOSE)) {
      // 其余的跟在后面，不进只能站一只的柱子
      const end = Math.min(working ? frontier - 2 : steps.length - 1, tower < 0 ? Infinity : tower - 1);
      if (end >= 0) follow(s, steps, end); else release(s);
    } else release(s);
  }
}

function hardest(dim, step) {
  return Math.max(-1, ...step.dig.map((c) => kindAt(dim, c).dig?.hardness ?? -1));
}

// ---------------------------------------------------------------- 走位

function release(s) {
  if (s.steps) s.mob.removeEffect('slowness');
  s.steps = s.trip = s.quarry = undefined;
}

function follow(s, steps, end) {
  if (s.steps !== steps) {
    let best = -1, bestDist = JOIN;
    steps.slice(0, end + 1).forEach((p, i) => {
      const d = distance(s.pos, center(p));
      if (d <= bestDist) { best = i; bestDist = d; }
    });
    if (best < 0) return release(s);
    s.steps = steps;
    s.at = best;
  }
  s.end = end;
  if (s.at > end) s.at = end;
}

const arrived = (pos, step) => Math.hypot(pos.x - step.x - 0.5, pos.z - step.z - 0.5) < 0.35 && Math.abs(pos.y - step.y) < 0.6;

// 从 pos 直线走到 step 是否一路平坦
function straight(dim, pos, step) {
  const aim = center(step), d = flat(pos, aim), n = Math.ceil(d * 2), y = step.y;
  const sx = -(aim.z - pos.z) / d * 0.3, sz = (aim.x - pos.x) / d * 0.3; // 身体两侧
  for (let i = 1; i <= n; i++) for (const k of [-1, 1]) {
    const c = { x: Math.floor(pos.x + (aim.x - pos.x) * i / n + sx * k), y, z: Math.floor(pos.z + (aim.z - pos.z) * i / n + sz * k) };
    if (!kindAt(dim, c).open || !kindAt(dim, shift(c, 0, 1, 0)).open || !kindAt(dim, shift(c, 0, -1, 0)).floor) return false;
  }
  return true;
}

// 用冲量走向下一格。缓慢效果压住原版 AI 的移动，免得两边拉扯
function walk(s, now) {
  const { mob } = s, pos = mob.location;
  s.pos = pos;
  if (now % 8 === 0 || !s.held) { mob.addEffect('slowness', 12, { amplifier: 9, showParticles: false }); s.held = true; }
  const off = (i) => distance(pos, center(s.steps[i]));
  while (s.at < s.end && (arrived(pos, s.steps[s.at]) || off(s.at + 1) < off(s.at))) s.at++;
  // 平地上能斜着切过去就不沿格子拐弯
  if (now % 4 === 0 && mob.isOnGround) for (let i = Math.min(s.at + LOOK, s.end); i > s.at; i--) {
    const level = s.steps.slice(s.at, i + 1).every((p) => p.y === s.steps[s.at].y);
    if (level && Math.abs(pos.y - s.steps[i].y) < 0.6 && straight(mob.dimension, pos, s.steps[i])) { s.at = i; break; }
  }
  const step = s.steps[s.at], aim = center(step), d = flat(pos, aim);
  if (d > JOIN + LOOK || pos.y < step.y - 3) return release(s); // 掉队了，重新归队
  const v = mob.getVelocity(), speed = Math.min(s.speed, d);
  let x = d > 0.1 ? (aim.x - pos.x) / d * speed : 0, z = d > 0.1 ? (aim.z - pos.z) / d * speed : 0, y = 0;
  const front = cell({ x: pos.x + Math.sign(x) * 0.6 * Math.min(1, Math.abs(x) * 8), y: step.y, z: pos.z + Math.sign(z) * 0.6 * Math.min(1, Math.abs(z) * 8) });
  if (step.y <= pos.y + 0.1 && kindAt(mob.dimension, shift(front, 0, -1, 0)).open && step.y > pos.y - 0.5) { x = 0; z = 0; } // 前面还没有地面
  if (step.y > pos.y + 0.4 && mob.isOnGround && d < 1.5) y = 0.46;
  mob.applyImpulse({ x: x - v.x, y, z: z - v.z });
}

// 没有跟着路线的生物冲向深渊时，先在边缘停住，等小队拿出办法
function guardEdge(s, now) {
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
    mob.addEffect('slowness', WORK * 3, { amplifier: 9, showParticles: false });
    const v = mob.getVelocity();
    mob.applyImpulse({ x: -v.x, y: 0, z: -v.z });
    return;
  }
}

// ---------------------------------------------------------------- 干活

const reaches = (s, c) => distance({ ...s.pos, y: s.pos.y + 1 }, { x: c.x + 0.5, y: c.y + 0.5, z: c.z + 0.5 }) <= DIG.reach;

// 只差最后一块时先别挖穿，等其他几路也就位，一起破墙
function waitForOthers(q, now) {
  const limit = SQUAD.sync_seconds[q.target.hunted ? FULL : moonLevel()] * 20;
  q.poised = now;
  if (!limit || !rivalsOf(q).some((o) => o.canWork && o.plan && o.lastWork >= 0 && !(now - o.poised < THINK))) return false;
  q.holdSince ??= now;
  return now - q.holdSince < limit;
}

function dig(s, target, now, hold = false) {
  s.mob.lookAt({ x: target.x + 0.5, y: target.y + 0.5, z: target.z + 0.5 });
  return digBlock(s.mob, s.bag, s.bagSize, s.tier.dig_speed * (s.hunt > now ? DIG.hunt_speed : 1), target, WORK, hold);
}

// 就近挖一块材料，够不着就先走过去。附近没有可挖的返回 false
function gather(s, now) {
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

function build(s, now) {
  const plan = s.squad.plan, step = plan?.steps[plan.frontier], dim = s.mob.dimension;
  if (!step || s.at < s.end || s.jump) return;
  const walls = step.dig.filter((c) => !kindAt(dim, c).open);
  if (walls.length) {
    const last = walls.length === 1 && s.squad.lastWork === plan.frontier && !step.place;
    if (reaches(s, walls[0])) dig(s, walls[0], now, last && waitForOthers(s.squad, now));
    return;
  }
  if (!step.place || kindAt(dim, step.place).floor) { plan.frontier++; s.end = Math.max(s.end, plan.frontier - 1); return; }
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
  } else if (arrived(s.pos, here) && placeBlock(s.mob, s.bag, step.place)) s.ready = now + s.tier.place_seconds * 20;
}

// 跳到一格高时把方块垫到脚下
function finishJump(s, now) {
  const pos = s.mob.location, aim = center(s.jump.base), v = s.mob.getVelocity();
  s.pos = pos;
  s.mob.applyImpulse({ x: (aim.x - pos.x) * 0.3 - v.x, y: 0, z: (aim.z - pos.z) * 0.3 - v.z });
  const up = pos.y >= s.jump.base.y + 1;
  if (up) placeBlock(s.mob, s.bag, s.jump.base);
  if (up || now > s.jump.until) s.jump = undefined;
}

// ---------------------------------------------------------------- 主循环

system.runInterval(() => {
  const now = system.currentTick, level = moonLevel(), types = Object.keys(MOBS);
  while (deaths.length && deaths[0].until < now) deaths.shift();
  for (const q of squads.values()) q.members = [];
  for (const id of DIMENSIONS) {
    const dim = world.getDimension(id), mobs = types.flatMap((type) => dim.getEntities({ type }));
    if (!mobs.length) continue;
    const targets = targetsIn(dim), groups = new Map();
    for (const mob of mobs) {
      const s = enlist(mob, level);
      let best, bestDist = SQUAD.range;
      for (const t of targets) {
        const d = distance(s.pos, t.pos);
        if (d < bestDist) { best = t; bestDist = d; }
      }
      if (!best) { release(s); s.squad = undefined; continue; }
      let group = groups.get(best.id);
      if (!group) groups.set(best.id, group = { target: best, members: [] });
      group.members.push(s);
    }
    for (const { target, members } of groups.values()) {
      if (target.hunted) for (const s of members) equip(s, FULL);
      assignSquads(dim, members, target, target.hunted ? FULL : level);
    }
  }
  for (const [id, q] of squads) {
    if (q.members.length) command(q, q.target.hunted ? FULL : level, now);
    else squads.delete(id);
  }
}, THINK);

system.runInterval(() => {
  const now = system.currentTick, work = now % WORK === 0;
  for (const [id, s] of ants) {
    if (!s.mob.isValid) { ants.delete(id); continue; }
    if (!s.squad) continue;
    if (s.jump) { finishJump(s, now); continue; }
    if (s.steps) walk(s, now);
    else s.held = false;
    if (!work || !s.squad.canWork) continue;
    if (s.role === 'engineer' && s.steps) build(s, now);
    else if (s.role === 'hauler' && bagCount(s.bag) < Math.min(s.bagSize, 4)) gather(s, now);
    else if (s.trip) release(s);
    if (!s.steps) guardEdge(s, now);
  }
}, 1);

world.afterEvents.dataDrivenEntityTrigger.subscribe(({ entity, eventId }) => {
  const s = eventId === 'resurge:hunt_mode' && ants.get(entity.id);
  if (s) s.hunt = system.currentTick + DIG.hunt_seconds * 20;
});

world.afterEvents.entityDie.subscribe(({ deadEntity }) => {
  const s = ants.get(deadEntity.id);
  if (!s) return;
  ants.delete(deadEntity.id);
  deaths.push({ dim: s.squad?.dim.id, ...s.pos, until: system.currentTick + DANGER.seconds * 20 });
  if (s.squad) dropBag(s.squad.dim, s.pos, s.bag);
});
