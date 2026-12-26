// 月相检测仪：像钟一样，看一眼就够。盘上是今晚的月相；拿在主手里，动作栏上走着一道波，后面一个数。月亮越圆，波越高越快，新月是一条直线。
// 有月亮活动的日子，波和表盘会变；身边有遭遇时，盘上全是杂波，波里有一格指着它们来的方向。下界和末地收不到月亮，盘是黑的。
// 物品、贴图和画波的字都由 tools/moon_detector.py 生成。
import { ItemStack, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { isQuiet } from './core/hud.js';
import { eventOn, phaseOn } from './core/moon.js';
import { near } from './encounters.js';
import { figureNear } from './visitor.js';

const { from: FROM, cells: CELLS, calm: CALM, eclipse: ECLIPSE, blood: BLOOD, tremble: TREMBLE, noise: NOISE } = CONFIG.detector;
const { dusk: DUSK, dawn: DAWN, events: { visitor: VISITOR } } = CONFIG.moon;
const DETECTOR = 'resurge:moon_detector', HOME = 'minecraft:overworld';
const isDetector = (slot) => slot.hasItem() && slot.typeId.startsWith(DETECTOR);
const bag = (holder) => holder.getComponent('minecraft:inventory')?.container; // 末影箱、讲台这些方块没有
const hand = (p, name) => p.getComponent('minecraft:equippable').getEquipmentSlot(name);
const play = (p, [sound, pitch, volume]) => p.playSound(sound, { pitch, volume });
export const holding = (p) => isDetector(hand(p, 'Mainhand'));

// ---- 表盘。每个样子是一种物品，只在该变的时候换：天亮、中午、入夜、遭遇来去、换了维度 ----
const SINCE = { blood: FROM, eclipse: FROM, visitor: DUSK }; // 这些日子的表盘从什么时候起变样，天亮为止
const CALLS = { blood: BLOOD.beats[0].slice(1), noise: NOISE.call }; // 变成这个样子时，在包里响的一声
function today() {
  const t = world.getTimeOfDay(), id = eventOn(world.getDay());
  return id && t >= SINCE[id] && t < DAWN ? id : 'calm';
}
const signIn = (dim) => (dim.id === HOME ? today() : 'dark');
const signFor = (p) => (p.dimension.id === HOME && near(p) ? 'noise' : signIn(p.dimension));
// 平常的满月就叫 resurge:moon_detector，别的在后面加上样子和月相
const typeOf = (sign) => [DETECTOR, sign !== 'calm' && sign, sign !== 'dark' && phaseOn(world.getDay())].filter(Boolean).join('_');

function turn(slot, type) { // 换一个样子。玩家起的名字、锁定和别的改动都留着
  if (!isDetector(slot) || slot.typeId === type) return false;
  const old = slot.getItem(), item = new ItemStack(type);
  Object.assign(item, { nameTag: old.nameTag, lockMode: old.lockMode, keepOnDeath: old.keepOnDeath });
  item.setLore(old.getLore());
  for (const id of old.getDynamicPropertyIds()) item.setDynamicProperty(id, old.getDynamicProperty(id));
  slot.setItem(item);
  return true;
}
const turnAll = (box, type) => Array.from({ length: box?.size ?? 0 }, (_, i) => turn(box.getSlot(i), type)).some(Boolean);

const faces = new Map(); // 玩家 id -> 检测仪该是什么样子
system.runInterval(() => {
  for (const p of world.getAllPlayers()) {
    const sign = signFor(p), type = typeOf(sign), off = turn(hand(p, 'Offhand'), type);
    if (faces.get(p.id) === type) continue;
    faces.set(p.id, type);
    const turned = turnAll(bag(p), type) || off;
    if (turned && CALLS[sign]) play(p, CALLS[sign]);
  }
}, 20);
// 刚做好的、刚捡起来的、刚从箱子里拿出来的
world.afterEvents.playerInventoryItemChange.subscribe(({ player, slot }) => {
  turn(bag(player).getSlot(slot), typeOf(signFor(player)));
}, { includeTags: [DETECTOR] });
world.afterEvents.blockContainerOpened.subscribe(({ block }) => turnAll(bag(block), typeOf(signIn(block.dimension)))); // 箱子里的，打开的时候换
world.afterEvents.playerLeave.subscribe(({ playerId }) => faces.delete(playerId));

// ---- 波。字在 font/glyph_F7.png 里，哪一行是什么见 tools/moon_detector.py。一道波有 32 个字，每个字往后 1 像素；一格半道波 ----
const LONG = 32, STEP = 2; // STEP 是几刻画一次
const glyph = (row, column = 0) => String.fromCodePoint(0xf700 + row * 16 + column);
const FLAT = Array(CELLS).fill(glyph(15)), DARK = glyph(15, 1), DIALS = { calm: 0, blood: 8, eclipse: 16, visitor: 24 };
const strip = (row, at) => Array.from({ length: CELLS }, (_, k) => glyph(row, Math.floor((at + (CELLS - k) / 2) * LONG) % LONG));
const crackle = (strength) => glyph(10 + Math.max(0, Math.min(2, Math.floor(strength * 3))), Math.floor(Math.random() * 16)); // 一格杂波，由弱到强
const mix = (a, b, t) => a + (b - a) * t;
const often = (perSecond) => Math.random() < perSecond * STEP / 20;
const jumping = () => 10 + Math.random() * 89; // 乱跳的读数
const click = (p, strength) => p.playSound(NOISE.click, { pitch: mix(...NOISE.pitch, Math.random()), volume: mix(...NOISE.volume, strength) });

// 现在的波。row 是哪一行字，负的是一条直线
function waveNow() {
  const day = world.getDay(), t = world.getTimeOfDay(), level = Math.abs(4 - phaseOn(day));
  if (today() === 'blood') return { ...BLOOD, row: 8 };
  const rush = eventOn(day) === 'eclipse' && t < DAWN ? Math.min(1, t / FROM) : 0;
  return { hz: mix(CALM.hz[level], ECLIPSE.hz, rush), speed: mix(CALM.speed[level], ECLIPSE.speed, rush), beats: CALM.beats, row: 2 * Math.round(mix(level, 4, rush)) - 2 };
}
// 那个方向在视野里的哪边：-1 是正左方和更后面，0 是正前方，1 是正右方和更后面
function bearing(p, angle) {
  const v = p.getViewDirection(), x = Math.cos(angle), z = Math.sin(angle);
  return Math.max(-1, Math.min(1, Math.atan2(z * v.x - x * v.z, x * v.x + z * v.z) / (Math.PI / 2)));
}

// 没有来由的一阵，给 odd.js 用：写了 angle 是一格杂波指着那边，没写是整条波乱掉
const fits = new Map(); // 玩家 id -> { angle }
export function twitch(p, seconds, angle) {
  const { id } = p;
  fits.set(id, { angle });
  system.runTimeout(() => fits.delete(id), seconds * 20);
  click(p, 0);
}

// 给这位玩家的波加上杂波。返回换掉的读数，读数照旧就是 undefined。nerves 是血月那天早上抖得多厉害，0 到 1
function disturb(p, cells, sign, nerves) {
  const source = near(p), him = sign === 'visitor' && figureNear(p), fit = fits.get(p.id);
  const point = (angle, strength) => { // 那个方向的一格。返回它偏离正前方多少
    const side = bearing(p, angle);
    cells[Math.round((side + 1) / 2 * (CELLS - 1))] = crackle(strength);
    return Math.abs(side);
  };
  if (source) {
    const aside = point(source.angle, source.strength);
    if (often(mix(...NOISE.per_second, source.strength) * mix(1, NOISE.aside, aside))) click(p, source.strength);
    return jumping();
  }
  if (him) {
    point(him.angle, 1 - him.gap / VISITOR.distance);
    return him.gap;
  }
  if (fit && fit.angle === undefined) {
    cells.forEach((_, k) => { cells[k] = crackle(Math.random()); });
    return jumping();
  }
  if (fit) point(fit.angle, 0.4);
  if (often(TREMBLE * nerves)) {
    cells[Math.floor(Math.random() * CELLS)] = crackle(nerves);
    click(p, nerves / 2);
  }
  return undefined;
}

let at = 0; // 走过几道波了
system.runInterval(() => {
  const day = world.getDay(), t = world.getTimeOfDay(), sign = today(), now = waveNow(), from = at;
  at += now.speed * STEP / 20;
  const beats = now.row < 0 ? [] : now.beats.filter(([when]) => Math.floor(at - when) > Math.floor(from - when)); // 这两刻里走到了哪几下
  const nerves = eventOn(day) === 'blood' && t < FROM ? t / FROM : 0, color = sign === 'blood' ? '§c' : '§7';
  for (const p of world.getAllPlayers()) {
    if (!holding(p) || isQuiet(p)) continue; // 正有话跟他说的时候，不写字也不出声
    let line = `${DARK} ${FLAT.join('')} §70.0`;
    if (p.dimension.id === HOME) {
      const cells = now.row < 0 ? [...FLAT] : strip(now.row, at), hz = disturb(p, cells, sign, nerves) ?? now.hz;
      for (const [, ...sound] of beats) play(p, sound);
      line = `${glyph(13, DIALS[sign] + phaseOn(day))} ${cells.join('')} ${color}${hz.toFixed(1)}`;
    }
    p.onScreenDisplay.setActionBar(line);
  }
}, STEP);
