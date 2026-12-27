// 混进尸群：披上一张尸皮的臭味，所有僵尸都会忽略你一阵子；穿齐尸皮四件，没狂暴的僵尸一直把你当同类。先动手就会露馅。
import { system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { TONE, motes } from './core/fx.js';
import { DISGUISE, SCENT } from './core/senses.js';
import { above } from './core/space.js';

const { zombie_leather: LEATHER, zombie_suit: SUIT } = CONFIG.items;
const PARTS = { Head: 'helmet', Chest: 'chestplate', Legs: 'leggings', Feet: 'boots' };
const exposed = new Map(); // 玩家 id -> 到什么时候为止露着馅

// 臭味沾上身，或者散掉，都是一声闷响，身上掉下一层碎屑：发霉的绿色是沾上，干了的土色是散掉
function shed(p, tone, pitch) {
  p.dimension.playSound('mob.slime.squish', p.location, { pitch, volume: 0.7 });
  motes(p.dimension, above(p.location, 1.1), tone, 16, 0.5);
}
export function smear(p) {
  p.addTag(SCENT);
  p.setDynamicProperty('resurge:scent_until', Date.now() + LEATHER.seconds * 1000);
  shed(p, TONE.mold, 0.7);
}
function washOff(p) {
  p.removeTag(SCENT);
  p.setDynamicProperty('resurge:scent_until', undefined);
  shed(p, TONE.dust, 0.5);
}

function suited(p) {
  const worn = p.getComponent('minecraft:equippable');
  return Object.entries(PARTS).every(([slot, part]) => worn.getEquipment(slot)?.typeId === `resurge:zombie_leather_${part}`);
}

world.afterEvents.entityHurt.subscribe(({ hurtEntity, damageSource: { damagingEntity: by } }) => {
  if (by?.typeId !== 'minecraft:player' || !hurtEntity.isValid || !hurtEntity.matches({ families: ['zombie'] })) return;
  const seen = by.removeTag(DISGUISE);
  if (by.hasTag(SCENT)) washOff(by); else if (seen) shed(by, TONE.dust, 0.5);
  exposed.set(by.id, system.currentTick + SUIT.exposed_seconds * 20);
});

system.runInterval(() => {
  for (const p of world.getAllPlayers()) {
    if (p.hasTag(SCENT)) {
      if (Date.now() > (p.getDynamicProperty('resurge:scent_until') ?? 0)) washOff(p);
      else motes(p.dimension, above(p.location, 1.1), TONE.mold, 1, 0.4); // 还在掉，就是还管用
    }
    const hidden = suited(p) && system.currentTick >= (exposed.get(p.id) ?? 0);
    if (hidden && p.addTag(DISGUISE)) shed(p, TONE.mold, 0.7);
    else if (!hidden && p.removeTag(DISGUISE)) shed(p, TONE.dust, 0.5);
  }
}, 20);
world.afterEvents.playerLeave.subscribe(({ playerId }) => exposed.delete(playerId));
