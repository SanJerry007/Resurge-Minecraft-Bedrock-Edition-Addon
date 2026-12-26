// 墓地：坟里的亡灵夜里听见有人走近，就从土里爬出来。每座坟只醒一次，碑上写着里面是谁。
// 坟土上压着挖不动的东西，他就出不来；坟上有光照着，走近也不醒；新月叫不醒，魂月一走近就醒。
import { BlockVolume, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { kindAt } from './core/blocks.js';
import { COLOR, sparkle } from './core/fx.js';
import { say } from './core/hud.js';
import { eventNow, moonLevel } from './core/moon.js';
import { playersIn } from './core/senses.js';
import { center, shift } from './core/space.js';
import { localKind } from './raid.js';

const G = CONFIG.grave, SOFT = CONFIG.tiers.normal.max_hardness;
const STONE = 'resurge:gravestone', ASLEEP = 'resurge:asleep', SOIL = 'minecraft:coarse_dirt';
const FRONT = { north: [0, -1], south: [0, 1], west: [-1, 0], east: [1, 0] };
const waking = new Set(); // 正在醒的坟

// 碑前两格是坟土
const soilOf = (at, stone) => {
  const [x, z] = FRONT[stone.getState('minecraft:cardinal_direction')];
  return [1, 2].map((i) => shift(at, x * i, -1, z * i));
};
// 同一个地方埋的总是同一位
const whoIn = ({ x, y, z }) => G.stones[((Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0) % G.stones.length];
const isSoft = (dim, c) => { const kind = kindAt(dim, c); return kind.open || kind.dig?.hardness <= SOFT; };

function rise(dim, soil, { mobs, loot = 'blocks/grave' }) {
  const spots = soil.map(center);
  for (const c of soil) {
    if (!world.gameRules.mobGriefing) break;
    for (const { x, y, z } of [shift(c, 0, 1, 0), c]) if (!kindAt(dim, { x, y, z }).open) dim.runCommand(`setblock ${x} ${y} ${z} air destroy`);
  }
  for (const at of spots) if (!kindAt(dim, { x: Math.floor(at.x), y: at.y, z: Math.floor(at.z) }).open) at.y++;
  mobs.forEach(({ type, event, gear = {} }, i) => {
    const at = spots[i % spots.length], mob = dim.spawnEntity(localKind(dim, type, at), at, event ? { spawnEvent: event } : undefined);
    for (const [slot, item] of Object.entries(gear)) mob.runCommand(`replaceitem entity @s ${slot} 0 ${item}`);
  });
  dim.runCommand(`loot spawn ${spots[0].x} ${spots[0].y + 1} ${spots[0].z} loot "${loot}"`);
}

// stone 是墓碑的方块状态，墓碑可能已经被挖走了
function wake(dim, at, stone) {
  const key = `${dim.id} ${at.x} ${at.y} ${at.z}`, soil = soilOf(at, stone);
  if (waking.has(key)) return;
  waking.add(key);
  for (let t = 1; t < G.warn_ticks; t += 5) system.runTimeout(() => {
    for (const c of soil) sparkle(dim, center(c, 1.1), COLOR.dust, 4, 0.4);
    dim.playSound(t % 3 ? 'dig.gravel' : 'mob.zombie.woodbreak', soil[0], { pitch: 0.6, volume: 0.7 });
  }, t);
  system.runTimeout(() => {
    waking.delete(key);
    const block = dim.getBlock(at), out = soil.filter((c) => isSoft(dim, c) && isSoft(dim, shift(c, 0, 1, 0)));
    if (!block || !out.length) return; // 被压住了，只能在底下敲
    if (block.typeId === STONE) block.setPermutation(stone.withState(ASLEEP, false));
    rise(dim, out, whoIn(at));
  }, G.warn_ticks);
}

function listen({ block: { permutation: stone, dimension: dim, location: at } }) {
  if (!stone.getState(ASLEEP) || Math.random() >= (eventNow() === 'soul' ? 1 : G.chance[moonLevel()])) return;
  if (!playersIn(dim, { location: at, maxDistance: G.range }).length || dim.getLightLevel(shift(soilOf(at, stone)[0], 0, 1, 0)) > G.light) return;
  if (dim.getEntities({ families: ['undead'], location: at, maxDistance: 24 }).length < G.crowd[moonLevel()]) wake(dim, at, stone);
}

// 动了墓碑或者坟土，里面的马上醒。新月叫不醒，只留下陪葬品
function disturb(dim, at, stone) {
  if (!stone.getState(ASLEEP)) return;
  if (moonLevel()) return wake(dim, at, stone);
  const block = dim.getBlock(at);
  if (block?.typeId === STONE) block.setPermutation(stone.withState(ASLEEP, false));
  rise(dim, soilOf(at, stone), { ...whoIn(at), mobs: [] });
}

system.beforeEvents.startup.subscribe(({ blockComponentRegistry: registry }) => registry.registerCustomComponent(STONE, {
  onTick: listen,
  onBreak: ({ block, brokenBlockPermutation }) => disturb(block.dimension, block.location, brokenBlockPermutation),
  onPlayerInteract: ({ block, player }) => say(player, `§7${block.permutation.getState(ASLEEP) ? whoIn(block.location).text : '里面没有人。'}`),
}));

world.afterEvents.playerBreakBlock.subscribe(({ block, brokenBlockPermutation }) => {
  if (brokenBlockPermutation.type.id !== SOIL) return;
  const { dimension: dim, location: at } = block;
  for (const [x, z] of Object.values(FRONT)) for (const i of [1, 2]) {
    const c = shift(at, x * i, 1, z * i), stone = dim.getBlock(c);
    if (stone?.typeId === STONE && soilOf(c, stone.permutation).some((s) => s.x === at.x && s.z === at.z)) disturb(dim, c, stone.permutation);
  }
});

// 开箱子的动静，附近的坟全听得见
world.afterEvents.playerInteractWithBlock.subscribe(({ block, isFirstEvent }) => {
  if (!isFirstEvent || !moonLevel() || !block.isValid || !block.getComponent('minecraft:inventory')) return;
  const { dimension: dim, location: at } = block, near = new BlockVolume(shift(at, -G.noise, -4, -G.noise), shift(at, G.noise, 4, G.noise));
  for (const c of dim.getBlocks(near, { includeTypes: [STONE] }, true).getBlockLocationIterator()) {
    const stone = dim.getBlock(c)?.permutation;
    if (stone?.getState(ASLEEP)) system.runTimeout(() => wake(dim, c, stone), 1 + Math.floor(Math.random() * 40));
  }
});
