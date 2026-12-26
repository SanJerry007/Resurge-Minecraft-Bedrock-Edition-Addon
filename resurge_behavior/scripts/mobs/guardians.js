// 守卫者：两只离得近，中间就拉起一道电网。先是细细的火花，过一会儿才电人；绕开它，或者把它们分开。倒下时眼睛翻向水面，再放一次电。
// 远古守卫者：掀起漩涡把你卷过去，再放电。躲到墙后，或者使劲往外游。
import { system } from '@minecraft/server';
import CONFIG from '../config.js';
import { alive } from '../core/health.js';
import { during, lying, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { secondLife } from '../core/second_life.js';
import { blockBetween, canSee, playersIn } from '../core/senses.js';
import { above, around, between, direction, distance, shift } from '../core/space.js';
import { arc, bubbles } from '../core/sparks.js';
import { hold } from '../core/walker.js';

const { guardian: G, elder_guardian: E } = CONFIG;
const GUARDIAN = 'minecraft:guardian', ELDER = 'minecraft:elder_guardian';
const middle = (mob) => mob.getHeadLocation();
// 悬在水里，不游也不沉
function hover(mob) {
  hold(mob, 4);
  mob.applyImpulse({ x: 0, y: -mob.getVelocity().y, z: 0 });
}

// ---- 电网 ----
const NET = G.net;
const nets = new Set(); // { a, b, n 拉起来多久了, seen 上次旁边有人是什么时候 }
const netOf = (mob) => [...nets].find(({ a, b }) => a.id === mob.id || b.id === mob.id);
const fit = (mob) => alive(mob) && mob.isInWater && !lying.has(mob.id);

mind([GUARDIAN], (mob, { gap, now }) => {
  if (gap > NET.range || !fit(mob)) return;
  const net = netOf(mob), dim = mob.dimension;
  if (net) return void (net.seen = now);
  const mate = dim.getEntities({ type: GUARDIAN, location: mob.location, maxDistance: NET.length, closest: 4 })
    .find((e) => e.id !== mob.id && fit(e) && !netOf(e) && !blockBetween(dim, middle(mob), middle(e)));
  if (!mate) return;
  nets.add({ a: mob, b: mate, n: 0, seen: now });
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
  const { a, b, seen } = net, n = net.n += STEP;
  if (system.currentTick - seen > 20 || !fit(a) || !fit(b)) return false;
  const dim = a.dimension, from = middle(a), to = middle(b);
  if (distance(from, to) > NET.length + 1 || (n % 12 === 0 && blockBetween(dim, from, to))) return false;
  if (n <= NET.warn_ticks) { // 先互相看着，火花还细
    a.lookAt(to);
    b.lookAt(from);
  }
  arc(dim, from, to, n > NET.warn_ticks ? 2 : 0.6);
  if (n <= NET.warn_ticks || n % 12) return true;
  for (const p of playersIn(dim, { location: between(from, to, 0.5), maxDistance: NET.length })) {
    if (!p.isInWater || Math.min(toLine(above(p.location, 0.3), from, to), toLine(p.getHeadLocation(), from, to)) > NET.width) continue;
    p.applyDamage(NET.damage[moonLevel()], { cause: 'lightning' });
    dim.playSound('conduit.attack', p.location);
  }
  return true;
}
system.runInterval(() => {
  for (const net of nets) if (!weave(net)) nets.delete(net);
}, STEP);

// ---- 放电：电一根一根往外甩，够得到的地方等一下都要挨电，墙挡得住 ----
function lash(mob, reach) {
  const y = Math.random() * 2 - 1, angle = Math.random() * Math.PI * 2, from = middle(mob);
  arc(mob.dimension, from, around(from, angle, Math.sqrt(1 - y * y) * reach, y * reach), 1.5);
}
function shock(mob, { warn_ticks: warn, radius, damage }, end) {
  const dim = mob.dimension;
  during(mob, warn, (n) => {
    hover(mob);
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
  begin(mob) {
    lying.add(mob.id);
    mob.playAnimation('animation.resurge.limp');
    mob.dimension.playSound('mob.guardian.death', mob.location, { pitch: 0.6, volume: 2 });
    shock(mob, G.shock, () => mob.kill());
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
  const dim = mob.dimension;
  dim.playSound('mob.elderguardian.idle', mob.location, { pitch: 0.5, volume: 3 });
  during(mob, E.warn_ticks + E.pull_ticks, (n) => {
    hover(mob);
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
