// 护符：玩家的第二条命。放在副手，受到致命一击时碎掉，用那种怪物的方式救你一次。
import { system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { cell } from './core/blocks.js';
import { COLOR, ring, sparkle } from './core/fx.js';
import { spotAround } from './core/ground.js';
import { beforeHurt } from './core/hurt.js';
import { placeBlock } from './core/place.js';
import { FINAL } from './core/second_life.js';
import { direction } from './core/senses.js';

const C = CONFIG.charms;
const doors = new Map(); // 正在死门里的玩家 id -> { player, until }
const saving = new Set(); // 这一刻已经触发护符的玩家 id
const foes = (p, radius) => p.dimension.getEntities({ families: ['monster'], location: p.location, maxDistance: radius });
const heal = (p, amount) => {
  const health = p.getComponent('minecraft:health');
  health.setCurrentValue(Math.min(health.effectiveMax, amount));
};

const CHARMS = {
  'resurge:creeper_charm'(p) {
    const { radius, damage } = C.creeper, at = p.location;
    p.dimension.spawnParticle('minecraft:huge_explosion_emitter', at);
    p.dimension.playSound('random.explode', at);
    for (const mob of foes(p, radius)) {
      const d = direction(at, mob.location);
      mob.applyKnockback({ x: d.x * 1.8, z: d.z * 1.8 }, 0.5);
      mob.applyDamage(damage, { cause: 'entityExplosion', damagingEntity: p });
    }
  },
  'resurge:enderman_charm'(p) {
    const { distance, hidden_seconds: seconds } = C.enderman, from = p.location, feet = spotAround(p.dimension, from, distance);
    sparkle(p.dimension, { ...from, y: from.y + 1 }, COLOR.void, 24, 0.8);
    if (feet) p.teleport({ x: feet.x + 0.5, y: feet.y, z: feet.z + 0.5 });
    p.dimension.playSound('mob.endermen.portal', p.location);
    p.addEffect('invisibility', seconds * 20, { showParticles: false });
  },
  'resurge:spider_charm'(p) {
    const { radius, seconds } = C.spider;
    for (const mob of foes(p, radius)) {
      placeBlock(p.dimension, cell(mob.location), 'minecraft:web', { seconds }); // 亡灵会把蛛网撞碎，但一样动不了
      mob.addEffect('slowness', seconds * 20, { amplifier: 9 });
    }
    p.addEffect('speed', seconds * 20, { amplifier: 1 });
    p.dimension.playSound('mob.spider.death', p.location, { pitch: 0.6 });
  },
  'resurge:phantom_charm'(p) {
    p.applyKnockback({ x: 0, z: 0 }, C.phantom.lift);
    p.addEffect('slow_falling', C.phantom.seconds * 20);
    p.addEffect('speed', C.phantom.seconds * 20, { amplifier: 1 });
    p.dimension.playSound('mob.phantom.swoop', p.location, { volume: 2 });
  },
  // 死门：这段时间里打不死，但不杀掉一只怪物就回不来
  'resurge:skeleton_charm'(p) {
    heal(p, 1);
    p.addEffect('strength', C.skeleton.seconds * 20, { amplifier: 1 });
    doors.set(p.id, { player: p, until: system.currentTick + C.skeleton.seconds * 20 });
    p.dimension.playSound('mob.wither.ambient', p.location, { pitch: 1.4 });
  },
};

beforeHurt((event) => {
  const { hurtEntity: p, damageSource } = event;
  if (event.cancel || p.typeId !== 'minecraft:player' || FINAL.includes(damageSource.cause)) return;
  if (doors.has(p.id) || saving.has(p.id)) { event.cancel = true; return; }
  if (p.getComponent('minecraft:health').currentValue > 0) return;
  const gear = p.getComponent('minecraft:equippable'), save = CHARMS[gear.getEquipment('Offhand')?.typeId];
  if (!save) return;
  event.cancel = true;
  saving.add(p.id);
  system.run(() => {
    saving.delete(p.id);
    if (!p.isValid) return;
    gear.setEquipment('Offhand');
    heal(p, C.health);
    p.dimension.spawnParticle('minecraft:totem_particle', { ...p.location, y: p.location.y + 1 });
    p.dimension.playSound('random.totem', p.location);
    save(p);
  });
});

const leave = (id, text) => {
  const { player } = doors.get(id);
  doors.delete(id);
  if (player.isValid) player.onScreenDisplay.setActionBar(text);
};
world.afterEvents.entityDie.subscribe(({ deadEntity, damageSource }) => {
  const id = damageSource.damagingEntity?.id;
  if (!doors.has(id) || !deadEntity.matches({ families: ['monster'] })) return;
  heal(doors.get(id).player, C.skeleton.health);
  leave(id, '§a你从死门里走了回来');
});
system.runInterval(() => {
  for (const [id, { player, until }] of doors) {
    const left = Math.ceil((until - system.currentTick) / 20);
    if (!player.isValid) doors.delete(id);
    else if (left > 0) {
      ring(player.dimension, player.location, COLOR.blood, 1);
      player.onScreenDisplay.setActionBar(`§c死门 ${left} 秒：击杀一只怪物才能活下来`);
    } else {
      leave(id, '§7死门关上了');
      player.kill();
    }
  }
}, 10);
