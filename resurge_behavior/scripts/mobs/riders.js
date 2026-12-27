// 骑手：原版的马不会带着骑手追人，这里替它们驾马。马绕着你跑，脸朝着跑的方向，骑手扭过身来看着你。
//   僵尸骑士 看准了就停下来，放平长矛，刨地扬尘，沿直线冲过来。撞上墙会把骑手甩下去，人和马都要晕一会儿
//   骷髅骑兵 绕着你跑，边跑边射，射箭的事归 archers.js 管
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { take } from '../core/body.js';
import { bend, charge, facing, lane, pace, swing, yawTo } from '../core/charge.js';
import { TONE, motes } from '../core/fx.js';
import { alive, beforeHurt } from '../core/health.js';
import { march } from '../core/march.js';
import { lying, marching, memoryOf } from '../core/mind.js';
import { posted, room, saddle } from '../core/ride.js';
import { fooled, mountOf, playersIn } from '../core/senses.js';
import { flat, shift } from '../core/space.js';
import { drive, hold } from '../core/walker.js';

const { circle: CIRCLE, charge: CHARGE } = CONFIG.rider;
const LANCER = 'minecraft:zombie_horse', ARCHER = 'minecraft:skeleton_horse';
const BODY = { half: 0.7, tall: 3 };
const LOOK = [[5, 1], [5, 3], [2, 3]]; // 找路时往前看几格、肯往下跳几格。前一种走不通才试后一种
const SHY = 8, BERTH = 2.2; // 前面有别的骑手，隔几格就开始让，错身时中间留几格
const FAN = [0, 25, -25, 50, -50, 80, -80, 115, -115, 150, -150, 180]; // 想走的方向走不通时，往两边偏多少度
const ROUND = Array.from({ length: 24 }, (_, i) => i * 15 - 180); // 大步的都走不通，就挨个方向细看
const STAMPS = [4, 12, 20]; // 蹄子落地的那几刻，和 animations/charge 里的动作对上
const riding = new Map(); // 马 id -> { horse, rider, target, side, yaw, speed, way, look, turning, beat }
const turns = new Map(); // 玩家 id -> 到什么时候才轮到下一匹马冲他
const riderOf = (horse) => horse.getComponent('minecraft:rideable')?.getRiders().find((r) => r.typeId !== 'minecraft:player');
// 驯服过、有鞍的马朝哪边听骑手的，不然原版的寻路会把它的脸掰向你。骷髅马天生听话，僵尸马要先配好
function bridle(horse) {
  if (horse.typeId === LANCER && !horse.hasComponent('minecraft:is_saddled')) for (const event of ['minecraft:on_tame', 'minecraft:horse_saddled']) horse.triggerEvent(event);
}
const reins = (horse) => (yaw) => (riderOf(horse) ?? horse).setRotation({ x: 0, y: yaw });

// 骑手扭过身去：side 是 1 往右看，-1 往左看，0 转回正前方。弓手连弓一起转过去。姿势一直保持到换下一个，或者掉下马
function gaze(r, side) {
  const now = system.currentTick, [turn, back] = r.horse.typeId === ARCHER ? ['aim', 'unaim'] : ['look', 'back'];
  if (r.look === side || now < r.turning) return; // 上一下还没转完
  if (r.look) side = 0; // 从一边换到另一边，也要先转回正前方
  r.rider.playAnimation(`animation.resurge.${side ? turn : back}_${(side || r.look) > 0 ? 'right' : 'left'}`, { controller: 'resurge.pose', stopExpression: side ? '!query.is_riding' : undefined });
  r.look = side;
  r.turning = now + 8;
}

// 原版的长矛按速度算伤害，骑着马一下就能刺死人，隔着几格也够得到。马背上的骑手只有冲锋撞得着人，下了马也不会把自己的马捅死
beforeHurt((event) => {
  const { cause, damagingEntity: by } = event.damageSource, mob = event.hurtEntity;
  if (cause !== 'entityAttack' || !by?.isValid || !by.matches({ families: ['monster'] })) return;
  if (mountOf(by)?.typeId === LANCER || (mob.typeId === LANCER && !mob.getComponent('minecraft:rideable')?.getRiders().some((r) => r.typeId === 'minecraft:player'))) event.cancel = true;
});

function lance(r) {
  const { horse, rider, target } = r, dim = horse.dimension;
  charge(horse, target, CHARGE, BODY, {
    attacker: rider,
    face: reins(horse),
    ready(n, { dir }) {
      if (n === 1) {
        horse.playAnimation('animation.resurge.paw');
        rider.playAnimation('animation.resurge.couch', { controller: 'resurge.lance', stopExpression: '!query.is_riding' });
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
    done() {
      if (alive(rider) && mountOf(rider)) rider.playAnimation('animation.resurge.uncouch', { controller: 'resurge.lance' });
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
      riding.set(horse.id, { horse, rider, side: Math.random() < 0.5 ? 1 : -1, yaw: horse.getRotation().y, speed: 0, look: 0, turning: 0, beat: Math.floor(Math.random() * 12) });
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

// 想朝 yaw 走，要往旁边偏多少度才碰不着别的骑手：迎面来的各自靠右，停着的从它身后绕
function aside(horse, yaw) {
  const p = horse.location, dir = facing(yaw);
  let turn = 0, near = SHY;
  for (const { horse: other, yaw: its, speed } of riding.values()) {
    if (other.id === horse.id || !other.isValid) continue;
    const to = facing(its), x = other.location.x - p.x, z = other.location.z - p.z, front = x * dir.x + z * dir.z, side = z * dir.x - x * dir.z, still = speed < 0.05 || posted(other);
    if (front < 0 || front > near || !(still || dir.x * to.x + dir.z * to.z < -0.3)) continue;
    const right = still ? to.x * dir.z > to.z * dir.x : side < 0.5;
    near = front;
    turn = (right ? 1 : -1) * Math.min(60, Math.atan2(Math.max(0, BERTH + (right ? side : -side)), front) * 180 / Math.PI);
  }
  return turn;
}

// 从想去的方向往两边找，离它最近、又不用急转弯的一条走得通的路。左右都没有地方的窄桥上，先走完再说
function openWay({ horse, yaw }, want) {
  const open = (to, reach, drop, seen) => !lane(horse.dimension, horse.location, facing(to), reach, { ...BODY, drop }, seen).end;
  if (open(yaw, 2, 1) && !open(yaw + 90, 1.5, 1) && !open(yaw - 90, 1.5, 1)) return yaw;
  const cost = (off) => Math.abs(off) + Math.abs(bend(yaw, want + off)) / 2;
  for (const [reach, drop] of LOOK) {
    const seen = new Map(), off = [...reach > 2 ? FAN : ROUND].sort((a, b) => cost(a) - cost(b)).find((o) => open(want + o, reach, drop, seen));
    if (off !== undefined) return want + off;
  }
}
system.runInterval(() => {
  const now = system.currentTick;
  for (const [id, r] of riding) {
    const { horse, rider, target } = r;
    if (!alive(horse) || !alive(rider) || mountOf(rider)?.id !== id || !target.isValid) { riding.delete(id); continue; }
    if (horse.typeId === LANCER && !lying.has(rider.id)) take(rider, 10); // 不然它自己会转身追你，在马背上越坐越歪
    if (memoryOf(horse).charging) {
      gaze(r, 0);
      r.yaw = horse.getRotation().y;
      r.way = undefined;
      r.speed = 0;
      continue;
    }
    if (drive(horse).steps) { // 有路线了，归 core/ride.js 管。记着它现在的方向和快慢，接手的时候不顿一下
      const { x, z } = horse.getVelocity();
      gaze(r, 0);
      r.yaw = horse.getRotation().y;
      r.way = undefined;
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
      const out = Math.max(-60, Math.min(60, (CIRCLE.radius[r.side > 0 ? 0 : 1] - flat(p, t)) * 20)), round = toward + r.side * (90 + out), want = round + aside(horse, round); // 太近往外跑，太远往里靠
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
    if (r.speed && (now + r.beat) % 12 === 0) horse.dimension.playSound('mob.horse.gallop', p);
  }
}, 1);
