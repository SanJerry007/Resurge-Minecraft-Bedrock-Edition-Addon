// 幻翼：有的抓着一只小僵尸，飞到你头顶丢下来。死了也要直直砸下来。两样都先在地上画好圈。
import CONFIG from '../config.js';
import { kindAt } from '../core/blocks.js';
import { take } from '../core/body.js';
import { TONE, motes, ring } from '../core/fx.js';
import { alive } from '../core/health.js';
import { during, lying, memoryOf, mind } from '../core/mind.js';
import { isNight, moonLevel } from '../core/moon.js';
import { secondLife } from '../core/second_life.js';
import { nearestPlayer, playersIn } from '../core/senses.js';
import { above, between, direction, distance, flat, shift } from '../core/space.js';

const { cargo: CARGO, crash: CRASH } = CONFIG.phantom;
const TYPE = 'minecraft:phantom';
const DANGLE = 'animation.resurge.dangle'; // 举着手、蹬着腿，每次半秒
const TURN = 15, FASTEST = 4; // 每刻最多转多少度，最多飞几格

// 从天上直直落下来，会砸在 (x, z) 的什么地方。屋顶、树冠和水面会先接住
function under(dim, { x, z }) {
  const top = dim.getTopmostBlock({ x: Math.floor(x), z: Math.floor(z) });
  if (!top) return undefined;
  let y = top.y + (kindAt(dim, top).floor ? 1 : 0);
  while (kindAt(dim, { x, y, z }).liquid) y++; // getTopmostBlock 不算水
  return { x, y, z };
}
// 接过它的翅膀。拿到的函数每刻调用一次：这一刻飞到 at，慢慢转向 to，到了 to 的上下方就不再转，低头 down 度
function pilot(mob) {
  let { y: yaw } = mob.getRotation();
  return (at, to, down) => {
    const p = mob.location, v = mob.getVelocity(), k = Math.min(1, FASTEST / distance(at, p)); // 让什么挡住了，绕开以后别一下子追上来
    if (flat(p, to) > 1) {
      const off = (Math.atan2(to.z - p.z, to.x - p.x) * 180 / Math.PI - 90 - yaw) % 360;
      yaw += Math.max(-TURN, Math.min(TURN, (off + 540) % 360 - 180));
    }
    mob.applyImpulse({ x: (at.x - p.x) * k - v.x, y: (at.y - p.y) * k - v.y, z: (at.z - p.z) * k - v.z });
    mob.setRotation({ x: -down, y: yaw }); // 幻翼的俯仰是反着画的，负数才是低头
    return yaw;
  };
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
  const dim = mob.dimension, from = mob.location, over = { ...spot, y: from.y }, fly = pilot(mob), below = () => shift(mob.location, 0, -1.2, 0);
  const baby = dim.spawnEntity('minecraft:zombie', below(), { spawnEvent: 'minecraft:as_baby', initialRotation: mob.getRotation().y });
  lying.add(baby.id); // 落地以前不归它自己管，打不着也摔不伤，满月也轮不到它变身
  motes(dim, below(), TONE.black, 10, 0.5);
  dim.playSound('mob.phantom.swoop', from, { pitch: 0.5, volume: 4 });
  during(baby, CARGO.warn_ticks, (n) => {
    if (!alive(mob) || memoryOf(mob).crashing) return false;
    const t = n / CARGO.warn_ticks, yaw = fly(between(from, over, t * t * (3 - 2 * t)), spot, 5); // 它自己还会再低 20 度
    take(baby, 6);
    baby.teleport(below(), { rotation: { x: 40, y: yaw } });
    if (n % 10 === 1) baby.playAnimation(DANGLE);
    if (n % 8 === 1) shade(dim, spot);
    return true;
  }, () => drop(baby, flat(baby.location, spot) < 1 && spot));
}
// 对准了 spot 就往那里砸；幻翼半路死了，它就从那里掉下去
function drop(baby, spot) {
  baby.applyImpulse({ x: 0, y: -0.8, z: 0 });
  during(baby, 100, (n) => {
    const p = baby.location, v = baby.getVelocity(), to = spot || p;
    take(baby, 6);
    baby.applyImpulse({ x: (to.x - p.x) * 0.2 - v.x, y: 0, z: (to.z - p.z) * 0.2 - v.z });
    if (spot && n % 8 === 1) shade(baby.dimension, spot);
    if (n % 10 === 1) baby.playAnimation(DANGLE);
    return n < 4 || !baby.isOnGround && !baby.isInWater;
  }, () => {
    lying.delete(baby.id);
    if (spot) slam(baby, spot, CARGO);
  });
}

mind([TYPE], (mob, { target, own, now }) => {
  own.cargo ??= Math.random() < CARGO.chance[moonLevel()];
  const p = mob.location, t = target.location, prey = memoryOf(target);
  if (!own.cargo || now < prey.due || !isNight() || flat(p, t) > CARGO.range || p.y - t.y < CARGO.height) return;
  const spot = under(mob.dimension, t);
  if (!spot || Math.abs(spot.y - t.y) > 1.5) return; // 你头上有屋顶，或者脚下没有地
  own.cargo = false;
  prey.due = now + CARGO.warn_ticks * 2; // 一只丢完，另一只再来
  carry(mob, spot);
});

// ---- 第二条命：身子一僵，窜到你的正上方，直直砸下来。附近没人，就砸在自己脚下 ----
secondLife(TYPE, {
  chance: CRASH.chance, allow: (mob) => under(mob.dimension, mob.location)?.y <= mob.location.y, // 在屋顶底下就算了
  begin(mob, killer) {
    const dim = mob.dimension, prey = nearestPlayer(mob, CRASH.range), { rise_ticks: RISE, fall_ticks: FALL } = CRASH;
    const from = mob.location, spot = under(dim, (prey ?? mob).location) ?? from, over = { ...spot, y: Math.max(from.y, spot.y + CRASH.height) }, fly = pilot(mob);
    Object.assign(memoryOf(mob), { cargo: false, crashing: true });
    mob.playAnimation('animation.resurge.plunge');
    dim.playSound('mob.phantom.death', from, { pitch: 0.5, volume: 4 });
    during(mob, RISE + FALL, (n) => {
      if (n % 8 === 1) ring(dim, spot, CRASH.radius);
      const up = n / RISE, down = (n - RISE) / FALL; // 升上去越来越慢，落下来越来越快
      if (n <= RISE) fly(between(from, over, up * (2 - up)), over, -40); else fly(between(over, spot, down * down), over, 80);
    }, () => {
      slam(mob, spot, CRASH);
      mob.applyDamage(1000, { cause: 'entityAttack', damagingEntity: killer?.isValid ? killer : undefined });
    });
  },
});
