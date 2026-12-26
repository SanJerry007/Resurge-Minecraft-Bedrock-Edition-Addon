// 灾厄村民。掠夺者放完箭就地立起木板，躲在后面装填。卫道士的斧头劈得开木门木墙，第二条命是一阵狂怒，流光了血才停。
// 唤魔者在场，倒下的掠夺者和卫道士就还能再站起来，所以先放倒他。他自己带着一个不死图腾。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { leadShots } from '../core/aim.js';
import { kindAt } from '../core/blocks.js';
import { act } from '../core/body.js';
import { breach, endBreach } from '../core/breach.js';
import { TONE, motes } from '../core/fx.js';
import { alive, beforeHurt, healthOf, restore } from '../core/health.js';
import { during, lying, memoryOf, mind } from '../core/mind.js';
import { findPath } from '../core/path.js';
import { placeBlock } from '../core/place.js';
import { FINAL, secondLife, severed } from '../core/second_life.js';
import { blockBetween, canSee } from '../core/senses.js';
import { SIDES, above, center, distance, shift } from '../core/space.js';
import { drive, hold, standing } from '../core/walker.js';

const { second_life: { still_ticks: STILL, rise_ticks: RISE }, illager: { pillager: P, vindicator: V, evoker: E } } = CONFIG;
const PILLAGER = 'minecraft:pillager', VINDICATOR = 'minecraft:vindicator', EVOKER = 'minecraft:evocation_illager';
const PLANK = 'minecraft:dark_oak_planks';

// 真的死了，算在放倒它的人头上
const finish = (mob, killer) => mob.applyDamage(1000, killer?.isValid ? { cause: 'entityAttack', damagingEntity: killer } : undefined);

// ---- 掠夺者 ----
// 从 from 看向 to，四个方向里最正的一个
const facing = (from, to) => SIDES.map(([x, z]) => [x, z, x * (to.x - from.x) + z * (to.z - from.z)]).sort((a, b) => b[2] - a[2])[0];

function takeCover(mob, target, own) {
  const dim = mob.dimension, feet = standing(dim, mob.location), old = own.cover;
  if (old && kindAt(dim, old).floor && distance(old, feet) < P.return_distance) { // 跑回上次的木板后面
    const [dx, dz] = facing(old, target.location);
    findPath({ dim, from: feet, to: shift(old, -dx, 0, -dz), near: 0 }).then((path) => {
      if (!path?.complete || !alive(mob)) return;
      const walker = drive(mob);
      walker.follow(path.steps);
      during(mob, P.reload_ticks, () => { if (walker.done && target.isValid) mob.lookAt(target.getHeadLocation()); }, () => walker.release());
    });
    return;
  }
  const [dx, dz] = facing(feet, target.location), front = shift(feet, dx, 0, dz), top = shift(front, 0, 1, 0);
  if (!world.gameRules.mobGriefing || !kindAt(dim, shift(front, 0, -1, 0)).floor || !kindAt(dim, top).open) return;
  own.cover = front;
  during(mob, P.reload_ticks, (n) => { // 看着那里放下一块，再往上放一块
    if (lying.has(mob.id)) return false;
    hold(mob, 4);
    const at = n < 9 ? front : top;
    if (n === 1 || n === 9) act(mob, center(at, 0.5), 'place');
    return (n !== 4 && n !== 12) || placeBlock(dim, at, PLANK, { seconds: P.cover_seconds, by: mob });
  });
}

leadShots([PILLAGER], CONFIG.archer);
mind([PILLAGER], (mob, { target, gap, own }) => { own.foe = gap < 3 || mob.getComponent('minecraft:riding') ? undefined : target; });
// 箭一出手就去躲。一次射出好几支的弩，只算一回
world.afterEvents.entitySpawn.subscribe(({ entity: shot }) => {
  const mob = shot.isValid && shot.typeId === 'minecraft:arrow' ? shot.getComponent('minecraft:projectile').owner : undefined;
  if (mob?.typeId !== PILLAGER) return;
  const own = memoryOf(mob), now = system.currentTick;
  if (!own.foe?.isValid || own.hid === now) return;
  own.hid = now;
  takeCover(mob, own.foe, own);
});

// ---- 卫道士 ----
mind([VINDICATOR], (mob, { target, gap, now }) => {
  if (gap > V.range || canSee(mob, target) || !world.gameRules.mobGriefing) endBreach(mob);
  else breach(mob, target, now, { maxHardness: V.max_hardness, digSpeed: V.dig_speed, only: 'wood' });
});

secondLife(VINDICATOR, {
  chance: V.berserk_chance, fall: 'drowned', voice: ['mob.vindicator.death', 'mob.vindicator.celebrate'],
  begin(mob, killer) {
    const ticks = V.berserk_seconds * 20, health = healthOf(mob), each = health.effectiveMax * V.berserk_health / ticks;
    memoryOf(mob).raised = true;
    restore(mob, V.berserk_health);
    mob.addEffect('strength', ticks, { amplifier: 0, showParticles: false });
    mob.addEffect('speed', ticks, { amplifier: 1, showParticles: false });
    during(mob, ticks, (n) => {
      if (health.currentValue <= each) return false;
      health.setCurrentValue(health.currentValue - each);
      if (n % 5 === 0) motes(mob.dimension, above(mob.location, 1), TONE.rust, 3, 0.4);
      return true;
    }, () => finish(mob, killer));
  },
});

// ---- 倒下的同伴：附近有唤魔者就先躺着，等他叫起来，每个只有一回。没等到，或者唤魔者先倒下了，他们就真的死了 ----
const FALLEN = { [PILLAGER]: { shape: 'zombie', voice: 'mob.pillager' }, [VINDICATOR]: { shape: 'drowned', voice: 'mob.vindicator' } };
const REST = 60; // 躺着的动作隔几刻续一次，后来的人也看得到
const bodies = new Map(); // 生物 id -> { mob, killer, since, until, caller }
const calledBy = (mob) => mob.dimension.getEntities({ type: EVOKER, location: mob.location, maxDistance: E.range }).some(alive);

beforeHurt((event) => {
  const { hurtEntity: mob, damageSource } = event;
  if (event.cancel || !FALLEN[mob.typeId] || healthOf(mob).currentValue > 0 || memoryOf(mob).raised) return;
  if (FINAL.includes(damageSource.cause) || severed(damageSource) || mob.getComponent('minecraft:riding') || !calledBy(mob)) return;
  event.cancel = true;
  system.run(() => { if (alive(mob)) fall(mob, damageSource.damagingEntity); });
});

function fall(mob, killer) {
  const { shape, voice } = FALLEN[mob.typeId], since = system.currentTick;
  memoryOf(mob).raised = true;
  lying.add(mob.id);
  bodies.set(mob.id, { mob, killer, since, until: since + E.fallen_seconds * 20 });
  mob.triggerEvent('resurge:still');
  mob.dimension.playSound(`${voice}.death`, mob.location);
  mob.playAnimation(`animation.resurge.lie_${shape}`);
}

function rise(mob) {
  const { shape, voice } = FALLEN[mob.typeId];
  bodies.delete(mob.id);
  mob.dimension.playSound(`${voice}.idle`, mob.location, { pitch: 0.6, volume: 1.5 });
  mob.playAnimation(`animation.resurge.rise_${shape}`);
  during(mob, RISE, undefined, () => {
    lying.delete(mob.id);
    mob.triggerEvent('resurge:stir');
    restore(mob, E.raised_health);
  });
}

system.runInterval(() => {
  const now = system.currentTick;
  for (const [id, { mob, killer, since, until }] of bodies) {
    if (alive(mob) && now < until && calledBy(mob)) {
      hold(mob, 4);
      if ((now - since) % REST === 0) mob.playAnimation(`animation.resurge.rest_${FALLEN[mob.typeId].shape}`);
      continue;
    }
    bodies.delete(id);
    lying.delete(id);
    if (alive(mob)) finish(mob, killer);
  }
}, 1);

// ---- 唤魔者：转向倒下的一个，举起双手，三秒以后他站起来。打中唤魔者就断了，过一阵他还会再试 ----
mind([EVOKER], (mob, { own, now }) => {
  if (now < (own.rest ?? 0)) return;
  const dim = mob.dimension, body = [...bodies.values()].find(({ mob: one, since, caller }) => now - since > STILL && !(caller && alive(caller))
    && one.dimension.id === dim.id && distance(one.location, mob.location) < E.range && !blockBetween(dim, mob.getHeadLocation(), above(one.location, 0.5)));
  if (body) call(mob, own, body);
});

function call(mob, own, body) {
  const dim = mob.dimension, { mob: one } = body, now = system.currentTick;
  own.rest = now + E.ritual_ticks + E.cooldown_seconds * 20;
  body.caller = mob;
  body.until = Math.max(body.until, now + E.ritual_ticks + 20);
  mob.triggerEvent('resurge:still');
  mob.lookAt(one.location);
  mob.playAnimation('animation.resurge.call');
  dim.playSound('mob.evocation_illager.prepare_wololo', mob.location, { pitch: 0.7, volume: 2 });
  during(mob, E.ritual_ticks, (n) => {
    if (own.hurt > now || lying.has(mob.id) || !bodies.has(one.id)) return false;
    if (n % 4 === 0) motes(dim, above(one.location, 0.3), TONE.dust, 3, 0.7);
    return true;
  }, () => {
    body.caller = undefined;
    mob.triggerEvent('resurge:stir');
    if (lying.has(mob.id)) return;
    if (own.hurt > now) return void mob.playAnimation('animation.resurge.stand');
    if (!bodies.has(one.id)) return;
    dim.playSound('mob.evocation_illager.cast_spell', one.location, { pitch: 0.7, volume: 1.5 });
    rise(one);
  });
}

secondLife(EVOKER, {
  chance: E.totem_chance, fall: 'drowned', voice: ['mob.evocation_illager.death', 'mob.evocation_illager.ambient'],
  begin(mob) {
    restore(mob, E.totem_health);
    mob.dimension.playSound('random.totem', mob.location, { pitch: 0.6 });
    motes(mob.dimension, above(mob.location, 1), TONE.dust, 20, 0.7);
  },
});

// 躺着的时候退出了世界，回来是站着的
world.afterEvents.entityLoad.subscribe(({ entity }) => { if (FALLEN[entity.typeId] || entity.typeId === EVOKER) entity.triggerEvent('resurge:stir'); });
