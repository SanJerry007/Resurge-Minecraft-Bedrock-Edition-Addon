// 够不着你的时候停下来，脸朝着你。原版的寻路走不到你跟前，会让它们在原地一圈圈地转。
// 你走开几步、走到它跟前，或者打它一下，它就接着做自己的事。来了一个离它更近的人也一样。
import { system } from '@minecraft/server';
import CONFIG from '../config.js';
import { isBusy } from './body.js';
import { alive } from './health.js';
import { during, memoryOf } from './mind.js';
import { distance } from './space.js';

const { after_ticks: AFTER, range: [NEAR, FAR], seconds: SECONDS, slip: SLIP } = CONFIG.linger;

// 每次思考都调用。idle() 说它眼下是不是闲着，在原地闲了好一会儿，就每刻执行一次 look
export function linger(mob, target, idle, look) {
  const own = memoryOf(mob), now = system.currentTick, at = mob.location, from = target.location;
  own.nearest = target.id;
  if (own.lingering) return;
  if (!own.rest || distance(own.rest.at, at) > 1.5 || !idle()) own.rest = { at, since: now };
  if (now - own.rest.since < AFTER || distance(at, from) > FAR || distance(at, from) < NEAR) return;
  own.lingering = true;
  during(mob, SECONDS * 20, () => {
    if (!alive(target) || own.nearest !== target.id || own.hurt > now || !idle() || distance(target.location, from) > SLIP || distance(target.location, mob.location) < NEAR) return false;
    if (!isBusy(mob)) look(); // 正在躲点着的苦力怕的，让它躲
  }, () => {
    own.lingering = false;
    own.rest = undefined;
  });
}
