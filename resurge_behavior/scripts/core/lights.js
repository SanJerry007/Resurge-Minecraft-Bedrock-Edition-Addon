// 灯火：火把、蜡烛和营火被弄灭以后，过一会儿自己亮回来。提灯、灯笼和红石的灯不会灭。
// 火把换成 resurge:dead_torch，它记得自己是哪种、朝哪边，到时候自己变回去；中途被挖走，拿到的还是原来那支。
// 蜡烛和营火只改状态，什么时候亮回来记在账上，重启后接着算。
import { BlockPermutation, BlockTypes, BlockVolume, system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from './blocks.js';
import { TONE, motes } from './fx.js';
import { center, distance, shift } from './space.js';

const BACK = CONFIG.lights.back_seconds * 20;
const DEAD = 'resurge:dead_torch', KIND = 'resurge:kind', SIDE = 'resurge:side', FACING = 'torch_facing_direction';
const SUPPORT = { west: [-1, 0, 0], east: [1, 0, 0], north: [0, 0, -1], south: [0, 0, 1] }; // 挂在哪边的墙上，别的都立在地上
const TORCHES = ['torch', 'soul_torch', 'copper_torch'].map((kind) => `minecraft:${kind}`);
const LEDGER = 'resurge:lights';
let ledger = []; // [维度, x, y, z, 到期时间]
let types = []; // 会灭的方块

world.afterEvents.worldLoad.subscribe(() => {
  types = [...TORCHES, ...BlockTypes.getAll().map(({ id }) => id).filter((id) => /candle|campfire$/.test(id))];
  const latest = system.currentTick + BACK; // 重启后游戏刻可能从头计
  ledger = JSON.parse(world.getDynamicProperty(LEDGER) ?? '[]').map((row) => [...row.slice(0, 4), Math.min(row[4], latest)]);
});
function keep(rows) {
  ledger = rows;
  world.setDynamicProperty(LEDGER, JSON.stringify(rows));
}

const burns = ({ typeId, permutation }) => TORCHES.includes(typeId) || permutation.getState('lit') === true || permutation.getState('extinguished') === false;
// 蜡烛和营火点着或者灭掉的样子
const turned = (permutation, on) => (permutation.getState('lit') === undefined ? permutation.withState('extinguished', !on) : permutation.withState('lit', on));

// at 四周 range 格、上下 height 格以内点着的火，近的在前
export function burning(dim, at, range, height) {
  const area = new BlockVolume(shift(at, -range, -height, -range), shift(at, range, height, range));
  return [...dim.getBlocks(area, { includeTypes: types }, true).getBlockLocationIterator()]
    .filter((c) => burns(dim.getBlock(c))).sort((a, b) => distance(a, at) - distance(b, at));
}

// 弄灭一盏。不许怪物改动地形的世界里，什么也不会发生
export function snuff(dim, c) {
  if (!world.gameRules.mobGriefing) return;
  const block = dim.getBlock(c), { typeId, permutation } = block, at = center(c, 0.7);
  if (TORCHES.includes(typeId)) block.setPermutation(BlockPermutation.resolve(DEAD, { [KIND]: typeId.slice(10), [SIDE]: permutation.getState(FACING) }));
  else {
    block.setPermutation(turned(permutation, false));
    keep([...ledger, [dim.id, c.x, c.y, c.z, system.currentTick + BACK]]);
  }
  dim.playSound('extinguish.candle', at, { pitch: 0.8 });
  dim.spawnParticle('minecraft:basic_smoke_particle', at);
  motes(dim, at, TONE.ash, 2, 0.15);
}

// 亮回来
export function kindle(dim, c) {
  if (!dim.isChunkLoaded(c)) return;
  const block = dim.getBlock(c), { typeId, permutation } = block;
  if (typeId === DEAD) block.setPermutation(BlockPermutation.resolve(`minecraft:${permutation.getState(KIND)}`, { [FACING]: permutation.getState(SIDE) }));
  else if (types.includes(typeId) && !burns(block)) block.setPermutation(turned(permutation, true));
  else return;
  dim.playSound('fire.ignite', center(c, 0.7), { volume: 0.3 });
}

system.runInterval(() => {
  const now = system.currentTick, due = ledger.filter(([id, x, y, z, at]) => now >= at && world.getDimension(id).isChunkLoaded({ x, y, z }));
  if (!due.length) return;
  keep(ledger.filter((row) => !due.includes(row)));
  for (const [id, x, y, z] of due) kindle(world.getDimension(id), { x, y, z });
}, 20);

system.beforeEvents.startup.subscribe(({ blockComponentRegistry: registry }) => {
  registry.registerCustomComponent(DEAD, {
    onTick: ({ block, dimension }) => kindle(dimension, block.location),
    onNeighborChanged({ block: { typeId, location: c, permutation }, dimension: dim }) { // 靠着的方块没了，和普通火把一样掉下来
      const [x, y, z] = SUPPORT[permutation.getState(SIDE)] ?? [0, -1, 0];
      if (typeId === DEAD && !kindAt(dim, shift(c, x, y, z)).floor) dim.runCommand(`setblock ${c.x} ${c.y} ${c.z} air destroy`); // 事件来得晚，它可能已经亮了
    },
  });
});
