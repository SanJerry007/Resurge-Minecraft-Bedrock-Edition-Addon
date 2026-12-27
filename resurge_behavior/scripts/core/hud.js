// 动作栏上的一句话。月相检测仪一直在同一个地方画波形，有话要说的时候它先停一会儿。
import { system } from '@minecraft/server';

const until = new Map(); // 玩家 id -> 说到什么时候

export function say(p, text, seconds = 3) { // 客户端自己过三秒就让字淡掉
  until.set(p.id, system.currentTick + seconds * 20);
  p.onScreenDisplay.setActionBar(text);
}
// 从床上叫起来，用游戏自己的那句“周围有怪物在游荡”
export function rouse(p) {
  p.teleport(p.location);
  say(p, { translate: 'tile.bed.notSafe' });
}
export const isQuiet = (p) => system.currentTick < (until.get(p.id) ?? 0);
