// 铁傀儡：守村的人。一拳扫倒一片；被怪物打倒只是散了架，拿铁锭能修好，白天村民也会来修。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { regard } from '../core/body.js';
import { TONE, motes } from '../core/fx.js';
import { alive, beforeHurt, heal, healthOf } from '../core/health.js';
import { during, memoryOf } from '../core/mind.js';
import { isNight } from '../core/moon.js';
import { FINAL } from '../core/second_life.js';
import { everywhere } from '../core/senses.js';
import { above, direction } from '../core/space.js';

const G = CONFIG.golem;
const TYPE = 'minecraft:iron_golem', DOWN = 'resurge:down';
const THUD = 10, FALL = 18, STAND = 26; // 散架时第几刻砸到地上、第几刻倒稳，站起来要多久，和 animations/iron_golem 里的一样

// 打中一只，旁边的也挨一下。苦力怕除外，免得把它推进村里
world.afterEvents.entityHitEntity.subscribe(({ damagingEntity: golem, hitEntity: hit }) => {
  if (golem.typeId !== TYPE || !golem.isValid || !hit.isValid) return;
  const crowd = golem.dimension.getEntities({ families: ['monster'], excludeFamilies: ['creeper'], location: hit.location, maxDistance: G.sweep.range });
  for (const foe of crowd) {
    if (foe.id === hit.id || !alive(foe)) continue;
    const d = direction(golem.location, foe.location);
    foe.applyDamage(G.sweep.damage, { cause: 'entityAttack', damagingEntity: golem });
    if (alive(foe)) foe.applyKnockback({ x: d.x * G.sweep.knock, z: d.z * G.sweep.knock }, G.sweep.lift);
  }
});

// 摇晃一下，一屁股坐到地上，散成一堆
function collapse(golem) {
  const dim = golem.dimension;
  golem.addTag(DOWN);
  golem.extinguishFire();
  golem.triggerEvent('resurge:collapse');
  healthOf(golem).setCurrentValue(1);
  golem.playAnimation('animation.resurge.golem_fall');
  dim.playSound('mob.irongolem.death', golem.location);
  memoryOf(golem).moving = system.currentTick + FALL;
  during(golem, THUD, undefined, () => {
    const at = golem.location;
    dim.playSound('mob.irongolem.crack', at, { pitch: 0.6 });
    motes(dim, above(at, 0.8), TONE.dust, 36, 1.2);
    // 离开一刻再回来，围着它的怪物就会忘了它，去找别的目标，不然它们会围着一堆铁打到天亮。砸起来的尘土正好挡着
    golem.getComponent('minecraft:leashable').unleash(); // 牵着它的绳子就掉在脚边，不然会断在天上
    golem.teleport(above(at, 100));
    system.run(() => { if (golem.isValid) golem.teleport(at); });
  });
}

// 撑着地慢慢站起来，站稳了才接着守村
function rise(golem) {
  memoryOf(golem).moving = system.currentTick + STAND;
  golem.playAnimation('animation.resurge.golem_rise');
  golem.dimension.playSound('mob.irongolem.repair', golem.location, { pitch: 0.7 });
  motes(golem.dimension, above(golem.location, 1.5), TONE.ash, 16, 1);
  during(golem, STAND, undefined, () => {
    golem.removeTag(DOWN);
    golem.triggerEvent('resurge:rise');
  });
}

// 只有怪物打不死它，连同怪物引来的闪电和火；散架以后更是啃不坏。玩家和岩浆照旧能拆掉它，刷铁机不受影响
const BREAKS = ['lava', ...FINAL];
const fights = new Map(); // 生物 id -> 上次被怪物打中的时间
beforeHurt((event) => {
  const { hurtEntity: golem, damageSource: { cause, damagingEntity: by } } = event;
  if (golem.typeId !== TYPE || event.cancel || BREAKS.includes(cause)) return;
  const now = system.currentTick, down = golem.hasTag(DOWN);
  if (by?.isValid && by.matches({ families: ['monster'] })) fights.set(golem.id, now);
  else if (by || !(down || now - fights.get(golem.id) < G.fight_seconds * 20)) return;
  if (!down && healthOf(golem).currentValue > 0) return;
  event.cancel = true;
  if (!down) system.run(() => { if (golem.isValid && !golem.hasTag(DOWN)) collapse(golem); });
});
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => fights.delete(removedEntityId));

system.runInterval(() => {
  const day = !isNight();
  for (const golem of everywhere(TYPE)) {
    if (!alive(golem)) continue;
    const { dimension: dim, location: at } = golem, down = golem.hasTag(DOWN), health = healthOf(golem);
    const [mender] = day && health.currentValue < health.effectiveMax ? dim.getEntities({ families: ['villager'], location: at, maxDistance: G.mend.range, closest: 1 }) : [];
    if (mender) {
      heal(golem, G.mend.per_second);
      motes(dim, above(at, 1.5), TONE.ash, 3, 1);
      if (down) regard(mender, 20, () => golem.isValid && above(golem.location, 1)); // 修它的那位看着它
    }
    if (!down || system.currentTick < memoryOf(golem).moving) continue;
    if (health.currentValue >= G.rise_health) { rise(golem); continue; }
    golem.playAnimation('animation.resurge.golem_down', { stopExpression: '0' }); // 每秒重放，后来的人也看得到
    dim.spawnParticle('minecraft:basic_smoke_particle', above(at, 2));
  }
}, 20);
