export interface FrameworkLinkInfo {
  repoUrl: string;
  secondaryRepoUrl?: string;
  secondaryRepoLabel?: string;
  docsUrl: string;
  docsLabel: string;
  sourceRepoUrl: string;
  sourceBranch?: string;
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
  mem0: {
    repoUrl: 'https://github.com/mem0ai/mem0',
    docsUrl: 'https://docs.mem0.ai/',
    docsLabel: 'Mem0 官方文档',
    sourceRepoUrl: 'https://github.com/mem0ai/mem0',
  },
  hindsight: {
    repoUrl: 'https://github.com/vectorize-io/hindsight',
    docsUrl: 'https://hindsight.vectorize.io/',
    docsLabel: 'Hindsight 官方文档',
    sourceRepoUrl: 'https://github.com/vectorize-io/hindsight',
  },
  openviking: {
    repoUrl: 'https://github.com/volcengine/OpenViking',
    docsUrl: 'https://www.openviking.ai/',
    docsLabel: 'OpenViking 官方站',
    sourceRepoUrl: 'https://github.com/volcengine/OpenViking',
  },
  lightrag: {
    repoUrl: 'https://github.com/HKUDS/LightRAG',
    docsUrl: 'https://github.com/HKUDS/LightRAG/blob/HEAD/README.md',
    docsLabel: 'LightRAG 文档',
    sourceRepoUrl: 'https://github.com/HKUDS/LightRAG',
  },
  cognee: {
    repoUrl: 'https://github.com/topoteretes/cognee',
    docsUrl: 'https://docs.cognee.ai/',
    docsLabel: 'Cognee 官方文档',
    sourceRepoUrl: 'https://github.com/topoteretes/cognee',
  },
  graphiti: {
    repoUrl: 'https://github.com/getzep/graphiti',
    docsUrl: 'https://help.getzep.com/graphiti/getting-started/welcome',
    docsLabel: 'Graphiti 官方文档',
    sourceRepoUrl: 'https://github.com/getzep/graphiti',
  },
  letta: {
    repoUrl: 'https://github.com/letta-ai/letta-code',
    secondaryRepoUrl: 'https://github.com/letta-ai/letta/tree/archive',
    secondaryRepoLabel: 'letta-ai/letta (V1 Archive)',
    docsUrl: 'https://docs.letta.com/',
    docsLabel: 'Letta 官方文档',
    sourceRepoUrl: 'https://github.com/letta-ai/letta-code',
  },
  memos: {
    repoUrl: 'https://github.com/MemTensor/MemOS',
    docsUrl: 'https://memos-docs.openmem.net/',
    docsLabel: 'MemOS 官方文档',
    sourceRepoUrl: 'https://github.com/MemTensor/MemOS',
  },
};

export const SUPPLEMENT_LINKS: Record<string, SupplementLink[]> = {
  LangMem: [
    { label: 'GitHub', url: 'https://github.com/langchain-ai/langmem' },
    { label: '文档', url: 'https://langchain-ai.github.io/langmem/' },
  ],
  Supermemory: [
    { label: 'GitHub', url: 'https://github.com/supermemoryai/supermemory' },
    { label: '官网', url: 'https://supermemory.ai/' },
  ],
  MemU: [
    { label: 'GitHub', url: 'https://github.com/NevaMind-AI/memU' },
  ],
  Khoj: [
    { label: 'GitHub', url: 'https://github.com/khoj-ai/khoj' },
    { label: '文档', url: 'https://docs.khoj.dev/' },
  ],
  'PostgreSQL (pgvector + Apache AGE)': [
    { label: 'pgvector', url: 'https://github.com/pgvector/pgvector' },
    { label: 'Apache AGE', url: 'https://github.com/apache/age' },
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

export function resolveSourceFileUrl(frameworkId: string, rawToken: string): string {
  const linkInfo = FRAMEWORK_LINKS[frameworkId];
  const baseRepo = linkInfo?.sourceRepoUrl ?? 'https://github.com';
  const token = stripParentheticalNote(rawToken);

  if (token.startsWith('https://')) return token;

  if (frameworkId === 'letta' && token.startsWith('letta/')) {
    return buildGithubPathUrl('https://github.com/letta-ai/letta', token, 'archive');
  }

  return buildGithubPathUrl(baseRepo, token, 'HEAD');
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
