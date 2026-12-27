// 尸壳：脚下的土地变成沙，走过的地方留下一溜沙，过一阵才长回来。站在沙上，它打得更疼，也更难打死，离它近的人会虚弱。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { dryLand } from '../core/place.js';

const { soil: SOIL, plants: PLANTS, sand_seconds: SECONDS } = CONFIG.husk;
const SAND = ['minecraft:sand', 'minecraft:red_sand', 'minecraft:suspicious_sand'];
const onSand = new Map(); // 生物 id -> 是不是站在沙上

// 只动野地：上面空着或者长着野草，下面有东西托住，沙子掉不下去
function canDry(dim, ground) {
  if (!SOIL.includes(ground.typeId)) return false;
  const over = ground.above();
  return (over.isAir || PLANTS.includes(over.typeId)) && kindAt(dim, ground.below()).floor;
}

system.runInterval(() => {
  const dim = world.getDimension('overworld'), griefing = world.gameRules.mobGriefing;
  for (const type of ['minecraft:husk', 'resurge:husk_raged']) for (const mob of dim.getEntities({ type })) {
    const { x, y, z } = mob.location, ground = mob.isOnGround && dim.getBlock({ x, y: y - 0.5, z });
    if (!ground) continue;
    if (griefing && canDry(dim, ground)) dryLand(ground, SECONDS);
    const sandy = SAND.includes(ground.typeId);
    if (onSand.get(mob.id) === sandy) continue;
    onSand.set(mob.id, sandy);
    mob.triggerEvent(sandy ? 'resurge:on_sand' : 'resurge:off_sand');
  }
}, 1); // 跑得快的五刻能跨过四格，隔几刻看一次会漏掉中间的
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => onSand.delete(removedEntityId));
