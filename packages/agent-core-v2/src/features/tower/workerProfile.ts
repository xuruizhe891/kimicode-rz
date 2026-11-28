import {
  normalizeAgentProfile,
  type AgentProfile,
} from '#/app/agentProfileCatalog/agentProfileCatalog';
import {
  renderSystemPromptResult,
  skillActiveFor,
  TASK_AGENT_ROLE_PREFIX,
} from '#/app/agentProfileCatalog/profile-shared';

import { TOWER_WORKER_PROFILE } from './tower';
import TOWER_WORKER_ROLE_OVERLAY from './tower-worker-overlay.md?raw';

const TOWER_WORKER_TOOLS = [
  'Bash',
  'TowerComplete',
  'TowerFinding',
  'TowerInbox',
  'TowerMission',
  'TowerReview',
  'TowerSend',
  'TowerStatus',
  'CronCreate',
  'CronDelete',
  'CronList',
  'Edit',
  'Glob',
  'Grep',
  'Read',
  'ReadMediaFile',
  'Skill',
  'TaskList',
  'TaskOutput',
  'TaskStop',
  'TodoList',
  'NotifyUser',
  'WaitFor',
  'WebSearch',
  'FetchURL',
  'Write',
  'mcp__*',
] as const;

const CODER_ROLE =
  `${TASK_AGENT_ROLE_PREFIX}\n\n` +
  '你的最后一条信息就是全部交接内容。' +
  '要把它写得技术完整：改了什么、为什么改、动过的每个文件路径、' +
  '怎么验证的（执行了哪些测试或命令，结果如何）、以及还有哪些没做完' +
  '或值得后续跟进。若你在完成前被停止，上级只会收到你已经写出的内容，' +
  '所以要随时保持交接内容是最新的。';

const TOWER_WORKER_ROLE = `${CODER_ROLE}\n\n${TOWER_WORKER_ROLE_OVERLAY.trim()}`;

export const TOWER_WORKER_PROFILE_DEF: AgentProfile = normalizeAgentProfile({
  name: TOWER_WORKER_PROFILE,
  description:
    'tower worker/reviewer agent——在自己的 git 工作树里执行一个 tower 任务(或审查一个分支),只经 Tower* 工具协作。经 TowerSpawn 工具派发',
  whenToUse:
    '把本 agent 用于非平凡的软件工程工作:可能需要读文件、改代码、执行命令,并向父 agent 返回紧凑但技术完整的总结',
  tools: TOWER_WORKER_TOOLS,
  renderSystemPrompt: (context) =>
    renderSystemPromptResult(TOWER_WORKER_ROLE, context, {
      skillActive: skillActiveFor(TOWER_WORKER_TOOLS),
    }),
});
