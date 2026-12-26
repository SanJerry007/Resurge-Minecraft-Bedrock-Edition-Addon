// 遭遇：一种怪物在你身边集结。来的是谁，看你在哪、什么时候。
// 来之前半分钟，附近会有它们自己的动静，月相检测仪也会指出方向。
import { BlockVolume, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { kindAt } from './core/blocks.js';
import { COLOR, sparkle } from './core/fx.js';
import { eventOn, moonLevel } from './core/moon.js';
import { placeBlock } from './core/place.js';
import { playersIn } from './core/senses.js';
import { SIDES, around, cell, shift } from './core/space.js';
import { infest } from './mobs/silverfish.js';
import { FLYING, depthOf, parties, raid, scout, tagsAt } from './raid.js';

const E = CONFIG.encounters, KINDS = E.kinds;
const MET = 'resurge:met', LAST = 'resurge:met_kind'; // 玩家上一次遭遇是第几天，来的是谁
const running = new Set(); // { id, party, angle, from, due, until }

const any = (list) => list[Math.floor(Math.random() * list.length)];
const nearby = (p, min, max) => around(p.location, Math.random() * Math.PI * 2, min + Math.random() * (max - min));
const call = (dim, at, sound, pitch, volume = 3) => dim.playSound(sound, at, { pitch, volume });

// ---- 来之前的动静。p 是被盯上的玩家，from 是它们来的方向，n 是第几次 ----
const SIGNS = {
  horde(p, from, n) { // 村里的钟自己响了
    const dim = p.dimension, at = cell(p.location);
    const bell = [...dim.getBlocks(new BlockVolume(shift(at, -40, -12, -40), shift(at, 40, 12, 40)), { includeTypes: ['minecraft:bell'] }, true).getBlockLocationIterator()][0];
    if (n % 2 === 0) call(dim, bell ?? from, 'block.bell.hit', 0.8);
    call(dim, from, 'mob.zombie.say', 0.6);
  },
  bones(p, from) { // 先落下几支箭，插在周围
    const dim = p.dimension;
    for (let i = 0; i < 3; i++) {
      const at = nearby(p, 5, 12), top = dim.getTopmostBlock({ x: Math.floor(at.x), z: Math.floor(at.z) });
      if (!top || playersIn(dim, { location: { ...at, y: top.y }, maxDistance: 3 }).length) continue;
      const arrow = dim.spawnEntity('minecraft:arrow', { ...at, y: top.y + 14 });
      arrow.applyImpulse({ x: 0, y: -1.5, z: 0 });
      system.runTimeout(() => { if (arrow.isValid) arrow.remove(); }, 600);
    }
    call(dim, from, 'mob.skeleton.say', 0.6);
  },
  webs(p, from) { // 树上结了网
    const dim = p.dimension;
    if (world.gameRules.mobGriefing) for (let i = 0; i < 30; i++) {
      const c = shift(cell(nearby(p, 3, 10)), 0, Math.floor(Math.random() * 5), 0);
      const tree = SIDES.some(([dx, dz]) => /_log$|leaves/.test(dim.getBlock(shift(c, dx, 0, dz))?.typeId ?? ''));
      if (tree && kindAt(dim, c).open && placeBlock(dim, c, 'minecraft:web', { seconds: E.warn_seconds * 3 })) break;
    }
    call(dim, from, 'mob.spider.say', 0.6);
  },
  whispers(p) { // 身后有东西一闪
    const v = p.getViewDirection(), at = shift(p.location, -v.x * 6 + Math.random() * 4 - 2, 1.5, -v.z * 6 + Math.random() * 4 - 2);
    sparkle(p.dimension, at, COLOR.void, 14, 0.8);
    call(p.dimension, at, any(['mob.endermen.portal', 'mob.endermen.stare']), 0.5, 0.6);
  },
  brew(p, from) { // 绿烟和笑声
    for (let i = 0; i < 4; i++) sparkle(p.dimension, shift(from, Math.random() * 8 - 4, i * 1.5, Math.random() * 8 - 4), COLOR.poison, 10, 1.4);
    call(p.dimension, from, 'mob.witch.ambient', 0.7);
  },
  march(p, from, n) { // 远处的号角
    if (n % 4 === 0) call(p.dimension, from, 'raid.horn', 0.8, 5);
  },
  wings(p) { // 头顶的影子和尖叫
    const at = shift(nearby(p, 0, 8), 0, 16, 0);
    sparkle(p.dimension, at, COLOR.void, 12, 2);
    call(p.dimension, at, any(['mob.phantom.idle', 'mob.phantom.swoop']), 0.6, 4);
  },
  tide(p) { // 船底的敲击声和气泡
    const at = shift(p.location, 0, -0.6, 0);
    for (let i = 0; i < 12; i++) p.dimension.spawnParticle('minecraft:basic_bubble_particle', shift(at, Math.random() * 3 - 1.5, 0, Math.random() * 3 - 1.5));
    call(p.dimension, at, 'hit.wood', 0.5, 2);
  },
  gnaw(p) { // 墙里的抓挠声，头上掉灰
    const at = shift(p.location, Math.random() * 4 - 2, 2.4, Math.random() * 4 - 2);
    sparkle(p.dimension, at, COLOR.dust, 8, 0.8);
    call(p.dimension, at, 'mob.silverfish.step', 0.5, 2);
  },
};

// ---- 谁会来 ----
function surroundings(p) {
  const { dimension: dim, location: at } = p, tags = tagsAt(dim, at), depth = depthOf(p), village = dim.getEntities({ type: 'minecraft:villager_v2', location: at, maxDistance: 40 }).length >= E.villagers;
  const boat = p.getComponent('minecraft:riding')?.entityRidingOn.typeId.includes('boat');
  return {
    tags, time: world.getTimeOfDay(),
    place: depth >= E.depth ? 'deep' : depth > 6 ? 'cave' : (boat || p.isInWater) && tags.includes('ocean') ? 'sea' : at.y >= E.height ? 'high' : village ? 'village' : 'land',
    alone: playersIn(dim, { location: at, maxDistance: 64 }).length < 2,
  };
}
function fits({ time, place, biomes, alone }, here) {
  return here.time >= time[0] && here.time < time[1] && place === here.place && (!biomes || biomes.some((t) => here.tags.includes(t))) && (!alone || here.alone);
}

export function encounter(id, party) {
  const kind = KINDS[id], [lead] = party, now = system.currentTick, size = E.size[moonLevel()];
  const way = scout(lead, size, { light: kind.light }), angle = way?.angle ?? Math.random() * Math.PI * 2;
  if (kind.place !== 'deep' && !way?.spots.length && !kind.mobs.some(([type]) => FLYING.includes(type))) return; // 四周没有它们站的地方
  const it = { id, party, angle, due: now + E.warn_seconds * 20, until: now + (E.warn_seconds + E.fade_seconds) * 20 };
  running.add(it);
  for (const p of party) {
    p.setDynamicProperty(MET, world.getDay());
    p.setDynamicProperty(LAST, id);
  }
  for (let n = 0; n * E.sign_ticks < E.warn_seconds * 20; n++) {
    system.runTimeout(() => { if (lead.isValid) SIGNS[id](lead, around(lead.location, angle, 14, 1), n); }, 1 + n * E.sign_ticks);
  }
  system.runTimeout(() => {
    const here = party.filter((p) => p.isValid && p.dimension.id === 'minecraft:overworld');
    if (!here.length) return running.delete(it);
    if (kind.place === 'deep') for (const p of here) infest(p, size);
    else raid(here, { cast: kind.mobs, size, leader: kind.captain, angle, light: kind.light });
    return undefined;
  }, E.warn_seconds * 20);
}
// 这位玩家身边的遭遇，给月相检测仪看：strength 从 0 涨到 1
export function near(p) {
  const it = [...running].find(({ party }) => party.some((q) => q.id === p.id));
  return it && { id: it.id, angle: it.angle, strength: Math.min(1, 1 - (it.due - system.currentTick) / (E.warn_seconds * 20)) };
}
// 这位玩家现在可能遇到哪些
export const possible = (p) => Object.keys(KINDS).filter((id) => fits(KINDS[id], surroundings(p)));

system.runInterval(() => {
  const now = system.currentTick, day = world.getDay();
  for (const it of running) if (now > it.until) running.delete(it);
  if (now % (E.check_seconds * 20) >= 20 || day < E.first_day || world.getDifficulty() === 'Peaceful' || !world.gameRules.doMobSpawning) return;
  if (eventOn(day) && world.getTimeOfDay() > E.event_clear) return; // 有月亮活动的那一夜，别的都让路
  for (const party of parties()) {
    if (Math.random() >= E.chance || party.some((p) => p.isSleeping || day - (p.getDynamicProperty(MET) ?? -Infinity) < E.rest_days)) continue;
    const kinds = possible(party[0]), id = any(kinds.length > 1 ? kinds.filter((k) => k !== party[0].getDynamicProperty(LAST)) : kinds); // 不连着来同一种
    if (id) encounter(id, party);
  }
}, 20);
