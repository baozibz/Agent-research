import { ExternalLink } from 'lucide-react';
import type { AgentFramework } from '../data/frameworks';
import {
  SUBSYSTEM_IMPLEMENTATION_TABS,
  type SubsystemImplementationKey,
} from '../data/codeImplementations';
import { FRAMEWORK_FLOW_DIAGRAMS } from '../data/diagrams';
import { getFrameworkLinks, parseSourceFileLinks } from '../data/frameworkLinks';
import { buildSideBySideMatrix, findCodeImplementation } from '../utils/reportLogic';
import { FlowDiagram } from './FlowDiagram';

interface FrameworkDeepDiveProps {
  frameworks: AgentFramework[];
  selectedId: string;
  onSelectFramework: (id: string) => void;
  selectedSubsystem: SubsystemImplementationKey;
  onSelectSubsystem: (subsystem: SubsystemImplementationKey) => void;
  compareIds: string[];
  onToggleCompareId: (id: string) => void;
}

const SCORE_LABELS: { key: keyof AgentFramework['scores']; label: string }[] = [
  { key: 'sandbox', label: '沙箱隔离' },
  { key: 'permissions', label: '权限控制' },
  { key: 'scheduling', label: '任务调度' },
  { key: 'memory', label: '记忆管理' },
  { key: 'multiAgent', label: '多体协作' },
  { key: 'ecosystem', label: '生态成熟度' },
  { key: 'dx', label: '开发体验' },
];

export function FrameworkDeepDive({
  frameworks,
  selectedId,
  onSelectFramework,
  selectedSubsystem,
  onSelectSubsystem,
  compareIds,
  onToggleCompareId,
}: FrameworkDeepDiveProps) {
  const active = frameworks.find((fw) => fw.id === selectedId) ?? frameworks[0];
  const activeLinks = getFrameworkLinks(active.id);
  const activeDiagram = FRAMEWORK_FLOW_DIAGRAMS[active.id];
  const activeCodeImpl = findCodeImplementation(active.id, selectedSubsystem);
  const activeSourceLinks = activeCodeImpl
    ? parseSourceFileLinks(active.id, activeCodeImpl.sourceFiles)
    : [];
  const sideBySideRows = buildSideBySideMatrix(frameworks, compareIds);

  return (
    <section id="deep-dive" className="scroll-mt-20 border-b border-[#E5DFD3] py-14">
      <div className="mx-auto max-w-[1240px] px-6">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#1C1917] sm:text-3xl">
            03. 单体架构与功能机制深度剖析
          </h2>
          <p className="mt-2 max-w-[72ch] text-sm leading-relaxed text-[#57534E]">
            点选下方任意框架查看其内部运行时分层、8 项精细化功能子系统实现细节、配置代码范式与真实开发体验（DX）评估。
          </p>
        </div>

        <div
          role="tablist"
          aria-label="选择要深度剖析的框架"
          className="mt-6 flex flex-wrap gap-2 border-b border-[#E5DFD3] pb-4"
        >
          {frameworks.map((fw) => {
            const isActive = fw.id === active.id;
            return (
              <button
                key={fw.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectFramework(fw.id)}
                className={`rounded-md border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FBF9F5]'
                    : 'border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:border-[#D6CEBE] hover:text-[#1C1917]'
                }`}
              >
                {fw.shortName}
              </button>
            );
          })}
        </div>

        <article className="mt-6 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-6 lg:p-8">
          <div className="flex flex-col gap-6 border-b border-[#E5DFD3] pb-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                <span>{active.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                {activeLinks ? (
                  <a
                    href={activeLinks.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono-tabular font-medium text-[#1E3A8A] hover:underline underline-offset-2"
                  >
                    <span>{active.repo}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="font-mono-tabular">{active.repo}</span>
                )}
                {activeLinks?.secondaryRepoUrl && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a
                      href={activeLinks.secondaryRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono-tabular text-[#1E3A8A] hover:underline underline-offset-2"
                    >
                      <span>{activeLinks.secondaryRepoLabel ?? 'Mirror'}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  </>
                )}
                {activeLinks && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a
                      href={activeLinks.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#14532D] hover:underline underline-offset-2"
                    >
                      <span>{activeLinks.docsLabel}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{active.maintainer}</span>
                <span aria-hidden="true">·</span>
                <span>{active.license}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{active.starTier}</span>
              </div>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#1C1917]">
                {active.name}
              </h3>
              <p className="mt-1.5 text-sm font-medium text-[#1E3A8A]">{active.tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#44403C]">
                {active.architectureSummary}
              </p>
            </div>

            <div className="w-full shrink-0 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] p-4 lg:w-[320px]">
              <div className="text-xs font-semibold text-[#1C1917]">工程能力维度刻度（1–5）</div>
              <div className="mt-3 space-y-2.5">
                {SCORE_LABELS.map(({ key, label }) => {
                  const val = active.scores[key];
                  return (
                    <div key={key} className="flex items-center gap-3 text-xs">
                      <span className="w-20 shrink-0 text-[#57534E]">{label}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5DFD3]">
                        <div
                          className="h-full rounded-full bg-[#1E3A8A]"
                          style={{ width: `${(val / 5) * 100}%` }}
                        />
                      </div>
                      <span className="w-8 shrink-0 text-right font-mono-tabular font-semibold text-[#1C1917]">
                        {val}/5
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {activeDiagram && <FlowDiagram spec={activeDiagram} className="mt-6" />}

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h4 className="text-sm font-semibold text-[#1C1917]">运行时分层架构</h4>
              <ol className="mt-3 divide-y divide-[#E5DFD3] border-t border-b border-[#E5DFD3]">
                {active.architectureLayers.map((layer, idx) => (
                  <li
                    key={layer}
                    className="flex items-start gap-3 py-3 text-xs leading-relaxed text-[#44403C]"
                  >
                    <span className="font-mono-tabular font-semibold text-[#1E3A8A]">
                      0{idx + 1}.
                    </span>
                    <span>{layer}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-6">
                <div className="mb-2 text-xs font-medium text-[#57534E]">
                  {active.codeSnippetTitle}
                </div>
                <pre className="overflow-x-auto rounded-md bg-[#1C1917] p-4 text-xs leading-relaxed text-[#FBF9F5]">
                  <code>{active.codeSnippet}</code>
                </pre>
              </div>
            </div>

            <div className="lg:col-span-7">
              <h4 className="text-sm font-semibold text-[#1C1917]">核心功能子系统精细拆解</h4>
              <div className="mt-3 divide-y divide-[#E5DFD3] rounded-md border border-[#E5DFD3] bg-[#FBF9F5]">
                <div className="p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1C1917]">1. 内置工具链与原子原语</span>
                    <span className="text-xs text-[#57534E]">Tooling & Protocols</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                    {active.functionalDetails.builtInTools}
                  </p>
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1C1917]">2. 沙箱与底层执行隔离</span>
                    <span className="text-xs font-medium text-[#1E3A8A]">
                      {active.capabilities.sandbox.level}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                    {active.functionalDetails.sandboxBackend}
                  </p>
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1C1917]">3. 权限策略与死循环熔断</span>
                    <span className="text-xs text-[#57534E]">
                      {active.capabilities.permissions.policyEngine}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                    {active.functionalDetails.guardrailsAndLoops}
                  </p>
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1C1917]">4. 状态快照、回滚与分支</span>
                    <span className="text-xs text-[#57534E]">State & Rollback</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                    {active.functionalDetails.rollbackAndBranching}
                  </p>
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1C1917]">5. 上下文压缩与长期记忆治理</span>
                    <span className="text-xs text-[#57534E]">
                      {active.capabilities.memory.persistenceLayer}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                    {active.functionalDetails.contextCompaction}；{active.functionalDetails.longTermMemoryGovernance}
                  </p>
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1C1917]">6. 任务调度、纠偏与无头服务 API</span>
                    <span className="text-xs text-[#57534E]">
                      {active.capabilities.scheduling.concurrencyModel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                    {active.functionalDetails.schedulingAndSteering}；{active.functionalDetails.serverAndHeadlessApi}
                  </p>
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1C1917]">7. 多智能体协作拓扑</span>
                    <span className="text-xs text-[#57534E]">
                      {active.capabilities.multiAgent.topology}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#44403C]">
                    {active.capabilities.multiAgent.detail}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-[#E5DFD3] pt-6">
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-semibold text-[#1C1917]">
                  对应功能源码级实现剖析（{active.shortName}）
                </h4>
                <p className="mt-1 text-xs text-[#57534E]">
                  切换下方六大功能子系统，查看真实源码文件路径、关键类/函数符号及核心控制流代码片段。
                </p>
              </div>
              <div
                role="tablist"
                aria-label="选择要查看源码实现的子系统"
                className="flex flex-wrap gap-2"
              >
                {SUBSYSTEM_IMPLEMENTATION_TABS.map((tab) => {
                  const isActive = tab.key === selectedSubsystem;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onSelectSubsystem(tab.key)}
                      className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FBF9F5]'
                          : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C] hover:border-[#D6CEBE] hover:text-[#1C1917]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeCodeImpl && (
              <div className="mt-4 grid grid-cols-1 gap-5 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] p-5 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-6">
                  <div className="space-y-1">
                    <div className="text-[11px] font-medium text-[#57534E]">核心源码模块路径（点击直达仓库源码）</div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-tabular text-xs font-semibold text-[#1E3A8A]">
                      {activeSourceLinks.map((srcLink, idx) => (
                        <span key={`${active.id}-${srcLink.label}`} className="inline-flex items-center gap-1.5">
                          <a
                            href={srcLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 break-all hover:underline underline-offset-2"
                          >
                            <span>{srcLink.label}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                          {idx < activeSourceLinks.length - 1 && (
                            <span className="text-[#78716C]" aria-hidden="true">·</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1 border-t border-[#E5DFD3] pt-2.5">
                    <div className="text-[11px] font-medium text-[#57534E]">关键类 / 函数 / 协议符号</div>
                    <div className="font-mono-tabular text-xs text-[#1C1917] break-words">
                      {activeCodeImpl.coreSymbols}
                    </div>
                  </div>
                  <div className="space-y-1 border-t border-[#E5DFD3] pt-2.5">
                    <div className="text-[11px] font-medium text-[#57534E]">底层实现机理拆解</div>
                    <p className="text-xs leading-relaxed text-[#44403C]">
                      {activeCodeImpl.mechanism}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col lg:col-span-6">
                  <div className="mb-1.5 text-[11px] font-medium text-[#57534E]">
                    {activeCodeImpl.subsystemLabel} · 核心控制流代码片段
                  </div>
                  <pre className="max-h-[280px] flex-1 overflow-auto rounded-md bg-[#1C1917] p-4 text-xs leading-relaxed text-[#FBF9F5]">
                    <code>{activeCodeImpl.codeExcerpt}</code>
                  </pre>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#E5DFD3] pt-6 md:grid-cols-2">
            <div>
              <h4 className="text-sm font-semibold text-[#14532D]">开发体验亮点与核心优势</h4>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#44403C]">
                {active.maturityAndDx.dxHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="font-mono-tabular text-[#14532D]">+</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <h5 className="mt-4 text-xs font-semibold text-[#1C1917]">最佳适用场景</h5>
              <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-[#57534E]">
                {active.bestFor.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-[#9A3412]">已知工程痛点与选型慎用场景</h4>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#44403C]">
                {active.maturityAndDx.knownFrictions.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="font-mono-tabular text-[#9A3412]">-</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <h5 className="mt-4 text-xs font-semibold text-[#1C1917]">不建议选用的情况</h5>
              <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-[#57534E]">
                {active.avoidWhen.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </article>

        <div className="mt-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="font-editorial text-xl font-semibold text-[#1C1917]">
                多框架横向并排对比台（默认：OpenCode · dsh · Pi）
              </h3>
              <p className="mt-1 text-xs text-[#57534E]">
                自由勾选 2 至 4 个框架，直接对比其架构哲学、沙箱、权限、调度、记忆、协作与 DX 差异。
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="选择参与并排对比的框架">
              {frameworks.map((fw) => {
                const selected = compareIds.includes(fw.id);
                return (
                  <button
                    key={fw.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onToggleCompareId(fw.id)}
                    className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A]'
                        : 'border-[#E5DFD3] bg-[#FFFFFF] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {fw.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 overflow-x-auto rounded-lg border border-[#E5DFD3] bg-[#FFFFFF]">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                  <th className="w-40 px-4 py-3 font-semibold">对比维度</th>
                  {sideBySideRows[0]?.values.map((col) => (
                    <th key={col.frameworkId} className="px-4 py-3 font-semibold">
                      {col.frameworkName}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD3]">
                {sideBySideRows.map((row) => (
                  <tr key={row.key} className="align-top hover:bg-[#FBF9F5]">
                    <td className="bg-[#FBF9F5]/60 px-4 py-3 font-semibold text-[#1C1917]">
                      {row.dimension}
                    </td>
                    {row.values.map((cell) => (
                      <td key={cell.frameworkId} className="px-4 py-3 leading-relaxed text-[#44403C]">
                        <div>{cell.text}</div>
                        {typeof cell.score === 'number' && (
                          <div className="mt-1.5 font-mono-tabular text-[11px] font-semibold text-[#1E3A8A]">
                            评估刻度：{cell.score} / 5
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
