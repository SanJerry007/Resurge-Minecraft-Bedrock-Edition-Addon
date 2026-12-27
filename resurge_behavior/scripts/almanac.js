// 月历：第一页是今后八夜的月相，后面只有你见过的怪物，一种两三句。第一次进入世界时送一本。
import { ItemStack, system, world } from '@minecraft/server';
import { ActionFormData } from '@minecraft/server-ui';
import { PAGES } from './almanac_pages.js';
import CONFIG from './config.js';
import { PHASES, phaseOn } from './core/moon.js';
import { canSee, isWatching } from './core/senses.js';

const ALMANAC = 'resurge:almanac', SEEN = 'resurge:seen'; // SEEN 是玩家见过的怪物，用空格隔开，新见到的在前
const NIGHTS = ['今晚', '明晚', '后天晚上', '第四晚', '第五晚', '第六晚', '第七晚', '第八晚'];

// ---- 见过：离得近、看见了，或者动过手。狂暴的和原来那种算一种 ----
const kindOf = (mob) => mob.typeId.replace(/^.*:|_raged$/g, '');
const metBy = (p) => (p.getDynamicProperty(SEEN) ?? '').split(' ').filter((id) => PAGES[id]);
function meet(p, mobs, sees = () => true) {
  const met = metBy(p), before = met.length;
  for (const mob of mobs) {
    const id = kindOf(mob);
    if (PAGES[id] && !met.includes(id) && sees(mob)) met.unshift(id);
  }
  if (met.length > before) p.setDynamicProperty(SEEN, met.join(' '));
}
system.runInterval(() => {
  for (const p of world.getAllPlayers()) {
    const near = p.dimension.getEntities({ families: ['mob'], location: p.location, maxDistance: CONFIG.almanac.range });
    meet(p, near, (mob) => isWatching(p, mob.getHeadLocation()) && canSee(p, mob));
  }
}, 40);
world.afterEvents.entityHurt.subscribe(({ hurtEntity: hurt, damageSource: { damagingEntity: by } }) => {
  if (by?.typeId === 'minecraft:player') meet(by, [hurt]);
  else if (by && hurt.typeId === 'minecraft:player') meet(hurt, [by]);
});

// ---- 翻开 ----
function cover() {
  const today = world.getDay() + (world.getTimeOfDay() >= CONFIG.moon.dawn ? 1 : 0); // 天亮以后，今晚就是下一夜
  return NIGHTS.map((night, i) => `${night}：${PHASES[phaseOn(today + i)]}`).join('\n');
}
const show = (p, form, then) => {
  p.playSound('item.book.page_turn');
  form.show(p).then(({ canceled, selection }) => { if (!canceled) then(selection); }, () => { /* 看到一半离开了 */ });
};
function open(p) {
  const met = metBy(p), form = new ActionFormData().title('月历').body(cover());
  for (const id of met) form.button(PAGES[id].title, PAGES[id].icon);
  if (!met.length) form.button('合上'); // 一个按钮都没有的页面，客户端会弹出报错
  show(p, form, (i) => {
    if (!met.length) return;
    const { title, text } = PAGES[met[i]];
    show(p, new ActionFormData().title(title).body(text).button('返回'), () => open(p));
  });
}

world.afterEvents.itemUse.subscribe(({ source, itemStack }) => {
  if (itemStack.typeId === ALMANAC) open(source);
});

world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (!initialSpawn || player.getDynamicProperty(ALMANAC)) return;
  player.setDynamicProperty(ALMANAC, true);
  system.runTimeout(() => {
    if (!player.isValid) return;
    const rest = player.getComponent('minecraft:inventory').container.addItem(new ItemStack(ALMANAC));
    if (rest) player.dimension.spawnItem(rest, player.location);
  }, 40);
});
