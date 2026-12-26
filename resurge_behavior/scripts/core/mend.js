// 砸开的墙：方块不掉落，记在账上，过一阵再原样补回来，重启后接着算。补的时候没人看着，也没人站在那里。
import { BlockPermutation, system, world } from '@minecraft/server';
import { healthOf } from './health.js';
import { isWatching } from './senses.js';
import { center } from './space.js';

const KEY = 'resurge:hole_'; // 一个洞记一条世界属性
const CRUMBS = 'minecraft:suspicious_gravel'; // 先换成它再打碎：碎块飞出来，但是什么也不掉
const holes = new Map(); // 属性名 -> { dim, seconds, due, cells: [[x, y, z, 方块, 状态], ...] }

world.afterEvents.worldLoad.subscribe(() => {
  for (const key of world.getDynamicPropertyIds().filter((id) => id.startsWith(KEY))) {
    const hole = JSON.parse(world.getDynamicProperty(key));
    holes.set(key, { ...hole, due: Math.min(hole.due, system.currentTick + hole.seconds * 20) }); // 重启后游戏刻可能从头计
  }
});

// 砸掉 cells 这些格子，seconds 秒后补回来
export function smash(dim, cells, seconds) {
  const low = [...cells].sort((a, b) => a.y - b.y), [{ x, y, z }] = low, due = system.currentTick + seconds * 20;
  const key = `${KEY}${due}_${x}_${y}_${z}`, hole = { dim: dim.id, seconds, due, cells: low.map((c) => {
    const { typeId, permutation } = dim.getBlock(c);
    return [c.x, c.y, c.z, typeId, permutation.getAllStates()];
  }) };
  holes.set(key, hole);
  world.setDynamicProperty(key, JSON.stringify(hole));
  for (const c of low) {
    dim.setBlockType(c, CRUMBS);
    dim.runCommand(`setblock ${c.x} ${c.y} ${c.z} air destroy`);
  }
}

const inTheWay = (dim, at) => dim.getPlayers({ location: at, maxDistance: 48 }).some((p) => isWatching(p, at, 0.4))
  || dim.getEntities({ location: at, maxDistance: 2 }).some(healthOf);
system.runInterval(() => {
  for (const [key, { dim: id, due, cells }] of holes) {
    const dim = world.getDimension(id), spots = cells.map(([x, y, z]) => ({ x, y, z }));
    if (system.currentTick < due || !spots.every((c) => dim.isChunkLoaded(c)) || spots.some((c) => inTheWay(dim, center(c, 0.5)))) continue;
    holes.delete(key);
    world.setDynamicProperty(key);
    cells.forEach(([, , , type, states], i) => {
      const block = dim.getBlock(spots[i]), old = BlockPermutation.resolve(type, states);
      if (block.isAir || block.isLiquid) return block.setPermutation(old);
      const item = old.getItemStack(); // 有人自己补过了，原来那块还给他
      if (item) dim.spawnItem(item, center(spots[i], 0.5));
    });
  }
}, 20);
