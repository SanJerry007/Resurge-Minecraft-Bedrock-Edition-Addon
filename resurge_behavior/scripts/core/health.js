// 生命与受伤。能取消或改动伤害的规则都从 beforeHurt 登记，按登记的先后执行。
// 事件触发时读到的血量已经是扣除之后的数，取消之后会恢复。正在变身的生物那一刻已经不在了，整件事跳过。
import { system, world } from '@minecraft/server';

export const healthOf = (e) => e.getComponent('minecraft:health');
// 倒地的那一秒里实体还在，但已经死了：正在蓄的招、正在走的路都要停下
export const alive = (e) => e.isValid && healthOf(e)?.currentValue > 0;
// 把生命设成上限的几成
export function restore(e, share) {
  const health = healthOf(e);
  health.setCurrentValue(health.effectiveMax * share);
}
// 恢复 amount 点，不超过上限
export function heal(e, amount) {
  const health = healthOf(e);
  health.setCurrentValue(Math.min(health.effectiveMax, health.currentValue + amount));
}
// 就此死去，算在 killer 头上：经验和只有玩家才打得出的东西照掉
export const finish = (mob, killer) => mob.applyDamage(1000, killer?.isValid ? { cause: 'entityAttack', damagingEntity: killer } : undefined);
// 叫停：这些怪物当场一起倒下，身上什么也不掉。掉不掉东西要到这一刻的末尾才算，所以规则下一刻再改回来
export const FELLED = 'resurge:felled'; // 被叫倒的带着这个标签
let quiet = false;
export function fell(mobs) {
  const rules = world.gameRules, loot = rules.doMobLoot;
  if (!quiet) {
    quiet = true;
    rules.doMobLoot = false;
    system.run(() => {
      rules.doMobLoot = loot;
      quiet = false;
    });
  }
  for (const mob of mobs) if (alive(mob)) {
    mob.addTag(FELLED);
    mob.kill();
  }
}

const rules = [];
export const beforeHurt = (rule) => rules.push(rule);
const doused = new Set(); // 这一刻挡下了一击、正要把火扑灭的
world.beforeEvents.entityHurt.subscribe((event) => {
  const { hurtEntity: mob, damageSource: { cause } } = event;
  if (!mob?.isValid) return;
  const { id } = mob;
  if (cause === 'fireTick' && doused.has(id)) { event.cancel = true; return; }
  for (const rule of rules) rule(event);
  if (!event.cancel || doused.has(id)) return;
  // 带火的武器先点着人再算伤害，伤害挡下了，火也得扑灭
  doused.add(id);
  system.run(() => {
    doused.delete(id);
    if (mob.isValid) mob.extinguishFire(false);
  });
});
