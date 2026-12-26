// 受伤之前：能取消或改动伤害的规则都从这里登记，按登记的先后执行。
// 事件触发时血量已经是扣除之后的数，取消之后会恢复。正在变身的生物那一刻已经不在了，整件事跳过。
import { world } from '@minecraft/server';

const rules = [];
export const beforeHurt = (rule) => rules.push(rule);
world.beforeEvents.entityHurt.subscribe((event) => {
  if (event.hurtEntity?.isValid) for (const rule of rules) rule(event);
});
