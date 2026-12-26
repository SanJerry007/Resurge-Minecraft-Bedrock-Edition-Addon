// 月亮活动的一夜：天色和月亮换上活动的颜色，怪物跟着变。哪一夜有活动、怪物因此变得多聪明，写在 core/moon.js 里。
//   血月 所有怪物都疯了，夜里来袭几次，每次的方向和成员都是随机的
//   魂月 谁都不会只死一次。你杀死的怪物，后半夜会在倒下的地方再站起来
//   金月 有些怪物镀了金，更硬，身上也带着更多东西
import { ItemStack, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { COLOR, sparkle } from './core/fx.js';
import { alive, healthOf } from './core/health.js';
import { say } from './core/hud.js';
import { eventNow, eventOn, isNight, moonLevel } from './core/moon.js';
import { severed, spend } from './core/second_life.js';
import { WAVE } from './core/senses.js';
import { above, shift } from './core/space.js';
import { infest } from './mobs/silverfish.js';
import { depthOf, parties, pick, raid } from './raid.js';

const { events: EVENTS, hum: HUM, dusk: DUSK, dawn: DAWN } = CONFIG.moon, { blood: BLOOD, soul: SOUL, gold: GOLD } = EVENTS;
const overworld = () => world.getDimension('overworld');
const COMMON = { families: ['monster'], excludeFamilies: ['moonitar', 'wither', 'warden', 'guardian_elder'] }; // 首领不会再站起来，也不会镀金
let night; // { day, id, sounds: 还没响的 [时间, 哪一声], raids: 还没来的几次来袭的时间, stood: 玩家 id -> 撑过几次, fallen: 倒下的怪物, dawn }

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

// ---- 魂月：倒下的还会站起来。断生之刃了结的不会，倒下的地方有光照着也不会 ----
world.afterEvents.entityDie.subscribe(({ deadEntity: mob, damageSource }) => {
  if (mob.typeId === 'minecraft:player') { night?.stood.delete(mob.id); return; }
  if (!mob.isValid || !isNight() || damageSource.damagingEntity?.typeId !== 'minecraft:player' || !mob.matches({ families: ['monster'] })) return;
  const id = eventNow(), { dimension: dim, location: at, typeId: type } = mob;
  if (id === 'soul' && dim.id === 'minecraft:overworld' && night?.rise && night.fallen.length < SOUL.fallen_max && mob.matches(COMMON) && !severed(damageSource)) night.fallen.push({ type, at });
  const gold = mob.hasTag(GILDED);
  if (gold) for (let i = 0; i < GOLD.bonus; i++) for (const item of world.getLootTableManager().generateLootFromEntity(mob) ?? []) dim.spawnItem(item, at);
  if (gold || Math.random() < CONFIG.debris_chance[moonLevel()]) dim.spawnItem(new ItemStack('resurge:moon_debris', gold ? GOLD.debris : 1), at);
});
const RISEN = 'resurge:risen'; // 站起来的，身上一直飘着魂火
function rise() {
  const dim = overworld();
  night.fallen.splice(0).forEach(({ type, at }, i) => system.runTimeout(() => {
    if (!dim.isChunkLoaded(at) || dim.getLightLevel(at) > SOUL.light) return;
    const mob = dim.spawnEntity(type, at);
    mob.addTag(WAVE);
    mob.addTag(RISEN);
    spend(mob);
    sparkle(dim, above(at, 1), COLOR.soul, 24, 0.8);
    dim.playSound('mob.warden.emerge', at, { pitch: 1.6, volume: 0.6 });
  }, i * 6));
}

// ---- 血月：每只怪物都沾上月光，得到整夜的药水效果，身上的旋涡就是记号 ----
function bless() {
  for (const mob of overworld().getEntities({ families: ['monster'], excludeFamilies: ['moonitar'] })) {
    if (night.blessed.has(mob.id)) continue;
    night.blessed.add(mob.id);
    const kin = Object.keys(BLOOD.gifts).find((family) => mob.matches({ families: [family] })) ?? 'other';
    for (const [name, amplifier] of BLOOD.gifts[kin]) mob.addEffect(name, Math.max(20, DAWN - world.getTimeOfDay()), { amplifier });
  }
}

// ---- 金月：镀金的怪物 ----
const GILDED = 'resurge:gilded';
world.afterEvents.entitySpawn.subscribe(({ entity: mob, cause }) => {
  if (cause !== 'Spawned' || eventNow() !== 'gold' || !mob.isValid || mob.dimension.id !== 'minecraft:overworld' || !mob.matches(COMMON)) return;
  if (Math.random() >= (GOLD.gilded[mob.typeId] ?? GOLD.gilded.other)) return;
  mob.addTag(GILDED);
  for (const [name, amplifier] of GOLD.effects) mob.addEffect(name, 20000, { amplifier, showParticles: false });
  system.run(() => { if (alive(mob)) healthOf(mob).resetToMaxValue(); });
});

// ---- 这一夜的进程 ----
// 活动那天有两声：下午一声低鸣，月亮升起时东边传来一声
function hear([sound, pitch, volume]) {
  for (const p of overworld().getPlayers()) p.playSound(sound, { location: shift(p.location, 12, 4, 0), pitch, volume });
}
function dawn() {
  // 没打倒的不会留到白天，走的时候什么也不留下
  overworld().getEntities({ tags: [WAVE] }).forEach((mob, i) => system.runTimeout(() => {
    if (!mob.isValid) return;
    sparkle(mob.dimension, above(mob.location, 1), COLOR[night.id], 12, 0.6);
    mob.remove();
  }, 1 + i * 3));
  for (const p of world.getAllPlayers()) {
    if (night.id !== 'blood' || (night.stood.get(p.id) ?? 0) < BLOOD.stand) continue;
    p.dimension.spawnItem(new ItemStack(BLOOD.reward), above(p.location, 2));
    p.playSound('random.levelup', { pitch: 0.7 });
  }
}
system.runInterval(() => {
  const time = world.getTimeOfDay(), day = world.getDay(), id = eventOn(day);
  if (night?.day !== day || night.id !== id) {
    if (id && time < DAWN) overworld().setWeather('Clear', DAWN - time); // 下雨就看不见月亮了
    night = { day, id, sounds: id ? [[HUM, 'hum'], [DUSK, 'call']].filter(([t]) => t > time) : [], raids: id && EVENTS[id].count ? schedule(EVENTS[id], time) : [], stood: new Map(), fallen: [], blessed: new Set(), dawn: time >= DAWN, rise: id === 'soul' && time < SOUL.rise };
  }
  if (!id) return;
  while (night.sounds.length && time >= night.sounds[0][0]) hear(EVENTS[id][night.sounds.shift()[1]]);
  const come = world.gameRules.doMobSpawning;
  if (night.raids.length && time >= night.raids[0]) {
    night.raids.shift();
    if (come) attack(EVENTS[id], !night.raids.length);
  }
  if (night.rise && time >= SOUL.rise) {
    night.rise = false;
    if (come) rise();
  }
  if (!night.dawn && time >= DAWN) {
    night.dawn = true;
    dawn();
  }
  if (!isNight()) return;
  const dim = overworld();
  if (id === 'blood') bless();
  if (id === 'soul') {
    for (const { at } of night.fallen) if (dim.isChunkLoaded(at)) sparkle(dim, above(at, 0.3), COLOR.soul, 2, 0.3); // 还没走的魂
    for (const mob of dim.getEntities({ tags: [RISEN] })) sparkle(dim, above(mob.location, 1), COLOR.soul, 3, 0.6);
  }
  if (id === 'gold') for (const mob of dim.getEntities({ tags: [GILDED] })) sparkle(dim, above(mob.location, 1), COLOR.gold, 3, 0.6);
}, 20);

// 活动的夜里睡不着，床只能用来设重生点。提示用游戏自己的那句“周围有怪物在游荡”
system.runInterval(() => {
  const id = eventOn(world.getDay());
  if (!id || EVENTS[id].sleep || world.getTimeOfDay() < DUSK) return;
  for (const p of world.getAllPlayers()) if (p.isSleeping) {
    p.teleport(p.location);
    say(p, { translate: 'tile.bed.notSafe' });
  }
}, 20);
