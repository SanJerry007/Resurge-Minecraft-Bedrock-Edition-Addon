// 第二条命：受到致命一击时，按月相决定是死去，还是倒在地上，静一会儿，直挺挺地起来，接着做刚才的事。
//   secondLife('minecraft:zombie', { chance: [0, ...], fall: 'zombie', voice: ['mob.zombie.death', 'mob.zombie.say'], begin(mob, killer) {} })
//   fall 是哪种体型的倒法（animations/body 里的 fall_ 和 lie_），不写就不倒，马上 begin。骑着东西的倒不下去，坐在上面垂下头
//   voice 是倒下和起来时的声音，起来的那声低一截。last: true 表示它不再起来，躺着做完最后一件事。drop(mob) 在倒下的那一刻调用
// 每只生物只掷一次骰。躺着的时候它不动、不出声，打不着它，它也打不着人；血量停在被打之前。死在割耳刀下的没有第二条命。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { alive, beforeHurt, healthOf } from './health.js';
import { during, lying } from './mind.js';
import { moonLevel } from './moon.js';
import { mountOf } from './senses.js';
import { hold } from './walker.js';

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

function lie(mob, { fall, voice = [], last, drop }, then) {
  const dim = mob.dimension, facing = mob.getRotation(), riding = mountOf(mob), shape = riding ? 'rider' : mob.getComponent('minecraft:is_baby') ? 'baby' : fall;
  lying.add(mob.id);
  drop?.(mob);
  if (voice[0]) dim.playSound(voice[0], mob.location);
  if (riding || !mob.isInWater) mob.playAnimation(`animation.resurge.${last ? 'lie' : 'fall'}_${shape}`, { controller: 'resurge.pose' });
  during(mob, last ? STILL : STILL + RISE, (n) => {
    hold(mob, 4);
    mob.setRotation(facing);
    if (n === STILL && !last && voice[1]) dim.playSound(voice[1], mob.location, { pitch: 0.6 });
  }, () => {
    lying.delete(mob.id);
    then();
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
  const killer = damageSource.damagingEntity, begin = () => spec.begin(mob, killer?.isValid ? killer : undefined);
  system.run(() => {
    if (!alive(mob)) return;
    if (spec.fall) lie(mob, spec, begin); else begin();
  });
});
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => spent.delete(removedEntityId));
