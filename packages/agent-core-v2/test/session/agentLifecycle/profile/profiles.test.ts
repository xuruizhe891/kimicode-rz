import { describe, expect, it } from 'vitest';

import { getAgentProfileContributions } from '#/app/agentProfileCatalog/contribution';
import '#/features/plan/profile/plan';
import '#/session/agentLifecycle/profile/profiles';

function profile(name: string) {
  const found = getAgentProfileContributions().find((p) => p.name === name);
  expect(found, `builtin profile "${name}" is registered`).toBeDefined();
  return found!;
}

describe('builtin agent profiles', () => {
  it('allows TowerExec and its sandbox ops to execute under the default profile', () => {
    const agent = profile('agent');
    expect(agent.tools).toContain('TowerExec');
    for (const name of ['TowerInit', 'TowerPlan', 'TowerSpawn', 'TowerMerge', 'TowerRebase', 'TowerTeardown']) {
      expect(agent.tools).toContain(name);
    }
    expect(agent.tools).not.toContain('TowerComplete');
  });

  it('caps the default profile delegation at non-spawning profiles', () => {
    const agent = profile('agent');
    expect(agent.subagents).toEqual(['coder']);
  });

  it('keeps plan mode entry out of every builtin profile and plan review on the default one', () => {
    for (const builtin of getAgentProfileContributions()) {
      expect(builtin.tools ?? []).not.toContain('EnterPlanMode');
    }
    expect(profile('agent').tools).toContain('ExitPlanMode');
    expect(profile('coder').tools).not.toContain('ExitPlanMode');
  });

  it('uses read-only prompts for explore and plan while preserving AGENTS.md', () => {
    const coderPrompt = profile('coder').renderSystemPrompt({ agentsMd: 'AGENTS' }).text;
    expect(coderPrompt).toContain('# 编码');
    expect(coderPrompt).toContain('在宣布某项改动完成之前');
    expect(coderPrompt).toContain('# Project information');
    expect(coderPrompt).toContain('AGENTS');

    for (const name of ['explore', 'plan']) {
      const prompt = profile(name).renderSystemPrompt({ agentsMd: 'AGENTS' }).text;
      expect(prompt).not.toContain('# 编码');
      expect(prompt).not.toContain('在宣布某项改动完成之前');
      expect(prompt).toContain('区分已确认的发现与推测');
      expect(prompt).toContain('# Project information');
      expect(prompt).toContain('AGENTS');
    }
  });

  it('renders the explore subagent role once', () => {
    const prompt = profile('explore').renderSystemPrompt({}).text;

    expect(prompt.split('你是子代理（subagent）')).toHaveLength(2);
  });
});
