// 遭遇：一种怪物在你身边集结。来的是谁，看你在哪、什么时候。每种只有一个征兆。
// 征兆开始以后，月相检测仪就指着它们来的方向。灭灯写在 dark.js 里，别的到时候都由 raid.js 派来。
import { BlockVolume, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { kindAt } from './core/blocks.js';
import { TONE, motes } from './core/fx.js';
import { alive } from './core/health.js';
import { eventOn, moonLevel } from './core/moon.js';
import { placeBlock } from './core/place.js';
import { mountOf, playersIn } from './core/senses.js';
import { SIDES, above, around, cell, center, shift } from './core/space.js';
import { darken, ready } from './dark.js';
import { depthOf, groundFrom, parties, raid, scout, summon, tagsAt } from './raid.js';

const E = CONFIG.encounters, KINDS = E.kinds, WARN = E.warn_seconds * 20;
const MET = 'resurge:met'; // 玩家上一次遭遇是第几天
const running = new Set(); // { id, party, angle, from, due, until, on: 还来不来, troop: 到了的那一队 }，作罢了就从这里拿掉

const nearby = (p, min, max) => around(p.location, Math.random() * Math.PI * 2, min + Math.random() * (max - min));

// ---- 征兆。p 是被盯上的玩家，from 是它们来的方向，n 是第几次 ----
const SIGNS = {
  horde(p, from, n) { // 没人敲，钟自己响
    if (n % 2) return;
    const dim = p.dimension, at = cell(p.location);
    const [bell] = dim.getBlocks(new BlockVolume(shift(at, -40, -12, -40), shift(at, 40, 12, 40)), { includeTypes: ['minecraft:bell'] }, true).getBlockLocationIterator();
    dim.playSound('block.bell.hit', bell ?? from, { pitch: 0.8, volume: 3 });
    if (bell) motes(dim, center(bell, 0.4), TONE.dust, 8, 0.5);
  },
  bones(p) { // 先落几支箭，插在周围
    const dim = p.dimension;
    for (let i = 0; i < 3; i++) {
      const at = nearby(p, 5, 12), top = dim.getTopmostBlock({ x: Math.floor(at.x), z: Math.floor(at.z) });
      if (!top || playersIn(dim, { location: { ...at, y: top.y }, maxDistance: 3 }).length) continue;
      const arrow = dim.spawnEntity('minecraft:arrow', { ...at, y: top.y + 14 });
      arrow.applyImpulse({ x: 0, y: -1.5, z: 0 });
      system.runTimeout(() => { if (arrow.isValid) arrow.remove(); }, 600);
    }
  },
  webs(p) { // 树上多出蛛网
    const dim = p.dimension;
    if (world.gameRules.mobGriefing) for (let i = 0; i < 30; i++) {
      const c = shift(cell(nearby(p, 3, 10)), 0, Math.floor(Math.random() * 5), 0);
      const tree = SIDES.some(([dx, dz]) => /_log$|leaves/.test(dim.getBlock(shift(c, dx, 0, dz))?.typeId ?? ''));
      if (tree && kindAt(dim, c).open && placeBlock(dim, c, 'minecraft:web', { seconds: E.warn_seconds * 3 })) break;
    }
  },
  march(p, from, n) { // 远处的号角，那边扬着土
    if (n % 4 === 0) p.dimension.playSound('raid.horn', from, { pitch: 0.8, volume: 5 });
    motes(p.dimension, from, TONE.dust, 16, 2.5);
  },
  tide(p) { // 有人敲船底。上了岸就听不见了
    if (!p.isInWater && !mountOf(p)) return;
    const at = shift(p.location, 0, -0.6, 0);
    for (let i = 0; i < 12; i++) p.dimension.spawnParticle('minecraft:basic_bubble_particle', shift(at, Math.random() * 3 - 1.5, 0, Math.random() * 3 - 1.5));
    p.dimension.playSound('hit.wood', at, { pitch: 0.5, volume: 2 });
  },
};

// 从一个方向来的一队。四周没有它们站的地方，就什么也不返回。被盯上的人死了、走了、去了别的维度，就作罢
function gather(id, party) {
  const { place, light, mobs: cast, captain: leader } = KINDS[id], [lead] = party, size = E.size[moonLevel()], sea = place === 'sea';
  const { angle, spots } = scout(lead, size, { light, sea }), due = system.currentTick + WARN, wanted = summon();
  if (!spots.length) return undefined;
  const it = { angle, due, until: due + E.fade_seconds * 20, on: () => wanted() && alive(lead) && lead.dimension.id === 'minecraft:overworld' };
  const still = () => running.has(it) && it.on();
  for (let n = 0; n * E.sign_ticks < WARN; n++) {
    system.runTimeout(() => { if (still()) SIGNS[id](lead, above(groundFrom(lead, angle, 14), 1), n); }, 1 + n * E.sign_ticks);
  }
  system.runTimeout(() => {
    if (still()) it.troop = raid(party.filter((p) => p.isValid && p.dimension.id === lead.dimension.id), { cast, size, leader, angle, light, sea });
  }, WARN - CONFIG.raid.warn_seconds * 20);
  return it;
}

// ---- 谁会来 ----
function surroundings(p) {
  const { dimension: dim, location: at } = p, tags = tagsAt(dim, at), depth = depthOf(p), village = dim.getEntities({ type: 'minecraft:villager_v2', location: at, maxDistance: 40 }).length >= E.villagers;
  const boat = mountOf(p)?.typeId.includes('boat');
  return { tags, time: world.getTimeOfDay(), place: depth >= E.depth ? 'deep' : depth > 6 ? 'cave' : (boat || p.isInWater) && tags.includes('ocean') ? 'sea' : village ? 'village' : 'land' };
}
const fits = ({ time, place, biomes }, here) => here.time >= time[0] && here.time < time[1] && place === here.place && (!biomes || biomes.some((t) => here.tags.includes(t)));
function possible(p) {
  const here = surroundings(p);
  return Object.keys(KINDS).find((id) => fits(KINDS[id], here) && (id !== 'dark' || ready(p)));
}

// 开始一次遭遇。这里不适合它，就不开始，返回 false
export function encounter(id, party) {
  const it = id === 'dark' ? darken(party[0]) : gather(id, party);
  if (!it) return false;
  running.add(Object.assign(it, { id, party, from: system.currentTick }));
  for (const p of party) p.setDynamicProperty(MET, world.getDay());
  return true;
}
// 它们在 p 的哪个方向：到了以后看它们都在哪儿，还没到就是预兆说的那边
function heading({ angle, troop }, p) {
  const at = p.location, met = troop?.mobs.filter(alive) ?? [], sum = (axis) => met.reduce((all, mob) => all + mob.location[axis] - at[axis], 0);
  return met.length ? Math.atan2(sum('z'), sum('x')) : angle;
}
// 这位玩家身边的遭遇，给月相检测仪看：strength 从 0 涨到 1
export function near(p) {
  const it = [...running].find(({ party }) => party.some((q) => q.id === p.id));
  return it && { id: it.id, angle: heading(it, p), strength: Math.min(1, (system.currentTick - it.from) / (it.due - it.from)) };
}

system.runInterval(() => {
  const now = system.currentTick, day = world.getDay();
  for (const it of running) if (now > it.until || it.on && !it.on()) running.delete(it);
  if (now % (E.check_seconds * 20) >= 20 || day < E.first_day || world.getDifficulty() === 'Peaceful' || !world.gameRules.doMobSpawning) return;
  const event = CONFIG.moon.events[eventOn(day)];
  if (event && world.getTimeOfDay() > (event.noon ?? E.event_clear)) return; // 有月亮活动的那一夜，别的都让路
  for (const party of parties()) {
    if (Math.random() >= E.chance || party.some((p) => p.isSleeping || day - (p.getDynamicProperty(MET) ?? -Infinity) < E.rest_days)) continue;
    const id = possible(party[0]);
    if (id) encounter(id, party);
  }
}, 20);
