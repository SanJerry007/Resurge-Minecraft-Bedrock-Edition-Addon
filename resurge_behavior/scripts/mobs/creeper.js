// 苦力怕：爆破手。被盯着就不动，背过身就摸上来；隔着墙进不去时，挑离你最近的地方把墙炸开。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { alive, healthOf } from '../core/health.js';
import { mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { findPath } from '../core/path.js';
import { secondLife } from '../core/second_life.js';
import { blockBetween, canSee, isWatching } from '../core/senses.js';
import { cell, distance } from '../core/space.js';
import { arrived, drive, flee, hold, standing } from '../core/walker.js';

const C = CONFIG.creeper;
const TYPE = 'minecraft:creeper';
const EYE = 0.7; // 视线偏离多少还算盯着它，1 是正对
const sieges = new Map(); // 玩家 id -> { mob: 爆破手, path, due }

// 致命一击后引爆自己。趁引线烧完前补一刀就能打断
secondLife(TYPE, {
  chance: C.last_fuse_chance,
  begin(mob) {
    healthOf(mob).setCurrentValue(1);
    mob.triggerEvent('minecraft:start_exploding_forced');
  },
});

// 被盯着时站住，忍不住了或你一转身就冲
function stalk(mob, target, gap, own) {
  own.stared = gap > 4 && isWatching(target, mob.location, EYE) ? (own.stared ?? 0) + 0.5 : 0;
  if (own.stared && own.stared <= C.patience_seconds[moonLevel()]) hold(mob, 12);
  else mob.addEffect('speed', 12, { amplifier: own.stared ? 2 : 1, showParticles: false });
}

function plan(siege, target, now) {
  const { mob } = siege, dim = mob.dimension, from = standing(dim, mob.location);
  siege.due = now + C.breach_seconds * 20;
  siege.path = undefined;
  findPath({ dim, from, to: cell(target.location), near: 2 }).then((path) => { siege.path = path ?? { steps: [{ ...from, dig: [] }] }; });
}

// 这堵墙值不值得炸
function breakable(mob, target) {
  const a = mob.location, b = target.location;
  if (distance(a, b) > C.breach_distance || Math.abs(a.y - b.y) > 4 || !world.gameRules.mobGriefing) return false;
  const wall = blockBetween(mob.dimension, mob.getHeadLocation(), target.getHeadLocation());
  return !!wall && kindAt(mob.dimension, wall.location).dig?.hardness <= C.breach_hardness;
}

// 看不见目标：一次只派一只去找路或炸墙，其余的在后面等
function besiege(mob, target, gap, own, now) {
  let siege = sieges.get(target.id);
  if (!siege || !alive(siege.mob) || distance(siege.mob.location, target.location) > 24) {
    const nearest = mob.dimension.getEntities({ type: TYPE, location: target.location, closest: 1 })[0];
    sieges.set(target.id, siege = { mob: nearest, due: 0 });
  }
  if (siege.mob.id !== mob.id) {
    if (siege.path?.complete) drive(mob).follow(siege.path.steps); // 有路了，一起上
    else if (gap < 9) hold(mob, 12);
    return;
  }
  if (now >= siege.due) return plan(siege, target, now);
  if (!siege.path) return;
  const walker = drive(mob);
  if (!walker.follow(siege.path.steps) || siege.path.complete || !arrived(mob.location, siege.path.steps.at(-1)) || !breakable(mob, target)) return;
  own.lit = true;
  walker.release();
  hold(mob, 40);
  mob.triggerEvent('minecraft:start_exploding_forced');
}

mind([TYPE], (mob, { target, gap, own, now }) => {
  if (own.lit) return;
  if (canSee(mob, target)) {
    drive(mob).release();
    if (gap < 16) stalk(mob, target, gap, own);
  } else if (gap < 24) besiege(mob, target, gap, own, now);
});

// 引线点燃，附近的亡灵退开
world.afterEvents.dataDrivenEntityTrigger.subscribe(({ entity, eventId }) => {
  if (entity.typeId !== TYPE || !eventId.startsWith('minecraft:start_exploding')) return;
  system.runTimeout(() => {
    if (!entity.isValid) return;
    const from = entity.location;
    for (const ally of entity.dimension.getEntities({ families: ['undead'], location: from, maxDistance: C.retreat })) flee(ally, from, 18);
  }, 10);
});
