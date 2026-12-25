// 溺尸：水里的事归它管。把停着的船顶翻，抓住你的脚往下拖，三叉戟会预判。
import { system } from '@minecraft/server';
import CONFIG from '../config.js';
import { leadShots } from '../core/aim.js';
import { distance } from '../core/blocks.js';
import { during, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { flat, speedOf } from '../core/senses.js';

const { grab: GRAB, capsize: CAPSIZE, every_seconds: EVERY, trident: TRIDENT } = CONFIG.drowned;
const TYPES = ['minecraft:drowned', 'resurge:drowned_raged'];
const spared = new Map(); // 玩家 id -> 到什么时候为止不会再被抓或掀船

leadShots(TYPES, TRIDENT);

function bubbles(dim, at) {
  for (let i = 0; i < 5; i++) dim.spawnParticle('minecraft:basic_bubble_particle', { x: at.x + Math.random() - 0.5, y: at.y + Math.random() * 0.8 - 0.4, z: at.z + Math.random() - 0.5 });
}

// 顶船：船底先咚咚响，来得及划走
function capsize(mob, boat) {
  const dim = mob.dimension;
  during(mob, CAPSIZE.warn_ticks, (n) => {
    if (!boat.isValid) return false;
    if (n % 3 === 0) bubbles(dim, boat.location);
    if (n % 10 === 1) dim.playSound('hit.wood', boat.location, { pitch: 0.6, volume: 2 });
    return true;
  }, () => {
    if (!boat.isValid || flat(mob.location, boat.location) > CAPSIZE.range) return;
    boat.getComponent('minecraft:rideable').ejectRiders();
    boat.applyImpulse({ x: Math.random() - 0.5, y: 0.5, z: Math.random() - 0.5 });
    dim.playSound('entity.generic.splash', boat.location, { volume: 2 });
  });
}

// 拖人：打中它就会松手
function grab(mob, target, own) {
  const dim = mob.dimension;
  dim.playSound('mob.drowned.say_water', target.location, { pitch: 0.6, volume: 2 });
  during(mob, GRAB.warn_ticks, (n) => {
    if (target.isValid && n % 3 === 0) bubbles(dim, target.location);
    return target.isValid && target.isInWater;
  }, () => {
    const since = system.currentTick;
    during(mob, GRAB.seconds * 20, (n) => {
      if (!target.isValid || !target.isInWater || own.hurt > since || distance(mob.location, target.location) > GRAB.range + 1.5) return false;
      target.applyKnockback({ x: 0, z: 0 }, GRAB.pull);
      if (n % 5 === 0) bubbles(dim, target.location);
      return true;
    });
  });
}

mind(TYPES, (mob, { target, gap, own, now }) => {
  if (!mob.isInWater || now < (spared.get(target.id) ?? 0)) return;
  const boat = target.getComponent('minecraft:riding')?.entityRidingOn;
  if (boat?.typeId.includes('boat')) {
    const v = speedOf(target);
    if (flat(mob.location, boat.location) > CAPSIZE.range || Math.hypot(v.x, v.z) > CAPSIZE.still_speed) return;
    capsize(mob, boat);
  } else if (!boat && target.isInWater && gap <= GRAB.range) grab(mob, target, own);
  else return;
  spared.set(target.id, now + EVERY[moonLevel()] * 20);
});
