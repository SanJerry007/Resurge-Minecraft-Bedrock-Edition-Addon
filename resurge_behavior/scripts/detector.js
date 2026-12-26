// 月相检测仪：像钟一样，盘上就是今晚的月相。有月亮活动的日子，从中午起表盘染上那种活动的颜色；身边有遭遇时，盘上全是杂波。
// 拿在主手里，动作栏上走着一条波，每种活动有自己的样子和节拍。活动的那天从早上就开始抖，越抖越密；遭遇的杂波叠在它来的那个方向。
// 下界和末地收不到月亮，只有杂波。物品、贴图和画波形的字都由 tools/moon_detector.py 生成。
import { ItemStack, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { isQuiet } from './core/hud.js';
import { eventOn, levelOn, phaseOn } from './core/moon.js';
import { near } from './encounters.js';

const { from: FROM, cells: CELLS, noise: NOISE, signs: SIGNS } = CONFIG.detector, { dawn: DAWN } = CONFIG.moon;
const DETECTOR = 'resurge:moon_detector';
const isDetector = (slot) => slot.hasItem() && slot.typeId.startsWith(DETECTOR);
const bag = (holder) => holder.getComponent('minecraft:inventory')?.container; // 末影箱、讲台这些方块没有
const hand = (p, name) => p.getComponent('minecraft:equippable').getEquipmentSlot(name);
const beat = (p, [, sound, pitch, volume]) => p.playSound(sound, { pitch, volume });
const lost = (p) => p.dimension.id !== 'minecraft:overworld';

// ---- 表盘。每种样子是一种物品，只在该变的时候换：天亮、中午、活动结束、遭遇来去 ----
function moonSign() { // 月亮今天的样子：活动的名字，或者 calm
  const t = world.getTimeOfDay();
  return (t >= FROM && t < DAWN && eventOn(world.getDay())) || 'calm';
}
// 平静的满月就叫 resurge:moon_detector，别的在后面加上样子和月相
const typeOf = (sign) => [DETECTOR, sign !== 'calm' && sign, phaseOn(world.getDay())].filter(Boolean).join('_');
const typeFor = (p) => typeOf(lost(p) || near(p) ? 'noise' : moonSign());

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
    const type = typeFor(p), off = turn(hand(p, 'Offhand'), type);
    if (faces.get(p.id) === type) continue;
    faces.set(p.id, type);
    const turned = turnAll(bag(p), type) || off, sign = near(p) ? NOISE : SIGNS[moonSign()];
    if (turned && sign !== SIGNS.calm && !lost(p)) beat(p, sign.beats[0]); // 在包里响一声
  }
}, 20);
// 刚做好的、刚捡起来的、刚从箱子里拿出来的
world.afterEvents.playerInventoryItemChange.subscribe(({ player, slot }) => {
  turn(bag(player).getSlot(slot), typeFor(player));
}, { includeTags: [DETECTOR] });
world.afterEvents.blockContainerOpened.subscribe(({ block }) => turnAll(bag(block), typeOf(moonSign()))); // 箱子里的，打开的时候换
world.afterEvents.playerLeave.subscribe(({ playerId }) => faces.delete(playerId));

// ---- 波形。字在 font/glyph_F7.png 里：0 到 3 行是波，一圈 16 列，每列往后 2 像素；4 到 6 行是杂波，由弱到强；8、9 行是表盘 ----
const glyph = (row, column) => String.fromCodePoint(0xf700 + row * 16 + column);
const dial = (row, phase) => glyph(8 + (row >> 1), (row & 1) * 8 + phase);
const wave = (row, at) => Array.from({ length: CELLS }, (_, k) => glyph(row, (at + 8 * (k + 1)) % 16));
const crackle = (strength) => glyph(NOISE.row + Math.min(2, Math.floor(strength * 3)), Math.floor(Math.random() * 16)); // 一格杂波
const click = (p, strength) => p.playSound('note.hat', { pitch: 1.2 + Math.random() * 0.8, volume: 0.2 + 0.5 * strength });
const jumping = () => (10 + Math.random() * 89).toFixed(1); // 乱跳的读数

// 遭遇在视野里的方向：-1 是正左方和更后面，0 是正前方，1 是正右方和更后面
function bearing(p, angle) {
  const v = p.getViewDirection(), x = Math.cos(angle), z = Math.sin(angle);
  return Math.max(-1, Math.min(1, Math.atan2(z * v.x - x * v.z, x * v.x + z * v.z) / (Math.PI / 2)));
}
const STEP = 2; // 几刻画一次
system.runInterval(() => {
  const now = system.currentTick, day = world.getDay(), phase = phaseOn(day), level = levelOn(day), sign = SIGNS[moonSign()];
  const speed = sign.speed[level] ?? sign.speed[0], at = Math.floor(now * speed), last = Math.floor((now - STEP) * speed);
  const beats = sign.beats.filter(([column]) => Math.floor((at - column) / 16) > Math.floor((last - column) / 16)); // 这两刻里走到了哪几下
  const early = world.getTimeOfDay() < FROM && eventOn(day) ? world.getTimeOfDay() / FROM : 0; // 有活动的早上，从 0 涨到 1
  for (const p of world.getAllPlayers()) {
    if (!isDetector(hand(p, 'Mainhand'))) continue;
    let strip = wave(sign.row, at % 16), hz = sign.hz[level] ?? sign.hz[0];
    const source = near(p);
    if (lost(p)) {
      strip = strip.map(() => crackle(Math.random() / 2));
      hz = jumping();
      if (Math.random() < 0.05) click(p, 0);
    } else {
      for (const b of beats) beat(p, b);
      if (source) {
        const side = bearing(p, source.angle), { strength } = source;
        strip[Math.round((side + 1) / 2 * (CELLS - 1))] = crackle(strength);
        hz = jumping();
        if (Math.random() < (0.1 + 0.6 * strength) * (1 - 0.7 * Math.abs(side))) click(p, strength); // 正对着它时最密
      } else if (Math.random() < 0.2 * early) { // 抖一下
        strip[Math.floor(Math.random() * CELLS)] = crackle(early);
        click(p, early / 2);
      }
    }
    if (!isQuiet(p)) p.onScreenDisplay.setActionBar(`${dial(sign.row, phase)} ${strip.join('')} ${sign.color}${hz}`);
  }
}, STEP);
