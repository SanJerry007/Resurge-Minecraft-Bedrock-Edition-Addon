// 现身：那天夜里没有怪物，外面站着一个人。有人看着他，他就不动；没人看，他就近一点，从那里传来一声脚步。
//   看着他走到跟前：他不见了，地上留下一颗牙
//   没看住：他到了背后，眼前一黑，醒来时在很远的地方，身边一圈怪物背对着你
//   关上门：他站在门外，隔一会儿敲三下
//   打他：他马上到你背后
import { BlockVolume, ItemStack, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { hardnessOf, kindAt } from './core/blocks.js';
import { act, turn } from './core/body.js';
import { TONE, knock, motes } from './core/fx.js';
import { footing, groundAt } from './core/ground.js';
import { alive, beforeHurt } from './core/health.js';
import { during, lying } from './core/mind.js';
import { eventNow, moonLevel } from './core/moon.js';
import { keepOut } from './core/quiet.js';
import { FINAL } from './core/second_life.js';
import { WAVE, blockBetween, isWatching, mountOf } from './core/senses.js';
import { SIDES, above, around, between, cell, center, distance, flat, shift } from './core/space.js';
import { hold } from './core/walker.js';
import { depthOf, localKind, parties } from './raid.js';

const V = CONFIG.moon.events.visitor;
const THROUGH = 'resurge:visited'; // 玩家和他了结的那一天，这一夜他不会再来
const FIGURE = 'resurge:figure', RISEN = 'resurge:risen'; // 这个属性是 2 的会走会打，也会受伤，见 risen.js
const overworld = () => world.getDimension('overworld');
const roll = ([min, max]) => min + Math.random() * (max - min);

// ---- 谁看得见 ----
const CONE = 0.3; // 偏多少还算看着他。比屏幕宽一点，免得他在画面边上动
const CLEAR = [...hardnessOf.keys()].filter((id) => /glass|leaves|fence|bars$|grate$|chain$|scaffolding|:web$|:ice$|:slime$|:bamboo$|:mangrove_roots$/.test(id)); // 隔着这些也看得见人
const sees = (p, at) => isWatching(p, at, CONE) && !blockBetween(p.dimension, p.getHeadLocation(), at, CLEAR);
// 站在 at 的人，头或者身子，现在谁看得见
export const watchers = (dim, at) => dim.getPlayers({ location: at, maxDistance: V.sight, excludeGameModes: ['Spectator'] })
  .filter((p) => !p.isSleeping && (sees(p, above(at, 1.6)) || sees(p, above(at, 0.8))));
const watched = (dim, at) => watchers(dim, at).length > 0;

// ---- 人影 ----
const SLOTS = { Mainhand: 'slot.weapon.mainhand', Head: 'slot.armor.head', Chest: 'slot.armor.chest', Legs: 'slot.armor.legs', Feet: 'slot.armor.feet' };
const figures = new Set(); // 站着不动的那些

// 一位玩家现在的样子
export function lookOf(p) {
  const worn = p.getComponent('minecraft:equippable'), gear = {};
  for (const [slot, place] of Object.entries(SLOTS)) {
    const id = worn.getEquipment(slot)?.typeId;
    if (id) gear[place] = id.replace(/^(resurge:moon_detector).*/, '$1'); // 检测仪别的样子，指令里不认
  }
  return { name: p.nameTag, gear };
}
export function dress(mob, { name, gear }) {
  mob.nameTag = name;
  mob.nameplateDepthTested = true; // 隔着墙看不见名字
  for (const [place, id] of Object.entries(gear)) {
    try { mob.runCommand(`replaceitem entity @s ${place} 0 ${id}`); } catch { /* 有的物品指令里不认，那里就空着 */ }
  }
  return mob;
}
const face = (mob, to) => {
  mob.triggerEvent('resurge:stir');
  turn(mob, to.x - mob.location.x, to.z - mob.location.z);
};
function stand(look, dim, at) {
  const mob = dress(dim.spawnEntity(FIGURE, at), look);
  figures.add(mob);
  return mob;
}
// 在 at 处立一个人影：玩家的身形，没有脸，穿戴和这位玩家现在一样，脸朝着他。返回这个实体
export function figure(of, at) {
  const mob = stand(lookOf(of), of.dimension, at);
  face(mob, of.location);
  return mob;
}

beforeHurt((event) => {
  const { hurtEntity: mob, damageSource: { cause, damagingEntity: by } } = event;
  if (mob.typeId !== FIGURE || mob.getProperty(RISEN) === 2 || FINAL.includes(cause)) return;
  event.cancel = true;
  const v = [...visits].find((one) => one.mob?.id === mob.id);
  if (v && by?.typeId === 'minecraft:player') system.run(() => behind(v, by));
});

// ---- 安静：这一夜没有怪物，也没有音乐 ----
const RARE = ['night_watcher', 'illager', 'ravager', 'zombie_villager', 'guardian_elder', 'warden', 'wither', 'shulker']; // 没了就不再有的留着
const HOLDS = 'resurge:holds'; // 捡过东西的也留着，那可能是谁的遗物
world.beforeEvents.entityItemPickup.subscribe(({ entity: mob }) => {
  system.run(() => { if (mob.isValid) mob.addTag(HOLDS); });
}, { entityFilter: { families: ['monster'] } });
keepOut((mob) => mob.dimension.id === 'minecraft:overworld' && eventNow() === 'visitor');
function hush() {
  const dim = overworld();
  for (const mob of dim.getEntities({ families: ['monster'], excludeFamilies: RARE, excludeTags: [WAVE, HOLDS] })) if (!mob.nameTag && !watched(dim, mob.location)) mob.remove();
  for (const p of dim.getPlayers()) p.stopMusic();
}

// ---- 他往哪里站 ----
const DOORS = [...hardnessOf.keys()].filter((id) => id.endsWith('_door')), ROOM = 12; // 屋里的人离门、离墙最多多远
const roofed = (p) => depthOf(p) > 1;
// 水草底下也空着，那是河底；树冠上也站得住。这两种地方都不站人
const dry = (dim, feet) => (feet && !dim.getBlock(feet).isWaterlogged && !/leaves/.test(dim.getBlock(shift(feet, 0, -1, 0)).typeId) ? feet : undefined);
export const landAt = (dim, x, z) => dry(dim, groundAt(dim, x, z)); // (x, z) 这一列露天的地面
const thick = (dim, feet) => [1, 2, 3].every((n) => kindAt(dim, shift(feet, 0, -n, 0)).floor); // 屋顶不算地面

// 离屋里的人最近的、通到外面的门：门外的第一格，朝外的方向，门在哪
function doorstep(p) {
  const dim = p.dimension, c = cell(p.location);
  const doors = [...dim.getBlocks(new BlockVolume(shift(c, -ROOM, -4, -ROOM), shift(c, ROOM, 8, ROOM)), { includeTypes: DOORS }, true).getBlockLocationIterator()];
  for (const door of doors.sort((a, b) => distance(a, c) - distance(b, c))) for (let n = 1; n < 4; n++) for (const [dx, dz] of SIDES) {
    const at = landAt(dim, door.x + dx * n, door.z + dz * n);
    if (at && Math.abs(at.y - door.y) < 2) return { at, angle: Math.atan2(dz, dx), door };
  }
  return undefined;
}
// 他从 angle 那边来，冲着哪里：人在外面就是人；在屋里就是门外，没有门就是墙外；在地下就是头顶上
function goal(p, angle) {
  if (!roofed(p)) return { at: p.location, angle };
  const step = doorstep(p);
  if (step) return step;
  for (let n = 1; n < ROOM; n++) {
    const { x, z } = cell(around(p.location, angle, n)), at = landAt(p.dimension, x, z);
    if (at && Math.abs(at.y - p.location.y) < 3) return { at, angle };
  }
  return { at: above(p.location, depthOf(p)), angle };
}
// 离 at 有 far 格远的一处露天的地面，现在没有人看得见，先从 angle 方向找起。最好是这位玩家一转头就能看见的
function spot(p, { at, angle }, far) {
  const dim = p.dimension, players = dim.getPlayers({ location: at, maxDistance: V.sight }), hidden = [];
  for (let i = 0; i < 24; i++) {
    const c = cell(around(at, angle + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * Math.PI / 12, far)), feet = landAt(dim, c.x, c.z);
    if (!feet || Math.abs(feet.y - at.y) > 16 || !thick(dim, feet)) continue;
    const to = center(feet);
    if (players.some((q) => distance(q.location, to) < Math.min(far, V.step) - 2) || watched(dim, to)) continue;
    if (!blockBetween(dim, p.getHeadLocation(), above(to, 1.6), CLEAR)) return to;
    hidden.push(to);
  }
  return hidden[0];
}
// 紧挨着这位玩家、够得着他的地方，背后的在前面。屋里的不算，除非是在屋里动手打的他
function beside(p, indoors) {
  const dim = p.dimension, c = cell(p.location), view = p.getViewDirection(), spots = [];
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
    if (Math.hypot(dx, dz) < 2 || Math.hypot(dx, dz) > V.take) continue;
    const feet = indoors ? footing(dim, c.x + dx, c.y, c.z + dz, { reach: 1 }) : landAt(dim, c.x + dx, c.z + dz);
    if (feet && Math.abs(feet.y - p.location.y) < 2 && !blockBetween(dim, center(feet, 1.5), p.getHeadLocation())) spots.push({ at: center(feet), front: dx * view.x + dz * view.z });
  }
  return spots.sort((a, b) => a.front - b.front).map(({ at }) => at);
}

// ---- 一伙人和他 ----
// { ids: 这伙人, targets: 其中在地面上的, look: 他的样子, mob, gap: 他近到几格了, due: 到这一刻还没人看就动,
//   close: 已经站在谁背后, indoors: 是不是被人从屋里打的, met: 刚才就有人在跟前看着, from 和 refuge: 从哪里带走、带到哪里 }
const visits = new Set(), leaving = new Set(); // leaving 是该走的，等没人看见了再走
const pause = (gap) => 20 * (V.pause[0] + (V.pause[1] - V.pause[0]) * Math.min(1, Math.max(0, (gap - V.step) / (V.distance - V.step))));
// 他先找在外面的人
function nearest({ targets }, at) {
  const open = targets.filter((p) => !roofed(p));
  return (open.length ? open : targets).reduce((a, b) => (distance(b.location, at) < distance(a.location, at) ? b : a));
}
function end(v) {
  visits.delete(v);
  if (v.mob) leaving.add(v.mob);
  forget(v);
}
// 这伙人今晚的事完了，退出去再回来也一样
function through(v) {
  for (const id of v.ids) world.getEntity(id)?.setDynamicProperty(THROUGH, world.getDay());
  end(v);
}
// 谁和谁是一伙，谁在地面上。一伙人只有一个他，走散了也还是那一个
function gather() {
  const day = world.getDay(), done = (p) => p.getDynamicProperty(THROUGH) === day;
  for (const v of visits) v.targets = [];
  for (const party of parties()) {
    let v = [...visits].find(({ ids }) => party.some((p) => ids.has(p.id)));
    if (!v) {
      if (party.some(done)) continue;
      visits.add(v = { ids: new Set(), targets: [], gap: V.distance, due: 0 });
    }
    for (const p of party) if (!done(p)) v.ids.add(p.id);
    v.targets.push(...party.filter((p) => v.ids.has(p.id) && depthOf(p) < CONFIG.encounters.depth));
  }
  for (const v of visits) if (!v.targets.length) end(v);
}

// 站到新的地方去，ticks 之后再动。从那里传来一声脚步；第一次露面没有
const FAINT = { wood: 2.5, gravel: 3 }; // 原版这两种脚步声录得特别轻
function move(v, at, ticks) {
  const dim = overworld(), ground = shift(at, 0, -0.5, 0);
  if (v.mob) {
    const step = /grass|sand$|snow/.exec(dim.getBlock(ground)?.typeId)?.[0] ?? kindAt(dim, ground).dig?.sound ?? 'stone';
    for (const p of v.targets) {
      const ear = p.getHeadLocation(), d = distance(ear, at);
      p.playSound(`step.${step}`, { location: between(ear, at, Math.min(1, (4 + d / 5) / d)), volume: 0.8 * (FAINT[step] ?? 1), pitch: 0.8 }); // 再远也听得出方向
    }
  }
  if (v.mob?.isValid) v.mob.teleport(at);
  else v.mob = stand(v.look, dim, at);
  face(v.mob, nearest(v, at).location);
  v.due = system.currentTick + ticks;
}

// 没人看着，时候也到了：再近一点
function approach(v) {
  const now = system.currentTick, here = v.mob?.isValid ? v.mob.location : undefined;
  if (v.close) {
    const it = v.targets.find(({ id }) => id === v.close);
    if (it && here && beside(it, v.indoors).length) return take(v, it);
    v.close = undefined; // 赶在这之前进了屋
  }
  const p = here ? nearest(v, here) : v.targets[0], from = p.location, view = p.getViewDirection();
  const spots = beside(p, v.indoors), gap = here ? Math.min(v.gap, flat(here, from)) : v.gap;
  if (spots.length && gap <= V.step * 2) prepare(v, from);
  if (spots.length && gap <= V.step + V.take) {
    const at = spots.find((to) => !watched(p.dimension, to));
    if (!at) return;
    move(v, at, V.beat_seconds * 20);
    v.close = p.id;
    return;
  }
  const way = goal(p, here ? Math.atan2(here.z - from.z, here.x - from.x) : Math.atan2(view.z, view.x) + (Math.random() < 0.5 ? 1 : -1) * 1.4); // 一开始刚好在视野外面
  const left = here ? flat(here, way.at) : Infinity;
  if (!spots.length && left <= V.outside[1] + 1) { // 到门外了，他进不去
    v.gap = V.step * 2;
    v.due = now + roll(V.knock_seconds) * 20;
    forget(v);
    if (roofed(p)) call(p, v.mob, way.door);
    return;
  }
  const next = v.mob ? Math.max(Math.min(v.gap, left) - V.step, spots.length ? 6 : roll(V.outside)) : v.gap, at = spot(p, way, next);
  if (!at) { // 没有能站的地方，过一会儿再找。露面之前可以找得近一点
    if (!v.mob) v.gap = Math.max(v.gap - V.step, V.step * 2);
    v.due = now + 60;
    return;
  }
  v.look ??= lookOf(v.targets[Math.floor(Math.random() * v.targets.length)]);
  v.gap = next;
  move(v, at, pause(v.mob ? next : V.distance)); // 刚露面时总给够时间
}

function watch(v) {
  const now = system.currentTick;
  v.targets = v.targets.filter((p) => alive(p) && p.dimension.id === 'minecraft:overworld');
  if (!v.targets.length) return;
  if (v.mob?.isValid) {
    const at = v.mob.location, eyes = watchers(v.mob.dimension, at);
    if (eyes.length) { // 看见他在哪，就从那里重新算
      const met = eyes.some((p) => distance(p.location, at) <= V.leave), gap = Math.min(V.distance, flat(nearest(v, at).location, at));
      if (met && v.met) known(v);
      else Object.assign(v, { met, gap, close: undefined, due: now + pause(gap) });
      return;
    }
    v.met = false;
  }
  if (now >= v.due) approach(v);
}

// 敲在门上，没有门就敲在墙上。中间没有东西挡着就不敲
function call(p, mob, door) {
  const dim = p.dimension, wall = blockBetween(dim, mob.getHeadLocation(), p.getHeadLocation());
  if (!wall) return;
  const at = center(door ?? wall.location, 0.5);
  knock(dim.getPlayers({ location: at, maxDistance: 24 }), at, kindAt(dim, at).dig?.sound === 'wood');
}
// 看着他走到了跟前
function known(v) {
  const { dimension: dim, location: at } = v.mob;
  motes(dim, above(at, 1), TONE.ash, 14, 0.7);
  v.mob.remove();
  dim.spawnItem(new ItemStack('resurge:tooth'), above(at, 0.3)).clearVelocity();
  through(v);
}
// 有人打他：他到了那个人背后，比「跟前」远一点
function behind(v, p) {
  if (!v.mob?.isValid) return;
  const dim = p.dimension, c = cell(p.location), view = p.getViewDirection(), back = Math.atan2(-view.z, -view.x);
  for (const far of [V.leave + 0.6, V.take]) for (const off of [0, 0.5, -0.5, 1, -1]) {
    const to = cell(around(center(c), back + off, far)), feet = footing(dim, to.x, c.y, to.z, { reach: 2 });
    if (!feet || blockBetween(dim, center(feet, 1.5), p.getHeadLocation())) continue;
    motes(dim, above(v.mob.location, 1), TONE.ash, 14, 0.7);
    v.ids.add(p.id);
    if (!v.targets.includes(p)) v.targets.push(p);
    Object.assign(v, { gap: far, close: undefined, indoors: roofed(p) });
    return move(v, center(feet), pause(far));
  }
}

// ---- 没看住 ----
const HARM = /magma|campfire|cactus|powder_snow|berry_bush|wither_rose|fire$|dripstone|lava/;
const STRAY = 10, DARK = 50; // 在选中的地方周围多大范围里找；带到以后再黑多少刻，等周围画好
const safe = new Map(); // 被带走的玩家 id -> 到什么时候不受伤
const backs = new Set(); // 还背对着人的怪物 id
let trips = 0;

// 围着 at 的 count 个落脚点
function circle(dim, at, count) {
  const first = Math.random() * Math.PI * 2, spots = [];
  for (let i = 0; i < count; i++) for (let tries = 0; tries < 4; tries++) {
    const c = cell(around(at, first + (i + Math.random() * 0.6) / count * Math.PI * 2, roll(V.ring_radius))), feet = dry(dim, footing(dim, c.x, Math.floor(at.y), c.z, { reach: 2 }));
    if (!feet) continue;
    spots.push(feet);
    break;
  }
  return spots;
}
// 平整、干燥、露天的一处，周围也站得下
function calm(dim, middle) {
  for (let i = 0; i < 16; i++) {
    const { x, z } = cell(around(middle, Math.random() * Math.PI * 2, Math.random() * STRAY)), feet = landAt(dim, x, z);
    if (!feet || !thick(dim, feet)) continue;
    const level = [-1, 0, 1].every((dx) => [-1, 0, 1].every((dz) => {
      const at = landAt(dim, x + dx, z + dz);
      return at && Math.abs(at.y - feet.y) < 2 && ![at, shift(at, 0, -1, 0)].some((c) => HARM.test(dim.getBlock(c).typeId));
    }));
    if (level && circle(dim, feet, 8).length > 6) return center(feet);
  }
  return undefined;
}
// 醒来的地方先加载好。哪里都不行，就在原地醒来
async function refuge(from) {
  const { tickingAreaManager: areas } = world, dim = overworld();
  for (let i = 0; i < 6; i++) {
    const middle = around(from, Math.random() * Math.PI * 2, roll([V.away[0] + STRAY, V.away[1] - STRAY])), id = `resurge:refuge_${trips++}`;
    const area = { dimension: dim, from: shift(middle, -16, 0, -16), to: shift(middle, 16, 0, 16) };
    if (!areas.hasCapacity(area)) return undefined;
    await areas.createTickingArea(id, area);
    const at = calm(dim, middle);
    if (at) return { at, id };
    areas.removeTickingArea(id);
  }
  return undefined;
}
function forget(v) {
  v.refuge?.then((place) => { if (place) world.tickingAreaManager.removeTickingArea(place.id); });
  v.refuge = undefined;
}
function prepare(v, from) {
  if (v.refuge && distance(v.from, from) > V.away[0] / 2) forget(v); // 走远了，重新找
  if (v.refuge) return;
  v.from = from;
  v.refuge = refuge(from);
}

const black = (p, fadeInTime, holdTime) => p.camera.fade({ fadeColor: { red: 0, green: 0, blue: 0 }, fadeTime: { fadeInTime, holdTime, fadeOutTime: 1 } });
async function take(v, p) {
  const found = v.refuge, from = p.location, dim = overworld();
  v.refuge = undefined;
  v.mob.remove();
  through(v);
  safe.set(p.id, system.currentTick + 200);
  black(p, 0.2, 8);
  await system.waitTicks(10);
  const place = await found;
  if (p.isValid) {
    const at = place?.at ?? from, still = DARK + (1 + V.still_seconds) * 20;
    mountOf(p)?.getComponent('minecraft:rideable').ejectRider(p);
    p.teleport(at, { dimension: dim });
    black(p, 0, DARK / 20);
    safe.set(p.id, system.currentTick + still);
    circle(dim, at, V.ring[moonLevel()]).forEach((feet, i) => turnBack(p, at, feet, still + i * 6));
  }
  await system.waitTicks(100);
  if (place) world.tickingAreaManager.removeTickingArea(place.id);
}
// 背对着 at 站着，一动不动，到时候才转过身来
function turnBack(p, at, feet, ticks) {
  const dim = overworld(), mob = dim.spawnEntity(localKind(dim, 'minecraft:zombie', feet), center(feet), { spawnEvent: 'minecraft:as_adult' });
  mob.addTag(WAVE);
  backs.add(mob.id);
  lying.add(mob.id);
  during(mob, ticks, (n) => {
    hold(mob, 4);
    turn(mob, mob.location.x - at.x, mob.location.z - at.z);
    if (n % 8 === 1) mob.playAnimation('animation.resurge.back_turned');
    return backs.has(mob.id);
  }, () => {
    backs.delete(mob.id);
    lying.delete(mob.id);
    if (p.isValid) act(mob, p.getHeadLocation());
  });
}
beforeHurt((event) => {
  const { hurtEntity: { id } } = event;
  if (system.currentTick < (safe.get(id) ?? 0)) event.cancel = true;
  if (backs.delete(id)) event.cancel = false; // 打了它，它就醒了
});

// ---- 每四分之一秒 ----
system.runInterval(() => {
  const now = system.currentTick;
  for (const mob of leaving) {
    if (mob.isValid && watched(mob.dimension, mob.location)) continue;
    if (mob.isValid) mob.remove();
    leaving.delete(mob);
  }
  for (const mob of figures) { // 被看着的时候只有头跟着人转，没人看才转身子
    if (!mob.isValid) figures.delete(mob);
    else if (watched(mob.dimension, mob.location)) mob.triggerEvent('resurge:still');
    else for (const p of mob.dimension.getPlayers({ location: mob.location, closest: 1 })) face(mob, p.location);
  }
  if (eventNow() !== 'visitor' || !world.gameRules.doMobSpawning) {
    for (const v of visits) if (v.mob?.isValid && watched(v.mob.dimension, v.mob.location)) watch(v); else end(v); // 天亮了还看着他，他就还在
    return;
  }
  if (now % 20 < 5) gather();
  if (now % 100 < 5) hush();
  for (const v of visits) watch(v);
}, 5);

// 他离这位玩家几格、在哪个方向，给月相检测仪看：{ gap, angle }，这位玩家身边没有他就是 undefined
export function figureNear(p) {
  const at = [...visits].find((v) => v.mob?.isValid && v.targets.some((q) => q.id === p.id))?.mob.location;
  return at && { gap: distance(p.location, at), angle: Math.atan2(at.z - p.location.z, at.x - p.location.x) };
}
