// 躺在石台上的那一段：镜头和身子，只有他一个人听得见的，还有他看见的天。
import { HudElement, world } from '@minecraft/server';
import CONFIG from './config.js';
import { alive } from './core/health.js';
import { say } from './core/hud.js';
import { around, distance, shift } from './core/space.js';

const { pause_seconds: [MIN, MAX], last_seconds: LAST } = CONFIG.vigil;
export const MIDNIGHT = 18000; // 月亮在正头顶
const ALMOST = 22980, MORNING = 23500; // 离天亮只差一点；天亮了
const LYING = 'resurge_lying', FREE = 'minecraft:free', EAST = -90; // 头朝西，脚朝东
const LIE_DOWN = 1.6, SIT_UP = 3, START_UP = 0.25; // 躺平、天亮后坐起来、中途惊起，各用几秒
const SHOWN = [HudElement.TouchControls, HudElement.ItemText];

export function* rest(ticks) { for (let i = 0; i < ticks; i++) yield; }

// ---- 天 ----
const setTime = (time) => world.setAbsoluteTime(world.getDay() * 24000 + time);
// 天空在 ticks 刻里转到 to，越往后越慢
export function* turnSky(to, ticks, each) {
  const from = world.getTimeOfDay();
  for (let i = 1; i <= ticks; i++) {
    const left = 1 - i / ticks;
    setTime(Math.round(to - (to - from) * left ** 3 * (4 - 3 * left)));
    each?.(i);
    yield;
  }
}

// ---- 镜头和身子 ----
// 想起来了：走、跳、蹲，或者已经不在石台上
export const stirs = (p, bed) => {
  const { x, y } = p.inputInfo.getMovementVector();
  return Math.hypot(x, y) > 0.3 || p.isJumping || p.isSneaking || distance(p.location, bed) > 0.7;
};
// 别人看见的他
function pose(p, name, stopExpression) {
  const players = p.dimension.getPlayers({ location: p.location, maxDistance: 64 }).filter((q) => q.id !== p.id);
  if (players.length) p.playAnimation(`animation.resurge.vigil_${name}`, { players, stopExpression });
}
function* layDown(p, bed) {
  p.addTag(LYING);
  p.playAnimation('animation.resurge.vigil_unseen', { players: [p], stopExpression: '0' }); // 自己的身子不能挡住镜头
  p.onScreenDisplay.hideAllExcept(SHOWN);
  say(p, '', Infinity); // 他起来之前，检测仪都不说话
  p.camera.setCamera(FREE, { location: p.getHeadLocation(), rotation: p.getRotation() }); // 先接住他现在的视线，再慢慢放平
  p.teleport(bed, { rotation: { x: 0, y: EAST } });
  pose(p, 'down', '0');
  yield;
  if (p.isValid) p.camera.setCamera(FREE, { location: shift(bed, -0.7, 0.6, 0), rotation: { x: -90, y: EAST }, easeOptions: { easeTime: LIE_DOWN, easeType: 'InOutSine' } });
}
// 镜头、界面和身子都还给他，别人看见他直挺挺地站起来
function restore(p) {
  if (!p.isValid || !p.removeTag(LYING)) return;
  p.camera.clear();
  p.onScreenDisplay.resetHudElementsVisibility();
  p.playAnimation('animation.resurge.vigil_seen', { players: [p] });
  say(p, '', 0);
  pose(p, 'up');
}
function* sitUp(p, seconds) {
  p.camera.setCamera(FREE, { location: p.getHeadLocation(), rotation: p.getRotation(), easeOptions: { easeTime: seconds, easeType: 'InOutSine' } });
  yield* rest(seconds * 20);
  restore(p);
}
world.afterEvents.playerSpawn.subscribe(({ player }) => restore(player));
world.afterEvents.entityHurt.subscribe(({ hurtEntity }) => restore(hurtEntity), { entityTypes: ['minecraft:player'] });
world.afterEvents.worldLoad.subscribe(() => { for (const p of world.getAllPlayers()) restore(p); });

// ---- 他听见的。第一次照这个顺序，以后每次都不太一样，天亮总在最后 ----
function* voices(p, bed, again) {
  const head = shift(bed, -0.7, 0.5, 0), sounds = [];
  const turn = () => Math.random() * Math.PI * 2, side = () => (Math.random() < 0.5 ? 1 : -1);
  const play = (id, location, options) => sounds[sounds.push(p.playSound(id, { location, ...options })) - 1];
  const silence = () => { for (const sound of sounds.splice(0)) sound.stop(); };
  const bird = () => play('mob.parrot.idle', around(bed, turn(), 5 + Math.random() * 6, 4), { volume: 4, pitch: 1.7 + Math.random() * 0.5 });

  function* steps() { // 绕着石台走一圈，停在头顶那边
    const way = side(), n = 11;
    for (let i = 0; i <= n; i++) {
      play('hit.gravel', around(bed, Math.PI * (1 + way * 2 * i / n), 2.6), { pitch: 0.7 + Math.random() * 0.06 });
      yield* rest(11 + Math.random() * 3);
    }
    yield* rest(12);
    say(p, '起来。', Infinity);
    yield* rest(30);
    if (Math.random() < 0.6) play('mob.horse.breathe', shift(head, -0.6, 0.6, 0), { volume: 0.3, pitch: 0.5 });
    yield* rest(20);
  }
  function* name() {
    say(p, `${p.name}，起来。`, Infinity);
    yield* rest(30);
  }
  function* fuse() { // 就在耳朵边上，然后没了
    const sound = play('random.fuse', shift(head, 0, 0, side() * 0.5));
    yield* rest(28);
    sound.stop();
  }
  function* door() { // 门开了，有人跑远
    const way = turn();
    play('open.wooden_door', around(bed, way, 7));
    yield* rest(14);
    for (let i = 0; i < 12; i++) {
      play('step.grass', around(bed, way, 8 + i * 1.3), { volume: 1.5 });
      yield* rest(5);
    }
  }
  function* dawn() {
    try {
      yield* turnSky(ALMOST, 110, (i) => { if (i > 65 && i % 9 === 0) bird(); });
      say(p, '天亮了。', Infinity);
      for (let i = 0; i < 5; i++) {
        bird();
        yield* rest(9 + Math.random() * 3);
      }
    } finally {
      setTime(MIDNIGHT);
      silence();
    }
  }

  const order = [steps, name];
  for (const act of [fuse, door]) order.splice(again ? Math.floor(Math.random() * (order.length + 1)) : order.length, 0, act);
  try {
    yield* rest(LIE_DOWN * 20);
    for (const act of [...order, dawn]) {
      yield* rest((MIN + Math.random() * (MAX - MIN)) * 20);
      yield* act();
    }
    yield* rest(LAST * 20);
  } finally {
    silence();
  }
}

// 天真的亮了：没有鸟叫，没有字，过一会儿他自己坐起来。sunrise 为假时别处还有人在守，天就先不亮
function* daybreak(p, bed, sunrise) {
  const sky = sunrise ? turnSky(MORNING, 160) : rest(160);
  let up;
  for (let i = 0; !sky.next().done; i++) {
    if (!up && p.isValid && p.hasTag(LYING)) up = stirs(p, bed) ? sitUp(p, START_UP) : i > 90 ? sitUp(p, SIT_UP) : undefined;
    up?.next();
    yield;
  }
}

// 躺到最后返回 true，中途起来、挨了打、走了都返回 false。忍住的那一刻调用 held，它说天能不能亮。不管怎么结束，都把镜头和身子还给他
export function* lie(p, bed, again, held) {
  const night = voices(p, bed, again);
  try {
    yield* layDown(p, bed);
    for (let i = 1; !night.next().done; i++) {
      yield;
      if (!p.isValid || !p.hasTag(LYING)) return false;
      if (!alive(p) || stirs(p, bed)) {
        night.return();
        yield* sitUp(p, START_UP);
        return false;
      }
      if (i % 40 === 0) pose(p, 'lie', '0'); // 每两秒重放，后来的人也看得到
    }
    yield* daybreak(p, bed, held());
    return true;
  } finally {
    night.return();
    restore(p);
  }
}
