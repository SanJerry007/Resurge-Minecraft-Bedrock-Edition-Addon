// 蜂群：追同一个目标的僵尸分成几支小队围攻。每支小队走不通时算一条最省时间的路线，再分工。
//   第一支小队正面进攻，其余的分到背后和两侧，避开别队的突破口，约好同时破墙，并预判目标往哪跑
//   工兵(engineer)  按路线挖开、铺路、垫高
//   运输(hauler)    方块不够时在手边挖材料，交给附近的工兵
//   突击(charger)   有路就交给原版 AI 直接冲，路线打通的部分跟着走
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { bagCount, dropBag, openBag } from '../core/bag.js';
import { alive } from '../core/health.js';
import { FULL, moonLevel } from '../core/moon.js';
import { fooled, playersIn, speedOf } from '../core/senses.js';
import { distance } from '../core/space.js';
import { Walker } from '../core/walker.js';
import { assignSquads, command } from './command.js';
import { build, finishJump, gather, guardEdge } from './labor.js';
import { DANGER, MOBS, SQUAD, THINK, TIERS, WORK, ants, deaths, release, squads } from './state.js';

const DIMENSIONS = ['overworld', 'nether', 'the_end'];
const { hunt: HUNT } = CONFIG;

function enlist(mob, level) {
  let s = ants.get(mob.id);
  if (!s) {
    const tierName = MOBS[mob.typeId];
    ants.set(mob.id, s = { mob, tierName, tier: TIERS[tierName], bag: openBag(mob, tierName), walker: new Walker(mob), role: 'charger', hunt: 0, ready: 0 });
  }
  s.pos = mob.location;
  // 逝者不休有自己的缓慢效果，不去指挥它
  const slow = mob.getEffect('slowness');
  s.free = !(slow && slow.amplifier < 9) && !mob.isInWater && !mob.getComponent('minecraft:riding'); // 骑兵自成一队
  equip(s, level);
  return s;
}

function equip(s, level) {
  s.bagSize = s.tier.bag_size[level];
  s.able = s.free && s.bagSize > 0;
}

// 和实体 JSON 里的索敌规则一致：玩家、人类生物、友善生物，女巫除外
function targetsIn(dim) {
  return [
    ...playersIn(dim),
    ...dim.getEntities({ families: ['human'], excludeTypes: ['minecraft:witch'] }),
    ...dim.getEntities({ families: ['friend'] }),
  ].map((e) => ({
    id: e.id, entity: e, pos: e.location, speed: speedOf(e),
    hunted: e.typeId === 'minecraft:player' && (e.getDynamicProperty('resurge:hunted_until') ?? 0) > Date.now(), // 用过祭石
  }));
}

system.runInterval(() => {
  const now = system.currentTick, moon = moonLevel(), types = Object.keys(MOBS);
  while (deaths.length && deaths[0].until < now) deaths.shift();
  for (const q of squads.values()) q.members = [];
  for (const id of DIMENSIONS) {
    const dim = world.getDimension(id), mobs = types.flatMap((type) => dim.getEntities({ type })).filter(alive);
    if (!mobs.length) continue;
    const targets = targetsIn(dim), groups = new Map();
    for (const mob of mobs) {
      const s = enlist(mob, moon);
      let best, bestDist = SQUAD.range;
      for (const t of targets) {
        const d = distance(s.pos, t.pos);
        if (d < bestDist && !fooled(mob, t.entity)) { best = t; bestDist = d; }
      }
      if (!best) { release(s); s.squad = undefined; continue; }
      let group = groups.get(best.id);
      if (!group) groups.set(best.id, group = { target: best, members: [] });
      group.members.push(s);
      if (s.tierName === 'raged' && now >= s.hunt && Math.random() < HUNT.chance_per_second[moon] * SQUAD.think_seconds) mob.triggerEvent('resurge:hunt_mode');
    }
    for (const { target, members } of groups.values()) {
      const level = target.hunted ? FULL : moon;
      if (target.hunted) for (const s of members) equip(s, level);
      assignSquads(dim, members, target, level);
      for (const s of members) s.squad.level = level;
    }
  }
  for (const [id, q] of squads) {
    if (q.members.length) command(q, now);
    else squads.delete(id);
  }
}, THINK);

system.runInterval(() => {
  const now = system.currentTick, work = now % WORK === 0;
  for (const [id, s] of ants) {
    if (!s.mob.isValid) { ants.delete(id); continue; }
    if (!s.squad) continue;
    if (s.jump) { finishJump(s, now); continue; }
    s.walker.tick(now);
    s.pos = s.mob.location;
    if (!work || !s.squad.canWork) continue;
    if (s.role === 'engineer' && s.walker.steps) build(s, now);
    else if (s.role === 'hauler' && bagCount(s.bag) < Math.min(s.bagSize, 4)) gather(s, now);
    else if (s.trip) release(s);
    if (!s.walker.steps) guardEdge(s, now);
  }
}, 1);

world.afterEvents.dataDrivenEntityTrigger.subscribe(({ entity, eventId }) => {
  const s = eventId === 'resurge:hunt_mode' && ants.get(entity.id);
  if (s) s.hunt = system.currentTick + HUNT.seconds * 20;
});

world.afterEvents.entityHitEntity.subscribe(({ damagingEntity }) => {
  const s = ants.get(damagingEntity.id);
  if (s) s.blow = system.currentTick;
});

world.afterEvents.entityDie.subscribe(({ deadEntity }) => {
  const s = ants.get(deadEntity.id);
  if (!s) return;
  ants.delete(deadEntity.id);
  deaths.push({ dim: s.squad?.dim.id, ...s.pos, until: system.currentTick + DANGER.seconds * 20 });
  if (s.squad) dropBag(s.squad.dim, s.pos, s.bag);
});
