// 灾厄村民：有纪律的军队。掠夺者放完箭就躲到木板后面装填，卫道士劈开木墙，唤魔者把倒下的同伴叫回来。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { distance, kindAt, shift } from '../core/blocks.js';
import { breach, endBreach } from '../core/breach.js';
import { COLOR, ring, sparkle } from '../core/fx.js';
import { during, memoryOf, mind } from '../core/mind.js';
import { findPath } from '../core/path.js';
import { placeBlock } from '../core/place.js';
import { secondLife } from '../core/second_life.js';
import { canSee } from '../core/senses.js';
import { drive, hold, standing } from '../core/walker.js';

const { pillager: P, vindicator: V, evoker: E } = CONFIG.illager;
const PILLAGER = 'minecraft:pillager', VINDICATOR = 'minecraft:vindicator', EVOKER = 'minecraft:evocation_illager', VEX = 'minecraft:vex';
const PLANK = 'minecraft:dark_oak_planks';
const above = ({ x, y, z }, h) => ({ x, y: y + h, z });

// ---- 掠夺者：放一箭，立起木板，躲在后面装填 ----
// 从 from 看向 to，四个方向里最正的一个
const facing = (from, to) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]) => [x, z, x * (to.x - from.x) + z * (to.z - from.z)]).sort((a, b) => b[2] - a[2])[0];

function takeCover(mob, target, own) {
  const dim = mob.dimension, feet = standing(dim, mob.location), old = own.cover;
  if (old && kindAt(dim, old).floor && distance(old, feet) < P.return_distance) {
    const [dx, dz] = facing(old, target.location);
    findPath({ dim, from: feet, to: shift(old, -dx, 0, -dz), near: 0 }).then((path) => {
      if (!path?.complete || !mob.isValid) return;
      drive(mob).follow(path.steps);
      system.runTimeout(() => drive(mob).release(), P.reload_ticks);
    });
    return;
  }
  const [dx, dz] = facing(feet, target.location), front = shift(feet, dx, 0, dz);
  if (!world.gameRules.mobGriefing || !kindAt(dim, shift(front, 0, -1, 0)).floor || !kindAt(dim, shift(front, 0, 1, 0)).open) return;
  if (!placeBlock(dim, front, PLANK, P.cover_seconds)) return;
  placeBlock(dim, shift(front, 0, 1, 0), PLANK, P.cover_seconds);
  own.cover = front;
}

mind([PILLAGER], (mob, { target, gap, own }) => {
  if (own.shot === own.hid || gap < 3) return; // shot 由 archers.js 在箭射出时记下
  own.hid = own.shot;
  takeCover(mob, target, own);
});

// ---- 卫道士：斧头能砍的方块挡不住它 ----
mind([VINDICATOR], (mob, { target, gap, own, now }) => {
  if (own.berserk) return;
  if (gap > V.range || canSee(mob, target) || !world.gameRules.mobGriefing) endBreach(mob);
  else breach(mob, target, now, { maxHardness: V.max_hardness, digSpeed: V.dig_speed, only: 'wood' });
});

// 狂怒：拖着最后一口气见什么砍什么，时间到了自己倒下
secondLife(VINDICATOR, {
  chance: V.berserk_chance,
  begin(mob) {
    const health = mob.getComponent('minecraft:health'), ticks = V.berserk_seconds * 20;
    endBreach(mob);
    memoryOf(mob).berserk = true;
    health.setCurrentValue(health.effectiveMax * V.berserk_health);
    mob.triggerEvent('minecraft:start_johnny');
    mob.addEffect('strength', ticks, { amplifier: 0, showParticles: false });
    mob.addEffect('speed', ticks, { amplifier: 1, showParticles: false });
    mob.dimension.playSound('mob.vindicator.celebrate', mob.location, { pitch: 0.6, volume: 2 });
    during(mob, ticks, (n) => { if (n % 6 === 0) sparkle(mob.dimension, above(mob.location, 1), COLOR.blood, 3, 0.5); }, () => mob.kill());
  },
});

// ---- 唤魔者：叫回倒下的同伴，每个只能叫回一次。打中它就能打断 ----
const fallen = []; // { type, dim, at, until }
world.afterEvents.entityDie.subscribe(({ deadEntity: mob }) => {
  if (![PILLAGER, VINDICATOR].includes(mob.typeId) || memoryOf(mob).revived) return;
  fallen.push({ type: mob.typeId, dim: mob.dimension.id, at: mob.location, until: system.currentTick + E.fallen_seconds * 20 });
});

function revive(mob, own, soul) {
  const dim = mob.dimension, started = system.currentTick;
  own.casting = true;
  dim.playSound('mob.evocation_illager.prepare_wololo', mob.location, { volume: 2 });
  during(mob, E.ritual_ticks, (n) => {
    if (own.hurt > started) return false;
    hold(mob, 4);
    if (n % 6 !== 0) return true;
    ring(dim, soul.at, COLOR.void, 1.2);
    sparkle(dim, above(mob.location, 2.2), COLOR.void, 4, 0.5);
    return true;
  }, () => {
    own.casting = false;
    own.rest = system.currentTick + E.cooldown_seconds * 20;
    if (own.hurt > started) return void dim.playSound('random.fizz', mob.location);
    const back = dim.spawnEntity(soul.type, soul.at), health = back.getComponent('minecraft:health');
    memoryOf(back).revived = true;
    health.setCurrentValue(health.effectiveMax / 2);
    sparkle(dim, above(soul.at, 1), COLOR.void, 20, 0.8);
    dim.playSound('mob.evocation_illager.cast_spell', soul.at, { volume: 2 });
  });
}

mind([EVOKER], (mob, { own, now }) => {
  while (fallen.length && fallen[0].until < now) fallen.shift();
  if (own.casting || now < (own.rest ?? 0)) return;
  const i = fallen.findIndex((f) => f.dim === mob.dimension.id && distance(f.at, mob.location) < E.range);
  if (i >= 0) revive(mob, own, fallen.splice(i, 1)[0]);
});
world.afterEvents.entityHurt.subscribe(({ hurtEntity: mob }) => {
  if (mob.typeId === EVOKER) memoryOf(mob).hurt = system.currentTick;
});

// 不死图腾：它身上不止一个
secondLife(EVOKER, {
  chance: E.totem_chance,
  begin(mob) {
    const health = mob.getComponent('minecraft:health');
    health.setCurrentValue(health.effectiveMax / 2);
    mob.addEffect('speed', 100, { amplifier: 1 });
    mob.dimension.playSound('random.totem', mob.location, { volume: 2 });
    mob.dimension.spawnParticle('minecraft:totem_particle', above(mob.location, 1));
  },
});

// ---- 恼鬼：替唤魔者挡箭，唤魔者一死就散 ----
world.beforeEvents.entityHurt.subscribe((event) => {
  const { hurtEntity: mob, damageSource, damage } = event;
  if (event.cancel || mob.typeId !== EVOKER || damageSource.cause !== 'projectile') return;
  const guard = mob.dimension.getEntities({ type: VEX, location: mob.location, maxDistance: E.guard_range, closest: 1 })[0];
  if (!guard) return;
  event.cancel = true;
  const by = damageSource.damagingEntity;
  system.run(() => {
    if (!guard.isValid) return;
    if (mob.isValid) guard.teleport(above(mob.location, 1));
    guard.applyDamage(damage, by?.isValid ? { cause: 'entityAttack', damagingEntity: by } : undefined);
  });
});
world.afterEvents.entityDie.subscribe(({ deadEntity: mob }) => {
  const dim = mob.dimension, near = { location: mob.location, maxDistance: 32 };
  if (dim.getEntities({ type: EVOKER, ...near }).some((e) => e.id !== mob.id)) return; // 还有别的唤魔者
  for (const vex of dim.getEntities({ type: VEX, ...near })) {
    sparkle(dim, vex.location, COLOR.ice, 6, 0.3);
    vex.remove();
  }
}, { entityTypes: [EVOKER] });
