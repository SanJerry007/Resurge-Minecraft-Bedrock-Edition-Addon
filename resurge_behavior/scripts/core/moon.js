// 月相、昼夜和月亮活动。
// 月相八天一轮，决定怪物有多聪明：随它变化的数值都是一个数组，前五个依次对应新月到满月，第六个是血月。
// 月亮活动是全世界一起的一夜，哪一夜有由世界种子和天数决定，重启和改时间都不会变。
import { world } from '@minecraft/server';
import CONFIG from '../config.js';

const { first_day: FIRST, gap: GAP, chance: CHANCE, rise: RISE, events: EVENTS } = CONFIG.moon;
const FORCED = 'resurge:moon_event'; // 指令指定的那一夜："天数 活动"
const ROUND = 40; // 每过这么多天换一袋签

export const FULL = 4; // 满月的亮度等级
export const PHASES = ['满月', '亏凸月', '下弦月', '残月', '新月', '蛾眉月', '上弦月', '盈凸月']; // 按 getMoonPhase 的顺序

export const phaseOn = (day) => day % 8;
const brightness = (phase) => Math.abs(4 - phase);
// 某一天的月亮，0（新月）到 4（满月）。新世界的月亮要几天才醒透，头几夜的亮度不超过天数
export const levelOn = (day) => Math.min(brightness(phaseOn(day)), day);
export const isNight = () => {
  const t = world.getTimeOfDay();
  return t >= 13000 && t < 23000;
};

// 0 到 1 之间的随机数，同一个世界、同一天、同一种用途得到的总是同一个
function dice(day, use) {
  let h = 2166136261;
  for (const c of `${world.seed} ${day} ${use}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ h >>> 15, 2246822519);
  h = Math.imul(h ^ h >>> 13, 3266489917);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
// 活动从袋子里抽：一袋里每种有几支签是定好的，抽完才换下一袋，少见的不会一直不来。n 是这一轮里的第几次
function draw(round, n) {
  const bag = Object.keys(EVENTS).flatMap((id) => Array(EVENTS[id].share).fill(id)), turn = Math.floor(n / bag.length);
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(dice(round, `bag ${turn} ${i}`) * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag[n % bag.length];
}

// 安静了 quiet 夜之后，这一夜有活动的机会。一次活动之后先安静 GAP 夜，再往后每多安静一夜，机会都更大一点
const chanceOn = (day, quiet) => (day < FIRST || quiet < GAP ? 0 : CHANCE[levelOn(day)] * (1 + quiet * RISE));
const known = new Map(); // 天数 -> { id: 这一夜的活动，没有是 undefined, quiet: 之前安静了几夜 }
// 上一次是哪一夜，要从前两轮算起才知道
function look(day) {
  if (known.has(day)) return known.get(day);
  const from = Math.max(FIRST, (Math.floor(day / ROUND) - 2) * ROUND);
  let quiet = GAP + Math.min(0, day - from), drawn = 0, id;
  for (let d = from; d <= day; d++) {
    if (d > from) quiet = id ? 0 : quiet + 1;
    if (d % ROUND === 0) drawn = 0;
    id = dice(d, 'chance') < chanceOn(d, quiet) ? draw(Math.floor(d / ROUND), drawn++) : undefined;
  }
  known.set(day, { id, quiet });
  return known.get(day);
}
export function eventOn(day) {
  if (world.getDifficulty() === 'Peaceful') return undefined; // 没有怪物，月亮也就安静
  const [forced, id] = (world.getDynamicProperty(FORCED) ?? '').split(' ');
  if (forced && Number(forced) === day) return EVENTS[id] ? id : undefined;
  return look(day).id;
}
// 从这一天起的几夜，各有多大机会有活动
export function forecast(day, nights) {
  if (world.getDifficulty() === 'Peaceful') return Array(nights).fill(0);
  let states = [[look(day).quiet, 1]]; // [安静了几夜, 走到这一步的机会]
  return Array.from({ length: nights }, (_, i) => {
    const hits = states.map(([quiet, p]) => p * chanceOn(day + i, quiet)), hit = hits.reduce((a, b) => a + b, 0);
    states = [...states.map(([quiet, p], n) => [quiet + 1, p - hits[n]]), [0, hit]];
    return hit;
  });
}
export function force(day, id = 'none') {
  world.setDynamicProperty(FORCED, `${day} ${id}`);
}
// 正在进行的活动，只在夜里
export const eventNow = () => (isNight() ? eventOn(world.getDay()) : undefined);

// 怪物现在有多聪明：月相的亮度，活动可能把它抬高
export function moonLevel() {
  const level = levelOn(world.getDay()), id = eventNow();
  return id ? Math.max(level, EVENTS[id].level) : level;
}
// 亡灵陆续狂暴的夜晚
export const isRageNight = () => isNight() && moonLevel() >= FULL;

// 跳到下一个这种月相的傍晚
export function skipTo(phase, time) {
  let day = world.getDay() + (world.getTimeOfDay() < time ? 0 : 1);
  while (day % 8 !== phase || day < brightness(phase)) day++;
  world.setAbsoluteTime(day * 24000 + time);
}
