// 来袭：一队怪物从同一个方向赶到玩家身边。月亮活动和遭遇都用它。
import { ItemStack, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { kindAt } from './core/blocks.js';
import { climb, isSoft, under } from './core/climb.js';
import { TONE, motes } from './core/fx.js';
import { bedAt, darkSpots, groundAt, topAt } from './core/ground.js';
import { alive, beforeHurt, fell, healthOf } from './core/health.js';
import { march, swim } from './core/march.js';
import { lying, marching, memoryOf } from './core/mind.js';
import { isNight } from './core/moon.js';
import { FINAL, spend } from './core/second_life.js';
import { WAVE, blockBetween, isWatching, playersIn } from './core/senses.js';
import { above, around, cell, center, distance, shift } from './core/space.js';

const { raid: R, captains: CAPTAINS } = CONFIG;
const FLYING = ['minecraft:phantom'];
const RISES = /zombie|husk|frostbite|skeleton|stray|bogged|parched/; // 从土里爬出来的
const SEA = 'minecraft:drowned'; // 从水里来的都是溺尸
const CAPTAIN = 'resurge:captain';
const RETINUE = 3; // 一个方向至少来几只。再挤，头领也会到
const SEATED = 6; // 几刻以后骑手都坐好了
const SUNK = 6; // 水里来的最多从水面下几格浮上来
const LANDED = 3; // 岸上的怪物过河时，离人这么近才放手
const PAUSE = 10; // 头领倒下之后，静多久，剩下的才一起倒下
const CHECK = 40; // 隔多久看一次有没有走散的
const MOVED = 6; // 听见叫声以后走开这么远，来的地方就重新找
const HIGH = 10, ALOFT = 20; // 够不着地面的时候，会飞的从人头顶上几格来；平时离地面几格
const ROOF = 7; // 头顶上比这还厚的不是屋顶，是在地底下
const troops = new Set(); // 带着头领来的每一队：{ mobs: 全部成员, leaders: 还站着的头领的 id, coming: 还有几路没到 }
export const beaten = (troop) => !troop.coming && !troop.mobs.some(alive);
const listeners = [];
export const onLeaderDown = (then) => listeners.push(then); // 有头领倒下时调用 then(维度, 位置)

// 同一种怪物在不同群系换成当地的样子：群系标签 -> 换成谁
const LOCAL = {
  'minecraft:zombie': { frozen: 'minecraft:frostbite', cold: 'minecraft:frostbite', desert: 'minecraft:husk' },
  'minecraft:skeleton': { frozen: 'minecraft:stray', cold: 'minecraft:stray', swamp: 'minecraft:bogged', mangrove_swamp: 'minecraft:bogged', desert: 'minecraft:parched' },
};

export const tagsAt = (dim, at) => dim.getBiome(at)?.getTags() ?? [];
export function localKind(dim, type, at) {
  const kinds = LOCAL[type];
  return kinds?.[tagsAt(dim, at).find((t) => kinds[t])] ?? type;
}
// 离地面有多深，在地面以上、在水里都是负数
export function depthOf({ dimension: dim, location: at }) {
  const bed = bedAt(dim, Math.floor(at.x), Math.floor(at.z));
  return bed ? bed.y + 1 - at.y : 0;
}

// 主世界里的玩家，离得近的算一伙
export function parties() {
  const dim = world.getDimension('overworld'), waiting = playersIn(dim).filter((p) => dim.isChunkLoaded(p.location)), found = [];
  while (waiting.length) {
    const party = [waiting.shift()];
    for (let i = waiting.length - 1; i >= 0; i--) if (distance(waiting[i].location, party[0].location) < R.party) party.push(...waiting.splice(i, 1));
    found.push(party);
  }
  return found;
}

// 按权重抽一个，list 是 [[名字, 权重], ...]
export function pick(list) {
  let roll = Math.random() * list.reduce((sum, [, weight]) => sum + weight, 0);
  return list.find(([, weight]) => (roll -= weight) < 0)[0];
}

// 从 target 朝 angle 走 away 格，那里能站的地方。sea 为真时只要水里的，water 为真时水里也行
const landing = (target, angle, away, count, { light, sea, water }) => darkSpots(target.dimension, target.location, angle, away, count, { sea: sea || water, light }).filter((spot) => spot.sea || !sea);
// 挑一个落脚点最多的方向，避开水面和已经选过的方向。sea 为真时只从水里来
export function scout(target, count, { taken = [], light, sea } = {}) {
  const start = Math.random() * Math.PI * 2, [min, max] = R.distance;
  let best;
  // 先找陆地，四面都是水才从水里来
  for (let i = 0; i < 16 && !(i > 7 && best?.spots.length > count / 2); i++) {
    const angle = start + i * Math.PI / 4;
    if (taken.some((a) => Math.cos(a - angle) > 0.5)) continue;
    const spots = landing(target, angle, min + Math.random() * (max - min), count, { light, sea, water: i > 7 });
    if (!best || spots.length > best.spots.length) best = { angle, spots };
    if (spots.length === count) break;
  }
  return best;
}
// 方向已经告诉过玩家了，就从那边来，站不下才往两旁偏一点。那边一处都没有，再另找方向
function toward(target, angle, count, { light, sea }) {
  let best;
  for (const aside of [0, 0.3, -0.3, 0.6, -0.6]) for (const away of [...R.distance].reverse()) {
    const spots = landing(target, angle + aside, away, count, { light, sea, water: true });
    if (!best || spots.length > best.spots.length) best = { angle: angle + aside, spots };
    if (spots.length === count) return best;
  }
  return best.spots.length ? best : scout(target, count, { light, sea });
}

// 头领总是骑着东西来，骑手才是头领。它倒下就是倒下，没有第二条命
function captain(dim, who, at, { mobs, leaders }) {
  const mount = dim.spawnEntity(who.type, at, who.event ? { spawnEvent: who.event } : undefined);
  const crown = (lead) => {
    for (const tag of [CAPTAIN, WAVE]) lead.addTag(tag);
    spend(lead);
    mobs.push(lead);
    leaders.add(lead.id);
  };
  if (who.rider) {
    const lead = who.rider_event ? dim.spawnEntity(who.rider, at, { spawnEvent: who.rider_event }) : dim.spawnEntity(localKind(dim, who.rider, at), at);
    mount.getComponent('minecraft:rideable').addRider(lead);
    for (const [slot, item] of Object.entries(who.gear ?? {})) lead.runCommand(`replaceitem entity @s ${slot} 0 ${item}`);
    crown(lead);
  } else system.runTimeout(() => { // 自己带着骑手来的，过几刻才坐好。没有骑手，它自己就是头领
    if (mount.isValid) crown(mount.getComponent('minecraft:rideable').getRiders()[0] ?? mount);
  }, 5);
  return mount;
}

const jitter = () => (Math.random() - 0.5) * 0.6;
// 爬不了的怪物从哪里走过来：预兆说的方向上，谁都没看着的地方，稍微偏一点也行。整片都有人看着，就从最远处来
function offstage(target, angle, count, light) {
  const dim = target.dimension, near = playersIn(dim, { location: target.location, maxDistance: 64 });
  const seen = (spot) => {
    const head = center(spot, 1.6);
    return near.some((p) => isWatching(p, head) && !blockBetween(dim, p.getHeadLocation(), head));
  };
  let far = [], best = [];
  for (const aside of [0, 0.25, -0.25, 0.5, -0.5]) for (const away of R.hide) {
    const c = cell(around(target.location, angle + aside, away)), feet = groundAt(dim, c.x, c.z);
    if (!feet || (aside && seen(feet))) continue;
    const spots = darkSpots(dim, feet, 0, 0, count, { light }).filter((spot) => distance(spot, target.location) <= R.farthest), hidden = spots.filter((spot) => !seen(spot));
    if (hidden.length * 3 >= count) return hidden; // 几只挤一处还行，全挤在一处不行
    if (hidden.length > best.length) best = hidden;
    if (!aside && spots.length) far = spots;
  }
  return best.length ? best : far;
}

// 水里的不在水面上冒出来，从底下浮上来
function sunk(dim, spot) {
  let y = spot.y;
  while (spot.y - y < SUNK && kindAt(dim, { ...spot, y: y - 1 }).water) y--;
  return center({ ...spot, y });
}

// 从一个方向来的一队，leaders 是跟着来的头领
function arrive(target, { cast, spots, leaders, troop, angle, light }) {
  const dim = target.dimension, mobs = [], fliers = [], risen = [];
  let hidden;
  for (const spot of spots) {
    if (distance(spot, target.location) < R.distance[0] / 2) continue; // 你自己走过去了
    const who = leaders.pop(), type = who?.type ?? pick(cast);
    if (!who && FLYING.includes(type)) {
      fliers.push(dim.spawnEntity(type, above(center(spot), ALOFT)));
      continue;
    }
    const rises = !spot.sea && RISES.test(type) && isSoft(dim, shift(spot, 0, -1, 0));
    if (!rises && !spot.sea) hidden ??= offstage(target, angle, spots.length, light);
    const far = !rises && !spot.sea && hidden.length && hidden[mobs.length % hidden.length], at = far ? shift(center(far), jitter(), 0, jitter()) : spot.sea ? sunk(dim, spot) : center(spot); // 几只挤一处的，别叠在一起
    const from = rises ? under(at, !!who) : at;
    const mob = who ? captain(dim, who, from, troop) : dim.spawnEntity(spot.sea ? SEA : localKind(dim, type, spot), from);
    mobs.push(mob);
    if (!rises) continue;
    risen.push(mob);
    climb(mob, at, () => (target.isValid ? target.getHeadLocation() : undefined));
  }
  for (const mob of [...mobs, ...fliers]) mob.addTag(WAVE);
  troop.mobs.push(...mobs, ...fliers);
  // 僵尸族自己会组队赶路。别的分两路走：从看不见的地方来的马上动身，爬出来的等都站起来。水里的直接游过来
  for (const mob of mobs) if (mob.typeId === SEA) swim(mob, target, R.stray - 6);
  for (const [up, wait] of [[false, SEATED], [true, CONFIG.climb.rise_ticks[1]]]) system.runTimeout(() => {
    const column = mobs.filter((m) => alive(m) && risen.includes(m) === up && !(m.typeId in CONFIG.mobs) && !m.isInWater);
    if (column.length) march(column, target);
  }, wait);
}

// 走散的，用自己平常的步子接着往这边走，水里的游过来。原版的怪物追丢了人就走开，走到四十多格外会被游戏收走
system.runInterval(() => {
  const now = system.currentTick;
  for (const { mobs } of troops) for (const mob of mobs) {
    if (!alive(mob) || marching.has(mob.id) || lying.has(mob.id) || FLYING.includes(mob.typeId) || mob.getComponent('minecraft:riding')) continue;
    const own = memoryOf(mob), [target] = playersIn(mob.dimension, { location: mob.location, maxDistance: 64, closest: 1 });
    if (mob.isInWater) {
      own.sought = 0; // 上了岸马上接着走
      if (target && !own.lingering && distance(mob.location, target.location) > R.stray) swim(mob, target, mob.typeId === SEA ? R.stray - 6 : LANDED); // 岸上的怪物泡在水里自己上不来，一直送到岸上
      continue;
    }
    const squad = mob.typeId in CONFIG.mobs, far = squad ? CONFIG.squad.range : R.stray; // 僵尸族离得够近，自己会组队
    if (!target || now < own.sought || distance(mob.location, target.location) < far) continue;
    own.sought = now + 200;
    march([mob], target, { pace: 0, until: squad ? far - 1 : undefined });
  }
}, CHECK);

// 夜里叫来的，还在路上天就亮了，便不来了；改成和平难度也一样。返回的函数回答：它们还来不来
export function summon() {
  const night = isNight();
  return () => world.getDifficulty() !== 'Peaceful' && (!night || isNight());
}

// 那个方向 away 格外的地面，扬起的土从那里来。找不到就和他一样高
export function groundFrom({ dimension, location }, angle, away) {
  const at = around(location, angle, away), feet = groundAt(dimension, Math.floor(at.x), Math.floor(at.z));
  return feet ? center(feet) : at;
}

// 四周都够不着地面，比如住在天上：来的只有会飞的。先从他听见叫声的那边来，被山挡着扑不过来，就挪到他头顶上去
function fromAbove({ dimension: dim, location }, angle, count) {
  const top = (p) => (topAt(dim, Math.floor(p.x), Math.floor(p.z))?.y ?? -Infinity) + 3;
  let high = location.y + HIGH;
  const ways = [R.distance[0], 15, 9].map((away) => {
    const at = around(location, angle, away);
    return { ...at, y: high = Math.max(high, top(at)) };
  });
  const from = ways.find((at) => !blockBetween(dim, at, above(location, 1))) ?? ways[0];
  return Array.from({ length: count }, () => {
    const at = shift(from, Math.random() * 8 - 4, 0, Math.random() * 8 - 4);
    return cell({ ...at, y: Math.max(at.y, top(at)) - ALOFT });
  });
}
// 在地底下：地上的够不着他，会飞的也进不去
export function buried(p) {
  const depth = depthOf(p);
  return depth >= CONFIG.encounters.depth || depth > ROOF && !scout(p, 1).spots.length;
}

// 向一伙人派出一队怪物。cast 是 [[类型, 权重], ...]，leader 是头领的名字，angle 是已经定好的方向，sea 为真时只从水里来，
// share 是这一伙人能占全服名额的几分之一。先听见它们从来的方向叫，过几秒才到。返回这一队，打完没有问 beaten；一只都来不了就什么也不返回
export function raid(party, { cast, size, sides = 1, leader, angle, light, sea, share = 1 }) {
  const [lead] = party, dim = lead.dimension, crowd = 1 + R.extra_player * (party.length - 1);
  const near = dim.getEntities({ families: ['monster'], location: lead.location, maxDistance: 64 }).length, all = dim.getEntities({ families: ['monster'] }).length;
  const count = Math.max(leader ? RETINUE : 0, Math.min(Math.round(size * crowd), R.mob_cap - near, Math.ceil((R.world_cap - all) * share)));
  if (count <= 0) return undefined;
  const troop = { mobs: [], leaders: new Set(), coming: 0 }, due = summon();
  for (const old of troops) if (beaten(old)) troops.delete(old);
  troops.add(troop);
  const ways = Math.min(sides, Math.ceil(count / RETINUE)), each = Math.ceil(count / ways), taken = [];
  for (let i = 0; i < ways; i++) {
    const way = angle !== undefined && !i ? toward(lead, angle, each, { light, sea }) : scout(lead, each, { taken, light, sea });
    if (!way || sea && !way.spots.length) break;
    const aloft = !way.spots.length;
    if (aloft && depthOf(lead) > ROOF) break; // 他钻到地底下去了
    const swims = way.spots.filter((spot) => spot.sea).length > way.spots.length / 2; // 一路来的，要么都在岸上，要么都在水里
    const kinds = aloft ? [[FLYING[0], 1]] : swims ? [[SEA, 1]] : cast;
    const at = lead.location, sift = ({ spots }) => spots.filter((spot) => !spot.sea !== swims);
    // 这几秒里他跑开了，就从他现在站的地方，再往那个方向找
    const spotsFor = (who) => {
      if (aloft) return fromAbove(who, way.angle, each);
      return sift(distance(who.location, at) > MOVED ? toward(who, way.angle, each, { light, sea: swims }) : way);
    };
    const boss = !i && leader && !aloft ? CAPTAINS[swims ? R.sea_captain : leader] : [];
    const leaders = boss.flatMap((who) => Array(Math.round(who.count * crowd)).fill(who));
    taken.push(way.angle);
    const from = around(lead.location, way.angle, 16), voices = [...new Set([...boss.map((who) => who.type), ...kinds.map(([type]) => type)].map((type) => R.voices[type]))].filter(Boolean);
    voices.forEach((voice, n) => system.runTimeout(() => dim.playSound(voice, from, { volume: 4, pitch: 0.7 }), 1 + i * 15 + n * 12));
    if (!swims) motes(dim, groundFrom(lead, way.angle, 16), TONE.dust, 24, 3);
    troop.coming++;
    system.runTimeout(() => {
      troop.coming--;
      const here = party.filter((p) => p.isValid && p.dimension.id === dim.id);
      if (here.length && due()) arrive(here[i % here.length], { cast: kinds, spots: spotsFor(here[0]), leaders, troop, angle: way.angle, light });
    }, R.warn_seconds * 20 + i * 15);
  }
  return troop;
}

// 狂暴以后是另一只生物，史莱姆散开是好几只，标签也没有了：原地接替它的接着算在队里
const gone = new Map(); // 刚消失的成员 id -> 位置
world.beforeEvents.entityRemove.subscribe(({ removedEntity: mob }) => {
  if (!mob.hasTag(WAVE)) return;
  const { id, location } = mob;
  gone.set(id, location);
  system.runTimeout(() => gone.delete(id), 2);
});
world.afterEvents.entitySpawn.subscribe(({ entity: mob, cause }) => {
  if (!['Event', 'Born', 'Transformed'].includes(cause) || !gone.size || !mob.isValid) return;
  const old = [...gone.keys()].find((id) => distance(gone.get(id), mob.location) < 1);
  if (!old) return;
  mob.addTag(WAVE);
  for (const { mobs } of troops) if (mobs.some(({ id }) => id === old)) mobs.push(mob);
});
// 一队里的头领全倒下，剩下的当场一起倒下
function lose(troop, id) {
  if (!troop.leaders.delete(id) || troop.leaders.size) return;
  troops.delete(troop);
  system.runTimeout(() => fell(troop.mobs), PAUSE);
}
// 头领掉进虚空或者自己消失了，也算倒下，只是没有碎片
system.runInterval(() => {
  for (const troop of troops) for (const id of troop.leaders) if (!world.getEntity(id)) lose(troop, id);
}, 20);
beforeHurt(({ hurtEntity: mob, damageSource }) => {
  if (!mob.hasTag(CAPTAIN) || healthOf(mob).currentValue > 0 || FINAL.includes(damageSource.cause)) return;
  const { dimension, location, id } = mob;
  system.run(() => {
    if (alive(mob) || mob.isValid && !mob.removeTag(CAPTAIN)) return; // 这一下被挡住了；同一刻挨了两下，只算一次
    dimension.spawnItem(new ItemStack('resurge:moon_debris', R.captain_debris), location);
    for (const then of listeners) then(dimension, location);
    for (const troop of troops) lose(troop, id);
  });
});
