// 尸壳：沙漠和沙滩是它的主场，在那里打得更疼，还会让人虚弱。走过的土地一点点变成沙漠。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';

const { barren_seconds: EVERY, barren: BARREN } = CONFIG.husk;
const TYPES = ['minecraft:husk', 'resurge:husk_raged'];
const atHome = new Map(); // 生物 id -> 在不在主场

const husks = function* () {
  const dim = world.getDimension('overworld');
  for (const type of TYPES) yield* dim.getEntities({ type });
};

system.runInterval(() => {
  for (const mob of husks()) {
    const home = ['desert', 'beach'].some((tag) => mob.dimension.getBiome(mob.location).hasTags([tag]));
    if (atHome.get(mob.id) === home) continue;
    atHome.set(mob.id, home);
    mob.triggerEvent(home ? 'resurge:in_biome' : 'resurge:out_biome');
  }
}, 40);
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => atHome.delete(removedEntityId));

system.runInterval(() => {
  if (!world.gameRules.mobGriefing) return;
  for (const mob of husks()) {
    const { x, y, z } = mob.location, ground = mob.dimension.getBlock({ x, y: y - 0.5, z }), next = BARREN[ground?.typeId];
    if (next) ground.setType(next);
  }
}, EVERY * 20);
