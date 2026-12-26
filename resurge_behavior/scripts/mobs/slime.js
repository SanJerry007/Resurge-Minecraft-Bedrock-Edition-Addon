// 史莱姆：打散以后不清掉的碎块会互相找过去，合起来，越合越大，最大到 8 号。
// 合之前有粘在一起的声音，打掉其中一块就合不成。合起来过的再打散，碎块就只是碎块了。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { turn } from '../core/body.js';
import { TONE, motes } from '../core/fx.js';
import { alive, healthOf } from '../core/health.js';
import { during, memoryOf, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { canSee } from '../core/senses.js';
import { above, between, cell, distance } from '../core/space.js';

const S = CONFIG.slime;
const TYPE = 'minecraft:slime', JOINED = 'resurge:joined'; // 合起来过的都带着这个标签
const BIGGEST = 8, WIDTH = 0.52; // 最大几号，每一号多宽
const HOP = 8; // 几刻一跳
const sizeOf = (mob) => mob.getComponent('minecraft:variant')?.value; // 刚生出来的那一刻还没有

// 这么宽的身子在 at 放不放得下
function fits(dim, { x, y, z }, width) {
  const from = cell({ x: x - width / 2, y: y + 0.1, z: z - width / 2 }), to = cell({ x: x + width / 2, y: y + width, z: z + width / 2 });
  for (let i = from.x; i <= to.x; i++) for (let j = from.y; j <= to.y; j++) for (let k = from.z; k <= to.z; k++) if (!kindAt(dim, { x: i, y: j, z: k }).open) return false;
  return true;
}

mind([TYPE], (mob, { now }) => {
  const wait = S.merge_seconds[moonLevel()] * 20, size = sizeOf(mob);
  const ready = (e) => now - (memoryOf(e).piece ?? now) >= wait;
  if (!wait || size === BIGGEST || !ready(mob)) return;
  const other = mob.dimension.getEntities({ type: TYPE, location: mob.location, maxDistance: S.merge_range })
    .find((e) => e.id !== mob.id && alive(e) && sizeOf(e) === size && ready(e) && canSee(mob, e));
  if (!other) return;
  const a = mob.location, b = other.location, middle = { ...between(a, b, 0.5), y: Math.max(a.y, b.y) };
  if (fits(mob.dimension, middle, size * 2 * WIDTH)) join(mob, other, middle, size);
});

// 两块对着跳过来，粘成一只大一号的
function join(mob, other, middle, size) {
  const dim = mob.dimension, both = [mob, other];
  for (const e of both) memoryOf(e).piece = system.currentTick + S.warn_ticks; // 没合成就从头等起，合成了也还能再合
  during(mob, S.warn_ticks, (n) => {
    if (!alive(other)) return false;
    if (n % HOP === 1) {
      dim.playSound('dig.honey_block', middle, { pitch: 0.6, volume: 1.5 });
      motes(dim, above(middle, 0.3), TONE.mold, 4, size * WIDTH);
    }
    for (const e of both) {
      const x = middle.x - e.location.x, z = middle.z - e.location.z, v = e.getVelocity(), left = S.warn_ticks - n + 1;
      turn(e, x, z);
      e.applyImpulse({ x: x / left - v.x, y: n % HOP === 1 && e.isOnGround ? 0.3 : 0, z: z / left - v.z });
    }
    return true;
  }, () => {
    if (!alive(other) || distance(mob.location, other.location) > size * WIDTH + 1) return;
    const health = healthOf(mob).currentValue + healthOf(other).currentValue;
    other.remove();
    mob.addTag(JOINED);
    mob.triggerEvent(`resurge:grow_${size * 2}`);
    mob.teleport(middle);
    system.run(() => { if (alive(mob)) healthOf(mob).setCurrentValue(health); });
    dim.playSound('mob.slime.big', middle, { pitch: 0.7, volume: 1.5 });
    motes(dim, above(middle, size * WIDTH), TONE.mold, 12, size * WIDTH);
  });
}

// 原版在它消失的那一刻生出碎块
const spent = new Set(); // 刚散掉的、合起来过的，都在哪里
world.beforeEvents.entityRemove.subscribe(({ removedEntity: mob }) => {
  if (mob.typeId !== TYPE || !mob.hasTag(JOINED)) return;
  const at = mob.location;
  spent.add(at);
  system.runTimeout(() => spent.delete(at), 2);
});
world.afterEvents.entitySpawn.subscribe(({ entity: mob, cause }) => {
  if (cause === 'Born' && mob.isValid && mob.typeId === TYPE && ![...spent].some((at) => distance(at, mob.location) < 1)) memoryOf(mob).piece = system.currentTick;
});
