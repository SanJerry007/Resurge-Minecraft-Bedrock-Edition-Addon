// 月相与昼夜。全部随月相变化的数值都是长度为 5 的数组，下标是月亮亮度等级。
import { world } from '@minecraft/server';

export const FULL = 4; // 满月的亮度等级
export const WHISPER = 3; // 残月，末影人的夜晚
export const PHASES = ['满月', '亏凸月', '下弦月', '残月', '新月', '峨眉月', '上弦月', '盈凸月']; // 按 getMoonPhase 的顺序

// 0（新月）到 4（满月）
export const moonLevel = () => Math.abs(4 - world.getMoonPhase());
export const isNight = () => {
  const t = world.getTimeOfDay();
  return t >= 13000 && t < 23000;
};
export const isFullMoonNight = () => moonLevel() === FULL && isNight();
