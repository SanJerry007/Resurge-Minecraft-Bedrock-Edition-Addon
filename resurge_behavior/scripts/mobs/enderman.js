// 末影人：偷墙者。你躲进屋里，它就把墙一块块搬走；残月夜它们会一步步闪到你身边。
import { ItemStack, system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { cell, center, distance, kindAt, shift } from '../core/blocks.js';
import { COLOR, sparkle } from '../core/fx.js';
import { footing } from '../core/ground.js';
import { during, memoryOf, mind } from '../core/mind.js';
import { WHISPER, isNight, moonLevel } from '../core/moon.js';
import { secondLife } from '../core/second_life.js';
import { blockBetween, canSee } from '../core/senses.js';
import { hold } from '../core/walker.js';
import { squads } from '../horde/state.js';

const { steal: STEAL, creep: CREEP, blink: BLINK, echo_chance: ECHO } = CONFIG.enderman;
const TYPE = 'minecraft:enderman';
const TALL = 3;
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const nextTheft = new Map(); // 玩家 id -> 下一次偷墙的时间

function jumpTo(mob, feet, face) {
  mob.dimension.playSound('mob.endermen.portal', mob.location);
  sparkle(mob.dimension, { ...mob.location, y: mob.location.y + 1.5 }, COLOR.void, 12, 0.8);
  mob.teleport({ x: feet.x + 0.5, y: feet.y, z: feet.z + 0.5 }, { facingLocation: face });
}

// 在 around 周围 radius 格处找一个能站的地方，先试 angle 方向
function spotAround(dim, around, radius, angle = Math.random() * Math.PI * 2) {
  for (let i = 0; i < 8; i++) {
    const a = angle + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.7;
    const feet = footing(dim, Math.floor(around.x + Math.cos(a) * radius), Math.floor(around.y), Math.floor(around.z + Math.sin(a) * radius), { reach: 5, height: TALL });
    if (feet) return feet;
  }
  return undefined;
}

// 让它认准这个玩家。没有直接指定目标的接口，借用「被谁打了就打谁」
export const provoke = (mob, target) => mob.applyDamage(0.1, { cause: 'entityAttack', damagingEntity: target });

// ---- 偷墙 ----
// 玩家四周第一块挡着的墙。墙外要有站的地方
function weakWall(dim, target) {
  const from = shift(cell(target.location), 0, 1, 0), found = [];
  for (const [dx, dz] of SIDES) for (let i = 1; i <= STEAL.reach; i++) {
    const c = shift(from, dx * i, 0, dz * i), kind = kindAt(dim, c);
    if (kind.open) continue;
    if (!kind.dig || kind.dig.hardness > STEAL.hardness) break;
    const feet = footing(dim, c.x + dx * 2, from.y - 1, c.z + dz * 2, { reach: 3, height: TALL });
    if (feet && kindAt(dim, shift(c, dx, 0, dz)).open) found.push({ block: c, feet });
    break;
  }
  return found[Math.floor(Math.random() * found.length)];
}

function steal(mob, target, now) {
  const dim = mob.dimension, wall = weakWall(dim, target);
  if (!wall) return;
  nextTheft.set(target.id, now + STEAL.every_seconds * 20);
  const own = memoryOf(mob), middle = { x: wall.block.x + 0.5, y: wall.block.y + 0.5, z: wall.block.z + 0.5 };
  jumpTo(mob, wall.feet, middle);
  own.busy = true;
  dim.playSound('mob.endermen.idle', middle, { pitch: 0.5, volume: 2 });
  during(mob, STEAL.warn_ticks, (n) => {
    if (own.angry) return false; // 被打断了
    hold(mob, 6);
    if (n % 4 === 0) sparkle(dim, middle, COLOR.void, 5, 0.7);
  }, () => {
    own.busy = false;
    const block = dim.getBlock(wall.block);
    if (own.angry || !block || block.isAir || distance(mob.location, middle) > 5) return;
    (own.loot ??= []).push(block.typeId);
    dim.playSound('mob.endermen.portal', middle, { pitch: 0.7 });
    block.setType('minecraft:air');
    const away = spotAround(dim, target.location, 12);
    if (away) jumpTo(mob, away, target.location);
  });
}

// ---- 战斗中闪到背后 ----
function blinkBehind(mob, target, own, now) {
  own.blink = now + BLINK.cooldown_seconds * 20;
  const v = target.getViewDirection(), d = Math.hypot(v.x, v.z) || 1, t = target.location;
  const feet = footing(mob.dimension, Math.floor(t.x - v.x / d * 2.2), Math.floor(t.y), Math.floor(t.z - v.z / d * 2.2), { reach: 2, height: TALL });
  if (!feet || distance(center(feet), t) < 1.2) return;
  mob.dimension.playSound('mob.endermen.portal', center(feet), { pitch: 1.4 });
  during(mob, BLINK.warn_ticks, () => sparkle(mob.dimension, { x: feet.x + 0.5, y: feet.y + 1.5, z: feet.z + 0.5 }, COLOR.void, 3, 0.6), () => jumpTo(mob, feet, target.location));
}

mind([TYPE], (mob, { target, gap, own, now }) => {
  if (own.busy || mob.dimension.id !== 'minecraft:overworld') return;
  if (own.angry) {
    if (gap < 12 && now >= (own.blink ?? 0) && Math.random() < BLINK.chance[moonLevel()]) blinkBehind(mob, target, own, now);
    return;
  }
  if (!isNight() || target.isInWater) return; // 它怕水
  const whisper = world.getMoonPhase() === WHISPER;
  const besieged = moonLevel() >= STEAL.level && [...squads.values()].some((q) => q.target?.id === target.id);
  if (!whisper && !besieged) return;
  if (!canSee(mob, target) && blockBetween(mob.dimension, target.getHeadLocation(), { ...mob.getHeadLocation(), y: target.getHeadLocation().y }, STEAL.reach)) {
    if (gap < 40 && now >= (nextTheft.get(target.id) ?? 0) && world.gameRules.mobGriefing) steal(mob, target, now);
    return;
  }
  if (!whisper || now < (own.creep ?? 0)) return;
  own.creep = now + CREEP.every_seconds * 20;
  if (gap <= CREEP.strike_distance) return provoke(mob, target);
  const p = mob.location, t = target.location;
  const feet = spotAround(mob.dimension, t, Math.max(3, gap - CREEP.step), Math.atan2(p.z - t.z, p.x - t.x) + (Math.random() - 0.5));
  if (!feet) return;
  jumpTo(mob, feet, t);
  target.playSound('mob.endermen.stare', { pitch: 0.6, volume: 0.4 });
});

world.afterEvents.dataDrivenEntityTrigger.subscribe(({ entity, eventId }) => {
  if (entity.typeId !== TYPE) return;
  if (eventId === 'minecraft:become_angry') memoryOf(entity).angry = true;
  else if (eventId === 'minecraft:on_calm') memoryOf(entity).angry = false;
});

// ---- 残影：致命一击只打中了影子，本体带着一半生命从远处回来，原地留下一只末影螨 ----
secondLife(TYPE, {
  chance: ECHO,
  begin(mob, killer) {
    const dim = mob.dimension, at = mob.location, health = mob.getComponent('minecraft:health');
    health.setCurrentValue(health.effectiveMax / 2);
    const away = spotAround(dim, at, 10);
    if (away) jumpTo(mob, away, at);
    dim.spawnEntity('minecraft:endermite', at);
    if (killer) system.runTimeout(() => { if (mob.isValid && killer.isValid) provoke(mob, killer); }, 40);
  },
});

// 偷走的墙会还给你
world.beforeEvents.entityRemove.subscribe(({ removedEntity: mob }) => {
  if (mob.typeId !== TYPE) return;
  const loot = memoryOf(mob).loot, dim = mob.dimension, at = mob.location;
  if (loot) system.run(() => { for (const type of loot) dim.spawnItem(new ItemStack(type, 1), at); });
});
