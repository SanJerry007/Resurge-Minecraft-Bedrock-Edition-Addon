// 寻路：走、跳、落下、挖穿、铺路、搭台阶、垫高都折算成秒，找总时间最短的路线（A*）。
// 每一步：{ x, y, z, dig: [要挖开的格子], place: 要放方块的格子, pillar: 是否原地垫高 }
import { system } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from './blocks.js';

const WALK = 0.25, CLIMB = 0.4, FALL = 0.1, MAX_FALL = 4;
const BOLD = [2, 5]; // 先仔细找最快的路；格子用完了还没到，就更冲着目标再找一遍
const LIMIT = CONFIG.limits.path_nodes / BOLD.length;
const SLICE = 40; // 每次展开这么多格就歇一下，不卡服务器
const SPAN = 256; // 以起点为中心的搜索范围
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

class Heap {
  items = [];
  push(node) {
    const a = this.items;
    let i = a.push(node) - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p].f <= node.f) break;
      a[i] = a[p];
      i = p;
    }
    a[i] = node;
  }
  pop() {
    const a = this.items, top = a[0], last = a.pop();
    if (!a.length) return top;
    let i = 0;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= a.length) break;
      if (c + 1 < a.length && a[c + 1].f < a[c].f) c++;
      if (a[c].f >= last.f) break;
      a[i] = a[c];
      i = c;
    }
    a[i] = last;
    return top;
  }
}

// 返回一个函数：每调用一次往前找 SLICE 格，找完才返回结果
function explorer({ dim, from, to, near = 1, maxHardness = -1, digSpeed = 1, placeSeconds, blocks = 0, alone = true, extraCost, only }, bold, cache) {
  const half = SPAN / 2;
  const index = (x, y, z) => ((x - from.x + half) * SPAN + (y - from.y + half)) * SPAN + (z - from.z + half);
  const inside = (x, y, z) => Math.abs(x - from.x) < half && Math.abs(y - from.y) < half && Math.abs(z - from.z) < half;
  const at = (x, y, z) => {
    const i = index(x, y, z);
    let k = cache.get(i);
    if (!k) cache.set(i, k = kindAt(dim, { x, y, z }));
    return k;
  };
  const guess = (x, y, z) => bold * (WALK * (Math.abs(x - to.x) + Math.abs(z - to.z)) + CLIMB * Math.abs(y - to.y));
  // 让这些格子变空要多少秒。挖不开返回 undefined
  const clear = (cells) => {
    let cost = 0;
    const dig = [];
    for (const [x, y, z] of cells) {
      const k = at(x, y, z);
      if (k.open) continue;
      if (!k.dig || k.dig.hardness > maxHardness || (only && k.dig.sound !== only)) return undefined;
      cost += k.dig.seconds / digSpeed;
      dig.push({ x, y, z });
    }
    return { cost, dig };
  };

  // 这一格旁边或下面有东西可以贴着放
  const held = (x, y, z, fromX, fromZ) => at(x, y - 1, z).floor || DIRS.some(([dx, dz]) => (x + dx !== fromX || z + dz !== fromZ) && at(x + dx, y, z + dz).floor);

  const start = { ...from, g: 0, f: guess(from.x, from.y, from.z), used: 0 };
  const seen = new Map([[index(from.x, from.y, from.z), start]]), open = new Heap();
  open.push(start);
  let best = start, bestLeft = start.f, count = 0, goal;

  const visit = (node, x, y, z, cost, dig, place, pillar) => {
    if (!inside(x, y, z)) return;
    const used = node.used + (place ? 1 : 0);
    if (place) cost += placeSeconds + (used > blocks ? CONFIG.dig.seconds_per_hardness : 0); // 方块不够时算上去挖的时间
    const g = node.g + cost + (extraCost?.(x, y, z, !!place || !!dig?.length) ?? 0), i = index(x, y, z), old = seen.get(i);
    if (old && old.g <= g) return;
    const next = { x, y, z, g, f: g + guess(x, y, z), used, parent: node, dig, place, pillar };
    seen.set(i, next);
    open.push(next);
  };

  const expand = (node) => {
    const { x, y, z } = node;
    if (seen.get(index(x, y, z)) !== node) return; // 已经有更短的走法
    if (Math.abs(x - to.x) + Math.abs(z - to.z) <= near && Math.abs(y - to.y) <= 1) { goal = node; return; }
    const left = guess(x, y, z);
    if (left < bestLeft) { best = node; bestLeft = left; }

    for (const [dx, dz] of DIRS) {
      const nx = x + dx, nz = z + dz, level = clear([[nx, y, nz], [nx, y + 1, nz]]);
      if (level) {
        const below = at(nx, y - 1, nz);
        if (below.floor) visit(node, nx, y, nz, WALK + level.cost, level.dig);
        else {
          if (placeSeconds) visit(node, nx, y, nz, WALK + level.cost, level.dig, { x: nx, y: y - 1, z: nz });
          for (let d = 1; d <= MAX_FALL && at(nx, y - d, nz).open; d++) {
            if (at(nx, y - d - 1, nz).floor) { visit(node, nx, y - d, nz, WALK + FALL * d + level.cost, level.dig); break; }
          }
        }
      }
      // 上一格：本来就有台阶，或者自己贴着墙搭一级，后面的同伴也能走
      const ahead = at(nx, y, nz), stair = !ahead.floor && placeSeconds && ahead.open && held(nx, y, nz, x, z);
      if (ahead.floor || stair) {
        const up = clear([[x, y + 2, z], [nx, y + 1, nz], [nx, y + 2, nz]]);
        if (up) visit(node, nx, y + 1, nz, CLIMB + up.cost, up.dig, stair ? { x: nx, y, z: nz } : undefined);
      }
    }
    if (placeSeconds) {
      const head = clear([[x, y + 2, z]]);
      if (head) visit(node, x, y + 1, z, CLIMB + head.cost + (alone ? 0 : 1), head.dig, { x, y, z }, true); // 柱子只有一只上得去
    }
    const under = to.y < y && clear([[x, y - 1, z]]);
    if (under && at(x, y - 2, z).floor) visit(node, x, y - 1, z, FALL + under.cost, under.dig);
  };

  return () => {
    for (let i = 0; i < SLICE && !goal && open.items.length && count < LIMIT; i++, count++) expand(open.pop());
    const spent = count >= LIMIT;
    if (!goal && open.items.length && !spent) return undefined;
    const end = goal ?? (bestLeft < start.f * 0.8 ? best : undefined), steps = []; // 到不了就先走到最近的地方
    for (let n = end; n; n = n.parent) steps.unshift({ x: n.x, y: n.y, z: n.z, dig: n.dig ?? [], place: n.place, pillar: n.pillar });
    return { steps, complete: !!goal, spent };
  };
}

function search(request) {
  const cache = new Map();
  let pass = 0, advance = explorer(request, BOLD[0], cache), found;
  return () => {
    const next = advance();
    if (!next) return undefined;
    if (!found?.steps.length || next.complete) found = next;
    if (next.complete || !next.spent || ++pass >= BOLD.length) return found;
    advance = explorer(request, BOLD[pass], cache);
    return undefined;
  };
}

// 同一时间只算一条路，其余排队
const queue = [];
let busy = false;
function* work() {
  while (queue.length) {
    const { request, resolve } = queue[0];
    let found;
    try {
      const advance = search(request);
      while (!(found = advance())) yield;
    } catch (e) { console.error(`[复生] 算路出错：${e} ${e.stack}`); }
    queue.shift();
    resolve(found?.steps.length ? found : undefined);
    yield;
  }
  busy = false;
}
export const findPath = (request) => new Promise((resolve) => {
  queue.push({ request, resolve });
  if (busy) return;
  busy = true;
  system.runJob(work());
});
