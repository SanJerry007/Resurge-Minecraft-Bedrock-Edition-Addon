// 女巫：谁受伤了，她就给谁扔药，所以先放倒她。第二条命是散成一群蝙蝠，只有一只是真的。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { aim, shoot } from '../core/aim.js';
import { face } from '../core/body.js';
import { TONE, motes } from '../core/fx.js';
import { footing } from '../core/ground.js';
import { alive, heal, healthOf, restore } from '../core/health.js';
import { during, lying, memoryOf, mind } from '../core/mind.js';
import { secondLife } from '../core/second_life.js';
import { canSee, nearestPlayer, speedOf } from '../core/senses.js';
import { above, center } from '../core/space.js';
import { hold } from '../core/walker.js';

const W = CONFIG.witch;
const TYPE = 'minecraft:witch', BREW = 'resurge:brew';
const ARM = 6, AFTER = 8; // 从抬手到药瓶出手几刻，和动作一样长；出手以后再看着它几刻
const share = (e) => healthOf(e).currentValue / healthOf(e).effectiveMax;

// ---- 扔药：先站住咕嘟一阵，看着那只受伤的，再抡起胳膊扔过去 ----
function brew(mob, ally) {
  const dim = mob.dimension, ready = () => alive(ally) && !lying.has(mob.id);
  memoryOf(ally).cured = system.currentTick + W.warn_ticks; // 一只伤员同时只有一个女巫管
  mob.triggerEvent('resurge:still');
  dim.playSound('random.potion.brewed', mob.location, { pitch: 0.7, volume: 1.5 });
  during(mob, W.warn_ticks + AFTER, (n) => {
    if (!ready()) return false;
    speedOf(ally); // 从现在起记着它跑得多快，出手时好预判
    hold(mob, 4);
    face(mob, ally.getHeadLocation());
    if (n % 3 === 0 && n < W.warn_ticks) motes(dim, above(mob.location, 1.2), TONE.mold, 1, 0.35);
    if (n === W.warn_ticks - ARM) mob.playAnimation('animation.resurge.toss');
    if (n !== W.warn_ticks) return true;
    dim.playSound('mob.witch.throw', mob.location);
    shoot(mob, BREW, aim(mob.getHeadLocation(), ally, { speed: 0.8, gravity: 0.05 }));
    return true;
  }, () => mob.triggerEvent('resurge:stir'));
}

mind([TYPE], (mob, { own, now }) => {
  if (now < (own.brew ?? 0)) return;
  const [ally] = mob.dimension.getEntities({ families: ['monster'], location: mob.location, maxDistance: W.range })
    .filter((e) => e.id !== mob.id && alive(e) && !lying.has(e.id) && share(e) < W.heal_below && !(memoryOf(e).cured > now) && canSee(mob, e)).sort((a, b) => share(a) - share(b));
  if (!ally) return;
  own.brew = now + W.every_seconds * 20;
  brew(mob, ally);
});

function splash({ projectile, dimension: dim, location: at }) {
  if (projectile.typeId !== BREW) return;
  dim.playSound('random.glass', at);
  motes(dim, above(at, 0.6), TONE.mold, 24, W.splash);
  for (const e of dim.getEntities({ families: ['monster'], location: at, maxDistance: W.splash })) if (alive(e)) heal(e, W.heal);
}
world.afterEvents.projectileHitEntity.subscribe(splash);
world.afterEvents.projectileHitBlock.subscribe(splash);

// ---- 蝙蝠：往下掉灰的那只是真的，打死它她就死了；过了时间，她从它那里回来 ----
// 她自己藏在倒下的那块地底下，等着这群蝙蝠的结果
const swarms = new Set(); // { mob, at, bats, due }，bats 的第一只是真的
const FELL = 'resurge:fell_at', BAT = 'resurge:hers'; // 她倒在哪儿；是她散出来的蝙蝠

secondLife(TYPE, {
  chance: W.bats_chance, fall: 'creeper', last: true, voice: ['mob.witch.death'],
  begin(mob) {
    const dim = mob.dimension, at = mob.location;
    dim.playSound('mob.witch.celebrate', at, { pitch: 0.6, volume: 2 });
    motes(dim, above(at, 0.5), TONE.black, 30, 1);
    lying.add(mob.id);
    mob.addEffect('invisibility', W.bats_seconds * 20 + 40, { showParticles: false });
    mob.setDynamicProperty(FELL, at);
    const bats = Array.from({ length: W.bats }, () => dim.spawnEntity('minecraft:bat', above(at, 0.4 + Math.random())));
    for (const bat of bats) bat.addTag(BAT);
    swarms.add({ mob, at, bats, due: system.currentTick + W.bats_seconds * 20 });
  },
});

// 蝙蝠散掉，她在 at 现身
function gather(swarm, at) {
  swarms.delete(swarm);
  for (const bat of swarm.bats) if (bat.isValid) {
    motes(bat.dimension, bat.location, TONE.black, 4, 0.3);
    bat.remove();
  }
  if (alive(swarm.mob)) appear(swarm.mob, at);
}
function appear(mob, at) {
  lying.delete(mob.id);
  mob.setDynamicProperty(FELL);
  mob.removeEffect('invisibility');
  mob.teleport(at, { facingLocation: nearestPlayer(mob, 32)?.getHeadLocation() });
}
// 飞到一半，人走远了或者世界关了：再见到她时，她就在倒下的地方，蝙蝠不留
world.afterEvents.entityLoad.subscribe(({ entity }) => {
  if (entity.hasTag(BAT)) return entity.remove();
  const at = entity.typeId === TYPE && entity.getDynamicProperty(FELL);
  if (at) appear(entity, at);
});
// 真的那只下面能站的地方。下面是水或者站不下，她就回到倒下的地方
function landing({ at, bats: [real] }) {
  if (!real.isValid) return at;
  const floor = real.dimension.getBlockBelow(real.location, { includeLiquidBlocks: true }), feet = floor && footing(real.dimension, floor.x, floor.y + 1, floor.z, { reach: 1 });
  return feet ? center(feet) : at;
}
system.runInterval(() => {
  for (const swarm of swarms) {
    const { mob, at, bats: [real], due } = swarm;
    if (!alive(mob)) gather(swarm);
    else if (real.isValid && system.currentTick < due) {
      mob.teleport(above(at, -4));
      motes(real.dimension, real.location, TONE.ash, 2, 0.2);
    } else {
      gather(swarm, landing(swarm));
      restore(mob, W.bats_health);
      motes(mob.dimension, above(mob.location, 1), TONE.black, 20, 0.8);
      mob.dimension.playSound('mob.witch.ambient', mob.location, { pitch: 0.6, volume: 2 });
    }
  }
}, 4);
world.afterEvents.entityDie.subscribe(({ deadEntity: bat, damageSource: { damagingEntity: killer } }) => {
  const swarm = [...swarms].find(({ bats: [real] }) => real.id === bat.id);
  if (!swarm) return;
  gather(swarm, bat.location);
  if (alive(swarm.mob)) swarm.mob.applyDamage(1000, killer?.isValid ? { cause: 'entityAttack', damagingEntity: killer } : undefined);
}, { entityTypes: ['minecraft:bat'] });
