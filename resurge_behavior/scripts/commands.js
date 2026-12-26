// 给管理员的指令：跳到想看的那一夜，指定今晚的月亮，或者马上遭遇一群怪物。
import { CommandPermissionLevel, CustomCommandParamType, CustomCommandStatus, system, world } from '@minecraft/server';
import CONFIG from './config.js';
import { PHASES, force, isNight, skipTo } from './core/moon.js';
import { encounter } from './encounters.js';
import { strike } from './night.js';
import { parties } from './raid.js';

const { moon: { dusk: DUSK, events: EVENTS }, encounters: { kinds: KINDS } } = CONFIG;
const done = (message) => ({ status: CustomCommandStatus.Success, message });
const sorry = (message) => ({ status: CustomCommandStatus.Failure, message });
const byName = (table, name) => Object.keys(table).find((id) => table[id].name === name);

system.beforeEvents.startup.subscribe(({ customCommandRegistry: registry }) => {
  const command = (name, description, options, run) => registry.registerCommand({ name: `resurge:${name}`, description, permissionLevel: CommandPermissionLevel.GameDirectors, ...options }, run);
  const choice = (name, values) => {
    registry.registerEnum(`resurge:${name}`, values);
    return { name: `resurge:${name}`, type: CustomCommandParamType.Enum };
  };
  command('night', '跳到这种月相的傍晚', { mandatoryParameters: [choice('phase', PHASES)] }, (_, name) => {
    system.run(() => skipTo(PHASES.indexOf(name), DUSK - 100));
    return done(`今晚是${name}`);
  });
  command('moon', '指定今晚的月亮活动', { mandatoryParameters: [choice('event', [...Object.values(EVENTS).map((e) => e.name), '平静'])] }, (_, name) => {
    system.run(() => force(world.getDay(), byName(EVENTS, name)));
    return done(`今晚是${name === '平静' ? '平静的月亮' : name}`);
  });
  command('encounter', '半分钟后遭遇一群怪物', { mandatoryParameters: [choice('kind', Object.values(KINDS).map((k) => k.name))] }, ({ sourceEntity: who }, name) => {
    const party = parties().find((found) => found.some((p) => p.id === who?.id));
    if (!party) return sorry('要由主世界里的生存玩家使用');
    system.run(() => encounter(byName(KINDS, name), party));
    return done('有动静了');
  });
  command('raid', '像血月那样立刻来袭一次，填 true 带上头领', { optionalParameters: [{ name: 'last', type: CustomCommandParamType.Boolean }] }, (_, last) => {
    if (!isNight()) return sorry('天还亮着，怪物不会来');
    system.run(() => strike(last));
    return done('它们来了');
  });
});
