import type { FrameworkLinkInfo, SourceFileLink, SupplementLink } from '../frameworkLinks';

export const AGENT_LINKS: Record<string, FrameworkLinkInfo> = {
  opencode: {
    repoUrl: 'https://github.com/anomalyco/opencode',
    docsUrl: 'https://opencode.ai/docs/',
    docsLabel: 'OpenCode 官方文档',
    sourceRepoUrl: 'https://github.com/anomalyco/opencode',
  },
  dsh: {
    repoUrl: 'https://github.com/deepseek-ai/deepseek-harness',
    docsUrl: 'https://github.com/deepseek-ai/deepseek-harness/blob/HEAD/README.md',
    docsLabel: 'DSH README 与架构文档',
    sourceRepoUrl: 'https://github.com/deepseek-ai/deepseek-harness',
  },
  pi: {
    repoUrl: 'https://github.com/earendil-works/pi',
    docsUrl: 'https://pi.dev/',
    docsLabel: 'Pi 官方站',
    sourceRepoUrl: 'https://github.com/earendil-works/pi',
  },
  codex: {
    repoUrl: 'https://github.com/openai/codex',
    docsUrl: 'https://developers.openai.com/codex/cli/',
    docsLabel: 'Codex CLI 文档',
    sourceRepoUrl: 'https://github.com/openai/codex',
  },
  goose: {
    repoUrl: 'https://github.com/aaif-goose/goose',
    docsUrl: 'https://block.github.io/goose/',
    docsLabel: 'Goose 官方文档',
    sourceRepoUrl: 'https://github.com/aaif-goose/goose',
  },
  cline: {
    repoUrl: 'https://github.com/cline/cline',
    docsUrl: 'https://docs.cline.bot/',
    docsLabel: 'Cline 官方文档',
    sourceRepoUrl: 'https://github.com/cline/cline',
  },
  openhands: {
    repoUrl: 'https://github.com/OpenHands/software-agent-sdk',
    secondaryRepoUrl: 'https://github.com/OpenHands/OpenHands',
    secondaryRepoLabel: 'OpenHands/OpenHands (App)',
    docsUrl: 'https://docs.openhands.dev/',
    docsLabel: 'OpenHands 官方文档',
    sourceRepoUrl: 'https://github.com/OpenHands/software-agent-sdk',
  },
  langgraph: {
    repoUrl: 'https://github.com/langchain-ai/langgraph',
    docsUrl: 'https://langchain-ai.github.io/langgraph/',
    docsLabel: 'LangGraph 官方文档',
    sourceRepoUrl: 'https://github.com/langchain-ai/langgraph',
  },
};

export const AGENT_SUPPLEMENT_LINKS: Record<string, SupplementLink[]> = {
  'Claude Code / Agent SDK': [
    { label: 'GitHub', url: 'https://github.com/anthropics/claude-code' },
    { label: '文档', url: 'https://docs.anthropic.com/en/docs/claude-code/overview' },
  ],
  Aider: [
    { label: 'GitHub', url: 'https://github.com/Aider-AI/aider' },
    { label: '文档', url: 'https://aider.chat/docs/' },
  ],
  'OpenAI Agents SDK': [
    { label: 'GitHub', url: 'https://github.com/openai/openai-agents-python' },
    { label: '文档', url: 'https://openai.github.io/openai-agents-python/' },
  ],
  CrewAI: [
    { label: 'GitHub', url: 'https://github.com/crewAIInc/crewAI' },
    { label: '文档', url: 'https://docs.crewai.com/' },
  ],
  AutoGen: [
    { label: 'GitHub', url: 'https://github.com/microsoft/autogen' },
    { label: '文档', url: 'https://microsoft.github.io/autogen/stable/' },
  ],
};

function stripParentheticalNote(token: string): string {
  return token.replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, '').trim();
}

function buildGithubPathUrl(repoUrl: string, repoPath: string, branch = 'HEAD'): string {
  const cleaned = repoPath.replace(/^\/+/, '');
  if (!cleaned) return repoUrl;
  const isDirectory = cleaned.endsWith('/') || !cleaned.split('/').pop()?.includes('.');
  const normalized = cleaned.replace(/\/+$/, '');
  const kind = isDirectory ? 'tree' : 'blob';
  return `${repoUrl}/${kind}/${branch}/${normalized}`;
}

export function resolveAgentSourceFileUrl(frameworkId: string, rawToken: string): string {
  const linkInfo = AGENT_LINKS[frameworkId];
  const baseRepo = linkInfo?.sourceRepoUrl ?? 'https://github.com';
  const token = stripParentheticalNote(rawToken);
  if (token.startsWith('https://')) return token;
  return buildGithubPathUrl(baseRepo, token, 'HEAD');
}

export function parseAgentSourceFileLinks(
  frameworkId: string,
  sourceFiles: string
): SourceFileLink[] {
  return sourceFiles
    .split('·')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((token) => ({
      label: token,
      url: resolveAgentSourceFileUrl(frameworkId, token),
    }));
}

export function getAgentLinks(frameworkId: string): FrameworkLinkInfo | undefined {
  return AGENT_LINKS[frameworkId];
}

export function getAgentSupplementLinks(name: string): SupplementLink[] {
  return AGENT_SUPPLEMENT_LINKS[name] ?? [];
}
