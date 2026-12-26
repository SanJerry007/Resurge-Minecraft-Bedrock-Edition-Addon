// 月神：主世界的结局。夜里在露天的月石砖祭坛上献出祭石，它就会降临。
// 月亮越亮它的命越多，每条命换一种打法；最后一条命打完还有月蚀，要在黑暗里打碎它的心。
import { ItemStack, system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { aim, shoot } from '../core/aim.js';
import { center, distance, shift } from '../core/blocks.js';
import { COLOR, ring, sparkle } from '../core/fx.js';
import { spotAround } from '../core/ground.js';
import { beforeHurt } from '../core/hurt.js';
import { isNight, moonLevel } from '../core/moon.js';
import { FINAL, severed } from '../core/second_life.js';
import { direction, flat, playersIn, speedOf } from '../core/senses.js';

const B = CONFIG.moonitar;
const TYPE = 'resurge:moonitar', IMAGE = 'resurge:moonitar_image', ANCHOR = 'resurge:moon_anchor', BOLT = 'resurge:moon_bolt';
const BRICKS = 'resurge:moonstone_bricks';
const fights = new Map(); // 月神 id -> 战斗

const healthOf = (e) => e.getComponent('minecraft:health');
const angle = (a, b) => Math.atan2(b.z - a.z, b.x - a.x);
const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const above = (at, y) => ({ x: at.x, y: at.y + y, z: at.z });
const fighters = (f) => playersIn(f.dim, { location: f.home, maxDistance: B.arena });
// 脚下的高度跟着对手走，山坡上和柱子上都够得着
const footOf = (f, p) => Math.min(f.home.y + 16, Math.max(f.home.y - 8, p.location.y));
export const isFighting = (p) => [...fights.values()].some((f) => f.dim.id === p.dimension.id && distance(p.location, f.home) < B.arena);

// ---- 一招一式都挂在当前回合上：丢一条命或被打晕，没使出来的招式就作废 ----
function newTurn(f) {
  f.turn++;
  f.facing = undefined;
  for (const e of [...f.images, ...f.anchors]) if (e.isValid) {
    sparkle(f.dim, above(e.location, 1), COLOR.void, 12, 0.8);
    e.remove();
  }
  f.images = [];
  f.anchors = [];
  if (f.mob.isValid) f.mob.setProperty('resurge:casting', false);
}
function later(f, ticks, act) {
  const { turn } = f;
  system.runTimeout(() => { if (f.mob.isValid && f.turn === turn) act(); }, ticks);
}
function over(f, ticks, step, end) {
  const { turn } = f;
  let n = 0;
  const run = system.runInterval(() => {
    const going = f.mob.isValid && f.turn === turn;
    if (going && n++ < ticks) return void step(n);
    system.clearRun(run);
    if (going) end?.();
  }, 1);
}
const sound = (f, id, at, pitch = 1, volume = 3) => f.dim.playSound(id, at, { pitch, volume });
const title = (f, text, subtitle = '') => fighters(f).forEach((p) => p.onScreenDisplay.setTitle(text, { subtitle, fadeInDuration: 5, stayDuration: 40, fadeOutDuration: 15 }));
function cast(f, ticks) {
  f.mob.setProperty('resurge:casting', true);
  later(f, ticks, () => f.mob.setProperty('resurge:casting', false));
}

function glide(mob, goal) {
  const p = mob.location, v = mob.getVelocity(), d = direction(p, goal), pace = Math.min(B.speed, distance(p, goal) * 0.15);
  mob.applyImpulse({ x: d.x * pace - v.x, y: d.y * pace - v.y, z: d.z * pace - v.z });
}
const face = (mob, a) => mob.setRotation({ x: 0, y: a * 180 / Math.PI - 90 });
function strike(f, p, damage, push, lift = 0.3) {
  p.applyDamage(damage, { cause: 'entityAttack', damagingEntity: f.mob });
  const d = direction(f.mob.location, p.location);
  p.applyKnockback({ x: d.x * push, z: d.z * push }, lift);
}
function fire(f, from, target) {
  if (!target.isValid || !from.isValid) return;
  shoot(from, BOLT, aim(from.getHeadLocation(), target, { speed: B.bolts.speed, gravity: 0, lead: B.bolts.lead[f.level] }));
  sound(f, 'mob.shulker.shoot', from.location, 1.3);
}
// 半径 r 的一段弧线，标出扇形的边
function arc(f, at, y, r, facing, half) {
  const n = Math.ceil(r * half * 4);
  for (let i = 0; i <= n; i++) {
    const a = facing - half + 2 * half * i / n;
    sparkle(f.dim, { x: at.x + Math.cos(a) * r, y: y + 0.2, z: at.z + Math.sin(a) * r }, COLOR.moon, 1, 0.05);
  }
}

// ---- 招式。返回要用多少刻 ----
const MOVES = {
  // 月光箭：举手蓄力，连发几支会预判的箭
  bolts(f, target) {
    const { count, warn_ticks: warn, gap_ticks: gap } = B.bolts, a = angle(target.location, f.mob.location) + (Math.random() - 0.5) * 1.6;
    f.goal = { x: target.location.x + Math.cos(a) * 8, y: footOf(f, target) + 2.4, z: target.location.z + Math.sin(a) * 8 };
    cast(f, warn + count * gap);
    over(f, warn, (n) => { if (n % 4 === 1) sparkle(f.dim, above(f.mob.location, 3.6), COLOR.moon, 6, 0.5); });
    for (let i = 0; i < count; i++) later(f, warn + i * gap, () => fire(f, f.mob, target));
    return warn + count * gap;
  },
  // 月刃：贴过来，斩开面前的扇形。方向定下就不变，绕到背后砍不到
  slash(f, target) {
    const { reach, half_degrees, approach_ticks: rush, warn_ticks: warn, damage } = B.slash, half = half_degrees * Math.PI / 180;
    const t = target.location, d = direction(t, f.mob.location), y = footOf(f, target);
    f.goal = { x: t.x + d.x * 3, y: y + 0.4, z: t.z + d.z * 3 };
    later(f, rush, () => {
      const at = f.mob.location, facing = target.isValid ? angle(at, target.location) : 0;
      f.goal = at;
      f.facing = facing;
      cast(f, warn);
      sound(f, 'beacon.power', at, 1.6);
      over(f, warn, (n) => { if (n % 5 === 1) for (const r of [reach / 3, reach * 2 / 3, reach]) arc(f, at, y, r, facing, half); }, () => {
        f.facing = undefined;
        sound(f, 'item.trident.riptide_1', at, 1.4);
        for (const p of fighters(f)) {
          const gap = flat(p.location, at);
          if (gap <= reach && Math.abs(p.location.y - at.y) < 6 && (gap < 1 || apart(angle(at, p.location), facing) <= half)) strike(f, p, damage, 1.4);
        }
      });
    });
    return rush + warn + 4;
  },
  // 月潮：一圈浪贴着地面推开，跳起来就能躲过
  tide(f) {
    const { warn_ticks: warn, radius, speed, damage } = B.tide, at = f.home, ticks = Math.ceil(radius / speed);
    f.goal = above(at, 3);
    cast(f, warn);
    sound(f, 'conduit.activate', at, 0.6);
    over(f, warn, (n) => { if (n % 4 === 1) ring(f.dim, at, COLOR.ice, 6 * (1 - n / warn) + 0.5); }, () => {
      const hit = new Set();
      sound(f, 'entity.generic.splash', at, 0.6);
      over(f, ticks, (n) => {
        if (n % 2) ring(f.dim, at, COLOR.ice, n * speed);
        for (const p of fighters(f)) {
          const rise = p.location.y - at.y;
          if (hit.has(p.id) || !p.isOnGround || rise > 1.5 || rise < -4 || Math.abs(flat(p.location, at) - n * speed) > speed) continue;
          hit.add(p.id);
          strike(f, p, damage, 0.8, 0.6);
        }
      });
    });
    return warn + ticks;
  },
  // 月影：分出几个影子一起绕着你转。背后有月亮的才是真身，打疼它影子就散了
  shades(f, target) {
    const { count, seconds, every_ticks: every, warn_ticks: warn, break_damage: enough } = B.shades, turn = Math.random() * 6.3;
    f.images = Array.from({ length: count }, () => f.dim.spawnEntity(IMAGE, f.mob.location));
    f.pain = 0;
    const all = [f.mob, ...f.images].sort(() => Math.random() - 0.5);
    let shooter;
    sound(f, 'mob.evocation_illager.prepare_summon', f.mob.location, 0.8);
    over(f, seconds * 20, (n) => {
      if (f.pain >= enough) return stun(f, B.stun_ticks);
      if (!target.isValid) return;
      const t = target.location;
      all.forEach((m, i) => {
        if (!m.isValid) return;
        const a = turn + i * Math.PI * 2 / all.length + n * 0.015, goal = { x: t.x + Math.cos(a) * 7, y: footOf(f, target) + 1.2, z: t.z + Math.sin(a) * 7 };
        if (m === f.mob) f.goal = goal;
        else glide(m, goal);
        face(m, angle(m.location, t));
      });
      if (n % every === every - warn) shooter = all.filter((m) => m.isValid)[Math.floor(Math.random() * all.length)];
      if (shooter?.isValid && n % every >= every - warn && n % 4 === 0) sparkle(f.dim, above(shooter.location, 3.4), COLOR.moon, 5, 0.4);
      if (shooter && n % every === 0) fire(f, shooter, target);
    }, () => newTurn(f));
    return seconds * 20;
  },
  // 月锚：几根光柱护着它、替它疗伤，全部打碎它就会跌下来
  anchors(f) {
    const { count, distance: far, health, seconds, heal_per_second: heal } = B.anchors, turn = Math.random() * 6.3;
    for (let i = 0; i < count; i++) {
      const feet = spotAround(f.dim, f.home, far, { angle: turn + i * Math.PI * 2 / count });
      if (!feet) continue;
      const anchor = f.dim.spawnEntity(ANCHOR, above(center(feet), 0.8));
      healthOf(anchor).setCurrentValue(health);
      f.anchors.push(anchor);
    }
    if (!f.anchors.length) return 1;
    f.goal = above(f.home, 5);
    sound(f, 'beacon.activate', f.home, 0.7);
    over(f, seconds * 20, (n) => {
      const left = f.anchors.filter((a) => a.isValid && healthOf(a).currentValue > 0), top = above(f.mob.location, 1.5);
      if (!left.length) return stun(f, B.stun_ticks * 1.5);
      if (n % 5 === 0) for (const a of left) for (let k = 0; k < 8; k++) {
        const t = (k + Math.random()) / 8, p = above(a.location, 0.5);
        sparkle(f.dim, { x: p.x + (top.x - p.x) * t, y: p.y + (top.y - p.y) * t, z: p.z + (top.z - p.z) * t }, COLOR.moon, 1, 0.05);
      }
      if (n % 20 === 0) healthOf(f.mob).setCurrentValue(Math.min(healthOf(f.mob).effectiveMax, healthOf(f.mob).currentValue + heal * left.length));
      const list = n % 60 === 0 ? fighters(f) : [];
      if (list.length) fire(f, f.mob, list[Math.floor(Math.random() * list.length)]);
    }, () => newTurn(f));
    return seconds * 20;
  },
  // 月陨：圈亮在哪里，月石就砸在哪里，一直跑就砸不到
  meteors(f) {
    const { seconds, every_ticks: every, warn_ticks: warn, radius, damage } = B.meteors;
    f.goal = above(f.home, 4);
    cast(f, seconds * 20);
    over(f, seconds * 20, (n) => {
      if (n % every !== 1) return;
      for (const target of fighters(f)) {
        const v = speedOf(target), p = target.location, at = { x: p.x + v.x * warn * 0.4, y: p.y, z: p.z + v.z * warn * 0.4 };
        over(f, warn, (k) => {
          if (k % 6 === 1) ring(f.dim, at, COLOR.blood, radius);
          sparkle(f.dim, above(at, (warn - k) * 0.7), COLOR.gold, 2, 0.3);
        }, () => {
          f.dim.spawnParticle('minecraft:huge_explosion_emitter', at);
          sound(f, 'random.explode', at);
          for (const q of fighters(f)) if (distance(q.location, at) <= radius) strike(f, q, damage, 0.4, 0.5);
        });
      }
    });
    return seconds * 20 + warn;
  },
};

// 跌到地上动弹不得，这是还手的机会
function stun(f, ticks) {
  newTurn(f);
  f.goal = { ...f.mob.location, y: (f.target?.isValid ? footOf(f, f.target) : f.home.y) + 0.1 };
  f.next = system.currentTick + ticks;
  sound(f, 'mob.ravager.stun', f.mob.location);
  over(f, ticks, (n) => { if (n % 5 === 1) sparkle(f.dim, above(f.mob.location, 3), COLOR.gold, 5, 0.6); });
}

function act(f, list) {
  const gap = (p) => flat(p.location, f.mob.location), near = list.reduce((a, b) => (gap(b) < gap(a) ? b : a));
  const target = list.find((p) => p.id === f.foe && Math.random() < 0.4) ?? near, { moves } = f.lives[f.life];
  // 同一招不连着用；离得太远就不冲上去挥刀
  const pool = moves.filter((m) => m !== f.last && (m !== 'slash' || gap(target) < 18));
  f.last = pool[Math.floor(Math.random() * pool.length)] ?? moves[0];
  f.target = target;
  const ticks = MOVES[f.last](f, target);
  if (f.next > system.currentTick) return; // 出招时就被打断了
  f.next = system.currentTick + ticks + B.rest_ticks;
  // 收招后落到身边歇一口气
  later(f, ticks, () => {
    if (!target.isValid) return;
    const t = target.location, d = direction(t, f.mob.location);
    f.goal = { x: t.x + d.x * 2.5, y: footOf(f, target) + 0.2, z: t.z + d.z * 2.5 };
  });
}

// ---- 命数 ----
function rise(f) {
  const now = system.currentTick, life = f.lives[f.life], mob = f.mob;
  f.safe = now + B.pause_ticks;
  f.next = f.safe + 10;
  f.goal = above(f.home, 3);
  f.last = undefined;
  healthOf(mob).resetToMaxValue();
  mob.setProperty('resurge:moons', f.lives.length - 1 - f.life);
  title(f, `§b${life.name}`, `§7${life.hint}`);
  sound(f, 'mob.wither.spawn', f.home, 1.4, 2);
  ring(f.dim, f.home, COLOR.moon, 4);
}

function lose(f, cut) {
  newTurn(f);
  f.life++;
  sound(f, 'mob.enderdragon.hit', f.mob.location, 0.8);
  sparkle(f.dim, above(f.mob.location, 1.5), COLOR.moon, 40, 1.5);
  if (f.life < f.lives.length) rise(f);
  else if (cut || f.eclipsed) triumph(f);
  else eclipse(f);
}

// 月蚀：天地一片漆黑，循着心跳声找到月之心。来不及打碎，它就带着一半生命回来
function eclipse(f) {
  const { seconds, heart_health: health, distance: [near, far] } = B.eclipse, now = system.currentTick;
  const feet = spotAround(f.dim, f.home, near + Math.random() * (far - near)), heart = f.dim.spawnEntity(ANCHOR, above(feet ? center(feet) : f.home, 0.6));
  f.eclipsed = true;
  f.heart = heart.id;
  f.goal = above(f.home, 8);
  f.safe = f.next = now + seconds * 20 + 40;
  healthOf(heart).setCurrentValue(health);
  heart.nameTag = '§c月之心';
  f.mob.addEffect('invisibility', seconds * 20, { showParticles: false });
  for (const p of fighters(f)) p.addEffect('darkness', seconds * 20, { showParticles: false });
  title(f, '§8月蚀', '§7循着心跳声，打碎月之心');
  over(f, seconds * 20, (n) => {
    if (!heart.isValid || n % 20 !== 1) return;
    sound(f, 'mob.warden.heartbeat', heart.location, 1, 4);
    ring(f.dim, heart.location, COLOR.blood, 1.5);
  }, () => {
    f.heart = undefined;
    if (heart.isValid) heart.remove();
    f.life = f.lives.length - 1;
    healthOf(f.mob).setCurrentValue(healthOf(f.mob).effectiveMax / 2);
    title(f, '§b月亮又亮了起来');
  });
}

function finish(f, ...drops) {
  newTurn(f);
  for (const [type, amount] of drops) f.dim.spawnItem(new ItemStack(type, amount), above(f.home, 1));
  fights.delete(f.mob.id);
}
function triumph(f) {
  const drops = [];
  for (const p of fighters(f)) {
    const first = !p.getDynamicProperty('resurge:moon_slayer');
    p.setDynamicProperty('resurge:moon_slayer', true);
    if (first) drops.push([B.first_reward, 1]);
    for (const [item, amount] of Object.entries(B.rewards)) drops.push([item, amount * f.level]);
    p.addExperience(B.experience * f.level);
  }
  title(f, '§e月神陨落', '§7月亮从此听你的');
  sound(f, 'mob.enderdragon.death', f.home, 1, 4);
  f.dim.spawnParticle('minecraft:huge_explosion_emitter', above(f.mob.location, 1.5));
  finish(f, ...drops);
  f.mob.kill();
}
// 天亮了，或者没人应战。祭石留在祭坛上
function depart(f) {
  title(f, '§8月神离去', isNight() ? '§7没有人应战' : '§7天亮了');
  finish(f, ['resurge:ritual_stone', 1]);
  f.mob.remove();
}

function descend(mob, home, level) {
  const f = { mob, dim: mob.dimension, home, level, lives: B.lives.slice(0, level + 1), life: 0, turn: 0, images: [], anchors: [], seen: system.currentTick };
  fights.set(mob.id, f);
  rise(f);
}

system.runInterval(() => {
  const now = system.currentTick;
  for (const [id, f] of fights) {
    if (!f.mob.isValid) { newTurn(f); fights.delete(id); continue; }
    const list = fighters(f);
    if (list.length) f.seen = now;
    if (!isNight() || now - f.seen > B.patience_seconds * 20) { depart(f); continue; }
    glide(f.mob, f.goal);
    if (f.facing !== undefined) face(f.mob, f.facing);
    else if (f.target?.isValid) face(f.mob, angle(f.mob.location, f.target.location));
    // 月神不许别人插手
    if (now % 20 === 0) for (const e of f.dim.getEntities({ families: ['monster'], excludeFamilies: ['moonitar'], location: f.home, maxDistance: B.arena })) if (!e.nameTag) e.remove();
    if (list.length && now >= f.next) act(f, list);
  }
}, 1);

beforeHurt((event) => {
  const { hurtEntity: mob, damageSource } = event, f = fights.get(mob.id), now = system.currentTick;
  if (!f || FINAL.includes(damageSource.cause)) return;
  if (now < f.safe || f.anchors.some((a) => a.isValid)) {
    event.cancel = true;
    system.run(() => sparkle(f.dim, above(mob.location, 1.5), COLOR.ice, 8, 1));
    return;
  }
  event.damage = Math.min(event.damage, B.hit_cap);
  f.pain = (f.pain ?? 0) + event.damage;
  f.foe = damageSource.damagingEntity?.id;
  if (healthOf(mob).currentValue > 0) return;
  event.cancel = true;
  f.safe = now + 20;
  const cut = severed(damageSource);
  system.run(() => { if (mob.isValid) lose(f, cut); });
});

world.afterEvents.entityDie.subscribe(({ deadEntity }) => {
  for (const f of fights.values()) if (f.heart === deadEntity.id) triumph(f);
}, { entityTypes: [ANCHOR] });

// 用刷怪蛋或指令召唤的也能打；重启前留下的直接清掉
world.afterEvents.entitySpawn.subscribe(({ entity: mob }) => {
  if (mob.isValid && mob.typeId === TYPE && !fights.has(mob.id)) descend(mob, mob.location, Math.max(1, moonLevel()));
});
world.afterEvents.entityLoad.subscribe(({ entity: mob }) => {
  if ([TYPE, IMAGE, ANCHOR].includes(mob.typeId) && !fights.has(mob.id)) mob.remove();
});

// ---- 祭坛：露天铺成 3×3 的月石砖 ----
function altarAround(dim, c) {
  const whole = (m) => [-1, 0, 1].every((x) => [-1, 0, 1].every((z) => dim.getBlock(shift(m, x, 0, z))?.typeId === BRICKS));
  for (const x of [0, 1, -1]) for (const z of [0, 1, -1]) if (whole(shift(c, x, 0, z))) return shift(c, x, 0, z);
  return undefined;
}
// 玩家拿着祭石使用时调用。没有对着月石砖返回 undefined，否则返回有没有召唤成功
export function offer(p) {
  const block = p.getBlockFromViewDirection({ maxDistance: 7 })?.block, dim = p.dimension;
  if (block?.typeId !== BRICKS) return undefined;
  const middle = altarAround(dim, block.location);
  const refuse = !middle ? '祭坛要用月石砖铺成 3×3'
    : dim.id !== 'minecraft:overworld' || !isNight() ? '月神只在主世界的夜里回应'
      : !moonLevel() ? '今晚没有月亮，祭石没有回应'
        : dim.getTopmostBlock({ x: middle.x, z: middle.z }).y > middle.y ? '祭坛上方要看得见天空'
          : isFighting(p) || world.getDifficulty() === 'Peaceful' ? '月神没有回应' : undefined;
  if (refuse) {
    p.onScreenDisplay.setActionBar(`§7${refuse}`);
    return false;
  }
  const home = { x: middle.x + 0.5, y: middle.y + 1, z: middle.z + 0.5 };
  dim.spawnEntity('minecraft:lightning_bolt', above(home, 1));
  const mob = dim.spawnEntity(TYPE, above(home, 6));
  if (!fights.has(mob.id)) descend(mob, home, moonLevel());
  return true;
}
