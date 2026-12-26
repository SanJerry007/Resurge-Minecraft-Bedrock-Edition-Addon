// 铁傀儡：守村的人。一拳扫倒一片；被怪物打倒只是散了架，拿铁锭能修好，白天村民也会来修。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { TONE, motes } from '../core/fx.js';
import { alive, beforeHurt, heal, healthOf } from '../core/health.js';
import { isNight } from '../core/moon.js';
import { FINAL } from '../core/second_life.js';
import { everywhere } from '../core/senses.js';
import { above, direction } from '../core/space.js';

const G = CONFIG.golem;
const TYPE = 'minecraft:iron_golem', DOWN = 'resurge:down';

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

function collapse(golem) {
  golem.addTag(DOWN);
  golem.extinguishFire();
  golem.triggerEvent('resurge:collapse');
  healthOf(golem).setCurrentValue(1);
  golem.dimension.playSound('mob.irongolem.death', golem.location);
  motes(golem.dimension, above(golem.location, 1.2), TONE.dust, 16, 1);
  // 离开一刻再回来，围着它的怪物就会忘了它，去找别的目标。不然它们会围着一堆铁打到天亮
  const at = golem.location;
  golem.teleport(above(at, 100));
  system.run(() => { if (golem.isValid) golem.teleport(at); });
}

function rise(golem) {
  golem.removeTag(DOWN);
  golem.triggerEvent('resurge:rise');
  golem.dimension.playSound('mob.irongolem.repair', golem.location, { pitch: 0.7 });
  motes(golem.dimension, above(golem.location, 1.5), TONE.ash, 16, 1);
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
    if (day && health.currentValue < health.effectiveMax && dim.getEntities({ families: ['villager'], location: at, maxDistance: G.mend.range, closest: 1 }).length) {
      heal(golem, G.mend.per_second);
      motes(dim, above(at, 1.5), TONE.ash, 3, 1);
    }
    if (!down) continue;
    if (health.currentValue >= G.rise_health) { rise(golem); continue; }
    golem.playAnimation('animation.resurge.golem_down', { stopExpression: `query.health >= ${G.rise_health}`, blendOutTime: 0.5 }); // 每秒重放，后来的人也看得到
    dim.spawnParticle('minecraft:basic_smoke_particle', above(at, 2));
  }
}, 20);
