// 蜂群：追同一个目标的僵尸分成几支小队围攻。每支小队走不通时算一条最省时间的路线，再分工。
//   第一支小队正面进攻，其余的分到背后和两侧，避开别队的突破口，约好同时破墙，并预判目标往哪跑
//   工兵(engineer)  按路线挖开、铺路、垫高
//   运输(hauler)    方块不够时在手边挖材料，交给附近的工兵
//   突击(charger)   有路就交给原版 AI 直接冲，路线打通的部分跟着走
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { bagCount, dropBag, hold, openBag } from '../core/bag.js';
import { engage, face, isBusy, tread } from '../core/body.js';
import { alive, beforeHurt } from '../core/health.js';
import { linger } from '../core/linger.js';
import { lying, marching } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { wallsOf } from '../core/posts.js';
import { FINAL } from '../core/second_life.js';
import { canSee, fooled, mountOf, playersIn, speedOf } from '../core/senses.js';
import { center, distance } from '../core/space.js';
import { Walker, hold as stay } from '../core/walker.js';
import { assignSquads, command, survey } from './command.js';
import { build, gather, guardEdge } from './labor.js';
import { DANGER, MOBS, SQUAD, THINK, TIERS, WORK, ants, deaths, release, squads } from './state.js';

const DIMENSIONS = ['overworld', 'nether', 'the_end'];
const { hunt: HUNT } = CONFIG;
const LANCERS = new Set(['minecraft:zombie', 'minecraft:husk', 'resurge:zombie_raged', 'resurge:husk_raged', 'resurge:frostbite_raged']); // 可能拿着矛

// 站着的时候看哪里：工地，或者看得见的目标
function gaze({ squad, sees, role }) {
  const { dim, plan, target: { entity } } = squad, step = plan?.steps[plan.frontier], site = step && (wallsOf(dim, step)[0] ?? step.place);
  if (site && !(sees && role === 'charger')) return center(site, 0.5);
  return entity.isValid ? entity.getHeadLocation() : undefined;
}

// 变成溺尸以后不再搭东西，手里的方块不带过去
world.afterEvents.entitySpawn.subscribe(({ entity, cause }) => {
  if (cause === 'Event' && entity.isValid && entity.typeId === 'minecraft:drowned') hold(entity, {});
});

function enlist(mob, level) {
  let s = ants.get(mob.id);
  if (!s) {
    const tierName = MOBS[mob.typeId];
    ants.set(mob.id, s = { mob, tierName, tier: TIERS[tierName], bag: openBag(mob, tierName), walker: new Walker(mob), role: 'charger', hunt: 0, ready: 0 });
    s.icy = mob.matches({ families: ['frostbite'] }); // 会把水面冻住
    s.climbs = mob.typeId !== 'resurge:drowned_raged'; // 溺尸不会爬墙
    s.gaze = () => gaze(s);
  }
  s.pos = mob.location;
  // 逝者不休有自己的缓慢效果，不去指挥它
  const slow = mob.getEffect('slowness'), mount = mountOf(mob)?.typeId;
  s.throws = mob.getComponent('minecraft:skin_id')?.value === 1; // 手里有三叉戟，见 entities/drowned_raged.json
  s.free = !(slow && slow.amplifier < 9) && !mob.isInWater && !mount; // 骑兵自成一队
  s.lunges = LANCERS.has(mob.typeId) && !/horse|camel/.test(mount ?? '');
  s.bagSize = s.tier.bag_size[level];
  s.able = s.free && s.bagSize > 0;
  return s;
}

// 狂暴的隔着墙也知道你在哪。手上没有活、又看不见你的时候，原版的寻路会让它在原地一趟趟地掉头，这时站住，脸朝着你等
function wait(s) {
  const { mob, walker, squad: { target: { entity } } } = s;
  if (!entity.isValid) return;
  s.blind = s.free && !walker.steps && !marching.has(mob.id) && !canSee(mob, entity);
  linger(mob, entity, () => s.blind && !walker.steps, () => {
    stay(mob, 4);
    face(mob, entity.getHeadLocation());
  });
}

// 小队只追玩家和友善生物。撞见村民会咬，那是实体 JSON 里的索敌规则，不值得为他们拆墙
const targetsIn = (dim) => [...playersIn(dim), ...dim.getEntities({ families: ['friend'] })].map((e) => ({ id: e.id, entity: e, pos: e.location, speed: speedOf(e) }));

system.runInterval(() => {
  const now = system.currentTick, level = moonLevel(), types = Object.keys(MOBS);
  while (deaths.length && deaths[0].until < now) deaths.shift();
  for (const q of squads.values()) q.members = [];
  for (const id of DIMENSIONS) {
    const dim = world.getDimension(id), mobs = types.flatMap((type) => dim.getEntities({ type })).filter(alive);
    if (!mobs.length) continue;
    const targets = targetsIn(dim), groups = new Map();
    for (const mob of mobs) {
      const s = enlist(mob, level);
      let best, bestDist = SQUAD.range;
      for (const t of targets) {
        const d = distance(s.pos, t.pos);
        if (d < bestDist && !fooled(mob, t.entity)) { best = t; bestDist = d; }
      }
      if (!best) { release(s); tread(mob, Infinity); s.squad = undefined; continue; }
      let group = groups.get(best.id);
      if (!group) groups.set(best.id, group = { target: best, members: [] });
      group.members.push(s);
      if (s.tierName === 'raged' && now >= s.hunt && !lying.has(mob.id) && Math.random() < HUNT.chance_per_second[level] * SQUAD.think_seconds) {
        mob.triggerEvent('resurge:hunt_mode');
        const { entity } = best;
        engage(mob, HUNT.stare_ticks, () => { if (entity.isValid) face(mob, entity.getHeadLocation()); }); // 先停下来盯住你，再扑上去
      }
    }
    for (const { target, members } of groups.values()) {
      assignSquads(dim, members, target, level);
      for (const s of members) if (s.free) hold(s.mob, s.bagSize && world.gameRules.mobGriefing ? s.bag : {}); // 追起人来，就把要垫的那一块捧在手里
    }
  }
  for (const [id, q] of squads) {
    if (q.members.length) survey(q, now);
    else squads.delete(id);
  }
  for (const q of squads.values()) {
    command(q, now);
    for (const s of q.members) if (s.climbs && s.tierName === 'raged') wait(s);
  }
}, THINK);

system.runInterval(() => {
  const now = system.currentTick, work = now % WORK === 0;
  for (const [id, s] of ants) {
    if (!s.mob.isValid) { ants.delete(id); continue; }
    if (!s.squad || lying.has(id)) continue;
    s.walker.tick(now);
    s.pos = s.mob.location;
    if (s.climbs) tread(s.mob, distance(s.pos, s.squad.target.pos));
    if (!work || !s.squad.canWork || isBusy(s.mob)) continue;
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

world.afterEvents.entityHitEntity.subscribe(({ damagingEntity, hitEntity }) => {
  const s = ants.get(damagingEntity.id), t = ants.get(hitEntity.id);
  if (s) s.blow = system.currentTick;
  if (t) t.hurt = system.currentTick;
});

world.afterEvents.entityHurt.subscribe(({ damageSource: { damagingEntity, damagingProjectile } }) => { // 用矛捅的不算挥拳
  const s = !damagingProjectile && ants.get(damagingEntity?.id);
  if (s) s.blow = system.currentTick;
});

// 矛一下捅穿一串，别伤着挤在前面的同伴
beforeHurt((event) => {
  if (ants.has(event.hurtEntity.id) && ants.has(event.damageSource.damagingEntity?.id)) event.cancel = true;
});

world.afterEvents.entityDie.subscribe(({ deadEntity, damageSource }) => {
  const s = ants.get(deadEntity.id);
  if (!s) return;
  ants.delete(deadEntity.id);
  if (FINAL.includes(damageSource.cause)) return; // 叫停的时候一起倒下的，什么也不留
  deaths.push({ dim: s.squad?.dim.id, ...s.pos, until: system.currentTick + DANGER.seconds * 20 });
  if (s.squad) dropBag(s.squad.dim, s.pos, s.bag);
});
