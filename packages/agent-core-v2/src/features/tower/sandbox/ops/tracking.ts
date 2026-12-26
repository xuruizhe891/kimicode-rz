import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type {
  ToolExecuteContext,
  ToolPrepareContext,
  ToolPreparation,
  ToolReturn,
} from '@moonshot-ai/core/tool/types';
import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import type { AgentCoreTool, AgentToolContext, AgentToolFields } from '#/agent/toolExecutor/toolExecutor';
import {
  failedToolReturn,
  textToolReturn,
  type AgentToolPrepared,
} from '#/agent/toolExecutor/toolPrepared';
import { MISSIONS_DIR, missionFileName } from '#/features/tower/protocol/index';
import type { TowerMission, TowerStore } from '#/features/tower/protocol/index';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';

import {
  TowerFindingInputSchema,
  TowerMissionInputSchema,
  type TowerFindingInput,
  type TowerMissionInput,
} from '../schemas';
import { runTowerCallerTool, towerOpPreparation } from './support';

function missionHasPatch(args: TowerMissionInput): boolean {
  return (
    args.status !== undefined ||
    args.note !== undefined ||
    args.blocker !== undefined ||
    args.clear_blockers !== undefined ||
    args.task_done !== undefined ||
    args.task_drop !== undefined ||
    args.scope !== undefined
  );
}

export class TowerMissionOp implements AgentCoreTool<TowerMissionInput> {
  readonly name = 'TowerMission' as const;
  readonly description = '读取或更新一个 tower 任务';
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerMissionInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
  ) {}

  prepare({ args }: ToolPrepareContext<TowerMissionInput>): ToolPreparation<AgentToolPrepared> {
    const description = missionHasPatch(args)
      ? `正在更新 tower 任务 ${args.id}`
      : `正在读取 tower 任务 ${args.id}`;
    return towerOpPreparation(this.name, description);
  }

  execute(
    ctx: ToolExecuteContext<TowerMissionInput, AgentToolContext, AgentToolFields, AgentToolPrepared>,
  ): Promise<ToolReturn> {
    const { args } = ctx;
    return runTowerCallerTool(this.sessionContext, this.scopeContext.agentId, async ({ store, state, caller }) => {
      if (!missionHasPatch(args)) {
        const mission = state.missions.find((m) => m.id === args.id);
        if (mission === undefined) {
          const known = state.missions.map((m) => m.id).join(', ');
          return failedToolReturn(`未知任务 "${args.id}" —— 已知任务:${known.length > 0 ? known : '(尚未规划任务)'}`);
        }
        return textToolReturn(await renderMission(store, mission));
      }
      const mission = await store.updateMission(caller, args.id, {
        status: args.status,
        note: args.note,
        blocker: args.blocker,
        clearBlockers: args.clear_blockers,
        taskDone: args.task_done,
        taskDrop:
          args.task_drop === undefined
            ? undefined
            : { text: args.task_drop, reason: args.task_drop_reason },
        scope: args.scope,
      });
      return textToolReturn([
        `任务 ${mission.id} 已更新 —— 状态:${mission.status},未完成任务项:${String(mission.tasks.filter((t) => !t.done && t.dropped !== true).length)},阻塞项:${String(mission.blockers.length)}`,
        '',
        await renderMission(store, mission),
      ].join('\n'));
    });
  }
}

async function renderMission(store: TowerStore, mission: TowerMission): Promise<string> {
  return readFile(
    store.abs(join(MISSIONS_DIR, missionFileName(mission.id, mission.slug))),
    'utf8',
  );
}

export class TowerFindingOp implements AgentCoreTool<TowerFindingInput> {
  readonly name = 'TowerFinding' as const;
  readonly description = '记录一条 tower 发现';
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerFindingInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
  ) {}

  prepare({ args }: ToolPrepareContext<TowerFindingInput>): ToolPreparation<AgentToolPrepared> {
    return towerOpPreparation(this.name, `正在记录 tower ${args.type} 发现:${args.title}`);
  }

  execute(
    ctx: ToolExecuteContext<TowerFindingInput, AgentToolContext, AgentToolFields, AgentToolPrepared>,
  ): Promise<ToolReturn> {
    const { args } = ctx;
    return runTowerCallerTool(this.sessionContext, this.scopeContext.agentId, async ({ store, caller }) => {
      const rel = await store.fileFinding(caller, {
        type: args.type,
        title: args.title,
        severity: args.severity,
        summary: args.summary,
        location: args.location,
        details: args.details,
        suggestedFix: args.suggested_fix,
      });
      return textToolReturn(`发现已记录:${rel}\n由 tower 转交处理——不要自行修复范围之外的问题。`);
    });
  }
}
