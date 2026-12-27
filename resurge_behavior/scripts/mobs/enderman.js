// 末影人：走过的地方，火把一支支灭掉，过一会儿自己亮回来。你打倒的可能只是影子，它自己站在你身后。
import CONFIG from '../config.js';
import { TONE, motes } from '../core/fx.js';
import { footing } from '../core/ground.js';
import { healthOf, restore } from '../core/health.js';
import { burning, snuff } from '../core/lights.js';
import { during, lying, mind } from '../core/mind.js';
import { secondLife } from '../core/second_life.js';
import { blockBetween } from '../core/senses.js';
import { around, cell, center, same } from '../core/space.js';
import { hold } from '../core/walker.js';

const { snuff: SNUFF, shadow: SHADOW } = CONFIG.enderman;
const TYPE = 'minecraft:enderman';
const atHome = (mob) => mob.dimension.id === 'minecraft:overworld';

// 让它认准这个玩家。没有直接指定目标的接口，借用「被谁打了就打谁」。挨打时它会自己闪开，要拉回来
export function provoke(mob, target) {
  const at = mob.location;
  mob.applyDamage(0.1, { cause: 'entityAttack', damagingEntity: target });
  mob.teleport(at, { facingLocation: target.getHeadLocation() });
}

// ---- 灭灯。隔着墙的不会灭 ----
function sees(mob, c) {
  const wall = blockBetween(mob.dimension, mob.getHeadLocation(), center(c, 0.5));
  return !wall || same(wall.location, c);
}
mind([TYPE], (mob) => {
  const light = atHome(mob) && burning(mob.dimension, cell(mob.location), SNUFF.range, SNUFF.height).find((c) => sees(mob, c));
  if (light) snuff(mob.dimension, light);
});

// ---- 影子：倒下的那个化成灰，它站到凶手身后，过一会儿才动手 ----
// 凶手身后站得下它、一回头就看得见的地方，那里还没有别的末影人
function behind(dim, killer) {
  const { x, z } = killer.getViewDirection(), eyes = killer.getHeadLocation();
  for (const turn of [0, 0.7, -0.7, 1.4, -1.4]) {
    const c = cell(around(killer.location, Math.atan2(-z, -x) + turn, SHADOW.distance)), feet = footing(dim, c.x, c.y, c.z, { reach: 4, height: 3 });
    if (feet && !blockBetween(dim, eyes, center(feet, 2.5)) && !dim.getEntities({ type: TYPE, location: center(feet), maxDistance: 1 }).length) return center(feet);
  }
  return undefined;
}
// 从头到脚化成灰。它是仰面倒下的
function crumble(dim, { x, y, z }, yaw) {
  const a = yaw * Math.PI / 180;
  for (const far of [0.4, 1.4, 2.4]) motes(dim, { x: x + Math.sin(a) * far, y: y + 0.3, z: z - Math.cos(a) * far }, TONE.black, 12, 0.5);
}
function appear(mob, killer) {
  const dim = mob.dimension, at = behind(dim, killer) ?? mob.location, health = healthOf(mob).currentValue;
  const stand = () => mob.teleport(at, { facingLocation: killer.getHeadLocation() }), struck = () => healthOf(mob).currentValue < health;
  stand();
  during(mob, SHADOW.wait_ticks, (n) => {
    if (!killer.isValid || struck()) return false; // 挨了打就不等了
    stand();
    if (n === 10) dim.playSound('mob.endermen.idle', at, { pitch: 0.6 });
    return true;
  }, () => {
    if (killer.isValid && !struck()) provoke(mob, killer);
    mob.triggerEvent('resurge:stir');
  });
}

secondLife(TYPE, {
  chance: SHADOW.chance,
  allow: (mob, { damagingEntity: killer }) => atHome(mob) && killer?.typeId === 'minecraft:player',
  begin(mob, killer) {
    const dim = mob.dimension, rotation = mob.getRotation();
    lying.add(mob.id);
    mob.triggerEvent('resurge:still');
    dim.playSound('mob.endermen.death', mob.location);
    mob.playAnimation('animation.resurge.lie_enderman');
    during(mob, CONFIG.second_life.still_ticks, () => {
      hold(mob, 4);
      mob.setRotation(rotation);
    }, () => {
      lying.delete(mob.id);
      crumble(dim, mob.location, rotation.y);
      mob.playAnimation('animation.resurge.stand');
      restore(mob, SHADOW.health);
      if (killer?.isValid) appear(mob, killer); else mob.triggerEvent('resurge:stir');
    });
  },
});
