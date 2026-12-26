// 嘎枝：原版的规矩一条没变。挖掉它的心，旁边的苍白橡木里可能再长出一颗：树脂一路渗过去，咚、咚地响。
// 长好以前砍掉那根原木就没了；长好了就再挖一次，挖掉以后不会有第三颗。
import { BlockPermutation, BlockVolume, system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { TONE, motes } from '../core/fx.js';
import { isNight, moonLevel } from '../core/moon.js';
import { between, center, distance, shift } from '../core/space.js';

const C = CONFIG.creaking;
const HEART = 'minecraft:creaking_heart', LOG = 'minecraft:pale_oak_log';
const ALONG = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
const second = new Set(); // 后来长出来的心在哪些格子
const key = ({ x, y, z }) => `${x},${y},${z}`;

// 两头都连着原木的原木，才养得活一颗心
function nextHome(dim, heart) {
  const r = C.range, box = new BlockVolume(shift(heart, -r, -r, -r), shift(heart, r, C.height, r));
  const logs = [...dim.getBlocks(box, { includeTypes: [LOG] }, true).getBlockLocationIterator()];
  const isLog = (c) => dim.getBlock(c)?.typeId === LOG;
  return logs.sort(() => Math.random() - 0.5).find((c) => {
    if (distance(c, heart) < 2) return false;
    const [dx, dy, dz] = ALONG[dim.getBlock(c).permutation.getState('pillar_axis')];
    return isLog(shift(c, dx, dy, dz)) && isLog(shift(c, -dx, -dy, -dz));
  });
}

world.afterEvents.playerBreakBlock.subscribe(({ block, brokenBlockPermutation, dimension: dim }) => {
  if (brokenBlockPermutation.type.id !== HEART || second.delete(key(block.location))) return;
  if (!isNight() || !world.gameRules.mobGriefing || Math.random() >= C.reroot_chance[moonLevel()]) return;
  const home = nextHome(dim, block.location);
  if (!home) return;
  const from = center(block.location, 0.5), to = center(home, 0.5);
  let n = 0;
  const run = system.runInterval(() => {
    const log = dim.isChunkLoaded(to) ? dim.getBlock(home) : undefined;
    if (log?.typeId !== LOG) {
      system.clearRun(run);
      if (log) dim.playSound('mob.creaking.death', to, { pitch: 0.7, volume: 2 });
      return;
    }
    const t = Math.min(1, ++n / (C.reroot_ticks * 0.3)); // 先流到新家，再在那里一下一下地跳
    if (t < 1) motes(dim, between(from, to, t), TONE.rust, 2, 0.2);
    if (n % 20 === 1) {
      dim.playSound('block.creaking_heart.ambient', to, { pitch: 0.7, volume: 2 });
      dim.playSound('block.creaking_heart.trail', to, { pitch: 0.7, volume: 2 });
      motes(dim, to, TONE.rust, 14, 0.9);
    }
    if (n < C.reroot_ticks) return;
    system.clearRun(run);
    log.setPermutation(BlockPermutation.resolve(HEART, { pillar_axis: log.permutation.getState('pillar_axis') }));
    second.add(key(home));
    motes(dim, to, TONE.rust, 30, 1);
    dim.playSound('block.creaking_heart.spawn_mob', to, { pitch: 0.7, volume: 2 });
  }, 1);
});
