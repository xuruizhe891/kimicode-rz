import { describe, expect, it } from 'vitest';

import {
  normalizeAgentProfile,
  type AgentProfileContext,
  type AgentProfileInput,
  type SystemPromptRenderResult,
} from '#/app/agentProfileCatalog/agentProfileCatalog';
import {
  _clearAgentProfileContributionsForTests,
  getAgentProfileContributions,
  registerAgentProfile,
} from '#/app/agentProfileCatalog/contribution';
import {
  DEFAULT_REPLY_RENDERING,
  renderAgentProfilePrompt,
  profileCanDelegate,
  renderPromptTemplateResult,
  renderSystemPromptResult,
  rootDelegationExtras,
  subagentAllowlistFor,
  systemPromptVars,
  withoutDelegatingTargets,
} from '#/app/agentProfileCatalog/profile-shared';
import {
  ORGANIZATION_INSTRUCTIONS_HINT,
  renderOrganizationInstructions,
} from '#/app/agentProfileCatalog/organizationInstructions';
import NOTIFY_USER_DESCRIPTION from '../../../src/features/notify/tools/notify-user/notify-user.md?raw';
import EXIT_PLAN_MODE_DESCRIPTION from '../../../src/features/plan/tools/exit-plan-mode/exit-plan-mode.md?raw';
import TODO_LIST_DESCRIPTION from '../../../src/features/todo/tools/todo-list/todo-list.md?raw';

type AssertFalse<T extends false> = T;

type RenderlessInputIsNotAssignable = AssertFalse<
  [{ name: string }] extends [AgentProfileInput] ? true : false
>;

describe('systemPromptVars', () => {
  it('builds the full variable table from the context', () => {
    const vars = systemPromptVars(
      {
        skills: 'SKILLS',
        agentsMd: 'AGENTS',
        cwd: '/work',
        cwdListing: 'LISTING',
        osKind: 'macOS',
        shellName: 'zsh',
        shellPath: '/bin/zsh',
        additionalDirsInfo: '/extra',
      },
      { skillActive: true },
    );

    expect(vars['role_additional']).toBe('');
    expect(vars['os']).toBe('macOS');
    expect(vars['windows_notes']).toBe('');
    expect(vars['shell']).toBe('zsh (`/bin/zsh`)');
    expect(vars['cwd']).toBe('/work');
    expect(vars['cwd_listing']).toBe('LISTING');
    expect(vars['agents_md']).toBe('AGENTS');
    expect(vars['additional_dirs_info']).toBe('/extra');
    expect(vars['skills']).toBe('SKILLS');
    expect(vars['additional_dirs_section']).toContain('## Additional Directories');
    expect(vars['additional_dirs_section']).toContain('/extra');
    expect(vars['skills_section']).toContain('# Skills');
    expect(vars['skills_section']).toContain('SKILLS');
  });

  it('renders missing context fields as empty strings', () => {
    const vars = systemPromptVars({}, { skillActive: true });

    expect(vars['cwd']).toBe('');
    expect(vars['cwd_listing']).toBe('');
    expect(vars['shell']).toBe('');
    expect(vars['agents_md']).toBe('');
    expect(vars['additional_dirs_info']).toBe('');
    expect(vars['additional_dirs_section']).toBe('');
    expect(vars['skills']).toBe('');
    expect(vars['skills_section']).toBe('');
    expect(vars['windows_notes']).toBe('');
    expect(vars['role_additional']).toBe('');
  });

  it('keeps skills and the skills section when the Skill tool is off', () => {
    const vars = systemPromptVars({ skills: 'SKILLS' }, { skillActive: false });

    expect(vars['skills']).toBe('SKILLS');
    expect(vars['skills_section']).toContain('# Skills');
    expect(vars['skills_section']).toContain('SKILLS');
    expect(vars['skills_section']).toContain('使用用户主动发起的 skill 命令');
    expect(vars['skills_section']).not.toContain('再用 `Skill` 工具调用它');
  });

  it('does not use context skillActive to hide the listing', () => {
    const vars = systemPromptVars({ skills: 'SKILLS', skillActive: false }, { skillActive: true });

    expect(vars['skills']).toBe('SKILLS');
  });

  it('composes Windows notes only on Windows', () => {
    expect(
      systemPromptVars({ osKind: 'Windows' }, { skillActive: true })['windows_notes'],
    ).toContain('重要：你运行在 Windows 上');
    expect(systemPromptVars({ osKind: 'macOS' }, { skillActive: true })['windows_notes']).toBe('');
  });

  it('composes the plugin instructions section only when sections exist', () => {
    const vars = systemPromptVars({ pluginSections: 'PLUGIN_A' }, { skillActive: true });

    expect(vars['plugin_sections']).toContain('# Plugin Instructions');
    expect(vars['plugin_sections']).toContain('PLUGIN_A');
    expect(systemPromptVars({}, { skillActive: true })['plugin_sections']).toBe('');
  });

  it('defaults host-identity variables to the CLI text', () => {
    const vars = systemPromptVars({}, { skillActive: true });

    expect(vars['product_name']).toBe('Kimi Code CLI');
    expect(vars['reply_rendering']).toBe(DEFAULT_REPLY_RENDERING);
    expect(vars['reply_style_guide']).toBe(DEFAULT_REPLY_RENDERING);
  });

  it('lets the context override host-identity variables', () => {
    const vars = systemPromptVars(
      { productName: 'Kimi Desktop', replyRendering: 'GUI_RENDERING' },
      { skillActive: true },
    );

    expect(vars['product_name']).toBe('Kimi Desktop');
    expect(vars['reply_rendering']).toBe('GUI_RENDERING');
    expect(vars['reply_style_guide']).toBe('GUI_RENDERING');
  });
});

describe('renderPromptTemplateResult', () => {
  it('substitutes known variables and keeps unknown placeholders verbatim', () => {
    const out = renderPromptTemplateResult(
      'cwd=${cwd} unknown=${nope} bare=$cwd dollar=$${cwd}',
      { cwd: '/work' },
      { skillActive: true },
    ).text;

    expect(out).toBe('cwd=/work unknown=${nope} bare=$cwd dollar=$/work');
  });

  it('resolves ${base_prompt} lazily and only when the template references it', () => {
    let calls = 0;
    const basePrompt = (): SystemPromptRenderResult => {
      calls += 1;
      return {
        text: 'BASE',
        environment: { cwd: '' },
      };
    };

    expect(
      renderPromptTemplateResult('no base here', {}, { skillActive: true }, basePrompt).text,
    ).toBe('no base here');
    expect(calls).toBe(0);

    expect(
      renderPromptTemplateResult('wrap\n\n${base_prompt}', {}, { skillActive: true }, basePrompt)
        .text,
    ).toBe('wrap\n\nBASE');
    expect(calls).toBe(1);
  });

  it('keeps ${base_prompt} verbatim when no base prompt is provided', () => {
    expect(renderPromptTemplateResult('${base_prompt}', {}, { skillActive: true }).text).toBe(
      '${base_prompt}',
    );
  });

  it('keeps ${now} verbatim as an unknown placeholder', () => {
    const result = renderPromptTemplateResult(
      'date=${now} agents=${agents_md}',
      { cwd: '/work', agentsMd: 'AGENTS' },
      { skillActive: true },
    );

    expect(result.text).toBe('date=${now} agents=AGENTS');
    expect(result.environment).toEqual({ cwd: '/work' });
  });

  it('merges environment metadata from a structured base_prompt render', () => {
    const result = renderPromptTemplateResult(
      'custom\n\n${base_prompt}',
      { cwd: '/work' },
      { skillActive: true },
      () => ({
        text: 'BASE',
        environment: { cwd: '/base' },
      }),
    );

    expect(result.text).toBe('custom\n\nBASE');
    expect(result.environment).toEqual({ cwd: '/work' });
  });
});

describe('renderSystemPromptResult', () => {
  it('places the role text at the role slot and injects context sections', () => {
    const prompt = renderSystemPromptResult(
      'ROLE_TEXT',
      { agentsMd: 'AGENTS', skills: 'SKILLS', cwd: '/work' },
      { skillActive: true },
    ).text;

    expect(prompt).toContain('ROLE_TEXT');
    expect(prompt).toContain('AGENTS');
    expect(prompt).toContain('/work');
    expect(prompt).toContain('# Project information');
    expect(prompt).toContain('# Skills');
    expect(prompt).toContain('SKILLS');
  });

  it('omits the empty project information section only for read-only profiles', () => {
    const full = renderSystemPromptResult('', {}, { skillActive: false }).text;
    const readOnly = renderSystemPromptResult('', {}, { skillActive: false, readOnly: true }).text;

    expect(full).toContain('# Project information');
    expect(full).toContain('当前适用的 `AGENTS.md` 指令如下：');
    expect(readOnly).not.toContain('# Project information');
    expect(readOnly).not.toContain('当前适用的 `AGENTS.md` 指令如下：');
  });

  it('switches coding and change-work guidance for read-only profiles', () => {
    const full = renderSystemPromptResult('', {}, { skillActive: false }).text;
    const readOnly = renderSystemPromptResult('', {}, { skillActive: false, readOnly: true }).text;

    expect(full).toContain('# 编码');
    expect(full).toContain('在宣布某项改动完成之前');
    expect(readOnly).not.toContain('# 编码');
    expect(readOnly).not.toContain('在宣布某项改动完成之前');
    expect(readOnly).not.toContain('标准做法受阻时');
    expect(readOnly).not.toContain('在项目内运行测试或构建之后');
    expect(readOnly).toContain('# 交付工作');
    expect(readOnly).toContain('区分已确认的发现与推测');
    expect(readOnly).toContain('# 上下文管理');
  });

  it('keeps the AGENTS.md maintenance sentence only for profiles that can change files', () => {
    const full = renderSystemPromptResult('', { agentsMd: 'AGENTS' }, { skillActive: false }).text;
    const readOnly = renderSystemPromptResult('', { agentsMd: 'AGENTS' }, { skillActive: false, readOnly: true }).text;

    expect(full).toContain('若你改动了任何由 `AGENTS.md` 描述的内容，同步更新对应的 `AGENTS.md`。');
    expect(readOnly).not.toContain('若你改动了任何由 `AGENTS.md` 描述的内容');
    expect(readOnly).toContain('检查该目录是否自带更具体的 `AGENTS.md` 指引。\n');
    expect(readOnly).toContain('AGENTS');
  });

  it('includes the skills section when the profile disables the Skill tool', () => {
    const prompt = renderSystemPromptResult('', { skills: 'SKILLS' }, { skillActive: false }).text;

    expect(prompt).toContain('# Skills');
    expect(prompt).toContain('SKILLS');
  });

  it('shows Windows notes only on Windows', () => {
    expect(
      renderSystemPromptResult('', { osKind: 'Windows' }, { skillActive: true }).text,
    ).toContain('重要：你运行在 Windows 上');
    expect(
      renderSystemPromptResult('', { osKind: 'macOS' }, { skillActive: true }).text,
    ).not.toContain('重要：你运行在 Windows 上');
  });

  it('shows the additional directories section only when directories exist', () => {
    expect(
      renderSystemPromptResult('', { additionalDirsInfo: '/extra' }, { skillActive: true }).text,
    ).toContain('## Additional Directories');
    expect(renderSystemPromptResult('', {}, { skillActive: true }).text).not.toContain(
      '## Additional Directories',
    );
  });

  it('shows the plugin instructions section only when plugin sections exist', () => {
    const prompt = renderSystemPromptResult(
      '',
      { pluginSections: 'PLUGIN_A' },
      { skillActive: true },
    ).text;

    expect(prompt).toContain('# Plugin Instructions');
    expect(prompt).toContain('PLUGIN_A');
    expect(renderSystemPromptResult('', {}, { skillActive: true }).text).not.toContain(
      '# Plugin Instructions',
    );
  });

  it('renders the builtin template with no leftover placeholders', () => {
    const prompt = renderSystemPromptResult(
      'ROLE_TEXT',
      {
        skills: 'SKILLS',
        agentsMd: 'AGENTS',
        cwd: '/work',
        cwdListing: 'LISTING',
        osKind: 'Windows',
        shellName: 'cmd',
        shellPath: 'C:\\cmd.exe',
        additionalDirsInfo: '/extra',
      },
      { skillActive: true },
    ).text;

    expect(prompt).not.toMatch(/\$\{[A-Za-z_][A-Za-z0-9_]*\}/);
  });

  it('renders the host identity from the context, defaulting to the CLI text', () => {
    const fallback = renderSystemPromptResult('', {}, { skillActive: true }).text;
    expect(fallback).toContain('Kimi Code CLI');
    expect(fallback).toContain(DEFAULT_REPLY_RENDERING);

    const overridden = renderSystemPromptResult(
      '',
      { productName: 'Kimi Desktop', replyRendering: 'GUI_RENDERING' },
      { skillActive: true },
    ).text;
    expect(overridden).toContain('Kimi Desktop');
    expect(overridden).toContain('GUI_RENDERING');
    expect(overridden).not.toContain('Kimi Code CLI');
  });

  it('places the writing rules in the communication section for full and read-only profiles', () => {
    const communicationSection = (prompt: string) =>
      prompt.slice(prompt.indexOf('# 与使用者沟通'), prompt.indexOf('# 工具使用'));
    const full = communicationSection(renderSystemPromptResult('', {}, { skillActive: true }).text);
    const readOnly = communicationSection(
      renderSystemPromptResult('', {}, { skillActive: true, readOnly: true }).text,
    );

    for (const section of [full, readOnly]) {
      expect(section).toContain(
        '在面向使用者的全部回复、进度说明与最终回答中，一律遵循以下规则：\n1. 直接陈述你做了什么',
      );
      expect(section).toContain('绝不使用防御性的对照句式');
      expect(section).toContain(
        '只陈述一次，平实而具体。\n\n当你掌握证据表明使用者有误时',
      );
    }
  });
});

describe('normalizeAgentProfile', () => {
  it('derives a disclosure-free renderSystemPrompt for text-only input', () => {
    const profile = normalizeAgentProfile({
      name: 'text-only',
      systemPrompt: (context) => `cwd:${context.cwd ?? ''}`,
    });

    expect(profile.renderSystemPrompt({ cwd: '/work' })).toEqual({
      text: 'cwd:/work',
      environment: { cwd: '/work' },
    });
    expect(profile.renderSystemPrompt({})).toEqual({
      text: 'cwd:',
      environment: { cwd: '' },
    });
  });

  it('derives systemPrompt from renderSystemPrompt for structured input', () => {
    const render = (context: AgentProfileContext): SystemPromptRenderResult => ({
      text: `structured:${context.cwd ?? ''}`,
      environment: { cwd: context.cwd ?? '' },
    });
    const profile = normalizeAgentProfile({ name: 'structured', renderSystemPrompt: render });

    expect(profile.systemPrompt({ cwd: '/work' })).toBe('structured:/work');
    expect(profile.systemPrompt({ cwd: '/work' })).toBe(
      profile.renderSystemPrompt({ cwd: '/work' }).text,
    );
    expect(profile.renderSystemPrompt({ cwd: '/work' }).environment).toEqual({ cwd: '/work' });
  });

  it('falls back to systemPrompt when renderSystemPrompt is explicitly undefined', () => {
    const profile = normalizeAgentProfile({
      name: 'legacy-undefined',
      systemPrompt: () => 'text-entry',
      renderSystemPrompt: undefined,
    });

    expect(profile.systemPrompt({})).toBe('text-entry');
    expect(profile.renderSystemPrompt({})).toEqual({
      text: 'text-entry',
      environment: { cwd: '' },
    });
  });

  it('rejects a profile without any render entry', () => {
    const renderless = { name: 'empty' } as unknown as AgentProfileInput;
    expect(() => normalizeAgentProfile(renderless)).toThrow(
      /must define systemPrompt or renderSystemPrompt/,
    );
  });

  it('keeps the input object as receiver for a method-style text-only profile', () => {
    const input = {
      name: 'method-text',
      systemPrompt() {
        return `name:${this.name}`;
      },
    };
    const profile = normalizeAgentProfile(input);

    expect(profile.systemPrompt({})).toBe('name:method-text');
    expect(profile.renderSystemPrompt({}).text).toBe('name:method-text');
  });

  it('keeps the input object as receiver for a method-style structured profile', () => {
    const input = {
      name: 'method-structured',
      renderSystemPrompt(): SystemPromptRenderResult {
        return {
          text: `name:${this.name}`,
          environment: { cwd: '' },
        };
      },
    };
    const profile = normalizeAgentProfile(input);

    expect(profile.renderSystemPrompt({}).text).toBe('name:method-structured');
    expect(profile.systemPrompt({})).toBe('name:method-structured');
  });

  it('prefers the structured entry when both are given and keeps cross-entry this calls working', () => {
    const input = {
      name: 'both',
      systemPrompt(_context: AgentProfileContext) {
        return 'text-entry';
      },
      renderSystemPrompt(context: AgentProfileContext): SystemPromptRenderResult {
        return {
          text: `structured:${this.systemPrompt(context)}`,
          environment: { cwd: context.cwd ?? '' },
        };
      },
    };
    const profile = normalizeAgentProfile(input);

    expect(profile.renderSystemPrompt({})).toEqual({
      text: 'structured:text-entry',
      environment: { cwd: '' },
    });
    expect(profile.systemPrompt({})).toBe('structured:text-entry');
  });

  it('registerAgentProfile rejects a renderless profile without touching the registry', () => {
    _clearAgentProfileContributionsForTests();
    try {
      registerAgentProfile({ name: 'kept', systemPrompt: () => 'text' });
      const renderless = { name: 'empty' } as unknown as AgentProfileInput;
      expect(() => registerAgentProfile(renderless)).toThrow(
        /must define systemPrompt or renderSystemPrompt/,
      );
      expect(getAgentProfileContributions().map((profile) => profile.name)).toEqual(['kept']);
    } finally {
      _clearAgentProfileContributionsForTests();
    }
  });
});

describe('subagentAllowlistFor', () => {
  const catalogWithDefault = (subagents: readonly string[] | undefined) => ({
    getDefault: () => ({ subagents }),
  });

  it('inherits the default profile allowlist when the caller declares none', () => {
    expect(subagentAllowlistFor(catalogWithDefault(['coder']), { profileName: 'custom' })).toEqual([
      'coder',
    ]);
  });

  it('keeps an explicit empty caller allowlist instead of inheriting', () => {
    expect(
      subagentAllowlistFor(catalogWithDefault(['coder']), { profileName: 'custom', subagents: [] }),
    ).toEqual([]);
  });

  it('treats a lone "*" allowlist as unrestricted', () => {
    expect(
      subagentAllowlistFor(catalogWithDefault(['coder']), {
        profileName: 'custom',
        subagents: ['*'],
      }),
    ).toBeUndefined();
  });

  it('unions root delegation extras over the declared allowlist', () => {
    expect(
      subagentAllowlistFor(
        catalogWithDefault(['coder']),
        { profileName: 'agent', subagents: ['coder'] },
        ['reviewer'],
      ),
    ).toEqual(['coder', 'reviewer']);
  });

  it('stays unrestricted for a lone "*" even with root extras', () => {
    expect(
      subagentAllowlistFor(catalogWithDefault(['*']), { profileName: 'agent' }, ['reviewer']),
    ).toBeUndefined();
  });
});

describe('rootDelegationExtras', () => {
  const catalog = {
    inspect: (name: string) =>
      name === 'ghost'
        ? undefined
        : name === 'agent' || name === 'coder'
          ? { sourceId: 'builtin' }
          : name === 'tower-worker'
            ? { sourceId: 'feature:tower' }
            : { sourceId: 'workspace' },
  };
  const profiles = [
    { name: 'agent' },
    { name: 'coder' },
    { name: 'tower-worker' },
    { name: 'reviewer' },
  ];

  it('collects discovered file-sourced profiles except the default itself', () => {
    expect(
      rootDelegationExtras(catalog, { profileName: 'agent', subagents: ['coder'] }, profiles),
    ).toEqual(['reviewer']);
  });

  it('honors an explicit allowlist on a discovered main profile instead of unioning', () => {
    expect(
      rootDelegationExtras(catalog, { profileName: 'reviewer', subagents: ['coder'] }, profiles),
    ).toBeUndefined();
  });

  it('honors an explicit allowlist even after the profile leaves the catalog', () => {
    expect(
      rootDelegationExtras(catalog, { profileName: 'ghost', subagents: ['coder'] }, profiles),
    ).toBeUndefined();
  });

  it('unions for a discovered main profile that declares no allowlist', () => {
    expect(rootDelegationExtras(catalog, { profileName: 'reviewer' }, profiles)).toEqual([
      'reviewer',
    ]);
  });
});

describe('profileCanDelegate', () => {
  it('treats an omitted tools list as delegation-capable', () => {
    expect(profileCanDelegate({})).toBe(true);
  });

  it('treats a tools list without Agent and AgentSwarm as terminal', () => {
    expect(profileCanDelegate({ tools: ['Read', 'Bash'] })).toBe(false);
  });

  it('honors disallowedTools over the tools allowlist', () => {
    expect(profileCanDelegate({ tools: ['Agent'], disallowedTools: ['Agent'] })).toBe(false);
    expect(profileCanDelegate({ tools: ['AgentSwarm'] })).toBe(true);
  });
});

describe('withoutDelegatingTargets', () => {
  it('drops delegation-capable targets and keeps terminal and unknown ones', () => {
    const catalog = {
      get: (name: string) =>
        name === 'coder'
          ? { tools: ['Agent', 'Read'] as readonly string[] }
          : name === 'explore'
            ? { tools: ['Read'] as readonly string[] }
            : undefined,
    };

    expect(withoutDelegatingTargets(catalog, ['coder', 'explore', 'missing'])).toEqual([
      'explore',
      'missing',
    ]);
  });
});

describe('tool guidance', () => {
  it('keeps the NotifyUser, TodoList, and plan mode guidance out of the system prompt', () => {
    const text = renderSystemPromptResult('', {}, { skillActive: false }).text;

    expect(text).not.toContain('NotifyUser');
    expect(text).not.toContain('TodoList');
    expect(text).not.toContain('Plan mode');
    expect(text).toContain('不要逐一解说每次工具调用。本轮使用者需要的全部内容');
    expect(text).toContain('只有使用者要求修复时才动手修复。\n\n在宣布某项改动完成之前');
    expect(text).toMatch(/[^\n]\n\n在最终定稿回复之前/);
  });

  it('carries the guidance in the tool descriptions', () => {
    expect(NOTIFY_USER_DESCRIPTION).toContain('主动使用它，让最终用户在你工作期间获知进展');
    expect(NOTIFY_USER_DESCRIPTION).toContain('作为子代理工作时，只描述你自己的子任务');
    expect(NOTIFY_USER_DESCRIPTION).toContain('不会自动给上级 agent 发消息');
    expect(TODO_LIST_DESCRIPTION).toContain('As soon as a task is finished, mark it `done`, before you start the next one');
    expect(TODO_LIST_DESCRIPTION).toContain('Before you write your final message, make sure the list matches what you actually did');
    expect(EXIT_PLAN_MODE_DESCRIPTION).toContain('only the user can turn on');
    expect(EXIT_PLAN_MODE_DESCRIPTION).toContain('you cannot enter it yourself');
    expect(EXIT_PLAN_MODE_DESCRIPTION).toContain('wait for their go-ahead before changing code');
    expect(EXIT_PLAN_MODE_DESCRIPTION).not.toContain('EnterPlanMode');
  });

  it('renders the retired guidance variables as empty strings for custom templates', () => {
    const vars = systemPromptVars({}, { skillActive: false });

    expect(vars['notify_user_guidance']).toBe('');
    expect(vars['todo_list_guidance']).toBe('');
  });
});

describe('built-in instructions and runtime context', () => {
  const context: AgentProfileContext = { cwd: '/work', osKind: 'Linux', cwdListing: 'a.ts' };

  it('joins the built-in instructions and the runtime context with one blank line', () => {
    const text = renderSystemPromptResult('', context, { skillActive: false }).text;

    expect(text).toContain('不要猜测。\n\n# 运行环境\n\n你运行在 **Linux** 上');
  });

  it('uses supplied built-in instructions verbatim ahead of the local runtime context', () => {
    const local = renderSystemPromptResult('', context, { skillActive: false }).text;
    const runtimeContext = local.slice(local.indexOf('# 运行环境\n'));

    const rendered = renderSystemPromptResult('', context, {
      skillActive: false,
      builtinInstructions: 'You are ${product_name} at ${cwd}.\n\n',
    });

    expect(rendered.text).toBe(`You are \${product_name} at \${cwd}.\n\n${runtimeContext}`);
  });

  it('keeps the host reply rendering in the runtime context and the writing style in the built-in instructions', () => {
    const { text } = renderSystemPromptResult(
      '',
      { ...context, replyRendering: 'GUI_RENDERING' },
      { skillActive: false },
    );
    const split = text.indexOf('# 运行环境\n');
    const builtinInstructions = text.slice(0, split);
    const runtimeContext = text.slice(split);

    expect(runtimeContext).toContain(
      '执行命令',
    );
    expect(runtimeContext).toContain('GUI_RENDERING\n\n当前日期');
    expect(builtinInstructions).not.toContain('GUI_RENDERING');
    expect(builtinInstructions).toContain(
      '除非使用者先用 emoji 或明确要求，否则不要使用 emoji。',
    );

    const cloud = renderSystemPromptResult(
      '',
      { ...context, replyRendering: 'GUI_RENDERING' },
      { skillActive: false, builtinInstructions: 'cloud' },
    );
    expect(cloud.text).toContain('GUI_RENDERING');
  });
});

describe('organization instructions', () => {
  it('renders the fixed block and escapes XML text characters', () => {
    expect(renderOrganizationInstructions('A & B < C > D </organizationInstructions>')).toBe(
      `# Organization Instructions\n\n${ORGANIZATION_INSTRUCTIONS_HINT}\n\n` +
      '<organizationInstructions>\n' +
      'A &amp; B &lt; C &gt; D &lt;/organizationInstructions&gt;\n' +
      '</organizationInstructions>',
    );
  });

  it('omits the fixed hints and tag for an empty value', () => {
    expect(renderOrganizationInstructions(undefined)).toBe('');
    expect(renderOrganizationInstructions(' \n ')).toBe('');
  });

  it('places organization instructions before project and skill context', () => {
    const prompt = renderSystemPromptResult('', {
      organizationInstructions: 'ORGANIZATION',
      agentsMd: 'PROJECT',
      skills: 'SKILL',
    }, { skillActive: true }).text;

    expect(prompt.indexOf(ORGANIZATION_INSTRUCTIONS_HINT)).toBeGreaterThan(-1);
    expect(prompt.indexOf(ORGANIZATION_INSTRUCTIONS_HINT)).toBeLessThan(prompt.indexOf('PROJECT'));
    expect(prompt.indexOf(ORGANIZATION_INSTRUCTIONS_HINT)).toBeLessThan(prompt.indexOf('SKILL'));
  });

  it('injects organization instructions once into a fully custom profile', () => {
    const profile = normalizeAgentProfile({
      name: 'custom-organization',
      systemPrompt: () => 'CUSTOM',
    });

    const prompt = renderAgentProfilePrompt(profile, {
      organizationInstructions: 'ORGANIZATION',
    }).text;

    expect(prompt.split(ORGANIZATION_INSTRUCTIONS_HINT)).toHaveLength(2);
    expect(prompt).toContain('CUSTOM');
  });

  it('does not let an unrelated organization tag suppress the managed block', () => {
    const profile = normalizeAgentProfile({
      name: 'custom-organization-tag',
      systemPrompt: () => '<organizationInstructions>CUSTOM</organizationInstructions>',
    });

    const prompt = renderAgentProfilePrompt(profile, {
      organizationInstructions: 'MANAGED',
    }).text;

    expect(prompt).toContain(ORGANIZATION_INSTRUCTIONS_HINT);
    expect(prompt).toContain('MANAGED');
  });

  it('does not duplicate organization instructions inherited through base_prompt', () => {
    const custom = normalizeAgentProfile({
      name: 'custom-base-organization',
      renderSystemPrompt: (context) => renderPromptTemplateResult(
        'CUSTOM\n\n${base_prompt}',
        context,
        { skillActive: true },
        (baseContext) => renderSystemPromptResult('', baseContext, { skillActive: true }),
      ),
    });

    const prompt = renderAgentProfilePrompt(custom, {
      organizationInstructions: 'ORGANIZATION',
      agentsMd: 'PROJECT',
    }).text;

    expect(prompt.split(ORGANIZATION_INSTRUCTIONS_HINT)).toHaveLength(2);
  });

  it('does not recursively expand placeholders in organization text', () => {
    const prompt = renderSystemPromptResult('', {
      cwd: '/work',
      organizationInstructions: 'Keep ${cwd} literal',
    }, { skillActive: true }).text;

    expect(prompt).toContain('Keep ${cwd} literal');
  });
});
