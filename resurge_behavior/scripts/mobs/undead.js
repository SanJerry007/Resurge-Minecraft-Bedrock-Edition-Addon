// 亡灵：死而复生、满月狂暴，以及狂暴骷髅的能量屏障、闪电反击和破障。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { digBlock } from '../core/dig.js';
import { alive, beforeHurt, healthOf } from '../core/health.js';
import { isRageNight, moonLevel } from '../core/moon.js';
import { secondLife, spend } from '../core/second_life.js';
import { blockBetween, everywhere, playersIn } from '../core/senses.js';
import { isSealed } from './frostbite.js';

const { rebirth: REBIRTH, raged_skeleton: RAGED, tiers: TIERS } = CONFIG;
const CALM = ['minecraft:zombie', 'minecraft:husk', 'minecraft:frostbite', 'minecraft:drowned', 'minecraft:skeleton'];
const RAGING = ['resurge:zombie_raged', 'resurge:husk_raged', 'resurge:frostbite_raged', 'resurge:drowned_raged', 'resurge:skeleton_raged'];
const OWN_WAY = ['minecraft:frostbite']; // 有自己的第二条命
const VOICES = { // 倒下和起来的声音
  'minecraft:zombie': ['mob.zombie.death', 'mob.zombie.say'], 'minecraft:husk': ['mob.husk.death', 'mob.husk.ambient'],
  'minecraft:drowned': ['mob.drowned.death', 'mob.drowned.say'], 'minecraft:skeleton': ['mob.skeleton.death', 'mob.skeleton.say'],
};
const WEAPONS = ['entityAttack', 'projectile', 'magic', 'sonicBoom'];

// ---- 死而复生：大多直接狂暴，其余进入逝者不休（僵尸族）或死门（骷髅） ----
for (const type of CALM.filter((t) => !OWN_WAY.includes(t))) {
  secondLife(type, {
    chance: REBIRTH.chance, fall: type === 'minecraft:drowned' ? 'drowned' : 'zombie', voice: VOICES[type],
    begin: (mob) => mob.triggerEvent(Math.random() < REBIRTH.rage_share ? 'resurge:rage' : 'resurge:undying'),
  });
}

// ---- 满月和血月的夜里陆续狂暴，天亮后陆续平静 ----
const waiting = new Set(); // 已经安排好的生物 id
function schedule(mob, event, still) {
  if (waiting.has(mob.id)) return;
  waiting.add(mob.id);
  system.runTimeout(() => {
    waiting.delete(mob.id);
    if (alive(mob) && still()) mob.triggerEvent(event);
  }, 1 + Math.floor(Math.random() * CONFIG.moon_rage_seconds * 20));
}
const variant = (mob) => mob.getComponent('minecraft:variant')?.value ?? 0; // 1 为因满月而狂暴
const mark = (mob) => mob.getComponent('minecraft:mark_variant')?.value ?? 0; // 1 为死门、逝者不休或充能

system.runInterval(() => {
  if (isRageNight()) {
    for (const type of CALM) for (const mob of everywhere(type)) {
      if (!waiting.has(mob.id) && !mark(mob) && !mob.getComponent('minecraft:riding') && !mob.hasTag('resurge:captain')) { // 变身会从马上掉下来，骑兵不变
        mob.triggerEvent('resurge:moon_touched');
        schedule(mob, 'resurge:moon_rage', () => isRageNight() && !mark(mob) && !isSealed(mob));
      }
    }
  } else {
    for (const type of RAGING) for (const mob of everywhere(type)) if (variant(mob) === 1) schedule(mob, 'resurge:calm', () => !isRageNight());
  }
}, 40);

// 这样的夜里死去的狂暴亡灵，可能留下月亮的馈赠
world.afterEvents.entityDie.subscribe(({ deadEntity: mob }) => {
  if (!RAGING.includes(mob.typeId) || !isRageNight()) return;
  const { x, y, z } = mob.location;
  mob.dimension.runCommand(`loot spawn ${x} ${y} ${z} loot "specials/moon_loot"`);
});

// ---- 打了一只，附近的同类都来找你。等它自己先认准是谁打的，再喊 ----
const KIN = [...CALM, 'minecraft:zombie_villager_v2', ...RAGING];
world.afterEvents.entityHurt.subscribe(({ hurtEntity: mob, damageSource }) => {
  if (!KIN.includes(mob.typeId) || damageSource.damagingEntity?.typeId !== 'minecraft:player') return;
  system.runTimeout(() => { if (alive(mob)) mob.triggerEvent('resurge:call'); }, 3);
  system.runTimeout(() => { if (mob.isValid) mob.triggerEvent('resurge:called'); }, 23);
});

// ---- 狂暴骷髅：能量屏障完全挡下伤害，没挡下时可能用闪电反击 ----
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
  else if (eventId === 'resurge:undying') spend(entity);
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
