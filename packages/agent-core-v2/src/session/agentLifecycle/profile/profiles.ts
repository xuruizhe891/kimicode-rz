import { LOCAL_ENVIRONMENT_ID } from '#/environment/environment';
import { installedProgram } from '#/environment/programPath';

import { collectGitContext } from './gitContext';
import { registerAgentProfile } from '#/app/agentProfileCatalog/contribution';
import {
  renderSystemPromptResult,
  TASK_AGENT_ROLE_PREFIX,
} from '#/app/agentProfileCatalog/profile-shared';
import { TOWER_MAIN_EXECUTION_TOOL_NAMES } from '#/features/tower/tower';

import EXPLORE_ROLE from './explore-overlay.md?raw';

const AGENT_TOOLS = [
  'Read',
  'Write',
  'Edit',
  'Grep',
  'Glob',
  'Bash',
  'TaskList',
  'TaskOutput',
  'TaskStop',
  'CronCreate',
  'CronList',
  'CronDelete',
  'ReadMediaFile',
  'TodoList',
  'Skill',
  'WebSearch',
  'Agent',
  'AgentSwarm',
  'FetchURL',
  'AskUserQuestion',
  'NotifyUser',
  'ExitPlanMode',
  'CreateGoal',
  'GetGoal',
  'SetGoalBudget',
  'UpdateGoal',
  ...TOWER_MAIN_EXECUTION_TOOL_NAMES,
  'mcp__*',
] as const;

const CODER_TOOLS = [
  'NotifyUser',
  'Bash',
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
  'WebSearch',
  'FetchURL',
  'Write',
  'mcp__*',
] as const;

const EXPLORE_TOOLS = [
  'NotifyUser',
  'Bash',
  'Read',
  'ReadMediaFile',
  'Glob',
  'Grep',
  'WebSearch',
  'FetchURL',
] as const;

const CODER_ROLE =
  `${TASK_AGENT_ROLE_PREFIX}\n\n` +
  '你的最后一条信息就是全部交接内容。' +
  '要把它写得技术完整：改了什么、为什么改、动过的每个文件路径、' +
  '怎么验证的（执行了哪些测试或命令，结果如何）、以及还有哪些没做完' +
  '或值得后续跟进。若你在完成前被停止，上级只会收到你已经写出的内容，' +
  '所以要随时保持交接内容是最新的。';

registerAgentProfile({
  name: 'agent',
  description: 'Default agent',
  tools: AGENT_TOOLS,
  subagents: ['coder'],
  renderSystemPrompt: (context) =>
    renderSystemPromptResult('', context, { builtinInstructions: context.builtinInstructions }),
});

registerAgentProfile({
  name: 'coder',
  description:
    'General software engineering agent — the only subagent type with file-editing tools; use it for any delegated task that must modify code.',
  whenToUse:
    '把本 agent 用于非平凡的软件工程工作:可能需要读文件、改代码、执行命令,并向父 agent 返回紧凑但技术完整的总结',
  tools: CODER_TOOLS,
  renderSystemPrompt: (context) =>
    renderSystemPromptResult(CODER_ROLE, context),
});

registerAgentProfile({
  name: 'explore',
  description: 'Fast codebase exploration with prompt-enforced read-only behavior.',
  whenToUse:
    'Fast agent specialized for exploring codebases: it finds files by patterns (e.g. "src/**/*.yaml"), searches code for keywords (e.g. "database connection"), and answers questions about the codebase (e.g. "how does the auth module work?"). When calling this agent, specify the desired thoroughness level: "quick" for basic searches, "medium" for moderate exploration, or "thorough" for comprehensive analysis across multiple locations and naming conventions.',
  tools: EXPLORE_TOOLS,
  renderSystemPrompt: (context) =>
    renderSystemPromptResult(`${TASK_AGENT_ROLE_PREFIX}\n\n${EXPLORE_ROLE.trim()}`, context, { readOnly: true }),
  promptPrefix: async ({ cwd, process, environmentId, log }) => {
    try {
      const git = environmentId === LOCAL_ENVIRONMENT_ID ? installedProgram('git') : 'git';
      if (git === undefined) return '';
      return await collectGitContext(process, cwd, log, git);
    } catch {
      return '';
    }
  },
});
