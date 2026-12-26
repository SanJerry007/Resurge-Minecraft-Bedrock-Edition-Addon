// 感知：谁在场、往哪跑、看不看得见。稳定版 API 读不到生物的攻击目标，索敌都在这里做。
import { system, world } from '@minecraft/server';
import { alive } from './health.js';
import { direction, distance, shift } from './space.js';

const STILL = { x: 0, z: 0 };
const trails = new Map(); // 实体 id -> { pos, at, speed }

// 水平速度（格/刻），用两次位置之差算。传送不算移动
export function speedOf(entity) {
  const now = system.currentTick, old = trails.get(entity.id);
  if (old && now - old.at < 5) return old.speed;
  const pos = entity.location, gap = old ? now - old.at : Infinity;
  const raw = gap <= 40 ? { x: (pos.x - old.pos.x) / gap, z: (pos.z - old.pos.z) / gap } : STILL;
  const speed = Math.hypot(raw.x, raw.z) > 1 ? STILL : raw;
  trails.set(entity.id, { pos, at: now, speed });
  return speed;
}
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => trails.delete(removedEntityId));
// 玩家的速度一直记着，随时能拿来预判
system.runInterval(() => { for (const p of world.getAllPlayers()) speedOf(p); }, 5);

// 能被怪物当作目标的玩家。停在死亡界面上的人还在原地，不能算。getEntities 不给位置时会把别的维度的玩家也算进来，getPlayers 不会
export function playersIn(dim, { closest, ...where } = {}) {
  const found = dim.getPlayers({ excludeGameModes: ['Creative', 'Spectator'], ...where }).filter(alive);
  return closest ? found.sort((a, b) => distance(a.location, where.location) - distance(b.location, where.location)).slice(0, closest) : found;
}
// 混在尸群里的玩家，僵尸认不出来：尸臭骗得过所有僵尸，尸皮套装骗不过狂暴的。实体 JSON 的索敌规则也认这两个标签
export const SCENT = 'resurge_scent', DISGUISE = 'resurge_disguise';
export const WAVE = 'resurge_wave'; // 夜里来袭的僵尸冲着玩家来，不理村民。索敌规则也认这个标签
export const fooled = (mob, player) => (player.hasTag(SCENT) || (player.hasTag(DISGUISE) && !mob.matches({ families: ['raged'] }))) && mob.matches({ families: ['zombie'] });
// 三个维度里所有这种生物
export const everywhere = (type) => ['overworld', 'nether', 'the_end'].flatMap((id) => world.getDimension(id).getEntities({ type }));
export const nearestPlayer = (mob, range) => playersIn(mob.dimension, { location: mob.location, maxDistance: range, closest: 1 })[0];

// 骑着谁。坐骑刚没了的那一刻，去读它会报错
export function mountOf(entity) {
  try { return entity.getComponent('minecraft:riding')?.entityRidingOn; } catch { return undefined; }
}

// 从 from 往 to 看过去，第一个挡住视线的方块，没有则返回 undefined。草和花挡不住，except 里的方块也不算。
// 接口的 maxDistance 数的是一共穿过几格，斜着看比直线距离多，所以先放宽，再看挡着的地方是不是真在 to 前面
export function blockBetween(dim, from, to, except = []) {
  const far = distance(from, to), cells = Math.abs(to.x - from.x) + Math.abs(to.y - from.y) + Math.abs(to.z - from.z) + 3;
  if (far < 0.5) return undefined;
  const hit = dim.getBlockFromRay(from, direction(from, to), { maxDistance: cells, includePassableBlocks: false, excludeTypes: except });
  if (!hit) return undefined;
  const { x, y, z } = hit.faceLocation;
  return distance(from, shift(hit.block.location, x, y, z)) < far ? hit.block : undefined;
}
export const canSee = (mob, target) => !blockBetween(mob.dimension, mob.getHeadLocation(), target.getHeadLocation());

// 玩家是否正朝着 pos 看。cos 越大要求越准
export function isWatching(player, pos, cos = 0.6) {
  const v = player.getViewDirection(), d = direction(player.getHeadLocation(), pos);
  return v.x * d.x + v.y * d.y + v.z * d.z > cos;
}
