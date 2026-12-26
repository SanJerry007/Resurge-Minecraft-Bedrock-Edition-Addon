// 月亮活动的一夜。哪一夜有活动、怪物因此变得多聪明，写在 core/moon.js 里；这里是它们共用的部分和血月。
//   血月 所有怪物都更凶，夜里来袭几次，每次的方向和成员都是随机的。天亮的那一刻，没打倒的一起倒下
import { ItemStack, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { fell } from './core/health.js';
import { rouse } from './core/hud.js';
import { eventOn, isNight, moonLevel } from './core/moon.js';
import { WAVE } from './core/senses.js';
import { infest } from './mobs/silverfish.js';
import { depthOf, parties, pick, raid } from './raid.js';

const { events: EVENTS, dusk: DUSK, dawn: DAWN } = CONFIG.moon, { blood: BLOOD } = EVENTS;
const overworld = () => world.getDimension('overworld');
let night; // { day, id, raids: 还没来的几次来袭的时间, stood: 玩家 id -> 撑过几次, blessed: 得到加强的怪物 id, dawn: 天亮过了 }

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
    for (const p of party) night.stood.set(p.id, (night.stood.get(p.id) ?? 0) + 1);
    for (const p of deep) infest(p, size);
    if (open.length) raid(open, { cast: mix(cast, kinds), size, sides, leader: last ? leaders[Math.floor(Math.random() * leaders.length)] : undefined, share: 1 / groups.length });
  }
}
// 指令用：现在就来一次
export const strike = (last) => attack(BLOOD, last);

world.afterEvents.entityDie.subscribe(({ deadEntity: mob, damageSource }) => {
  if (mob.typeId === 'minecraft:player') { night?.stood.delete(mob.id); return; }
  if (!mob.isValid || !isNight() || damageSource.damagingEntity?.typeId !== 'minecraft:player' || !mob.matches({ families: ['monster'] })) return;
  if (Math.random() < CONFIG.debris_chance[moonLevel()]) mob.dimension.spawnItem(new ItemStack('resurge:moon_debris'), mob.location);
});

// 整夜的药水效果，每种怪物得到什么写在 gifts 里
function bless({ gifts }) {
  for (const mob of overworld().getEntities({ families: ['monster'] })) {
    if (night.blessed.has(mob.id)) continue;
    night.blessed.add(mob.id);
    const kin = Object.keys(gifts).find((family) => mob.matches({ families: [family] })) ?? 'other';
    for (const [name, amplifier] of gifts[kin]) mob.addEffect(name, Math.max(20, DAWN - world.getTimeOfDay()), { amplifier, showParticles: false });
  }
}

function dawn() {
  fell(overworld().getEntities({ tags: [WAVE] }));
  if (night.id !== 'blood') return;
  for (const p of world.getAllPlayers()) if ((night.stood.get(p.id) ?? 0) >= BLOOD.stand) p.dimension.spawnItem(new ItemStack(BLOOD.reward), p.location);
}
system.runInterval(() => {
  const time = world.getTimeOfDay(), day = world.getDay(), id = eventOn(day);
  if (night?.day !== day || night.id !== id) {
    if (id && time < DAWN) overworld().setWeather('Clear', DAWN - time); // 下雨就看不见月亮了
    night = { day, id, raids: id && EVENTS[id].count ? schedule(EVENTS[id], time) : [], stood: new Map(), blessed: new Set(), dawn: time >= DAWN };
  }
  if (!id) return;
  if (night.raids.length && time >= night.raids[0]) {
    night.raids.shift();
    if (world.gameRules.doMobSpawning) attack(EVENTS[id], !night.raids.length);
  }
  if (!night.dawn && time >= DAWN) {
    night.dawn = true;
    dawn();
  }
  if (isNight() && EVENTS[id].gifts) bless(EVENTS[id]);
}, 20);

// 这样的夜里睡不着，床只能用来设重生点
system.runInterval(() => {
  const id = eventOn(world.getDay());
  if (!id || EVENTS[id].sleep || world.getTimeOfDay() < DUSK) return;
  for (const p of world.getAllPlayers()) if (p.isSleeping) rouse(p);
}, 20);
