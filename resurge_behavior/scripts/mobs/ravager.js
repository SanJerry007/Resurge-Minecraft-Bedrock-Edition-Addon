// 劫掠兽：攻城锤。刨地、咆哮，然后沿直线冲过来，撞穿不够硬的墙。撞上任何墙都会晕一会儿。
import { world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { charge } from '../core/charge.js';
import { healthOf } from '../core/health.js';
import { mind } from '../core/mind.js';
import { secondLife } from '../core/second_life.js';
import { nearestPlayer } from '../core/senses.js';

const R = CONFIG.ravager;
const TYPE = 'minecraft:ravager';

function crash(mob, wall) {
  const dim = mob.dimension;
  dim.playSound('random.explode', mob.location, { pitch: 0.7, volume: 2 });
  if (world.gameRules.mobGriefing) for (const c of wall) {
    if (kindAt(dim, c).dig?.hardness <= R.max_hardness) dim.runCommand(`setblock ${c.x} ${c.y} ${c.z} air destroy`);
  }
  mob.triggerEvent('minecraft:become_stunned');
}
function ram(mob, target, done) {
  mob.dimension.playSound('mob.ravager.roar', mob.location, { pitch: 0.8, volume: 3 });
  charge(mob, target, R, { crash: (wall) => crash(mob, wall), done });
}

mind([TYPE], (mob, { target, gap, own, now }) => {
  const [min, max] = R.distance;
  if (own.charging || now < (own.rest ?? 0) || gap < min || gap > max || Math.abs(target.location.y - mob.location.y) > 3) return;
  own.rest = now + R.cooldown_seconds * 20;
  ram(mob, target);
});

// 倒下之前再冲一次
secondLife(TYPE, {
  chance: R.last_chance,
  begin(mob) {
    const target = nearestPlayer(mob, 32);
    if (!target) return void mob.kill();
    healthOf(mob).setCurrentValue(1);
    ram(mob, target, () => { if (mob.isValid) mob.kill(); });
  },
});
