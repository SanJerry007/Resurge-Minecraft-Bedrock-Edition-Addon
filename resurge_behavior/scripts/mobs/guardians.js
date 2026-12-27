// 守卫者：两只离得近，中间就拉起一道电网，亮几秒，歇几秒。先是细细的火花，过一会儿才电人；绕开它，或者打其中一只，网就断了。倒下时眼睛翻向水面，再放一次电。
// 远古守卫者：掀起漩涡把你卷过去，再放电。躲到墙后，或者使劲往外游。
import { system } from '@minecraft/server';
import CONFIG from '../config.js';
import { face } from '../core/body.js';
import { alive, finish } from '../core/health.js';
import { during, lying, memoryOf, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { secondLife } from '../core/second_life.js';
import { blockBetween, canSee, playersIn } from '../core/senses.js';
import { above, around, between, direction, distance, shift } from '../core/space.js';
import { arc, bubbles } from '../core/sparks.js';
import { hold } from '../core/walker.js';

const { guardian: G, elder_guardian: E } = CONFIG;
const GUARDIAN = 'minecraft:guardian', ELDER = 'minecraft:elder_guardian';
const middle = (mob) => mob.getHeadLocation();
// 悬在水里 y 那么高的地方，不游也不沉
function hover(mob, y) {
  hold(mob, 4);
  mob.applyImpulse({ x: 0, y: (y - mob.location.y) * 0.3 - mob.getVelocity().y, z: 0 });
}

// ---- 电网 ----
const NET = G.net;
const nets = new Set(); // { a, b, since 什么时候拉的, n 拉起来多久了, seen 上次旁边有人是什么时候 }
const netOf = (mob) => [...nets].find(({ a, b }) => a.id === mob.id || b.id === mob.id);
const fit = (mob) => alive(mob) && mob.isInWater && !lying.has(mob.id);

mind([GUARDIAN], (mob, { gap, now }) => {
  if (gap > NET.range) return;
  const old = netOf(mob), dim = mob.dimension, free = (e) => fit(e) && !netOf(e) && now >= (memoryOf(e).rest ?? 0);
  if (old) old.seen = now;
  const mate = free(mob) && dim.getEntities({ type: GUARDIAN, location: mob.location, maxDistance: NET.length, closest: 4 })
    .find((e) => e.id !== mob.id && free(e) && !blockBetween(dim, middle(mob), middle(e)));
  if (!mate) return;
  const net = { a: mob, b: mate, since: now, n: 0, seen: now };
  nets.add(net);
  for (const one of [mob, mate]) {
    memoryOf(one).rest = now + NET.every_seconds * 20;
    const other = one === mob ? mate : mob, { y } = one.location;
    during(one, NET.warn_ticks + NET.seconds * 20, () => { // 网在的时候两只都停在原地，互相盯着，不放激光。火花亮在哪里，就电哪里
      if (!nets.has(net)) return false;
      hover(one, y);
      if (other.isValid) face(one, middle(other));
    });
  }
  dim.playSound('conduit.activate', between(mob.location, mate.location, 0.5), { pitch: 1.4 });
});

// p 到线段 ab 的距离
function toLine(p, a, b) {
  const ab = shift(b, -a.x, -a.y, -a.z), ap = shift(p, -a.x, -a.y, -a.z), t = (ap.x * ab.x + ap.y * ab.y + ap.z * ab.z) / (ab.x ** 2 + ab.y ** 2 + ab.z ** 2);
  return distance(p, between(a, b, Math.max(0, Math.min(1, t))));
}
const STEP = 4;
// 每 STEP 刻画一次，断了就返回 false
function weave(net) {
  const { a, b, since, seen } = net, n = net.n += STEP;
  if (n > NET.warn_ticks + NET.seconds * 20 || system.currentTick - seen > 20 || [a, b].some((e) => !fit(e) || memoryOf(e).hurt > since)) return false;
  const dim = a.dimension, from = middle(a), to = middle(b);
  if (distance(from, to) > NET.length + 1 || (n % 12 === 0 && blockBetween(dim, from, to))) return false;
  arc(dim, from, to, n > NET.warn_ticks ? 2 : 0.6); // 先是细细的火花
  if (n <= NET.warn_ticks || n % 12) return true;
  for (const p of playersIn(dim, { location: between(from, to, 0.5), maxDistance: NET.length })) {
    if (!p.isInWater || Math.min(toLine(above(p.location, 0.3), from, to), toLine(p.getHeadLocation(), from, to)) > NET.width) continue;
    p.applyDamage(NET.damage[moonLevel()], { cause: 'lightning' });
    dim.playSound('conduit.attack', p.location);
  }
  return true;
}
system.runInterval(() => {
  for (const net of nets) {
    if (weave(net)) continue;
    nets.delete(net);
    const left = [net.a, net.b].find(alive);
    left?.dimension.playSound('conduit.deactivate', left.location, { pitch: 1.4, volume: 0.4 });
  }
}, STEP);

// ---- 放电：电一根一根往外甩，够得到的地方等一下都要挨电，墙挡得住 ----
function lash(mob, reach) {
  const y = Math.random() * 2 - 1, angle = Math.random() * Math.PI * 2, from = middle(mob);
  arc(mob.dimension, from, around(from, angle, Math.sqrt(1 - y * y) * reach, y * reach), 1.5);
}
function shock(mob, { warn_ticks: warn, radius, damage }, end) {
  const dim = mob.dimension, { y } = mob.location;
  during(mob, warn, (n) => {
    hover(mob, y);
    if (n % 9 === 1) dim.playSound('conduit.short', mob.location, { pitch: 0.7 + n / warn, volume: 2 });
    if (n % 2) lash(mob, radius);
  }, () => {
    lying.delete(mob.id); // 躺着的打不着人
    for (let i = 0; i < 14; i++) lash(mob, radius);
    dim.playSound('conduit.attack', mob.location, { pitch: 0.7, volume: 3 });
    for (const p of playersIn(dim, { location: middle(mob), maxDistance: radius })) {
      if (p.isInWater && canSee(mob, p)) p.applyDamage(damage, { cause: 'lightning', damagingEntity: mob });
    }
    end?.();
  });
}
secondLife(GUARDIAN, {
  chance: G.shock_chance,
  allow: (mob) => mob.isInWater,
  begin(mob, killer) {
    lying.add(mob.id);
    mob.playAnimation('animation.resurge.limp');
    mob.dimension.playSound('mob.guardian.death', mob.location, { pitch: 0.6, volume: 2 });
    shock(mob, G.shock, () => finish(mob, killer));
  },
});

// ---- 漩涡 ----
function swirl(dim, at, n) {
  for (let arm = 0; arm < 4; arm++) {
    const inward = (n + arm * 5) % 20 / 20; // 从外圈转到身边
    bubbles(dim, around(at, n * 0.3 + arm * Math.PI / 2, 6 - inward * 5), 1, 1);
  }
}
mind([ELDER], (mob, { target, gap, own, now }) => {
  if (gap > E.range || now < (own.rest ?? 0) || !mob.isInWater || !target.isInWater || !canSee(mob, target)) return;
  own.rest = now + E.every_seconds[moonLevel()] * 20;
  const dim = mob.dimension, { y } = mob.location;
  dim.playSound('mob.elderguardian.idle', mob.location, { pitch: 0.5, volume: 3 });
  during(mob, E.warn_ticks + E.pull_ticks, (n) => {
    hover(mob, y);
    const at = middle(mob);
    if (target.isValid) mob.lookAt(target.getHeadLocation());
    if (n % 20 === 1) dim.playSound('bubble.downinside', at, { pitch: 0.7, volume: 3 });
    swirl(dim, at, n);
    if (n <= E.warn_ticks) return;
    for (const p of playersIn(dim, { location: at, maxDistance: E.range })) {
      if (!p.isInWater || distance(p.location, at) < 2.5 || !canSee(mob, p)) continue; // 躲到墙后就吸不动
      const d = direction(p.location, at);
      p.applyImpulse({ x: d.x * E.pull, y: d.y * E.pull, z: d.z * E.pull });
      if (n % 2) bubbles(dim, between(p.location, at, n % 16 / 16));
    }
  }, () => shock(mob, E.shock));
});
