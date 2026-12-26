// 骑手：原版的马不会带着骑手追人，这里替它们驾马。马绕着你跑，脸朝着跑的方向，骑手扭过身来看着你。
//   僵尸骑士 看准了就停下来刨地扬尘，沿直线冲过来。撞上墙会把骑手甩下去，人和马都要晕一会儿
//   骷髅骑兵 绕着你跑，边跑边射，射箭的事归 archers.js 管
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { bend, charge, facing, lane, pace, swing, yawTo } from '../core/charge.js';
import { TONE, motes } from '../core/fx.js';
import { alive, beforeHurt } from '../core/health.js';
import { march } from '../core/march.js';
import { lying, marching, memoryOf } from '../core/mind.js';
import { room, saddle } from '../core/ride.js';
import { fooled, mountOf, playersIn } from '../core/senses.js';
import { flat, shift } from '../core/space.js';
import { drive, hold } from '../core/walker.js';

const { circle: CIRCLE, charge: CHARGE } = CONFIG.rider;
const LANCER = 'minecraft:zombie_horse', ARCHER = 'minecraft:skeleton_horse';
const BODY = { half: 0.7, tall: 3 };
const LOOK = 5; // 往前看几格
const FAN = [0, 25, -25, 50, -50, 80, -80, 115, -115, 150, -150, 180]; // 想走的方向走不通时，往两边偏多少度
const STAMPS = [4, 12, 20]; // 蹄子落地的那几刻，和 animations/charge 里的动作对上
const riding = new Map(); // 马 id -> { horse, rider, target, side, yaw, speed, way, look }
const turns = new Map(); // 玩家 id -> 到什么时候才轮到下一匹马冲他
const riderOf = (horse) => horse.getComponent('minecraft:rideable')?.getRiders().find((r) => r.typeId !== 'minecraft:player');
// 驯服过、有鞍的马朝哪边听骑手的，不然原版的寻路会把它的脸掰向你。骷髅马天生听话，僵尸马要先配好
function bridle(horse) {
  if (horse.typeId === LANCER && !horse.hasComponent('minecraft:is_saddled')) for (const event of ['minecraft:on_tame', 'minecraft:horse_saddled']) horse.triggerEvent(event);
}
const reins = (horse) => (yaw) => (riderOf(horse) ?? horse).setRotation({ x: 0, y: yaw });

// 骑手扭过身去：side 是 1 往右看，-1 往左看，0 转回正前方。弓手连弓一起转过去。姿势一直保持到换下一个，或者掉下马
function gaze(r, side) {
  if (r.look === side) return;
  const pose = side ? (r.horse.typeId === ARCHER ? 'aim' : 'look') : 'back';
  r.rider.playAnimation(`animation.resurge.${pose}_${(side || r.look) > 0 ? 'right' : 'left'}`, { controller: 'resurge.pose', stopExpression: side ? '!query.is_riding' : undefined });
  r.look = side;
}

// 原版的长矛按速度算伤害，骑着马一下就能刺死人，隔着几格也够得到。马背上的骑手只有冲锋撞得着人
beforeHurt((event) => {
  const { cause, damagingEntity: by } = event.damageSource;
  if (cause === 'entityAttack' && by && by.typeId !== 'minecraft:player' && mountOf(by)?.typeId === LANCER) event.cancel = true;
});

function lance(r) {
  const { horse, rider, target } = r, dim = horse.dimension;
  gaze(r, 0);
  charge(horse, target, CHARGE, BODY, {
    attacker: rider,
    face: reins(horse),
    ready(n, { dir }) {
      if (n === 1) {
        horse.playAnimation('animation.resurge.paw');
        dim.playSound('mob.horse.zombie.angry', horse.location, { pitch: 0.7, volume: 3 });
      }
      if (!STAMPS.includes(n)) return;
      const hoof = shift(horse.location, dir.x * 0.8, 0.1, dir.z * 0.8);
      motes(dim, hoof, TONE.dust, 5, 0.3);
      dim.playSound('mob.horse.land', hoof, { pitch: 0.6, volume: 2 });
    },
    crash(dir) {
      const p = horse.location, ticks = CHARGE.fall_seconds * 20;
      motes(dim, shift(p, dir.x, 1, dir.z), TONE.dust, 16, 0.8);
      dim.playSound('mob.horse.zombie.hit', p, { pitch: 0.8, volume: 3 });
      horse.playAnimation('animation.resurge.rear');
      horse.getComponent('minecraft:rideable').ejectRiders();
      hold(horse, ticks);
      hold(rider, ticks);
      rider.playAnimation('animation.resurge.thrown');
      rider.applyImpulse({ x: -dir.x * 0.15, y: 0.3, z: -dir.z * 0.15 });
      rider.addEffect('weakness', ticks, { amplifier: 9, showParticles: false }); // 晕着的时候打人不疼
    },
  });
}

system.runInterval(() => {
  const now = system.currentTick;
  for (const type of [LANCER, ARCHER]) for (const horse of world.getDimension('overworld').getEntities({ type })) {
    const own = memoryOf(horse), rider = riderOf(horse), target = rider && playersIn(horse.dimension, { location: horse.location, maxDistance: 48, closest: 8 }).find((p) => !fooled(rider, p));
    if (own.charging || lying.has(rider?.id)) continue; // 连人带马还没从土里爬出来，或者骑手正垂着头
    if (!target) { riding.delete(horse.id); continue; }
    bridle(horse);
    if (riding.get(horse.id)?.rider.id !== rider.id) {
      riding.set(horse.id, { horse, rider, side: Math.random() < 0.5 ? 1 : -1, yaw: horse.getRotation().y, speed: 0, look: 0 });
      saddle(horse, BODY, reins(horse));
    }
    const r = riding.get(horse.id);
    r.target = target;
    horse.addEffect('slowness', 15, { amplifier: 9, showParticles: false }); // 压住原版 AI，走位全由下面推着走
    if (marching.has(horse.id)) continue;
    const from = horse.location, to = target.location, gap = flat(from, to), [near, far] = CHARGE.distance;
    if (gap > CIRCLE.lost && now >= (own.seek ?? 0)) { // 跟丢了就重新找路过去。没有路，就自己先往那边跑，过一会儿再找
      own.seek = now + 100;
      march([horse], target);
      continue;
    }
    own.rest ??= now + 40;
    if (type !== LANCER || now < own.rest || now < (turns.get(target.id) ?? 0) || gap < near || gap > far || Math.abs(to.y - from.y) > 3) continue;
    if (lane(horse.dimension, from, facing(yawTo(from, to)), gap - 1, BODY).end) continue; // 中间隔着墙或者坑，冲不过去
    own.rest = now + CHARGE.every_seconds * 20;
    turns.set(target.id, now + CHARGE.between_seconds * 20);
    lance(r);
  }
}, 10);

// 从想去的方向往两边找，离它最近、又不用急转弯的一条走得通的路。没有好走的，才肯跳下高处
function openWay({ horse, yaw }, want, drop = 1) {
  const seen = new Map(), cost = (off) => Math.abs(off) + Math.abs(bend(yaw, want + off)) / 2;
  const off = [...FAN].sort((a, b) => cost(a) - cost(b)).find((o) => !lane(horse.dimension, horse.location, facing(want + o), LOOK, { ...BODY, drop }, seen).end);
  if (off !== undefined) return want + off;
  return drop < 3 ? openWay({ horse, yaw }, want, 3) : undefined;
}
system.runInterval(() => {
  const now = system.currentTick;
  for (const [id, r] of riding) {
    const { horse, rider, target } = r;
    if (!alive(horse) || !alive(rider) || !target.isValid) { riding.delete(id); continue; }
    if (memoryOf(horse).charging) {
      r.yaw = horse.getRotation().y;
      r.way = undefined;
      r.speed = 0;
      continue;
    }
    if (drive(horse).steps) { // 有路线了，归 core/ride.js 管。记着它现在的方向和快慢，接手的时候不顿一下
      const { x, z } = horse.getVelocity();
      r.yaw = horse.getRotation().y;
      r.speed = Math.min(CIRCLE.speed, Math.hypot(x, z));
      continue;
    }
    if (lying.has(rider.id)) { // 慢慢停下来，等骑手缓过来
      pace(horse, facing(r.yaw), r.speed = Math.max(0, r.speed - 0.05));
      r.look = 0; // 垂头的动作已经顶掉了扭身的
      continue;
    }
    const p = horse.location, t = target.location, face = reins(horse), toward = yawTo(p, t);
    if (now % 5 === 0 || r.way === undefined) {
      const out = Math.max(-60, Math.min(60, (CIRCLE.radius[r.side > 0 ? 0 : 1] - flat(p, t)) * 20)), want = toward + r.side * (90 + out); // 太近往外跑，太远往里靠
      r.way = horse.isInWater ? want : openWay(r, want);
      if (r.way !== undefined && Math.abs(bend(r.way, want)) > 90 && now > (r.turned ?? 0)) { // 前面过不去了，换个方向绕
        r.side = -r.side;
        r.turned = now + 40;
      }
    }
    const goal = r.way ?? toward, off = Math.abs(bend(r.yaw, goal));
    face(r.yaw = swing(r.yaw, goal, CIRCLE.turn));
    gaze(r, Math.abs(bend(r.yaw, toward)) < 30 ? 0 : Math.sign(bend(r.yaw, toward)));
    const dir = facing(r.yaw), next = lane(horse.dimension, p, dir, BODY.half + CIRCLE.speed * 5, BODY), free = next.end ? next.steps.length / 2 - BODY.half : Infinity;
    const top = r.way === undefined || (free < 0.5 && !horse.isInWater) ? 0 : CIRCLE.speed * room(horse, dir, BODY.half) * Math.max(0.3, Math.cos(Math.min(90, off) * Math.PI / 180));
    r.speed = Math.min(top, r.speed + 0.04);
    pace(horse, dir, r.speed, next.steps.some((s) => s.y > p.y + 0.5));
    if (r.speed && now % 12 === 0) horse.dimension.playSound('mob.horse.gallop', p);
  }
}, 1);
