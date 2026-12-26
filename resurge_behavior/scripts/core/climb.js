// 从土里爬出来：亡灵一点点升上来，还没出来的时候打不着它，它也打不着人。墓地和来袭都用它。
import CONFIG from '../config.js';
import { kindAt } from './blocks.js';
import { TONE, motes } from './fx.js';
import { during, lying } from './mind.js';
import { above } from './space.js';

const [QUICK, SLOW] = CONFIG.climb.rise_ticks, SOFT = CONFIG.tiers.normal.max_hardness;
const HEIGHT = 1.95, RIDDEN = 2.9; // 一个人高，骑着马的更高，从这么深的地方升上来

export const isSoft = (dim, c) => { const kind = kindAt(dim, c); return kind.open || kind.dig?.hardness <= SOFT; };
// 生在哪里：to 的正下方
export const under = (to, ridden = false) => above(to, ridden ? -RIDDEN : -HEIGHT);

// 升到 to 为止。facing 返回要一直看着的地方，可以不看；then 是出来以后做的事
export function climb(mob, to, facing = () => undefined, then) {
  const all = [mob, ...mob.getComponent('minecraft:rideable')?.getRiders() ?? []]; // 骑在它身上的一起出来
  const deep = to.y - mob.location.y, ticks = QUICK + Math.floor(Math.random() * (SLOW - QUICK)); // 有快有慢
  for (const { id } of all) lying.add(id);
  during(mob, ticks, (n) => {
    mob.teleport(above(to, deep * (n / ticks - 1)), { facingLocation: facing() });
    if (n % 5 === 0) motes(mob.dimension, above(to, 0.3), TONE.dust, 4, 0.5);
  }, () => {
    for (const { id } of all) lying.delete(id);
    then?.();
  });
}
