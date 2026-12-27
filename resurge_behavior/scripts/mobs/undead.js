// 亡灵：死而复生，和满月、血月里的狂暴。狂暴骷髅自己的本事在 raged_skeleton.js。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { TONE, motes } from '../core/fx.js';
import { alive } from '../core/health.js';
import { during, lying, memoryOf } from '../core/mind.js';
import { isRageNight } from '../core/moon.js';
import { FINAL, secondLife, spend } from '../core/second_life.js';
import { everywhere } from '../core/senses.js';
import { above } from '../core/space.js';

const REBIRTH = CONFIG.rebirth;
const CALM = ['minecraft:zombie', 'minecraft:husk', 'minecraft:frostbite', 'minecraft:drowned', 'minecraft:skeleton'];
const RAGING = ['resurge:zombie_raged', 'resurge:husk_raged', 'resurge:frostbite_raged', 'resurge:drowned_raged', 'resurge:skeleton_raged'];
const OWN_WAY = ['minecraft:frostbite']; // 有自己的第二条命
const VOICES = { // 倒下和起来的声音
  'minecraft:zombie': ['mob.zombie.death', 'mob.zombie.say'], 'minecraft:husk': ['mob.husk.death', 'mob.husk.ambient'],
  'minecraft:drowned': ['mob.drowned.death', 'mob.drowned.say'], 'minecraft:skeleton': ['mob.skeleton.death', 'mob.skeleton.say'],
};

// ---- 死而复生：大多直接狂暴，其余进入逝者不休（僵尸族）或死门（骷髅） ----
for (const type of CALM.filter((t) => !OWN_WAY.includes(t))) {
  secondLife(type, {
    chance: REBIRTH.chance, fall: type === 'minecraft:drowned' ? 'drowned' : 'zombie', voice: VOICES[type], event: type === 'minecraft:skeleton' ? undefined : 'resurge:fallen',
    begin: (mob) => mob.triggerEvent(Math.random() < REBIRTH.rage_share ? 'resurge:rage' : 'resurge:undying'),
  });
}

// ---- 满月和血月的夜里陆续狂暴，天亮后陆续平静 ----
const waiting = new Set(); // 已经安排好的生物 id
function schedule(mob, event, still) {
  if (waiting.has(mob.id)) return;
  waiting.add(mob.id);
  system.runTimeout(() => {
    waiting.delete(mob.id);
    if (alive(mob) && still()) mob.triggerEvent(event);
  }, 1 + Math.floor(Math.random() * CONFIG.moon_rage_seconds * 20));
}
const variant = (mob) => mob.getComponent('minecraft:variant')?.value ?? 0; // 1 为因满月而狂暴
const mark = (mob) => mob.getComponent('minecraft:mark_variant')?.value ?? 0; // 1 为死门或逝者不休

system.runInterval(() => {
  if (isRageNight()) {
    for (const type of CALM) for (const mob of everywhere(type)) {
      if (!waiting.has(mob.id) && !mark(mob) && !mob.getComponent('minecraft:riding') && !mob.hasTag('resurge:captain')) { // 变身会从马上掉下来，骑兵不变
        mob.triggerEvent('resurge:moon_touched');
        schedule(mob, 'resurge:moon_rage', () => isRageNight() && !mark(mob) && !lying.has(mob.id));
      }
    }
  } else {
    for (const type of RAGING) for (const mob of everywhere(type)) if (variant(mob) === 1) schedule(mob, 'resurge:calm', () => !isRageNight());
    for (const type of CALM) for (const mob of everywhere(type)) if (mob.hasComponent('minecraft:is_shaking')) mob.triggerEvent('resurge:calm'); // 到天亮还没轮到它狂暴，就不再发抖
  }
}, 40);

// 狂暴的从海龟蛋上踩过去，蛋就碎了。实体里的 break_blocks 只管撞上侧面，抬脚踩上去的不算
system.runInterval(() => {
  if (!world.gameRules.mobGriefing) return;
  const dim = world.getDimension('overworld');
  for (const { location: { x, y, z } } of dim.getEntities({ families: ['raged'] })) {
    if (dim.getBlock({ x, y, z })?.typeId === 'minecraft:turtle_egg') dim.runCommand(`setblock ${Math.floor(x)} ${Math.floor(y)} ${Math.floor(z)} air destroy`);
  }
}, 3);

// 这样的夜里死去的狂暴亡灵，可能留下月亮的馈赠。叫停的时候一起倒下的不算
world.afterEvents.entityDie.subscribe(({ deadEntity: mob, damageSource }) => {
  if (!RAGING.includes(mob.typeId) || !isRageNight() || FINAL.includes(damageSource.cause)) return;
  const { x, y, z } = mob.location;
  mob.dimension.runCommand(`loot spawn ${x} ${y} ${z} loot "specials/moon_loot"`);
});

// ---- 打了一只，附近的同类都来找你。等它自己先认准是谁打的，再喊 ----
const KIN = [...CALM, 'minecraft:zombie_villager_v2', ...RAGING];
world.afterEvents.entityHurt.subscribe(({ hurtEntity: mob, damageSource }) => {
  if (!KIN.includes(mob.typeId) || damageSource.damagingEntity?.typeId !== 'minecraft:player') return;
  system.runTimeout(() => { if (alive(mob)) mob.triggerEvent('resurge:call'); }, 3);
  system.runTimeout(() => { if (mob.isValid) mob.triggerEvent('resurge:called'); }, 23);
});

// ---- 逝者不休：头往后一仰，喊完这一声，附近就有一只跟着狂暴。没有叫得动的，就不喊了 ----
const MOAN = 15; // 一声接一声，隔多少刻。喊和狂暴写在实体文件的 resurge:send_event 里，这里只管动作
const RESTLESS = 'resurge:restless'; // 它们自己是叫不动的
const HEARERS = { maxDistance: 32, families: ['zombie'], excludeFamilies: ['raged', 'zombie_villager'], excludeTags: ['resurge:captain', 'resurge:lying', RESTLESS] };
function moan(mob) {
  spend(mob);
  if (mob.typeId === 'minecraft:skeleton') return; // 骷髅的同名事件是死门，它不喊
  mob.addTag(RESTLESS);
  during(mob, 600, (n) => { if (n % MOAN === 4 && mob.dimension.getEntities({ ...HEARERS, location: mob.location }).length) mob.playAnimation('animation.resurge.moan'); });
}

// ---- 狂暴：换身子的那一下低吼一声，震落一层锈红的碎屑；天亮后变回去，碎屑又落一层，没有声音。猎杀：吼得更响，这几秒里碎屑一直往下掉 ----
const VOICE = { zombie: 'mob.zombie_raged.say', husk: 'mob.husk_raged.ambient', frostbite: 'mob.frostbite.ambient', drowned: 'mob.drowned_raged.say', skeleton: 'mob.skeleton_raged.say' };
const growl = (mob, options) => mob.dimension.playSound(VOICE[mob.typeId.split(':')[1].replace('_raged', '')], mob.location, options);
const shed = (mob) => motes(mob.dimension, above(mob.getHeadLocation(), -0.6), TONE.rust, 14, 0.5);
function rage(mob) {
  const own = memoryOf(mob);
  if (own.raging || lying.has(mob.id) || mob.hasTag('resurge:captain')) return; // 几只一起喊它，也只吼一声
  own.raging = true;
  growl(mob, { pitch: 0.7 });
  shed(mob);
}
function calm(mob) {
  if (RAGING.includes(mob.typeId)) shed(mob); // 没来得及狂暴的，只是不再发抖
}
function hunt(mob) {
  growl(mob, { pitch: 0.6, volume: 2 });
  during(mob, CONFIG.hunt.seconds * 20, (n) => { if (n % 4 === 0) motes(mob.dimension, above(mob.getHeadLocation(), -0.3), TONE.rust, 2, 0.4); });
}
const TURNS = { 'resurge:undying': moan, 'resurge:rage': rage, 'resurge:moon_rage': rage, 'resurge:calm': calm, 'resurge:hunt_mode': hunt };
world.afterEvents.dataDrivenEntityTrigger.subscribe(({ entity: mob, eventId }) => { if (mob.isValid) TURNS[eventId]?.(mob); });
