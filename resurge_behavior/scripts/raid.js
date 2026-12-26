// 来袭：一队怪物从同一个方向赶到玩家身边。月亮活动和遭遇都用它。
import { ItemStack, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { darkSpots, groundAt } from './core/ground.js';
import { beforeHurt, healthOf } from './core/health.js';
import { march } from './core/march.js';
import { WAVE, playersIn } from './core/senses.js';
import { above, around, cell, center, distance, shift } from './core/space.js';
import { isFighting } from './mobs/moonitar.js';

const { raid: R, captains: CAPTAINS } = CONFIG;
export const FLYING = ['minecraft:phantom'];
const SEA = 'minecraft:drowned'; // 从水里来的都是溺尸
const CAPTAIN = 'resurge:captain';
const RETINUE = 3; // 一个方向至少来几只。再挤，头领也会到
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

// 主世界里的玩家，离得近的算一伙。正在和月神打的不去打扰
export function parties() {
  const dim = world.getDimension('overworld'), waiting = playersIn(dim).filter((p) => dim.isChunkLoaded(p.location) && !isFighting(p)), found = [];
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

// 头领。骑着东西来的，骑手才是头领
function captain(dim, who, at) {
  const mount = dim.spawnEntity(who.type, at, who.event ? { spawnEvent: who.event } : undefined);
  let lead = mount;
  if (who.rider) {
    lead = who.rider_event ? dim.spawnEntity(who.rider, at, { spawnEvent: who.rider_event }) : dim.spawnEntity(localKind(dim, who.rider, at), at);
    mount.getComponent('minecraft:rideable').addRider(lead);
  }
  for (const [slot, item] of Object.entries(who.gear ?? {})) lead.runCommand(`replaceitem entity @s ${slot} 0 ${item}`);
  lead.nameTag = who.name;
  lead.addTag(CAPTAIN);
  lead.addTag(WAVE);
  return mount;
}

// 从一个方向来的一队，leaders 是跟着来的头领
function arrive(target, cast, spots, leaders) {
  const dim = target.dimension, mobs = [], fliers = [];
  for (const spot of spots) {
    if (distance(spot, target.location) < R.distance[0] / 2) continue; // 你自己走过去了
    const at = center(spot), who = leaders.pop();
    if (who) {
      const mob = captain(dim, who, at);
      if (!who.alone) mobs.push(mob);
      continue;
    }
    const type = pick(cast), flying = FLYING.includes(type);
    if (flying) fliers.push(dim.spawnEntity(type, above(at, 20)));
    else mobs.push(dim.spawnEntity(spot.sea ? SEA : localKind(dim, type, spot), at));
  }
  for (const mob of [...mobs, ...fliers]) mob.addTag(WAVE);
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
// share 是这一伙人能占全服名额的几分之一。先听见它们从来的方向叫，过几秒才到
export function raid(party, { cast, size, sides = 1, leader, angle, light, share = 1 }) {
  const [lead] = party, dim = lead.dimension, crowd = 1 + R.extra_player * (party.length - 1);
  const near = dim.getEntities({ families: ['monster'], location: lead.location, maxDistance: 64 }).length, all = dim.getEntities({ families: ['monster'] }).length;
  const count = Math.max(leader ? RETINUE : 0, Math.min(Math.round(size * crowd), R.mob_cap - near, Math.ceil((R.world_cap - all) * share)));
  if (count <= 0) return;
  const ways = Math.min(sides, Math.ceil(count / RETINUE)), each = Math.ceil(count / ways), taken = [];
  for (let i = 0; i < ways; i++) {
    let way = angle !== undefined && !i ? { angle, spots: darkSpots(dim, lead.location, angle, R.distance[1], each, { sea: true, light }) } : undefined;
    if (!way || way.spots.length < each / 2) way = scout(lead, each, { taken, light }) ?? way;
    if (!way) return;
    const aloft = !way.spots.length, troop = aloft ? [[FLYING[0], 1]] : cast, spots = aloft ? fromAbove(lead, way.angle, each) : way.spots;
    const boss = !i && leader && !aloft ? CAPTAINS[spots[0].sea ? R.sea_captain : leader] : [];
    const leaders = boss.flatMap((who) => Array(Math.round(who.count * crowd)).fill(who));
    taken.push(way.angle);
    const from = around(lead.location, way.angle, 16), voices = [...new Set([...boss.map((who) => who.type), ...troop.map(([type]) => type)].map((type) => R.voices[type]))].filter(Boolean);
    voices.forEach((voice, n) => system.runTimeout(() => dim.playSound(voice, from, { volume: 4, pitch: 0.7 }), 1 + i * 15 + n * 12));
    system.runTimeout(() => { if (lead.isValid) arrive(party.filter((p) => p.isValid)[i % party.length] ?? lead, troop, spots, leaders); }, R.warn_seconds * 20 + i * 15);
  }
}

// 头领挨到致命一击就算打赢了，哪怕它还有第二条命
beforeHurt(({ hurtEntity: mob }) => {
  if (!mob.hasTag(CAPTAIN) || healthOf(mob).currentValue > 0) return;
  const { dimension, location } = mob;
  system.run(() => {
    if (mob.isValid && !mob.removeTag(CAPTAIN)) return; // 同一刻挨了两下，只算一次
    dimension.spawnItem(new ItemStack('resurge:moon_debris', R.captain_debris), location);
  });
});
