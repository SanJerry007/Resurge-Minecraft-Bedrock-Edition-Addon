// 动作栏上的一句话。月相检测仪一直在同一个地方画波形，有话要说的时候它先停一会儿。
import { system } from '@minecraft/server';

const until = new Map(); // 玩家 id -> 说到什么时候

export function say(p, text, seconds = 2.5) {
  until.set(p.id, system.currentTick + seconds * 20);
  p.onScreenDisplay.setActionBar(text);
}
export const isQuiet = (p) => system.currentTick < (until.get(p.id) ?? 0);
