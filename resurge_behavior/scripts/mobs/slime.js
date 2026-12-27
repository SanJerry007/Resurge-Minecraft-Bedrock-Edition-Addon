// 史莱姆：打散以后不清掉的碎块会互相找过去，合起来，越合越大，最大到 8 号。
// 合之前有粘在一起的声音，打掉其中一块就合不成。合起来过的再打散，碎块就只是碎块了。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { steer, take } from '../core/body.js';
import { TONE, motes } from '../core/fx.js';
import { FELLED, alive, healthOf } from '../core/health.js';
import { during, memoryOf, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { canSee } from '../core/senses.js';
import { above, between, cell, distance } from '../core/space.js';

const S = CONFIG.slime;
const TYPE = 'minecraft:slime', JOINED = 'resurge:joined'; // 合起来过的都带着这个标签
const BIGGEST = 8, WIDTH = 0.52; // 最大几号，每一号多宽
const LAND = 20, FIRM = 2; // 最多等几刻落稳，着地几刻算落稳
const HOPS = 2, HOP = 8, AIR = 7, UP = 0.32; // 合之前跳几下；几刻一跳，其中几刻在半空，离地的速度正好让它落了地再跳
const sizeOf = (mob) => mob.getComponent('minecraft:variant')?.value; // 刚生出来的那一刻还没有

// 这么宽的身子在 at 放不放得下
function fits(dim, { x, y, z }, width) {
  const from = cell({ x: x - width / 2, y: y + 0.1, z: z - width / 2 }), to = cell({ x: x + width / 2, y: y + width, z: z + width / 2 });
  for (let i = from.x; i <= to.x; i++) for (let j = from.y; j <= to.y; j++) for (let k = from.z; k <= to.z; k++) if (!kindAt(dim, { x: i, y: j, z: k }).open) return false;
  return true;
}

let latest = 0; // 上一对是什么时候开始合的。同一只散出来的碎块不一起跳
mind([TYPE], (mob, { now }) => {
  const wait = S.merge_seconds[moonLevel()] * 20, size = sizeOf(mob);
  const ready = (e) => now - (memoryOf(e).piece ?? now) >= wait;
  if (!wait || size === BIGGEST || !ready(mob) || now < latest + HOP) return;
  const other = mob.dimension.getEntities({ type: TYPE, location: mob.location, maxDistance: S.merge_range })
    .find((e) => e.id !== mob.id && alive(e) && sizeOf(e) === size && ready(e) && canSee(mob, e));
  if (!other || !roomFor(mob, other, size)) return;
  latest = now;
  meet(mob, other, size);
});

// 合起来的那只放在哪里，放不下就返回 undefined
function roomFor(mob, other, size) {
  const a = mob.location, b = other.location, middle = { ...between(a, b, 0.5), y: Math.max(a.y, b.y) };
  return fits(mob.dimension, middle, size * 2 * WIDTH) ? middle : undefined;
}

// 两块都落稳了才开始。在半空推它，它就飞高了
function meet(mob, other, size) {
  const both = [mob, other], down = new Map(both.map((e) => [e, 0])), settled = () => both.every((e) => down.get(e) >= FIRM); // 各自着地几刻了
  for (const e of both) memoryOf(e).piece = system.currentTick + LAND + S.warn_ticks; // 没合成就从头等起，合成了也还能再合
  during(mob, LAND, () => {
    if (!alive(other)) return false;
    for (const e of both) {
      if (e.isOnGround) e.triggerEvent('resurge:still');
      down.set(e, e.isOnGround ? down.get(e) + 1 : 0);
    }
    return !settled();
  }, () => {
    const middle = alive(other) && settled() && roomFor(mob, other, size);
    if (middle) join(mob, other, middle, size); else for (const e of both) if (alive(e)) e.triggerEvent('resurge:stir');
  });
}

// 两块对着跳过来，粘成一只大一号的
function join(mob, other, middle, size) {
  const dim = mob.dimension, both = [mob, other], look = S.warn_ticks - HOPS * HOP; // 先转过去对着看这么久
  during(mob, S.warn_ticks, (n) => {
    if (!alive(other)) return false;
    const done = n - look - 1, beat = done < 0 ? HOP : done % HOP, left = (HOPS - Math.floor(done / HOP)) * AIR - beat; // left 是还有几刻在半空，路都在半空走
    if (n === 1 || beat === 0) {
      dim.playSound('dig.honey_block', middle, { pitch: 0.6, volume: 1.5 });
      motes(dim, above(middle, 0.3), TONE.mold, 4, size * WIDTH);
    }
    for (const e of both) {
      const x = middle.x - e.location.x, z = middle.z - e.location.z, v = e.getVelocity(), pace = beat < AIR ? 1 / left : 0;
      take(e, 4);
      if (done < 0) steer(e, x, z);
      e.applyImpulse({ x: x * pace - v.x, y: beat === 0 && e.isOnGround ? UP - v.y : 0, z: z * pace - v.z });
    }
    return true;
  }, () => {
    for (const e of both) if (alive(e)) e.triggerEvent('resurge:stir');
    if (!alive(other) || distance(mob.location, other.location) > size * WIDTH + 1) return;
    const health = healthOf(mob).currentValue + healthOf(other).currentValue, down = { ...middle, y: Math.min(middle.y, Math.max(mob.location.y, other.location.y)) };
    const at = fits(dim, down, size * 2 * WIDTH) ? down : middle; // 两块都跳下了台阶，就在下面合
    other.remove();
    mob.addTag(JOINED);
    mob.triggerEvent(`resurge:grow_${size * 2}`);
    mob.teleport(at);
    mob.playAnimation('animation.resurge.swell');
    system.run(() => { if (alive(mob)) healthOf(mob).setCurrentValue(health); });
    dim.playSound('mob.slime.big', at, { pitch: 0.7, volume: 1.5 });
    motes(dim, above(at, size * WIDTH), TONE.mold, 12, size * WIDTH);
  });
}

// 原版在它消失的那一刻生出碎块。被叫倒的不留碎块；合起来过的，碎块不会再合
const spent = new Set(); // 刚消失的这两种：{ at 在哪里, felled }
world.beforeEvents.entityRemove.subscribe(({ removedEntity: mob }) => {
  if (mob.typeId !== TYPE || !mob.hasTag(JOINED) && !mob.hasTag(FELLED)) return;
  const one = { at: mob.location, felled: mob.hasTag(FELLED) };
  spent.add(one);
  system.runTimeout(() => spent.delete(one), 2);
});
world.afterEvents.entitySpawn.subscribe(({ entity: mob, cause }) => {
  if (cause !== 'Born' || !mob.isValid || mob.typeId !== TYPE) return;
  const from = [...spent].find(({ at }) => distance(at, mob.location) < 1);
  if (from?.felled) mob.remove(); else if (!from) memoryOf(mob).piece = system.currentTick;
});
