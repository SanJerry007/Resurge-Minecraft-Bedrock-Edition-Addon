// 守灵：把祭石嵌进祭坛，打退三波，然后躺在石台上，听见什么都别起来。
// 祭坛是正好九块月石砖铺成的方台。第九块落下的时候，中间那块自己空出一个凹槽，祭石就嵌在里面。
import { ItemStack, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { kindAt } from './core/blocks.js';
import { TONE, motes } from './core/fx.js';
import { alive, fell } from './core/health.js';
import { say } from './core/hud.js';
import { eventOn, isNight, moonLevel } from './core/moon.js';
import { keepOut } from './core/quiet.js';
import { WAVE } from './core/senses.js';
import { center, distance, shift } from './core/space.js';
import { consume } from './items.js';
import { MIDNIGHT, lie, rest, stirs, turnSky } from './lying.js';
import { beaten, raid, scout } from './raid.js';

const V = CONFIG.vigil;
const BRICK = 'resurge:moonstone_bricks', MIDDLE = 'resurge:middle', STONE = 'resurge:ritual_stone';
const LIFE = 'resurge:life', MET = 'resurge:met', RULE = 'resurge:daylight'; // 守过几次灵；上一次遭遇是第几天；停住时间之前，世界让不让时间走
const UP = { x: 0, y: 1, z: 0 };
const vigils = new Map(); // 祭坛的位置 -> 正在守的灵

const key = ({ x, y, z }) => `${x} ${y} ${z}`;
const lives = (p) => p.getDynamicProperty(LIFE) ?? 0;
const any = (list) => list[Math.floor(Math.random() * list.length)];

// ---- 祭坛 ----
const GRID = [-2, -1, 0, 1, 2].flatMap((x) => [-2, -1, 0, 1, 2].map((z) => [x, z])), isInner = ([x, z]) => Math.max(Math.abs(x), Math.abs(z)) < 2;
const isAltar = (dim, c) => GRID.every((d) => (dim.getBlock(shift(c, d[0], 0, d[1]))?.typeId === BRICK) === isInner(d));
const setMiddle = (block, state) => block.setPermutation(block.permutation.withState(MIDDLE, state));

// 多一块、少一块，附近哪块是中间都可能变
function settle({ block: { dimension: dim, location: at } }) {
  for (const [x, z] of GRID) {
    const c = shift(at, x, 0, z), block = dim.getBlock(c), was = block?.typeId === BRICK ? block.permutation.getState(MIDDLE) : 'stone';
    if (was === 'stone') continue;
    const state = isAltar(dim, c) ? 'hollow' : 'none';
    if (state !== was) setMiddle(block, state);
  }
}
// 祭石嵌着，却没有人在守：作罢了，或者世界重新打开过。祭石留在石台上
function giveBack({ block }) {
  if (vigils.has(key(block.location))) return;
  setMiddle(block, 'hollow');
  block.dimension.spawnItem(new ItemStack(STONE), center(block.location, 1.1)).clearVelocity();
}
system.beforeEvents.startup.subscribe(({ blockComponentRegistry: registry }) => {
  registry.registerCustomComponent('resurge:altar', { onPlace: settle, onBreak: settle });
  registry.registerCustomComponent('resurge:altar_stone', { onTick: giveBack }); // 只在嵌着祭石的时候才有
});

// ---- 有人在守，全世界的时间都停着 ----
function holdTime() {
  world.setDynamicProperty(RULE, world.gameRules.doDayLightCycle);
  world.gameRules.doDayLightCycle = false;
}
function releaseTime() {
  world.gameRules.doDayLightCycle = world.getDynamicProperty(RULE);
  world.setDynamicProperty(RULE);
}
world.afterEvents.worldLoad.subscribe(() => { if (world.getDynamicProperty(RULE) !== undefined) releaseTime(); });

// ---- 在场的人，和冲着他们来的 ----
// 放祭石的人排在最前面
function present({ dim, at, keeper }) {
  const party = dim.getPlayers({ location: at, maxDistance: V.range, excludeGameModes: ['Spectator'] }).filter(alive);
  return party.sort((a, b) => (b.id === keeper) - (a.id === keeper));
}
// 祭坛周围这么近的怪物，rule 说是的当场倒下
function sweep({ dim, at }, range, rule) {
  const mobs = ['monster', 'figure'].flatMap((kind) => dim.getEntities({ families: [kind], location: at, maxDistance: range })).filter(rule);
  if (mobs.length) fell(mobs);
}
keepOut((mob) => [...vigils.values()].some(({ dim, at }) => mob.dimension.id === dim.id && distance(mob.location, at) < V.area));

// 石头里的嗡嗡声。pitch 是现在的音高，没有就是静下来了。走远的人听不见，回来再接上
function hum({ at, hums, pitch }, party) {
  for (const [id, sound] of hums) {
    if (pitch && party.some((p) => p.id === id)) sound.setPitch(pitch);
    else {
      sound.stop();
      hums.delete(id);
    }
  }
  if (pitch) for (const p of party) if (!hums.has(p.id)) hums.set(p.id, p.playSound('beacon.ambient', { location: center(at, 1), volume: 1.5, pitch, loopCount: -1 }));
}
// 第 n 次来袭。每次都从一个明显不同的方向来，嗡嗡声每次低一点
function send(v, n) {
  const party = present(v), last = V.waves.length - 1, size = V.size[moonLevel()], [before, now] = v.ways;
  if (!party.length) return undefined;
  const way = scout(party[0], size, { taken: now === undefined ? [] : [now - 0.5, now + 0.5, before ?? now], light: 15 });
  const troop = raid(party, { cast: V.waves[Math.min(n, last)], size, leader: n === last ? any(V.leaders) : undefined, angle: way?.angle, light: 15 });
  if (troop && way) v.ways = [now, way.angle];
  return troop;
}
function* wave(v, n) {
  let troop;
  v.pitch = 0.5 - 0.06 * n;
  for (let i = 0; i < V.wave_seconds * 20 && !(troop && beaten(troop)); i++) {
    if (!troop && i % 100 === 0) troop = send(v, n); // 附近已经挤满了怪物，就等一会儿再来
    yield;
  }
}
// 剩下的一起倒下，石头也不响了
function hush(v) {
  v.pitch = undefined;
  hum(v, []);
  sweep(v, V.area, (mob) => mob.hasTag(WAVE));
}

// ---- 从头到尾 ----
// 放祭石的人在场就只等他，他不在，谁站上来都行。站稳不动就算；一直没人来，返回 undefined
function* invite(v) {
  let who, still = 0;
  for (let i = 0; i < V.wait_seconds * 20; i++) {
    const party = present(v), able = (party[0]?.id === v.keeper ? [party[0]] : party).filter((p) => lives(p) < V.max_uses);
    if (i % 240 === 0) for (const p of able) say(p, '躺下。', 12);
    const p = able.find((q) => !stirs(q, v.bed));
    still = p && p.id === who?.id ? still + 1 : 0;
    who = p;
    if (still >= 15 && i > 40) return p; // 本来就站在上面的，也让他先看见那两个字
    yield;
  }
  return undefined;
}
function* story(v) {
  let tries = 0;
  v.pitch = 0.5;
  yield* turnSky(MIDNIGHT, 100); // 月亮走到石台正上方，不动了
  for (let n = 0; n < V.waves.length; n++) yield* wave(v, n);
  for (;;) {
    hush(v);
    yield* rest(V.silence_seconds * 20);
    const p = yield* invite(v);
    if (p && (yield* lie(p, v.bed, tries++ > 0 || lives(p) > 0, () => hold(p)))) return keep(v, p);
    yield* wave(v, V.waves.length);
  }
}
// 忍住了，先记下来，天亮的时候他走了也算。别处还有人在守，天就还不能亮
function hold(p) {
  p.setDynamicProperty(LIFE, lives(p) + 1);
  return vigils.size === 1;
}
function keep(v, p) {
  if (p.isValid) p.triggerEvent(`resurge:life_${lives(p)}`);
  setMiddle(v.dim.getBlock(v.at), 'hollow');
}

function begin(p, block) {
  const { dimension: dim, location: at } = block;
  if (dim.id !== 'minecraft:overworld' || !isNight() || eventOn(world.getDay()) || world.getDifficulty() === 'Peaceful' || lives(p) >= V.max_uses) return;
  if (block.permutation.getState(MIDDLE) === 'stone' || !isAltar(dim, at)) return;
  if (!GRID.filter(isInner).every(([x, z]) => kindAt(dim, shift(at, x, 1, z)).open) || dim.getBlockFromRay(center(at, 1.2), UP, { maxDistance: 384 })) return; // 台子上要空着，躺下要看得见天
  consume(p);
  setMiddle(block, 'stone');
  dim.playSound('block.end_portal_frame.fill', center(at, 1), { pitch: 0.6 });
  motes(dim, center(at, 1.1), TONE.ash, 14, 0.5);
  dim.setWeather('Clear', 12000);
  if (!vigils.size) holdTime();
  const v = { dim, at, bed: center(at, 1), keeper: p.id, hums: new Map(), ways: [], alone: 0 };
  v.story = story(v);
  vigils.set(key(at), v);
}
world.beforeEvents.playerInteractWithBlock.subscribe(({ player, block, itemStack, isFirstEvent }) => {
  if (isFirstEvent && itemStack?.typeId === STONE) system.run(() => begin(player, block));
});

function end(v) {
  v.story.return();
  hush(v);
  vigils.delete(key(v.at));
  if (!vigils.size) releaseTime();
}
// 每秒看一眼。返回还守不守得下去
function tend(v) {
  const party = present(v), block = v.dim.getBlock(v.at), day = world.getDay();
  v.alone = party.length ? 0 : v.alone + 1;
  if (v.alone >= V.alone_seconds || block && block.permutation.getState(MIDDLE) !== 'stone') return false;
  for (const p of party) {
    p.stopMusic();
    if (p.getDynamicProperty(MET) !== day) p.setDynamicProperty(MET, day); // 守灵的时候没有遭遇
  }
  hum(v, party);
  if (!v.pitch) sweep(v, V.clear, (mob) => !mob.nameTag || mob.typeId === 'resurge:figure'); // 起了名字的是有人养着的。死后站起来的那个人也有名字，他不算
  return true;
}
system.runInterval(() => {
  for (const v of vigils.values()) if (system.currentTick % 20 === 0 && !tend(v) || v.story.next().done) end(v);
});
world.afterEvents.entityDie.subscribe(({ deadEntity: p }) => {
  for (const v of vigils.values()) if (p.dimension.id === v.dim.id && distance(p.location, v.at) <= V.range && !present(v).length) end(v);
}, { entityTypes: ['minecraft:player'] });
