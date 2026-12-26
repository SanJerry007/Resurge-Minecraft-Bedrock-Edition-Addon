// 月亮活动的一夜：它们共用的部分和血月。哪一天有活动、怪物因此变得多聪明，写在 core/moon.js 里。
//   血月 所有怪物都更凶，夜里来袭几次，每次的方向和成员都是随机的
// 不管这一夜有没有活动，天亮的那一刻，派来的怪物没打倒的一起倒下。
import { BlockVolume, ItemStack, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { stare } from './core/body.js';
import { footing } from './core/ground.js';
import { fell } from './core/health.js';
import { rouse } from './core/hud.js';
import { during } from './core/mind.js';
import { eventNow, eventOn, isNight, moonLevel, moonward, openness } from './core/moon.js';
import { WAVE, blockBetween, isWatching, playersIn } from './core/senses.js';
import { around, cell, center, distance, shift } from './core/space.js';
import { infest } from './mobs/silverfish.js';
import { depthOf, onLeaderDown, parties, pick, raid } from './raid.js';

const { events: EVENTS, dusk: DUSK, dawn: DAWN } = CONFIG.moon, { blood: BLOOD } = EVENTS;
const CRYSTAL = 'resurge:scarlet_crystal', BED = 'minecraft:bed';
const STOOD = 'resurge:stood'; // 玩家在哪一天的血月里撑过几次："天数 次数"
const overworld = () => world.getDimension('overworld');
const within = ([min, max]) => min + Math.random() * (max - min);
let night; // { day, id, raids: 还没来的几次来袭的时间, gazed: 村民看过月亮了, blessed: 得到加强的怪物 id }
let dawns; // 到现在为止天亮过几次

// 几次来袭的时间，间隔有长有短
function schedule({ count, from, every, jitter }, now) {
  return Array.from({ length: count }, (_, i) => from + every * i + Math.random() * jitter).filter((t) => t > now);
}
// 从名单里抽几种，凑成一队
function mix(cast, kinds) {
  const rest = [...cast], out = [];
  while (rest.length && out.length < kinds) {
    const type = pick(rest);
    out.push(...rest.splice(rest.findIndex(([t]) => t === type), 1));
  }
  return out;
}

function attack({ cast, mix: kinds, size, sides, leaders }, last) {
  const groups = parties();
  for (const party of groups) {
    const deep = party.filter((p) => depthOf(p) >= CONFIG.encounters.depth), open = party.filter((p) => !deep.includes(p));
    for (const p of deep) infest(p, size);
    if (open.length) raid(open, { cast: mix(cast, kinds), size, sides, leader: last ? leaders[Math.floor(Math.random() * leaders.length)] : undefined, share: 1 / groups.length });
  }
}
// 指令用：现在就来一次
export const strike = (last) => attack(BLOOD, last);

// ---- 撑过来袭的玩家，天亮后得到一件东西 ----
const stood = (p) => (p.getDynamicProperty(STOOD) ?? '-1 0').split(' ').map(Number);
function endure(p) {
  const today = world.getDay(), [day, times] = stood(p);
  p.setDynamicProperty(STOOD, `${today} ${day === today ? times + 1 : 1}`);
}
// 床在附近就放在床边，不然放在身后。要在同一间屋子里，又正好没有人在看。这一次不行，过一秒换个地方再试
function nook(p) {
  const { dimension: dim, location: at } = p, home = p.getSpawnPoint(), { x, z } = p.getViewDirection();
  const bed = home?.dimension.id === dim.id && distance(home, at) < BLOOD.bed_range && [...dim.getBlocks(new BlockVolume(shift(home, -2, -1, -2), shift(home, 2, 1, 2)), { includeTypes: [BED] }, true).getBlockLocationIterator()][0];
  const c = cell(bed ? around(center(bed), Math.random() * Math.PI * 2, 1.3) : around(at, Math.atan2(-z, -x) + Math.random() - 0.5, within(BLOOD.behind)));
  const feet = footing(dim, c.x, c.y, c.z, { reach: 2 });
  if (!feet || dim.getBlock(feet).typeId === BED) return undefined;
  const spot = center(feet, 0.3), seen = dim.getPlayers({ location: spot, maxDistance: 48 }).some((q) => distance(q.location, spot) < 2.5 || isWatching(q, spot, 0.3));
  return seen || blockBetween(dim, bed ? center(bed, 1) : p.getHeadLocation(), spot) ? undefined : spot;
}
function repay(p) {
  const [day, times] = stood(p);
  if (day < 0 || day >= dawns) return;
  const spot = times >= BLOOD.stand && nook(p);
  if (spot) p.dimension.spawnItem(new ItemStack(BLOOD.reward), spot).clearVelocity();
  if (spot || times < BLOOD.stand) p.setDynamicProperty(STOOD);
}
// 没有人告诉他有东西，所以它一直躺在那里，不像别的掉落物过几分钟就消失
system.runInterval(() => {
  for (const item of overworld().getEntities({ type: 'minecraft:item' })) {
    const { itemStack } = item.getComponent('minecraft:item');
    if (itemStack.typeId !== BLOOD.reward) continue;
    overworld().spawnItem(itemStack, item.location).clearVelocity();
    item.remove();
  }
}, 2400);

// ---- 掉落 ----
world.afterEvents.entityDie.subscribe(({ deadEntity: mob, damageSource }) => {
  if (mob.typeId === 'minecraft:player') {
    mob.setDynamicProperty(STOOD);
    return;
  }
  if (!mob.isValid || !isNight() || damageSource.damagingEntity?.typeId !== 'minecraft:player' || !mob.matches({ families: ['monster'] })) return;
  const leave = (item, chance) => { if (Math.random() < chance) mob.dimension.spawnItem(new ItemStack(item), mob.location); };
  leave('resurge:moon_debris', CONFIG.debris_chance[moonLevel()]);
  if (eventNow() === 'blood' && mob.matches({ families: ['raged'] })) leave(CRYSTAL, BLOOD.crystal_chance);
});
onLeaderDown((dim, at) => { if (eventNow() === 'blood') dim.spawnItem(new ItemStack(CRYSTAL), at); });

// ---- 这一夜 ----
// 月亮刚升起来，露天的村民一起停下，抬头看着它。正被僵尸追的顾不上
function gaze({ range, seconds }) {
  const dim = overworld(), found = new Map(), { x, y } = moonward();
  const free = (one) => !one.isSleeping && openness(dim, one.getHeadLocation()) === 15 && !dim.getEntities({ families: ['zombie'], location: one.location, maxDistance: 16, closest: 1 }).length;
  for (const p of dim.getPlayers()) for (const one of dim.getEntities({ type: 'minecraft:villager_v2', location: p.location, maxDistance: range })) found.set(one.id, one);
  const crowd = [...found.values()].filter(free);
  if (!crowd.length) return;
  const moon = shift(crowd[0].location, x * 1000, y * 1000, 0);
  stare(crowd, moon, seconds);
  for (const one of crowd) during(one, seconds * 20, () => { // 刚才还在走的，要等停稳了再看，不然会偏开
    const { x: dx, z: dz } = one.getVelocity();
    if (Math.hypot(dx, dz) < 0.02) one.lookAt(moon);
  });
}
// 整夜的药水效果，每种怪物得到什么写在 gifts 里
function bless({ gifts, night_speed: speed = 1 }) {
  for (const mob of overworld().getEntities({ families: ['monster'] })) {
    if (night.blessed.has(mob.id)) continue;
    night.blessed.add(mob.id);
    const kin = Object.keys(gifts).find((family) => mob.matches({ families: [family] })) ?? 'other';
    for (const [name, amplifier] of gifts[kin]) mob.addEffect(name, Math.max(20, (DAWN - world.getTimeOfDay()) / speed), { amplifier, showParticles: false });
  }
}

system.runInterval(() => {
  const time = world.getTimeOfDay(), day = world.getDay(), id = eventOn(day), event = EVENTS[id], before = dawns;
  dawns = time < DAWN ? day : day + 1;
  if (dawns > before) fell(overworld().getEntities({ tags: [WAVE] }));
  for (const p of playersIn(overworld())) repay(p);
  if (night?.day !== day || night.id !== id) {
    if (id && time < DAWN) overworld().setWeather('Clear', DAWN - time); // 下雨就看不见天色了
    night = { day, id, raids: event?.count ? schedule(event, time) : [], gazed: !event?.gaze || time > event.gaze.at, blessed: new Set() };
  }
  if (!id) return;
  if (!night.gazed && time >= event.gaze.at) {
    night.gazed = true;
    gaze(event.gaze);
  }
  if (night.raids.length && time >= night.raids[0]) {
    night.raids.shift();
    if (world.gameRules.doMobSpawning) {
      for (const p of parties().flat()) endure(p);
      attack(event, !night.raids.length);
    }
  }
  if (isNight() && event.gifts) bless(event);
}, 20);
// 天亮时没有加载的，回来时也已经不在了
world.afterEvents.entityLoad.subscribe(({ entity }) => { if (!isNight() && entity.hasTag(WAVE)) entity.remove(); });

// 这样的夜里睡不着，床只能用来设重生点
system.runInterval(() => {
  const id = eventOn(world.getDay());
  if (!id || EVENTS[id].sleep || world.getTimeOfDay() < DUSK || world.getTimeOfDay() >= DAWN) return;
  for (const p of world.getAllPlayers()) if (p.isSleeping) rouse(p);
}, 20);
