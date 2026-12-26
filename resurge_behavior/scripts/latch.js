// 门闩：攥在副手里，受到致命一击时不死，只剩一口气。几秒之内亲手杀掉一只怪物就活下来，门闩也断了。
// 杀不掉就死，把它松开也是死。倒数的时候离开游戏，回来照样死。
import { system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { beforeHurt, healthOf } from './core/health.js';
import { say } from './core/hud.js';
import { during } from './core/mind.js';
import { FINAL } from './core/second_life.js';

const L = CONFIG.latch;
const LATCH = 'resurge:door_latch'; // 玩家身上记着同名的属性，表示他欠着一条命，死了或者活下来才划掉
const braced = new Map(); // 正顶着门的玩家 id -> 杀掉怪物了没有
const hands = (p) => p.getComponent('minecraft:equippable');
const grips = (p) => hands(p).getEquipment('Offhand')?.typeId === LATCH;

function settle(p) {
  braced.delete(p.id);
  p.setDynamicProperty(LATCH);
}

function brace(p) {
  p.dimension.playSound('close.iron_door', p.location, { pitch: 0.5 });
  during(p, L.seconds * 20, (n) => {
    healthOf(p).setCurrentValue(1);
    if (n % 20 === 1) {
      say(p, `${L.seconds - (n - 1) / 20}`, 1.2);
      p.playSound('note.bd', { pitch: 0.5 });
    }
    return grips(p) && !braced.get(p.id);
  }, () => {
    if (!grips(p) || !braced.get(p.id)) return p.kill();
    settle(p);
    hands(p).setEquipment('Offhand');
    healthOf(p).setCurrentValue(L.health);
    p.dimension.playSound('random.break', p.location, { pitch: 0.7 });
    say(p, '', 0); // 数字马上消失
  });
}

beforeHurt((event) => {
  const { hurtEntity: p, damageSource } = event;
  if (event.cancel || p.typeId !== 'minecraft:player' || FINAL.includes(damageSource.cause)) return;
  if (braced.has(p.id)) { event.cancel = true; return; }
  if (healthOf(p).currentValue > 0 || !grips(p)) return;
  event.cancel = true;
  braced.set(p.id, false);
  p.setDynamicProperty(LATCH, true);
  system.run(() => { if (p.isValid) brace(p); });
});

world.afterEvents.entityDie.subscribe(({ deadEntity: dead, damageSource: { damagingEntity: by } }) => {
  if (dead.typeId === 'minecraft:player') settle(dead);
  else if (braced.has(by?.id) && dead.isValid && dead.matches({ families: ['monster'] })) braced.set(by.id, true);
});
world.afterEvents.playerLeave.subscribe(({ playerId }) => braced.delete(playerId));
world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (initialSpawn && player.getDynamicProperty(LATCH)) player.kill();
});
