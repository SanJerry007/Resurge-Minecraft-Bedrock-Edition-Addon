// 第二条命：受到致命一击时，按月相决定是死去，还是倒在地上，静一会儿，直挺挺地起来，接着做刚才的事。
//   secondLife('minecraft:zombie', { chance: [0, ...], fall: 'zombie', voice: ['mob.zombie.death', 'mob.zombie.say'], begin(mob, killer, yaw) {} })
//   fall 是哪种体型的倒法（animations/body 里的 fall_ 和 lie_），不写就不倒，马上 begin。骑着东西的、周围躺不下的，在原地垂下头
//   voice 是倒下和起来时的声音，起来的那声低一截。last: true 表示它不再起来，躺着做完最后一件事。drop(mob) 在倒下的那一刻调用。begin 的 yaw 是它躺的方向，没躺下就是 undefined
// 每只生物只掷一次骰。躺着的时候它不动、不出声，打不着它，它也打不着人；血量停在被打之前。死在割耳刀下的没有第二条命。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from './blocks.js';
import { bend, free, take } from './body.js';
import { TONE, motes } from './fx.js';
import { alive, beforeHurt, healthOf } from './health.js';
import { during, getUp, layDown, lying, memoryOf } from './mind.js';
import { moonLevel } from './moon.js';
import { mountOf } from './senses.js';
import { cell, flat, shift } from './space.js';
import { hold, standing } from './walker.js';

const { still_ticks: STILL, rise_ticks: RISE } = CONFIG.second_life;
export const FINAL = ['void', 'selfDestruct', 'suicide', 'override']; // 掉进虚空、被指令杀死，不给第二条命
const lives = new Map(); // 类型 -> { chance, fall, voice, last, begin, allow }
const spent = new Set(); // 掷过骰的生物 id

export const secondLife = (typeId, spec) => lives.set(typeId, spec);
// 已经处在第二条命里的生物，不再复生
export const spend = (mob) => spent.add(mob.id);
// 按月相掷一次骰
export const revives = (chance) => Math.random() < chance[moonLevel()];
export const severed = ({ cause, damagingEntity: by }) => cause === 'entityAttack' && by?.typeId === 'minecraft:player'
  && by.getComponent('minecraft:equippable').getEquipment('Mainhand')?.typeId === 'resurge:ear_knife';

const TIP = 7; // 第几刻整个身子着地
const LONG = { spider: 0, creeper: 1, baby: 1, enderman: 2.7 }; // 各种体型躺平以后，身子在站的地方后面占几格，不写是 1.8 格

// 倒下以后朝哪边：后面得有够它躺的平地，朝着原来的方向躺不下，就挑转得最少的一边。哪边都躺不下返回 undefined
export function bed(mob, long = 1.8) {
  const dim = mob.dimension, at = mob.location, { y: yaw } = mob.getRotation(), feet = standing(dim, at).y;
  const free = (one) => {
    const angle = one * Math.PI / 180, x = Math.sin(angle), z = -Math.cos(angle); // 身子后面
    return [1 / 3, 2 / 3, 1].every((part) => [-0.3, 0.3].every((side) => {
      const c = { ...cell(shift(at, x * long * part - z * side, 0, z * long * part + x * side)), y: feet };
      return !kindAt(dim, c).floor && kindAt(dim, shift(c, 0, -1, 0)).floor;
    }));
  };
  return [yaw, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => i * 45)].sort((a, b) => Math.abs(bend(a - yaw)) - Math.abs(bend(b - yaw))).find(free);
}

// 身子砸在地上：闷闷的一声，身子两边压起一点灰
function thud(mob, yaw, long) {
  const angle = yaw * Math.PI / 180, along = (part) => shift(mob.location, Math.sin(angle) * long * part, 0.3, -Math.cos(angle) * long * part);
  mob.dimension.playSound('damage.fallsmall', along(0.5), { pitch: 0.8, volume: 0.6 });
  for (const part of [0, 0.5, 1]) motes(mob.dimension, along(part), TONE.dust, 4, 0.5);
}

// 朝 yaw 那边躺下，yaw 是 undefined 就在原地垂下头。拿到的函数每刻调用一次，n 是倒下以后第几刻
export function topple(mob, yaw, long = 1.8) {
  const { x, y } = mob.getRotation(), riding = mountOf(mob), turn = yaw === undefined ? 0 : bend(yaw - y);
  let spot, down = yaw === undefined || mob.isInWater;
  return (n) => {
    const at = mob.location, rotation = { x, y: riding?.isValid ? riding.getRotation().y : y + turn * Math.min(1, n / TIP) };
    if (spot) take(mob, 4); else hold(mob, 4);
    if (spot && flat(at, spot) > 0.02) mob.teleport({ ...spot, y: at.y }, { rotation }); else mob.setRotation(rotation); // 别的生物会从它身上挤过去
    if (!riding && mob.isOnGround) spot ??= at;
    if (!down && spot && n >= TIP) {
      down = true;
      thud(mob, yaw, long);
    }
  };
}

function lie(mob, { fall, voice = [], last, drop }, then) {
  const dim = mob.dimension, shape = mob.getComponent('minecraft:is_baby') ? 'baby' : fall, long = LONG[shape];
  const yaw = mountOf(mob) ? undefined : bed(mob, long), step = topple(mob, yaw, long);
  free(mob);
  layDown(mob);
  drop?.(mob);
  mob.getComponent('minecraft:rideable')?.ejectRiders(); // 骑在它身上的，先掉下来
  memoryOf(mob).hurt = system.currentTick; // 做到一半的事也停下
  if (voice[0]) dim.playSound(voice[0], mob.location);
  mob.playAnimation(`animation.resurge.${last ? 'lie' : 'fall'}_${yaw === undefined ? 'rider' : shape}`, { controller: 'resurge.pose' });
  during(mob, last ? STILL : STILL + RISE, (n) => {
    step(n);
    if (n === STILL && !last && voice[1]) dim.playSound(voice[1], mob.location, { pitch: 0.6 });
  }, () => {
    getUp(mob);
    then(yaw);
  });
}

beforeHurt((event) => {
  const { hurtEntity: mob, damageSource } = event, spec = lives.get(mob.typeId);
  if (FINAL.includes(damageSource.cause)) return;
  if (lying.has(mob.id) || lying.has(damageSource.damagingEntity?.id)) event.cancel = true;
  if (event.cancel || !spec || spent.has(mob.id) || healthOf(mob).currentValue > 0) return;
  if (spec.allow && !spec.allow(mob, damageSource)) return;
  spent.add(mob.id);
  if (severed(damageSource) || !revives(spec.chance)) return;
  event.cancel = true;
  const killer = damageSource.damagingEntity, begin = (yaw) => spec.begin(mob, killer?.isValid ? killer : undefined, yaw);
  system.run(() => {
    if (!alive(mob)) return;
    if (spec.fall) lie(mob, spec, begin); else begin();
  });
});
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => spent.delete(removedEntityId));
