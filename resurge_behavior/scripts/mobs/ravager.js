// 劫掠兽：攻城锤。对准你，低头刨地扬尘，然后沿直线冲过来，一格厚的墙挡不住它。冲完要喘一口气，撞上撞不穿的墙会晕过去。
// 墙上的洞过一阵自己补好。背上骑着掠夺者时，两个都看着冲的方向。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { breadth, charge, facing, lane, pace, swing, yawTo } from '../core/charge.js';
import { TONE, motes } from '../core/fx.js';
import { finish, healthOf } from '../core/health.js';
import { smash } from '../core/mend.js';
import { during, memoryOf, mind } from '../core/mind.js';
import { saddle } from '../core/ride.js';
import { secondLife } from '../core/second_life.js';
import { nearestPlayer } from '../core/senses.js';
import { center, flat, shift } from '../core/space.js';

const R = CONFIG.ravager;
const TYPE = 'minecraft:ravager';
const BODY = { half: 1, tall: 3 };
const RUN_UP = 3; // 前面至少空出几格才冲
const WHEEL = 15; // 冲完转回身来，每刻最多转几度
const APART = 20; // 几只在一起，下一只至少晚这么多刻才低头，一只一只地冲过来
const STAMPS = [5, 15, 25]; // 前蹄落地的那几刻，和 animations/charge 里的动作对上
const HOLDS = /bed$|shelf$|hive$|nest$|campfire$|cauldron$|jukebox|noteblock|skull|head$|pot$|piston|banner$/; // 装着东西的，补不回原样，不去撞

// 背上的掠夺者自己不转身，跟着坐骑一起转
const face = (mob) => (yaw) => { for (const one of [mob, ...mob.getComponent('minecraft:rideable').getRiders()]) one.setRotation({ x: 0, y: yaw }); };

// at 是墙跟前的落脚点。身子扫过的地方只隔着一层、又不太硬，就返回要撞开的格子。
// 从脚下这一层看起，不行再抬高一格看：屋里的地板常常比外面高
function thin(dim, at, dir) {
  if (!world.gameRules.mobGriefing) return undefined;
  for (const foot of [at.y, at.y + 1]) {
    const cells = new Map();
    const passable = breadth(dir, BODY.half).every((side) => {
      let depth = 0;
      for (let d = 0; d < 4; d += 0.25) {
        const column = [0, 1, 2].map((h) => ({ x: Math.floor(at.x + dir.x * d - dir.z * side), y: foot + h, z: Math.floor(at.z + dir.z * d + dir.x * side) })).filter((c) => !kindAt(dim, c).open);
        if (!column.length && depth) break;
        if (column.length) depth += 0.25;
        if (depth > 1.5 || column.some((c) => !(kindAt(dim, c).dig?.hardness <= R.max_hardness) || HOLDS.test(dim.getBlock(c).typeId))) return false;
        for (const c of column) cells.set(`${c.x},${c.y},${c.z}`, c);
      }
      return true;
    });
    if (passable && cells.size) return [...cells.values()];
  }
  return undefined;
}

// 转回身来。脚下也跟着挪到格子的角上：两格宽的它从那里起步，站歪了的话，迈步之前会先拧过去踩那一点
function wheel(mob, target) {
  const p = mob.location, x = Math.round(p.x) + 0.1 - p.x, z = Math.round(p.z) + 0.1 - p.z, far = Math.hypot(x, z) || 1;
  if (target.isValid) mob.setRotation({ x: 0, y: swing(mob.getRotation().y, yawTo(p, target.location), WHEEL) }); // 骑手看着自己的目标，不去转他
  pace(mob, { x: x / far, z: z / far }, Math.min(0.08, far * 0.3));
}

function ram(mob, target) {
  const dim = mob.dimension, own = memoryOf(mob);
  let wall; // 会被撞开的那面墙，尘土从它上面往下掉，屋里的人也看得见
  mob.triggerEvent('resurge:still');
  charge(mob, target, R, BODY, {
    face: face(mob),
    done() {
      if (own.last) return void (mob.isValid && finish(mob, own.killer));
      during(mob, R.rest_ticks, (n) => { // 喘气的时候不走，也不咬人，缓过来了才慢慢转回身
        if (own.charging || mob.hasComponent('minecraft:is_stunned')) return false;
        if (n === R.rest_ticks) mob.triggerEvent('resurge:stir');
        if (n > R.rest_ticks - 180 / WHEEL) wheel(mob, target);
        return true;
      });
    },
    ready(n, { dir, steps, end }) {
      if (n === 1) {
        wall = end === 'wall' && steps.length ? thin(dim, steps.at(-1), dir) : undefined;
        mob.playAnimation('animation.resurge.gore');
        mob.playAnimation('animation.ravager.roaring', { controller: 'resurge.roar' });
        dim.playSound('mob.ravager.roar', mob.location, { pitch: 0.8, volume: 3 });
      }
      if (n % 5 === 1) for (const c of wall ?? []) motes(dim, center(c, 0.5), TONE.dust, 1, 0.7);
      if (!STAMPS.includes(n)) return;
      const hoof = shift(mob.location, dir.x * 1.2, 0.1, dir.z * 1.2);
      motes(dim, hoof, TONE.dust, 8, 0.5);
      dim.playSound('mob.ravager.step', hoof, { pitch: 0.6, volume: 3 });
    },
    crash(dir, at) {
      const cells = thin(dim, at, dir), front = shift(mob.location, dir.x * 1.5, 1, dir.z * 1.5);
      motes(dim, front, TONE.dust, 24, 1.4);
      dim.playSound('mob.wither.break_block', front, { pitch: 0.7, volume: 2 });
      if (cells) smash(dim, cells, R.mend_seconds); else mob.triggerEvent('minecraft:become_stunned');
      return !!cells;
    },
  });
}

mind([TYPE], (mob, { target, gap, own, now }) => {
  const [near, far] = R.distance, from = mob.location, to = target.location;
  if (own.charging || now < (own.rest ?? 0) || gap < near || gap > far || Math.abs(to.y - from.y) > 3) return;
  const dim = mob.dimension, dir = facing(yawTo(from, to)), { steps, end } = lane(dim, from, dir, flat(from, to) - 1, BODY);
  if (end && (steps.length < RUN_UP * 2 || end === 'gap' || !thin(dim, steps.at(-1), dir))) return; // 过不去就不冲
  if (dim.getEntities({ type: TYPE, location: from, maxDistance: far }).some((one) => now - memoryOf(one).began < APART)) return;
  own.began = now;
  own.rest = now + R.every_seconds * 20;
  ram(mob, target);
});

system.runInterval(() => {
  for (const mob of world.getDimension('overworld').getEntities({ type: TYPE })) {
    const own = memoryOf(mob);
    if (!own.saddled) saddle(mob, BODY, face(mob));
    own.saddled = true;
  }
}, 10);

// 倒下之前再冲一次。正冲着的，这一次就是最后一次
secondLife(TYPE, {
  chance: R.last_chance,
  begin(mob, killer) {
    const own = memoryOf(mob), target = nearestPlayer(mob, 32);
    if (!target) return void finish(mob, killer);
    healthOf(mob).setCurrentValue(1);
    own.last = true;
    own.killer = killer;
    if (!own.charging) ram(mob, target);
  },
});
