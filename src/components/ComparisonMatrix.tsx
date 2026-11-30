import { Search, ArrowUpRight, RotateCcw, ExternalLink } from 'lucide-react';
import type { AgentFramework, TaskId, TaskProfile } from '../data/frameworks';
import { getFrameworkLinks } from '../data/frameworkLinks';
import type {
  CategoryFilter,
  FrameworkCompatibilityResult,
  MatrixViewMode,
  SortField,
} from '../utils/reportLogic';
import { TaskCompatibilityDashboard } from './TaskCompatibilityDashboard';

interface ComparisonMatrixProps {
  frameworks: AgentFramework[];
  categoryFilter: CategoryFilter;
  onCategoryChange: (cat: CategoryFilter) => void;
  viewMode: MatrixViewMode;
  onViewModeChange: (mode: MatrixViewMode) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortBy: SortField;
  onSortChange: (s: SortField) => void;
  onSelectFramework: (id: string) => void;
  onResetFilters: () => void;
  tasks: TaskProfile[];
  selectedTaskIds: TaskId[];
  onToggleTask: (taskId: TaskId) => void;
  onSetTasks: (taskIds: TaskId[]) => void;
  onClearTasks: () => void;
  compatibilityResults: FrameworkCompatibilityResult[];
  compatibilityMap: Record<string, FrameworkCompatibilityResult>;
}

function getRowHighlightClass(fit?: FrameworkCompatibilityResult): string {
  if (!fit) return 'align-top transition-colors hover:bg-[#FBF9F5]';
  if (fit.tier === 'best') {
    return 'align-top bg-[#EFF6FF]/80 transition-colors hover:bg-[#DBEAFE]/70';
  }
  if (fit.tier === 'good') {
    return 'align-top bg-[#FFFFFF] transition-colors hover:bg-[#FBF9F5]';
  }
  return 'align-top bg-[#FFFFFF] opacity-60 transition-opacity hover:opacity-95';
}

function CompatibilityInlineNote({ fit }: { fit?: FrameworkCompatibilityResult }) {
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

export function ComparisonMatrix({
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
  const activeTaskNames = tasks
    .filter((t) => selectedTaskIds.includes(t.id))
    .map((t) => t.label);
  const bestMatches = compatibilityResults.filter((r) => r.tier === 'best');

  return (
    <section id="matrix" className="scroll-mt-20 border-b border-[#E5DFD3] py-14">
      <div className="mx-auto max-w-[1400px] px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1C1917] sm:text-3xl">
              01. 核心特性与功能全景对比矩阵
            </h2>
            <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-[#57534E]">
              按流派筛选或切换五大专题视图，系统对比八大开源框架在内置工具链、OS 沙箱、熔断权限、压缩/记忆与生态开发体验上的差异。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="对比表格视图切换"
              className="inline-flex flex-wrap rounded-md border border-[#E5DFD3] bg-[#F3EFE7] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'overview'}
                onClick={() => onViewModeChange('overview')}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'overview'
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                核心机制总览
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'tools'}
                onClick={() => onViewModeChange('tools')}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'tools'
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                工具链与快照
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'security'}
                onClick={() => onViewModeChange('security')}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'security'
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                沙箱与权限安全
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'memory'}
                onClick={() => onViewModeChange('memory')}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'memory'
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                记忆与任务调度
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'ecosystem'}
                onClick={() => onViewModeChange('ecosystem')}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'ecosystem'
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                生态与 DX
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_330px] lg:items-start xl:grid-cols-[minmax(0,1fr)_348px]">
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
                  全部框架
                </button>
                <button
                  type="button"
                  onClick={() => onCategoryChange('harness')}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === 'harness'
                      ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  编码 Harness
                </button>
                <button
                  type="button"
                  onClick={() => onCategoryChange('orchestration')}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === 'orchestration'
                      ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  通用编排
                </button>
              </div>

              <div className="flex flex-1 flex-wrap items-center justify-end gap-3">
                <div className="relative min-w-[200px] flex-1 sm:max-w-[230px]">
                  <label htmlFor="framework-search" className="sr-only">
                    搜索框架名称、特性或关键字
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
                    placeholder="搜索框架、Landlock、doom_loop..."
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
                      按目标任务契合度
                    </option>
                    <option value="stars">按 GitHub 社区热度</option>
                    <option value="sandbox">按沙箱隔离强度</option>
                    <option value="dx">按开发体验 (DX)</option>
                  </select>
                </div>
              </div>
            </div>

            {selectedTaskIds.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#BFDBFE] bg-[#EFF6FF]/65 px-3.5 py-2 text-xs text-[#1E3A8A]">
                <div>
                  <span className="font-semibold">任务高亮已激活：</span>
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
                  未找到匹配 “{searchQuery}” 的框架记录
                </p>
                <p className="mt-1 text-xs text-[#57534E]">
                  请尝试更换关键词（如 OpenCode、Landlock、Shadow-Git、Condenser、steer）或清空筛选条件。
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
                {viewMode === 'overview' && (
                  <table className="w-full min-w-[780px] lg:min-w-0 border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                        <th className="w-[17%] px-3 py-3 font-semibold">框架与技术栈</th>
                        <th className="w-[16%] px-2.5 py-3 font-semibold">沙箱隔离</th>
                        <th className="w-[16%] px-2.5 py-3 font-semibold">权限控制</th>
                        <th className="w-[15%] px-2.5 py-3 font-semibold">任务调度</th>
                        <th className="w-[15%] px-2.5 py-3 font-semibold">记忆与上下文</th>
                        <th className="w-[15%] px-2.5 py-3 font-semibold">多智能体协作</th>
                        <th className="w-[6%] px-2.5 py-3 text-right font-semibold whitespace-nowrap">详情</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DFD3]">
                      {frameworks.map((fw) => {
                        const fit =
                          selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                        return (
                          <tr
                            key={fw.id}
                            data-compatibility-tier={fit?.tier ?? 'none'}
                            className={getRowHighlightClass(fit)}
                          >
                            <td className="px-3 py-3">
                              {(() => {
                                const links = getFrameworkLinks(fw.id);
                                return (
                                  <>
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
                                      {fw.categoryLabel} · {fw.language}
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
                                  </>
                                );
                              })()}
                              <CompatibilityInlineNote fit={fit} />
                            </td>
                      <td className="px-2.5 py-3 text-[#44403C]">
                        <div className="font-medium text-[#1C1917]">{fw.capabilities.sandbox.level}</div>
                        <div className="mt-0.5 leading-snug">{fw.capabilities.sandbox.summary}</div>
                      </td>
                      <td className="px-2.5 py-3 leading-snug text-[#44403C]">
                        {fw.capabilities.permissions.summary}
                      </td>
                      <td className="px-2.5 py-3 leading-snug text-[#44403C]">
                        {fw.capabilities.scheduling.summary}
                      </td>
                      <td className="px-2.5 py-3 leading-snug text-[#44403C]">
                        {fw.capabilities.memory.summary}
                      </td>
                      <td className="px-2.5 py-3 leading-snug text-[#44403C]">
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

                {viewMode === 'tools' && (
                  <table className="w-full min-w-[880px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                        <th className="px-3.5 py-3 font-semibold">框架</th>
                        <th className="px-3 py-3 font-semibold">内置工具链与原子原语</th>
                        <th className="px-3 py-3 font-semibold">状态快照、回滚与分支</th>
                        <th className="px-3 py-3 font-semibold">无头运行与服务化接口</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DFD3]">
                      {frameworks.map((fw) => {
                        const fit =
                          selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                        return (
                          <tr
                            key={fw.id}
                            data-compatibility-tier={fit?.tier ?? 'none'}
                            className={getRowHighlightClass(fit)}
                          >
                            <td className="px-3.5 py-3.5 font-semibold text-[#1C1917] whitespace-nowrap">
                              <div>{fw.shortName}</div>
                              <CompatibilityInlineNote fit={fit} />
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#44403C]">
                              {fw.functionalDetails.builtInTools}
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#44403C]">
                              {fw.functionalDetails.rollbackAndBranching}
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#44403C]">
                              {fw.functionalDetails.serverAndHeadlessApi}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}

                {viewMode === 'security' && (
                  <table className="w-full min-w-[880px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                        <th className="px-3.5 py-3 font-semibold">框架</th>
                        <th className="px-3 py-3 font-semibold">沙箱底层技术栈</th>
                        <th className="px-3 py-3 font-semibold">默认安全姿态</th>
                        <th className="px-3 py-3 font-semibold">权限策略与防死循环熔断</th>
                        <th className="px-3 py-3 font-semibold">人机协同 (HIL)</th>
                        <th className="px-3 py-3 text-right font-semibold">沙箱</th>
                        <th className="px-3 py-3 text-right font-semibold">权限</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DFD3]">
                      {frameworks.map((fw) => {
                        const fit =
                          selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                        return (
                          <tr
                            key={fw.id}
                            data-compatibility-tier={fit?.tier ?? 'none'}
                            className={getRowHighlightClass(fit)}
                          >
                            <td className="px-3.5 py-3.5 font-semibold text-[#1C1917] whitespace-nowrap">
                              <div>{fw.shortName}</div>
                              <CompatibilityInlineNote fit={fit} />
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#44403C]">
                              {fw.functionalDetails.sandboxBackend}
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#44403C]">
                              {fw.capabilities.sandbox.defaultPosture}
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#44403C]">
                              {fw.functionalDetails.guardrailsAndLoops}
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#44403C]">
                              {fw.capabilities.permissions.hilSupport}
                            </td>
                            <td className="px-3 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917]">
                              {fw.scores.sandbox}/5
                            </td>
                            <td className="px-3 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917]">
                              {fw.scores.permissions}/5
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}

                {viewMode === 'memory' && (
                  <table className="w-full min-w-[880px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                        <th className="px-3.5 py-3 font-semibold">框架</th>
                        <th className="px-3 py-3 font-semibold">上下文压缩与 KV Cache 优化</th>
                        <th className="px-3 py-3 font-semibold">跨会话长期记忆与治理机制</th>
                        <th className="px-3 py-3 font-semibold">任务调度、后台作业与实时纠偏</th>
                        <th className="px-3 py-3 text-right font-semibold">记忆</th>
                        <th className="px-3 py-3 text-right font-semibold">调度</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DFD3]">
                      {frameworks.map((fw) => {
                        const fit =
                          selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                        return (
                          <tr
                            key={fw.id}
                            data-compatibility-tier={fit?.tier ?? 'none'}
                            className={getRowHighlightClass(fit)}
                          >
                            <td className="px-3.5 py-3.5 font-semibold text-[#1C1917] whitespace-nowrap">
                              <div>{fw.shortName}</div>
                              <CompatibilityInlineNote fit={fit} />
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#44403C]">
                              {fw.functionalDetails.contextCompaction}
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#44403C]">
                              {fw.functionalDetails.longTermMemoryGovernance}
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#44403C]">
                              {fw.functionalDetails.schedulingAndSteering}
                            </td>
                            <td className="px-3 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917]">
                              {fw.scores.memory}/5
                            </td>
                            <td className="px-3 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917]">
                              {fw.scores.scheduling}/5
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}

                {viewMode === 'ecosystem' && (
                  <table className="w-full min-w-[860px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                        <th className="px-3.5 py-3 font-semibold">框架 / 开源协议</th>
                        <th className="px-3 py-3 font-semibold">社区热度 (2026)</th>
                        <th className="px-3 py-3 font-semibold">可扩展机制</th>
                        <th className="px-3 py-3 font-semibold">核心 DX 亮点</th>
                        <th className="px-3 py-3 font-semibold">已知痛点与工程摩擦</th>
                        <th className="px-3 py-3 text-right font-semibold">生态</th>
                        <th className="px-3 py-3 text-right font-semibold">DX</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DFD3]">
                      {frameworks.map((fw) => {
                        const fit =
                          selectedTaskIds.length > 0 ? compatibilityMap[fw.id] : undefined;
                        return (
                          <tr
                            key={fw.id}
                            data-compatibility-tier={fit?.tier ?? 'none'}
                            className={getRowHighlightClass(fit)}
                          >
                            <td className="px-3.5 py-3.5">
                              {(() => {
                                const links = getFrameworkLinks(fw.id);
                                return (
                                  <>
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
                                  </>
                                );
                              })()}
                              <CompatibilityInlineNote fit={fit} />
                            </td>
                            <td className="px-3 py-3.5 font-mono-tabular text-[#1C1917] whitespace-nowrap">
                              {fw.starTier}
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#44403C]">
                              {fw.maturityAndDx.extensibility}
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#14532D]">
                              {fw.maturityAndDx.dxHighlights[0]}
                            </td>
                            <td className="px-3 py-3.5 leading-relaxed text-[#9A3412]">
                              {fw.maturityAndDx.knownFrictions[0]}
                            </td>
                            <td className="px-3 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917]">
                              {fw.scores.ecosystem}/5
                            </td>
                            <td className="px-3 py-3.5 text-right font-mono-tabular font-semibold text-[#1C1917]">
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
