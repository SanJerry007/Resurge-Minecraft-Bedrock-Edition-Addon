// 幻翼：有的抓着一只小僵尸，飞到你头顶丢下来。死了也要直直砸下来。两样都先在地上画好圈。
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { TONE, motes, ring } from '../core/fx.js';
import { during, memoryOf, mind } from '../core/mind.js';
import { isNight, moonLevel } from '../core/moon.js';
import { secondLife } from '../core/second_life.js';
import { nearestPlayer, playersIn } from '../core/senses.js';
import { above, direction, distance, flat, shift } from '../core/space.js';

const { cargo: CARGO, crash: CRASH } = CONFIG.phantom;
const TYPE = 'minecraft:phantom';
const DANGLE = 'animation.resurge.dangle'; // 举着手、蹬着腿，每次半秒

// 从天上直直落下来，会砸在 (x, z) 的什么地方。屋顶、树冠和水面会先接住
function under(dim, { x, z }) {
  const top = dim.getTopmostBlock({ x: Math.floor(x), z: Math.floor(z) });
  if (!top) return undefined;
  let y = top.y + (kindAt(dim, top).floor ? 1 : 0);
  while (kindAt(dim, { x, y, z }).liquid) y++; // getTopmostBlock 不算水
  return { x, y, z };
}
// 用剩下的 left 刻飞到 to
function glide(mob, to, left) {
  const p = mob.location, v = mob.getVelocity(), n = Math.max(1, left);
  mob.applyImpulse({ x: (to.x - p.x) / n - v.x, y: (to.y - p.y) / n - v.y, z: (to.z - p.z) / n - v.z });
}
// 砸在地上：还站在圈里的人挨一下，被推开。半路让什么挡住了，就不算
function slam(mob, spot, { radius, damage }) {
  const dim = mob.dimension, at = mob.location;
  dim.playSound('damage.fallbig', at, { pitch: 0.6, volume: 2 });
  motes(dim, above(at, 0.3), TONE.dust, radius * 10, radius * 0.7);
  if (distance(at, spot) < 2) for (const p of playersIn(dim, { location: spot, maxDistance: radius })) {
    const d = direction(spot, p.location);
    p.applyDamage(damage, { cause: 'entityAttack', damagingEntity: mob });
    p.applyKnockback({ x: d.x * 0.6, z: d.z * 0.6 }, 0.3);
  }
}

// ---- 往下扔小僵尸：叫一声，抓着它飞到圈的正上方，松手 ----
function shade(dim, spot) { // 头顶的影子
  ring(dim, spot, CARGO.radius);
  motes(dim, above(spot, 0.2), TONE.black, 6, CARGO.radius * 0.7);
}
function carry(mob, spot) {
  const dim = mob.dimension, over = { ...spot, y: mob.location.y }, below = () => shift(mob.location, 0, -1.6, 0);
  const baby = dim.spawnEntity('minecraft:zombie', below(), { spawnEvent: 'minecraft:as_baby' });
  baby.addEffect('resistance', 200, { amplifier: 4, showParticles: false }); // 摔不死
  dim.playSound('mob.phantom.swoop', mob.location, { pitch: 0.5, volume: 4 });
  during(mob, CARGO.warn_ticks, (n) => {
    if (memoryOf(mob).crashing) return false;
    glide(mob, over, CARGO.warn_ticks - n);
    mob.lookAt(spot);
    if (baby.isValid) {
      baby.teleport(below());
      if (n % 10 === 1) baby.playAnimation(DANGLE);
    }
    if (n % 8 === 1) shade(dim, spot);
  }, () => { if (baby.isValid) drop(baby, spot); });
}
function drop(baby, spot) {
  baby.applyImpulse({ x: 0, y: -0.8, z: 0 });
  during(baby, 100, (n) => {
    const p = baby.location, v = baby.getVelocity();
    baby.applyImpulse({ x: (spot.x - p.x) * 0.2 - v.x, y: 0, z: (spot.z - p.z) * 0.2 - v.z });
    if (n % 8 === 1) shade(baby.dimension, spot);
    if (n % 10 === 1) baby.playAnimation(DANGLE);
    return n < 4 || !baby.isOnGround && !baby.isInWater;
  }, () => {
    baby.removeEffect('resistance');
    slam(baby, spot, CARGO);
  });
}

mind([TYPE], (mob, { target, own }) => {
  own.cargo ??= Math.random() < CARGO.chance[moonLevel()];
  const p = mob.location, t = target.location;
  if (!own.cargo || !isNight() || flat(p, t) > CARGO.range || p.y - t.y < CARGO.height) return;
  const spot = under(mob.dimension, t);
  if (!spot || Math.abs(spot.y - t.y) > 1.5) return; // 你头上有屋顶，或者脚下没有地
  own.cargo = false;
  carry(mob, spot);
});

// ---- 第二条命：身子一僵，窜到你的正上方，直直砸下来。附近没人，就砸在自己脚下 ----
secondLife(TYPE, {
  chance: CRASH.chance, allow: (mob) => under(mob.dimension, mob.location)?.y <= mob.location.y, // 在屋顶底下就算了
  begin(mob, killer) {
    const dim = mob.dimension, prey = nearestPlayer(mob, CRASH.range), { rise_ticks: RISE, fall_ticks: FALL } = CRASH;
    const spot = under(dim, (prey ?? mob).location) ?? mob.location, over = { ...spot, y: Math.max(mob.location.y, spot.y + CRASH.height) };
    Object.assign(memoryOf(mob), { cargo: false, crashing: true });
    mob.playAnimation('animation.resurge.plunge');
    dim.playSound('mob.phantom.death', mob.location, { pitch: 0.5, volume: 4 });
    during(mob, RISE + FALL, (n) => {
      if (n % 8 === 1) ring(dim, spot, CRASH.radius);
      if (n <= RISE) glide(mob, over, RISE - n); else glide(mob, spot, RISE + FALL - n);
      mob.lookAt(spot);
    }, () => {
      slam(mob, spot, CRASH);
      mob.applyDamage(1000, { cause: 'entityAttack', damagingEntity: killer?.isValid ? killer : undefined });
    });
  },
});
