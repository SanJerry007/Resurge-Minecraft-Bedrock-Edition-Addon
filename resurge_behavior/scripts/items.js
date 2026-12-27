// 物品的作用。数值在 config.js 的 items 里。
import { EnchantmentType, ItemStack, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { isNight, moonLevel } from './core/moon.js';
import { distance } from './core/space.js';
import { smear } from './scent.js';

const I = CONFIG.items;
const TRIDENT = 'resurge:thunder_trident';
const BOW = 'resurge:night_watcher_bow';
export const mainhand = (e) => e.getComponent('minecraft:equippable')?.getEquipment('Mainhand');
const effects = (e, list, seconds) => {
  for (const [name, amplifier] of list) e.addEffect(name, seconds * 20, { amplifier, showParticles: false });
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
    if (Math.random() < chance) source.addEffect(effect, seconds * 20, { amplifier, showParticles: false });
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
    const { range, bolts } = I.lightning_core, block = p.getBlockFromViewDirection({ maxDistance: range * 2 })?.block.location; // 对方块，maxDistance 数的是穿过几格，斜着看不够远
    const at = p.getEntitiesFromViewDirection({ maxDistance: range })[0]?.entity.location ?? (block && distance(p.getHeadLocation(), block) <= range ? block : undefined);
    if (!at) return false;
    for (let i = 0; i < bolts; i++) {
      system.runTimeout(() => { if (p.isValid) p.dimension.spawnEntity('minecraft:lightning_bolt', at); }, 1 + i * 10);
    }
  },
  'resurge:moon_silk'(p) {
    effects(p, [['slow_falling', 0], ['jump_boost', 2], ['speed', 0]], I.moon_silk.seconds);
    p.dimension.playSound('armor.equip_elytra', p.location, { pitch: 0.7 });
  },
  'resurge:zombie_leather': smear,
  'resurge:moon_gift'(p) {
    p.runCommand('loot spawn ~~1~ loot "specials/moon_gift"');
    p.dimension.playSound('random.chestopen', p.location, { pitch: 0.7 });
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

// ---- 书：箱子里没人翻过的那本，换成打开箱子的人还没见过的。没翻过的，战利品表在灰字里留了一行空白 ----
const UNREAD = '§r', SEEN = 'resurge:books';
function unseen(p) {
  const loot = world.getLootTableManager(), all = loot.getLootTable('books/scattered').pools[0].entries.map(({ path }) => path.slice('loot_tables/'.length, -'.json'.length));
  let seen = p.getDynamicProperty(SEEN)?.split(' ') ?? [], left = all.filter((id) => !seen.includes(id));
  if (!left.length) [seen, left] = [[], all]; // 都见过了，从头再来
  const id = left[Math.floor(Math.random() * left.length)], [book] = loot.generateLootFromTable(loot.getLootTable(id));
  p.setDynamicProperty(SEEN, [...seen, id].join(' '));
  book.setLore();
  return book;
}
world.afterEvents.blockContainerOpened.subscribe(({ block, openSource: { entity: p } }) => {
  const box = block.getComponent('minecraft:inventory')?.container;
  if (p?.typeId !== 'minecraft:player') return;
  for (let i = 0; i < (box?.size ?? 0); i++) if (box.getItem(i)?.getLore()[0] === UNREAD) box.setItem(i, unseen(p));
});

// ---- 守夜人：夜晚射出的箭对亡灵有额外伤害，手持时能看清黑夜 ----
const nightArrows = new Set();
world.afterEvents.entitySpawn.subscribe(({ entity }) => {
  if (!entity.isValid || entity.typeId !== 'minecraft:arrow') return;
  const owner = entity.getComponent('minecraft:projectile')?.owner;
  if (owner?.typeId !== 'resurge:night_watcher' && (owner?.typeId !== 'minecraft:player' || mainhand(owner)?.typeId !== BOW)) return;
  if (isNight()) nightArrows.add(entity.id);
});
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => nightArrows.delete(removedEntityId));

// ---- 雷霆三叉戟：投掷后回到手中。没等它回来就退出了的，记在人身上，下次进来时还给他 ----
const OWED = 'resurge:tridents';
const flying = new Map(); // 弹射物 id -> { player, stack, projectile, due }
const hands = new Map(); // 玩家 id -> 刚刚松手扔出去的那一把
world.afterEvents.itemReleaseUse.subscribe(({ source: { id }, itemStack }) => {
  if (itemStack?.typeId !== TRIDENT) return;
  hands.set(id, itemStack);
  system.runTimeout(() => { if (hands.get(id) === itemStack) hands.delete(id); }, 2);
});
world.afterEvents.entitySpawn.subscribe(({ entity: projectile }) => {
  if (!projectile.isValid || projectile.typeId !== 'resurge:thrown_thunder_trident') return;
  const player = projectile.getComponent('minecraft:projectile')?.owner;
  system.run(() => { // 出手和飞出来是同一刻的两件事，谁先谁后不一定
    const stack = hands.get(player?.id);
    if (!stack || !player.isValid || player.getGameMode() === 'Creative') return;
    hands.delete(player.id);
    flying.set(projectile.id, { player, stack, projectile, due: system.currentTick + 200 });
    owe(player);
  });
});
function owe(player) {
  const list = [...flying.values()].filter((t) => t.player.id === player.id).map(({ stack }) => ({
    wear: stack.getComponent('minecraft:durability').damage, name: stack.nameTag,
    magic: stack.getComponent('minecraft:enchantable').getEnchantments().map(({ type, level }) => [type.id, level]),
  }));
  player.setDynamicProperty(OWED, list.length ? JSON.stringify(list) : undefined);
}
world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (!initialSpawn) return;
  for (const { wear, name, magic } of JSON.parse(player.getDynamicProperty(OWED) ?? '[]')) {
    const stack = new ItemStack(TRIDENT);
    stack.getComponent('minecraft:durability').damage = wear;
    stack.nameTag = name;
    stack.getComponent('minecraft:enchantable').addEnchantments(magic.map(([id, level]) => ({ type: new EnchantmentType(id), level })));
    giveBack({ player, stack });
  }
  player.setDynamicProperty(OWED);
});

world.afterEvents.projectileHitEntity.subscribe((event) => {
  const { projectile, source } = event, target = event.getEntityHit()?.entity;
  if (nightArrows.delete(projectile.id) && target?.isValid && target.matches({ families: ['undead'] })) {
    const bonus = I.night_watcher.bonus_damage[moonLevel()];
    // 等受击无敌过去再结算，不然会被箭本身的伤害抵掉
    system.runTimeout(() => { if (target.isValid) target.applyDamage(bonus, { cause: 'magic', damagingEntity: source?.isValid ? source : undefined }); }, 10);
    target.addEffect('slowness', I.night_watcher.slow_seconds * 20, { amplifier: 1, showParticles: false });
  }
  recall(projectile);
});
world.afterEvents.projectileHitBlock.subscribe(({ projectile }) => recall(projectile));

function recall({ id }) {
  const t = flying.get(id);
  if (t) t.due = Math.min(t.due, system.currentTick + I.thunder_trident.return_seconds * 20);
}

function giveBack({ player, stack }) {
  const wear = stack.getComponent('minecraft:durability'), tough = stack.getComponent('minecraft:enchantable').getEnchantment('unbreaking')?.level ?? 0;
  if (Math.random() * 100 < wear.getDamageChance(tough) && ++wear.damage >= wear.maxDurability) return player.dimension.playSound('random.break', player.location);
  const rest = player.getComponent('minecraft:inventory').container.addItem(stack);
  if (rest) player.dimension.spawnItem(rest, player.location);
  player.dimension.playSound('item.trident.return', player.location);
}

system.runInterval(() => {
  for (const [id, t] of flying) {
    if (system.currentTick < t.due) continue;
    flying.delete(id);
    if (t.projectile.isValid) t.projectile.remove();
    if (!t.player.isValid) continue;
    giveBack(t);
    owe(t.player);
  }
}, 4);
system.runInterval(() => {
  for (const p of world.getAllPlayers()) {
    if (isNight() && mainhand(p)?.typeId === BOW) p.addEffect('night_vision', 260, { showParticles: false });
  }
}, 40);
