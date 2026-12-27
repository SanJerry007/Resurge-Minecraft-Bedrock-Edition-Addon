// 射手：骷髅、狂暴骷髅、流浪者、沼骸、焦骷髅。看得见你的凑够了数，就互相等着：弓弦一齐响，再一起放箭。
// 骷髅的死门，流浪者、沼骸、焦骷髅倒下以后炸开的那一圈，也在这里。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { aim, leadShots, shoot } from '../core/aim.js';
import { TONE, motes, ring } from '../core/fx.js';
import { beforeHurt } from '../core/health.js';
import { linger } from '../core/linger.js';
import { during, lying, marching, mind } from '../core/mind.js';
import { moonLevel } from '../core/moon.js';
import { secondLife } from '../core/second_life.js';
import { canSee, playersIn } from '../core/senses.js';
import { above } from '../core/space.js';
import { hold } from '../core/walker.js';

const A = CONFIG.archer, { volley: VOLLEY, burst: BURST } = A;
const OWN = ['minecraft:skeleton', 'resurge:skeleton_raged']; // 实体文件是自己写的
const TYPES = [...OWN, 'minecraft:stray', 'minecraft:bogged', 'minecraft:parched'];
export const BLOWS = ['entityAttack', 'projectile', 'maceSmash', 'magic', 'sonicBoom']; // 有人动手打的。火、摔落和爆炸不算
const kin = (mob) => mob.typeId.split(':')[1];
const nextVolley = new Map(); // 玩家 id -> 下一次齐射的时间

leadShots(TYPES, A);

const armed = (mob) => mob.runCommand('testfor @s[hasitem={item=bow,location=slot.weapon.mainhand}]').successCount > 0; // 接口读不到怪物手里的东西，指令可以
const dying = (mob) => mob.getComponent('minecraft:mark_variant')?.value === 1; // 在死门里
// 切一下近战，弓就得从头拉起：接下来的半秒多，它不会自己放箭
const slacken = (mob) => mob.triggerEvent(OWN.includes(mob.typeId) ? 'resurge:normal_melee_mode' : 'minecraft:melee_mode');

// ---- 齐射 ----
// 一轮箭几乎同时到，受伤后那半秒的无敌会吃掉后面几支，所以由先打中的那支一起算：射手越多越疼
const flying = new Map(); // 箭 id -> { round 这一轮 { size, hit }, tip 箭上带的效果 }
beforeHurt((event) => {
  const foe = event.hurtEntity, shot = flying.get(event.damageSource.damagingProjectile?.id);
  if (!shot || event.cancel) return;
  if (!shot.round.hit) event.damage += VOLLEY.weight * (shot.round.size - 1);
  shot.round.hit = true;
  if (shot.tip) system.run(() => { if (foe.isValid) foe.addEffect(shot.tip[0], shot.tip[1] * 20, { showParticles: false }); });
});
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => flying.delete(removedEntityId));

function volley(group, target) {
  const dim = target.dimension, round = { size: 0 };
  group.forEach((mob, i) => {
    hold(mob, VOLLEY.draw_ticks);
    mob.playAnimation('animation.resurge.draw');
    dim.playSound('crossbow.loading.start', mob.location, { pitch: 0.5, volume: 3 });
    during(mob, VOLLEY.draw_ticks, (n) => {
      if (!target.isValid || lying.has(mob.id)) return false;
      if (n % 12 === 1) slacken(mob);
      if (n % 6 === 0) motes(dim, above(mob.getHeadLocation(), -0.3), TONE.ash, 1, 0.4); // 绷紧的弦上落下来的灰
      if (!mob.getComponent('minecraft:riding')) mob.lookAt(target.getHeadLocation()); // 马会跟着骑手转，骑手只转上半身
    }, () => {
      if (!target.isValid || lying.has(mob.id)) return;
      const kind = kin(mob), aside = VOLLEY.fan * Math.ceil(i / 2) * (i % 2 ? 1 : -1);
      const velocity = aim(mob.getHeadLocation(), target, { speed: VOLLEY.speed[kind], gravity: A.gravity, lead: A.lead[moonLevel()], aside });
      const shot = shoot(mob, 'resurge:arrow_mob', velocity, OWN.includes(mob.typeId) ? `resurge:${kind}_arrow` : 'resurge:light_arrow');
      round.size++;
      flying.set(shot.id, { round, tip: VOLLEY.tips[kind] });
      dim.playSound('random.bow', mob.location, { pitch: 0.8, volume: 2 });
    });
  });
}

function gather(mob, { target, now }) {
  const level = moonLevel();
  if (level < VOLLEY.level || now < (nextVolley.get(target.id) ?? 0)) return;
  const group = mob.dimension.getEntities({ families: ['skeleton'], location: target.location, maxDistance: VOLLEY.range })
    .filter((e) => TYPES.includes(e.typeId) && !lying.has(e.id) && !marching.has(e.id) && !dying(e) && canSee(e, target) && armed(e));
  const enough = group.length >= VOLLEY.size;
  nextVolley.set(target.id, now + (enough ? VOLLEY.every_seconds[level] * 20 : 1)); // 人不够时，这一轮里别的射手不用再数
  if (enough) volley(group.slice(0, VOLLEY.max), target);
}

// 自己的骷髅隔着墙也知道你在哪，看不见的时候站住等着
export function think(mob, context) {
  const { target } = context;
  gather(mob, context);
  if (!mob.getComponent('minecraft:riding')) linger(mob, target, () => !canSee(mob, target), () => {
    hold(mob, 4);
    mob.lookAt(target.getHeadLocation());
  });
}

const DUST = { 'minecraft:stray': TONE.frost, 'minecraft:bogged': TONE.mold, 'minecraft:parched': TONE.dust }; // 走到哪掉到哪
mind(TYPES.filter((type) => type !== 'resurge:skeleton_raged'), (mob, context) => {
  if (dying(mob)) return crumble(mob);
  if (OWN.includes(mob.typeId)) return think(mob, context);
  motes(mob.dimension, above(mob.location, 1), DUST[mob.typeId], 1, 0.4);
  gather(mob, context);
});

// 倒在地上的不放箭。骷髅躺着的时候原版 AI 是停的，不用管
system.runInterval(() => {
  for (const id of lying) {
    const mob = world.getEntity(id);
    if (LAST[mob?.typeId]) slacken(mob);
  }
}, 5);

// ---- 死门：它抖得快要散了，不用打，过十来秒自己就散架。谁打它，谁也跟着疼 ----
function crumble(mob) {
  motes(mob.dimension, above(mob.location, 1), TONE.ash, 3, 0.4);
  mob.dimension.playSound('hit.bone_block', mob.location, { pitch: 0.6, volume: 0.8 });
}
world.afterEvents.entityHurt.subscribe(({ hurtEntity: mob, damageSource: { cause, damagingEntity: foe } }) => {
  if (!BLOWS.includes(cause) || !foe?.isValid || !mob.isValid || !dying(mob)) return;
  foe.applyDamage(CONFIG.death_door_reflect, { cause: 'magic', damagingEntity: mob });
  motes(foe.dimension, above(foe.location, 1.2), TONE.ash, 6, 0.4);
  foe.dimension.playSound('dig.bone_block', foe.location, { pitch: 0.6, volume: 1.5 });
}, { entityTypes: ['minecraft:skeleton'] });

// ---- 流浪者、沼骸、焦骷髅的第二条命：倒下，静一会儿，炸开一圈。退到圈外就没事 ----
const LAST = {
  'minecraft:stray': { sounds: ['block.frosted_ice.break', 'random.glass'], strike(p) {
    p.addEffect('slowness', BURST.frost_seconds * 20, { amplifier: 3, showParticles: false });
    p.applyDamage(BURST.frost_damage, { cause: 'freezing' });
  } },
  'minecraft:bogged': { sounds: ['break.spore_blossom', 'mob.slime.squish'], strike(p) { p.addEffect('poison', BURST.spore_seconds * 20, { showParticles: false }); } },
  'minecraft:parched': { sounds: ['block.sand.ambient', 'dig.sand'], strike(p) { p.addEffect('blindness', BURST.sand_seconds * 20, { showParticles: false }); } },
};
function burst(mob, killer) {
  const dim = mob.dimension, at = mob.location, facing = mob.getRotation(), { sounds, strike } = LAST[mob.typeId];
  lying.add(mob.id); // 炸开之前一直躺着
  during(mob, BURST.warn_ticks, (n) => {
    hold(mob, 4);
    mob.setRotation(facing);
    if (n % 8 !== 1) return;
    ring(dim, at, BURST.radius);
    dim.playSound(sounds[0], at, { pitch: 0.4 + n / BURST.warn_ticks * 0.4, volume: 1.5 });
  }, () => {
    dim.playSound(sounds[1], at, { pitch: 0.6, volume: 2 });
    motes(dim, above(at, 1), DUST[mob.typeId], 60, BURST.radius * 0.8);
    for (const p of playersIn(dim, { location: at, maxDistance: BURST.radius })) strike(p);
    lying.delete(mob.id);
    mob.applyDamage(1000, { cause: 'entityAttack', damagingEntity: killer?.isValid ? killer : undefined });
  });
}
for (const type of Object.keys(LAST)) {
  secondLife(type, { chance: BURST.chance, fall: type === 'minecraft:parched' ? 'parched' : 'zombie', voice: [`mob.${type.split(':')[1]}.death`], last: true, begin: burst });
}
