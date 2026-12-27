// 蜘蛛：你一跑，它就嘶一声，往你脚前吐一张网。落点先画着圈，换个方向就踩不着。倒下以后，肚子里还会钻出一窝小的。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { lob, shoot } from '../core/aim.js';
import { act, tread, turn } from '../core/body.js';
import { TONE, motes, ring } from '../core/fx.js';
import { footing } from '../core/ground.js';
import { finish } from '../core/health.js';
import { during, lying, memoryOf, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { placeBlock } from '../core/place.js';
import { secondLife } from '../core/second_life.js';
import { WAVE, canSee, speedOf } from '../core/senses.js';
import { SIDES, above, cell, center, distance, flat, shift } from '../core/space.js';
import { hold } from '../core/walker.js';

const { web: WEB, burst_chance: BURST, spiderlings: YOUNG } = CONFIG.spider;
const TYPES = ['minecraft:spider', 'minecraft:cave_spider'];
const BALL = 'resurge:web_ball', LITTLE = 'resurge:spiderling';
const webbed = new Map(); // 玩家 id -> 多久以内不会再被网
const flying = new Map(); // 网的 id -> 落点

// ---- 吐网 ----
// 照这样跑下去，网落地时你脚前的那一格
function ahead(mob, target, v) {
  const from = mob.getHeadLocation(), t = target.location;
  let at = t;
  for (let i = 0; i < 3; i++) { // 落点越远飞得越久，飞得越久落点越远，来回算几次就准了
    const ticks = WEB.warn_ticks + flat(from, at) / WEB.speed + WEB.ahead / Math.hypot(v.x, v.z);
    at = shift(t, v.x * ticks, 0, v.z * ticks);
  }
  const { x, y, z } = cell(at);
  return footing(mob.dimension, x, y, z, { height: 1 });
}

function spit(mob, target, feet) {
  const dim = mob.dimension, spot = center(feet), now = system.currentTick, ticks = flat(mob.getHeadLocation(), spot) / WEB.speed;
  memoryOf(mob).web = now + WEB.cooldown_seconds[moonLevel()] * 20;
  webbed.set(target.id, now + WEB.gap_seconds * 20);
  hold(mob, WEB.warn_ticks);
  act(mob, above(spot, 0.5), 'spit', WEB.warn_ticks);
  dim.playSound('mob.cat.hiss', mob.location, { pitch: 0.55, volume: 4 });
  const hung = !mob.isOnGround && mob.isClimbing;
  during(mob, WEB.warn_ticks, (n) => {
    if (lying.has(mob.id)) return false; // 刚被打倒，吐不出来了
    if (n % 8 === 1) ring(dim, spot, WEB.radius);
    if (hung) mob.clearVelocity(); // 在墙上就抓牢。只是停下脚步的话，它会摔到墙脚
  }, () => {
    if (lying.has(mob.id)) return;
    flying.set(shoot(mob, BALL, lob(mob.getHeadLocation(), spot, { speed: WEB.speed, gravity: 0.03 })).id, feet);
    for (let t = 0; t < ticks; t += 8) system.runTimeout(() => ring(dim, spot, WEB.radius), t);
  });
}

// 落在圈里才结得成网
function tangle(event) {
  const feet = flying.get(event.projectile.id), dim = event.dimension;
  if (!feet) return;
  flying.delete(event.projectile.id);
  if (distance(event.location, center(feet)) > WEB.radius + 1) return;
  dim.playSound('place.web', feet, { pitch: 0.6, volume: 2 });
  for (const [dx, dz] of [[0, 0], ...SIDES]) {
    const c = footing(dim, feet.x + dx, feet.y, feet.z + dz, { reach: 1, height: 1 });
    const free = c && [c, shift(c, 0, 1, 0)].find((at) => dim.getBlock(at)?.isAir); // 有草就挂在草上面
    if (free) placeBlock(dim, free, 'minecraft:web', { seconds: WEB.stay_seconds });
  }
}
world.afterEvents.projectileHitEntity.subscribe(tangle);
world.afterEvents.projectileHitBlock.subscribe(tangle);

mind(TYPES, (mob, { target, gap, own, now }) => {
  if (gap > WEB.range[1] || mob.dimension.getLightLevel(mob.location) >= 8 && !own.angry) return; // 亮处的蜘蛛不主动惹事
  own.angry = true;
  if (gap < WEB.range[0] || now < (own.web ?? 0) || now < (webbed.get(target.id) ?? 0) || !world.gameRules.mobGriefing) return;
  const v = speedOf(target), p = mob.location, t = target.location, away = (v.x * (t.x - p.x) + v.z * (t.z - p.z)) / gap;
  if (away < 0.1 || !canSee(mob, target)) return; // 你没在逃
  if (!mob.isOnGround && !mob.isClimbing && !mob.isInWater) return; // 正跳着或者正往下掉，等落了地再说
  const feet = ahead(mob, target, v);
  if (feet) spit(mob, target, feet);
});

// ---- 第二条命：翻过去不动了，然后从肚子里钻出一窝 ----
for (const type of TYPES) {
  secondLife(type, {
    chance: BURST, fall: 'spider', voice: ['mob.spider.death'], last: true,
    begin(mob, killer) {
      const dim = mob.dimension, at = above(mob.location, 0.4);
      dim.playSound('mob.slime.squish', at, { pitch: 0.6, volume: 1.5 });
      motes(dim, at, TONE.black, 16, 0.8);
      const count = YOUNG[moonLevel()], from = Math.random();
      for (let i = 0; i < count; i++) { // 四散着跳出来，脸朝着跳的方向
        const angle = (i / count + from) * Math.PI * 2, leap = { x: Math.cos(angle) * 0.2, y: 0.3, z: Math.sin(angle) * 0.2 }, little = dim.spawnEntity(LITTLE, at);
        if (mob.hasTag(WAVE)) little.addTag(WAVE); // 来袭的留下的，也跟着退
        turn(little, leap.x, leap.z);
        little.applyImpulse(leap);
      }
      mob.addEffect('invisibility', 40, { showParticles: false }); // 身子就这么散了，不再翻一次
      finish(mob, killer);
    },
  });
}
// 你就在同一层、看得见，用不着爬墙：在地上跑过来就行
mind([LITTLE], (mob, { target, gap }) => tread(mob, Math.abs(target.location.y - mob.location.y) < 1 && canSee(mob, target) ? 0 : gap));
