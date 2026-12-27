// 极寒之噬：雪地里的僵尸。
//   踏水成冰 走近的水面会冻住，水沟和水流拦不住它，也拦不住跟在后面的同伴
//   冰封     受到致命一击时把自己封进冰里。冰先被砸开，它就真的死了；没人去砸，它就带着狂暴破冰而出
import { BlockVolume, system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { take } from '../core/body.js';
import { TONE, motes, ring } from '../core/fx.js';
import { during, getUp, layDown } from '../core/mind.js';
import { freezeWater, isClear, placeBlock, recall } from '../core/place.js';
import { secondLife } from '../core/second_life.js';
import { playersIn } from '../core/senses.js';
import { above, cell, center, direction, same, shift } from '../core/space.js';
import { hold, standing } from '../core/walker.js';

const F = CONFIG.frostbite;
const CALM = 'minecraft:frostbite', RAGED = 'resurge:frostbite_raged', SHELL = 'minecraft:packed_ice';
const WATER = { includeTypes: ['minecraft:water', 'minecraft:flowing_water'] };

// ---- 踏水成冰。有东西泡在里面的那一格不冻 ----
function freeze(mob, radius) {
  const dim = mob.dimension, feet = cell(mob.location), area = new BlockVolume(shift(feet, -radius, -1, -radius), shift(feet, radius, 0, radius));
  for (const c of dim.getBlocks(area, WATER, true).getBlockLocationIterator()) {
    const block = dim.getBlock(c);
    if (!block?.above()?.isAir || dim.getEntities({ location: center(c), maxDistance: 0.9 }).length) continue;
    freezeWater(block, F.ice_seconds);
  }
}
system.runInterval(() => {
  if (!world.gameRules.mobGriefing) return;
  const dim = world.getDimension('overworld');
  [CALM, RAGED].forEach((type, raged) => { for (const mob of dim.getEntities({ type })) freeze(mob, F.path_radius[raged]); });
}, 5);

// ---- 冰封 ----
const sealed = new Map(); // 生物 id -> { mob, cells, breaker }
// 致命的那一下把它打退几步，身边一空出来就冻住。从这时到冰碎，外面打不到它
function stagger(mob, killer) {
  const dim = mob.dimension, room = () => {
    const feet = standing(dim, mob.location);
    return [feet, shift(feet, 0, 1, 0)];
  };
  layDown(mob);
  if (killer) {
    const { x, z } = direction(killer.location, mob.location);
    mob.applyKnockback({ x: x * 0.6, z: z * 0.6 }, 0.3);
  }
  during(mob, 20, (n) => {
    take(mob, 4);
    return n < 4 || !mob.isOnGround || !room().every((c) => isClear(dim, c, mob));
  }, () => seal(mob, room()));
}

function seal(mob, room) {
  const dim = mob.dimension, at = center(room[0]), ticks = F.seal_seconds * 20;
  const cells = world.gameRules.mobGriefing ? room.filter((c) => placeBlock(dim, c, SHELL, { seconds: F.seal_seconds + 2, by: mob })) : [], own = { mob, cells };
  if (!cells.length) return rise(mob);
  sealed.set(mob.id, own);
  dim.playSound('random.glass', at, { pitch: 0.5, volume: 2 });
  mob.playAnimation('animation.resurge.sealed', { controller: 'resurge.pose' }); // 身子缩进冰里，只有两只手伸在外面
  during(mob, ticks, (n) => {
    if (cells.some((c) => dim.getBlock(c)?.typeId !== SHELL)) own.broken ??= n;
    if (own.broken < n - 1) return false; // 等到知道是谁砸的
    hold(mob, 4);
    mob.teleport(at);
    if (n % 10 === 0) {
      ring(dim, at, F.shatter_radius);
      dim.playSound('random.glass', at, { pitch: 0.6 + n / ticks, volume: 0.6 });
    }
  }, () => shatter(own, at));
}

function shatter({ mob, cells, breaker }, at) {
  const dim = mob.dimension, whole = cells.every((c) => dim.getBlock(c)?.typeId === SHELL);
  sealed.delete(mob.id);
  for (const c of cells) recall(dim, c);
  dim.playSound('random.glass', at, { pitch: 0.8, volume: 2 });
  motes(dim, above(at, 1), TONE.frost, 30, whole ? F.shatter_radius * 0.7 : 1);
  if (!whole) {
    getUp(mob);
    return mob.applyDamage(1000, { cause: 'entityAttack', damagingEntity: breaker?.isValid ? breaker : undefined });
  }
  for (const p of playersIn(dim, { location: at, maxDistance: F.shatter_radius })) p.addEffect('freezing', F.shatter_seconds * 20, { amplifier: 1, showParticles: false });
  rise(mob);
}
function rise(mob) {
  getUp(mob);
  mob.triggerEvent('resurge:rage');
}
secondLife(CALM, { chance: CONFIG.rebirth.chance, begin: stagger });

world.afterEvents.playerBreakBlock.subscribe(({ player, block }) => {
  for (const own of sealed.values()) if (own.cells.some((c) => same(c, block.location))) own.breaker = player;
});
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => sealed.delete(removedEntityId));
