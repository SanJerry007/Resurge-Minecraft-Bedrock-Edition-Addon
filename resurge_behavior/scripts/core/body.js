// 身体语言：动手之前先转过去看着那里，停一下，再挥手；走路时脸朝着走的方向。
import { system, world } from '@minecraft/server';
import { during, lying } from './mind.js';

const TURN = 30; // 每刻最多转多少度
const LEVEL = 10; // 原版每刻把头往回抬平这么多度
const KEEP = 5; // 有一刻没叫它转，头就弹回原处去了。隔几刻才转一次的，中间这几刻替它摆着
const PAUSE = 2, PATIENCE = 8; // 看准以后停几刻再动手；转了这么久还没对准，也动手
const REEL = 8; // 挨了打，这么多刻里站不稳
const GESTURES = { swing: { low: 4, length: 8 }, place: { low: 3, length: 4 }, give: { low: 4, length: 12 } }; // 第几刻手伸到头（和 animations/body 里的一样），几刻以后可以接着做别的

// ---- 借身子 ----
// 这些生物的实体文件里有 resurge:still 和 resurge:stir，身子能整个借给脚本：它自己不走、不看、也不出手，还了才接着做自己的事。
// 其余的只能用缓慢效果压住脚步，头还是会被原版 AI 往回带
const LENT = new Set([
  'minecraft:zombie', 'minecraft:husk', 'minecraft:frostbite', 'minecraft:drowned', 'minecraft:zombie_villager_v2',
  'resurge:zombie_raged', 'resurge:husk_raged', 'resurge:frostbite_raged', 'resurge:drowned_raged',
  'minecraft:vindicator', 'minecraft:pillager', 'minecraft:evocation_illager', 'minecraft:guardian',
]);
const STILLED = new Set([...LENT, 'minecraft:skeleton', 'minecraft:enderman', 'minecraft:witch']); // 这几种只在倒在地上的时候借
const taken = new Map(); // 借来的生物 id -> { mob, lent, until, look, turned, was }，lent 是整个借来了，look 是上一次让它看的方向，turned 是哪一刻转的，was 是那一刻开始时的方向
const level = new Set(); // 正用着平地寻路的生物 id

// 接下来 ticks 刻归脚本管，到时候自己还回去
export function take(mob, ticks) {
  const now = system.currentTick, lent = LENT.has(mob.typeId);
  let own = taken.get(mob.id);
  if (own?.until > now + ticks / 2) return;
  if (!own) {
    taken.set(mob.id, own = { mob, lent });
    level.delete(mob.id);
    if (lent || (lying.has(mob.id) && STILLED.has(mob.typeId))) mob.triggerEvent('resurge:still');
  }
  if (!lent) mob.addEffect('slowness', ticks, { amplifier: 9, showParticles: false });
  own.until = now + ticks;
}
// 现在就还，手上的事也停下
export function free(mob) {
  busy.delete(mob.id);
  if (!taken.delete(mob.id) || !mob.isValid) return;
  if (!LENT.has(mob.typeId)) mob.removeEffect('slowness');
  if (STILLED.has(mob.typeId) && !lying.has(mob.id)) mob.triggerEvent('resurge:stir'); // 倒在地上的接着躺着，等它自己起来
}
system.runInterval(() => {
  const now = system.currentTick;
  for (const own of taken.values()) {
    if (now >= own.until || !own.mob.isValid) free(own.mob);
    else if (own.lent && now - own.turned < KEEP && !lying.has(own.mob.id)) pose(own);
  }
}, 1);
// 会爬墙的生物贴到目标身上就换成平地的寻路，离开了再换回来，不然会在人跟前一直往上蹦。gap 是离目标多远
export function tread(mob, gap) {
  const was = level.has(mob.id), near = gap < (was ? 2.2 : 1.6);
  if (near === was || taken.has(mob.id)) return;
  if (near) level.add(mob.id); else level.delete(mob.id);
  mob.triggerEvent(near ? 'resurge:level' : 'resurge:climb');
}

// ---- 转头 ----
const yawOf = (x, z) => Math.atan2(z, x) * 180 / Math.PI - 90;
export const bend = (d) => ((d % 360) + 540) % 360 - 180; // 转成 -180 到 180
const within = (d, most) => Math.max(-most, Math.min(most, d));

const pose = ({ mob, look: { x, y } }) => mob.setRotation({ x: within(x + Math.sign(x) * LEVEL, 89), y });
// 朝那个方向转一步，返回转之前上下、左右各差多少度。没借来的一步转到位，免得每刻都被它自己带回去
function rotate(mob, yaw, pitch) {
  const own = taken.get(mob.id), most = own ? TURN : 180, now = system.currentTick;
  if (own && own.turned !== now) Object.assign(own, { turned: now, was: own.look ?? mob.getRotation() }); // 一刻里叫它转两次，也只从这一刻开始时的方向转一步
  const { x, y } = own?.was ?? mob.getRotation();
  const up = pitch - x, side = bend(yaw - y), look = { x: x + within(up, most), y: bend(y + within(side, most)) };
  if (own) own.look = look;
  pose({ mob, look });
  return [Math.abs(up), Math.abs(side)];
}
function aim(mob, at) {
  const eyes = mob.getHeadLocation(), x = at.x - eyes.x, z = at.z - eyes.z, far = Math.hypot(x, z);
  return { yaw: far > 0.4 ? yawOf(x, z) : mob.getRotation().y, pitch: -Math.atan2(at.y - eyes.y, far) * 180 / Math.PI }; // 看自己脚下就不转身
}
// 看着 at，每刻调用一次。已经对准了就返回 true
export function face(mob, at) {
  const { yaw, pitch } = aim(mob, at), [up, side] = rotate(mob, yaw, pitch);
  return up < 10 && side < 10;
}
// 身子朝水平方向 (x, z) 转，眼睛的高低看着 at，每刻调用一次。返回这一刻能迈多大的步子：对正了是 1，还侧着身就小，背对着就是 0
export function steer(mob, x, z, at) {
  const [, side] = rotate(mob, yawOf(x, z), at ? aim(mob, at).pitch : 0), left = Math.max(0, side - TURN) * Math.PI / 180;
  return Math.max(0, Math.cos(left * 1.5));
}
// 原版 AI 站着的时候，身子常常不跟着它看的东西转。每刻调用一次，慢慢转过去看着 at
export function gaze(mob, at) {
  const { yaw, pitch } = aim(mob, at), { y } = mob.getRotation();
  mob.setRotation({ x: pitch, y: y + within(bend(yaw - y), 12) });
}
// 趁它站着，这样看上 ticks 刻。at() 说现在该看哪里，不说就不看了；它自己一走动也不看了
export function regard(mob, ticks, at) {
  during(mob, ticks, () => {
    const { x, z } = mob.getVelocity(), to = Math.hypot(x, z) < 0.02 && at();
    if (to) gaze(mob, to);
    return !!to;
  });
}
// 脸转向水平方向 (x, z)
export function turn(mob, x, z) {
  if (Math.hypot(x, z) > 0.02) mob.setRotation({ x: 0, y: yawOf(x, z) });
}

// ---- 动手 ----
const busy = new Map(); // 正做着一件事的生物 id -> { until }。来了新的事，旧的就作废
export const isBusy = (mob) => busy.get(mob.id)?.until > system.currentTick;

// 让它做一件事：从这一刻起每刻执行一次 step，最多 ticks 刻，返回 false 就是做完了
export function engage(mob, ticks, step) {
  const job = { until: system.currentTick + ticks };
  busy.set(mob.id, job);
  during(mob, ticks, (n) => {
    if (busy.get(mob.id) !== job || lying.has(mob.id)) return false;
    take(mob, 4);
    if (step(n - 1) !== false) return true;
    busy.delete(mob.id);
    return false;
  });
}
// 干一下活：转过去看准，停一下，挥手（同时执行 begin），手伸到头的那一刻执行 done，它返回 true 就不等手收回来。手上正有事就不接
export function work(mob, at, gesture, done, begin) {
  if (isBusy(mob)) return;
  const { low, length } = GESTURES[gesture];
  let start;
  engage(mob, PATIENCE + PAUSE + length + 1, (n) => {
    if (face(mob, at) || n === PATIENCE) start ??= n && n + PAUSE; // 本来就看着那里，马上动手
    if (n === start) {
      mob.playAnimation(`animation.resurge.${gesture}`);
      begin?.();
    }
    return !(n === start + low && done()) && !(n >= start + length);
  });
}
// 看着 at，同时做一个手势。原版 AI 几刻就会把头转回去，所以这段时间里每刻都要再看一眼。
// gesture 是 animations/body 里的手势：swing 挥一下，place 双手往下按，give 递出去；不写就只是看着
export function act(mob, at, gesture, ticks = 8) {
  const look = () => !lying.has(mob.id) && (face(mob, at), true); // 倒下去就不看了
  if (gesture) mob.playAnimation(`animation.resurge.${gesture}`);
  if (LENT.has(mob.typeId)) return engage(mob, ticks, look);
  look();
  during(mob, ticks, look);
}
// 挨了打就松一下手：手上的事断了，也照常被打退
world.afterEvents.entityHurt.subscribe(({ hurtEntity: mob, damageSource }) => {
  if (damageSource.damagingEntity && taken.has(mob.id)) busy.set(mob.id, { until: system.currentTick + REEL });
});
world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => { busy.delete(removedEntityId); level.delete(removedEntityId); });

// 几位村民同时停下，朝 at 看上几秒，再接着做自己的事
export function stare(villagers, at, seconds) {
  for (const one of villagers) {
    one.triggerEvent('resurge:still');
    during(one, seconds * 20, () => { // 刚才还在走的，要等停稳了再看，不然会偏开
      const { x, z } = one.getVelocity();
      if (Math.hypot(x, z) < 0.02) one.lookAt(at);
    }, () => one.triggerEvent('resurge:stir'));
  }
}
// 借着身子的时候退出了世界，回来要接着动
world.afterEvents.entityLoad.subscribe(({ entity }) => {
  if (entity.isValid && (STILLED.has(entity.typeId) || entity.typeId === 'minecraft:villager_v2')) entity.triggerEvent('resurge:stir');
});
