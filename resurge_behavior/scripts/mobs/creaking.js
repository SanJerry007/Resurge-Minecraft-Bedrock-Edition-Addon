// 嘎枝：挖掉它的心还没完。附近一根苍白橡木会渗出树脂，几秒后长成新的心；趁它发光时砍掉那根原木才算赢。
import { BlockPermutation, BlockVolume, system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { distance, shift } from '../core/blocks.js';
import { COLOR, sparkle } from '../core/fx.js';
import { mind } from '../core/mind.js';
import { isNight, moonLevel } from '../core/moon.js';

const C = CONFIG.creaking;
const HEART = 'minecraft:creaking_heart', LOG = 'minecraft:pale_oak_log';
const ALONG = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

// 两头都连着原木的原木，才养得活一颗心
function nextHome(dim, heart) {
  const r = C.range, box = new BlockVolume(shift(heart, -r, -r, -r), shift(heart, r, r, r));
  const logs = [...dim.getBlocks(box, { includeTypes: [LOG] }, true).getBlockLocationIterator()];
  const isLog = (c) => dim.getBlock(c)?.typeId === LOG;
  return logs.sort(() => Math.random() - 0.5).find((c) => {
    if (distance(c, heart) < 2) return false;
    const [dx, dy, dz] = ALONG[dim.getBlock(c).permutation.getState('pillar_axis')];
    return isLog(shift(c, dx, dy, dz)) && isLog(shift(c, -dx, -dy, -dz));
  });
}

// 跟着夜晚来的嘎枝没有心，一碰就碎，但一来就盯上了你
mind(['minecraft:creaking'], (mob, { own }) => {
  if (own.woken || !mob.hasTag('resurge:captain')) return;
  own.woken = true;
  mob.triggerEvent('minecraft:become_hostile');
});

world.afterEvents.playerBreakBlock.subscribe(({ block, brokenBlockPermutation, dimension: dim }) => {
  if (brokenBlockPermutation.type.id !== HEART || !isNight() || Math.random() >= C.reroot_chance[moonLevel()]) return;
  const from = block.location, home = nextHome(dim, from);
  if (!home) return;
  const middle = (c) => ({ x: c.x + 0.5, y: c.y + 0.5, z: c.z + 0.5 }), a = middle(from), b = middle(home);
  let n = 0;
  const run = system.runInterval(() => {
    const log = dim.getBlock(home);
    if (log?.typeId !== LOG) {
      system.clearRun(run);
      if (log) dim.playSound('mob.creaking.death', b);
      return;
    }
    // 树脂从旧的心一路流向新家
    const t = Math.min(1, ++n / (C.reroot_ticks * 0.4));
    if (n % 2 === 0) sparkle(dim, { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t }, COLOR.resin, t < 1 ? 2 : 6, t < 1 ? 0.2 : 0.8);
    if (n % 20 === 1) dim.playSound('block.creaking_heart.trail', b, { volume: 2 });
    if (n < C.reroot_ticks) return;
    system.clearRun(run);
    log.setPermutation(BlockPermutation.resolve(HEART, { pillar_axis: log.permutation.getState('pillar_axis') }));
    dim.playSound('block.creaking_heart.spawn_mob', b, { volume: 2 });
  }, 1);
});
