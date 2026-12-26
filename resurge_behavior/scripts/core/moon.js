// 月相与昼夜。全部随月相变化的数值都是长度为 5 的数组，下标是月亮亮度等级。
import { world } from '@minecraft/server';

export const FULL = 4; // 满月的亮度等级
export const WHISPER = 3; // 残月，末影人的夜晚
export const PHASES = ['满月', '亏凸月', '下弦月', '残月', '新月', '峨眉月', '上弦月', '盈凸月']; // 按 getMoonPhase 的顺序

export const phaseOn = (day) => day % 8;
const brightness = (phase) => Math.abs(4 - phase);
// 某一天的月亮，0（新月）到 4（满月）。新世界的月亮要几天才醒透，头几夜的亮度不超过天数
export const levelOn = (day) => Math.min(brightness(phaseOn(day)), day);
export const awakeOn = (day) => day >= brightness(phaseOn(day));
export const moonLevel = () => levelOn(world.getDay());
export const isNight = () => {
  const t = world.getTimeOfDay();
  return t >= 13000 && t < 23000;
};
export const isFullMoonNight = () => moonLevel() === FULL && isNight();
// 跳到下一个这种月相的傍晚
export function skipTo(phase, time) {
  let day = world.getDay() + (world.getTimeOfDay() < time ? 0 : 1);
  while (day % 8 !== phase || day < brightness(phase)) day++;
  world.setAbsoluteTime(day * 24000 + time);
}
