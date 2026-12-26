// 站位：一起沿着路线开路的，每只站自己的一格，不挤在一起。
import CONFIG from '../config.js';
import { kindAt } from './blocks.js';
import { blockBetween } from './senses.js';
import { SIDES, above, center, distance, same, shift } from './space.js';

const CORNERS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

export const keyOf = (c) => `${c.x},${c.y},${c.z}`;
export const reaches = (pos, c) => distance(above(pos, 1), center(c, 0.5)) <= CONFIG.dig.reach;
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

// 给大家排位子，每只是 { walker, pos, feet, dist, post, rank }，post 是它占着的那一格，rank 是在路线的第几格旁边，这两样留着下次再用。
// workers 里带头的站在工地跟前，其余的站到旁边够得着的地方，站不下的和 waiting 一起排在第 last 格后面。
// 位子还能用就不换，免得几只来回对调、原地打转。held 是别人占着的格子。返回一处位子也没有的
export function takePosts({ dim, plan: { steps, frontier } }, workers, waiting, last, held) {
  const taken = new Set([...held, ...steps.slice(frontier).filter((s) => s.place).map((s) => keyOf(s.place))]); // 等着放方块的格子空出来
  const front = steps[Math.max(0, frontier - 1)], [lead, ...rest] = workers, seen = new Map();
  const around = (i) => { // 用到哪一格才去查，每格只查一次
    if (!seen.has(i)) seen.set(i, spots(dim, steps, i));
    return seen.get(i);
  };
  const own = (s) => ([, c]) => (keyOf(c) === s.post && !s.walker.blocked) || same(c, s.feet); // 挤不过去的，就地站住
  const stand = (s, places) => { // 站到第一个没人占的位子
    for (const [i, c] of places) {
      if (taken.has(keyOf(c))) continue;
      if (!s.walker.follow(steps, i, c)) return false;
      taken.add(s.post = keyOf(c));
      s.rank = i;
      return true;
    }
    return false;
  };
  if (lead) {
    taken.add(lead.post = keyOf(front));
    lead.walker.follow(steps, Math.max(0, frontier - 1));
  }
  if (rest.length) {
    const [wall] = wallsOf(dim, steps[frontier]), good = ([, c]) => reaches(center(c), wall) && facing(dim, c, wall, front);
    const near = [1, 2, 3].flatMap((n) => around(frontier - n)).filter(good), here = Math.max(0, frontier - 1);
    const moving = rest.filter((s) => !stand(s, [...near.filter(own(s)), ...[[here, s.feet]].filter(good)])); // 现在站的地方就够得着，便不用挪
    for (const s of moving) {
      const cost = ([, c]) => distance(c, wall) + distance(center(c), s.pos) / 4;
      if (!stand(s, near.sort((a, b) => cost(a) - cost(b)))) waiting.push(s);
    }
  }
  const row = Array.from({ length: 7 }, (_, n) => Math.max(0, last) - n), head = [];
  for (const i of row) if (head.length < 2 && around(i).length) head.push(i);
  const settled = waiting.filter((s) => stand(s, head.flatMap(around).filter(own(s)))), rank = (s) => (s.walker.steps === steps ? s.rank ?? -1 : -1); // 已经站在队里了，就不挪
  return waiting.filter((s) => !settled.includes(s)).sort((a, b) => rank(b) - rank(a) || a.dist - b.dist).filter((s) => !stand(s, (function* () { for (const i of row) yield* around(i); })()));
}
