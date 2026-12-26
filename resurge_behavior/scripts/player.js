// 玩家：复活后的保护，死亡次数榜，守灵得来的生命上限。
import { world } from '@minecraft/server';
import CONFIG from './config.js';

const board = () => world.scoreboard.getObjective('death_count') ?? world.scoreboard.addObjective('death_count', '死亡次数榜');

world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (!initialSpawn) for (const [effect, seconds, amplifier] of CONFIG.respawn) player.addEffect(effect, seconds * 20, { amplifier, showParticles: false });
  const life = player.getDynamicProperty('resurge:life');
  if (life) player.triggerEvent(`resurge:life_${life}`);
});
world.afterEvents.entityDie.subscribe(({ deadEntity }) => board().addScore(deadEntity, 1), { entityTypes: ['minecraft:player'] });
