// 蠹虫：石头里的虫子。隔着石墙能钻进来，墙里夹一层木板就挡住了；躲到地底深处过夜，来找你的就是它们。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { cell, center, distance, kindAt, same, shift } from '../core/blocks.js';
import { COLOR, sparkle } from '../core/fx.js';
import { mind } from '../core/mind.js';
import { secondLife, spend } from '../core/second_life.js';
import { blockBetween, canSee } from '../core/senses.js';

const S = CONFIG.silverfish;
const TYPE = 'minecraft:silverfish';
// 钻过之后会留下虫卵的石头
const NESTS = new Set(['stone', 'cobblestone', 'stone_bricks', 'mossy_stone_bricks', 'cracked_stone_bricks', 'chiseled_stone_bricks', 'deepslate'].map((n) => `minecraft:${n}`));

// 用镐挖、又不太硬的方块才钻得动
function isRock(dim, c) {
  const { dig } = kindAt(dim, c);
  return dig?.sound === 'stone' && dig.hardness <= S.hardness;
}

// 从 from 到 to 的直线上，第一堵石墙要钻过的方块和出口。中间夹着别的材料就过不去
function tunnel(dim, from, to) {
  const steps = Math.ceil(distance(from, to) * 4), cells = [];
  let last;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, c = cell({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, z: from.z + (to.z - from.z) * t });
    if (last && same(c, last)) continue;
    last = c;
    if (kindAt(dim, c).open) {
      if (cells.length) return { cells, exit: c };
    } else if (!isRock(dim, c) || cells.push(c) > S.depth) return undefined;
  }
  return undefined;
}

// 在石头里爬过 cells，从 exit 钻出来。挖掉它正在爬的石头就能碾死它，堵住出口它也出不来
function crawl(dim, { cells, exit }, ticks, onExit) {
  const mouth = cells.at(-1), out = { x: exit.x + 0.5, y: exit.y + 0.1, z: exit.z + 0.5 };
  const face = { x: (mouth.x + exit.x + 1) / 2, y: (mouth.y + exit.y + 1) / 2, z: (mouth.z + exit.z + 1) / 2 }; // 石头和空气的交界
  let n = 0;
  const run = system.runInterval(() => {
    if (!dim.isChunkLoaded(out)) return system.clearRun(run);
    const broken = cells.find((c) => !isRock(dim, c));
    if (broken) {
      system.clearRun(run);
      sparkle(dim, center(broken), COLOR.blood, 8, 0.4);
      dim.playSound('mob.silverfish.kill', center(broken));
      dim.spawnEntity('minecraft:xp_orb', center(broken));
      return undefined;
    }
    if (++n % 4 === 0) sparkle(dim, face, COLOR.dust, 3, 0.45);
    if (n % 10 === 1) dim.playSound('mob.silverfish.step', face, { pitch: 0.6, volume: 2 });
    if (n < ticks) return undefined;
    system.clearRun(run);
    if (!kindAt(dim, exit).open) return undefined;
    if (world.gameRules.mobGriefing && NESTS.has(dim.getBlock(mouth).typeId)) dim.setBlockType(mouth, dim.getBlock(mouth).typeId.replace(':', ':infested_'));
    dim.playSound('mob.silverfish.say', out);
    return onExit(dim.spawnEntity(TYPE, out));
  }, 1);
}

mind([TYPE], (mob, { target, gap, own, now }) => {
  if (gap > S.range || now < (own.crawl ?? 0) || canSee(mob, target)) return;
  own.crawl = now + S.rest_ticks;
  const at = { ...mob.location, y: mob.location.y + 0.15 }, way = tunnel(mob.dimension, at, { ...target.location, y: target.location.y + 0.2 });
  if (!way) return;
  const health = mob.getComponent('minecraft:health').currentValue, dim = mob.dimension;
  // 脚下是石头就直接钻下去，不然先走到墙边
  if (distance(center(way.cells[0]), at) > 2.5 && !isRock(dim, shift(cell(at), 0, -1, 0))) return;
  mob.remove();
  crawl(dim, way, S.warn_ticks + distance(at, center(way.exit)) * S.ticks_per_block, (bug) => bug.getComponent('minecraft:health').setCurrentValue(health));
});

// 躲在地底的玩家：从身边的石头里钻出 count 只
export function infest(target, count) {
  const dim = target.dimension, head = target.getHeadLocation(), used = [];
  for (let i = 0; i < count * 8 && used.length < count; i++) {
    const a = Math.random() * Math.PI * 2, y = Math.random() * 1.4 - 0.9, r = Math.sqrt(1 - y * y);
    const mouth = dim.getBlockFromRay(head, { x: Math.cos(a) * r, y, z: Math.sin(a) * r }, { maxDistance: S.range });
    if (!mouth || !isRock(dim, mouth.block.location) || used.some((c) => same(c, mouth.block.location))) continue;
    const [dx, dy, dz] = { Up: [0, 1, 0], Down: [0, -1, 0], North: [0, 0, -1], South: [0, 0, 1], East: [1, 0, 0], West: [-1, 0, 0] }[mouth.face];
    used.push(mouth.block.location);
    crawl(dim, { cells: [mouth.block.location], exit: shift(mouth.block.location, dx, dy, dz) }, S.infest_ticks + used.length * 6, () => {});
  }
  return used.length;
}

// 假死：缩回脚下的石头里养伤，过一会儿带着满血回来
secondLife(TYPE, {
  chance: S.dive_chance,
  allow: (mob) => isRock(mob.dimension, shift(cell(mob.location), 0, -1, 0)),
  begin(mob) {
    const feet = cell(mob.location), dim = mob.dimension;
    sparkle(dim, mob.location, COLOR.dust, 10, 0.4);
    mob.remove();
    crawl(dim, { cells: [shift(feet, 0, -1, 0)], exit: feet }, S.dive_ticks, spend);
  },
});
