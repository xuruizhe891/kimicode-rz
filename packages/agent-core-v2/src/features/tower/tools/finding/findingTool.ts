import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';
import type { ToolExecution } from '#/tool/toolContract';

import { callerName, newTowerStore, runTowerTool } from '../support';
import DESCRIPTION from './finding.md?raw';
import {
  ITowerFindingTool,
  TowerFindingToolInputSchema,
  type TowerFindingToolInput,
} from './finding';

export class TowerFindingTool implements ITowerFindingTool {
  declare readonly _serviceBrand: undefined;
  readonly name = 'TowerFinding' as const;
  readonly description: string = DESCRIPTION;
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerFindingToolInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
  ) {}

  resolveExecution(args: TowerFindingToolInput): ToolExecution {
    return {
      description: `正在提交 ${args.type} 类型的 tower 发现:${args.title}`,
      approvalRule: this.name,
      execute: () =>
        runTowerTool(async () => {
          const store = newTowerStore(this.sessionContext);
          const state = await store.load();
          const caller = callerName(this.scopeContext.agentId, store, state);
          const rel = await store.fileFinding(caller, {
            type: args.type,
            title: args.title,
            severity: args.severity,
            summary: args.summary,
            location: args.location,
            details: args.details,
            suggestedFix: args.suggested_fix,
          });
          return {
            output: `发现已提交:${rel}\ntower 会转派它 —— 不要自行修复范围之外的问题。`,
          };
        }),
    };
  }
}

