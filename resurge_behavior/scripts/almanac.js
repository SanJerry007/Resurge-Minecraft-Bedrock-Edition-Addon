// 月历：打开先看今晚，再往里翻怪物、物品、地点和规则。第一次进入世界时送一本。
import { ItemStack, system, world } from '@minecraft/server';
import { ActionFormData } from '@minecraft/server-ui';
import { NAMES, PAGES } from './almanac_pages.js';
import CONFIG from './config.js';
import { PHASES, awakeOn, levelOn, phaseOn } from './core/moon.js';
import { starOn } from './night.js';

const N = CONFIG.night;
const ALMANAC = 'resurge:almanac';
const DAYS = ['今晚', '明晚', '后天', '第 4 晚', '第 5 晚', '第 6 晚', '第 7 晚', '第 8 晚'];

const byId = new Map();
(function index(pages) {
  for (const page of pages) {
    if (page.id) byId.set(page.id, page);
    if (page.pages) index(page.pages);
  }
})(PAGES);

const short = (type) => type.split(':')[1];
// 天亮以后，今晚就是下一夜
const today = () => world.getDay() + (world.getTimeOfDay() >= N.dawn_time ? 1 : 0);
// 游戏时间换成几点几分，0 是早上六点
function clock(t) {
  const minutes = Math.round((t / 1000 + 6) * 60) % 1440;
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

// 首页：今晚谁来、什么时候来、撑过去得到什么，以及后面七夜
export function cover() {
  const day = today(), star = starOn(day), level = levelOn(day), lines = [`§e${PHASES[phaseOn(day)]}，${star.name}§r`, star.hint, ''];
  const row = (name, text) => lines.push(`§b${name}§r ${text}`);
  if (star.mobs) {
    row('来的是', star.mobs.map(([type]) => NAMES[short(type)]).join('、'));
    row('什么时候', `${N.waves.map(clock).join('、')}，各一次`);
    row('多少', `每人每次 ${N.wave_size[level]} 只，从 ${N.sides[level]} 个方向`);
    if (awakeOn(day)) row('最后一次的头领', star.last.mobs.map((who) => who.name).join('、'));
    row('撑到天亮', `${N.reward_debris[level]} 个月亮碎片${level >= N.gift_level ? '、1 份月神恩赐' : ''}`);
  }
  row('睡觉', level >= N.awake_level ? '月光太亮，睡不着' : '可以睡过去');
  lines.push('');
  for (let i = 1; i < DAYS.length; i++) row(DAYS[i], `${PHASES[phaseOn(day + i)]}，${starOn(day + i).name}`);
  // 今晚的怪物排在最前面，点一下就看怎么对付它
  const guests = [...(star.mobs ?? []).map(([type]) => type), ...(star.last && awakeOn(day) ? star.last.mobs.map((who) => who.type) : [])];
  return { title: '今晚', text: lines.join('\n'), pages: [...new Set(guests)].map((type) => byId.get(short(type))).filter(Boolean).concat(PAGES) };
}

// {新月|…|满月} 展开成五个数，今晚的那个标绿
export function lit(text = '') {
  const level = levelOn(today());
  const out = text.replace(/\{(.*?)\}/g, (_, five) => five.split('|').map((v, i) => (i === level ? `§a${v}§r` : v)).join('、'));
  return out === text ? text : `${out}\n\n§7连着的五个数从新月排到满月，绿色的是今晚。`;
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
