// 蠹虫：石头里的虫子。隔着石墙能钻进来，墙里夹一层木板就挡住了；躲到地底深处过夜，来找你的就是它们。
// 墙里先有抓挠声，往下掉灰，然后它从那里出来。这时候挖掉那块石头，或者把口堵上，它就死在里面。
import { system } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { facing, lane, yawTo } from '../core/charge.js';
import { TONE, motes } from '../core/fx.js';
import { restore } from '../core/health.js';
import { during, lying, mind } from '../core/mind.js';
import { secondLife } from '../core/second_life.js';
import { WAVE, canSee, nearestPlayer } from '../core/senses.js';
import { above, between, cell, center, distance, flat, same, shift } from '../core/space.js';

const S = CONFIG.silverfish;
const TYPE = 'minecraft:silverfish';
const CREEP = 6; // 钻进去、爬出来至少几刻
const PACE = 0.25; // 爬到墙边每刻多远
const FACES = { Up: [0, 1, 0], Down: [0, -1, 0], North: [0, 0, -1], South: [0, 0, 1], East: [1, 0, 0], West: [-1, 0, 0] };

// 用镐挖、又不太硬的方块才钻得动
function isRock(dim, c) {
  const { dig } = kindAt(dim, c);
  return dig?.sound === 'stone' && dig.hardness <= S.hardness;
}
const under = (mob) => shift(cell(mob.location), 0, -1, 0);

// 从 from 到 to 的直线上，第一堵石墙要钻过的方块和出口。中间夹着别的材料就过不去
function tunnel(dim, from, to) {
  const steps = Math.ceil(distance(from, to) * 4), cells = [];
  let last;
  for (let i = 0; i <= steps; i++) {
    const c = cell(between(from, to, i / steps));
    if (last && same(c, last)) continue;
    last = c;
    if (kindAt(dim, c).open) {
      if (cells.length) return { cells, exit: c };
    } else if (!isRock(dim, c) || cells.push(c) > S.depth) return undefined;
  }
  return undefined;
}

// ---- 石头里的动静和出来的一下。mouth 是最后一块石头，exit 是它外面的空格 ----
const faceOf = (mouth, exit) => between(center(mouth, 0.5), center(exit, 0.5), 0.5); // 石头和空气的交界
function scratch(dim, face, n) {
  if (n % 4 === 0) motes(dim, face, TONE.dust, 3, 0.45);
  if (n % 10 === 1) dim.playSound('mob.silverfish.step', face, { pitch: 0.6, volume: 2 });
}
function dig(dim, at) {
  motes(dim, at, TONE.dust, 10, 0.4);
  dim.playSound('dig.stone', at, { pitch: 0.8, volume: 0.7 });
}
// 穿过石头的表面，从 from 爬到 to，t 从 0 到 1。直上直下的时候，脸朝着 ahead
function creep(mob, from, to, t, ahead) {
  const { x, z } = flat(from, to) > 0.3 ? { x: to.x * 2 - from.x, z: to.z * 2 - from.z } : ahead, at = between(from, to, t);
  mob.teleport(at, { facingLocation: { x, y: at.y, z } });
}

// 从 mouth 爬出来，到 exit 里
function emerge(mob, mouth, exit) {
  const dim = mob.dimension, face = faceOf(mouth, exit), ahead = nearestPlayer(mob, S.range)?.location ?? face;
  lying.add(mob.id);
  mob.removeEffect('invisibility');
  mob.triggerEvent('resurge:out_of_wall');
  dig(dim, face);
  dim.playSound('mob.silverfish.say', face);
  during(mob, CREEP, (n) => { creep(mob, center(mouth, 0.1), center(exit, 0.1), n / CREEP, ahead); }, () => lying.delete(mob.id));
}
// 从 hole 爬进石头，走过 cells，ticks 刻以后从 exit 出来。在里面的时候看不见它，也打不着它
function burrow(mob, hole, { cells, exit }, ticks) {
  const dim = mob.dimension, from = mob.location, into = center(hole, 0.4), mouth = cells.at(-1), face = faceOf(mouth, exit), entry = Math.max(CREEP, Math.ceil(distance(from, into) / PACE));
  lying.add(mob.id);
  during(mob, ticks - CREEP, (n) => {
    if (n <= entry) creep(mob, from, into, n / entry, center(exit)); else mob.teleport(center(cells[Math.floor((n - 1) / ticks * cells.length)], 0.3));
    if (n === entry - 3) dig(dim, between(into, from, 0.5 / distance(from, into))); // 头碰到石头的地方
    if (n === entry) mob.addEffect('invisibility', ticks, { showParticles: false });
    scratch(dim, face, n);
    if (cells.every((c) => isRock(dim, c)) && kindAt(dim, exit).open) return;
    motes(dim, face, TONE.rust, 8, 0.4);
    dim.playSound('mob.silverfish.kill', face);
    dim.spawnEntity('minecraft:xp_orb', face);
    mob.kill();
  }, () => emerge(mob, mouth, exit));
}

mind([TYPE], (mob, { target, gap, own, now }) => {
  own.rest ??= now + Math.random() * 40; // 一群一起来的，不会一起钻
  if (gap > S.range || now < own.rest || canSee(mob, target)) return;
  own.rest = now + S.rest_ticks;
  const dim = mob.dimension, at = above(mob.location, 0.15), way = tunnel(dim, at, above(target.location, 0.2));
  if (!way) return;
  const far = distance(center(way.cells[0]), at), sink = isRock(dim, under(mob));
  if (far > 2.5 && !sink) return;
  const ticks = Math.round(S.warn_ticks + distance(at, center(way.exit)) * S.ticks_per_block);
  own.rest += ticks;
  burrow(mob, sink && far > 1.2 ? under(mob) : way.cells[0], way, ticks); // 墙不在跟前，脚下是石头就从脚下钻
});

// 致命一击之后缩回脚下的石头里，过一会儿从原地出来
secondLife(TYPE, {
  chance: S.dive_chance,
  allow: (mob) => isRock(mob.dimension, under(mob)),
  begin(mob) {
    const hole = under(mob);
    restore(mob, 1);
    burrow(mob, hole, { cells: [hole], exit: above(hole, 1) }, S.dive_ticks);
  },
});

// ---- 躲在地底的玩家：同一面石墙里钻出来 count 只，一只接一只 ----
// 从 exit 出来，贴着地面走得到他跟前，中间没有沟和坎
function reaches(dim, exit, { location: to }) {
  const from = center(exit), { steps, end } = lane(dim, from, facing(yawTo(from, to)), flat(from, to), { half: 0.2, tall: 1 });
  return !end && Math.abs((steps.at(-1) ?? from).y - to.y) < 2;
}
// 他看得见的一面石墙：先挑出来以后走得到他跟前的，太近的往后排
function wallNear(target) {
  const dim = target.dimension, head = target.getHeadLocation(), turn = Math.random() * Math.PI * 2, found = [];
  for (let i = 0; i < 16; i++) {
    const a = turn + i * Math.PI / 8, hit = dim.getBlockFromRay(head, { x: Math.cos(a), y: -0.15, z: Math.sin(a) }, { maxDistance: S.wall[1] * 2 });
    if (!hit || !isRock(dim, hit.block.location)) continue;
    const mouth = hit.block.location, exit = shift(mouth, ...FACES[hit.face]), gap = distance(head, center(mouth, 0.5));
    if (gap <= S.wall[1] && kindAt(dim, exit).open) found.push({ mouth, exit, worth: reaches(dim, exit, target) * 2 + (gap > S.wall[0]) });
  }
  return found.sort((a, b) => b.worth - a.worth)[0];
}

export function infest(target, count) {
  const wall = wallNear(target);
  if (!wall) return;
  const dim = target.dimension, { mouth, exit } = wall, face = faceOf(mouth, exit);
  let n = 0, left = count;
  const run = system.runInterval(() => {
    if (!dim.isChunkLoaded(face)) return system.clearRun(run);
    if (!isRock(dim, mouth) || !kindAt(dim, exit).open) { // 挖掉了，或者堵上了：剩下的换一面墙
      system.clearRun(run);
      return target.isValid && infest(target, left);
    }
    scratch(dim, face, ++n);
    if (n < S.infest_ticks || (n - S.infest_ticks) % S.gap_ticks) return undefined;
    const mob = dim.spawnEntity(TYPE, center(mouth, 0.1));
    mob.addTag(WAVE);
    emerge(mob, mouth, exit);
    return --left || system.clearRun(run);
  }, 1);
}
