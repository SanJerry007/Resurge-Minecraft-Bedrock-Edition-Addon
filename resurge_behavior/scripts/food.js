// 食物的状态效果。新版物品不再支持 JSON 里的 on_consume 事件，改由脚本实现。
import { world } from '@minecraft/server';

// 物品: [概率, 效果, 秒, 等级(0 为 1 级)]
const BODY = [[1, 'resistance', 180, 1], [1, 'strength', 180, 0], [1, 'slowness', 180, 1]];
const FOOD = {
  'resurge:rotten_flesh_plus': [[0.1, 'wither', 4, 2], [0.8, 'nausea', 16, 0], [0.8, 'mining_fatigue', 30, 0]],
  'resurge:zombie_brain': [[1, 'weakness', 60, 1], [1, 'nausea', 60, 0], [1, 'mining_fatigue', 60, 2]],
  'resurge:zombie_body': BODY,
  'resurge:skeleton_body': BODY,
};

world.afterEvents.itemCompleteUse.subscribe(({ source, itemStack }) => {
  for (const [chance, effect, seconds, amplifier] of FOOD[itemStack.typeId] ?? []) {
    if (Math.random() < chance) source.addEffect(effect, seconds * 20, { amplifier });
  }
});
