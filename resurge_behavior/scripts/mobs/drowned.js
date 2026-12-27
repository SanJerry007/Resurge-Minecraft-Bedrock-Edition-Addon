// 溺尸：水里的事归它管。船停着，它就在底下敲，敲三下就把船掀翻；人在水里，它从下面抓住脚往下拽。
// 一直划着，它就敲不着；打它一下，它就松手。够不着你的时候，它停在水里抬头看着你。
// 三叉戟会预判。狂暴溺尸扔的是雷霆三叉戟，会引雷。
import { BlockVolume, system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { leadShots } from '../core/aim.js';
import { act, face, free, take } from '../core/body.js';
import { kindAt } from '../core/blocks.js';
import { ring } from '../core/fx.js';
import { footing } from '../core/ground.js';
import { beforeHurt } from '../core/health.js';
import { linger } from '../core/linger.js';
import { during, memoryOf, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { canSee, mountOf, speedOf } from '../core/senses.js';
import { above, around, cell, center, distance, flat, shift } from '../core/space.js';
import { bubbles, sparks } from '../core/sparks.js';

const { every_seconds: EVERY, reach: REACH, swim: SWIM, capsize: CAPSIZE, grab: GRAB, trident: TRIDENT, bolt: BOLT } = CONFIG.drowned;
const TYPES = ['minecraft:drowned', 'resurge:drowned_raged'];
const HIT = 5; // 挥手以后第几刻敲到船底
const spared = new Map(); // 玩家 id -> 到什么时候为止不会再被抓或掀船

leadShots(TYPES, TRIDENT);
// 引雷：三叉戟插在哪里，哪里就冒电花，过一会儿落下一道雷，走开就没事。水里和有屋顶的地方引不来。
// 雷点着的火当场就灭，烧不了房子。一道雷会连闪好几下，每闪一下都可能点着
const fires = (dim, at) => [...dim.getBlocks(new BlockVolume(shift(at, -2, -2, -2), shift(at, 2, 2, 2)), { includeTypes: ['minecraft:fire'] }, true).getBlockLocationIterator()];
const precious = (dim, at) => ['minecraft:item', 'minecraft:villager_v2'].some((type) => dim.getEntities({ type, location: at, maxDistance: 4 }).length); // 雷会烧掉地上的东西，把村民变成女巫，有这些就不落
function strike(dim, at) {
  if (!dim.isChunkLoaded(at) || precious(dim, at)) return;
  const name = ({ x, y, z }) => `${x} ${y} ${z}`, old = new Set(fires(dim, at).map(name));
  dim.spawnEntity('minecraft:lightning_bolt', at);
  for (let t = 2; t <= 40; t += 2) system.runTimeout(() => {
    for (const f of fires(dim, at)) if (!old.has(name(f))) dim.setBlockType(f, 'minecraft:air');
  }, t);
}
for (const hit of [world.afterEvents.projectileHitEntity, world.afterEvents.projectileHitBlock]) {
  hit.subscribe(({ source, projectile, dimension: dim, location }) => {
    if (source?.typeId !== TYPES[1] || !projectile.isValid || !projectile.addTag('resurge_spent')) return; // 弹到地上不算第二次
    const own = memoryOf(source), now = system.currentTick, { x, y, z } = cell(location), feet = footing(dim, x, y, z, { reach: 6 });
    if (now < (own.bolt ?? 0) || !feet) return;
    const at = center(feet);
    if (precious(dim, at) || dim.getBlockFromRay(above(at, 1.5), { x: 0, y: 1, z: 0 }, { maxDistance: 384 })) return;
    own.bolt = now + BOLT.every_seconds * 20;
    for (let t = 0; t < BOLT.warn_ticks; t += 8) system.runTimeout(() => {
      ring(dim, at, BOLT.radius);
      sparks(dim, above(at, 0.4), 14, 0.5);
      if (dim.isChunkLoaded(at)) dim.playSound('ambient.weather.lightning.impact', at, { pitch: 1.4 + t / 40 });
    }, t);
    system.runTimeout(() => strike(dim, at), BOLT.warn_ticks);
  });
}

// 它在 at 底下的位置：伸手刚好够到，稍微偏向它来的那一边，抬头才有方向
function under(mob, at) {
  const p = mob.location, d = flat(p, at) || 1, out = Math.min(d, 0.6) / d;
  return shift(at, (p.x - at.x) * out, -2, (p.z - at.z) * out);
}
// 朝 at 游
function swim(mob, at) {
  const p = mob.location, v = mob.getVelocity(), d = distance(p, at) || 1, k = Math.min(SWIM, d) / d;
  mob.applyImpulse({ x: (at.x - p.x) * k - v.x, y: (at.y - p.y) * k - v.y, z: (at.z - p.z) * k - v.z });
}

// 手上正忙着的时候不咬人
beforeHurt((event) => {
  const { cause, damagingEntity: by } = event.damageSource;
  if (cause === 'entityAttack' && by && memoryOf(by).handsFull) event.cancel = true;
});
// 接下来 ticks 刻里每刻执行 step，挨了打或者 step 返回 false 就停手
function hands(mob, ticks, step) {
  const own = memoryOf(mob), since = system.currentTick;
  own.handsFull = true;
  during(mob, ticks, (n) => !(own.hurt > since) && step(n), () => {
    own.handsFull = false;
    free(mob);
  });
}

function capsize(mob, boat) {
  const dim = mob.dimension, from = boat.location, { knocks, knock_ticks: gap, slip, up, aside } = CAPSIZE;
  hands(mob, knocks * gap, (n) => {
    if (!boat.isValid || distance(boat.location, from) > slip) return false;
    const hull = boat.location, beat = n % gap;
    take(mob, 4);
    swim(mob, under(mob, hull));
    if (beat === 1) act(mob, hull, 'swing', gap);
    if (beat === HIT) {
      dim.playSound('hit.wood', hull, { pitch: 0.6, volume: 2 });
      boat.applyDamage(1, { cause: 'entityAttack', damagingEntity: mob }); // 船身晃一下
      bubbles(dim, above(hull, -0.5), 16, 1.3); // 从船两边冒上来
    }
    if (n < knocks * gap) return true;
    const p = mob.location, angle = Math.atan2(hull.z - p.z, hull.x - p.x) + (Math.random() - 0.5) * 2; // 往它对面那一侧弹开，免得落下来把它也载走
    boat.getComponent('minecraft:rideable').ejectRiders();
    boat.setRotation({ x: 0, y: boat.getRotation().y + 180 });
    boat.applyImpulse({ x: Math.cos(angle) * aside, y: up, z: Math.sin(angle) * aside });
    dim.playSound('random.splash', hull, { pitch: 0.7, volume: 2 });
    bubbles(dim, above(hull, -0.5), 40, 1.3);
    return false;
  });
}

function grab(mob, target) {
  const dim = mob.dimension;
  dim.playSound('mob.drowned.say_water', target.location, { pitch: 0.6, volume: 2 });
  hands(mob, GRAB.warn_ticks + GRAB.seconds * 20, (n) => {
    if (!target.isValid || !target.isInWater) return false;
    const feet = target.location, below = under(mob, feet);
    if (n > GRAB.warn_ticks && distance(mob.location, below) > GRAB.hold) return false; // 没追上，或者被你挣开了
    take(mob, 4);
    swim(mob, below);
    if (n % 8 === 1) act(mob, feet);
    if (n % 3 === 0) bubbles(dim, feet, 5, 0.6);
    if (n > GRAB.warn_ticks) target.applyKnockback({ x: 0, z: 0 }, GRAB.pull);
    return true;
  });
}

// 船碰到什么都会带上，把它也带了上去。水里的就从船边翻下去，先挑朝着你的那边；岸上的下不来，只转头看着你
function leave(mob, boat, target) {
  const dim = mob.dimension, at = boat.location, t = target.location, angle = Math.atan2(t.z - at.z, t.x - at.x);
  const side = boat.isInWater && [-1.8, -0.6].flatMap((h) => [0, 1, -1, 2].map((k) => around(at, angle + k * Math.PI / 2, 1.5, h))).find((to) => !kindAt(dim, cell(to)).floor);
  if (!side) { face(mob, target.getHeadLocation()); return; }
  boat.getComponent('minecraft:rideable').ejectRider(mob);
  mob.teleport(side);
  bubbles(dim, side, 10, 0.6);
}

const deep = (e) => [1, 2].every((h) => !kindAt(e.dimension, cell(above(e.location, -h))).floor); // 底下两格都没有东西挡着，它钻得进去
mind(TYPES, (mob, { target, own, now }) => {
  const seat = mountOf(mob);
  if (seat?.typeId.includes('boat')) leave(mob, seat, target);
  if (seat || own.handsFull || !mob.isInWater) return;
  const boat = mountOf(target), { x, z } = speedOf(target), at = (boat ?? target).location, p = mob.location;
  if (now >= (spared.get(target.id) ?? 0) && distance(p, under(mob, at)) <= REACH && deep(boat ?? target)) {
    const still = boat?.typeId.includes('boat') && Math.hypot(x, z) < CAPSIZE.still_speed;
    if (still || (!boat && target.isInWater)) {
      if (still) capsize(mob, boat); else grab(mob, target);
      for (const one of boat?.getComponent('minecraft:rideable').getRiders() ?? [target]) spared.set(one.id, now + EVERY[moonLevel()] * 20);
      return;
    }
  }
  const armed = mob.getComponent('minecraft:skin_id')?.value === 1; // 拿着三叉戟，见 entities/drowned.json
  linger(mob, target, () => mob.isInWater && !own.handsFull, () => {
    const sees = canSee(mob, target), on = mountOf(target), aim = on ? deep(on) && under(mob, on.location) : target.isInWater && target.location;
    if (armed && sees) mob.addEffect('slowness', 4, { amplifier: 9, showParticles: false }); else take(mob, 4); // 扔三叉戟是它自己的本事，借走了身子就扔不出来
    swim(mob, sees && !armed && aim || { ...mob.location, y: p.y }); // 看得见水里的你，就直直游过来；你坐在船上，就游到船底下。停着的让同伴挤开了，就停在新的地方
    face(mob, target.getHeadLocation());
  });
});
