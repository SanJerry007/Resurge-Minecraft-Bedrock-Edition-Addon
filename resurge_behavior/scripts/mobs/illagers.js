// 灾厄村民。掠夺者放完箭就地立起木板，躲在后面低头装填，装好了再往旁边迈一步，探出身来。卫道士的斧头劈得开木门木墙，第二条命是一阵狂怒，流光了血才停。
// 唤魔者在场，倒下的掠夺者和卫道士就还能再站起来，所以先放倒他。他自己带着一个不死图腾。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { leadShots } from '../core/aim.js';
import { kindAt } from '../core/blocks.js';
import { act, face, free, gaze, regard } from '../core/body.js';
import { breach, endBreach } from '../core/breach.js';
import { halt } from '../core/charge.js';
import { TONE, motes } from '../core/fx.js';
import { alive, beforeHurt, finish, healthOf, restore } from '../core/health.js';
import { linger } from '../core/linger.js';
import { during, lying, memoryOf, mind } from '../core/mind.js';
import { findPath } from '../core/path.js';
import { placeBlock } from '../core/place.js';
import { FINAL, bed, secondLife, severed, topple } from '../core/second_life.js';
import { blockBetween, canSee } from '../core/senses.js';
import { SIDES, above, center, distance, shift } from '../core/space.js';
import { drive, hold, standing } from '../core/walker.js';

const { second_life: { still_ticks: STILL, rise_ticks: RISE }, illager: { pillager: P, vindicator: V, evoker: E } } = CONFIG;
const PILLAGER = 'minecraft:pillager', VINDICATOR = 'minecraft:vindicator', EVOKER = 'minecraft:evocation_illager';
const PLANK = 'minecraft:dark_oak_planks';

// ---- 掠夺者 ----
const PLACED = 14; // 从这一刻起木板已经立好了
const STRIDE = 1.3; // 躲进去的步子比平常快
const REACH = 7.8, AIM = 60; // 这么近就射得到了（射程在实体文件里，是 8 格）；从木板后面走出来，最多用这么多刻射出下一箭
// 从 from 看向 to，四个方向里最正的一个
const facing = (from, to) => SIDES.map(([x, z]) => [x, z, x * (to.x - from.x) + z * (to.z - from.z)]).sort((a, b) => b[2] - a[2])[0];

function takeCover(mob, target, own) {
  const dim = mob.dimension, feet = standing(dim, mob.location), since = system.currentTick;
  const again = own.cover && kindAt(dim, own.cover).floor && distance(own.cover, feet) < P.return_distance; // 上次的木板还在旁边，就跑回它后面
  const [dx, dz] = facing(again ? own.cover : feet, target.location);
  const front = again ? own.cover : shift(feet, dx, 0, dz), top = shift(front, 0, 1, 0), behind = shift(front, -dx, 0, -dz);
  if (!again && (!world.gameRules.mobGriefing || !kindAt(dim, shift(front, 0, -1, 0)).floor || !kindAt(dim, top).open)) return;
  const walker = drive(mob), covered = () => own.hid === since && !(own.hurt > since) && !lying.has(mob.id) && target.isValid && kindAt(dim, front).floor; // 挨了打就不躲了
  const hide = (steps) => {
    walker.boost = STRIDE;
    walker.follow(steps);
    walker.watch = () => center(front, 0.9);
  };
  own.cover = front;
  if (again) findPath({ dim, from: feet, to: behind, near: 0 }).then((path) => { if (path?.complete && covered()) hide(path.steps); });
  during(mob, P.reload_ticks, (n) => {
    if (!again && n < PLACED) { // 看着那里放下一块，再往上放一块
      hold(mob, 4);
      const at = n < 9 ? front : top;
      if (n === 1 || n === 9) act(mob, center(at, 0.5), 'place', 5);
      return !(own.hurt > since) && ((n !== 4 && n !== 12) || placeBlock(dim, at, PLANK, { seconds: P.cover_seconds, by: mob }));
    }
    if (!covered()) return false;
    if (!again && n === PLACED) {
      hide([behind]);
      walker.settled = center(behind); // 已经站在那里了，不用为了站正再转身挪半步
    }
    if (walker.done && walker.settled && face(mob, center(front, 0.9))) walker.release(); // 躲好了就把身子还给他，他自己会装填
    if (!walker.steps && n < P.reload_ticks - 4) halt(mob); // 只是不让他走出去。压一次管四刻
    return true;
  }, () => {
    walker.boost = 1;
    walker.release();
    during(mob, AIM, () => { // 他从木板后面走出来，射得到人就站住，不再往前凑
      if (!covered()) return false;
      if (distance(mob.location, target.location) > REACH || !canSee(mob, target)) return true;
      halt(mob);
      gaze(mob, target.getHeadLocation());
      return true;
    });
  });
}

leadShots([PILLAGER], CONFIG.archer);
mind([PILLAGER], (mob, { target, gap, own }) => {
  const riding = mob.getComponent('minecraft:riding');
  own.foe = gap < 3 || riding ? undefined : target;
  if (riding) return;
  const idle = () => !(system.currentTick < own.hid + P.reload_ticks + AIM); // 不在木板后面躲着
  linger(mob, target, () => idle() && !canSee(mob, target), () => {
    rest(mob);
    face(mob, target.getHeadLocation());
  });
});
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
const bodies = new Map(); // 生物 id -> { mob, killer, step, since, until, caller }，step 让它躺好
const calledBy = (mob) => mob.dimension.getEntities({ type: EVOKER, location: mob.location, maxDistance: E.range }).some(alive);

beforeHurt((event) => {
  const { hurtEntity: mob, damageSource } = event;
  if (event.cancel || !FALLEN[mob.typeId] || healthOf(mob).currentValue > 0 || memoryOf(mob).raised) return;
  if (FINAL.includes(damageSource.cause) || severed(damageSource) || mob.getComponent('minecraft:riding') || !calledBy(mob)) return;
  const yaw = bed(mob);
  if (yaw === undefined) return; // 没有地方躺
  event.cancel = true;
  system.run(() => { if (alive(mob)) fall(mob, damageSource.damagingEntity, yaw); });
});

function fall(mob, killer, yaw) {
  const { shape, voice } = FALLEN[mob.typeId], since = system.currentTick;
  memoryOf(mob).raised = true;
  lying.add(mob.id);
  bodies.set(mob.id, { mob, killer, step: topple(mob, yaw), since, until: since + E.fallen_seconds * 20 });
  mob.dimension.playSound(`${voice}.death`, mob.location);
  mob.playAnimation(`animation.resurge.lie_${shape}`);
}

// 掠夺者停下来以后，原版还会沿着旧路带他往前挪，所以连脚步也压住
function rest(mob) {
  hold(mob, 4);
  halt(mob);
}

function rise(mob) {
  const { shape, voice } = FALLEN[mob.typeId];
  bodies.delete(mob.id);
  mob.dimension.playSound(`${voice}.idle`, mob.location, { pitch: 0.6, volume: 1.5 });
  mob.playAnimation(`animation.resurge.rise_${shape}`);
  during(mob, RISE, () => rest(mob), () => {
    lying.delete(mob.id);
    free(mob);
    restore(mob, E.raised_health);
  });
}

system.runInterval(() => {
  const now = system.currentTick;
  for (const [id, { mob, killer, step, since, until }] of bodies) {
    if (alive(mob) && now < until && calledBy(mob)) {
      step(now - since);
      halt(mob);
      if ((now - since) % REST === 0) mob.playAnimation(`animation.resurge.rest_${FALLEN[mob.typeId].shape}`);
      continue;
    }
    bodies.delete(id);
    lying.delete(id);
    if (alive(mob)) finish(mob, killer);
  }
}, 1);

// ---- 唤魔者：转向倒下的一个，举起双手，三秒以后他站起来。打中唤魔者就断了，过一阵他还会再试 ----
mind([EVOKER], (mob, { target, own, now }) => {
  if (canSee(mob, target)) regard(mob, 10, () => !own.calling && target.isValid && !mob.getComponent('minecraft:riding') && target.getHeadLocation()); // 站着的时候转过来，对着你
  if (now < (own.rest ?? 0)) return;
  const dim = mob.dimension, body = [...bodies.values()].find(({ mob: one, since, caller }) => now - since > STILL && !(caller && alive(caller))
    && one.dimension.id === dim.id && distance(one.location, mob.location) < E.range && !blockBetween(dim, mob.getHeadLocation(), above(one.location, 0.5)));
  if (body) call(mob, own, body);
});

function call(mob, own, body) {
  const dim = mob.dimension, { mob: one } = body, now = system.currentTick;
  own.calling = true;
  own.rest = now + E.ritual_ticks + E.cooldown_seconds * 20;
  body.caller = mob;
  body.until = Math.max(body.until, now + E.ritual_ticks + 20);
  mob.playAnimation('animation.resurge.call');
  dim.playSound('mob.evocation_illager.prepare_wololo', mob.location, { pitch: 0.7, volume: 2 });
  during(mob, E.ritual_ticks, (n) => {
    if (own.hurt > now || lying.has(mob.id) || !bodies.has(one.id)) return false;
    hold(mob, 4);
    face(mob, above(one.location, 0.3));
    if (n % 4 === 0) motes(dim, above(one.location, 0.3), TONE.dust, 3, 0.7);
    return true;
  }, () => {
    body.caller = undefined;
    own.calling = false;
    free(mob);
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
