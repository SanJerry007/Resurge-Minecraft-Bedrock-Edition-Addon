// 蜘蛛：你一跑就吐网，几只一起时先围成一圈再同时扑上来，死后破腹钻出小蜘蛛。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { aim, shoot } from '../core/aim.js';
import { cell, distance, kindAt, shift } from '../core/blocks.js';
import { during, memoryOf, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { placeBlock } from '../core/place.js';
import { severed, spend } from '../core/second_life.js';
import { canSee, speedOf } from '../core/senses.js';
import { hold } from '../core/walker.js';

const { web: WEB, pack: PACK, burst_chance: BURST, spiderlings: YOUNG } = CONFIG.spider;
const TYPES = ['minecraft:spider', 'minecraft:cave_spider'];
const BALL = 'resurge:web_ball';
const webbed = new Map(); // 玩家 id -> 多久以内不会再被网
const packs = new Map(); // 玩家 id -> { since, rest, seen }

// ---- 吐网：先停下抬头嘶叫，再吐 ----
function spit(mob, target) {
  memoryOf(mob).web = system.currentTick + WEB.cooldown_seconds * 20;
  webbed.set(target.id, system.currentTick + WEB.gap_seconds * 20);
  hold(mob, WEB.warn_ticks);
  mob.dimension.playSound('mob.spider.say', mob.location, { pitch: 1.8, volume: 1.5 });
  during(mob, WEB.warn_ticks, (n) => { if (n % 4 === 0) mob.dimension.spawnParticle('minecraft:basic_smoke_particle', mob.getHeadLocation()); }, () => {
    if (target.isValid && mob.getComponent('minecraft:health').currentValue > 0) shoot(mob, BALL, aim(mob.getHeadLocation(), target, { speed: WEB.speed, gravity: 0.03, lead: WEB.lead[moonLevel()] }));
  });
}

function tangle(dim, at) {
  if (!world.gameRules.mobGriefing) return;
  let c = cell(at);
  if (!kindAt(dim, c).open) c = shift(c, 0, 1, 0);
  if (kindAt(dim, c).open) placeBlock(dim, c, 'minecraft:web', { seconds: WEB.stay_seconds });
}
world.afterEvents.projectileHitEntity.subscribe((event) => {
  if (event.projectile.typeId !== BALL) return;
  const hit = event.getEntityHit()?.entity;
  if (!hit?.isValid || hit.matches({ families: ['arthropod'] })) return;
  hit.addEffect('slowness', WEB.slow_seconds * 20, { amplifier: 1 });
  tangle(event.dimension, hit.location);
});
world.afterEvents.projectileHitBlock.subscribe((event) => {
  if (event.projectile.typeId === BALL) tangle(event.dimension, event.location);
});

// ---- 围猎：到齐之前绕着你转，到齐了一起扑 ----
const angleTo = (mob, target, slot) => {
  const now = Math.atan2(mob.location.z - target.location.z, mob.location.x - target.location.x);
  return Math.atan2(Math.sin(slot - now), Math.cos(slot - now));
};
function circle(mob, target, slot) {
  during(mob, 10, () => {
    if (!target.isValid) return false;
    const p = mob.location, t = target.location, now = Math.atan2(p.z - t.z, p.x - t.x), d = Math.hypot(p.x - t.x, p.z - t.z) || 1;
    const side = Math.max(-1, Math.min(1, angleTo(mob, target, slot) * 2)) * 0.27, out = Math.max(-0.18, Math.min(0.18, (PACK.ring - d) * 0.08));
    const x = -Math.sin(now) * side + Math.cos(now) * out, z = Math.cos(now) * side + Math.sin(now) * out;
    const next = cell({ x: p.x + x * 5, y: p.y, z: p.z + z * 5 });
    if (kindAt(mob.dimension, shift(next, 0, -1, 0)).open && kindAt(mob.dimension, shift(next, 0, -2, 0)).open) return false; // 前面是悬崖
    const v = mob.getVelocity();
    mob.applyImpulse({ x: x - v.x, y: 0, z: z - v.z });
  });
  mob.addEffect('slowness', 12, { amplifier: 9, showParticles: false });
}

function pounce(mob, target) {
  mob.removeEffect('slowness');
  mob.addEffect('speed', 40, { amplifier: 1, showParticles: false });
  const p = mob.location, t = target.location, d = Math.hypot(t.x - p.x, t.z - p.z) || 1, v = mob.getVelocity();
  mob.applyImpulse({ x: (t.x - p.x) / d * 0.75 - v.x, y: 0.42, z: (t.z - p.z) / d * 0.75 - v.z });
}

function hunt(mob, target, now) {
  let pack = packs.get(target.id);
  if (!pack || now - pack.seen > 100) packs.set(target.id, pack = { rest: 0 });
  pack.seen = now;
  if (now < pack.rest) return false;
  const near = mob.dimension.getEntities({ families: ['monster'], location: target.location, maxDistance: 16 }).filter((e) => TYPES.includes(e.typeId));
  if (near.length < PACK.size) { pack.since = undefined; return false; }
  pack.since ??= now;
  const slot = (i) => i / near.length * Math.PI * 2, inRing = (e) => distance(e.location, target.location) < PACK.ring + 1.5;
  const ready = near.filter((e, i) => inRing(e) && Math.abs(angleTo(e, target, slot(i))) < 0.6);
  if (ready.length >= near.length * 0.8 || now - pack.since > PACK.wait_seconds * 20) {
    pack.rest = now + PACK.rest_seconds * 20;
    pack.since = undefined;
    mob.dimension.playSound('mob.spider.say', target.location, { pitch: 0.6, volume: 2 }); // 扑上来之前的低吼
    system.runTimeout(() => { if (target.isValid) for (const e of near) if (e.isValid && inRing(e)) pounce(e, target); }, 12);
    return true;
  }
  if (inRing(mob)) circle(mob, target, slot(near.findIndex((e) => e.id === mob.id)));
  return true;
}

mind(TYPES, (mob, { target, gap, own, now }) => {
  if (gap > WEB.range[1] || mob.dimension.getLightLevel(mob.location) >= 8 && !own.angry) return; // 亮处的蜘蛛不主动惹事
  own.angry = true;
  const level = moonLevel(), sees = canSee(mob, target);
  if (sees && gap >= WEB.range[0] && now >= (own.web ?? 0) && now >= (webbed.get(target.id) ?? 0)) {
    const v = speedOf(target), p = mob.location, t = target.location, away = (v.x * (t.x - p.x) + v.z * (t.z - p.z)) / gap;
    if (away > 0.08 || t.y - p.y > 3 || Math.random() < WEB.idle_chance) return spit(mob, target);
  }
  if (level >= PACK.level && sees && Math.abs(target.location.y - mob.location.y) < 3) hunt(mob, target, now);
});

// ---- 破腹：死后钻出小蜘蛛 ----
world.afterEvents.entityDie.subscribe(({ deadEntity: mob, damageSource }) => {
  const level = moonLevel();
  if (!TYPES.includes(mob.typeId) || damageSource.cause === 'void' || severed(damageSource) || Math.random() >= BURST[level]) return;
  const dim = mob.dimension, at = mob.location;
  dim.playSound('mob.slime.squish', at, { pitch: 1.4 });
  for (let i = 0; i < YOUNG[level]; i++) {
    const young = dim.spawnEntity('resurge:spiderling', { x: at.x, y: at.y + 0.3, z: at.z });
    if (!i) spend(young); // 残魂在其中一只身上
    young.applyImpulse({ x: (Math.random() - 0.5) * 0.5, y: 0.3, z: (Math.random() - 0.5) * 0.5 });
  }
});
