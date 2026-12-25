// 搭方块：僵尸族够不到目标时，会垫高自己或铺路接近目标。
//   垫高(pillar)：目标在上方，且头顶到目标高度之间没有遮挡。跳起后在脚下放方块。
//   铺路(bridge)：朝目标方向的前一格是深坑、虚空或液体。在前方脚下放方块。
// 携带的方块数由月相决定，新月时普通僵尸不会搭。放下的方块一段时间后自行碎裂。
import { world, system } from '@minecraft/server';

// 每一级月亮亮度(0, 1/4, 1/2, 3/4, 1)对应的携带数量
const NORMAL = { blocks: [0, 4, 8, 12, 16], cooldown: 16 };
const RAGED = { blocks: [8, 16, 24, 32, 40], cooldown: 8 };
const BUILDERS = {
  'minecraft:zombie': { ...NORMAL, material: 'minecraft:dirt' },
  'minecraft:husk': { ...NORMAL, material: 'minecraft:coarse_dirt' },
  'resurge:zombie_raged': { ...RAGED, material: 'minecraft:netherrack' },
  'resurge:husk_raged': { ...RAGED, material: 'minecraft:sandstone' },
};

const SCAN_TICKS = 2;
const TARGET_TICKS = 10;
const TARGET_RANGE = 32;
const STUCK_TICKS = 20; // 这么久没有靠近目标，才算走不过去
const MIN_GAP_DEPTH = 3; // 浅坑直接走下去，不浪费方块
const DECAY_TICKS = 20 * 60;
const MAX_PLACED = 400;
const PLACED_KEY = 'resurge:placed_blocks';
const LEFT_KEY = 'resurge:blocks_left';

const state = new Map(); // 实体 id -> { target, targetAt, best, bestAt, next }
let placed = []; // [维度, x, y, z, 方块, 到期时间]
let placedDirty = false;
world.afterEvents.worldLoad.subscribe(() => {
  placed = JSON.parse(world.getDynamicProperty(PLACED_KEY) ?? '[]');
});

// getMoonPhase: 0 为满月，4 为新月
const moonLevel = () => Math.abs(4 - world.getMoonPhase());
const cell = ({ x, y, z }) => ({ x: Math.floor(x), y: Math.floor(y + 0.01), z: Math.floor(z) });
const add = (c, x, y, z) => ({ x: c.x + x, y: c.y + y, z: c.z + z });
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

// 未加载或超出高度的位置一律当作不可用
function read(dim, pos) {
  try { return dim.getBlock(pos); } catch { return undefined; }
}
const isOpen = (b) => !!b && b.isAir;
const isGap = (b) => !!b && (b.isAir || b.isLiquid);
const isFloor = (b) => !!b && !b.isAir && !b.isLiquid;

function place(mob, info, pos) {
  const block = read(mob.dimension, pos);
  if (!isGap(block)) return false;
  block.setType(info.material);
  mob.dimension.playSound('dig.gravel', pos);
  mob.setDynamicProperty(LEFT_KEY, blocksLeft(mob, info) - 1);
  placed.push([mob.dimension.id, pos.x, pos.y, pos.z, info.material, system.currentTick + DECAY_TICKS]);
  placedDirty = true;
  return true;
}

function blocksLeft(mob, info) {
  let left = mob.getDynamicProperty(LEFT_KEY);
  if (left === undefined) mob.setDynamicProperty(LEFT_KEY, left = info.blocks[moonLevel()]);
  return left;
}

// 从 from 向上到 height 这一柱是否畅通（含站立所需的两格）
function columnClear(dim, from, height) {
  for (let y = from.y; y <= height + 1; y++) if (!isOpen(read(dim, { ...from, y }))) return false;
  return true;
}

// 稳定版 API 读不到生物的攻击目标，这里按实体 JSON 里的索敌规则选最近的一个
function findTarget(mob) {
  const near = { location: mob.location, maxDistance: TARGET_RANGE, closest: 1 };
  const options = [
    { ...near, type: 'minecraft:player', excludeGameModes: ['Creative', 'Spectator'] },
    { ...near, families: ['human'], excludeTypes: ['minecraft:witch'] },
    { ...near, families: ['friend'] },
  ];
  let best, bestDist = Infinity;
  for (const option of options) for (const e of mob.dimension.getEntities(option)) {
    const d = distance(mob.location, e.location);
    if (d < bestDist) { best = e; bestDist = d; }
  }
  return best;
}

// 站稳一会儿，不让寻路把它拉走
const hold = (mob, ticks) => mob.addEffect('slowness', ticks, { amplifier: 9, showParticles: false });

// 等生物跳到 base 上方一格时，把方块垫到它脚下。返回下次行动前要等的刻数，0 为没有行动。
function pillar(mob, info, base, goalY) {
  const dim = mob.dimension;
  if (columnClear(dim, base, goalY)) {
    hold(mob, info.cooldown + SCAN_TICKS);
    if (mob.isOnGround) mob.applyImpulse({ x: 0, y: 0.46, z: 0 });
    let ticks = 0;
    const run = system.runInterval(() => {
      const risen = mob.isValid && mob.location.y >= base.y + 1;
      if (risen) place(mob, info, { ...cell(mob.location), y: base.y });
      if (risen || !mob.isValid || ++ticks > 10) system.clearRun(run);
    }, 1);
    return info.cooldown;
  }
  // 头顶被挡住：挪到旁边最近的一根畅通的柱子下面
  let best;
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) {
    const c = add(base, x, 0, z), d = Math.hypot(x, z);
    if (d && (!best || d < best.d) && isFloor(read(dim, add(c, 0, -1, 0))) && columnClear(dim, c, goalY)) best = { d, x, z };
  }
  if (!best) { // 四周也没有落脚点：先往旁边铺一格
    const side = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]) => add(base, x, 0, z)).find((c) => columnClear(dim, c, goalY));
    return side && place(mob, info, add(side, 0, -1, 0)) ? SCAN_TICKS : 0;
  }
  mob.applyImpulse({ x: (best.x / best.d) * 0.4, y: 0.1, z: (best.z / best.d) * 0.4 });
  return SCAN_TICKS * 3;
}

function gapAhead(dim, feet, from, to) {
  const dx = to.x - from.x, dz = to.z - from.z;
  const steps = [[Math.sign(dx), 0, Math.abs(dx)], [0, Math.sign(dz), Math.abs(dz)]].sort((a, b) => b[2] - a[2]);
  for (const [x, z, size] of steps) {
    if (size < 0.8) continue;
    const front = add(feet, x, 0, z);
    if (!isOpen(read(dim, front)) || !isOpen(read(dim, add(front, 0, 1, 0)))) continue;
    let depth = 0;
    while (depth < MIN_GAP_DEPTH && isGap(read(dim, add(front, 0, -1 - depth, 0)))) depth++;
    const liquid = read(dim, add(front, 0, -1, 0))?.isLiquid;
    if (depth >= MIN_GAP_DEPTH || liquid) return add(front, 0, -1, 0);
    return undefined; // 主方向走得通，交给原版寻路
  }
}

function think(mob, info, now) {
  let s = state.get(mob.id);
  if (!s) state.set(mob.id, s = { targetAt: -TARGET_TICKS, next: 0 });
  if (now - s.targetAt >= TARGET_TICKS) {
    const target = findTarget(mob);
    if (target?.id !== s.target?.id) { s.best = Infinity; s.bestAt = now; }
    s.target = target; s.targetAt = now;
  }
  if (!s.target?.isValid) return;

  const from = mob.location, to = s.target.location, dist = distance(from, to);
  if (dist < s.best - 0.5) { s.best = dist; s.bestAt = now; }
  if (dist < 1.8 || blocksLeft(mob, info) <= 0) return;

  const dim = mob.dimension, base = cell(from), rise = to.y - from.y;
  for (let i = 0; i < 2 && isOpen(read(dim, add(base, 0, -1, 0))); i++) base.y--; // 起跳时也能找到脚下的地面
  if (!isFloor(read(dim, add(base, 0, -1, 0)))) {
    // 冲出了边缘：刚离开落脚点时，立刻在脚下补一块
    const feet = cell(from), slip = s.base && s.base.y - feet.y;
    if (rise < 1.5 && (slip === 0 || slip === 1) && distance(s.base, { ...feet, y: s.base.y }) < 2) {
      const under = { ...feet, y: s.base.y - 1 };
      if (slip === 1) mob.teleport({ ...from, y: s.base.y });
      if (place(mob, info, under)) { mob.clearVelocity(); s.next = now + info.cooldown; }
    }
    return;
  }
  s.base = base;

  if (rise >= 1.5) {
    if (now >= s.next && now - s.bestAt >= STUCK_TICKS) s.next = now + pillar(mob, info, base, Math.floor(to.y));
  } else if (rise > -3) {
    const gap = gapAhead(dim, base, from, to);
    if (!gap) return;
    if (now >= s.next && place(mob, info, gap)) s.next = now + info.cooldown;
    else hold(mob, SCAN_TICKS + 2); // 停在边缘等方块放好
  }
}

system.runInterval(() => {
  if (!world.gameRules.mobGriefing) return;
  const now = system.currentTick;
  for (const id of ['overworld', 'nether', 'the_end']) {
    const dim = world.getDimension(id);
    for (const type in BUILDERS) for (const mob of dim.getEntities({ type })) {
      if (placed.length >= MAX_PLACED) return;
      think(mob, BUILDERS[type], now);
    }
  }
}, SCAN_TICKS);

// 清理到期的方块。区块没加载时留到下次；被玩家换成别的方块就不动它。
system.runInterval(() => {
  const now = system.currentTick;
  placed = placed.filter(([dimId, x, y, z, type, due]) => {
    if (now < due) return true;
    const dim = world.getDimension(dimId), block = read(dim, { x, y, z });
    if (!block) return true;
    if (block.typeId === type) { block.setType('minecraft:air'); dim.playSound('dig.gravel', { x, y, z }); }
    placedDirty = true;
    return false;
  });
  if (placedDirty) world.setDynamicProperty(PLACED_KEY, JSON.stringify(placed));
  placedDirty = false;
}, 20);

world.afterEvents.entityRemove.subscribe(({ removedEntityId }) => state.delete(removedEntityId));
