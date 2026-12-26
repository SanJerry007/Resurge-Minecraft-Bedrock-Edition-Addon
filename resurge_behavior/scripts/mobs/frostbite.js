// 极寒之噬：雪地里的僵尸。
//   踏水成冰 走近的水面会冻住，水沟和水流拦不住它，也拦不住跟在后面的同伴
//   冰封     受到致命一击时把自己封进冰里。冰先被砸开，它就真的死了；没人去砸，它就带着狂暴破冰而出
import { BlockVolume, system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { center, same, shift } from '../core/blocks.js';
import { COLOR, ring, sparkle } from '../core/fx.js';
import { beforeHurt } from '../core/hurt.js';
import { during } from '../core/mind.js';
import { freezeWater, placeBlock } from '../core/place.js';
import { FINAL, secondLife } from '../core/second_life.js';
import { playersIn } from '../core/senses.js';
import { standing } from '../core/walker.js';

const F = CONFIG.frostbite;
const CALM = 'minecraft:frostbite', RAGED = 'resurge:frostbite_raged', SHELL = 'minecraft:packed_ice';
const WATER = { includeTypes: ['minecraft:water', 'minecraft:flowing_water'] };
const chill = (player, seconds) => player.addEffect('freezing', seconds * 20, { amplifier: 1 });

// ---- 踏水成冰。有东西泡在里面的那一格不冻 ----
function freeze(mob, radius) {
  const { dimension: dim, location: p } = mob, x = Math.floor(p.x), y = Math.floor(p.y + 0.01), z = Math.floor(p.z);
  const around = new BlockVolume({ x: x - radius, y: y - 1, z: z - radius }, { x: x + radius, y, z: z + radius });
  for (const c of dim.getBlocks(around, WATER, true).getBlockLocationIterator()) {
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

// ---- 冰球打中玩家也会冻人 ----
world.afterEvents.projectileHitEntity.subscribe((event) => {
  const raged = [CALM, RAGED].indexOf(event.source?.isValid ? event.source.typeId : ''), hit = event.getEntityHit()?.entity;
  if (raged >= 0 && hit?.isValid && hit.typeId === 'minecraft:player') chill(hit, F.ball_seconds[raged]);
});

// ---- 冰封 ----
const sealed = new Map(); // 生物 id -> { mob, cells, breaker }
export const isSealed = (mob) => sealed.has(mob.id);
function seal(mob) {
  const dim = mob.dimension, feet = standing(dim, mob.location), at = center(feet), ticks = F.seal_seconds * 20;
  const cells = world.gameRules.mobGriefing ? [feet, shift(feet, 0, 1, 0)].filter((c) => placeBlock(dim, c, SHELL, { seconds: F.seal_seconds + 2, by: mob })) : [];
  if (!cells.length) return mob.triggerEvent('resurge:rage');
  const own = { mob, cells };
  sealed.set(mob.id, own);
  mob.addEffect('slowness', ticks, { amplifier: 8, showParticles: false }); // 蜂群看到这个就不再指挥它
  dim.playSound('random.glass', at, { pitch: 0.5, volume: 2 });
  during(mob, ticks, (n) => {
    if (cells.some((c) => dim.getBlock(c)?.typeId !== SHELL)) own.broken ??= n;
    if (own.broken < n - 1) return false; // 等到知道是谁砸的
    mob.teleport(at);
    if (n % 10 === 0) {
      ring(dim, at, COLOR.ice, F.shatter_radius);
      dim.playSound('random.glass', at, { pitch: 0.6 + n / ticks, volume: 0.6 });
    }
  }, () => shatter(own, at));
}

function shatter({ mob, cells, breaker }, at) {
  const dim = mob.dimension, whole = cells.every((c) => dim.getBlock(c)?.typeId === SHELL);
  sealed.delete(mob.id);
  for (const c of cells) if (dim.getBlock(c)?.typeId === SHELL) dim.getBlock(c).setType('minecraft:air');
  dim.playSound('random.glass', at, { pitch: 0.8, volume: 2 });
  sparkle(dim, { x: at.x, y: at.y + 1, z: at.z }, COLOR.ice, 30, whole ? F.shatter_radius * 0.7 : 1);
  if (!whole) return mob.applyDamage(1000, { cause: 'entityAttack', damagingEntity: breaker?.isValid ? breaker : undefined });
  for (const p of playersIn(dim, { location: at, maxDistance: F.shatter_radius })) chill(p, F.shatter_seconds);
  mob.triggerEvent('resurge:rage');
}
secondLife(CALM, { chance: CONFIG.rebirth.chance, begin: seal });

// 冰没碎之前，外面打不到它
beforeHurt((event) => {
  if (isSealed(event.hurtEntity) && !FINAL.includes(event.damageSource.cause)) event.cancel = true;
});
world.afterEvents.playerBreakBlock.subscribe(({ player, block }) => {
  for (const own of sealed.values()) if (own.cells.some((c) => same(c, block.location))) own.breaker = player;
});
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => sealed.delete(removedEntityId));
