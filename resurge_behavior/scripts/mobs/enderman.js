// 末影人：走过的地方，火把一支支灭掉，过一会儿自己亮回来。你打倒的可能只是影子，它自己站在你身后。
import CONFIG from '../config.js';
import { TONE, motes } from '../core/fx.js';
import { spotAround } from '../core/ground.js';
import { restore } from '../core/health.js';
import { burning, snuff } from '../core/lights.js';
import { during, lying, mind } from '../core/mind.js';
import { secondLife } from '../core/second_life.js';
import { blockBetween } from '../core/senses.js';
import { cell, center, same } from '../core/space.js';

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
// 它自己会乱闪，躺着和站着的时候每刻都要按在原地
function appear(mob, killer) {
  const dim = mob.dimension, { x, z } = killer.getViewDirection();
  const feet = spotAround(dim, killer.location, SHADOW.distance, { angle: Math.atan2(-z, -x), height: 3 }), at = feet ? center(feet) : mob.location;
  during(mob, SHADOW.wait_ticks, (n) => {
    if (!killer.isValid) return false;
    mob.teleport(at, { facingLocation: killer.getHeadLocation() });
    if (n === 10) dim.playSound('mob.endermen.idle', at, { pitch: 0.6 });
    return true;
  }, () => { if (killer.isValid) provoke(mob, killer); });
}

secondLife(TYPE, {
  chance: SHADOW.chance,
  allow: (mob, { damagingEntity: killer }) => atHome(mob) && killer?.typeId === 'minecraft:player',
  begin(mob, killer) {
    const dim = mob.dimension, at = mob.location, rotation = mob.getRotation();
    lying.add(mob.id);
    dim.playSound('mob.endermen.death', at);
    mob.playAnimation('animation.resurge.lie_enderman');
    during(mob, CONFIG.second_life.still_ticks, () => { mob.teleport(at, { rotation }); }, () => {
      lying.delete(mob.id);
      motes(dim, at, TONE.black, 30, 1.2);
      mob.playAnimation('animation.resurge.stand');
      restore(mob, SHADOW.health);
      if (killer?.isValid) appear(mob, killer);
    });
  },
});
