// 看得见的预告：扬起的灰尘，和地上的一圈白点。粒子和颜色都是自己的，写在资源包的 particles 里。还有敲门声。
import { MolangVariableMap, system } from '@minecraft/server';
import { footing } from './ground.js';
import { around, shift } from './space.js';

export const TONE = { dust: [0.62, 0.55, 0.42], ash: [0.68, 0.68, 0.7], frost: [0.74, 0.82, 0.88], mold: [0.36, 0.42, 0.22], rust: [0.4, 0.09, 0.07], black: [0.06, 0.05, 0.07] };

// 在 at 周围 spread 格内扬起 count 粒灰，慢慢落下
export function motes(dim, at, [red, green, blue], count = 6, spread = 0.6) {
  const map = new MolangVariableMap(), r = () => (Math.random() - 0.5) * 2 * spread;
  map.setColorRGB('variable.color', { red, green, blue });
  for (let i = 0; i < count; i++) {
    const p = shift(at, r(), r() * 0.6, r());
    if (dim.isChunkLoaded(p)) dim.spawnParticle('resurge:mote', p, map);
  }
}

// 地上一圈镶黑边的白点，雪地和沙地上也看得清：马上有东西落在圈里。全模组只有这一种警告，每隔几刻画一次，直到它落下。
// 每一点都贴着那里的地面，坡上和台阶上也看得全
export function ring(dim, at, radius) {
  const n = Math.ceil(radius * 5), y = Math.round(at.y), reach = Math.ceil(radius);
  for (let i = 0; i < n; i++) {
    const p = around(at, i / n * Math.PI * 2, radius, 0.15);
    if (!dim.isChunkLoaded(p)) continue;
    const feet = footing(dim, Math.floor(p.x), y, Math.floor(p.z), { reach, height: 1 });
    dim.spawnParticle('resurge:mark', feet ? shift(p, 0, feet.y - y, 0) : p);
  }
}

// 敲三下，只有 players 听得见。门外真站着人，和门外什么也没有，敲的是同一种声音
export function knock(players, at, wooden = true) {
  for (let i = 0; i < 3; i++) system.runTimeout(() => {
    const pitch = 0.85 + Math.random() * 0.06;
    for (const p of players) if (p.isValid) p.playSound(wooden ? 'dig.wood' : 'dig.stone', { location: at, volume: 1.2, pitch });
  }, 1 + i * 8);
}
