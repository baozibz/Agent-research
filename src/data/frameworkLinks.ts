export interface FrameworkLinkInfo {
  repoUrl: string;
  secondaryRepoUrl?: string;
  secondaryRepoLabel?: string;
  docsUrl: string;
  docsLabel: string;
  sourceRepoUrl: string;
}

export interface SourceFileLink {
  label: string;
  url: string;
}

export interface SupplementLink {
  label: string;
  url: string;
}

export const FRAMEWORK_LINKS: Record<string, FrameworkLinkInfo> = {
  opencode: {
    repoUrl: 'https://github.com/anomalyco/opencode',
    docsUrl: 'https://opencode.ai/docs',
    docsLabel: 'OpenCode 官方文档',
    sourceRepoUrl: 'https://github.com/anomalyco/opencode',
  },
  dsh: {
    repoUrl: 'https://github.com/deepseek-ai/deepseek-harness',
    docsUrl: 'https://deepseek-harness.github.io/deepseek-harness/',
    docsLabel: 'DeepSeek Harness 文档',
    sourceRepoUrl: 'https://github.com/deepseek-ai/deepseek-harness',
  },
  pi: {
    repoUrl: 'https://github.com/badlogic/pi-mono',
    secondaryRepoUrl: 'https://github.com/earendil-works/pi',
    secondaryRepoLabel: 'earendil-works/pi',
    docsUrl: 'https://github.com/badlogic/pi-mono/blob/HEAD/packages/coding-agent/README.md',
    docsLabel: 'Pi Coding Agent 文档',
    sourceRepoUrl: 'https://github.com/badlogic/pi-mono',
  },
  openhands: {
    repoUrl: 'https://github.com/All-Hands-AI/OpenHands',
    secondaryRepoUrl: 'https://github.com/OpenHands/software-agent-sdk',
    secondaryRepoLabel: 'OpenHands/software-agent-sdk',
    docsUrl: 'https://docs.all-hands.dev/',
    docsLabel: 'OpenHands 官方文档',
    sourceRepoUrl: 'https://github.com/OpenHands/software-agent-sdk',
  },
  goose: {
    repoUrl: 'https://github.com/aaif-goose/goose',
    docsUrl: 'https://block.github.io/goose/',
    docsLabel: 'Goose 官方文档',
    sourceRepoUrl: 'https://github.com/aaif-goose/goose',
  },
  langgraph: {
    repoUrl: 'https://github.com/langchain-ai/langgraph',
    docsUrl: 'https://langchain-ai.github.io/langgraph/',
    docsLabel: 'LangGraph 官方文档',
    sourceRepoUrl: 'https://github.com/langchain-ai/langgraph',
  },
  crewai: {
    repoUrl: 'https://github.com/crewAIInc/crewAI',
    docsUrl: 'https://docs.crewai.com/',
    docsLabel: 'CrewAI 官方文档',
    sourceRepoUrl: 'https://github.com/crewAIInc/crewAI',
  },
  autogen: {
    repoUrl: 'https://github.com/microsoft/autogen',
    docsUrl: 'https://microsoft.github.io/autogen/',
    docsLabel: 'AutoGen 官方文档',
    sourceRepoUrl: 'https://github.com/microsoft/autogen',
  },
};

export const SUPPLEMENT_LINKS: Record<string, SupplementLink[]> = {
  OpenClaw: [
    { label: 'GitHub', url: 'https://github.com/openclaw/openclaw' },
    { label: '官网', url: 'https://openclaw.ai/' },
  ],
  'Cline / Roo Code': [
    { label: 'Cline', url: 'https://github.com/cline/cline' },
    { label: 'Roo Code', url: 'https://github.com/RooCodeInc/Roo-Code' },
  ],
  'OpenAI Agents SDK / Claude Agent SDK': [
    { label: 'OpenAI Agents', url: 'https://github.com/openai/openai-agents-python' },
    { label: 'Claude Agent SDK', url: 'https://github.com/anthropics/claude-agent-sdk-python' },
  ],
  'Mastra / PydanticAI': [
    { label: 'Mastra', url: 'https://github.com/mastra-ai/mastra' },
    { label: 'PydanticAI', url: 'https://github.com/pydantic/pydantic-ai' },
  ],
};

function stripParentheticalNote(token: string): string {
  return token.replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, '').trim();
}

function buildGithubPathUrl(repoUrl: string, repoPath: string): string {
  const cleaned = repoPath.replace(/^\/+/, '');
  if (!cleaned) return repoUrl;
  const isDirectory = cleaned.endsWith('/') || !cleaned.split('/').pop()?.includes('.');
  const normalized = cleaned.replace(/\/+$/, '');
  const kind = isDirectory ? 'tree' : 'blob';
  return `${repoUrl}/${kind}/HEAD/${normalized}`;
}

export function resolveSourceFileUrl(frameworkId: string, rawToken: string): string {
  const linkInfo = FRAMEWORK_LINKS[frameworkId];
  const baseRepo = linkInfo?.sourceRepoUrl ?? 'https://github.com';
  const token = stripParentheticalNote(rawToken);

  if (token.startsWith('https://')) return token;

  if (token.startsWith('OpenClaw')) {
    return 'https://github.com/openclaw/openclaw';
  }

  switch (frameworkId) {
    case 'opencode': {
      const fullPath = token.startsWith('packages/')
        ? token
        : `packages/core/src/${token}`;
      return buildGithubPathUrl(baseRepo, fullPath);
    }
    case 'dsh': {
      if (token.startsWith('packages/')) {
        return buildGithubPathUrl(baseRepo, token);
      }
      if (token.startsWith('dsh-subagent-')) {
        const subDir = token.replace(/^dsh-/, '');
        return buildGithubPathUrl(baseRepo, `packages/subagent/${subDir}/`);
      }
      if (token.startsWith('dsh-')) {
        return buildGithubPathUrl(baseRepo, 'packages/');
      }
      return buildGithubPathUrl(baseRepo, token);
    }
    case 'pi': {
      if (token.startsWith('packages/')) {
        return buildGithubPathUrl(baseRepo, token);
      }
      const fullPath = `packages/coding-agent/src/core/${token}`;
      return buildGithubPathUrl(baseRepo, fullPath);
    }
    case 'openhands': {
      if (token.startsWith('openhands-sdk/') || token.startsWith('openhands-workspace/')) {
        return buildGithubPathUrl(baseRepo, token);
      }
      if (token.startsWith('openhands/sdk/')) {
        return buildGithubPathUrl(baseRepo, `openhands-sdk/${token}`);
      }
      return buildGithubPathUrl(baseRepo, token);
    }
    case 'goose': {
      if (token.startsWith('crates/')) {
        return buildGithubPathUrl(baseRepo, token);
      }
      if (token.endsWith('recipe.rs')) {
        return buildGithubPathUrl(baseRepo, `crates/goose/src/recipe/${token}`);
      }
      return buildGithubPathUrl(baseRepo, `crates/goose/src/${token}`);
    }
    case 'langgraph': {
      if (token.startsWith('libs/')) {
        return buildGithubPathUrl(baseRepo, token);
      }
      if (token.startsWith('store/')) {
        return buildGithubPathUrl(baseRepo, `libs/checkpoint/langgraph/${token}`);
      }
      if (token === 'main.py') {
        return buildGithubPathUrl(baseRepo, 'libs/langgraph/langgraph/pregel/main.py');
      }
      if (token === 'types.py') {
        return buildGithubPathUrl(baseRepo, 'libs/langgraph/langgraph/types.py');
      }
      if (token.startsWith('pregel/')) {
        return buildGithubPathUrl(baseRepo, `libs/langgraph/langgraph/${token}`);
      }
      return buildGithubPathUrl(baseRepo, `libs/langgraph/langgraph/${token}`);
    }
    case 'crewai': {
      if (token.startsWith('crewai-tools/')) {
        const sub = token.slice('crewai-tools/'.length);
        return buildGithubPathUrl('https://github.com/crewAIInc/crewAI-tools', sub);
      }
      if (token.startsWith('lib/')) {
        return buildGithubPathUrl(baseRepo, token);
      }
      if (token.startsWith('src/')) {
        return buildGithubPathUrl(baseRepo, `lib/crewai/${token}`);
      }
      return buildGithubPathUrl(baseRepo, `lib/crewai/src/crewai/${token}`);
    }
    case 'autogen': {
      if (token.startsWith('python/')) {
        return buildGithubPathUrl(baseRepo, token);
      }
      if (token.startsWith('autogen_core/')) {
        return buildGithubPathUrl(baseRepo, `python/packages/autogen-core/src/${token}`);
      }
      if (token.startsWith('autogen_agentchat/')) {
        return buildGithubPathUrl(baseRepo, `python/packages/autogen-agentchat/src/${token}`);
      }
      if (token.startsWith('autogen_ext/')) {
        return buildGithubPathUrl(baseRepo, `python/packages/autogen-ext/src/${token}`);
      }
      return buildGithubPathUrl(baseRepo, token);
    }
    default:
      return linkInfo?.repoUrl ?? 'https://github.com';
  }
}

export function parseSourceFileLinks(
  frameworkId: string,
  sourceFiles: string
): SourceFileLink[] {
  return sourceFiles
    .split('·')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((token) => ({
      label: token,
      url: resolveSourceFileUrl(frameworkId, token),
    }));
}

export function getFrameworkLinks(frameworkId: string): FrameworkLinkInfo | undefined {
  return FRAMEWORK_LINKS[frameworkId];
}

export function getSupplementLinks(name: string): SupplementLink[] {
  return SUPPLEMENT_LINKS[name] ?? [];
}
