// 月历：打开先看这几夜的月相，再往里翻怪物、物品、地点和规则。第一次进入世界时送一本。
import { ItemStack, system, world } from '@minecraft/server';
import { ActionFormData } from '@minecraft/server-ui';
import { PAGES } from './almanac_pages.js';
import CONFIG from './config.js';
import { PHASES, eventOn, forecast, moonLevel, phaseOn } from './core/moon.js';

const M = CONFIG.moon;
const ALMANAC = 'resurge:almanac';
const DAYS = ['今晚', '明晚', '后天', '第 4 晚', '第 5 晚', '第 6 晚', '第 7 晚', '第 8 晚'];

// 天亮以后，今晚就是下一夜
const today = () => world.getDay() + (world.getTimeOfDay() >= M.dawn ? 1 : 0);

// 首页：今晚和后面七夜的月相，各有多大机会不平静。出不出活动没法提前知道，天黑以后才写得上
export function cover() {
  const day = today(), seen = world.getTimeOfDay() >= M.dusk && eventOn(day), odds = forecast(day, DAYS.length);
  const rows = DAYS.map((name, i) => `§b${name}§r ${PHASES[phaseOn(day + i)]}，${odds[i] ? `${Math.max(1, Math.round(odds[i] * 100))}% 有异常` : '平静'}`);
  return { title: '月历', text: [...(seen ? [`§e今晚是${M.events[seen].name}§r`, ''] : []), ...rows].join('\n'), pages: PAGES };
}

// {新月|…|满月|血月} 展开成几个数，现在的那个标绿
export function lit(text = '') {
  const level = moonLevel();
  const out = text.replace(/\{(.*?)\}/g, (_, row) => row.split('|').map((v, i) => (i === level ? `§a${v}§r` : v)).join('、'));
  return out === text ? text : `${out}\n\n§7连着的几个数，前五个从新月排到满月，第六个是血月，绿色的是现在。`;
}

function open(player, trail) {
  const page = trail.at(-1), inner = page.pages ?? [], form = new ActionFormData().title(page.title).body(lit(page.text));
  for (const { title, icon } of inner) form.button(title, icon);
  if (trail.length > 1) form.button('返回');
  form.show(player).then(({ canceled, selection }) => {
    if (!canceled) open(player, selection < inner.length ? [...trail, inner[selection]] : trail.slice(0, -1));
  }, () => { /* 看到一半离开了 */ });
}

world.afterEvents.itemUse.subscribe(({ source, itemStack }) => {
  if (itemStack.typeId === ALMANAC) open(source, [cover()]);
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
