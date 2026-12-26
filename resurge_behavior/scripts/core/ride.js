// 坐骑赶路。路线是照两条腿的身子算的，只有一格宽：大家伙一格一格地跟着走，会蹭着墙，还会搁在台阶边上走不动。
// 所以坐骑只拿路线当方向：朝路线上直着走得到的最远一处拐过去，脸一直朝着走的方向。路线翻过栅栏的地方，它跳过去。
import { HIGH, bend, facing, halt, lane, pace, swing, yawTo } from './charge.js';
import { beforeHurt } from './health.js';
import { lying, memoryOf } from './mind.js';
import { mountOf } from './senses.js';
import { SIDES, center, distance, flat, shift } from './space.js';
import { drive } from './walker.js';

const VIEW = [12, 8, 5, 3, 2]; // 先看路线上前面第几格走不走得到，走不到再看近一点的
const ASIDE = [[0, 0], ...SIDES]; // 路线贴着墙，就走旁边一格
const TURN = 10; // 每刻最多转多少度

// 自己人射偏的箭伤不着坐骑和骑手：弓手们围着你，射偏的总落在对面那一骑身上，还会让他们自己打起来。船和矿车里的不算
beforeHurt((event) => {
  const { cause, damagingEntity: by } = event.damageSource, mob = event.hurtEntity;
  if (cause !== 'projectile' || mob.typeId === 'minecraft:player' || !by?.isValid || !by.matches({ families: ['monster'] })) return;
  const mount = mountOf(mob), riders = mob.getComponent('minecraft:rideable')?.getRiders() ?? [];
  if (mount?.matches({ families: ['mob'] }) || riders.some((r) => r.typeId !== 'minecraft:player')) event.cancel = true;
});

// 停在那里不动的坐骑：正在刨地，或者骑手正垂着头
export const posted = (mount) => memoryOf(mount).charging || mount.getComponent('minecraft:rideable').getRiders().some(({ id }) => lying.has(id));

// 同伴就在前面时，这一刻能迈多大的步子：隔开一个身子就随便走，快贴上了就停。不然两匹会叠成一匹。half 是半个身子的宽度
export function room(mob, dir, half) {
  const p = mob.location, gap = half * 4;
  let near = gap;
  for (const other of mob.dimension.getEntities({ type: mob.typeId, location: p, maxDistance: gap })) {
    if (other.id === mob.id || !other.getComponent('minecraft:rideable')?.getRiders().length) continue;
    const to = facing(other.getRotation().y), x = other.location.x - p.x, z = other.location.z - p.z, lead = x * (dir.x + to.x) + z * (dir.z + to.z);
    if (posted(other)) {
      if (x * dir.x + z * dir.z < 0 || Math.abs(x * dir.z - z * dir.x) > half * 2.4) continue; // 停着的只有挡在正前方才算
    } else if (dir.x * to.x + dir.z * to.z < 0 || !(Math.abs(lead) > 0.01 ? lead > 0 : other.id < mob.id)) continue; // 迎面来的错身过去。并排的只让一匹先走
    near = Math.min(near, Math.hypot(x, z));
  }
  return Math.max(0, near / gap * 2 - 1);
}

// 换上坐骑自己的走法，march 照旧把路线交给它。body 是身体的 { half, tall }，face(yaw) 让它转过去
export function saddle(mob, body, face) {
  const walker = drive(mob);
  let last = 0, yaw, speed, goal;
  walker.follow = (steps, end = steps.length - 1) => { // 离队伍的路线远一点也赶得上，不像走路的那样留在原地
    const off = steps.map((step) => distance(mob.location, center(step)));
    Object.assign(walker, { steps, end, at: Math.min(end, off.indexOf(Math.min(...off))) });
    return true;
  };
  walker.tick = (now) => {
    if (mob.getComponent('minecraft:rideable')?.getRiders().some(({ id }) => lying.has(id))) return halt(mob); // 骑手正垂着头，停下来等它缓过来
    const { steps, end } = walker, dim = mob.dimension, p = mob.location, off = (i) => distance(p, center(steps[i]));
    if (now > last + 1) { // 刚上路
      yaw = mob.getRotation().y;
      speed = 0;
    }
    if (now % 4 === 0 || now > last + 1) {
      for (let i = walker.at + 1; i <= Math.min(walker.at + 5, end); i++) if (off(i) < off(walker.at)) walker.at = i;
      const seen = new Map(), cells = (view) => view.flatMap((n) => ASIDE.map(([x, z]) => center(shift(steps[Math.min(walker.at + n, end)], x, 0, z))));
      const open = (from, to) => {
        const far = flat(from, to), way = lane(dim, from, facing(yawTo(from, to)), far, body, seen);
        return !way.end && (far >= 1.5 || walker.at === end) && Math.abs((way.steps.at(-1) ?? from).y - to.y) < 1; // 还没到头，就不拿脚边的格子当目标
      };
      goal = cells(VIEW).find((to) => open(p, to));
      if (!goal && !steps.slice(walker.at, walker.at + 4).some((s) => s.y > p.y + 0.5)) { // 路是平的，那就是卡在墙角上了。往旁边让两格接得上路线，就先让一让
        const ahead = center(steps[Math.min(walker.at + 3, end)]), near = cells(VIEW.slice(-2)).filter((to) => flat(p, to) >= 1.5);
        const beside = SIDES.map(([x, z]) => shift(p, x * 2, 0, z * 2)).sort((a, b) => flat(a, ahead) - flat(b, ahead));
        goal = beside.find((to) => open(p, to) && near.some((next) => open(to, next)));
      }
    }
    last = now;
    halt(mob);
    let to = goal, rise = 0;
    if (!goal) { // 没有一处直着走得到，就顺着路线硬挤过去
      const next = steps.findIndex((s, i) => i >= walker.at && (i === end || flat(p, center(s)) > 1.5));
      if (flat(p, center(steps[next])) > 4) return walker.release(); // 路线离得远，中间又隔着东西：先不跟了，等下一条路线
      for (const s of steps.slice(walker.at, next + 1)) if (s.y > p.y + 0.5) rise = Math.max(rise, HIGH.test(dim.getBlock(shift(s, 0, -1, 0))?.typeId) ? 1.5 : 1);
      to = center(steps[next]);
    }
    const there = flat(p, to) < 1, want = there ? yaw : yawTo(p, to), left = Math.abs(bend(yaw, want));
    face(yaw = swing(yaw, want, TURN));
    const dir = facing(yaw), top = there ? 0 : mob.getComponent('minecraft:movement').defaultValue * 0.6 * walker.boost * room(mob, dir, body.half); // 和队里别的一样快
    const next = lane(dim, p, dir, body.half + top * 5, body), free = next.end ? next.steps.length / 2 - body.half : Infinity;
    speed = Math.min(top * (goal && free < 0.5 ? 0 : Math.max(0.3, Math.cos(Math.min(90, left) * Math.PI / 180))), speed + 0.04);
    pace(mob, dir, speed, goal ? next.steps.some((s) => s.y > p.y + 0.5) : rise);
  };
}
