// 史莱姆：打散了还会重新聚起来。小的凑够三只变中的，中的凑够三只变大的。
import { world } from '@minecraft/server';
import CONFIG from '../config.js';
import { COLOR, sparkle } from '../core/fx.js';
import { memoryOf, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';

const S = CONFIG.slime;
const TYPE = 'minecraft:slime';
const GROW = { 1: 'spawn_medium', 2: 'spawn_large' }; // 体型 -> 合并后的生成事件
const sizeOf = (mob) => mob.getComponent('minecraft:variant')?.value;

mind([TYPE], (mob, { own, now }) => {
  const wait = S.merge_seconds[moonLevel()], size = sizeOf(mob);
  own.born ??= now;
  if (!wait || !GROW[size] || now - own.born < wait * 20) return;
  const dim = mob.dimension, group = dim.getEntities({ type: TYPE, location: mob.location, maxDistance: S.merge_range })
    .filter((e) => sizeOf(e) === size && now - (memoryOf(e).born ?? now) >= wait * 20).slice(0, 3);
  if (group.length < 3) return;
  const at = group.map((e) => e.location).reduce((a, b) => ({ x: a.x + b.x / 3, y: Math.max(a.y, b.y), z: a.z + b.z / 3 }), { x: 0, y: -1e4, z: 0 });
  for (const e of group) {
    sparkle(dim, e.location, COLOR.poison, 6, 0.4);
    e.remove();
  }
  dim.playSound('mob.slime.squish', at, { pitch: 0.6, volume: 1.5 });
  dim.spawnEntity(TYPE, { ...at, y: at.y + 0.1 }, { spawnEvent: GROW[size] });
});

// 被大史莱姆撞到会粘住
world.afterEvents.entityHurt.subscribe(({ hurtEntity, damageSource }) => {
  const by = damageSource.damagingEntity;
  if (hurtEntity.typeId === 'minecraft:player' && by?.isValid && by.typeId === TYPE && sizeOf(by) === 4) hurtEntity.addEffect('slowness', S.stick_seconds * 20, { amplifier: 2 });
});
