// 给管理员的指令：跳到想看的那一夜，或者立刻来一波。
import { CommandPermissionLevel, CustomCommandParamType, CustomCommandStatus, system } from '@minecraft/server';
import CONFIG from './config.js';
import { PHASES, isNight, skipTo } from './core/moon.js';
import { wave } from './night.js';

const done = (message) => ({ status: CustomCommandStatus.Success, message });

system.beforeEvents.startup.subscribe(({ customCommandRegistry: registry }) => {
  registry.registerEnum('resurge:phase', PHASES);
  registry.registerCommand({
    name: 'resurge:night', description: '跳到这种月相的傍晚', permissionLevel: CommandPermissionLevel.GameDirectors,
    mandatoryParameters: [{ name: 'resurge:phase', type: CustomCommandParamType.Enum }],
  }, (_, name) => {
    system.run(() => skipTo(PHASES.indexOf(name), CONFIG.night.omen_time - 100));
    return done(`今晚是${name}`);
  });
  registry.registerCommand({
    name: 'resurge:wave', description: '今晚的怪物立刻来袭一次，填 true 带上头领', permissionLevel: CommandPermissionLevel.GameDirectors,
    optionalParameters: [{ name: 'last', type: CustomCommandParamType.Boolean }],
  }, (_, last) => {
    if (!isNight()) return { status: CustomCommandStatus.Failure, message: '天还亮着，怪物不会来' };
    system.run(() => wave(last));
    return done('号角响了');
  });
});
