// 小队的共享状态。
import CONFIG from '../config.js';

export const { mobs: MOBS, tiers: TIERS, squad: SQUAD, danger: DANGER, dig: DIG } = CONFIG;
export const THINK = SQUAD.think_seconds * 20;
export const WORK = 2; // 每 2 刻干一次活

export const ants = new Map(); // 生物 id -> 队员
export const squads = new Map(); // 小队 id -> 小队
export const deaths = []; // 同伴死过的地方 { dim, x, y, z, until }

export const keyOf = (c) => `${c.x},${c.y},${c.z}`;

export function release(s) {
  s.walker.release();
  s.trip = s.quarry = s.post = undefined;
}
