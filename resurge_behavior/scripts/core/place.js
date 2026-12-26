// 临时方块：怪物放下的方块到期会自己碎掉，冻住的水面到期会化开，不会永久改变地形。
import { system, world } from '@minecraft/server';
import CONFIG from '../config.js';
import { kindAt } from './blocks.js';
import { center } from './space.js';

const { limits: LIMITS } = CONFIG;

// 一本账：记下哪些格子到期要换回原样，重启后接着算
class Ledger {
  constructor(key, most) {
    this.most = most;
    this.rows = []; // [维度, x, y, z, 方块, 到期时间, 换回什么]
    this.dirty = false;
    world.afterEvents.worldLoad.subscribe(() => {
      // 重启后游戏刻可能从头计，到期时间不能晚于从现在起的一整段
      const latest = system.currentTick + LIMITS.placed_seconds * 20;
      this.rows = JSON.parse(world.getDynamicProperty(key) ?? '[]').map((r) => [...r.slice(0, 5), Math.min(r[5], latest), r[6]]);
    });
    system.runInterval(() => {
      const now = system.currentTick;
      this.rows = this.rows.filter((row) => now < row[5] || this.keep(row));
      if (this.dirty) world.setDynamicProperty(key, JSON.stringify(this.rows));
      this.dirty = false;
    }, 20);
  }

  get full() { return this.rows.length >= this.most; }

  add(block, type, seconds, back) {
    const { x, y, z } = block.location;
    block.setType(type);
    this.rows.push([block.dimension.id, x, y, z, type, system.currentTick + seconds * 20, back]);
    this.dirty = true;
  }

  // 区块没加载时留到下次；被换成别的方块就不动它
  keep([dimId, x, y, z, type, , back = 'minecraft:air']) {
    let block;
    try { block = world.getDimension(dimId).getBlock({ x, y, z }); } catch { /* 未加载 */ }
    if (!block) return true;
    if (block.typeId === type) {
      block.setType(back);
      block.dimension.playSound(back === 'minecraft:air' ? 'dig.gravel' : 'random.fizz', block.location, { volume: 0.5 });
    }
    this.dirty = true;
    return false;
  }
}

const built = new Ledger('resurge:placed_blocks', LIMITS.placed_max);
const iced = new Ledger('resurge:ice', LIMITS.ice_max);
let budget = LIMITS.places_per_second;
system.runInterval(() => { budget = LIMITS.places_per_second; }, 20);

// 把水面冻成霜冰，过一阵化回水。流动的水化掉后，由旁边的水自己补上
export function freezeWater(block, seconds) {
  if (!iced.full) iced.add(block, 'minecraft:frosted_ice', seconds, block.permutation.getState('liquid_depth') ? undefined : 'minecraft:water');
}

// 身子占着这一格的活物，占着就放不下实心方块
const blockers = (dim, c) => ['mob', 'player'].flatMap((family) => dim.getEntities({ families: [family], location: center(c), maxDistance: 2.2 }))
  .filter(({ location: p }) => Math.abs(p.x - c.x - 0.5) < 0.79 && Math.abs(p.z - c.z - 0.5) < 0.79 && p.y > c.y - 1.8 && p.y < c.y + 0.95);

// by 是放方块的生物
export function placeBlock(dim, target, type, { seconds = LIMITS.placed_seconds, by } = {}) {
  if (budget <= 0 || built.full || kindAt(dim, target).floor) return false;
  const crowd = type === 'minecraft:web' ? [] : blockers(dim, target).filter((e) => e.id !== by?.id);
  for (const e of crowd) if (e.typeId !== 'minecraft:player' && e.isOnGround) e.applyImpulse({ x: 0, y: 0.46, z: 0 }); // 同伴挡着就跳一下，方块垫到它脚下
  if (crowd.length) return false;
  const block = dim.getBlock(target);
  if (!block) return false;
  budget--;
  built.add(block, type, seconds);
  dim.playSound('dig.gravel', target);
  return true;
}
