// 射手：骷髅、流浪者、沼骸、焦骷髅。箭会预判走位；人多时一起拉弓齐射，把你能躲的方向也封住。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { aim, shoot } from '../core/aim.js';
import { distance } from '../core/blocks.js';
import { COLOR, ring, sparkle } from '../core/fx.js';
import { groundAt } from '../core/ground.js';
import { during, memoryOf, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { secondLife } from '../core/second_life.js';
import { canSee, direction, isWatching, playersIn } from '../core/senses.js';
import { hold } from '../core/walker.js';

const A = CONFIG.archer, { volley: VOLLEY, last: LAST } = A;
const ARROWS = { // 各自射什么：[弹射物, 生成事件, 速度]
  'minecraft:skeleton': ['resurge:arrow_mob', 'resurge:skeleton_arrow', 2],
  'resurge:skeleton_raged': ['resurge:arrow_mob', 'resurge:skeleton_raged_arrow', 3],
  'minecraft:stray': ['minecraft:arrow', undefined, 1.6],
  'minecraft:bogged': ['minecraft:arrow', undefined, 1.6],
  'minecraft:parched': ['minecraft:arrow', undefined, 1.6],
};
const TYPES = Object.keys(ARROWS);
const LEADERS = [...TYPES, 'minecraft:pillager']; // 会预判的
const GRAVITY = 0.05;
const ASIDE = [0, 1.7, -1.7, 3.2, -3.2, 0.8, -0.8]; // 齐射时每支箭往旁边偏多少格
const nextVolley = new Map(); // 玩家 id -> 下一次齐射的时间
const armed = (mob) => system.currentTick < (memoryOf(mob).shot ?? 0) + 200; // 读不到怪物手里的东西，最近射过箭就算有弓

// ---- 预判：箭射出的瞬间重新瞄准 ----
world.afterEvents.entitySpawn.subscribe(({ entity: arrow }) => {
  if (!arrow.isValid || !arrow.typeId.includes('arrow')) return;
  const projectile = arrow.getComponent('minecraft:projectile'), mob = projectile?.owner;
  if (!mob?.isValid || !LEADERS.includes(mob.typeId) || memoryOf(mob).volley) return;
  memoryOf(mob).shot = system.currentTick;
  const v = arrow.getVelocity(), speed = Math.hypot(v.x, v.y, v.z);
  if (speed < 0.5) return;
  const target = playersIn(arrow.dimension, { location: arrow.location, maxDistance: 40 }).find((p) => {
    const d = direction(arrow.location, p.getHeadLocation());
    return (v.x * d.x + v.y * d.y + v.z * d.z) / speed > 0.9;
  });
  if (!target) return;
  const level = moonLevel(), miss = A.spread[level], w = aim(arrow.location, target, { speed, gravity: GRAVITY, lead: A.lead[level] });
  const off = () => (Math.random() - 0.5) * miss;
  projectile.shoot({ x: w.x + off(), y: w.y + off() * 0.5, z: w.z + off() });
});

// ---- 齐射 ----
function volley(group, target) {
  const dim = target.dimension;
  for (const mob of group) {
    hold(mob, VOLLEY.warn_ticks);
    memoryOf(mob).volley = true;
    dim.playSound('crossbow.loading.start', mob.location, { pitch: 0.6, volume: 1.5 });
    during(mob, VOLLEY.warn_ticks, (n) => {
      if (n % 5 !== 0) return;
      const h = mob.getHeadLocation();
      sparkle(dim, { x: h.x, y: h.y + 0.8, z: h.z }, COLOR.ice, 2, 0.2);
    });
  }
  system.runTimeout(() => {
    group.forEach((mob, i) => {
      if (!mob.isValid) return;
      const [type, spawnEvent, speed] = ARROWS[mob.typeId];
      if (target.isValid) {
        shoot(mob, type, aim(mob.getHeadLocation(), target, { speed, gravity: GRAVITY, lead: A.lead[moonLevel()], aside: ASIDE[i % ASIDE.length] }), spawnEvent);
        dim.playSound('random.bow', mob.location);
      }
      system.run(() => { if (mob.isValid) memoryOf(mob).volley = false; });
    });
  }, VOLLEY.warn_ticks);
}

mind(TYPES, (mob, { target, gap, own, now }) => {
  if (own.last) return;
  const level = moonLevel();
  // 贴脸时往后跳开
  if (gap < A.retreat.distance && now >= (own.retreat ?? 0) && Math.random() < A.retreat.chance[level]) {
    own.retreat = now + A.retreat.cooldown_seconds * 20;
    const d = direction(target.location, mob.location);
    mob.applyImpulse({ x: d.x * 0.8, y: 0.3, z: d.z * 0.8 });
    return;
  }
  if (level < VOLLEY.level || now < (nextVolley.get(target.id) ?? 0) || own.volley) return;
  const group = mob.dimension.getEntities({ families: ['skeleton'], location: target.location, maxDistance: VOLLEY.range })
    .filter((e) => TYPES.includes(e.typeId) && armed(e) && canSee(e, target));
  if (group.length < VOLLEY.size) return;
  nextVolley.set(target.id, now + VOLLEY.every_seconds * 20);
  volley(group.slice(0, VOLLEY.max), target);
});

// ---- 闪避：你一松弓弦，被瞄准的那只就横移 ----
function dodge({ source: player, itemStack }) {
  if (!/bow$/.test(itemStack?.typeId ?? '')) return;
  for (const mob of player.dimension.getEntities({ families: ['skeleton'], location: player.location, maxDistance: 40 })) {
    const own = memoryOf(mob), now = system.currentTick;
    if (!TYPES.includes(mob.typeId) || now < (own.dodge ?? 0) || !isWatching(player, mob.getHeadLocation(), 0.99) || Math.random() >= A.dodge_chance[moonLevel()]) continue;
    own.dodge = now + 60;
    const d = direction(player.location, mob.location), side = Math.random() < 0.5 ? 1 : -1;
    mob.applyImpulse({ x: -d.z * side * 0.7, y: 0.1, z: d.x * side * 0.7 });
  }
}
world.afterEvents.itemReleaseUse.subscribe(dodge);
world.afterEvents.itemUse.subscribe(dodge);

// ---- 三种变体的第二条命：先蓄力再爆开，退出圈外就没事 ----
function burst(mob, color, sound, effect) {
  const dim = mob.dimension;
  memoryOf(mob).last = true;
  hold(mob, LAST.warn_ticks);
  dim.playSound(sound, mob.location, { pitch: 0.7, volume: 1.5 });
  during(mob, LAST.warn_ticks, (n) => {
    if (n % 8 === 0) ring(dim, mob.location, color, LAST.radius);
  }, () => {
    const at = mob.location;
    sparkle(dim, { x: at.x, y: at.y + 1, z: at.z }, color, 40, LAST.radius * 0.7);
    for (const p of playersIn(dim, { location: at, maxDistance: LAST.radius })) effect(p, mob);
    if (mob.isValid && mob.typeId !== 'minecraft:parched') mob.kill();
  });
}
secondLife('minecraft:stray', { chance: LAST.chance, begin: (mob) => burst(mob, COLOR.ice, 'random.glass', (p) => {
  p.addEffect('slowness', 100, { amplifier: 3 });
  p.applyDamage(LAST.frost_damage, { cause: 'freezing' });
}) });
secondLife('minecraft:bogged', { chance: LAST.chance, begin: (mob) => burst(mob, COLOR.poison, 'mob.slime.squish', (p) => p.addEffect('poison', 160, { amplifier: 1 })) });
secondLife('minecraft:parched', { chance: LAST.chance, begin: (mob, killer) => {
  const health = mob.getComponent('minecraft:health');
  health.setCurrentValue(health.effectiveMax / 2);
  burst(mob, COLOR.dust, 'dig.sand', (p) => p.addEffect('blindness', 60, {}));
  // 化成沙尘，在另一头重新聚起来
  system.runTimeout(() => {
    if (!mob.isValid) return;
    memoryOf(mob).last = false;
    const from = (killer?.isValid ? killer : mob).location, a = Math.random() * Math.PI * 2;
    const feet = groundAt(mob.dimension, Math.floor(from.x + Math.cos(a) * 9), Math.floor(from.z + Math.sin(a) * 9));
    if (feet && Math.abs(feet.y - from.y) < 8) mob.teleport({ x: feet.x + 0.5, y: feet.y, z: feet.z + 0.5 });
  }, LAST.warn_ticks + 1);
} });
