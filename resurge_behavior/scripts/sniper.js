// 狂暴骷髅充能时，挖开挡在它和目标之间的方块。
import { world, system } from '@minecraft/server';
import CONFIG from './config.js';
import { kindAt, distance } from './blocks.js';
import { digBlock } from './work.js';

const { skeleton: SKELETON, tiers } = CONFIG;
const powered = new Map(); // 生物 id -> { mob, until }

world.afterEvents.dataDrivenEntityTrigger.subscribe(({ entity, eventId }) => {
  if (entity.typeId === 'resurge:skeleton_raged' && eventId === 'resurge:has_power') {
    powered.set(entity.id, { mob: entity, until: system.currentTick + SKELETON.powered_seconds * 20 });
  }
});

system.runInterval(() => {
  if (!powered.size || !world.gameRules.mobGriefing) return;
  for (const [id, { mob, until }] of powered) {
    if (!mob.isValid || system.currentTick > until) { powered.delete(id); continue; }
    const target = mob.dimension.getEntities({ type: 'minecraft:player', location: mob.location, maxDistance: 40, closest: 1, excludeGameModes: ['Creative', 'Spectator'] })[0];
    if (!target || mob.isInWater) continue;
    const eye = mob.getHeadLocation(), to = target.getHeadLocation(), d = distance(eye, to);
    const ray = mob.dimension.getBlockFromRay(eye, { x: (to.x - eye.x) / d, y: (to.y - eye.y) / d, z: (to.z - eye.z) / d }, { maxDistance: Math.min(d, SKELETON.reach) });
    if (ray && kindAt(mob.dimension, ray.block.location).dig?.hardness <= tiers.raged.max_hardness) digBlock(mob, {}, 0, tiers.raged.dig_speed, ray.block.location, 2);
  }
}, 2);
