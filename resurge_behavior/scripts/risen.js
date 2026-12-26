// 守过灵的玩家死后，倒下的地方会站起来一个他：没有脸，穿着他死时的盔甲样子，拿着他手里的东西，顶着他的名字。
// 见玩家就打，不走远，天亮就倒。身上不掉东西，也不碰地上的遗物。
// 人往往在很远的地方醒来，那里已经没有加载，所以先记下来，等有人走近了他再起来。
import { system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { kindAt } from './core/blocks.js';
import { turn } from './core/body.js';
import { TONE, motes } from './core/fx.js';
import { footing } from './core/ground.js';
import { beforeHurt, fell, healthOf } from './core/health.js';
import { during } from './core/mind.js';
import { around, cell, center, shift } from './core/space.js';
import { dress, lookOf, watchers } from './visitor.js';

const R = CONFIG.risen;
const FIGURE = 'resurge:figure', KEPT = 'resurge:risen';
const RISING = 41; // 从土里出来到站直多少刻，和 animations/figure 里的 figure_rise 一样长
let kept; // 玩家 id -> { dim, at, until, health, look }，存在世界属性里
const all = () => (kept ??= JSON.parse(world.getDynamicProperty(KEPT) ?? '{}'));
const save = () => world.setDynamicProperty(KEPT, JSON.stringify(kept));
const looks = new Map(); // 受到致命一击时的样子。死了以后东西已经掉在地上
const due = new Map(); // 过一会儿才起来
const up = new Map(); // 已经起来的

const life = (p) => p.typeId === 'minecraft:player' && p.getDynamicProperty('resurge:life');
beforeHurt(({ hurtEntity: p }) => { if (life(p) && healthOf(p).currentValue <= 0) looks.set(p.id, lookOf(p)); });

function nextDawn() {
  const now = world.getAbsoluteTime(), dawn = Math.floor(now / 24000) * 24000 + CONFIG.moon.dawn;
  return dawn > now ? dawn : dawn + 24000;
}
function lay(id) {
  if (up.has(id)) fell([up.get(id)]);
  up.delete(id);
  delete all()[id];
  save();
}

world.afterEvents.entityDie.subscribe(({ deadEntity: dead }) => {
  if (dead.typeId === FIGURE) {
    const [id] = [...up].find(([, mob]) => mob.id === dead.id) ?? [];
    if (id) lay(id);
  }
  if (!life(dead)) return;
  const { id, dimension: dim } = dead, c = cell(dead.location), at = footing(dim, c.x, c.y, c.z);
  lay(id); // 一个人只有一个
  if (!at || world.getDifficulty() === 'Peaceful') return; // 虚空和岩浆里站不住
  all()[id] = { dim: dim.id, at, until: nextDawn(), health: healthOf(dead).effectiveMax, look: looks.get(id) ?? lookOf(dead) };
  save();
  due.set(id, system.currentTick + R.after_seconds * 20);
}, { entityTypes: ['minecraft:player', FIGURE] });

// 他仰面躺着出来，头在脚后面两格远。挑一个那边也是平地的方向，都不平就随便朝哪边
function headTo(dim, at) {
  const first = Math.floor(Math.random() * 8), ways = [...Array(8).keys()].map((i) => (first + i) * Math.PI / 4);
  return ways.find((way) => [1, 2].every((n) => {
    const c = cell(around(at, way, n));
    return kindAt(dim, c).open && kindAt(dim, shift(c, 0, -1, 0)).floor;
  })) ?? ways[0];
}
// 从土里出来，躺一会儿，直挺挺地起身，然后才认人
function rise(id, { look, health }, dim, at) {
  const mob = dress(dim.spawnEntity(FIGURE, at, { spawnEvent: 'resurge:rise' }), look), way = headTo(dim, at);
  turn(mob, -Math.cos(way), -Math.sin(way));
  up.set(id, mob);
  healthOf(mob).setCurrentValue(Math.min(healthOf(mob).effectiveMax, health));
  dim.playSound(`dig.${kindAt(dim, shift(at, 0, -1, 0)).dig?.sound ?? 'stone'}`, at, { pitch: 0.5 });
  during(mob, RISING, (n) => { if (n < 24 && n % 4 === 1) motes(dim, around(at, way, 1), TONE.dust, 5, 0.9); }, () => mob.triggerEvent('resurge:risen'));
}
system.runInterval(() => {
  for (const [id, it] of Object.entries(all())) {
    if (world.getAbsoluteTime() >= it.until || world.getDifficulty() === 'Peaceful') {
      lay(id);
      continue;
    }
    if (up.get(id)?.isValid || system.currentTick < (due.get(id) ?? 0)) continue;
    const dim = world.getDimension(it.dim), at = center(it.at);
    if (!dim.isChunkLoaded(at)) continue;
    if (watchers(dim, at).length && !dim.getPlayers({ location: at, maxDistance: R.near, excludeGameModes: ['Spectator'] }).length) continue; // 远远看着的时候不出来，还停在死亡界面上的人算在近处
    rise(id, it, dim, at);
  }
}, 20);
