// 混进尸群：披上一张尸皮的臭味，所有僵尸都会忽略你一阵子；穿齐尸皮四件，没狂暴的僵尸一直把你当同类。先动手就会露馅。
import { system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { DISGUISE, SCENT } from './core/senses.js';

const { zombie_leather: LEATHER, zombie_suit: SUIT } = CONFIG.items;
const PARTS = { Head: 'helmet', Chest: 'chestplate', Legs: 'leggings', Feet: 'boots' };
const exposed = new Map(); // 玩家 id -> 到什么时候为止露着馅
const say = (p, text) => p.onScreenDisplay.setActionBar(text);

export function smear(p) {
  p.addTag(SCENT);
  p.setDynamicProperty('resurge:scent_until', Date.now() + LEATHER.seconds * 1000);
  say(p, '§2你闻起来像它们的同类');
  p.dimension.playSound('mob.slime.squish', p.location);
}

function washOff(p) {
  p.removeTag(SCENT);
  p.setDynamicProperty('resurge:scent_until', undefined);
  say(p, '§7尸臭散去了');
}

function suited(p) {
  const worn = p.getComponent('minecraft:equippable');
  return Object.entries(PARTS).every(([slot, part]) => worn.getEquipment(slot)?.typeId === `resurge:zombie_leather_${part}`);
}

world.afterEvents.entityHurt.subscribe(({ hurtEntity, damageSource: { damagingEntity: by } }) => {
  if (by?.typeId !== 'minecraft:player' || !hurtEntity.isValid || !hurtEntity.matches({ families: ['zombie'] })) return;
  if (by.hasTag(SCENT)) washOff(by);
  if (by.removeTag(DISGUISE)) say(by, `§c露馅了！${SUIT.exposed_seconds} 秒不动手，它们才又认不出你`);
  exposed.set(by.id, system.currentTick + SUIT.exposed_seconds * 20);
});

system.runInterval(() => {
  for (const p of world.getAllPlayers()) {
    if (p.hasTag(SCENT) && Date.now() > (p.getDynamicProperty('resurge:scent_until') ?? 0)) washOff(p);
    const hidden = suited(p) && system.currentTick >= (exposed.get(p.id) ?? 0);
    if (hidden && p.addTag(DISGUISE)) say(p, '§2它们把你当成了同类');
    else if (!hidden && p.removeTag(DISGUISE)) say(p, '§7你又像个活人了');
  }
}, 20);
world.afterEvents.playerLeave.subscribe(({ playerId }) => exposed.delete(playerId));
