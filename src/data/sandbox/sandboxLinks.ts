import type { FrameworkLinkInfo, SourceFileLink, SupplementLink } from '../frameworkLinks';

export const SANDBOX_LINKS: Record<string, FrameworkLinkInfo> = {
  firecracker: {
    repoUrl: 'https://github.com/firecracker-microvm/firecracker',
    docsUrl: 'https://firecracker-microvm.github.io/',
    docsLabel: 'Firecracker 官方文档',
    sourceRepoUrl: 'https://github.com/firecracker-microvm/firecracker',
  },
  gvisor: {
    repoUrl: 'https://github.com/gvisor/gvisor',
    docsUrl: 'https://gvisor.dev/docs/',
    docsLabel: 'gVisor 官方文档',
    sourceRepoUrl: 'https://github.com/gvisor/gvisor',
  },
  kata: {
    repoUrl: 'https://github.com/kata-containers/kata-containers',
    docsUrl: 'https://github.com/kata-containers/kata-containers/tree/HEAD/docs',
    docsLabel: 'Kata Containers 官方文档',
    sourceRepoUrl: 'https://github.com/kata-containers/kata-containers',
  },
  libkrun: {
    repoUrl: 'https://github.com/libkrun/libkrun',
    docsUrl: 'https://github.com/libkrun/libkrun/blob/HEAD/README.md',
    docsLabel: 'libkrun README 与 C ABI 文档',
    sourceRepoUrl: 'https://github.com/libkrun/libkrun',
  },
  e2b: {
    repoUrl: 'https://github.com/e2b-dev/e2b',
    secondaryRepoUrl: 'https://github.com/e2b-dev/runtime',
    secondaryRepoLabel: 'e2b-dev/runtime (基础设施控制面)',
    docsUrl: 'https://e2b.dev/docs',
    docsLabel: 'E2B 官方文档',
    sourceRepoUrl: 'https://github.com/e2b-dev/runtime',
  },
  opensandbox: {
    repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
    docsUrl: 'https://github.com/opensandbox-group/OpenSandbox/tree/HEAD/docs',
    docsLabel: 'OpenSandbox 架构文档与 OSEP 规范',
    sourceRepoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  },
  microsandbox: {
    repoUrl: 'https://github.com/superradcompany/microsandbox',
    docsUrl: 'https://microsandbox.dev/',
    docsLabel: 'microsandbox 官方站与文档',
    sourceRepoUrl: 'https://github.com/superradcompany/microsandbox',
  },
  'k8s-agent-sandbox': {
    repoUrl: 'https://github.com/kubernetes-sigs/agent-sandbox',
    docsUrl: 'https://github.com/kubernetes-sigs/agent-sandbox/tree/HEAD/docs',
    docsLabel: 'K8s Agent Sandbox CRD 文档',
    sourceRepoUrl: 'https://github.com/kubernetes-sigs/agent-sandbox',
  },
};

export const SANDBOX_SUPPLEMENT_LINKS: Record<string, SupplementLink[]> = {
  Daytona: [
    { label: 'GitHub', url: 'https://github.com/daytonaio/daytona' },
    { label: '文档', url: 'https://www.daytona.io/docs' },
  ],
  'Cloudflare Sandbox SDK': [
    { label: 'GitHub', url: 'https://github.com/cloudflare/sandbox-sdk' },
    { label: '文档', url: 'https://developers.cloudflare.com/sandbox/' },
  ],
  Bubblewrap: [
    { label: 'GitHub', url: 'https://github.com/containers/bubblewrap' },
  ],
  'Modal Sandbox': [
    { label: '文档', url: 'https://modal.com/docs/guide/sandbox' },
    { label: 'SDK 仓库', url: 'https://github.com/modal-labs/modal-client' },
  ],
  'Wasmtime (WASI 0.2)': [
    { label: 'GitHub', url: 'https://github.com/bytecodealliance/wasmtime' },
    { label: '文档', url: 'https://docs.wasmtime.dev/' },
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

export function resolveSandboxSourceFileUrl(frameworkId: string, rawToken: string): string {
  const linkInfo = SANDBOX_LINKS[frameworkId];
  const baseRepo = linkInfo?.sourceRepoUrl ?? 'https://github.com';
  const token = stripParentheticalNote(rawToken);
  if (token.startsWith('https://')) return token;

  // e2b SDK files live under e2b-dev/e2b when prefixed with "e2b-sdk:"
  if (frameworkId === 'e2b' && token.startsWith('e2b-sdk:')) {
    const sdkPath = token.replace(/^e2b-sdk:/, '').trim();
    return buildGithubPathUrl('https://github.com/e2b-dev/e2b', sdkPath, 'HEAD');
  }
  return buildGithubPathUrl(baseRepo, token, 'HEAD');
}

export function parseSandboxSourceFileLinks(
  frameworkId: string,
  sourceFiles: string
): SourceFileLink[] {
  return sourceFiles
    .split('·')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((token) => ({
      label: token.replace(/^e2b-sdk:/, '').trim(),
      url: resolveSandboxSourceFileUrl(frameworkId, token),
    }));
}

export function getSandboxLinks(frameworkId: string): FrameworkLinkInfo | undefined {
  return SANDBOX_LINKS[frameworkId];
}

export function getSandboxSupplementLinks(name: string): SupplementLink[] {
  return SANDBOX_SUPPLEMENT_LINKS[name] ?? [];
}
