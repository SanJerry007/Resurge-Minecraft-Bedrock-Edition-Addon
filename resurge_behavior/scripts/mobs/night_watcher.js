// 守夜人：灯亮着，灯旁就有人站着，朝怪物放箭。哨塔里那盏灯是他自己的，谁打他、动他的灯，他就不再说话；你用月亮碎片点亮的灯，他替你守。
// 他来和走都在没人看着的时候。换地方时走得过去就走过去，走不过去就等到没人看着。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { leadShots } from '../core/aim.js';
import { gaze } from '../core/body.js';
import { footing } from '../core/ground.js';
import { beforeHurt, heal, healthOf, restore } from '../core/health.js';
import { say } from '../core/hud.js';
import { during, memoryOf } from '../core/mind.js';
import { eventOn, isNight, phaseOn } from '../core/moon.js';
import { findPath } from '../core/path.js';
import { blockBetween, everywhere, isWatching } from '../core/senses.js';
import { above, center, direction, distance, flat, same, shift } from '../core/space.js';
import { arrived, drive, hold, standing } from '../core/walker.js';
import { consume, mainhand } from '../items.js';

const W = CONFIG.watcher;
const TYPE = 'resurge:night_watcher', LAMP = 'resurge:watch_lamp', KEEPER = 'resurge:keeper'; // KEEPER 是灯的状态：none 灭着，own 他自己的，hired 替你守
const HOME = 'resurge:lamp', HIRED = 'resurge:hired', ANGRY = 'resurge:angry';
const DRAWN = 72; // 比这更远的生物，游戏不画
const BESIDE = 3; // 离灯这么近就算在灯旁边
const ARROW = 1.6; // 箭每刻飞多远
const DRAW = 30; // 翻脸以后先站在原地拉弓，不然他会一直走到你身上才停下
const FOES = { families: ['monster'], excludeFamilies: ['enderman', 'creaking'], maxDistance: W.range };
const AROUND = Array.from({ length: W.step * 8 }, (_, i) => { // 灯周围一圈圈往外，八个方向
  const a = i * Math.PI / 4, r = Math.floor(i / 8) + 1;
  return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)];
});

const homeOf = (mob) => mob.getDynamicProperty(HOME);
const keepersOf = (dim, lamp) => dim.getEntities({ type: TYPE }).filter((mob) => homeOf(mob) && same(homeOf(mob), lamp));
const stateOf = (block) => (block?.typeId === LAMP ? block.permutation.getState(KEEPER) : 'none');
const overLadder = (dim, feet) => dim.getBlock(shift(feet, 0, -1, 0))?.typeId === 'minecraft:ladder'; // 梯子口看着像能站，其实会掉下去
// 灯周围站得住的地方，由近到远
const spotsAt = (dim, { x, y, z }) => AROUND.map(([dx, dz]) => footing(dim, x + dx, y, z + dz, { reach: 3 })).filter((c) => c && !overLadder(dim, c));
// 有没有人看得见站在这儿的他
const seen = (dim, feet) => dim.getPlayers({ location: feet, maxDistance: DRAWN }).some((p) => {
  const eyes = p.getHeadLocation();
  return isWatching(p, above(feet, 1), 0.3) && [0.4, 1.7].some((height) => !blockBetween(dim, eyes, above(feet, height)));
});
// 停下手里的事，慢慢转过来看着他
const attend = (mob, p, ticks, step, then) => during(mob, ticks, (n) => {
  hold(mob, 4);
  if (p.isValid) gaze(mob, p.getHeadLocation());
  step?.(n);
}, then);

leadShots([TYPE], { ...CONFIG.archer, low: 0.2, prey: (mob) => (mob.hasTag(ANGRY) ? undefined : mob.dimension.getEntities({ ...FOES, location: mob.location })) });

// 箭是从身前一格的地方飞出去的，怪物贴到了他身上，就会从它背后飞走。这样的箭挪到它身上再射
world.afterEvents.entitySpawn.subscribe(({ entity: shot }) => {
  const projectile = shot.isValid ? shot.getComponent('minecraft:projectile') : undefined, mob = projectile?.owner;
  if (!mob?.isValid || mob.typeId !== TYPE || mob.hasTag(ANGRY)) return;
  const [foe] = mob.dimension.getEntities({ ...FOES, location: mob.location, maxDistance: 1.2, closest: 1 });
  if (!foe || flat(shot.location, foe.location) > 0.8) return;
  const middle = foe.getAABB().center, { x, y, z } = direction(mob.getHeadLocation(), middle);
  shot.teleport(middle);
  projectile.shoot({ x: x * ARROW, y: y * ARROW, z: z * ARROW });
});

// ---- 翻脸：他先转过来看着你，不说话。天亮了、你也走远了，他就回去守灯 ----
function betray(mob, by) {
  if (mob.hasTag(ANGRY)) return;
  mob.addTag(ANGRY);
  attend(mob, by, W.stare_ticks, undefined, () => {
    mob.triggerEvent('resurge:betrayed');
    hold(mob, DRAW);
  });
}
function calm(mob) {
  mob.removeTag(ANGRY);
  mob.triggerEvent('resurge:on_duty');
}

// ---- 站位 ----
// 该换到哪些地方去，越靠前越合适，不用换就返回 undefined。有怪物时，站在看得见它的地方；没有怪物，就待在灯旁边
function postsFor(mob, dim, home) {
  const lamp = center(home), own = memoryOf(mob), at = mob.location, now = system.currentTick, foes = dim.getEntities({ ...FOES, location: home, closest: 8 });
  const nearest = (to) => (a, b) => distance(center(a), to) - distance(center(b), to), sees = (eyes, foe) => !blockBetween(dim, eyes, foe.getHeadLocation());
  const clear = foes.some((foe) => sees(mob.getHeadLocation(), foe));
  if (!clear) own.blind = now;
  if (!foes.length) return flat(at, lamp) < BESIDE ? undefined : spotsAt(dim, home).filter((c) => flat(center(c), lamp) < BESIDE).sort(nearest(at));
  if (clear && now - Math.max(own.shot ?? 0, own.moved ?? 0, own.blind ?? 0) < 80) return undefined;
  if (clear) foes.sort(() => Math.random() - 0.5); // 看得见，却好一会儿没射出箭，换个地方，换个目标
  const spots = spotsAt(dim, home).filter((c) => distance(center(c), at) > 1);
  return foes.map((foe) => spots.filter((c) => sees(center(c, 1.6), foe)).sort(nearest(foe.location))).find((posts) => posts.length);
}

function walk(mob, steps) {
  const own = memoryOf(mob), walker = drive(mob), { currentValue: whole } = healthOf(mob);
  own.walking = true;
  mob.triggerEvent('resurge:walk');
  walker.follow(steps);
  // 走到了就停。半路上挨了打也停，好转过来还手
  during(mob, 120, () => !arrived(mob.location, steps.at(-1)) && healthOf(mob).currentValue >= whole && !own.listening && !mob.hasTag(ANGRY), () => {
    walker.release();
    mob.triggerEvent('resurge:on_duty');
    own.walking = false;
    own.moved = system.currentTick;
  });
}
function move(mob, dim, posts) {
  const own = memoryOf(mob), hidden = !seen(dim, mob.location) && posts.find((c) => !seen(dim, center(c)));
  if (hidden) {
    mob.teleport(center(hidden));
    own.moved = system.currentTick;
  } else if (posts.length) {
    const lamp = homeOf(mob), wrong = (c) => overLadder(dim, c) || same(shift(c, 0, -1, 0), lamp); // 不从灯上踩过去
    own.walking = true;
    findPath({ dim, from: standing(dim, mob.location), to: posts[Math.floor(Math.random() * Math.min(posts.length, 6))], near: 0, extraCost: (x, y, z) => (wrong({ x, y, z }) ? 10 : 0) }).then((path) => {
      own.walking = false;
      if (mob.isValid && path?.complete && !path.steps.some(wrong)) walk(mob, path.steps); // 走不过去，下一次换一处试试
    });
  }
}

system.runInterval(() => {
  for (const mob of everywhere(TYPE)) {
    const dim = mob.dimension, home = homeOf(mob), own = memoryOf(mob);
    if (!home || own.walking || own.listening || !dim.isChunkLoaded(home)) continue;
    const lit = stateOf(dim.getBlock(home)) !== 'none';
    if (mob.hasTag(ANGRY)) {
      if (!isNight() && !dim.getPlayers({ location: mob.location, maxDistance: W.forgive }).length) calm(mob);
      else if (lit && distance(mob.location, home) > W.leash) { // 不离开灯太远，追到头就站住，没人看着就回去
        const post = spotsAt(dim, home).find((c) => !seen(dim, center(c)));
        if (post && !seen(dim, mob.location)) mob.teleport(center(post)); else hold(mob, 30);
      }
    } else if (!lit) {
      if (!seen(dim, mob.location)) mob.remove(); // 灯灭了，他也就不在了
    } else {
      if (isNight()) heal(mob, W.heal); else restore(mob, 1);
      const posts = postsFor(mob, dim, home);
      if (posts) move(mob, dim, posts);
    }
  }
}, 20);

// ---- 灯 ----
// 灯亮着，灯旁没有人：等到有一处谁也没看着，他就已经站在那儿了。周围没加载全，说不定他还在，先不来
function wait({ block: lamp }) {
  const { dimension: dim, location: at } = lamp, keeper = stateOf(lamp), edge = [-W.leash, 0, W.leash];
  if (keeper === 'none' || keepersOf(dim, at).length) return;
  if (!edge.every((x) => edge.every((z) => dim.isChunkLoaded(shift(at, x, 0, z))))) return;
  const post = spotsAt(dim, at).find((c) => !seen(dim, center(c)) && !dim.getPlayers({ location: center(c), maxDistance: 1.5 }).length);
  if (!post) return;
  const mob = dim.spawnEntity(TYPE, center(post));
  mob.setDynamicProperty(HOME, at);
  mob.setDynamicProperty(HIRED, keeper === 'hired');
}

function light({ block: lamp, player: p }) {
  if (stateOf(lamp) !== 'none') return;
  if (mainhand(p)?.typeId !== 'resurge:moon_debris') return say(p, '灯是冷的。');
  consume(p);
  lamp.setPermutation(lamp.permutation.withState(KEEPER, 'hired'));
  lamp.dimension.playSound('fire.ignite', lamp.location, { pitch: 0.7 });
}

function taken({ block: { dimension: dim, location: at }, brokenBlockPermutation: was, entitySource: by }) {
  if (was.getState(KEEPER) !== 'own' || by?.typeId !== 'minecraft:player') return;
  for (const mob of keepersOf(dim, at)) betray(mob, by);
}

system.beforeEvents.startup.subscribe(({ blockComponentRegistry: registry }) => registry.registerCustomComponent(LAMP, { onTick: wait, onPlayerInteract: light, onBreak: taken }));

beforeHurt((event) => {
  const { hurtEntity: mob, damageSource: { damagingEntity: by } } = event;
  if (mob.typeId !== TYPE) return;
  const player = by?.typeId === 'minecraft:player';
  if (player && mob.getDynamicProperty(HIRED)) { event.cancel = true; return; } // 替你守夜的人，不怕你失手
  const fallen = healthOf(mob).currentValue <= 0, dim = mob.dimension, home = homeOf(mob);
  system.run(() => {
    if (player && !fallen && mob.isValid) betray(mob, by);
    const lamp = fallen && home && dim.isChunkLoaded(home) ? dim.getBlock(home) : undefined;
    if (stateOf(lamp) === 'none') return;
    // 他倒下，灯就灭了
    lamp.setPermutation(lamp.permutation.withState(KEEPER, 'none'));
    dim.playSound('random.fizz', home, { pitch: 0.6 });
  });
});

// ---- 跟他说话：一天一句，问几次都一样。他先转过来看着你，过一会儿才开口 ----
const DAILY = ['坐。别坐那儿。', '昨晚你也来过，穿的不是这身。', '灯油够，人不够。', '我不睡。睡着的那个不是我。', '听见了吗？没有就好。', '往东走三天，还是这儿。',
  '狗不叫了。我们没养狗。', '箭是借你的，记得还。', '你数过那边的坟吗？再数一遍。', '这盏灯不是照路用的。', '昨天有人敲门，三下。我没开。', '你说话的声音比上次近。'];
const SPECIAL = { blood: '今晚别躺下。', eclipse: '吃早饭了吗？快吃，天要黑了。', visitor: '今天来过一个你。' };
const NEW_MOON = 4;
function words() {
  const day = world.getDay();
  return SPECIAL[eventOn(day)] ?? (phaseOn(day) === NEW_MOON ? '黑月是否嚎叫？' : DAILY[day % DAILY.length]);
}

world.afterEvents.playerInteractWithEntity.subscribe(({ player: p, target: mob }) => {
  if (mob.typeId !== TYPE || mob.hasTag(ANGRY) || memoryOf(mob).listening) return;
  const own = memoryOf(mob);
  own.listening = true;
  attend(mob, p, W.talk_ticks, (n) => {
    if (n !== W.pause_ticks || !p.isValid || mob.hasTag(ANGRY)) return;
    p.sendMessage(`<守夜人> ${words()}`);
    p.playSound('mob.skeleton.say', { pitch: 0.6, volume: 0.6 });
  }, () => { own.listening = false; });
});
