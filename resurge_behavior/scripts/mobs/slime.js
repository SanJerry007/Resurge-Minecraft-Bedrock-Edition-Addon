// 史莱姆：打散了还会重新聚起来。小的凑够三只变中的，中的凑够三只变大的。
// 史莱姆王：跳起来压向你站的地方，压中了就把你吞进去；倒下后的碎块不及时清掉，会再聚成一只。
import { BlockVolume, system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { COLOR, ring, sparkle } from '../core/fx.js';
import { groundAt, spotAround } from '../core/ground.js';
import { alive, healthOf } from '../core/health.js';
import { say } from '../core/hud.js';
import { during, memoryOf, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { playersIn } from '../core/senses.js';
import { above, center, direction, distance, flat, shift } from '../core/space.js';
import { hold } from '../core/walker.js';

const S = CONFIG.slime, K = S.king;
const TYPE = 'minecraft:slime', LARGE = 4, KING = 8;
const GROW = { 1: 'spawn_medium', 2: 'spawn_large' }; // 体型 -> 合并后的生成事件
const sizeOf = (mob) => mob.getComponent('minecraft:variant')?.value;
const pieces = new Set(); // 史莱姆王碎成的大史莱姆
const LEAVES = ['oak', 'spruce', 'birch', 'jungle', 'acacia', 'dark_oak', 'mangrove', 'cherry', 'pale_oak', 'azalea'].map((t) => `minecraft:${t}_leaves`).concat('minecraft:azalea_leaves_flowered');

mind([TYPE], (mob, { target, gap, own, now }) => {
  const size = sizeOf(mob);
  if (size === KING) return void reign(mob, target, gap, own, now);
  const royal = pieces.has(mob.id), wait = royal ? K.regrow_seconds : S.merge_seconds[moonLevel()];
  own.born ??= now;
  if (!wait || !(GROW[size] || royal) || now - own.born < wait * 20) return;
  const dim = mob.dimension, group = dim.getEntities({ type: TYPE, location: mob.location, maxDistance: royal ? K.regrow_range : S.merge_range })
    .filter((e) => alive(e) && sizeOf(e) === size && pieces.has(e.id) === royal && now - (memoryOf(e).born ?? now) >= wait * 20).slice(0, royal ? undefined : 3);
  const n = group.length;
  if (n < (royal ? 2 : 3)) return;
  const at = group.map((e) => e.location).reduce((a, b) => ({ x: a.x + b.x / n, y: Math.max(a.y, b.y), z: a.z + b.z / n }), { x: 0, y: -1e4, z: 0 });
  for (const e of group) {
    sparkle(dim, e.location, COLOR.poison, 6, 0.4);
    e.remove();
  }
  dim.playSound('mob.slime.squish', at, { pitch: 0.6, volume: 1.5 });
  const grown = dim.spawnEntity(TYPE, above(at, 0.1), { spawnEvent: royal ? 'resurge:spawn_king' : GROW[size] });
  if (royal) {
    memoryOf(grown).regrown = true;
    healthOf(grown).setCurrentValue(K.piece_health * n);
  }
});

// 被大史莱姆撞到会粘住
world.afterEvents.entityHurt.subscribe(({ hurtEntity, damageSource, damage }) => {
  const by = damageSource.damagingEntity;
  if (hurtEntity.typeId === 'minecraft:player' && by?.isValid && by.typeId === TYPE && sizeOf(by) >= LARGE) hurtEntity.addEffect('slowness', S.stick_seconds * 20, { amplifier: 2 });
  if (hurtEntity.typeId === TYPE && by?.typeId === 'minecraft:player') memoryOf(hurtEntity).pain = (memoryOf(hurtEntity).pain ?? 0) + damage;
});

// ---- 史莱姆王 ----
function reign(mob, target, gap, own, now) {
  const [near, far] = K.distance;
  if (own.busy || now < (own.rest ??= now + 20) || gap < near) return;
  own.rest = now + (gap > far ? K.travel_seconds : K.every_seconds) * 20;
  if (own.blocked) { // 上一跳被树或墙挡住了，换个法子
    own.blocked = false;
    return void melt(mob, target, own);
  }
  if (gap <= far) return void slam(mob, { ...target.location }, own);
  // 离得远就一路跳过来
  const from = mob.location, d = direction(from, target.location), x = from.x + d.x * far * 0.8, z = from.z + d.z * far * 0.8;
  const feet = groundAt(mob.dimension, Math.floor(x), Math.floor(z));
  if (feet) slam(mob, { x, y: feet.y, z }, own, K.height * 1.6);
}

// 你附近一块放得下它的空地
function clearing(dim, middle) {
  for (let i = 0; i < 24; i++) {
    const feet = spotAround(dim, middle, 9 + Math.random() * 6, { height: 5 });
    if (feet && [-2, 0, 2].every((x) => [-2, 0, 2].every((z) => [0, 2, 4].every((y) => kindAt(dim, shift(feet, x, y, z)).open)))) return center(feet);
  }
  return undefined;
}
// 化成一滩，从你附近的空地重新冒出来
function melt(mob, target, own) {
  const dim = mob.dimension, to = clearing(dim, target.location);
  if (!to) return;
  own.busy = true;
  dim.playSound('mob.slime.squish', to, { pitch: 0.4, volume: 3 });
  during(mob, K.warn_ticks, (n) => {
    hold(mob, 4);
    if (n % 5 !== 1) return;
    sparkle(dim, mob.location, COLOR.poison, 10, 2);
    ring(dim, to, COLOR.poison, K.radius * n / K.warn_ticks);
  }, () => {
    own.busy = false;
    mob.teleport(to);
    dim.playSound('mob.slime.big', to, { pitch: 0.4, volume: 3 });
  });
}

// 蹲下蓄力，圈亮在哪里就压向哪里
function slam(mob, to, own, height = K.height) {
  const dim = mob.dimension;
  own.busy = true;
  dim.playSound('mob.slime.big', mob.location, { pitch: 0.4, volume: 3 });
  during(mob, K.warn_ticks, (n) => {
    hold(mob, 4);
    if (n % 5 === 1) ring(dim, to, COLOR.poison, K.radius);
  }, () => {
    const from = mob.location;
    dim.playSound('mob.slime.jump', from, { pitch: 0.4, volume: 3 });
    during(mob, K.fly_ticks, (n) => {
      const t = n / K.fly_ticks, p = mob.location, v = mob.getVelocity();
      if (n % 5 === 1) ring(dim, to, COLOR.poison, K.radius);
      if (n % 2 && world.gameRules.mobGriefing) crush(dim, p);
      mob.applyImpulse({ x: from.x + (to.x - from.x) * t - p.x - v.x, y: from.y + (to.y - from.y) * t + 4 * height * t * (1 - t) - p.y - v.y, z: from.z + (to.z - from.z) * t - p.z - v.z });
    }, () => {
      own.busy = false;
      own.blocked = distance(mob.location, to) > K.radius * 1.5;
      land(mob, own);
    });
  });
}

// 跳过树林时，压碎身边的树叶
function crush(dim, { x, y, z }) {
  dim.fillBlocks(new BlockVolume({ x: x - 3, y, z: z - 3 }, { x: x + 3, y: y + 6, z: z + 3 }), 'minecraft:air', { blockFilter: { includeTypes: LEAVES }, ignoreChunkBoundErrors: true });
}

function land(mob, own) {
  const dim = mob.dimension, at = mob.location;
  dim.playSound('mob.slime.squish', at, { pitch: 0.3, volume: 4 });
  for (let i = 1; i <= 3; i++) system.runTimeout(() => ring(dim, at, COLOR.poison, K.radius * i / 3), i * 2);
  for (const p of playersIn(dim, { location: at, maxDistance: K.radius })) {
    p.applyDamage(K.damage, { cause: 'entityAttack', damagingEntity: mob });
    if (flat(p.location, at) < K.radius / 2 && !own.prey) swallow(mob, p, own);
    else p.applyKnockback({ x: (p.location.x - at.x) * 0.3, z: (p.location.z - at.z) * 0.3 }, 0.5);
  }
}

// 吞进肚子里，打疼它才会吐出来
function swallow(mob, p, own) {
  own.prey = p;
  own.pain = 0;
  say(p, '§a被吞进去了，用力打它！');
  during(mob, K.hold_seconds * 20, () => {
    if (!p.isValid || own.pain >= K.release_damage || distance(p.location, mob.location) > 6) return false;
    hold(mob, 4);
    const a = mob.location, b = p.location;
    p.applyKnockback({ x: (a.x - b.x) * 0.4, z: (a.z - b.z) * 0.4 }, Math.max(-0.4, Math.min(0.4, (a.y + 0.8 - b.y) * 0.3)));
    return true;
  }, () => {
    own.prey = undefined;
    if (!p.isValid) return;
    const v = p.getViewDirection();
    p.applyKnockback({ x: v.x * 1.5, z: v.z * 1.5 }, 0.6);
    mob.dimension.playSound('mob.slime.attack', p.location, { pitch: 0.5, volume: 2 });
  });
}

// 倒下后碎成几块，由原版分裂出来。聚回来的那只再倒下就是真的倒下了
world.afterEvents.entityDie.subscribe(({ deadEntity: mob }) => {
  if (sizeOf(mob) !== KING || memoryOf(mob).regrown) return;
  const dim = mob.dimension, at = mob.location;
  system.runTimeout(() => {
    for (const e of dim.getEntities({ type: TYPE, location: at, maxDistance: 5 })) if (sizeOf(e) === LARGE) pieces.add(e.id);
  }, 25);
}, { entityTypes: [TYPE] });
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => { pieces.delete(removedEntityId); });
