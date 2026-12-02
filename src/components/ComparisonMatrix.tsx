import { Search, ArrowUpRight, RotateCcw, ExternalLink } from 'lucide-react';
import type { MemoryFramework, TaskProfile } from '../data/frameworks';
import type { AgentFramework, AgentTaskProfile } from '../data/agent/agentFrameworks';
import type { SandboxFramework, SandboxTaskProfile } from '../data/sandbox/sandboxFrameworks';
import { getFrameworkLinks } from '../data/frameworkLinks';
import { getAgentLinks } from '../data/agent/agentLinks';
import { getSandboxLinks } from '../data/sandbox/sandboxLinks';
import type {
  AgentCategoryFilter,
  AgentCompatibilityResult,
  AgentMatrixViewMode,
  CategoryFilter,
  FrameworkCompatibilityResult,
  MatrixViewMode,
  ReportTrack,
  SandboxCategoryFilter,
  SandboxCompatibilityResult,
  SandboxMatrixViewMode,
  SortField,
} from '../utils/reportLogic';
import { TaskCompatibilityDashboard } from './TaskCompatibilityDashboard';

interface ComparisonMatrixProps {
  track: ReportTrack;
  frameworks: (MemoryFramework | AgentFramework | SandboxFramework)[];
  categoryFilter: CategoryFilter | AgentCategoryFilter | SandboxCategoryFilter;
  onCategoryChange: (cat: string) => void;
  viewMode: MatrixViewMode | AgentMatrixViewMode | SandboxMatrixViewMode;
  onViewModeChange: (mode: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortBy: SortField;
  onSortChange: (s: SortField) => void;
  onSelectFramework: (id: string) => void;
  onResetFilters: () => void;
  tasks: (TaskProfile | AgentTaskProfile | SandboxTaskProfile)[];
  selectedTaskIds: string[];
  onToggleTask: (taskId: string) => void;
  onSetTasks: (taskIds: string[]) => void;
  onClearTasks: () => void;
  compatibilityResults: (
    | FrameworkCompatibilityResult
    | AgentCompatibilityResult
    | SandboxCompatibilityResult
  )[];
  compatibilityMap: Record<
    string,
    FrameworkCompatibilityResult | AgentCompatibilityResult | SandboxCompatibilityResult
  >;
}

function getRowHighlightClass(
  fit?: FrameworkCompatibilityResult | AgentCompatibilityResult | SandboxCompatibilityResult
): string {
  if (!fit) return 'align-top transition-colors hover:bg-[#FBF9F5]';
  if (fit.tier === 'best') {
    return 'align-top bg-[#EFF6FF]/80 transition-colors hover:bg-[#DBEAFE]/70';
  }
  if (fit.tier === 'good') {
    return 'align-top bg-[#FFFFFF] transition-colors hover:bg-[#FBF9F5]';
  }
  return 'align-top bg-[#FFFFFF] opacity-60 transition-opacity hover:opacity-95';
}

function CompatibilityInlineNote({
  fit,
}: {
  fit?: FrameworkCompatibilityResult | AgentCompatibilityResult | SandboxCompatibilityResult;
}) {
  if (!fit) return null;
  const colorClass =
    fit.tier === 'best'
      ? 'text-[#1E3A8A] font-semibold'
      : fit.tier === 'good'
        ? 'text-[#14532D] font-medium'
        : 'text-[#78716C]';

  return (
    <div className={`mt-1 text-[11px] font-mono-tabular ${colorClass}`}>
      {fit.tierLabel} · {fit.score}%
    </div>
  );
}

const MEMORY_VIEW_TABS: { key: MatrixViewMode; label: string }[] = [
  { key: 'overview', label: '核心机制总览' },
  { key: 'storage', label: '存储引擎 (PG/Neo4j)' },
  { key: 'ingestion', label: '写入与冲突演化' },
  { key: 'retrieval', label: '检索与巩固预算' },
  { key: 'ecosystem', label: '生态与 DX' },
];

const AGENT_VIEW_TABS: { key: AgentMatrixViewMode; label: string }[] = [
  { key: 'overview', label: '核心机制总览' },
  { key: 'sandbox', label: '沙箱与权限模型' },
  { key: 'scheduling', label: '调度与上下文记忆' },
  { key: 'multi_agent', label: '多智能体与扩展' },
  { key: 'ecosystem', label: '生态与 DX' },
];

const SANDBOX_VIEW_TABS: { key: SandboxMatrixViewMode; label: string }[] = [
  { key: 'overview', label: '核心机制总览' },
  { key: 'isolation', label: '隔离边界与权限' },
  { key: 'snapshot', label: '冷启快照与文件' },
  { key: 'network', label: '网络凭据与执行' },
  { key: 'ecosystem', label: '生态与 DX' },
];

export function ComparisonMatrix({
  track,
  frameworks,
  categoryFilter,
  onCategoryChange,
  viewMode,
  onViewModeChange,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  onSelectFramework,
  onResetFilters,
  tasks,
  selectedTaskIds,
  onToggleTask,
  onSetTasks,
  onClearTasks,
  compatibilityResults,
  compatibilityMap,
}: ComparisonMatrixProps) {
  const isMemory = track === 'memory';
  const isAgent = track === 'agent';
  const viewTabs = isMemory ? MEMORY_VIEW_TABS : isAgent ? AGENT_VIEW_TABS : SANDBOX_VIEW_TABS;
  const activeTaskNames = tasks
    .filter((t) => selectedTaskIds.includes(t.id))
    .map((t) => t.label);
  const bestMatches = compatibilityResults.filter((r) => r.tier === 'best');

  const getLinks = (id: string) =>
    isMemory ? getFrameworkLinks(id) : isAgent ? getAgentLinks(id) : getSandboxLinks(id);

  return (
    <section id="matrix" className="scroll-mt-20 border-b border-[#E5DFD3] py-14">
      <div className="mx-auto max-w-[1400px] px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1C1917] sm:text-3xl">
              {isMemory
                ? '01. 八大记忆系统全景对比矩阵'
                : isAgent
                  ? '01. 八大开源 Agent 框架全景对比矩阵'
                  : '01. 八大业界 AI 沙箱与隔离引擎全景对比矩阵'}
            </h2>
            <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-[#57534E]">
              {isMemory
                ? '按架构阵营筛选或切换五大专题视角，系统对比八大开源记忆系统在认知分层、PostgreSQL vs Neo4j 存储适配、冲突演化、混合召回与开发体验上的差异。'
                : isAgent
                  ? '按技术阵营筛选或切换五大专题视角，系统对比八大开源 Agent 框架在沙箱隔离、权限审批、定时调度、上下文记忆、多智能体协同与开发体验上的差异。'
                  : '按层次阵营筛选或切换五大专题视角，系统对比八大开源沙箱项目在内核隔离、UFFD/WarmPool 快照、NBD/Virtio-fs 持久化、Credential Vault 出站代理与守护协议上的差异。'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="对比表格视图切换"
              className="inline-flex flex-wrap rounded-md border border-[#E5DFD3] bg-[#F3EFE7] p-1"
            >
              {viewTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={viewMode === tab.key}
                  onClick={() => onViewModeChange(tab.key)}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === tab.key
                      ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_316px] xl:items-start 2xl:grid-cols-[minmax(0,1fr)_344px]">
          <div className="min-w-0">
            <div className="flex flex-col gap-3 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1 rounded-md bg-[#F3EFE7] p-1">
                <button
                  type="button"
                  onClick={() => onCategoryChange('all')}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === 'all'
                      ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {isMemory ? '全部系统' : isAgent ? '全部框架' : '全部沙箱'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onCategoryChange(
                      isMemory
                        ? 'pg-vector-fs'
                        : isAgent
                          ? 'cli-harness'
                          : 'isolation-kernel'
                    )
                  }
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter ===
                    (isMemory
                      ? 'pg-vector-fs'
                      : isAgent
                        ? 'cli-harness'
                        : 'isolation-kernel')
                      ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {isMemory
                    ? 'PG / 向量 / FS'
                    : isAgent
                      ? 'CLI / 微内核 Harness'
                      : '虚拟化与内核底座'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onCategoryChange(
                      isMemory
                        ? 'graph-temporal-os'
                        : isAgent
                          ? 'bus-container-graph'
                          : 'agent-platform'
                    )
                  }
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter ===
                    (isMemory
                      ? 'graph-temporal-os'
                      : isAgent
                        ? 'bus-container-graph'
                        : 'agent-platform')
                      ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {isMemory
                    ? '图谱 / 双时态 / OS'
                    : isAgent
                      ? '总线 / IDE / 容器 / 图'
                      : 'Agent 编排平台'}
                </button>
              </div>

              <div className="flex flex-1 flex-wrap items-center justify-end gap-3">
                <div className="relative min-w-[200px] flex-1 sm:max-w-[240px]">
                  <label htmlFor="framework-search" className="sr-only">
                    {isMemory
                      ? '搜索记忆系统、pgvector、Neo4j 或源码关键字'
                      : isAgent
                        ? '搜索 Agent 框架、bwrap、Worktree、Cordis 或源码关键字'
                        : '搜索沙箱引擎、UFFD、Credential Vault、WarmPool 或源码关键字'}
                  </label>
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]"
                    aria-hidden="true"
                  />
                  <input
                    id="framework-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={
                      isMemory
                        ? '搜索 pgvector、Apache AGE、Neo4j、MemFS...'
                        : isAgent
                          ? '搜索 bwrap、Seatbelt、Cordis、interrupt...'
                          : '搜索 UFFD、Credential Vault、WarmPool、libkrun...'
                    }
                    className="w-full rounded-md border border-[#E5DFD3] bg-[#FBF9F5] py-1.5 pr-3 pl-8 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="framework-sort" className="text-xs text-[#57534E] whitespace-nowrap">
                    排序：
                  </label>
                  <select
                    id="framework-sort"
                    value={sortBy}
                    onChange={(e) => onSortChange(e.target.value as SortField)}
                    className="rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                  >
                    <option value="default">调研默认顺序</option>
                    <option value="taskFit" disabled={selectedTaskIds.length === 0}>
                      按工作负载契合度
                    </option>
                    <option value="stars">按 GitHub 社区热度</option>
                    <option value="retrieval">
                      {isMemory
                        ? '按检索与时序能力'
                        : isAgent
                          ? '按沙箱与权限能力'
                          : '按隔离与冷启能力'}
                    </option>
                    <option value="dx">按开发体验 (DX)</option>
                  </select>
                </div>
              </div>
            </div>

            {selectedTaskIds.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#BFDBFE] bg-[#EFF6FF]/65 px-3.5 py-2 text-xs text-[#1E3A8A]">
                <div>
                  <span className="font-semibold">负载高亮已激活：</span>
                  <span>{activeTaskNames.join(' + ')}</span>
                  <span className="mx-1.5 text-[#93C5FD]" aria-hidden="true">
                    ·
                  </span>
                  <span>
                    最适合：{bestMatches.map((m) => m.framework.shortName).join('、')}
                  </span>
                </div>
                {sortBy !== 'taskFit' && (
                  <button
                    type="button"
                    onClick={() => onSortChange('taskFit')}
                    className="font-medium underline underline-offset-2 hover:text-[#172554] whitespace-nowrap cursor-pointer"
                  >
                    按契合度置顶
                  </button>
                )}
              </div>
            )}

            {frameworks.length === 0 ? (
              <div className="mt-4 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] px-6 py-12 text-center">
                <p className="text-sm font-medium text-[#1C1917]">
                  未找到匹配 “{searchQuery}” 的
                  {isMemory ? '记忆系统' : isAgent ? 'Agent 框架' : '沙箱引擎'}记录
                </p>
                <p className="mt-1 text-xs text-[#57534E]">
                  {isMemory
                    ? '请尝试更换关键词（如 Hindsight、Apache AGE、valid_at、L0、KVCacheMemory、MemFS）或清空筛选条件。'
                    : isAgent
                      ? '请尝试更换关键词（如 bwrap、Cordis、Steering、ExecPolicy、Shadow Git、Pregel）或清空筛选条件。'
                      : '请尝试更换关键词（如 UFFD、Credential Vault、WarmPool、gVisor、libkrun、NBD）或清空筛选条件。'}
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F3EFE7] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>重置筛选条件</span>
                </button>
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto rounded-lg border border-[#E5DFD3] bg-[#FFFFFF]">
                {isMemory ? (
                  <>
                    {viewMode === 'overview' && (
                      <table className="w-full min-w-[780px] xl:min-w-0 table-fixed border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                            <th className="w-[16%] px-3 py-3 font-semibold">记忆系统与仓库</th>
                            <th className="w-[16%] px-2.5 py-3 font-semibold">分层抽象模型</th>
                            <th className="w-[15%] px-2.5 py-3 font-semibold">主推存储引擎</th>
                            <th className="w-[15%] px-2.5 py-3 font-semibold">写入抽取与消歧</th>
                            <th className="w-[15%] px-2.5 py-3 font-semibold">冲突与时序演进</th>
                            <th className="w-[14%] px-2.5 py-3 font-semibold">召回与多体隔离</th>
                            <th className="w-[9%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">详情</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {(frameworks as MemoryFramework[]).map((fw) => {
                            const fit =
                              selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                            const links = getLinks(fw.id);
                            return (
                              <tr
                                key={fw.id}
                                data-compatibility-tier={fit?.tier ?? 'none'}
                                className={getRowHighlightClass(fit)}
                              >
                                <td className="px-3 py-3 break-words">
                                  <div className="flex items-center gap-1 font-semibold text-[#1C1917]">
                                    {links ? (
                                      <a
                                        href={links.repoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={`打开 ${fw.repo} GitHub 仓库`}
                                        className="inline-flex items-center gap-1 hover:text-[#1E3A8A] hover:underline underline-offset-2"
                                      >
                                        <span>{fw.shortName}</span>
                                        <ExternalLink className="h-3 w-3 shrink-0 text-[#78716C]" aria-hidden="true" />
                                      </a>
                                    ) : (
                                      <span>{fw.shortName}</span>
                                    )}
                                  </div>
                                  <div className="mt-0.5 text-[11px] text-[#57534E]">
                                    {fw.categoryLabel} · {fw.starTier}
                                  </div>
                                  {links && (
                                    <div className="mt-0.5 text-[10.5px] text-[#1E3A8A]">
                                      <a
                                        href={links.docsUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="hover:underline underline-offset-2"
                                      >
                                        官方文档 ↗
                                      </a>
                                    </div>
                                  )}
                                  <CompatibilityInlineNote fit={fit} />
                                </td>
                                <td className="px-2.5 py-3 text-[#44403C] break-words">
                                  <div className="font-medium text-[#1C1917]">{fw.capabilities.memoryModel.level}</div>
                                  <div className="mt-0.5 leading-snug">{fw.capabilities.memoryModel.summary}</div>
                                </td>
                                <td className="px-2.5 py-3 leading-snug text-[#44403C] break-words">
                                  {fw.storageProfile.primaryEngine}
                                </td>
                                <td className="px-2.5 py-3 leading-snug text-[#44403C] break-words">
                                  {fw.capabilities.ingestion.summary}
                                </td>
                                <td className="px-2.5 py-3 leading-snug text-[#44403C] break-words">
                                  {fw.capabilities.temporalAndConflict.summary}
                                </td>
                                <td className="px-2.5 py-3 leading-snug text-[#44403C] break-words">
                                  {fw.capabilities.retrieval.summary}
                                </td>
                                <td className="px-2.5 py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onSelectFramework(fw.id);
                                      document.getElementById('deep-dive')?.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                    className="inline-flex items-center gap-0.5 rounded border border-[#E5DFD3] px-2 py-1 text-[11px] font-medium text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    <span>剖析</span>
                                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}

                    {viewMode === 'storage' && (
                      <table className="w-full min-w-[820px] xl:min-w-0 table-fixed border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                            <th className="w-[15%] px-3.5 py-3 font-semibold">系统</th>
                            <th className="w-[27%] px-3 py-3 font-semibold">PostgreSQL (pgvector / CTE / AGE) 适配</th>
                            <th className="w-[26%] px-3 py-3 font-semibold">Neo4j / FalkorDB / Kuzu 图引擎适配</th>
                            <th className="w-[24%] px-3 py-3 font-semibold">向量引擎与文件系统存储</th>
                            <th className="w-[8%] px-3 py-3 text-right font-semibold whitespace-nowrap">存储弹性</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {(frameworks as MemoryFramework[]).map((fw) => {
                            const fit =
                              selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                            return (
                              <tr
                                key={fw.id}
                                data-compatibility-tier={fit?.tier ?? 'none'}
                                className={getRowHighlightClass(fit)}
                              >
                                <td className="px-3.5 py-3.5 font-semibold text-[#1C1917] break-words">
                                  <div>{fw.shortName}</div>
                                  <div className="mt-0.5 text-[10.5px] font-normal text-[#57534E]">
                                    {fw.storageProfile.deploymentFootprint}
                                  </div>
                                  <CompatibilityInlineNote fit={fit} />
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.storageProfile.pgSupport}
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.storageProfile.neo4jSupport}
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.storageProfile.vectorAndFsSupport}
                                </td>
                                <td className="px-3 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.storageFlex}/5
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}

                    {viewMode === 'ingestion' && (
                      <table className="w-full min-w-[820px] xl:min-w-0 table-fixed border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                            <th className="w-[14%] px-3.5 py-3 font-semibold">系统</th>
                            <th className="w-[37%] px-3 py-3 font-semibold">写入抽取与实体消歧管线</th>
                            <th className="w-[37%] px-3 py-3 font-semibold">新旧冲突消解与双时态演进机制</th>
                            <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">抽取</th>
                            <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">时序</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {(frameworks as MemoryFramework[]).map((fw) => {
                            const fit =
                              selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                            return (
                              <tr
                                key={fw.id}
                                data-compatibility-tier={fit?.tier ?? 'none'}
                                className={getRowHighlightClass(fit)}
                              >
                                <td className="px-3.5 py-3.5 font-semibold text-[#1C1917] break-words">
                                  <div>{fw.shortName}</div>
                                  <CompatibilityInlineNote fit={fit} />
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.extractionPipeline}
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.conflictAndTemporal}
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.extraction}/5
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.temporal}/5
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}

                    {viewMode === 'retrieval' && (
                      <table className="w-full min-w-[820px] xl:min-w-0 table-fixed border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                            <th className="w-[14%] px-3.5 py-3 font-semibold">系统</th>
                            <th className="w-[27%] px-3 py-3 font-semibold">多路混合召回、图扩散与重排</th>
                            <th className="w-[24%] px-3 py-3 font-semibold">异步巩固归纳、衰减与遗忘机制</th>
                            <th className="w-[23%] px-3 py-3 font-semibold">隔离边界与服务协议</th>
                            <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">检索</th>
                            <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">省流</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {(frameworks as MemoryFramework[]).map((fw) => {
                            const fit =
                              selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                            return (
                              <tr
                                key={fw.id}
                                data-compatibility-tier={fit?.tier ?? 'none'}
                                className={getRowHighlightClass(fit)}
                              >
                                <td className="px-3.5 py-3.5 font-semibold text-[#1C1917] break-words">
                                  <div>{fw.shortName}</div>
                                  <CompatibilityInlineNote fit={fit} />
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.retrievalAndReranking}
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.consolidationAndDecay}
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.isolationAndMultiAgent}
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.retrieval}/5
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.contextEfficiency}/5
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </>
                ) : isAgent ? (
                  <>
                    {viewMode === 'overview' && (
                      <table className="w-full min-w-[780px] xl:min-w-0 table-fixed border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                            <th className="w-[16%] px-3 py-3 font-semibold">框架与仓库</th>
                            <th className="w-[16%] px-2.5 py-3 font-semibold">执行沙箱隔离</th>
                            <th className="w-[15%] px-2.5 py-3 font-semibold">权限审批网关</th>
                            <th className="w-[15%] px-2.5 py-3 font-semibold">任务调度与主循环</th>
                            <th className="w-[15%] px-2.5 py-3 font-semibold">上下文与记忆压缩</th>
                            <th className="w-[14%] px-2.5 py-3 font-semibold">多智能体协同</th>
                            <th className="w-[9%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">详情</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {(frameworks as AgentFramework[]).map((fw) => {
                            const fit =
                              selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                            const links = getLinks(fw.id);
                            return (
                              <tr
                                key={fw.id}
                                data-compatibility-tier={fit?.tier ?? 'none'}
                                className={getRowHighlightClass(fit)}
                              >
                                <td className="px-3 py-3 break-words">
                                  <div className="flex items-center gap-1 font-semibold text-[#1C1917]">
                                    {links ? (
                                      <a
                                        href={links.repoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={`打开 ${fw.repo} GitHub 仓库`}
                                        className="inline-flex items-center gap-1 hover:text-[#1E3A8A] hover:underline underline-offset-2"
                                      >
                                        <span>{fw.shortName}</span>
                                        <ExternalLink className="h-3 w-3 shrink-0 text-[#78716C]" aria-hidden="true" />
                                      </a>
                                    ) : (
                                      <span>{fw.shortName}</span>
                                    )}
                                  </div>
                                  <div className="mt-0.5 text-[11px] text-[#57534E]">
                                    {fw.language} · {fw.starTier}
                                  </div>
                                  {links && (
                                    <div className="mt-0.5 text-[10.5px] text-[#1E3A8A]">
                                      <a
                                        href={links.docsUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="hover:underline underline-offset-2"
                                      >
                                        官方文档 ↗
                                      </a>
                                    </div>
                                  )}
                                  <CompatibilityInlineNote fit={fit} />
                                </td>
                                <td className="px-2.5 py-3 text-[#44403C] break-words">
                                  <div className="font-medium text-[#1C1917]">{fw.capabilities.sandbox.level}</div>
                                  <div className="mt-0.5 leading-snug">{fw.capabilities.sandbox.summary}</div>
                                </td>
                                <td className="px-2.5 py-3 leading-snug text-[#44403C] break-words">
                                  {fw.capabilities.permission.summary}
                                </td>
                                <td className="px-2.5 py-3 leading-snug text-[#44403C] break-words">
                                  {fw.capabilities.scheduling.summary}
                                </td>
                                <td className="px-2.5 py-3 leading-snug text-[#44403C] break-words">
                                  {fw.capabilities.memory.summary}
                                </td>
                                <td className="px-2.5 py-3 leading-snug text-[#44403C] break-words">
                                  {fw.capabilities.multiAgent.summary}
                                </td>
                                <td className="px-2.5 py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onSelectFramework(fw.id);
                                      document.getElementById('deep-dive')?.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                    className="inline-flex items-center gap-0.5 rounded border border-[#E5DFD3] px-2 py-1 text-[11px] font-medium text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    <span>剖析</span>
                                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}

                    {viewMode === 'sandbox' && (
                      <table className="w-full min-w-[820px] xl:min-w-0 table-fixed border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                            <th className="w-[14%] px-3.5 py-3 font-semibold">框架</th>
                            <th className="w-[37%] px-3 py-3 font-semibold">执行沙箱与隔离深度</th>
                            <th className="w-[37%] px-3 py-3 font-semibold">权限审批、AST 防注入与越界拦截</th>
                            <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">沙箱</th>
                            <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">权限</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {(frameworks as AgentFramework[]).map((fw) => {
                            const fit =
                              selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                            return (
                              <tr
                                key={fw.id}
                                data-compatibility-tier={fit?.tier ?? 'none'}
                                className={getRowHighlightClass(fit)}
                              >
                                <td className="px-3.5 py-3.5 font-semibold text-[#1C1917] break-words">
                                  <div>{fw.shortName}</div>
                                  <div className="mt-0.5 text-[10.5px] font-normal text-[#57534E]">
                                    {fw.runtimeProfile.deploymentFootprint}
                                  </div>
                                  <CompatibilityInlineNote fit={fit} />
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.sandboxArchitecture}
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.permissionPipeline}
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.sandbox}/5
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.permission}/5
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}

                    {viewMode === 'scheduling' && (
                      <table className="w-full min-w-[820px] xl:min-w-0 table-fixed border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                            <th className="w-[14%] px-3.5 py-3 font-semibold">框架</th>
                            <th className="w-[37%] px-3 py-3 font-semibold">主循环、Cron 调度与打断机制</th>
                            <th className="w-[37%] px-3 py-3 font-semibold">上下文压缩 (Compaction) 与会话记忆</th>
                            <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">调度</th>
                            <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">记忆</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {(frameworks as AgentFramework[]).map((fw) => {
                            const fit =
                              selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                            return (
                              <tr
                                key={fw.id}
                                data-compatibility-tier={fit?.tier ?? 'none'}
                                className={getRowHighlightClass(fit)}
                              >
                                <td className="px-3.5 py-3.5 font-semibold text-[#1C1917] break-words">
                                  <div>{fw.shortName}</div>
                                  <CompatibilityInlineNote fit={fit} />
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.taskScheduling}
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.contextAndMemory}
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.scheduling}/5
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.memory}/5
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}

                    {viewMode === 'multi_agent' && (
                      <table className="w-full min-w-[820px] xl:min-w-0 table-fixed border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                            <th className="w-[14%] px-3.5 py-3 font-semibold">框架</th>
                            <th className="w-[29%] px-3 py-3 font-semibold">多智能体拓扑与子代理治理</th>
                            <th className="w-[26%] px-3 py-3 font-semibold">插件扩展机制与 MCP/ACP 协议</th>
                            <th className="w-[23%] px-3 py-3 font-semibold">可观测性与恢复保障</th>
                            <th className="w-[8%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">多代理</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {(frameworks as AgentFramework[]).map((fw) => {
                            const fit =
                              selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                            return (
                              <tr
                                key={fw.id}
                                data-compatibility-tier={fit?.tier ?? 'none'}
                                className={getRowHighlightClass(fit)}
                              >
                                <td className="px-3.5 py-3.5 font-semibold text-[#1C1917] break-words">
                                  <div>{fw.shortName}</div>
                                  <CompatibilityInlineNote fit={fit} />
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.multiAgentTopology}
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.extensibilityAndProtocol}
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.observabilityAndRecovery}
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.multiAgent}/5
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </>
                ) : (
                  <>
                    {viewMode === 'overview' && (
                      <table className="w-full min-w-[780px] xl:min-w-0 table-fixed border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                            <th className="w-[16%] px-3 py-3 font-semibold">沙箱项目与仓库</th>
                            <th className="w-[16%] px-2.5 py-3 font-semibold">内核与硬件隔离</th>
                            <th className="w-[15%] px-2.5 py-3 font-semibold">冷启动与快照克隆</th>
                            <th className="w-[15%] px-2.5 py-3 font-semibold">文件系统与 CoW</th>
                            <th className="w-[15%] px-2.5 py-3 font-semibold">出站网络与凭据代理</th>
                            <th className="w-[14%] px-2.5 py-3 font-semibold">守护进程与控制面</th>
                            <th className="w-[9%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">详情</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {(frameworks as SandboxFramework[]).map((fw) => {
                            const fit =
                              selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                            const links = getLinks(fw.id);
                            return (
                              <tr
                                key={fw.id}
                                data-compatibility-tier={fit?.tier ?? 'none'}
                                className={getRowHighlightClass(fit)}
                              >
                                <td className="px-3 py-3 break-words">
                                  <div className="flex items-center gap-1 font-semibold text-[#1C1917]">
                                    {links ? (
                                      <a
                                        href={links.repoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={`打开 ${fw.repo} GitHub 仓库`}
                                        className="inline-flex items-center gap-1 hover:text-[#1E3A8A] hover:underline underline-offset-2"
                                      >
                                        <span>{fw.shortName}</span>
                                        <ExternalLink className="h-3 w-3 shrink-0 text-[#78716C]" aria-hidden="true" />
                                      </a>
                                    ) : (
                                      <span>{fw.shortName}</span>
                                    )}
                                  </div>
                                  <div className="mt-0.5 text-[11px] text-[#57534E]">
                                    {fw.language} · {fw.starTier}
                                  </div>
                                  {links && (
                                    <div className="mt-0.5 text-[10.5px] text-[#1E3A8A]">
                                      <a
                                        href={links.docsUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="hover:underline underline-offset-2"
                                      >
                                        官方文档 ↗
                                      </a>
                                    </div>
                                  )}
                                  <CompatibilityInlineNote fit={fit} />
                                </td>
                                <td className="px-2.5 py-3 text-[#44403C] break-words">
                                  <div className="font-medium text-[#1C1917]">
                                    {fw.capabilities.isolationModel.level}
                                  </div>
                                  <div className="mt-0.5 leading-snug">
                                    {fw.capabilities.isolationModel.summary}
                                  </div>
                                </td>
                                <td className="px-2.5 py-3 leading-snug text-[#44403C] break-words">
                                  {fw.capabilities.snapshotAndBoot.summary}
                                </td>
                                <td className="px-2.5 py-3 leading-snug text-[#44403C] break-words">
                                  {fw.capabilities.filesystemAndIo.summary}
                                </td>
                                <td className="px-2.5 py-3 leading-snug text-[#44403C] break-words">
                                  {fw.capabilities.networkAndVault.summary}
                                </td>
                                <td className="px-2.5 py-3 leading-snug text-[#44403C] break-words">
                                  {fw.capabilities.execAndControlPlane.summary}
                                </td>
                                <td className="px-2.5 py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onSelectFramework(fw.id);
                                      document.getElementById('deep-dive')?.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                    className="inline-flex items-center gap-0.5 rounded border border-[#E5DFD3] px-2 py-1 text-[11px] font-medium text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    <span>剖析</span>
                                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}

                    {viewMode === 'isolation' && (
                      <table className="w-full min-w-[820px] xl:min-w-0 table-fixed border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                            <th className="w-[14%] px-3.5 py-3 font-semibold">沙箱项目</th>
                            <th className="w-[41%] px-3 py-3 font-semibold">内核隔离深度、攻击面收敛与 Seccomp/Jailer</th>
                            <th className="w-[33%] px-3 py-3 font-semibold">跨平台 (macOS HVF)、GPU 直通与机密计算</th>
                            <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">隔离</th>
                            <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">生态</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {(frameworks as SandboxFramework[]).map((fw) => {
                            const fit =
                              selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                            return (
                              <tr
                                key={fw.id}
                                data-compatibility-tier={fit?.tier ?? 'none'}
                                className={getRowHighlightClass(fit)}
                              >
                                <td className="px-3.5 py-3.5 font-semibold text-[#1C1917] break-words">
                                  <div>{fw.shortName}</div>
                                  <div className="mt-0.5 text-[10.5px] font-normal text-[#57534E]">
                                    {fw.runtimeProfile.deploymentFootprint}
                                  </div>
                                  <CompatibilityInlineNote fit={fit} />
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.kernelIsolation}
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.crossPlatformAndGpu}
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.isolation}/5
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.ecosystem}/5
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}

                    {viewMode === 'snapshot' && (
                      <table className="w-full min-w-[820px] xl:min-w-0 table-fixed border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                            <th className="w-[14%] px-3.5 py-3 font-semibold">沙箱项目</th>
                            <th className="w-[37%] px-3 py-3 font-semibold">冷启动延迟、UFFD / WarmPool 与内存快照</th>
                            <th className="w-[37%] px-3 py-3 font-semibold">文件系统 CoW (NBD / Gofer / Virtio-fs) 与持久卷</th>
                            <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">快启</th>
                            <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">文件</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {(frameworks as SandboxFramework[]).map((fw) => {
                            const fit =
                              selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                            return (
                              <tr
                                key={fw.id}
                                data-compatibility-tier={fit?.tier ?? 'none'}
                                className={getRowHighlightClass(fit)}
                              >
                                <td className="px-3.5 py-3.5 font-semibold text-[#1C1917] break-words">
                                  <div>{fw.shortName}</div>
                                  <div className="mt-0.5 text-[10.5px] font-normal text-[#1E3A8A]">
                                    {fw.runtimeProfile.coldStartLatency}
                                  </div>
                                  <CompatibilityInlineNote fit={fit} />
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.coldStartAndSnapshot}
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.filesystemAndPersistence}
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.coldStart}/5
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.filesystem}/5
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}

                    {viewMode === 'network' && (
                      <table className="w-full min-w-[820px] xl:min-w-0 table-fixed border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                            <th className="w-[14%] px-3.5 py-3 font-semibold">沙箱项目</th>
                            <th className="w-[29%] px-3 py-3 font-semibold">出站策略、MITM 凭据保险库与私网防线</th>
                            <th className="w-[26%] px-3 py-3 font-semibold">Guest 守护 (envd/execd/agentd) 与协议</th>
                            <th className="w-[23%] px-3 py-3 font-semibold">控制面调度池与自动休眠回收</th>
                            <th className="w-[8%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">出站安全</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5DFD3]">
                          {(frameworks as SandboxFramework[]).map((fw) => {
                            const fit =
                              selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                            return (
                              <tr
                                key={fw.id}
                                data-compatibility-tier={fit?.tier ?? 'none'}
                                className={getRowHighlightClass(fit)}
                              >
                                <td className="px-3.5 py-3.5 font-semibold text-[#1C1917] break-words">
                                  <div>{fw.shortName}</div>
                                  <CompatibilityInlineNote fit={fit} />
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.networkEgressAndVault}
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.guestDaemonAndProtocol}
                                </td>
                                <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                                  {fw.functionalDetails.orchestrationAndPool}
                                </td>
                                <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                                  {fw.scores.networkEgress}/5
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </>
                )}

                {viewMode === 'ecosystem' && (
                  <table className="w-full min-w-[820px] xl:min-w-0 table-fixed border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                        <th className="w-[15%] px-3.5 py-3 font-semibold">
                          {isMemory ? '系统 / 开源协议' : isAgent ? '框架 / 开源协议' : '沙箱 / 开源协议'}
                        </th>
                        <th className="w-[11%] px-3 py-3 font-semibold">社区热度 (2026)</th>
                        <th className="w-[21%] px-3 py-3 font-semibold">可扩展机制</th>
                        <th className="w-[21%] px-3 py-3 font-semibold">核心 DX 亮点</th>
                        <th className="w-[20%] px-3 py-3 font-semibold">已知痛点与工程摩擦</th>
                        <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">生态</th>
                        <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">DX</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DFD3]">
                      {frameworks.map((fw) => {
                        const fit =
                          selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                        const links = getLinks(fw.id);
                        return (
                          <tr
                            key={fw.id}
                            data-compatibility-tier={fit?.tier ?? 'none'}
                            className={getRowHighlightClass(fit)}
                          >
                            <td className="px-3.5 py-3.5 break-words">
                              <div className="font-semibold text-[#1C1917]">
                                {links ? (
                                  <a
                                    href={links.repoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 hover:text-[#1E3A8A] hover:underline underline-offset-2"
                                  >
                                    <span>{fw.shortName}</span>
                                    <ExternalLink className="h-3 w-3 shrink-0 text-[#78716C]" aria-hidden="true" />
                                  </a>
                                ) : (
                                  fw.shortName
                                )}
                              </div>
                              <div className="mt-0.5 font-mono-tabular text-[11px] text-[#57534E]">
                                {fw.license}
                              </div>
                              {links && (
                                <div className="mt-0.5 text-[10.5px] text-[#1E3A8A]">
                                  <a
                                    href={links.docsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:underline underline-offset-2"
                                  >
                                    官方文档 ↗
                                  </a>
                                </div>
                              )}
                              <CompatibilityInlineNote fit={fit} />
                            </td>
                            <td className="px-3 py-3.5 font-mono-tabular text-[#1C1917] break-words">
                              {fw.starTier}
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#44403C] break-words">
                              {fw.maturityAndDx.extensibility}
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#14532D] break-words">
                              {fw.maturityAndDx.dxHighlights[0]}
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#9A3412] break-words">
                              {fw.maturityAndDx.knownFrictions[0]}
                            </td>
                            <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                              {fw.scores.ecosystem}/5
                            </td>
                            <td className="px-2.5 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                              {fw.scores.dx}/5
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>

          <TaskCompatibilityDashboard
            track={track}
            tasks={tasks}
            selectedTaskIds={selectedTaskIds}
            onToggleTask={onToggleTask}
            onSetTasks={onSetTasks}
            onClearTasks={onClearTasks}
            results={compatibilityResults}
            sortBy={sortBy}
            onSortByTaskFit={() => onSortChange('taskFit')}
            onInspectFramework={onSelectFramework}
          />
        </div>
      </div>
    </section>
  );
}
