// 来袭：一队怪物从同一个方向赶到玩家身边。月亮活动和遭遇都用它。
import { ItemStack, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { darkSpots, groundAt } from './core/ground.js';
import { alive, beforeHurt, fell, healthOf } from './core/health.js';
import { march } from './core/march.js';
import { FINAL, spend } from './core/second_life.js';
import { WAVE, playersIn } from './core/senses.js';
import { above, around, cell, center, distance, shift } from './core/space.js';

const { raid: R, captains: CAPTAINS } = CONFIG;
export const FLYING = ['minecraft:phantom'];
const SEA = 'minecraft:drowned'; // 从水里来的都是溺尸
const CAPTAIN = 'resurge:captain';
const RETINUE = 3; // 一个方向至少来几只。再挤，头领也会到
const PAUSE = 10; // 头领倒下之后，静多久，剩下的才一起倒下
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
// 离地面有多深，在地面以上是负数
export function depthOf({ dimension: dim, location: at }) {
  const ground = groundAt(dim, Math.floor(at.x), Math.floor(at.z));
  return ground ? ground.y - at.y : 0;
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

// 挑一个落脚点最多的方向，避开水面和已经选过的方向
export function scout(target, count, { taken = [], light } = {}) {
  const turn = Math.random() * Math.PI * 2, [min, max] = R.distance;
  let best;
  // 先找陆地，四面都是水才从水里来
  for (let i = 0; i < 16 && !(i > 7 && best?.spots.length > count / 2); i++) {
    const angle = turn + i * Math.PI / 4;
    if (taken.some((a) => Math.cos(a - angle) > 0.5)) continue;
    const spots = darkSpots(target.dimension, target.location, angle, min + Math.random() * (max - min), count, { sea: i > 7, light });
    if (!best || spots.length > best.spots.length) best = { angle, spots };
    if (spots.length === count) break;
  }
  return best;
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
  } else system.runTimeout(() => { // 自己带着骑手来的，过几刻才坐好
    const lead = mount.isValid && mount.getComponent('minecraft:rideable')?.getRiders()[0];
    if (lead) crown(lead);
  }, 5);
  return mount;
}

// 从一个方向来的一队，leaders 是跟着来的头领
function arrive(target, cast, spots, leaders, troop) {
  const dim = target.dimension, mobs = [], fliers = [];
  for (const spot of spots) {
    if (distance(spot, target.location) < R.distance[0] / 2) continue; // 你自己走过去了
    const at = center(spot), who = leaders.pop();
    if (who) {
      mobs.push(captain(dim, who, at, troop));
      continue;
    }
    const type = pick(cast), flying = FLYING.includes(type);
    if (flying) fliers.push(dim.spawnEntity(type, above(at, 20)));
    else mobs.push(dim.spawnEntity(spot.sea ? SEA : localKind(dim, type, spot), at));
  }
  for (const mob of [...mobs, ...fliers]) mob.addTag(WAVE);
  troop.mobs.push(...mobs, ...fliers);
  // 僵尸族自己会组队赶路，骷髅的射程够远，水里的自己会游
  const walkers = mobs.filter((m) => !(m.typeId in CONFIG.mobs) && m.typeId !== 'minecraft:skeleton' && !m.isInWater);
  if (walkers.length) march(walkers, target);
}

// 四周都够不着地面，比如住在天上：来的只有会飞的
function fromAbove(lead, angle, count) {
  const middle = around(lead.location, angle, R.distance[0], -10);
  return Array.from({ length: count }, () => cell(shift(middle, Math.random() * 12 - 6, 0, Math.random() * 12 - 6)));
}

// 向一伙人派出一队怪物。cast 是 [[类型, 权重], ...]，leader 是头领的名字，angle 是已经定好的方向，
// share 是这一伙人能占全服名额的几分之一。先听见它们从来的方向叫，过几秒才到。返回这一队，打完没有问 beaten；一只都来不了就什么也不返回
export function raid(party, { cast, size, sides = 1, leader, angle, light, share = 1 }) {
  const [lead] = party, dim = lead.dimension, crowd = 1 + R.extra_player * (party.length - 1);
  const near = dim.getEntities({ families: ['monster'], location: lead.location, maxDistance: 64 }).length, all = dim.getEntities({ families: ['monster'] }).length;
  const count = Math.max(leader ? RETINUE : 0, Math.min(Math.round(size * crowd), R.mob_cap - near, Math.ceil((R.world_cap - all) * share)));
  if (count <= 0) return undefined;
  const troop = { mobs: [], leaders: new Set(), coming: 0 };
  for (const old of troops) if (beaten(old)) troops.delete(old);
  troops.add(troop);
  const ways = Math.min(sides, Math.ceil(count / RETINUE)), each = Math.ceil(count / ways), taken = [];
  for (let i = 0; i < ways; i++) {
    let way = angle !== undefined && !i ? { angle, spots: darkSpots(dim, lead.location, angle, R.distance[1], each, { sea: true, light }) } : undefined;
    if (!way || way.spots.length < each / 2) way = scout(lead, each, { taken, light }) ?? way;
    if (!way) break;
    const aloft = !way.spots.length, kinds = aloft ? [[FLYING[0], 1]] : cast, spots = aloft ? fromAbove(lead, way.angle, each) : way.spots;
    const boss = !i && leader && !aloft ? CAPTAINS[spots[0].sea ? R.sea_captain : leader] : [];
    const leaders = boss.flatMap((who) => Array(Math.round(who.count * crowd)).fill(who));
    taken.push(way.angle);
    const from = around(lead.location, way.angle, 16), voices = [...new Set([...boss.map((who) => who.type), ...kinds.map(([type]) => type)].map((type) => R.voices[type]))].filter(Boolean);
    voices.forEach((voice, n) => system.runTimeout(() => dim.playSound(voice, from, { volume: 4, pitch: 0.7 }), 1 + i * 15 + n * 12));
    troop.coming++;
    system.runTimeout(() => {
      troop.coming--;
      if (lead.isValid) arrive(party.filter((p) => p.isValid)[i % party.length] ?? lead, kinds, spots, leaders, troop);
    }, R.warn_seconds * 20 + i * 15);
  }
  return troop;
}

// 一队里的头领全倒下，剩下的当场一起倒下
beforeHurt(({ hurtEntity: mob, damageSource }) => {
  if (!mob.hasTag(CAPTAIN) || healthOf(mob).currentValue > 0 || FINAL.includes(damageSource.cause)) return;
  const { dimension, location, id } = mob;
  system.run(() => {
    if (alive(mob) || mob.isValid && !mob.removeTag(CAPTAIN)) return; // 这一下被挡住了；同一刻挨了两下，只算一次
    dimension.spawnItem(new ItemStack('resurge:moon_debris', R.captain_debris), location);
    for (const then of listeners) then(dimension, location);
    for (const troop of troops) if (troop.leaders.delete(id) && !troop.leaders.size) {
      troops.delete(troop);
      system.runTimeout(() => fell(troop.mobs), PAUSE);
    }
  });
});
