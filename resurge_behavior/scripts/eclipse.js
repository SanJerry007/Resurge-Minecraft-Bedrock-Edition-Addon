// 日蚀：时间跑得太快的一天。正午太阳被遮住，一分多钟就到了夜里，夜里的时间也快一倍。
// 走多快只看现在是几点，所以中途有人进来、服务器重启，都能接着走下去。
import { ItemStack, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { TONE, motes } from './core/fx.js';
import { groundAt } from './core/ground.js';
import { NIGHTFALL, eventOn, openness } from './core/moon.js';
import { playersIn, speedOf } from './core/senses.js';
import { above, around, cell, center, flat, shift } from './core/space.js';

const { dawn: DAWN, events: { eclipse: ECLIPSE } } = CONFIG.moon, { warn: WARN, noon: NOON, embers: EMBERS } = ECLIPSE;
const EMBER = 'resurge:cold_ember';
const OUTDOORS = 12; // 至少这么露天才算在外面，站在树下也算
const FALL_TICKS = EMBERS.fall_seconds * 20, FALL = EMBERS.height / FALL_TICKS; // 像灰一样慢慢落
const overworld = () => world.getDimension('overworld');
const within = ([min, max]) => min + Math.random() * (max - min);
let today = false, last = 0;

// ---- 时间 ----
// 一刻走多少：几秒里加到最快，然后越来越慢，后半段用来看着天黑下去，入夜时正好接上夜里的快慢
const LONG = NIGHTFALL - NOON, BEND = 2, EASE = 40;
const TOP = LONG * (Math.exp(BEND) - 1) / (BEND * (ECLIPSE.rush_seconds * 20 - 1.75 * EASE)); // 减去的是起步多花的时间
const pace = (time) => (time < NIGHTFALL ? Math.min(1 + (time - NOON) / EASE, TOP * Math.exp(-BEND * (time - NOON) / LONG)) : ECLIPSE.night_speed);
let owed = 0; // 不满一刻的零头

system.runInterval(() => {
  const time = world.getTimeOfDay();
  if (!today || time < NOON || time >= DAWN || !world.gameRules.doDayLightCycle) return;
  owed += pace(time) - 1; // 世界自己会走一刻
  const whole = Math.floor(owed);
  owed -= whole;
  if (whole) world.setAbsoluteTime(world.getAbsoluteTime() + whole);
}, 1);

// 早上远处一声低响，从太阳那边传来
function rumble() {
  for (const p of overworld().getPlayers()) p.playSound('ambient.weather.thunder', { location: shift(p.location, 20, 50, 0), volume: 0.4, pitch: 0.5 });
}

// ---- 余烬 ----
const due = new Map(); // 玩家 id -> 下一颗什么时候落
const embers = new Set(); // { item, until: 落地以后留到什么时候 }

// 等它落地的时候，正好在玩家眼前不远，头顶没有遮挡的地方。跑着的玩家往前算
function spotFor(p) {
  const { dimension: dim, location: at } = p, { x, z } = p.getViewDirection(), run = speedOf(p), then = shift(at, run.x * FALL_TICKS, 0, run.z * FALL_TICKS);
  for (let i = 0; i < 6; i++) {
    const c = cell(around(then, Math.atan2(z, x) + (Math.random() - 0.5) * Math.PI * 0.6, within(EMBERS.radius))), feet = groundAt(dim, c.x, c.z);
    if (feet && Math.abs(feet.y - at.y) < 0.8 * flat(feet, at) && openness(dim, feet) === 15) return feet; // 太陡的地方走不过去
  }
  return undefined;
}

function shed(now) {
  const dim = overworld();
  for (const p of playersIn(dim)) {
    if (!due.has(p.id)) due.set(p.id, now + EMBERS.first_seconds * 20);
    if (now < due.get(p.id) || openness(dim, p.getHeadLocation()) < OUTDOORS) continue;
    const feet = spotFor(p);
    if (!feet) continue;
    const item = dim.spawnItem(new ItemStack(EMBER), { ...center(feet), y: Math.min(feet.y + EMBERS.height, dim.heightRange.max - 1) });
    item.clearVelocity();
    embers.add({ item });
    due.set(p.id, now + within(EMBERS.every_seconds) * 20);
  }
}

// 落下来时身后拖着灰，落地轻轻一响，没人捡就散了
function drift(ember, now) {
  const { item, until } = ember;
  if (!item.isValid) {
    embers.delete(ember);
    return;
  }
  const { dimension: dim, location: at } = item;
  if (!until) {
    motes(dim, above(at, 0.6), TONE.ash, 1, 0.1);
    if (!item.isOnGround) {
      if (item.getVelocity().y > -FALL) return;
      item.clearVelocity();
      item.applyImpulse({ x: 0, y: -FALL, z: 0 });
      return;
    }
    ember.until = now + EMBERS.lie_seconds * 20;
    dim.playSound('hit.basalt', at, { volume: 0.8, pitch: 1.4 });
    motes(dim, above(at, 0.3), TONE.ash, 6, 0.3);
  } else if (now >= until) {
    embers.delete(ember);
    if (item.getComponent('minecraft:item').itemStack.amount > 1) return; // 和玩家丢下的并成了一堆
    motes(dim, above(at, 0.2), TONE.ash, 5, 0.2);
    item.remove();
  } else if (now % 10 === 0) motes(dim, above(at, 0.4), TONE.ash, 1, 0.2);
}

system.runInterval(() => {
  const now = system.currentTick;
  for (const ember of embers) drift(ember, now);
  if (now % 20) return;
  const time = world.getTimeOfDay();
  today = eventOn(world.getDay()) === 'eclipse';
  if (today && last < WARN && time >= WARN && time < WARN + 100) rumble();
  last = time;
  if (today && time >= NOON && time < NIGHTFALL && world.gameRules.doDayLightCycle) shed(now);
  else due.clear();
}, 1);
