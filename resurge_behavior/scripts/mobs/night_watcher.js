// 守夜人：灯亮着，他就站在灯旁射怪物。跟他说话，他会告诉你今晚来什么。
// 哨塔里那盏灯是他自己的，谁动他就跟谁打；你用残魂点亮的灯，他替你守。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { leadShots } from '../core/aim.js';
import { center, distance, shift } from '../core/blocks.js';
import { COLOR, sparkle } from '../core/fx.js';
import { footing } from '../core/ground.js';
import { beforeHurt } from '../core/hurt.js';
import { memoryOf } from '../core/mind.js';
import { awakeOn, isNight } from '../core/moon.js';
import { blockBetween } from '../core/senses.js';
import { consume, mainhand } from '../items.js';
import { tonight } from '../night.js';

const W = CONFIG.watcher;
const TYPE = 'resurge:night_watcher', LAMP = 'resurge:watch_lamp', KEEPER = 'resurge:keeper'; // KEEPER 是灯的状态：none 灭着，own 他自己的，hired 替你守
const HOME = 'resurge:lamp', HIRED = 'resurge:hired', ANGRY = 'resurge:angry';
const AROUND = Array.from({ length: W.step * 8 }, (_, i) => { // 灯周围一圈圈往外，八个方向
  const a = i * Math.PI / 4, r = Math.floor(i / 8) + 1;
  return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)];
});
const FOES = { families: ['monster'], excludeFamilies: ['enderman'], maxDistance: W.range };

const healthOf = (e) => e.getComponent('minecraft:health');
const glow = (dim, at) => sparkle(dim, { ...at, y: at.y + 1 }, COLOR.ice, 14, 0.6);
const keepersOf = ({ dimension, location: at }) => dimension.getEntities({ type: TYPE, location: at, maxDistance: 64 }).filter((e) => {
  const home = e.getDynamicProperty(HOME);
  return home && distance(home, at) < 1;
});

// 平时站在灯旁边。有怪物时走到离它最近、又看得见它的地方，墙头和垛口都会去
function postOf({ dimension: dim, location: at }, idle) {
  const spots = AROUND.map(([x, z]) => footing(dim, at.x + x, at.y, at.z + z, { reach: 3 })).filter((c) => c && dim.getBlock(shift(c, 0, -1, 0))?.typeId !== 'minecraft:ladder');
  const foes = dim.getEntities({ ...FOES, location: at, closest: 4 });
  if (idle) foes.sort(() => Math.random() - 0.5); // 好一会儿没射出箭，换一个目标
  for (const foe of foes) {
    const head = foe.getHeadLocation(), far = (c) => distance(center(c), head);
    const post = spots.toSorted((a, b) => far(a) - far(b)).find((c) => !blockBetween(dim, { x: c.x + 0.5, y: c.y + 1.6, z: c.z + 0.5 }, head));
    if (post) return post;
  }
  return spots[0];
}

leadShots([TYPE], { ...CONFIG.archer, prey: (mob) => (mob.hasTag(ANGRY) ? undefined : mob.dimension.getEntities({ ...FOES, location: mob.location })) });

function betray(mob) {
  if (mob.hasTag(ANGRY)) return;
  mob.addTag(ANGRY);
  mob.triggerEvent('resurge:betrayed');
  mob.nameTag = '§c守夜人';
  mob.dimension.playSound('mob.wither.ambient', mob.location, { pitch: 1.3 });
}
function calm(mob) {
  mob.removeTag(ANGRY);
  mob.triggerEvent('resurge:on_duty');
  mob.nameTag = '';
}

function watch({ block }) {
  const keeper = block.permutation.getState(KEEPER), dim = block.dimension;
  if (keeper === 'none') return;
  const [mob, ...extra] = keepersOf(block), post = postOf(block, mob && system.currentTick - (memoryOf(mob).shot ?? 0) > 80);
  for (const e of extra) e.remove();
  if (!post) return;
  const at = center(post);
  if (!mob) {
    const newcomer = dim.spawnEntity(TYPE, at);
    newcomer.setDynamicProperty(HOME, block.location);
    newcomer.setDynamicProperty(HIRED, keeper === 'hired');
    dim.playSound('beacon.activate', at, { pitch: 1.4 });
    return glow(dim, at);
  }
  if (mob.hasTag(ANGRY)) {
    // 天亮了，惹他的人也走远了，他就回到灯旁边
    if (isNight() || dim.getEntities({ type: 'minecraft:player', location: mob.location, maxDistance: W.forgive }).length) return;
    calm(mob);
  }
  const health = healthOf(mob);
  health.setCurrentValue(isNight() ? Math.min(health.effectiveMax, health.currentValue + W.heal) : health.effectiveMax);
  if (distance(mob.location, at) < 0.6) return;
  if (distance(mob.location, at) > 3) glow(dim, mob.location);
  mob.teleport(at);
}

function light({ block, player: p }) {
  if (block.permutation.getState(KEEPER) !== 'none') return p.onScreenDisplay.setActionBar('§7灯亮着，他在守夜');
  if (mainhand(p)?.typeId !== 'resurge:soul') return p.onScreenDisplay.setActionBar('§7灯是冷的，要一缕残魂才点得着');
  consume(p);
  block.setPermutation(block.permutation.withState(KEEPER, 'hired'));
}

function taken({ block, brokenBlockPermutation: was, entitySource: by }) {
  for (const mob of keepersOf(block)) {
    if (was.getState(KEEPER) === 'own' && by?.typeId === 'minecraft:player') { betray(mob); continue; }
    glow(mob.dimension, mob.location);
    mob.remove();
  }
}

system.beforeEvents.startup.subscribe(({ blockComponentRegistry: registry }) => registry.registerCustomComponent(LAMP, { onTick: watch, onPlayerInteract: light, onBreak: taken }));

beforeHurt((event) => {
  const { hurtEntity: mob, damageSource } = event;
  if (mob.typeId !== TYPE) return;
  const player = damageSource.damagingEntity?.typeId === 'minecraft:player';
  if (player && mob.getDynamicProperty(HIRED)) { event.cancel = true; return; } // 替你守夜的人，不怕你失手
  const fallen = healthOf(mob).currentValue <= 0, dim = mob.dimension, home = mob.getDynamicProperty(HOME);
  system.run(() => {
    if (player && !fallen && mob.isValid) betray(mob);
    const lamp = fallen && home && dim.isChunkLoaded(home) ? dim.getBlock(home) : undefined;
    if (lamp?.typeId !== LAMP) return;
    // 他倒下，灯就灭了
    lamp.setPermutation(lamp.permutation.withState(KEEPER, 'none'));
    dim.playSound('beacon.deactivate', home);
  });
});

// 跟他说话：先说今晚的主角，再说最后一波的头领
const said = new Set(); // 听过前半句的玩家 id
world.afterEvents.playerInteractWithEntity.subscribe(({ player: p, target: mob }) => {
  if (mob.typeId !== TYPE || mob.hasTag(ANGRY)) return;
  const star = tonight(), more = said.delete(p.id) && star.last && awakeOn(world.getDay());
  if (!more) said.add(p.id);
  p.sendMessage(`§7守夜人：§r${more ? `后半夜当心${star.last.mobs.map((who) => who.name).join('和')}。${star.last.hint}` : `今晚是${star.name}。${star.hint}`}`);
  p.playSound('mob.skeleton.say', { pitch: 0.6, volume: 0.6 });
});
