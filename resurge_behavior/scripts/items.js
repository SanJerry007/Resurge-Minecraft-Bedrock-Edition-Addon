// 物品的作用。数值在 config.js 的 items 里。
import { world, system, ItemStack } from '@minecraft/server';
import CONFIG from './config.js';
import { PHASES, isNight, moonLevel } from './core/moon.js';
import { offer } from './mobs/moonitar.js';

const I = CONFIG.items;
const SCENT = 'resurge_scent'; // 实体 JSON 的索敌规则也用这个标签
const TRIDENT = 'resurge:thunder_trident';
const BOW = 'resurge:night_watcher_bow';
export const mainhand = (e) => e.getComponent('minecraft:equippable')?.getEquipment('Mainhand');
const isUndead = (e) => !!e.getComponent('minecraft:type_family')?.hasTypeFamily('undead');
const effects = (e, list, seconds) => {
  for (const [name, amplifier] of list) e.addEffect(name, seconds * 20, { amplifier });
};

// ---- 食物 ----
const BODY = [[1, 'resistance', 180, 1], [1, 'strength', 180, 0], [1, 'slowness', 180, 1]];
const FOOD = { // 物品: [概率, 效果, 秒, 等级(0 为 1 级)]
  'resurge:rotten_flesh_plus': [[0.1, 'wither', 4, 2], [0.8, 'nausea', 16, 0], [0.8, 'mining_fatigue', 30, 0]],
  'resurge:zombie_brain': [[1, 'weakness', 60, 1], [1, 'nausea', 60, 0], [1, 'mining_fatigue', 60, 2]],
  'resurge:zombie_body': BODY,
  'resurge:skeleton_body': BODY,
};
world.afterEvents.itemCompleteUse.subscribe(({ source, itemStack }) => {
  for (const [chance, effect, seconds, amplifier] of FOOD[itemStack.typeId] ?? []) {
    if (Math.random() < chance) source.addEffect(effect, seconds * 20, { amplifier });
  }
  if (itemStack.typeId === 'resurge:zombie_brain') {
    const [min, max] = I.zombie_brain.experience;
    source.addExperience(min + Math.floor(Math.random() * (max - min + 1)));
    source.playSound('random.levelup', { volume: 0.4 });
  }
});

// ---- 右键使用。返回 false 表示没有用掉 ----
const USE = {
  'resurge:red_energy_core'(p) {
    const { seconds, after_seconds: after } = I.red_core;
    effects(p, [['strength', 1], ['speed', 1], ['haste', 1]], seconds);
    p.dimension.playSound('mob.ravager.roar', p.location);
    system.runTimeout(() => { if (p.isValid) effects(p, [['weakness', 1], ['slowness', 0], ['hunger', 1]], after); }, seconds * 20);
  },
  'resurge:blue_energy_core'(p) {
    effects(p, [['absorption', 3], ['resistance', 0]], I.blue_core.seconds);
    p.dimension.playSound('beacon.power', p.location);
  },
  'resurge:lightning_energy_core'(p) {
    const range = { maxDistance: I.lightning_core.range };
    const at = p.getEntitiesFromViewDirection(range)[0]?.entity.location ?? p.getBlockFromViewDirection(range)?.block.location;
    if (!at) return false;
    for (let i = 0; i < I.lightning_core.bolts; i++) {
      system.runTimeout(() => { if (p.isValid) p.dimension.spawnEntity('minecraft:lightning_bolt', at); }, 1 + i * 10);
    }
  },
  'resurge:moon_silk'(p) {
    effects(p, [['slow_falling', 0], ['jump_boost', 2], ['speed', 0]], I.moon_silk.seconds);
    p.dimension.playSound('mob.phantom.swoop', p.location);
  },
  'resurge:zombie_leather'(p) {
    p.addTag(SCENT);
    p.setDynamicProperty('resurge:scent_until', Date.now() + I.zombie_leather.seconds * 1000);
    p.onScreenDisplay.setActionBar('§2你闻起来像它们的同类');
    p.dimension.playSound('mob.slime.squish', p.location);
  },
  'resurge:moon_debris'(p) {
    const phase = world.getMoonPhase(), days = (8 - phase) % 8;
    p.onScreenDisplay.setActionBar(`${PHASES[phase]}，${days ? `${days} 天后满月` : '今晚满月'}`);
    return false;
  },
  'resurge:moon_gift'(p) {
    p.runCommand('loot spawn ~~1~ loot "specials/moon_gift"');
    p.dimension.playSound('random.levelup', p.location);
  },
  // 白天举起权杖，月相往前走一天
  'resurge:moon_scepter'(p) {
    const wait = (world.getDynamicProperty('resurge:scepter_ready') ?? 0) - world.getDay(), late = world.getTimeOfDay() >= CONFIG.night.omen_time;
    if (wait > 0 || late) {
      p.onScreenDisplay.setActionBar(late ? '§7太阳落山以后，今晚的月亮已经定了' : `§7权杖还在积攒月光，${wait} 天后才能再用`);
      return false;
    }
    world.setAbsoluteTime(world.getAbsoluteTime() + 24000);
    world.setDynamicProperty('resurge:scepter_ready', world.getDay() + I.moon_scepter.rest_days);
    world.sendMessage(`§b月之权杖被举起，今晚是${PHASES[world.getMoonPhase()]}`);
    for (const q of world.getAllPlayers()) q.playSound('beacon.power', { pitch: 0.6 });
    return false;
  },
  // 对着月石砖祭坛献出，召唤月神；否则延续自己的生命
  'resurge:ritual_stone'(p) {
    const offered = offer(p);
    if (offered !== undefined) return offered;
    const uses = (p.getDynamicProperty('resurge:life') ?? 0) + 1;
    if (uses > I.ritual_stone.max_uses) {
      p.onScreenDisplay.setActionBar('§7祭石没有回应');
      return false;
    }
    p.setDynamicProperty('resurge:life', uses);
    p.setDynamicProperty('resurge:hunted_until', Date.now() + I.ritual_stone.hunted_minutes * 60000);
    p.triggerEvent(`resurge:life_${uses}`);
    p.dimension.playSound('mob.wither.spawn', p.location, { volume: 0.5 });
    p.onScreenDisplay.setActionBar('§4生命得到延续，亡灵循声而来');
  },
};

export function consume(player) {
  if (player.getGameMode() === 'Creative') return;
  const box = player.getComponent('minecraft:inventory').container, slot = player.selectedSlotIndex, stack = box.getItem(slot);
  if (stack?.amount > 1) {
    stack.amount--;
    box.setItem(slot, stack);
  } else box.setItem(slot);
}

const readyAt = new Map(); // 玩家 id + 物品 -> 冷却结束的刻
world.afterEvents.itemUse.subscribe(({ source, itemStack }) => {
  const use = USE[itemStack.typeId], key = source.id + itemStack.typeId, now = system.currentTick;
  if (!use || now < (readyAt.get(key) ?? 0) || use(source) === false) return;
  const cooldown = itemStack.getComponent('minecraft:cooldown');
  if (cooldown) {
    readyAt.set(key, now + cooldown.cooldownTicks);
    cooldown.startCooldown(source);
  }
  consume(source);
});

// ---- 尸臭：僵尸会忽略你，直到时间到，或者你先动手 ----
const washOff = (p) => {
  p.removeTag(SCENT);
  p.setDynamicProperty('resurge:scent_until', undefined);
  p.onScreenDisplay.setActionBar('§7尸臭散去了');
};
world.afterEvents.entityHurt.subscribe(({ hurtEntity, damageSource }) => {
  const by = damageSource.damagingEntity;
  if (by?.typeId === 'minecraft:player' && by.hasTag(SCENT) && hurtEntity.getComponent('minecraft:type_family')?.hasTypeFamily('zombie')) washOff(by);
});

// ---- 守夜人：夜晚射出的箭对亡灵有额外伤害，手持时能看清黑夜 ----
const nightArrows = new Set();
world.afterEvents.entitySpawn.subscribe(({ entity }) => {
  if (!entity.isValid || entity.typeId !== 'minecraft:arrow') return;
  const owner = entity.getComponent('minecraft:projectile')?.owner;
  if (owner?.typeId !== 'resurge:night_watcher' && (owner?.typeId !== 'minecraft:player' || mainhand(owner)?.typeId !== BOW)) return;
  entity.triggerEvent('resurge:player_night_watcher_bow_arrow');
  if (isNight()) nightArrows.add(entity.id);
});
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => nightArrows.delete(removedEntityId));

// ---- 雷霆三叉戟：投掷后回到手中 ----
const thrown = new Map(); // 玩家 id -> { player, stack, due }
world.afterEvents.itemReleaseUse.subscribe(({ source, itemStack }) => {
  if (itemStack?.typeId === TRIDENT && source.getGameMode() !== 'Creative') thrown.set(source.id, { player: source, stack: itemStack, due: system.currentTick + 200 });
});

world.afterEvents.projectileHitEntity.subscribe((event) => {
  const { projectile, source } = event, target = event.getEntityHit()?.entity;
  if (nightArrows.delete(projectile.id) && target?.isValid && isUndead(target)) {
    const bonus = I.night_watcher.bonus_damage[moonLevel()];
    // 等受击无敌过去再结算，不然会被箭本身的伤害抵掉
    system.runTimeout(() => { if (target.isValid) target.applyDamage(bonus, { cause: 'magic', damagingEntity: source?.isValid ? source : undefined }); }, 10);
    target.addEffect('slowness', I.night_watcher.slow_seconds * 20, { amplifier: 1 });
  }
  recall(projectile, source);
});
world.afterEvents.projectileHitBlock.subscribe(({ projectile, source }) => recall(projectile, source));

function recall(projectile, source) {
  const t = projectile.typeId === 'resurge:thrown_thunder_trident' && thrown.get(source?.id);
  if (!t) return;
  t.due = system.currentTick + I.thunder_trident.return_seconds * 20;
  t.projectile = projectile;
}

function giveBack({ player, stack, projectile }) {
  if (projectile?.isValid) projectile.remove();
  const box = player.getComponent('minecraft:inventory').container, wear = stack.getComponent('minecraft:durability');
  if (wear && ++wear.damage >= wear.maxDurability) return;
  const rest = box.addItem(stack);
  if (rest) player.dimension.spawnItem(rest, player.location);
  player.dimension.playSound('item.trident.return', player.location);
}

system.runInterval(() => {
  const now = system.currentTick;
  for (const [id, t] of thrown) {
    if (now < t.due) continue;
    thrown.delete(id);
    if (t.player.isValid) giveBack(t);
  }
}, 4);
system.runInterval(() => {
  for (const p of world.getAllPlayers()) {
    if (p.hasTag(SCENT) && Date.now() > (p.getDynamicProperty('resurge:scent_until') ?? 0)) washOff(p);
    if (isNight() && mainhand(p)?.typeId === BOW) p.addEffect('night_vision', 260, { showParticles: false });
  }
}, 40);
