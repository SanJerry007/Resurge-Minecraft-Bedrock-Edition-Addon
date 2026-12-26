// 女巫：亡灵的军医。给受伤的亡灵疗伤，给完好的壮胆，自己躲在后面。受到致命一击时化成一群蝙蝠。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { aim, shoot } from '../core/aim.js';
import { COLOR, sparkle } from '../core/fx.js';
import { groundAt } from '../core/ground.js';
import { alive, heal, healthOf, restore } from '../core/health.js';
import { march } from '../core/march.js';
import { mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { leaveSoul, secondLife, spend } from '../core/second_life.js';
import { canSee } from '../core/senses.js';
import { above, center } from '../core/space.js';
import { flee } from '../core/walker.js';

const W = CONFIG.witch;
const TYPE = 'minecraft:witch', BREW = 'resurge:brew';
const brews = new Map(); // 药瓶 id -> 'heal' | 'fury'
const swarms = new Map(); // 真身那只蝙蝠的 id -> { bats, due }
const ratio = (e) => {
  const health = healthOf(e);
  return health ? health.currentValue / health.effectiveMax : 1;
};

function toss(mob, ally, kind) {
  mob.dimension.playSound('mob.witch.throw', mob.location);
  const bottle = shoot(mob, BREW, aim(mob.getHeadLocation(), ally, { speed: 0.8, gravity: 0.05, lead: 0 }));
  brews.set(bottle.id, kind);
}

mind([TYPE], (mob, { target, gap, own, now }) => {
  if (gap < W.keep_distance && now >= (own.flee ?? 0)) {
    own.flee = now + 60;
    flee(mob, target.location, 25);
  }
  if (gap > W.range + 4 && gap < 40 && now >= (own.follow ?? 0)) { // 跟紧前线
    own.follow = now + 100;
    return march([mob], target, W.range);
  }
  if (now < (own.brew ?? 0)) return;
  const allies = mob.dimension.getEntities({ families: ['undead'], location: mob.location, maxDistance: W.range }).filter((e) => alive(e) && canSee(mob, e));
  const hurt = allies.filter((e) => ratio(e) < W.heal_below).sort((a, b) => ratio(a) - ratio(b))[0];
  const eager = !hurt && moonLevel() >= W.fury_level && allies.length >= 3 && allies.find((e) => !e.getEffect('strength'));
  if (!hurt && !eager) return;
  own.brew = now + W.every_seconds * 20;
  toss(mob, hurt ?? eager, hurt ? 'heal' : 'fury');
});

function splash({ projectile, dimension: dim, location: at }) {
  const kind = brews.get(projectile.id);
  if (!kind) return;
  brews.delete(projectile.id);
  dim.playSound('random.glass', at);
  sparkle(dim, above(at, 0.6), kind === 'heal' ? COLOR.heal : COLOR.blood, 24, W.splash);
  for (const e of dim.getEntities({ families: ['undead'], location: at, maxDistance: W.splash }).filter(alive)) {
    if (kind === 'heal') heal(e, W.heal);
    else {
      e.addEffect('strength', W.fury_seconds * 20, { amplifier: 0 });
      e.addEffect('speed', W.fury_seconds * 20, { amplifier: 1 });
    }
  }
}
world.afterEvents.projectileHitEntity.subscribe(splash);
world.afterEvents.projectileHitBlock.subscribe(splash);

// ---- 化蝠：只有冒粉光的那只是真身 ----
secondLife(TYPE, {
  chance: W.bats_chance,
  begin(mob) {
    const dim = mob.dimension, at = mob.location, bats = [];
    dim.playSound('mob.witch.celebrate', at, { pitch: 1.2, volume: 2 });
    sparkle(dim, above(at, 1), COLOR.void, 30, 1);
    mob.remove();
    for (let i = 0; i < W.bats; i++) bats.push(dim.spawnEntity('minecraft:bat', above(at, 1 + Math.random())));
    swarms.set(bats[0].id, { bats, due: system.currentTick + W.bats_seconds * 20 });
  },
});

const scatter = (bats) => {
  for (const b of bats) if (b.isValid) {
    sparkle(b.dimension, b.location, COLOR.void, 4, 0.3);
    b.remove();
  }
};
system.runInterval(() => {
  for (const [id, { bats, due }] of swarms) {
    const real = bats[0];
    if (!real.isValid) { swarms.delete(id); scatter(bats); continue; }
    sparkle(real.dimension, real.location, COLOR.heal, 3, 0.2);
    if (system.currentTick < due) continue;
    swarms.delete(id);
    const { x, z } = real.location, dim = real.dimension, feet = groundAt(dim, Math.floor(x), Math.floor(z));
    scatter(bats);
    if (!feet) continue;
    const mob = dim.spawnEntity(TYPE, center(feet));
    restore(mob, 0.5);
    spend(mob);
    dim.playSound('mob.witch.ambient', mob.location, { volume: 2 });
  }
}, 8);
world.afterEvents.entityDie.subscribe(({ deadEntity: bat }) => {
  const swarm = swarms.get(bat.id);
  if (!swarm) return;
  swarms.delete(bat.id);
  leaveSoul(bat);
  const { x, y, z } = bat.location;
  bat.dimension.runCommand(`loot spawn ${x} ${y} ${z} loot "entities/witch"`);
  bat.dimension.playSound('mob.witch.death', bat.location, { volume: 2 });
  scatter(swarm.bats.slice(1));
}, { entityTypes: ['minecraft:bat'] });
