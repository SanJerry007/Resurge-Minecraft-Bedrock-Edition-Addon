// 临时方块：怪物放下的方块到期会自己碎掉，不会永久改变地形。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { center, kindAt } from './blocks.js';

const { limits: LIMITS } = CONFIG;
const KEY = 'resurge:placed_blocks';
let placed = []; // [维度, x, y, z, 方块, 到期时间]
let dirty = false;
let budget = LIMITS.places_per_second;

world.afterEvents.worldLoad.subscribe(() => {
  // 重启后游戏刻可能从头计，到期时间不能晚于从现在起的一整段
  const latest = system.currentTick + LIMITS.placed_seconds * 20;
  placed = JSON.parse(world.getDynamicProperty(KEY) ?? '[]').map((p) => [...p.slice(0, 5), Math.min(p[5], latest)]);
});

// 身子占着这一格的活物，占着就放不下实心方块
const blockers = (dim, c) => ['mob', 'player'].flatMap((family) => dim.getEntities({ families: [family], location: center(c), maxDistance: 2.2 }))
  .filter(({ location: p }) => Math.abs(p.x - c.x - 0.5) < 0.79 && Math.abs(p.z - c.z - 0.5) < 0.79 && p.y > c.y - 1.8 && p.y < c.y + 0.95);

// by 是放方块的生物
export function placeBlock(dim, target, type, { seconds = LIMITS.placed_seconds, by } = {}) {
  if (budget <= 0 || placed.length >= LIMITS.placed_max || kindAt(dim, target).floor) return false;
  const crowd = type === 'minecraft:web' ? [] : blockers(dim, target).filter((e) => e.id !== by?.id);
  for (const e of crowd) if (e.typeId !== 'minecraft:player' && e.isOnGround) e.applyImpulse({ x: 0, y: 0.46, z: 0 }); // 同伴挡着就跳一下，方块垫到它脚下
  if (crowd.length) return false;
  const block = dim.getBlock(target);
  if (!block) return false;
  budget--;
  block.setType(type);
  dim.playSound('dig.gravel', target);
  placed.push([dim.id, target.x, target.y, target.z, type, system.currentTick + seconds * 20]);
  dirty = true;
  return true;
}

// 每秒清理到期的方块。区块没加载时留到下次；被玩家换成别的方块就不动它
system.runInterval(() => {
  budget = LIMITS.places_per_second;
  const now = system.currentTick;
  placed = placed.filter(([dimId, x, y, z, type, due]) => {
    if (now < due) return true;
    let block;
    try { block = world.getDimension(dimId).getBlock({ x, y, z }); } catch { /* 未加载 */ }
    if (!block) return true;
    if (block.typeId === type) {
      block.setType('minecraft:air');
      block.dimension.playSound('dig.gravel', block.location);
    }
    dirty = true;
    return false;
  });
  if (dirty) world.setDynamicProperty(KEY, JSON.stringify(placed));
  dirty = false;
}, 20);
