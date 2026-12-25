// 临时方块：怪物放下的方块到期会自己碎掉，不会永久改变地形。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from './blocks.js';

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

export function placeBlock(dim, target, type, seconds = LIMITS.placed_seconds) {
  if (budget <= 0 || placed.length >= LIMITS.placed_max || kindAt(dim, target).floor) return false;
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
