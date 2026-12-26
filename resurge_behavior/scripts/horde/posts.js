// 站位：每只站自己的一格，不挤在一起。干活的看着工地，等着的盯着目标或者那面墙。
import { kindAt } from '../core/blocks.js';
import { blockBetween } from '../core/senses.js';
import { SIDES, above, center, distance, same, shift } from '../core/space.js';
import { DIG, keyOf, release } from './state.js';

const CORNERS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

export const reaches = (pos, c) => distance(above(pos, 1), center(c, 0.5)) <= DIG.reach;
// 这一步还没挖开的格子。从上往下挖，先看见脸
export const wallsOf = (dim, step) => step.dig.filter((c) => !kindAt(dim, c).open).sort((a, b) => b.y - a.y);

// 站在 feet 这一格，看不看得见 wall 朝着 front 的那一面
function facing(dim, feet, wall, front) {
  const x = Math.sign(front.x - wall.x), z = Math.sign(front.z - wall.z), y = x || z ? 0 : Math.sign(front.y - wall.y);
  return !blockBetween(dim, above(center(feet), 1.6), shift(center(wall, 0.5), x * 0.55, y * 0.55, z * 0.55));
}

// 路线的第 i 格，和它旁边走得过去的格子，只要站得住的
function spots(dim, steps, i) {
  const at = steps[i], fits = (x, z) => kindAt(dim, shift(at, x, 0, z)).open && kindAt(dim, shift(at, x, 1, z)).open && kindAt(dim, shift(at, x, -1, z)).floor;
  if (!at || !fits(0, 0)) return [];
  const sides = SIDES.filter(([x, z]) => fits(x, z)), clear = (a, b) => sides.some(([x, z]) => x === a && z === b);
  return [[0, 0], ...sides, ...CORNERS.filter(([x, z]) => clear(x, 0) && clear(0, z) && fits(x, z))].map(([x, z]) => [i, shift(at, x, 0, z)]);
}

// 给大家排位子。workers 里带头的站在工地跟前，其余的站到旁边够得着的地方，站不下的和 waiting 一起排在第 last 格后面。
// others 是已经占着位子的别队队员
export function takePosts({ dim, plan: { steps, frontier } }, workers, waiting, last, others) {
  const taken = new Set(others.map((s) => s.post)), front = steps[Math.max(0, frontier - 1)], [lead, ...rest] = workers, seen = new Map();
  const around = (i) => { // 用到哪一格才去查，每格只查一次
    if (!seen.has(i)) seen.set(i, spots(dim, steps, i));
    return seen.get(i);
  };
  const stand = (s, places) => { // 站到第一个没人占的位子
    for (const [i, c] of places) {
      if (taken.has(keyOf(c))) continue;
      taken.add(s.post = keyOf(c));
      return s.walker.follow(steps, i, c);
    }
    return false;
  };
  if (lead) {
    taken.add(lead.post = keyOf(front));
    lead.walker.follow(steps, Math.max(0, frontier - 1));
  }
  if (rest.length) {
    const [wall] = wallsOf(dim, steps[frontier]), good = ([, c]) => reaches(center(c), wall) && facing(dim, c, wall, front);
    const near = [1, 2, 3].flatMap((n) => around(frontier - n)).filter(good);
    for (const s of rest) {
      const cost = ([, c]) => distance(c, wall) + distance(center(c), s.pos) / 4;
      const places = [...near, ...[[Math.max(0, frontier - 1), s.feet]].filter(good)]; // 现在站的地方就够得着，便不用挪
      if (!stand(s, places.sort((a, b) => cost(a) - cost(b)))) waiting.push(s);
    }
  }
  const end = Math.max(0, last), stay = (s) => [end, end - 1].flatMap(around).filter(([, c]) => same(c, s.feet)); // 已经站在队里了，就不挪
  const row = function* (s) {
    yield* stay(s);
    for (let i = end; i > end - 7; i--) yield* around(i);
  };
  for (const s of waiting.sort((a, b) => stay(b).length - stay(a).length || a.dist - b.dist)) if (!stand(s, row(s))) release(s);
}

// 站着的时候看哪里
export function gaze(s) {
  const { dim, plan, target: { entity } } = s.squad, step = plan?.steps[plan.frontier], site = step && (wallsOf(dim, step)[0] ?? step.place);
  if (site && !(s.sees && s.role === 'charger')) return center(site, 0.5);
  return entity.isValid ? entity.getHeadLocation() : undefined;
}
