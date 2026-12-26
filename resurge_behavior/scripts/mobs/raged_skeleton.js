// 狂暴骷髅：能量屏障完全挡下伤害，没挡下时可能用闪电反击；以及死门状态的骷髅。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { digBlock } from '../core/dig.js';
import { beforeHurt, healthOf } from '../core/health.js';
import { moonLevel } from '../core/moon.js';
import { blockBetween, playersIn } from '../core/senses.js';

const { raged_skeleton: RAGED, tiers: TIERS } = CONFIG;
const WEAPONS = ['entityAttack', 'projectile', 'magic', 'sonicBoom'];
const mark = (mob) => mob.getComponent('minecraft:mark_variant')?.value ?? 0; // 1 为死门或充能

const powered = new Map(); // 生物 id -> { mob, until }
beforeHurt((event) => {
  const { hurtEntity: mob, damageSource } = event;
  if (mob.typeId !== 'resurge:skeleton_raged' || !WEAPONS.includes(damageSource.cause)) return;
  const fatal = healthOf(mob).currentValue <= 0;
  if (Math.random() < (fatal ? RAGED.barrier_chance_fatal : RAGED.barrier_chance[moonLevel()])) {
    event.cancel = true;
    system.run(() => { if (mob.isValid) mob.triggerEvent('resurge:has_power'); });
    return;
  }
  const foe = damageSource.damagingEntity;
  if (foe?.isValid && Math.random() < (mark(mob) ? RAGED.thunder_chance_powered : RAGED.thunder_chance)) {
    system.run(() => { if (foe.isValid) foe.dimension.spawnEntity('minecraft:lightning_bolt', foe.location); });
  }
});
// 死门状态的骷髅反伤
world.afterEvents.entityHurt.subscribe(({ hurtEntity: mob, damageSource }) => {
  const foe = damageSource.damagingEntity;
  if (mob.typeId === 'minecraft:skeleton' && foe?.isValid && WEAPONS.includes(damageSource.cause) && mob.isValid && mark(mob)) foe.applyDamage(CONFIG.death_door_reflect);
});

world.afterEvents.dataDrivenEntityTrigger.subscribe(({ entity, eventId }) => {
  if (eventId === 'resurge:has_power') powered.set(entity.id, { mob: entity, until: system.currentTick + RAGED.powered_seconds * 20 });
});

// 充能期间，挖开挡在自己和目标之间的方块
system.runInterval(() => {
  if (!powered.size || !world.gameRules.mobGriefing) return;
  for (const [id, { mob, until }] of powered) {
    if (!mob.isValid || system.currentTick > until) { powered.delete(id); continue; }
    const target = playersIn(mob.dimension, { location: mob.location, maxDistance: 40, closest: 1 })[0];
    if (!target || mob.isInWater) continue;
    const wall = blockBetween(mob.dimension, mob.getHeadLocation(), target.getHeadLocation(), RAGED.dig_reach)?.location;
    if (wall && kindAt(mob.dimension, wall).dig?.hardness <= TIERS.raged.max_hardness) digBlock(mob, { speed: TIERS.raged.dig_speed, target: wall, ticks: 2 });
  }
}, 2);
