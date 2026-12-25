import { type FlagDefinitionInput, registerFlagDefinition } from '#/app/flag/flagRegistry';

import { TOWER_FLAG_ENV, TOWER_FLAG_ID } from './tower';
import { isTowerFeatureAssembled } from './towerFeature';

export { TOWER_FLAG_ENV };

export const towerFlag: FlagDefinitionInput = {
  id: TOWER_FLAG_ID,
  title: 'Tower mode',
  description:
    '启用 tower 模式:就一个共享目标协调多个 agent,用 /tower 命令切换',
  env: TOWER_FLAG_ENV,
  stages: {
    tui: 'experimental',
    desktop: 'experimental',
    web: 'experimental',
  },
  effectTiming: 'restart',
  isExposed: (flags) => isTowerFeatureAssembled(flags),
};

registerFlagDefinition(towerFlag);
