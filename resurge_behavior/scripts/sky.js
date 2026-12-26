// 月亮活动的天色。太阳、月亮和月相还是原版的，只给每位玩家的天空加上活动的颜色和雾，日蚀那天再遮住太阳和月亮。
// 主世界的每位玩家头顶有一个看不见的 resurge:moon_veil，是哪种活动只告诉它的主人；画在哪里、怎么变色都在资源包里，跟着镜头走，不会晚一拍。
import { system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { eventOn } from './core/moon.js';

const { events: EVENTS, dusk: DUSK, dawn: DAWN } = CONFIG.moon, LOOKS = Object.keys(EVENTS); // 顺序和渲染控制器里的贴图一致
const VEIL = 'resurge:moon_veil', EVENT = 'resurge:event', FOG = 'resurge_moon', HOME = 'minecraft:overworld';
const HIGH = 36; // 在玩家头顶多高。太近会被当成影子的来源，超过 72 格就不画了
const WALK = 40, CLIMB = 16; // 玩家横着、竖着离开多远才跟上去
const FADE = 160; // 天亮以后留多久，让颜色褪完（刻）
const skies = new Map(); // 玩家 id -> { fog: 现在的雾, veil, until }

function look() {
  const time = world.getTimeOfDay(), id = eventOn(world.getDay());
  return time >= (EVENTS[id]?.noon ?? DUSK) && time < DAWN ? id : undefined;
}

// 雾会记在存档里，所以每位玩家进来后的第一次总是先清掉旧的
function haze(player, sky, want) {
  if (sky.fog === (want ?? '')) return;
  player.fogSettings.remove(FOG);
  if (want) player.fogSettings.push(`resurge:moon_${want}_fog`, FOG);
  sky.fog = want ?? '';
}

function veil(player, sky, want) {
  const dim = player.dimension, home = dim.id === HOME;
  if (want) sky.until = system.currentTick + FADE;
  if (!home || !(sky.until > system.currentTick)) {
    if (sky.veil?.isValid) sky.veil.remove();
    sky.veil = undefined;
    return;
  }
  const { x, y, z } = player.getHeadLocation(), top = dim.heightRange.max - 1;
  const at = { x, y: y + HIGH > top ? Math.min(y - HIGH, top) : y + HIGH, z };
  if (!sky.veil?.isValid) {
    if (!dim.isChunkLoaded(at)) return;
    sky.veil = dim.spawnEntity(VEIL, at, { initialRotation: 0 });
  } else {
    const old = sky.veil.location;
    if (Math.hypot(old.x - x, old.z - z) > WALK || Math.abs(old.y - at.y) > CLIMB) sky.veil.teleport(at);
  }
  player.setPropertyOverrideForEntity(sky.veil, EVENT, want ? LOOKS.indexOf(want) + 1 : 0); // 每次都说一遍，刚出现时客户端可能还不认识它
}

system.runInterval(() => {
  const event = look();
  for (const player of world.getAllPlayers()) {
    if (!skies.has(player.id)) skies.set(player.id, {});
    const sky = skies.get(player.id), want = player.dimension.id === HOME ? event : undefined;
    haze(player, sky, want);
    veil(player, sky, want);
  }
}, 5);

world.afterEvents.playerLeave.subscribe(({ playerId }) => {
  const sky = skies.get(playerId);
  if (sky?.veil?.isValid) sky.veil.remove();
  skies.delete(playerId);
});
// 重新加载脚本之后，之前的已经没有主人了
world.afterEvents.worldLoad.subscribe(() => {
  for (const old of world.getDimension(HOME).getEntities({ type: VEIL })) old.remove();
});
