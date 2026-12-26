// 身体语言：动手之前先看着那里，再挥手；走路时脸朝着走的方向。
import { system, world } from '@minecraft/server';
import { during } from './mind.js';

// 原版 AI 几刻就会把头转回去，所以这段时间里每刻都要再看一眼。
// gesture 是 animations/body 里的手势：swing 挥一下，place 双手往下按，give 递出去；不写就只是看着
export function act(mob, at, gesture, ticks = 8) {
  mob.lookAt(at);
  if (gesture) mob.playAnimation(`animation.resurge.${gesture}`);
  during(mob, ticks, () => { mob.lookAt(at); });
}
// 脸转向水平方向 (x, z)
export function turn(mob, x, z) {
  if (Math.hypot(x, z) > 0.02) mob.setRotation({ x: 0, y: Math.atan2(z, x) * 180 / Math.PI - 90 });
}

// 几位村民同时停下，朝 at 看上几秒，再接着做自己的事
export function stare(villagers, at, seconds) {
  for (const one of villagers) {
    one.triggerEvent('resurge:still');
    one.lookAt(at);
    system.runTimeout(() => { if (one.isValid) one.triggerEvent('resurge:stir'); }, seconds * 20);
  }
}
// 正看着的时候退出了世界，回来要接着动
world.afterEvents.entityLoad.subscribe(({ entity }) => { if (entity.typeId === 'minecraft:villager_v2') entity.triggerEvent('resurge:stir'); });
