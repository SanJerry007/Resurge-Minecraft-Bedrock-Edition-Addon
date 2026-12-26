// 旋风人：点再多火把也没用，一阵风全吹灭。被打散时化成一阵旋风，把靠近的人卷上天。
import { ItemStack, BlockVolume, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { COLOR, ring, sparkle } from '../core/fx.js';
import { during, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { secondLife } from '../core/second_life.js';
import { canSee, playersIn } from '../core/senses.js';
import { around, cell, center, direction, distance, shift } from '../core/space.js';

const { gust: GUST, storm: STORM, storm_chance: CHANCE } = CONFIG.breeze;
const TYPE = 'minecraft:breeze';
const TORCHES = ['torch', 'soul_torch', 'copper_torch', 'colored_torch_red', 'colored_torch_green', 'colored_torch_blue', 'colored_torch_purple'].map((n) => `minecraft:${n}`);

// 绕着 at 转上去的一股风
function spiral(dim, at, n, radius) {
  for (let i = 0; i < 3; i++) {
    sparkle(dim, around(at, n * 0.5 + i * 2.1, radius, (n * 0.12 + i * 0.8) % 2.6), COLOR.wind, 1, 0.05);
  }
}

function blowOut(dim, at) {
  if (!world.gameRules.mobGriefing) return;
  const r = GUST.radius, c = cell(at), torches = dim.getBlocks(new BlockVolume(shift(c, -r, -4, -r), shift(c, r, 5, r)), { includeTypes: TORCHES }, true);
  for (const at2 of torches.getBlockLocationIterator()) {
    if (distance(at2, c) > r) continue;
    const block = dim.getBlock(at2), type = block.typeId;
    block.setType('minecraft:air');
    dim.spawnItem(new ItemStack(type, 1), center(at2));
  }
}

mind([TYPE], (mob, { gap, own, now }) => {
  if (gap > GUST.radius || now < (own.gust ?? 0)) return;
  own.gust = now + GUST.every_seconds[moonLevel()] * 20;
  const dim = mob.dimension;
  dim.playSound('mob.breeze.charge', mob.location, { pitch: 0.7, volume: 2 });
  during(mob, GUST.warn_ticks, (n) => spiral(dim, mob.location, n, 1.2), () => {
    const at = mob.location;
    dim.playSound('mob.breeze.whirl', at, { volume: 3 });
    ring(dim, at, COLOR.wind, GUST.radius * 0.5);
    ring(dim, at, COLOR.wind, GUST.radius);
    for (const p of playersIn(dim, { location: at, maxDistance: GUST.radius })) {
      if (!canSee(mob, p)) continue; // 站在墙后吹不到
      const d = direction(at, p.location);
      p.applyKnockback({ x: d.x * GUST.power, z: d.z * GUST.power }, GUST.lift);
    }
    blowOut(dim, at);
  });
});

secondLife(TYPE, {
  chance: CHANCE,
  begin(mob) {
    const dim = mob.dimension, at = mob.location;
    dim.playSound('mob.breeze.inhale', at, { pitch: 0.6, volume: 3 });
    during(mob, STORM.ticks, (n) => {
      mob.teleport(at);
      for (const r of [1, 2, STORM.radius]) spiral(dim, at, n + r * 7, r);
      if (n % 10 === 0) ring(dim, at, COLOR.wind, STORM.radius);
      if (n % 2) return;
      for (const p of playersIn(dim, { location: at, maxDistance: STORM.pull_range })) {
        const d = direction(p.location, at);
        if (canSee(mob, p)) p.applyImpulse({ x: d.x * STORM.pull, y: 0, z: d.z * STORM.pull });
      }
    }, () => {
      for (const p of playersIn(dim, { location: at, maxDistance: STORM.radius })) p.applyKnockback({ x: 0, z: 0 }, STORM.lift);
      dim.playSound('wind_charge.burst', at, { volume: 3 });
      mob.kill();
    });
  },
});
