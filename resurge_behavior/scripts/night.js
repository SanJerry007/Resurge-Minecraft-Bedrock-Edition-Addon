// 夜晚导演：每种月相有自己的主角。黄昏给预兆，夜里分几波来袭，黎明奖励撑过来的人。
import { ItemStack, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { darkSpots, groundAt } from './core/ground.js';
import { beforeHurt, healthOf } from './core/health.js';
import { march } from './core/march.js';
import { PHASES, awakeOn, moonLevel, phaseOn } from './core/moon.js';
import { WAVE, playersIn } from './core/senses.js';
import { above, around, center, distance } from './core/space.js';
import { isFighting } from './mobs/moonitar.js';
import { infest } from './mobs/silverfish.js';

const N = CONFIG.night;
const FLYING = ['minecraft:phantom'];
const SEA = 'minecraft:drowned'; // 从水里来的都是溺尸
const NEAR = 48; // 这个距离内的玩家算作一伙，合并成一次来袭
const RETINUE = 3; // 一个方向至少来几只。再挤，最后一波的头领也会到
// 同一种怪物在不同群系换成当地的样子：群系标签 -> 换成谁
const LOCAL = {
  'minecraft:zombie': { frozen: 'minecraft:frostbite', cold: 'minecraft:frostbite', desert: 'minecraft:husk' },
  'minecraft:skeleton': { frozen: 'minecraft:stray', cold: 'minecraft:stray', swamp: 'minecraft:bogged', mangrove_swamp: 'minecraft:bogged', desert: 'minecraft:parched' },
};

const records = new Map(); // 玩家 id -> { waves: 撑过的波数, kills }
const recordOf = (p) => records.get(p.id) ?? records.set(p.id, { waves: 0, kills: 0 }).get(p.id);
let night; // { day, omen, wave }

const overworld = () => world.getDimension('overworld');
// 藏在很深的地下时不算，那里归蠹虫管
const exposed = (p) => {
  const ground = groundAt(p.dimension, Math.floor(p.location.x), Math.floor(p.location.z));
  return !ground || ground.y - p.location.y < N.max_depth;
};

function omen(star, phase) {
  for (const p of playersIn(overworld())) {
    p.onScreenDisplay.setTitle(`${star.color}${star.name}`, { subtitle: `§7今晚${PHASES[phase]}`, fadeInDuration: 20, stayDuration: 70, fadeOutDuration: 30 });
    p.sendMessage(`§7${star.hint}`);
    p.playSound(star.sound, { pitch: 0.6, volume: 1 });
  }
}

function pick(mobs) {
  let roll = Math.random() * mobs.reduce((sum, [, weight]) => sum + weight, 0);
  return mobs.find(([, weight]) => (roll -= weight) < 0)[0];
}

export function localKind(dim, type, at) {
  const kinds = LOCAL[type], tags = kinds ? dim.getBiome(at)?.getTags() ?? [] : [];
  return kinds?.[tags.find((t) => kinds[t])] ?? type;
}

// 挑一个落脚点最多的方向，避开水面和已经选过的方向
function approach(target, count, taken) {
  const turn = Math.random() * Math.PI * 2, [min, max] = N.distance;
  let best;
  // 先找陆地，四面都是水才从水里来
  for (let i = 0; i < 16 && !(i > 7 && best?.spots.length > count / 2); i++) {
    const angle = turn + i * Math.PI / 4;
    if (taken.some((a) => Math.cos(a - angle) > 0.5)) continue;
    const spots = darkSpots(target.dimension, target.location, angle, min + Math.random() * (max - min), count, i > 7);
    if (!best || spots.length > best.spots.length) best = { angle, spots };
    if (spots.length === count) break;
  }
  return best;
}

// 头领。骑着东西来的，骑手才是头领
const CAPTAIN = 'resurge:captain';
function captain(dim, who, at) {
  const mount = dim.spawnEntity(who.type, at, who.event ? { spawnEvent: who.event } : undefined);
  let lead = mount;
  if (who.rider) {
    lead = who.rider_event ? dim.spawnEntity(who.rider, at, { spawnEvent: who.rider_event }) : dim.spawnEntity(localKind(dim, who.rider, at), at);
    mount.getComponent('minecraft:rideable').addRider(lead);
  }
  for (const [slot, item] of Object.entries(who.gear ?? {})) lead.runCommand(`replaceitem entity @s ${slot} 0 ${item}`);
  lead.addTag(CAPTAIN);
  lead.addTag(WAVE);
  return mount;
}

// 从一个方向来的一队，captains 是跟着来的头领
function arrive(star, target, spots, captains) {
  const dim = target.dimension, mobs = [];
  for (const spot of spots) {
    if (distance(spot, target.location) < N.distance[0] / 2) continue; // 你自己走过去了
    const at = center(spot), who = captains.pop();
    if (who) {
      const mob = captain(dim, who, at);
      if (!who.alone) mobs.push(mob);
      continue;
    }
    const type = pick(star.mobs), flying = FLYING.includes(type);
    if (flying) dim.spawnEntity(type, above(at, 20));
    else mobs.push(dim.spawnEntity(spot.sea ? SEA : localKind(dim, type, spot), at));
  }
  for (const mob of mobs) mob.addTag(WAVE);
  // 僵尸族自己会组队赶路，骷髅的射程够远，水里的自己会游
  const walkers = mobs.filter((m) => !(m.typeId in CONFIG.mobs) && m.typeId !== 'minecraft:skeleton' && !m.isInWater);
  if (walkers.length) march(walkers, target);
}

// 最后一波，报上头领的名字
function herald(star, boss, party) {
  for (const p of party) p.onScreenDisplay.setTitle(`${star.color}${boss.mobs.map((who) => who.name).join('、')}`, { subtitle: `§7${boss.hint}`, fadeInDuration: 10, stayDuration: 60, fadeOutDuration: 20 });
}

function attack(star, level, last) {
  const dim = overworld(), everyone = playersIn(dim).filter((p) => !isFighting(p)), waiting = everyone.filter(exposed);
  for (const p of everyone) if (!waiting.includes(p) && infest(p, N.wave_size[level])) recordOf(p).waves++;
  const parties = [];
  while (waiting.length) {
    const party = [waiting.shift()];
    for (let i = waiting.length - 1; i >= 0; i--) if (distance(waiting[i].location, party[0].location) < NEAR) party.push(...waiting.splice(i, 1));
    parties.push(party);
  }
  const share = Math.ceil((N.world_cap - dim.getEntities({ families: ['monster'] }).length) / parties.length); // 剩下的名额各伙人平分
  for (const party of parties) {
    const [lead] = party, room = N.mob_cap - dim.getEntities({ families: ['monster'], location: lead.location, maxDistance: 64 }).length;
    for (const p of party) recordOf(p).waves++;
    const count = Math.max(last ? RETINUE : 0, Math.min(Math.round(N.wave_size[level] * (1 + N.extra_player * (party.length - 1))), room, share));
    const sides = Math.min(N.sides[level], Math.ceil(count / RETINUE)), taken = [];
    for (let i = 0; i < sides; i++) {
      const { angle, spots } = approach(lead, Math.ceil(count / sides), taken), boss = last && !i && (spots[0]?.sea ? N.sea_last : star.last);
      const captains = boss ? boss.mobs.flatMap((who) => Array(Math.round(who.count * (1 + N.extra_player * (party.length - 1)))).fill(who)) : [];
      if (boss) herald(star, boss, party);
      taken.push(angle);
      const horn = around(lead.location, angle, 16);
      system.runTimeout(() => { dim.playSound('raid.horn', horn, { volume: 4, pitch: 0.8 }); }, 1 + i * 15); // 号角从来的方向传来
      system.runTimeout(() => { if (lead.isValid) arrive(star, party[i % party.length], spots, captains); }, N.warn_seconds * 20 + i * 15);
    }
  }
}

// 立刻来一波，last 为真时带上头领。今晚没有主角时返回 false
export function wave(last) {
  const star = N.stars[world.getMoonPhase()];
  if (star.mobs) attack(star, Math.max(1, moonLevel()), last);
  return !!star.mobs;
}

function dawn(star, level) {
  for (const p of world.getAllPlayers()) {
    const { waves, kills } = records.get(p.id) ?? {};
    if (!waves) continue;
    const box = p.getComponent('minecraft:inventory').container;
    const gifts = [['resurge:moon_debris', Math.ceil(N.reward_debris[level] * waves / N.waves.length)]];
    if (level >= N.gift_level && waves === N.waves.length) gifts.push(['resurge:moon_gift', 1]);
    for (const [type, amount] of gifts) {
      const rest = amount && box.addItem(new ItemStack(type, amount));
      if (rest) p.dimension.spawnItem(rest, p.location);
    }
    p.sendMessage(`§e天亮了。你撑过了 ${waves} 波${star.name}，击败 ${kills} 只怪物。`);
    p.playSound('random.levelup');
  }
}

// 哪一天夜里的主角
export const starOn = (day) => (day ? N.stars[phaseOn(day)] : N.first_night);
export const tonight = () => starOn(world.getDay());

system.runInterval(() => {
  const time = world.getTimeOfDay(), day = world.getDay(), phase = world.getMoonPhase(), star = tonight(), level = moonLevel();
  if (night?.day !== day) {
    // 中途进服或重启，已经过去的波次不补
    night = { day, omen: time > N.omen_time + 200, wave: N.waves.filter((t) => t < time - 100).length, dawn: time > N.dawn_time };
    records.clear();
  }
  if (world.getDifficulty() === 'Peaceful' || !world.gameRules.doMobSpawning) return;
  if (!night.omen && time >= N.omen_time) {
    night.omen = true;
    omen(star, phase);
  }
  if (star.mobs && night.wave < N.waves.length && time >= N.waves[night.wave]) {
    night.wave++;
    attack(star, level, night.wave === N.waves.length && awakeOn(day)); // 月亮没醒透，头领就不来
  }
  if (!night.dawn && time >= N.dawn_time) {
    night.dawn = true;
    if (star.mobs) dawn(star, level);
  }
}, 20);

// 头领挨到致命一击就算打赢了，哪怕它还有第二条命
beforeHurt(({ hurtEntity: mob }) => {
  if (!mob.hasTag(CAPTAIN) || healthOf(mob).currentValue > 0) return;
  const { dimension, location } = mob;
  system.run(() => {
    if (mob.isValid && !mob.removeTag(CAPTAIN)) return; // 同一刻挨了两下，只算一次
    dimension.spawnItem(new ItemStack('resurge:moon_debris', N.captain_debris), location);
  });
});

// 死过一次，这一夜就从头算
world.afterEvents.entityDie.subscribe(({ deadEntity, damageSource }) => {
  if (deadEntity.typeId === 'minecraft:player') records.delete(deadEntity.id);
  else if (records.has(damageSource.damagingEntity?.id) && deadEntity.isValid && deadEntity.matches({ families: ['monster'] })) recordOf(damageSource.damagingEntity).kills++;
});

// 月亮太亮的夜晚睡不着，床只能用来设重生点
system.runInterval(() => {
  if (moonLevel() < N.awake_level || world.getTimeOfDay() < N.omen_time) return; // 白天雷雨时照常能睡
  for (const p of world.getAllPlayers()) if (p.isSleeping) {
    p.teleport(p.location);
    p.onScreenDisplay.setActionBar('§7月光太亮，睡不着。重生点已经设好');
  }
}, 20);
