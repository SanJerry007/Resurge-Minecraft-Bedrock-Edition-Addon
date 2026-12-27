// 狂暴骷髅：身上的电一阵一阵的。亮着的时候打它，伤害全被挡下，还电回来；噗的一声灭了，才打得动。
import { system } from '@minecraft/server';
import CONFIG from '../config.js';
import { beforeHurt } from '../core/health.js';
import { memoryOf, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { above } from '../core/space.js';
import { arc, sparks } from '../core/sparks.js';
import { BLOWS, think } from './archers.js';

const RAGED = CONFIG.raged_skeleton;
const TYPE = 'resurge:skeleton_raged';

let heard = 0; // 上一声响在哪一刻。一群都亮着的时候不抢着响，免得吵成一片
function crackle(mob, late) {
  system.runTimeout(() => {
    if (!mob.isValid) return;
    sparks(mob.dimension, above(mob.location, 1), 4, 0.6);
    if (system.currentTick - heard < 3) return;
    heard = system.currentTick;
    mob.dimension.playSound('block.blastfurnace.fire_crackle', mob.location, { pitch: 1.3 + Math.random() * 0.4, volume: 2 });
  }, late);
}

// 亮几秒，灭几秒，快要亮的时候先噼啪响
function pulse(mob, own, now) {
  if (own.turn === undefined) { // 刚遇见时是灭的；各自错开，几只不会一起亮
    own.turn = now + Math.ceil((1 + Math.random()) * RAGED.rest_seconds) * 10;
    mob.triggerEvent('resurge:lost_power');
  }
  if (now < own.turn) {
    if (own.lit || own.turn - now <= RAGED.warn_ticks) crackle(mob, own.lit ? Math.floor(Math.random() * 8) : 0); // 亮着的时候响得没有拍子
    return;
  }
  own.lit = !own.lit;
  own.turn = now + (own.lit ? RAGED.charge_seconds[moonLevel()] : RAGED.rest_seconds) * 20;
  mob.triggerEvent(own.lit ? 'resurge:has_power' : 'resurge:lost_power');
  if (!own.lit) mob.dimension.playSound('random.fizz', mob.location, { pitch: 0.7, volume: 2 });
}

mind([TYPE], (mob, context) => {
  pulse(mob, context.own, context.now);
  think(mob, context);
});

// 一道电光从它身上打到动手的人身上，离得再远也一样
function shock(mob, foe) {
  arc(mob.dimension, above(mob.location, 1.2), above(foe.location, 1), 2);
  mob.dimension.playSound('conduit.attack', foe.location, { pitch: 1.5 });
  foe.applyDamage(RAGED.shock, { cause: 'lightning', damagingEntity: mob });
}
beforeHurt((event) => { // 火、摔落和爆炸照样伤得到它。附近没有玩家时没人替它数时间，到点就算灭了
  const { hurtEntity: mob, damageSource: { cause, damagingEntity: foe } } = event;
  const { lit, turn } = memoryOf(mob);
  if (event.cancel || mob.typeId !== TYPE || !BLOWS.includes(cause) || !lit || system.currentTick > turn + 20) return;
  event.cancel = true;
  system.run(() => { if (mob.isValid && foe?.isValid) shock(mob, foe); });
});
