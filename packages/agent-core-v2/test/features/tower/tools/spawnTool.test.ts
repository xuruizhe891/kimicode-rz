import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import { SyncDescriptor } from '#/_base/di/descriptors';
import { DisposableStore } from '#/_base/di/lifecycle';
import { TestInstantiationService } from '#/_base/di/test';
import { IAgentLoopService } from '#/agent/loop/loop';
import { IAgentPermissionModeService } from '#/agent/permissionMode/permissionMode';
import type { PermissionMode } from '#/agent/permissionPolicy/types';
import type { AgentContext } from '#/agent/agentContext/agentContext';
import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { STATE_FILE, TowerProtocolError, TowerStore } from '#/features/tower/protocol/index';
import type { TowerState } from '#/features/tower/protocol/index';
import { IAgentTowerService } from '#/features/tower/tower';
import { ITowerRateLimitService } from '#/features/tower/towerRateLimit';
import { type AgentToolExecutionHandler } from '#/agent/toolExecutor/toolExecutor';
import {
  LegacyExecutableToolAdapter,
  ToolExecutor as HandlerToolExecutor,
  type LegacyToolAgentContext,
  type ToolExecutionResponse,
} from '#/tool/executor';
import { ITowerSpawnTool, type TowerSpawnToolInput } from '#/features/tower/tools/spawn/spawn';
import { TowerSpawnTool } from '#/features/tower/tools/spawn/spawnTool';
import { TOWER_MODE_USER_ENABLED_ONLY } from '#/features/tower/tools/support';
import { IConfigService } from '#/app/config/config';
import { IEventBus } from '#/app/event/eventBus';
import { EventBusService } from '#/app/event/eventBusService';
import { type Model } from '#/provider-catalog/model/catalog';
import { IAgentLifecycleService } from '#/session/agentLifecycle/agentLifecycle';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import {
  DEFAULT_SUBAGENT_TIMEOUT_MS,
  SECONDARY_MODEL_SECTION,
  SUBAGENT_SECTION,
  type SecondaryModelConfig,
} from '#/session/subagent/configSection';
import {
  ISessionSubagentService,
  type AgentRunHandle,
} from '#/session/subagent/subagent';
import type { ExecutableToolResult } from '#/tool/toolContract';

import { stubAgentContext } from '../../../agent/agentContext/stubs';
import { IProviderCatalogService } from '#/provider-catalog/providerCatalogService';

const execFileAsync = promisify(execFile);
const signal = new AbortController().signal;

interface Deferred<T> {
  readonly promise: Promise<T>;
  resolve(value: T): void;
  reject(error: unknown): void;
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  void promise.catch(() => {});
  return { promise, resolve, reject };
}

describe('TowerSpawnTool', () => {
  let disposables: DisposableStore;
  let ix: TestInstantiationService;
  let repo: string;
  let store: TowerStore;

  let towerActive: boolean;
  let branchLeaseError: string | undefined;
  let gate: { readonly ok: true } | { readonly ok: false; readonly reason: string };
  let acquire: Mock<() => typeof gate>;
  let release: Mock<() => void>;
  let createAgent: Mock<IAgentLifecycleService['create']>;
  let runAgent: Mock<ISessionSubagentService['run']>;
  let executor: HandlerToolExecutor<LegacyToolAgentContext>;
  let lastHandler: AgentToolExecutionHandler | undefined;
  let completion: Deferred<{ readonly summary: string }>;
  let callerModelAlias: string | undefined;
  let secondaryModel: SecondaryModelConfig | undefined;
  let subagentTimeoutMs: number | undefined;
  let thinkingEnabled: boolean | undefined;
  let modelMeta: Record<string, Partial<Model>>;
  let createdSetMode: Mock<(mode: PermissionMode) => void>;
  let createdThinkingEffort: string;

  async function git(cwd: string, ...args: string[]): Promise<void> {
    await execFileAsync('git', args, { cwd });
  }

  beforeEach(async () => {
    repo = await mkdtemp(join(tmpdir(), 'tower-spawn-test-'));
    await git(repo, 'init', '-b', 'main');
    await git(repo, 'config', 'user.email', 'tower-test@example.com');
    await git(repo, 'config', 'user.name', 'Tower Test');
    await writeFile(join(repo, 'README.md'), '# fixture\n');
    await git(repo, 'add', 'README.md');
    await git(repo, 'commit', '-m', 'initial');
    store = new TowerStore(repo);
    await store.init();
    await store.plan([{ title: 'Build gemm', scope: ['src/**'] }]);

    towerActive = true;
    branchLeaseError = undefined;
    gate = { ok: true };
    acquire = vi.fn(() => gate);
    release = vi.fn();
    completion = deferred();
    callerModelAlias = 'kimi-code';
    secondaryModel = undefined;
    subagentTimeoutMs = undefined;
    thinkingEnabled = undefined;
    modelMeta = {};
    createdSetMode = vi.fn();
    createdThinkingEffort = 'off';
    createAgent = vi.fn(async () => stubAgentContext('agent-7', 1));
    runAgent = vi.fn(
      async (agent: AgentContext) =>
        ({
          agentId: agent.agentId,
          turn: undefined,
          completion: completion.promise,
        }) as unknown as AgentRunHandle,
    );
    lastHandler = undefined;

    disposables = new DisposableStore();
    ix = disposables.add(new TestInstantiationService());
    ix.set(IEventBus, new SyncDescriptor(EventBusService));
    ix.stub(IAgentTowerService, {
      get isActive() {
        return towerActive;
      },
      enter: () => Promise.resolve({ entered: true as const }),
      exit: () => {},
      isBranchLeased: () => branchLeaseError !== undefined,
      withBranchLease: async <T>(_branch: string, execute: () => Promise<T>) => {
        if (branchLeaseError !== undefined) throw new TowerProtocolError(branchLeaseError);
        return execute();
      },
    } as unknown as IAgentTowerService);
    ix.stub(ITowerRateLimitService, {
      acquire,
      release,
    } as unknown as ITowerRateLimitService);
    ix.stub(ISessionContext, { cwd: repo, sessionId: 'session-spawn-test' } as unknown as ISessionContext);
    ix.stub(IAgentScopeContext, { agentId: 'main', scope: (subKey?: string) => subKey ?? '' });
    const createdHandle = {
      id: 'agent-7',
      accessor: {
        get: (id: unknown) => {
          if (id === (IAgentPermissionModeService as unknown)) {
            return { setMode: createdSetMode };
          }
          if (id === (IAgentLoopService as unknown)) {
            return { getEffectiveThinkingLevel: () => createdThinkingEffort };
          }
          if (id === (IAgentScopeContext as unknown)) {
            return {
              agentId: 'agent-7',
              agentContext: stubAgentContext('agent-7', 1),
            };
          }
          return undefined;
        },
      },
    } as never;
    const mainHandle = {
      id: 'main',
      accessor: {
        get: (id: unknown) =>
          id === (IEventBus as unknown)
            ? ix.get(IEventBus)
            : id === (IAgentLifecycleService as unknown)
              ? { list: () => [], handleOf: () => undefined }
              : undefined,
      },
    } as never;
    ix.stub(IAgentLifecycleService, {
      handleOf: (agentId: string) => {
        if (agentId === 'main') return mainHandle;
        if (agentId === 'agent-7') return createdHandle;
        return undefined;
      },
      create: createAgent,
    } as unknown as IAgentLifecycleService);
    ix.stub(ISessionSubagentService, { run: runAgent } as unknown as ISessionSubagentService);
    ix.stub(IAgentLoopService, {
      data: () => ({ profileName: 'agent', modelAlias: callerModelAlias, thinkingLevel: 'off' }),
    } as unknown as IAgentLoopService);
    ix.stub(IConfigService, {
      get: ((domain: string) =>
        domain === SECONDARY_MODEL_SECTION
          ? secondaryModel
          : domain === SUBAGENT_SECTION && subagentTimeoutMs !== undefined
            ? { timeoutMs: subagentTimeoutMs }
            : domain === 'thinking' && thinkingEnabled !== undefined
              ? { enabled: thinkingEnabled }
              : undefined) as IConfigService['get'],
    });
    ix.stub(IProviderCatalogService, {
      get: (alias: string) => ({ id: alias, ...modelMeta[alias] }) as Model,
    } as unknown as IProviderCatalogService);
    ix.set(ITowerSpawnTool, new SyncDescriptor(TowerSpawnTool));
    executor = new HandlerToolExecutor<LegacyToolAgentContext>([]);
    executor.addExecute(new LegacyExecutableToolAdapter(ix.get(ITowerSpawnTool)));
  });

  afterEach(async () => {
    vi.useRealTimers();
    completion.resolve({ summary: 'test cleanup' });
    await lastHandler?.wait();
    disposables.dispose();
    await rm(repo, { recursive: true, force: true });
  });

  async function execute(args: TowerSpawnToolInput): Promise<ExecutableToolResult> {
    lastHandler = executor.execute({
      type: 'function',
      id: 'call_spawn',
      name: 'TowerSpawn',
      arguments: JSON.stringify(args),
    }, { origin: 'loop', turnId: 0 });
    const response: ToolExecutionResponse = await lastHandler;
    return {
      output: response.content.every((part) => part.type === 'text')
        ? response.content.map((part) => part.type === 'text' ? part.text : '').join('\n')
        : response.content,
      isError: 'outcome' in response && response.outcome.type !== 'success' ? true : undefined,
    };
  }

  const WORKER_ARGS: TowerSpawnToolInput = {
    name: 'agent-build',
    kind: 'worker',
    mission_id: 'M1',
  };

  function argsFor(kind: 'worker' | 'reviewer', model?: string): TowerSpawnToolInput {
    return kind === 'worker'
      ? { ...WORKER_ARGS, model }
      : { name: 'reviewer-a', kind, review_target: 'feat/build-gemm', model };
  }

  async function expectNoWorkerSpawnSideEffects(): Promise<void> {
    expect(acquire).not.toHaveBeenCalled();
    expect(release).not.toHaveBeenCalled();
    expect(createAgent).not.toHaveBeenCalled();
    expect(runAgent).not.toHaveBeenCalled();
    expect(lastHandler?.snapshot().fields.task).toBeUndefined();
    const state = await store.load();
    expect(state.roster.agents).toEqual([]);
    const mission = state.missions.find((candidate) => candidate.id === 'M1');
    expect(mission?.status).toBe('planned');
    expect(mission?.owner).toBeUndefined();
    await expect(git(repo, 'rev-parse', '--verify', 'refs/heads/feat/build-gemm')).rejects.toThrow();
  }

  it('keeps model in the schema and omits Available models from the description across pool configs', () => {
    const tool = ix.get(ITowerSpawnTool);
    const properties = () =>
      tool.parameters['properties'] as Record<string, { type?: string; enum?: unknown }>;

    expect(properties()['model']?.type).toBe('string');
    expect(properties()['model']?.enum).toBeUndefined();
    expect(tool.description).not.toContain('Available models');

    secondaryModel = {
      defaultModel: 'cheap/fast',
      models: { 'cheap/fast': 'fast and cheap', 'smart/slow': 'careful and thorough' },
    };

    expect(properties()['model']?.type).toBe('string');
    expect(properties()['model']?.enum).toBeUndefined();
    expect(tool.description).not.toContain('Available models');

    secondaryModel = { model: 'cheap/fast' };
    expect(properties()['model']?.type).toBe('string');
    expect(properties()['model']?.enum).toBeUndefined();
    expect(tool.description).not.toContain('Available models');
  });

  it('refuses when tower mode is not active', async () => {
    towerActive = false;

    const result = await execute(WORKER_ARGS);

    expect(result).toEqual({
      output: TOWER_MODE_USER_ENABLED_ONLY,
      isError: true,
    });
    expect(createAgent).not.toHaveBeenCalled();
  });

  it('respects a branch lease before worktree or agent side effects', async () => {
    branchLeaseError = 'branch feat/build-gemm is leased by a merge';

    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBe(true);
    expect(result.output).toContain('leased by a merge');
    expect(createAgent).not.toHaveBeenCalled();
    expect(runAgent).not.toHaveBeenCalled();
    expect(lastHandler?.snapshot().fields.task).toBeUndefined();
    await expect(git(repo, 'rev-parse', '--verify', 'refs/heads/feat/build-gemm')).rejects.toThrow();
  });

  it.each(['merged', 'abandoned'] as const)(
    'refuses a %s mission before any worktree, agent, task, or roster side effect',
    async (status) => {
      const state = await store.load();
      state.missions.find((mission) => mission.id === 'M1')!.status = status;
      await writeFile(store.abs(STATE_FILE), `${JSON.stringify(state, null, 2)}\n`);

      const result = await execute(WORKER_ARGS);

      expect(result.isError).toBe(true);
      expect(result.output).toContain(`任务 M1 状态为 ${status}`);
      expect(result.output).toContain('终态任务不能派生 worker');
      expect(createAgent).not.toHaveBeenCalled();
      expect(runAgent).not.toHaveBeenCalled();
      expect(lastHandler?.snapshot().fields.task).toBeUndefined();
      expect(release).not.toHaveBeenCalled();
      const after = await store.load();
      expect(after.roster.agents).toHaveLength(0);
      const mission = after.missions.find((candidate) => candidate.id === 'M1');
      expect(mission?.status).toBe(status);
      expect(mission?.owner).toBeUndefined();
      await expect(git(repo, 'rev-parse', '--verify', 'refs/heads/feat/build-gemm')).rejects.toThrow();
    },
  );

  it('records the death of a worker whose task settled before roster registration finished', async () => {
    const running = execute(WORKER_ARGS);
    completion.reject(new Error('provider blew up'));

    const result = await running;

    expect(result.isError).toBeFalsy();
    const state = await store.load();
    const entry = state.roster.agents.find((agent) => agent.agentId === 'agent-7');
    expect(entry?.deathStatus).toBe('failed');
    expect(entry?.deathReason).toBe('provider blew up');
  });

  it('rejects non-main callers with the main-agent-only error before any work', async () => {
    ix.stub(IAgentScopeContext, { agentId: 'agent-w1', scope: (subKey?: string) => subKey ?? '' });

    const result = ix.createInstance(TowerSpawnTool).resolveExecution(WORKER_ARGS);

    expect(result).toEqual({
      output: 'tower 协作工具只支持由 tower 主会话调用。',
      isError: true,
    });
    expect(createAgent).not.toHaveBeenCalled();
    expect(lastHandler?.snapshot().fields.task).toBeUndefined();
  });

  it('surfaces the rate-limit reason as an error result', async () => {
    gate = { ok: false, reason: 'tower spawn paused: provider is rate-limiting' };

    const result = await execute(WORKER_ARGS);

    expect(result).toEqual({ output: gate.ok === false ? gate.reason : '', isError: true });
    expect(createAgent).not.toHaveBeenCalled();
    expect(release).not.toHaveBeenCalled();

    const mission = (await store.load()).missions.find((m) => m.id === 'M1');
    expect(mission?.status).toBe('planned');
    expect(mission?.owner).toBeUndefined();
  });

  it('leaves the mission untouched when the launch fails', async () => {
    createAgent.mockRejectedValue(new Error('provider unavailable'));

    const result = await execute(WORKER_ARGS);

    expect(result).toEqual({ output: 'tower 派生失败:provider unavailable', isError: true });
    const state = await store.load();
    const mission = state.missions.find((m) => m.id === 'M1');
    expect(mission?.status).toBe('planned');
    expect(mission?.owner).toBeUndefined();
    expect(state.roster.agents).toHaveLength(0);
  });

  it('aborts the launched run without a partial roster or mission claim when spawn persistence fails', async () => {
    const forced = vi
      .spyOn(TowerStore.prototype, 'registerSpawnedAgent')
      .mockRejectedValueOnce(new TowerProtocolError('forced post-launch failure'));
    try {
      const result = await execute(WORKER_ARGS);

      expect(result.isError).toBe(true);
      expect(result.output).toContain('forced post-launch failure');
      expect(runAgent.mock.calls[0]?.[2]?.signal.aborted).toBe(true);
      const state = await store.load();
      expect(state.roster.agents.some((agent) => agent.agentId === 'agent-7')).toBe(false);
      expect(state.missions[0]?.status).toBe('planned');
      expect(state.missions[0]?.owner).toBeUndefined();
    } finally {
      forced.mockRestore();
    }
  });

  it('spawns a detached tower-worker, registers the roster entry, and releases the slot on settle', async () => {
    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    const worktreeAbs = join(repo, '.tower/worktrees/wt-1');
    expect(result.output).toContain('agent_id: agent-7');
    expect(result.output).toContain(`task_id: ${lastHandler!.taskId}`);
    expect(result.output).toContain('status: running');
    expect(result.output).toContain(`worktree: ${worktreeAbs}`);
    expect(result.output).toContain('先排查:查清终止原因');
    expect(result.output).toContain('失联、超时、OOM');
    expect(result.output).toContain('要先修复或上报给用户,再谈恢复');
    expect(result.output).toMatch(
      /先排查[\s\S]*Agent\(resume="agent-7", run_in_background=true/,
    );

    expect(createAgent).toHaveBeenCalledWith({
      binding: { profile: 'tower-worker', model: 'kimi-code', thinking: 'off' },
      labels: { parentAgentId: 'main' },
    });
    expect(runAgent).toHaveBeenCalledWith(
      expect.objectContaining({ agentId: 'agent-7' }),
      { kind: 'prompt', prompt: expect.stringContaining(worktreeAbs) },
      { signal: expect.any(AbortSignal) },
    );
    expect(lastHandler?.snapshot()).toMatchObject({
      detached: true,
      fields: { task: { timeoutMs: DEFAULT_SUBAGENT_TIMEOUT_MS } },
    });

    const state = await store.load();
    const entry = state.roster.agents.find((agent) => agent.name === 'agent-build');
    expect(entry).toMatchObject({
      agentId: 'agent-7',
      sessionId: 'session-spawn-test',
      kind: 'worker',
      missionId: 'M1',
      worktree: 'wt-1',
      branch: 'feat/build-gemm',
    });
    const mission = state.missions.find((m) => m.id === 'M1');
    expect(mission?.status).toBe('active');
    expect(mission?.owner).toBe('agent-build');

    expect(release).not.toHaveBeenCalled();
    completion.resolve({ summary: 'worker done' });
    await vi.waitFor(() => {
      expect(release).toHaveBeenCalledTimes(1);
    });
  });

  it('describes the worker task with the mission id, name, and title', async () => {
    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    expect(lastHandler?.snapshot().fields.task).toMatchObject({
      description: 'M1 agent-build: Build gemm',
    });
  });

  it('honors the configured [subagent].timeout_ms for the registered task', async () => {
    subagentTimeoutMs = 30 * 60 * 1000;

    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    expect(lastHandler?.snapshot()).toMatchObject({
      detached: true,
      fields: { task: { timeoutMs: 30 * 60 * 1000 } },
    });
  });

  it('falls back to the 2h default timeout when no subagent timeout is configured', async () => {
    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    expect(lastHandler?.snapshot()).toMatchObject({
      detached: true,
      fields: { task: { timeoutMs: DEFAULT_SUBAGENT_TIMEOUT_MS } },
    });
  });

  it('treats [subagent].timeout_ms = 0 as no deadline and preserves the metadata', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    subagentTimeoutMs = 0;
    runAgent = vi.fn(
      async (agent: AgentContext, _request: unknown, options: { signal: AbortSignal }) =>
        ({
          agentId: agent.agentId,
          turn: undefined,
          completion: new Promise<{ summary: string }>((resolve, reject) => {
            options.signal.addEventListener(
              'abort',
              () => {
                reject(options.signal.reason);
              },
              { once: true },
            );
            void completion.promise.then(resolve, reject);
          }),
        }) as unknown as AgentRunHandle,
    );

    const result = await execute(WORKER_ARGS);
    await vi.advanceTimersByTimeAsync(DEFAULT_SUBAGENT_TIMEOUT_MS + 1_000);

    expect(result.isError).toBeUndefined();
    expect(lastHandler?.snapshot()).toMatchObject({
      detached: true,
      fields: { task: { timeoutMs: 0, timedOut: undefined } },
    });

    completion.resolve({ summary: 'worker done' });
    const settled = await lastHandler?.wait();
    expect(settled).toMatchObject({ outcome: { type: 'success' } });
    expect(lastHandler?.snapshot().fields.task).toMatchObject({
      timeoutMs: 0,
      timedOut: undefined,
    });
  });

  it('pins the spawned agent to the auto permission mode', async () => {
    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    expect(createdSetMode).toHaveBeenCalledWith('auto');
  });

  it('carries the bound model and the spawned agent thinking effort into the registered task info', async () => {
    createdThinkingEffort = 'high';

    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    expect(lastHandler?.snapshot().fields.task).toMatchObject({
      kind: 'agent',
      agentId: 'agent-7',
      subagentType: 'tower-worker',
      model: 'kimi-code',
      thinkingEffort: 'high',
    });
  });

  it.each(['worker', 'reviewer'] as const)(
    'binds a %s to an explicitly selected pool alias and reports the actual model',
    async (kind) => {
      secondaryModel = {
        defaultModel: 'cheap/fast',
        defaultEffort: 'low',
        models: { 'cheap/fast': 'fast and cheap', 'smart/slow': 'careful and thorough' },
      };

      const result = await execute(argsFor(kind, 'smart/slow'));

      expect(result.isError).toBeUndefined();
      expect(result.output).toContain('model: smart/slow');
      expect(createAgent).toHaveBeenCalledWith({
        binding: { profile: 'tower-worker', model: 'smart/slow', thinking: 'low' },
        labels: { parentAgentId: 'main' },
      });
      const task = lastHandler?.snapshot().fields.task;
      expect(task && 'model' in task ? task.model : undefined).toBe('smart/slow');
      const activityLog = await readFile(join(repo, '.tower/comms/log/activity.log'), 'utf8');
      expect(activityLog).toMatch(/spawn .*model=smart\/slow/);
    },
  );

  it.each(['worker', 'reviewer'] as const)(
    'binds a %s to the caller model when no secondary pool is configured',
    async (kind) => {
      const result = await execute(argsFor(kind));

      expect(result.isError).toBeUndefined();
      expect(result.output).toContain('model: kimi-code');
      expect(createAgent).toHaveBeenCalledWith({
        binding: { profile: 'tower-worker', model: 'kimi-code', thinking: 'off' },
        labels: { parentAgentId: 'main' },
      });
      const task = lastHandler?.snapshot().fields.task;
      expect(task && 'model' in task ? task.model : undefined).toBe('kimi-code');
      const activityLog = await readFile(join(repo, '.tower/comms/log/activity.log'), 'utf8');
      expect(activityLog).toMatch(/spawn .*model=kimi-code/);
    },
  );

  it('carries the configured secondary model into the registered task info', async () => {
    secondaryModel = { model: 'cheap/fast' };

    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    const task = lastHandler?.snapshot().fields.task;
    expect(task && 'model' in task ? task.model : undefined).toBe('cheap/fast');
  });

  it('binds the configured secondary model and reports it in the output and activity log', async () => {
    secondaryModel = { model: 'cheap/fast' };

    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    expect(result.output).toContain('model: cheap/fast');
    expect(createAgent).toHaveBeenCalledWith({
      binding: { profile: 'tower-worker', model: 'cheap/fast', thinking: undefined },
      labels: { parentAgentId: 'main' },
    });
    const activityLog = await readFile(join(repo, '.tower/comms/log/activity.log'), 'utf8');
    expect(activityLog).toMatch(/spawn .*model=cheap\/fast/);
  });

  it('passes [secondary_model].default_effort to the spawned worker', async () => {
    secondaryModel = { model: 'cheap/fast', defaultEffort: 'low' };

    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    expect(createAgent).toHaveBeenCalledWith({
      binding: { profile: 'tower-worker', model: 'cheap/fast', thinking: 'low' },
      labels: { parentAgentId: 'main' },
    });
  });

  it('falls back to the bound model default_effort when the section declares none', async () => {
    secondaryModel = { model: 'cheap/fast' };
    modelMeta['cheap/fast'] = {
      spec: {
        provider: 'test',
        name: 'cheap/fast',
        capability: { thinking: true },
        thinking: { supportEfforts: ['low', 'high', 'max'], defaultEffort: 'max' },
      },
    };

    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    expect(createAgent).toHaveBeenCalledWith({
      binding: { profile: 'tower-worker', model: 'cheap/fast', thinking: 'max' },
      labels: { parentAgentId: 'main' },
    });
  });

  it('leaves thinking unset for global resolution when thinking is disabled', async () => {
    secondaryModel = { model: 'cheap/fast' };
    thinkingEnabled = false;
    modelMeta['cheap/fast'] = {
      spec: {
        provider: 'test',
        name: 'cheap/fast',
        capability: { thinking: true },
        thinking: { supportEfforts: ['low', 'high', 'max'], defaultEffort: 'max' },
      },
    };

    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    expect(createAgent).toHaveBeenCalledWith({
      binding: { profile: 'tower-worker', model: 'cheap/fast', thinking: undefined },
      labels: { parentAgentId: 'main' },
    });
  });

  it('inherits the tower model when no secondary model is configured', async () => {
    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    expect(result.output).toContain('model: kimi-code');
    const activityLog = await readFile(join(repo, '.tower/comms/log/activity.log'), 'utf8');
    expect(activityLog).toMatch(/spawn .*model=kimi-code/);
  });

  it('binds reviewers to the tower model when a pool is configured', async () => {
    secondaryModel = {
      defaultModel: 'cheap/fast',
      models: { 'cheap/fast': 'fast and cheap', 'smart/slow': 'careful and thorough' },
    };

    const result = await execute({
      name: 'reviewer-a',
      kind: 'reviewer',
      review_target: 'feat/build-gemm',
    });

    expect(result.isError).toBeUndefined();
    expect(result.output).toContain('model: kimi-code');
    expect(createAgent).toHaveBeenCalledWith({
      binding: { profile: 'tower-worker', model: 'kimi-code', thinking: 'off' },
      labels: { parentAgentId: 'main' },
    });
    const activityLog = await readFile(join(repo, '.tower/comms/log/activity.log'), 'utf8');
    expect(activityLog).toMatch(/spawn .*model=kimi-code/);
  });

  it('binds reviewers to the tower model by default with a single-model pool', async () => {
    secondaryModel = { model: 'cheap/fast' };

    const result = await execute({
      name: 'reviewer-a',
      kind: 'reviewer',
      review_target: 'feat/build-gemm',
    });

    expect(result.isError).toBeUndefined();
    expect(result.output).toContain('model: kimi-code');
    expect(createAgent).toHaveBeenCalledWith({
      binding: { profile: 'tower-worker', model: 'kimi-code', thinking: 'off' },
      labels: { parentAgentId: 'main' },
    });
  });

  it('lets a reviewer keep a single-model pool via an explicit alias', async () => {
    secondaryModel = { model: 'cheap/fast' };

    const result = await execute({
      name: 'reviewer-a',
      kind: 'reviewer',
      review_target: 'feat/build-gemm',
      model: 'cheap/fast',
    });

    expect(result.isError).toBeUndefined();
    expect(result.output).toContain('model: cheap/fast');
    expect(createAgent).toHaveBeenCalledWith({
      binding: { profile: 'tower-worker', model: 'cheap/fast', thinking: undefined },
      labels: { parentAgentId: 'main' },
    });
  });

  it('rejects a catalog-resolvable alias outside the secondary pool before any spawn side effect', async () => {
    secondaryModel = {
      defaultModel: 'cheap/fast',
      models: { 'cheap/fast': 'fast and cheap', 'smart/slow': 'careful and thorough' },
    };
    modelMeta['other/valid'] = { displayName: 'Other valid model' };

    const result = await execute({ ...WORKER_ARGS, model: 'other/valid' });

    expect(result.isError).toBe(true);
    expect(result.output).toContain(
      'Invalid model "other/valid". Available models: cheap/fast, smart/slow.',
    );
    await expectNoWorkerSpawnSideEffects();
  });

  it.each(['cheap/fast', 'kimi-code'])(
    'rejects explicit model %s without a secondary pool before any spawn side effect',
    async (model) => {
      const result = await execute({ ...WORKER_ARGS, model });

      expect(result.isError).toBe(true);
      expect(result.output).toContain(
        `Invalid model "${model}": no [secondary_model] pool is configured`,
      );
      await expectNoWorkerSpawnSideEffects();
    },
  );

  it('rejects an alias outside the pool before any spawn side effect', async () => {
    secondaryModel = {
      defaultModel: 'cheap/fast',
      models: { 'cheap/fast': 'fast and cheap', 'smart/slow': 'careful and thorough' },
    };

    const result = await execute({ ...WORKER_ARGS, model: 'primary' });

    expect(result.isError).toBe(true);
    expect(result.output).toContain(
      'Invalid model "primary". Available models: cheap/fast, smart/slow.',
    );
    await expectNoWorkerSpawnSideEffects();
  });

  it('rejects an explicit model when the caller has no model alias instead of ignoring it', async () => {
    callerModelAlias = undefined;
    secondaryModel = {
      defaultModel: 'cheap/fast',
      models: { 'cheap/fast': 'fast and cheap', 'smart/slow': 'careful and thorough' },
    };

    const result = await execute({ ...WORKER_ARGS, model: 'smart/slow' });

    expect(result).toEqual({ output: '调用方 agent 未绑定模型', isError: true });
    await expectNoWorkerSpawnSideEffects();
  });

  it('keeps the legacy unbound-caller path when model is omitted', async () => {
    callerModelAlias = undefined;

    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    expect(createAgent).toHaveBeenCalledWith({
      binding: { profile: 'tower-worker', model: undefined, thinking: undefined },
      labels: { parentAgentId: 'main' },
    });
  });

  it('registers a reviewer without a worktree', async () => {
    const result = await execute({
      name: 'reviewer-a',
      kind: 'reviewer',
      review_target: 'feat/build-gemm',
    });

    expect(result.isError).toBeUndefined();
    expect(result.output).toContain('review_target: feat/build-gemm');
    expect(createAgent).toHaveBeenCalledWith({
      binding: { profile: 'tower-worker', model: 'kimi-code', thinking: 'off' },
      labels: { parentAgentId: 'main' },
    });
    expect(result.output).toContain('reviewer 是一次性的');
    expect(result.output).toContain('只有任务仍需要时才派生一个新的 reviewer');
    expect(result.output).not.toContain('Agent(resume=');
    const state = await store.load();
    const entry = state.roster.agents.find((agent) => agent.name === 'reviewer-a');
    expect(entry).toMatchObject({
      agentId: 'agent-7',
      kind: 'reviewer',
      reviewTarget: 'feat/build-gemm',
      reviewMissionId: 'M1',
    });
    expect(entry?.worktree).toBeUndefined();
  });

  it('describes the reviewer task with the review mission id when the branch resolves to a mission', async () => {
    const result = await execute({
      name: 'reviewer-a',
      kind: 'reviewer',
      review_target: 'feat/build-gemm',
    });

    expect(result.isError).toBeUndefined();
    const task = lastHandler?.snapshot().fields.task;
    expect(task?.description).toBe('M1 review: feat/build-gemm');
  });

  it('describes the reviewer task with the reviewer name when the branch owns no mission', async () => {
    const result = await execute({
      name: 'reviewer-b',
      kind: 'reviewer',
      review_target: 'feat/orphan-branch',
    });

    expect(result.isError).toBeUndefined();
    const task = lastHandler?.snapshot().fields.task;
    expect(task?.description).toBe('review reviewer-b: feat/orphan-branch');
  });

  it('refuses a duplicate name and points at a background resume', async () => {
    await store.registerAgent({
      name: 'agent-build',
      agentId: 'agent-old',
      kind: 'worker',
      missionId: 'M1',
      worktree: 'wt-1',
      branch: 'feat/build-gemm',
      spawnedAt: new Date().toISOString(),
    });

    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBe(true);
    expect(result.output).toContain('已注册');
    expect(result.output).toContain('Agent(resume="agent-old", run_in_background=true');
    expect(createAgent).not.toHaveBeenCalled();
  });

  it('does not recommend resuming a duplicate reviewer', async () => {
    await store.registerAgent({
      name: 'reviewer-a',
      agentId: 'agent-reviewer-old',
      kind: 'reviewer',
      reviewTarget: 'feat/build-gemm',
      reviewMissionId: 'M1',
      spawnedAt: new Date().toISOString(),
    });

    const result = await execute({
      name: 'reviewer-a',
      kind: 'reviewer',
      review_target: 'feat/build-gemm',
    });

    expect(result.isError).toBe(true);
    expect(result.output).toContain('reviewer 是一次性的');
    expect(result.output).toContain('用新名字派生一个新 reviewer');
    expect(result.output).not.toContain('Agent(resume=');
    expect(createAgent).not.toHaveBeenCalled();
  });

  it('refuses a reserved protocol name before any side effects', async () => {
    const result = await execute({ ...WORKER_ARGS, name: 'tower' });

    expect(result.isError).toBe(true);
    expect(result.output).toContain('保留');
    expect(createAgent).not.toHaveBeenCalled();
    expect(lastHandler?.snapshot().fields.task).toBeUndefined();
    expect((await store.load()).roster.agents).toEqual([]);
    const { stdout } = await execFileAsync('git', ['branch', '--list', 'feat/build-gemm'], {
      cwd: repo,
    });
    expect(stdout.trim()).toBe('');
  });

  it('refuses a whitespace-padded name before any side effects', async () => {
    const result = await execute({ ...WORKER_ARGS, name: ' tower ' });

    expect(result.isError).toBe(true);
    expect(result.output).toContain('首尾空白');
    expect(createAgent).not.toHaveBeenCalled();
    expect(lastHandler?.snapshot().fields.task).toBeUndefined();
    expect((await store.load()).roster.agents).toEqual([]);
  });

  it('aborts the spawn when the 任务分支 appeared in git after planning', async () => {
    await execFileAsync('git', ['branch', 'feat/build-gemm'], { cwd: repo });

    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBe(true);
    expect(result.output).toContain('不归任何 tower 任务所有');
    expect(result.output).not.toContain('worktree setup warning');
    expect(createAgent).not.toHaveBeenCalled();
    expect(lastHandler?.snapshot().fields.task).toBeUndefined();
    const state = await store.load();
    expect(state.roster.agents).toEqual([]);
    expect(state.missions.find((m) => m.id === 'M1')?.owner).toBeUndefined();
  });

  it('snapshots base WIP into the worker branch and records the spawn base', async () => {
    await writeFile(join(repo, 'wip.ts'), 'export const wip = 1;\n');

    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    expect(result.output).toContain('base 快照:');
    const worktreeAbs = join(repo, '.tower/worktrees/wt-1');
    expect(await readFile(join(worktreeAbs, 'wip.ts'), 'utf8')).toBe('export const wip = 1;\n');
    expect(runAgent).toHaveBeenCalledWith(
      expect.objectContaining({ agentId: 'agent-7' }),
      { kind: 'prompt', prompt: expect.stringContaining('快照提交') },
      { signal: expect.any(AbortSignal) },
    );
    const mission = (await store.load()).missions.find((m) => m.id === 'M1');
    expect(mission?.spawnBase).toBeDefined();
  });

  it('bases the reviewer prompt on the base branch once a rebase drops the snapshot', async () => {
    await writeFile(join(repo, 'wip.ts'), 'export const wip = 1;\n');
    const workerResult = await execute(WORKER_ARGS);
    expect(workerResult.isError).toBeUndefined();
    const snapshot = (await store.load()).missions.find((m) => m.id === 'M1')?.spawnBase;
    expect(snapshot).toBeDefined();
    const worktreeAbs = join(repo, '.tower/worktrees/wt-1');

    await git(repo, 'add', 'wip.ts');
    await git(repo, 'commit', '-m', 'commit my wip');
    await git(worktreeAbs, 'rebase', 'main');
    await expect(
      git(worktreeAbs, 'merge-base', '--is-ancestor', snapshot!, 'feat/build-gemm'),
    ).rejects.toThrow();

    const result = await execute({
      name: 'reviewer-a',
      kind: 'reviewer',
      review_target: 'feat/build-gemm',
    });

    expect(result.isError).toBeUndefined();
    expect(runAgent).toHaveBeenLastCalledWith(
      expect.objectContaining({ agentId: 'agent-7' }),
      { kind: 'prompt', prompt: expect.stringContaining('对照 base "main"') },
      { signal: expect.any(AbortSignal) },
    );
  });

  it('records no spawn base when the base checkout is clean', async () => {
    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    expect(result.output).not.toContain('base 快照:');
    const mission = (await store.load()).missions.find((m) => m.id === 'M1');
    expect(mission?.spawnBase).toBeUndefined();
  });

  it('briefs the worker with the mission context and the clarify-first discipline', async () => {
    const [docs] = await store.plan([
      {
        title: 'Docs polish',
        scope: ['docs/**'],
        tasks: ['rewrite the intro'],
        context: 'Keep the tone friendly. Do not document internals.',
      },
    ]);

    const result = await execute({ name: 'agent-docs', kind: 'worker', mission_id: docs!.id });

    expect(result.isError).toBeUndefined();
    const prompt = (runAgent.mock.calls.at(-1)?.[1] as { prompt: string }).prompt;
    expect(prompt).toContain("## 上下文 —— 用户原话,逐字抄录");
    expect(prompt).toContain('Keep the tone friendly. Do not document internals.');
    expect(prompt).toContain('有疑问就上报,不要猜');
    expect(prompt).toContain('subject="clarify-request"');
  });

  it('briefs the worker to read the inbox and re-read its mission before completing', async () => {
    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    const prompt = (runAgent.mock.calls.at(-1)?.[1] as { prompt: string }).prompt;
    expect(prompt).toContain('# 任务完成后');
    expect(prompt).toContain(
      '调用一次 TowerInbox 并把新内容并入交付',
    );
    expect(prompt).toContain(
      '收件箱里有未读消息时 TowerComplete 会拒绝',
    );
    expect(prompt).toContain('也重读你的任务(TowerMission(id="M1") 不带任何补丁字段)');
    expect(prompt).toContain('调用 TowerComplete(report=你改了什么、为什么');
    expect(prompt).not.toContain('Mark the mission completed: TowerMission');
  });

  it('appends the user SYSTEM.md to the worker briefing when the file exists', async () => {
    const kimiHome = await mkdtemp(join(tmpdir(), 'tower-kimi-home-'));
    const previous = process.env['KIMI_CODE_HOME'];
    process.env['KIMI_CODE_HOME'] = kimiHome;
    try {
      await writeFile(join(kimiHome, 'SYSTEM.md'), '长期规则:证据先于结论。\n');
      const result = await execute(WORKER_ARGS);

      expect(result.isError).toBeUndefined();
      const lastCall = runAgent.mock.calls.at(-1)!;
      const prompt = (lastCall[1] as { prompt: string }).prompt;
      expect(prompt).toContain('# 用户长期规则');
      expect(prompt).toContain('长期规则:证据先于结论。');
    } finally {
      if (previous === undefined) {
        delete process.env['KIMI_CODE_HOME'];
      } else {
        process.env['KIMI_CODE_HOME'] = previous;
      }
    }
  });

  it('keeps the worker briefing at the built-in baseline when SYSTEM.md is absent', async () => {
    const kimiHome = await mkdtemp(join(tmpdir(), 'tower-kimi-home-'));
    const previous = process.env['KIMI_CODE_HOME'];
    process.env['KIMI_CODE_HOME'] = kimiHome;
    try {
      const result = await execute(WORKER_ARGS);

      expect(result.isError).toBeUndefined();
      const lastCall = runAgent.mock.calls.at(-1)!;
      const prompt = (lastCall[1] as { prompt: string }).prompt;
      expect(prompt).not.toContain('# 用户长期规则');
    } finally {
      if (previous === undefined) {
        delete process.env['KIMI_CODE_HOME'];
      } else {
        process.env['KIMI_CODE_HOME'] = previous;
      }
    }
  });

  it('briefs the survey worker to read the inbox before completing', async () => {
    const [survey] = await store.plan([
      { title: 'Scan apis', scope: ['src/**'], kind: 'survey' },
    ]);

    const result = await execute({ name: 'agent-scan', kind: 'worker', mission_id: survey!.id });

    expect(result.isError).toBeUndefined();
    const prompt = (runAgent.mock.calls.at(-1)?.[1] as { prompt: string }).prompt;
    expect(prompt).toContain('# survey 完成后');
    expect(prompt).toContain('调用一次 TowerInbox,把新内容并入你的总结');
    expect(prompt).toContain('调用 TowerComplete(report=完整的 survey 结果)');
    expect(prompt).not.toContain('subject="survey-summary"');
  });

  it('briefs the artifact worker to commit deliverables and name key artifacts for whole-tip acceptance', async () => {
    const [artifact] = await store.plan([
      { title: 'Render report', scope: ['artifacts/**'], kind: 'artifact' },
    ]);

    const result = await execute({ name: 'agent-artifact', kind: 'worker', mission_id: artifact!.id });

    expect(result.isError).toBeUndefined();
    const prompt = (runAgent.mock.calls.at(-1)?.[1] as { prompt: string }).prompt;
    expect(prompt).toContain('git commit` 提交验收所需的每个产物');
    expect(prompt).toContain('未提交的文件不纳入验收与合并');
    expect(prompt).toContain('key_artifacts=[用户应检查的关键交付物的已提交路径');
    expect(prompt).toContain('不必覆盖整个 diff');
    expect(prompt).toContain('向 tower 存入 acceptance-request');
    expect(prompt).toContain('批准授权的是整个 tip');
    expect(prompt).toContain('不需要独立 reviewer');
    expect(prompt).toContain('验收绑定到最后一次完成 tip');
    expect(prompt).not.toContain('source files only — no build outputs');
    expect(prompt).not.toContain('READ-ONLY survey mission');
    expect(prompt).not.toContain('zero commits');
  });

  it('briefs an artifact respawn with the previous acceptance-request and human feedback', async () => {
    const [artifact] = await store.plan([
      { title: 'Render report', scope: ['artifacts/**'], kind: 'artifact' },
    ]);
    const first = await execute({ name: 'agent-artifact', kind: 'worker', mission_id: artifact!.id });
    expect(first.isError).toBeUndefined();
    await store.send('agent-artifact', {
      to: 'tower',
      subject: 'acceptance-request',
      body: 'Committed artifacts for acceptance:\n- artifacts/report.html',
    });
    await store.submitReview('tower', {
      target: artifact!.branch,
      status: 'p1-1items',
      merge: 'hold',
      findings: 'the summary needs a correction',
      decision: 'human requested changes',
    });

    const result = await execute({ name: 'agent-artifact-2', kind: 'worker', mission_id: artifact!.id });

    expect(result.isError).toBeUndefined();
    const prompt = (runAgent.mock.calls.at(-1)?.[1] as { prompt: string }).prompt;
    expect(prompt).toContain('# 本分支上的前序工作');
    expect(prompt).toContain('最新反馈——第 1 轮,来自 tower:p1-1items');
    expect(prompt).toContain('the summary needs a correction');
    expect(prompt).toContain('human requested changes');
    expect(prompt).toContain("前一个 worker 给 tower 的 acceptance-request");
    expect(prompt).toContain('artifacts/report.html');
    expect(prompt).not.toContain("前一个 worker 给 tower 的 review-request");
  });

  it('briefs the reviewer with the mission text and the worker self-report', async () => {
    const [docs] = await store.plan([
      {
        title: 'Docs polish',
        scope: ['docs/**'],
        tasks: ['rewrite the intro'],
        context: 'Keep the tone friendly. Do not document internals.',
      },
    ]);
    const workerResult = await execute({ name: 'agent-docs', kind: 'worker', mission_id: docs!.id });
    expect(workerResult.isError).toBeUndefined();
    await store.send('agent-docs', {
      to: 'tower',
      subject: 'review-request',
      body: 'Rewrote the intro; tone kept friendly, internals left out.',
    });

    const result = await execute({
      name: 'reviewer-a',
      kind: 'reviewer',
      review_target: docs!.branch,
    });

    expect(result.isError).toBeUndefined();
    const prompt = (runAgent.mock.calls.at(-1)?.[1] as { prompt: string }).prompt;
    expect(prompt).toContain('# 受审任务');
    expect(prompt).toContain('# 任务 M2:Docs polish');
    expect(prompt).toContain('- [ ] rewrite the intro');
    expect(prompt).toContain('Keep the tone friendly. Do not document internals.');
    expect(prompt).toContain("# 作者自己的陈述");
    expect(prompt).toContain('Rewrote the intro; tone kept friendly, internals left out.');
    expect(prompt).toContain('1. 意图');
    expect(prompt).toContain('标准的评审结果通知会自动存入');
    expect(prompt).not.toContain('Notify the author with TowerSend');
  });

  it('falls back to the generic checklist when the review target owns no mission', async () => {
    const result = await execute({
      name: 'reviewer-a',
      kind: 'reviewer',
      review_target: 'feat/orphan-branch',
    });

    expect(result.isError).toBeUndefined();
    const prompt = (runAgent.mock.calls.at(-1)?.[1] as { prompt: string }).prompt;
    expect(prompt).not.toContain('# 受审任务');
    expect(prompt).toContain('1. 安全\n2. 数据完整性');
  });

  it('briefs the reviewer with the live mission when a closed mission shares the branch', async () => {
    const stale = (await store.load()).missions.find((m) => m.id === 'M1')!;
    await store.updateMission('tower', 'M1', { status: 'abandoned' });
    const file = store.abs(STATE_FILE);
    const state = JSON.parse(await readFile(file, 'utf8')) as TowerState;
    state.missions.push({
      ...stale,
      id: 'M2',
      title: 'Build gemm respin',
      slug: 'build-gemm-respin',
      worktree: 'wt-2',
      status: 'completed',
      owner: 'agent-build',
      tasks: [{ text: 'redo the kernel', done: false }],
      notes: [],
      blockers: [],
    });
    await writeFile(file, `${JSON.stringify(state, null, 2)}\n`);
    await store.updateMission('tower', 'M2', { note: 'replanned after M1 was abandoned' });

    const result = await execute({
      name: 'reviewer-a',
      kind: 'reviewer',
      review_target: stale.branch,
    });

    expect(result.isError).toBeUndefined();
    const prompt = (runAgent.mock.calls.at(-1)?.[1] as { prompt: string }).prompt;
    expect(prompt).toContain('# 任务 M2:Build gemm respin');
    expect(prompt).toContain('- [ ] redo the kernel');
    expect(prompt).not.toContain('# 任务 M1:Build gemm');
  });

  it('briefs a respawned worker with the latest review round and the predecessor review-request', async () => {
    const first = await execute(WORKER_ARGS);
    expect(first.isError).toBeUndefined();
    await store.send('agent-build', {
      to: 'tower',
      subject: 'review-request',
      body: 'Built the kernel; all tasks ticked.',
    });
    await store.registerAgent({
      name: 'rev',
      kind: 'reviewer',
      agentId: 'agent-rev',
      reviewTarget: 'feat/build-gemm',
      reviewMissionId: 'M1',
      spawnedAt: new Date().toISOString(),
    });
    await store.submitReview('rev', {
      target: 'feat/build-gemm',
      status: 'p1-2items',
      merge: 'fix-then-merge',
      findings: 'the kernel leaks memory',
      decision: 'fix the leak first',
    });

    const result = await execute({ name: 'agent-build-2', kind: 'worker', mission_id: 'M1' });

    expect(result.isError).toBeUndefined();
    const prompt = (runAgent.mock.calls.at(-1)?.[1] as { prompt: string }).prompt;
    expect(prompt).toContain('# 本分支上的前序工作');
    expect(prompt).toContain('最新评审——第 1 轮,来自 rev:p1-2items,合并结论 "fix-then-merge"');
    expect(prompt).toContain('the kernel leaks memory');
    expect(prompt).toContain('fix the leak first');
    expect(prompt).toContain("前一个 worker 给 tower 的 review-request");
    expect(prompt).toContain('Built the kernel; all tasks ticked.');
  });

  it('briefs a respawned worker with the predecessor review-request even before any review landed', async () => {
    const first = await execute(WORKER_ARGS);
    expect(first.isError).toBeUndefined();
    await store.send('agent-build', {
      to: 'tower',
      subject: 'review-request',
      body: 'Built the kernel; all tasks ticked.',
    });

    const result = await execute({ name: 'agent-build-2', kind: 'worker', mission_id: 'M1' });

    expect(result.isError).toBeUndefined();
    const prompt = (runAgent.mock.calls.at(-1)?.[1] as { prompt: string }).prompt;
    expect(prompt).toContain('# 本分支上的前序工作');
    expect(prompt).toContain('Built the kernel; all tasks ticked.');
    expect(prompt).not.toContain('Latest review');
  });

  it('omits the history section for a first-time worker spawn', async () => {
    const result = await execute(WORKER_ARGS);

    expect(result.isError).toBeUndefined();
    const prompt = (runAgent.mock.calls.at(-1)?.[1] as { prompt: string }).prompt;
    expect(prompt).not.toContain('# 本分支上的前序工作');
  });

  it('briefs the reviewer with the branch review history', async () => {
    const worker = await execute(WORKER_ARGS);
    expect(worker.isError).toBeUndefined();
    await store.registerAgent({
      name: 'rev-1',
      kind: 'reviewer',
      agentId: 'agent-rev-1',
      reviewTarget: 'feat/build-gemm',
      reviewMissionId: 'M1',
      spawnedAt: new Date().toISOString(),
    });
    await store.submitReview('rev-1', {
      target: 'feat/build-gemm',
      status: 'p2-1items',
      merge: 'fix-then-merge',
      findings: 'rename the helper',
      decision: 'small fix needed',
    });

    const result = await execute({
      name: 'reviewer-a',
      kind: 'reviewer',
      review_target: 'feat/build-gemm',
    });

    expect(result.isError).toBeUndefined();
    const prompt = (runAgent.mock.calls.at(-1)?.[1] as { prompt: string }).prompt;
    expect(prompt).toContain('# 本分支上的评审历史');
    expect(prompt).toContain('第 1 轮,来自 rev-1:p2-1items,合并结论 "fix-then-merge"');
    expect(prompt).toContain('rename the helper');
    expect(prompt).toContain('small fix needed');
  });

  it('omits the review history section for the first review round', async () => {
    const worker = await execute(WORKER_ARGS);
    expect(worker.isError).toBeUndefined();

    const result = await execute({
      name: 'reviewer-a',
      kind: 'reviewer',
      review_target: 'feat/build-gemm',
    });

    expect(result.isError).toBeUndefined();
    const prompt = (runAgent.mock.calls.at(-1)?.[1] as { prompt: string }).prompt;
    expect(prompt).not.toContain('# 本分支上的评审历史');
  });
});
