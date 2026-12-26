// 墓地：坟里的亡灵夜里听见有人走近，就从土里爬出来，站定了先看着吵醒他的人。每座坟只醒一次，碑上写着里面是谁。
// 坟土上压着挖不动的东西，他就出不来，只在底下敲；坟上有光照着，走近也不醒；新月叫不醒。有的碑上写的是看碑的人，里面是空的。
import { BlockVolume, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { kindAt } from './core/blocks.js';
import { TONE, motes } from './core/fx.js';
import { say } from './core/hud.js';
import { during, lying } from './core/mind.js';
import { isNight, moonLevel } from './core/moon.js';
import { playersIn } from './core/senses.js';
import { above, between, center, shift } from './core/space.js';
import { hold } from './core/walker.js';
import { localKind } from './raid.js';

const G = CONFIG.grave, SOFT = CONFIG.tiers.normal.max_hardness;
const STONE = 'resurge:gravestone', ASLEEP = 'resurge:asleep', SOIL = 'minecraft:coarse_dirt';
const FRONT = { north: [0, -1], south: [0, 1], west: [-1, 0], east: [1, 0] };
const HEIGHT = 1.95; // 一个人高，从这么深的地方升上来
const waking = new Set(); // 正在醒的坟

// 碑前两格是坟土
const soilOf = (at, stone) => {
  const [x, z] = FRONT[stone.getState('minecraft:cardinal_direction')];
  return [1, 2].map((i) => shift(at, x * i, -1, z * i));
};
// 同一个地方埋的总是同一位
const whoIn = ({ x, y, z }) => G.stones[((Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0) % G.stones.length];
const isSoft = (dim, c) => { const kind = kindAt(dim, c); return kind.open || kind.dig?.hardness <= SOFT; };

function inscription({ text }, reader) {
  const board = world.scoreboard.getObjective('death_count'), deaths = reader.scoreboardIdentity && board?.getScore(reader.scoreboardIdentity);
  return text.replace('{name}', reader.name).replace('{deaths}', `${deaths ?? 0}`);
}

// 从土里一点点升上来，脸朝着吵醒他的人。还没出来的时候打不着他，他也打不着人
function climb(mob, to, by) {
  const eyes = () => (by?.isValid ? by.getHeadLocation() : undefined);
  lying.add(mob.id);
  during(mob, G.rise_ticks, (n) => {
    mob.teleport(above(to, HEIGHT * (n / G.rise_ticks - 1)), { facingLocation: eyes() });
    if (n % 5 === 0) motes(mob.dimension, above(to, 0.3), TONE.dust, 4, 0.5);
  }, () => {
    lying.delete(mob.id);
    during(mob, G.stare_ticks, () => {
      hold(mob, 4);
      if (by?.isValid) mob.lookAt(by.getHeadLocation());
    });
  });
}

function rise(dim, soil, mobs, by) {
  if (world.gameRules.mobGriefing) for (const c of soil) {
    for (const { x, y, z } of [shift(c, 0, 1, 0), c]) if (!kindAt(dim, { x, y, z }).open) dim.runCommand(`setblock ${x} ${y} ${z} air destroy`);
  }
  const spots = soil.map((c) => center(c, kindAt(dim, c).open ? 0 : 1)); // 土没了就站在坑里
  mobs.forEach(({ type, event, gear = {} }, i) => {
    const to = between(spots[0], spots.at(-1), mobs.length > 1 ? i / (mobs.length - 1) : 0.5);
    const mob = dim.spawnEntity(localKind(dim, type, to), above(to, -HEIGHT), event ? { spawnEvent: event } : undefined);
    for (const [slot, item] of Object.entries(gear)) mob.runCommand(`replaceitem entity @s ${slot} 0 ${item}`);
    climb(mob, to, by);
  });
  dim.runCommand(`loot spawn ${spots[0].x} ${spots[0].y + 1} ${spots[0].z} loot "blocks/grave"`);
}

// stone 是墓碑的方块状态，墓碑可能已经被挖走了。by 是吵醒他的人
function wake(dim, at, stone, by) {
  const key = `${dim.id} ${at.x} ${at.y} ${at.z}`, soil = soilOf(at, stone), { mobs } = whoIn(at), { x, y, z } = soil[0];
  if (waking.has(key) || !mobs.length) return;
  waking.add(key);
  for (let t = 1; t < G.warn_ticks; t += 5) system.runTimeout(() => {
    for (const c of soil) motes(dim, center(c, 1.1), TONE.dust, 4, 0.4);
    dim.playSound(t % 3 ? 'dig.gravel' : 'mob.zombie.woodbreak', soil[0], { pitch: 0.6, volume: 0.7 });
    dim.runCommand(`camerashake add @a[x=${x},y=${y},z=${z},r=${G.range}] 0.06 0.3 positional`);
  }, t);
  system.runTimeout(() => {
    waking.delete(key);
    const block = dim.getBlock(at), out = soil.filter((c) => isSoft(dim, c) && isSoft(dim, shift(c, 0, 1, 0)));
    if (!block || !out.length) return; // 被压住了，只能在底下敲
    if (block.typeId === STONE) block.setPermutation(stone.withState(ASLEEP, false));
    rise(dim, out, mobs, by);
  }, G.warn_ticks);
}

function listen({ block: { permutation: stone, dimension: dim, location: at } }) {
  if (!stone.getState(ASLEEP) || !isNight() || Math.random() >= G.chance[moonLevel()]) return;
  const [by] = playersIn(dim, { location: at, maxDistance: G.range, closest: 1 });
  if (!by || dim.getLightLevel(shift(soilOf(at, stone)[0], 0, 1, 0)) > G.light) return;
  if (dim.getEntities({ families: ['undead'], location: at, maxDistance: 24 }).length < G.crowd[moonLevel()]) wake(dim, at, stone, by);
}

// 动了墓碑或者坟土，里面的马上醒。新月叫不醒，只留下陪葬品
function disturb(dim, at, stone, by) {
  if (!stone.getState(ASLEEP) || !whoIn(at).mobs.length) return;
  if (moonLevel()) return wake(dim, at, stone, by);
  const block = dim.getBlock(at);
  if (block?.typeId === STONE) block.setPermutation(stone.withState(ASLEEP, false));
  rise(dim, soilOf(at, stone), []);
}

system.beforeEvents.startup.subscribe(({ blockComponentRegistry: registry }) => registry.registerCustomComponent(STONE, {
  onTick: listen,
  onBreak: ({ block, brokenBlockPermutation, entitySource }) => disturb(block.dimension, block.location, brokenBlockPermutation, entitySource),
  onPlayerInteract: ({ block, player }) => say(player, inscription(whoIn(block.location), player)),
}));

world.afterEvents.playerBreakBlock.subscribe(({ block, brokenBlockPermutation, player }) => {
  if (brokenBlockPermutation.type.id !== SOIL) return;
  const { dimension: dim, location: at } = block;
  for (const [x, z] of Object.values(FRONT)) for (const i of [1, 2]) {
    const c = shift(at, x * i, 1, z * i), stone = dim.getBlock(c);
    if (stone?.typeId === STONE && soilOf(c, stone.permutation).some((s) => s.x === at.x && s.z === at.z)) disturb(dim, c, stone.permutation, player);
  }
});

// 开箱子的动静，附近的坟全听得见
world.afterEvents.playerInteractWithBlock.subscribe(({ block, isFirstEvent, player }) => {
  if (!isFirstEvent || !moonLevel() || !block.isValid || !block.getComponent('minecraft:inventory')) return;
  const { dimension: dim, location: at } = block, near = new BlockVolume(shift(at, -G.noise, -4, -G.noise), shift(at, G.noise, 4, G.noise));
  for (const c of dim.getBlocks(near, { includeTypes: [STONE] }, true).getBlockLocationIterator()) {
    const stone = dim.getBlock(c)?.permutation;
    if (stone?.getState(ASLEEP)) system.runTimeout(() => wake(dim, c, stone, player), 1 + Math.floor(Math.random() * 40));
  }
});
