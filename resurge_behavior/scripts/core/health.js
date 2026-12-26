// 生命与受伤。能取消或改动伤害的规则都从 beforeHurt 登记，按登记的先后执行。
// 事件触发时读到的血量已经是扣除之后的数，取消之后会恢复。正在变身的生物那一刻已经不在了，整件事跳过。
import { world } from '@minecraft/server';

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

const rules = [];
export const beforeHurt = (rule) => rules.push(rule);
world.beforeEvents.entityHurt.subscribe((event) => {
  if (event.hurtEntity?.isValid) for (const rule of rules) rule(event);
});
