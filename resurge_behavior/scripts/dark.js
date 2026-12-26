// 灭灯：在地底点着几支火把的地方，火从最远的开始一支接一支灭，灭到身边。全黑以后，四周站着末影人。
// 十秒里没有人看它们，它们就走，灯一支支亮回来；看了其中一个，就一起动手。提灯和灯笼不会灭。
import { system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { footing } from './core/ground.js';
import { alive, healthOf } from './core/health.js';
import { burning, kindle, snuff } from './core/lights.js';
import { moonLevel } from './core/moon.js';
import { WAVE, blockBetween, isWatching, playersIn } from './core/senses.js';
import { above, around, cell, center, distance } from './core/space.js';
import { provoke } from './mobs/enderman.js';
import { depthOf } from './raid.js';

const { encounters: { warn_seconds: WARN, depth: DEPTH, kinds: { dark: D } } } = CONFIG;
const SHADE = 'resurge:shade', [[ENDERMAN]] = D.mobs; // 站着的只是影子，动手的那一刻才换成真的
const EYES = 2.6; // 眼睛离地多高
const FAST = 4; // 灭得最快时隔几刻一支

const flames = (p) => burning(p.dimension, cell(p.location), D.range, D.height);
const hidden = (p, at) => blockBetween(p.dimension, p.getHeadLocation(), at);
// p 是不是正看着它，看见哪一截都算。戴着雕刻过的南瓜不算
const facing = (p, one) => [EYES, 1.5, 0.4].some((height) => isWatching(p, above(one.location, height), D.gaze)) && !hidden(p, above(one.location, EYES));
const pumpkin = (p) => p.getComponent('minecraft:equippable').getEquipment('Head')?.typeId === 'minecraft:carved_pumpkin';

// 玩家四周 count 处站得下它们的地方，和他之间没有墙，彼此离开几格
function places(p, count) {
  const [near, far] = D.distance, turn = Math.random() * Math.PI * 2, found = [];
  for (let i = 0; i < count * 6 && found.length < count; i++) {
    const { x, y, z } = cell(around(p.location, turn + i * 2.4, near + Math.random() * (far - near))), feet = footing(p.dimension, x, y, z, { height: 3 });
    if (feet && !hidden(p, center(feet, EYES)) && found.every((other) => distance(other, feet) > 3)) found.push(feet);
  }
  return found;
}

export const ready = (p) => world.gameRules.mobGriefing && depthOf(p) >= DEPTH && flames(p).length >= D.lights && places(p, 2).length === 2;

// 它们站着。没有人看到的地方才会多出一只
function stand(lead, out) {
  const dim = lead.dimension, middle = lead.location, until = system.currentTick + D.seconds * 20;
  const waiting = places(lead, D.count[moonLevel()]), shades = [];
  let looked = 0;
  const leave = () => {
    system.clearRun(run);
    for (const one of shades) if (one.isValid) one.remove();
    out.sort((a, b) => distance(a, middle) - distance(b, middle)).forEach((c, i) => system.runTimeout(() => kindle(dim, c), 1 + i * D.back_ticks));
  };
  const strike = (who) => {
    system.clearRun(run);
    dim.playSound('mob.endermen.stare', who.location);
    for (const one of shades.filter(alive)) {
      const mob = dim.spawnEntity(ENDERMAN, one.location, { initialRotation: one.getRotation().y });
      mob.addTag(WAVE);
      one.remove();
      system.runTimeout(() => { if (alive(mob) && who.isValid) provoke(mob, who); }, 2);
    }
  };
  const run = system.runInterval(() => {
    const players = playersIn(dim, { location: middle, maxDistance: D.range * 2 });
    if (!players.length || system.currentTick > until || world.getDifficulty() === 'Peaceful') return leave();
    for (const c of burning(dim, cell(middle), D.range, D.height)) { // 这时候点起来的也会灭
      snuff(dim, c);
      out.push(c);
    }
    for (const c of [...waiting]) {
      if (dim.getLightLevel(c) > D.light || players.some((p) => isWatching(p, center(c, EYES), 0.4))) continue;
      waiting.splice(waiting.indexOf(c), 1);
      shades.push(dim.spawnEntity(SHADE, center(c)));
    }
    const nearest = (one) => players.reduce((a, b) => (distance(a.location, one.location) < distance(b.location, one.location) ? a : b));
    for (const one of shades) if (alive(one)) one.lookAt(nearest(one).getHeadLocation());
    const hit = shades.find((one) => !alive(one) || healthOf(one).currentValue < healthOf(one).effectiveMax);
    const witness = players.find((p) => !pumpkin(p) && shades.some((one) => alive(one) && facing(p, one)));
    looked = witness ? looked + 2 : 0;
    if (hit) strike(nearest(hit));
    else if (looked >= D.look_ticks) strike(witness);
    return undefined;
  }, 2);
}

// 开始。返回第一支灭掉的火在哪个方向，什么时候全黑，什么时候结束；火把不够或者没有它们站的地方，就什么也不返回
export function darken(lead) {
  if (!ready(lead)) return undefined;
  const dim = lead.dimension, all = flames(lead), first = all.at(-1), out = [];
  const due = system.currentTick + Math.min(WARN * 20, (all.length - 1) * D.step_ticks);
  const next = () => {
    if (!lead.isValid || lead.dimension.id !== dim.id) return;
    const left = flames(lead), now = system.currentTick;
    if (left.length) {
      snuff(dim, left.at(-1));
      out.push(left.at(-1));
    }
    if (left.length > 1 && now < due + D.hush_ticks) system.runTimeout(next, Math.max(FAST, Math.min(D.step_ticks, (due - now) / (left.length - 1))));
    else system.runTimeout(() => { if (lead.isValid) stand(lead, out); }, D.hush_ticks);
  };
  system.run(next);
  return { angle: Math.atan2(first.z - lead.location.z, first.x - lead.location.x), due, until: due + D.hush_ticks + D.seconds * 20 };
}
