import { ExternalLink } from 'lucide-react';
import type {
  EcosystemSupplement,
  MemoryFramework,
  ScenarioRecommendation,
  TrendInsight,
} from '../data/frameworks';
import type { AgentFramework } from '../data/agent/agentFrameworks';
import type { SandboxFramework } from '../data/sandbox/sandboxFrameworks';
import { getFrameworkLinks, getSupplementLinks } from '../data/frameworkLinks';
import { getAgentLinks, getAgentSupplementLinks } from '../data/agent/agentLinks';
import { getSandboxLinks, getSandboxSupplementLinks } from '../data/sandbox/sandboxLinks';
import { findScenarioById, type ReportTrack } from '../utils/reportLogic';

interface ScenarioAndTrendsProps {
  track: ReportTrack;
  frameworks: (MemoryFramework | AgentFramework | SandboxFramework)[];
  scenarios: ScenarioRecommendation[];
  selectedScenarioId: string;
  onSelectScenario: (id: string) => void;
  trends: TrendInsight[];
  supplements: EcosystemSupplement[];
  onJumpToFramework: (id: string) => void;
}

export function ScenarioAndTrends({
  track,
  frameworks,
  scenarios,
  selectedScenarioId,
  onSelectScenario,
  trends,
  supplements,
  onJumpToFramework,
}: ScenarioAndTrendsProps) {
  const isMemory = track === 'memory';
  const isAgent = track === 'agent';
  const activeScenario = findScenarioById(scenarios, selectedScenarioId);
  const primaryFw = frameworks.find((f) => f.id === activeScenario?.primaryId);
  const runnerUpFw = frameworks.find((f) => f.id === activeScenario?.runnerUpId);

  const getLinks = (id: string) =>
    isMemory ? getFrameworkLinks(id) : isAgent ? getAgentLinks(id) : getSandboxLinks(id);
  const getSupLinks = (name: string) =>
    isMemory
      ? getSupplementLinks(name)
      : isAgent
        ? getAgentSupplementLinks(name)
        : getSandboxSupplementLinks(name);

  return (
    <>
      <section id="scenarios" className="scroll-mt-20 border-b border-[#E5DFD3] py-14">
        <div className="mx-auto max-w-[1240px] px-6">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1C1917] sm:text-3xl">
              {isMemory
                ? '04. 适用场景与存储引擎选型决策指南'
                : isAgent
                  ? '04. 适用场景与 Agent 框架选型决策指南'
                  : '04. 适用场景与沙箱基础设施选型决策指南'}
            </h2>
            <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[#57534E]">
              {isMemory
                ? '记忆系统选型的核心往往不在“模型 Prompt 怎么写”，而在于业务强约束（单库 PostgreSQL vs 原生双时态图谱 vs 本地 Git 文件系统）。选择下方场景查看推荐组合与落地防线。'
                : isAgent
                  ? 'Agent 框架选型的关键往往在于安全隔离边界与运行态形态（零 Docker 原生 OS 沙箱 vs IDE 人机 Diff 协同 vs 云端容器热池 vs Pregel 持久状态机）。选择下方场景查看推荐与避坑策略。'
                  : '沙箱选型的核心往往在于宿主机硬件条件与威胁模型（裸金属 KVM + UFFD 毫秒冷启 vs 无 KVM 公有云 gVisor vs 零秘钥泄露 Credential Vault vs 独立 MicroVM 自托管）。选择下方场景查看推荐组合。'}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div
              className="flex flex-col gap-2 lg:col-span-5"
              role="listbox"
              aria-label={
                isMemory
                  ? '典型记忆工程场景列表'
                  : isAgent
                    ? '典型 Agent 工程场景列表'
                    : '典型沙箱基础设施场景列表'
              }
            >
              {scenarios.map((sc) => {
                const isSelected = sc.id === activeScenario?.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => onSelectScenario(sc.id)}
                    className={`rounded-md border px-4 py-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#1E3A8A] bg-[#FFFFFF]'
                        : 'border-[#E5DFD3] bg-[#F3EFE7]/60 hover:bg-[#FFFFFF]'
                    }`}
                  >
                    <div
                      className={`text-sm font-semibold ${
                        isSelected ? 'text-[#1E3A8A]' : 'text-[#1C1917]'
                      }`}
                    >
                      {sc.title}
                    </div>
                    <div className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#57534E]">
                      {sc.context}
                    </div>
                  </button>
                );
              })}
            </div>

            {activeScenario && (
              <div className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-6 lg:col-span-7">
                <div className="text-xs font-medium text-[#57534E]">当前场景选型结论</div>
                <h3 className="mt-1 font-editorial text-xl font-semibold text-[#1C1917]">
                  {activeScenario.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#44403C]">
                  {activeScenario.context}
                </p>

                <div className="mt-4 rounded-md border border-[#14532D]/25 bg-[#F0FDF4]/50 px-4 py-2.5 text-xs">
                  <span className="font-semibold text-[#14532D]">
                    {isMemory
                      ? '推荐存储底座组合：'
                      : isAgent
                        ? '推荐底座与隔离环境：'
                        : '推荐沙箱栈与隔离底座：'}
                  </span>
                  <span className="font-medium text-[#1C1917]">{activeScenario.recommendedStorage}</span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-md border border-[#1E3A8A]/30 bg-[#FBF9F5] p-4">
                    <div className="text-xs text-[#57534E]">
                      {isMemory ? '首选记忆系统' : isAgent ? '首选 Agent 框架' : '首选沙箱方案'}
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="font-editorial text-lg font-semibold text-[#1E3A8A]">
                        {primaryFw?.name ?? activeScenario.primaryId}
                      </span>
                      {primaryFw && (
                        <div className="flex items-center gap-2.5 text-xs">
                          {getLinks(primaryFw.id) && (
                            <a
                              href={getLinks(primaryFw.id)?.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 font-medium text-[#57534E] hover:text-[#1E3A8A] hover:underline underline-offset-4"
                            >
                              <span>仓库</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              onJumpToFramework(primaryFw.id);
                              document.getElementById('deep-dive')?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="font-medium text-[#1E3A8A] underline underline-offset-4 cursor-pointer"
                          >
                            查看剖析
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-[#57534E]">{primaryFw?.paradigm}</div>
                  </div>

                  <div className="rounded-md border border-[#E5DFD3] bg-[#FBF9F5] p-4">
                    <div className="text-xs text-[#57534E]">备选替代方案</div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="font-editorial text-lg font-semibold text-[#1C1917]">
                        {runnerUpFw?.name ?? activeScenario.runnerUpId}
                      </span>
                      {runnerUpFw && (
                        <div className="flex items-center gap-2.5 text-xs">
                          {getLinks(runnerUpFw.id) && (
                            <a
                              href={getLinks(runnerUpFw.id)?.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 font-medium text-[#57534E] hover:text-[#1E3A8A] hover:underline underline-offset-4"
                            >
                              <span>仓库</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              onJumpToFramework(runnerUpFw.id);
                              document.getElementById('deep-dive')?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="font-medium text-[#44403C] underline underline-offset-4 cursor-pointer"
                          >
                            查看剖析
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-[#57534E]">{runnerUpFw?.paradigm}</div>
                  </div>
                </div>

                <div className="mt-5 space-y-4 border-t border-[#E5DFD3] pt-5 text-xs leading-relaxed">
                  <div>
                    <div className="font-semibold text-[#1C1917]">架构决策依据</div>
                    <p className="mt-1 text-[#44403C]">{activeScenario.rationale}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-[#1C1917]">核心约束要素</div>
                    <p className="mt-1 text-[#57534E]">
                      {activeScenario.keyConstraints.join(' · ')}
                    </p>
                  </div>
                  <div className="rounded-md border border-[#E5DFD3] bg-[#FBF9F5] p-3.5">
                    <div className="font-semibold text-[#9A3412]">落地避坑提示</div>
                    <p className="mt-1 text-[#44403C]">{activeScenario.pitfallToAvoid}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-10 overflow-x-auto rounded-lg border border-[#E5DFD3] bg-[#FFFFFF]">
            <table className="w-full min-w-[900px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                  <th className="px-4 py-3 font-semibold">业务与技术约束场景</th>
                  <th className="px-3 py-3 font-semibold">
                    {isMemory ? '首选系统' : isAgent ? '首选框架' : '首选方案'}
                  </th>
                  <th className="px-3 py-3 font-semibold">备选方案</th>
                  <th className="px-3 py-3 font-semibold">
                    {isMemory ? '推荐存储底座' : isAgent ? '推荐运行底座' : '推荐技术栈组合'}
                  </th>
                  <th className="px-3 py-3 font-semibold">核心选型理由</th>
                  <th className="px-3 py-3 font-semibold">生产落地避坑防线</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD3]">
                {scenarios.map((sc) => {
                  const p = frameworks.find((f) => f.id === sc.primaryId);
                  const r = frameworks.find((f) => f.id === sc.runnerUpId);
                  return (
                    <tr key={sc.id} className="align-top hover:bg-[#FBF9F5]">
                      <td className="px-4 py-3.5 font-semibold text-[#1C1917]">{sc.title}</td>
                      <td className="px-3 py-3.5 font-semibold text-[#1E3A8A] whitespace-nowrap">
                        {p?.shortName ?? sc.primaryId}
                      </td>
                      <td className="px-3 py-3.5 text-[#44403C] whitespace-nowrap">
                        {r?.shortName ?? sc.runnerUpId}
                      </td>
                      <td className="px-3 py-3.5 text-[#14532D]">{sc.recommendedStorage}</td>
                      <td className="px-3 py-3.5 leading-relaxed text-[#44403C]">{sc.rationale}</td>
                      <td className="px-3 py-3.5 leading-relaxed text-[#9A3412]">
                        {sc.pitfallToAvoid}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="trends" className="scroll-mt-20 py-14">
        <div className="mx-auto max-w-[1240px] px-6">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1C1917] sm:text-3xl">
              {isMemory
                ? '05. 2026 记忆系统技术演进趋势与生态参考坐标'
                : isAgent
                  ? '05. 2026 Agent 框架技术演进趋势与生态参考坐标'
                  : '05. 2026 AI 沙箱技术演进趋势与周边生态坐标'}
            </h2>
            <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[#57534E]">
              {isMemory
                ? '提炼自八大开源记忆架构演化背后的工程共识，并补充对照 LangMem、Supermemory、MemU、Khoj 及 PostgreSQL (pgvector + Apache AGE) 生态基石组件的定位差异。'
                : isAgent
                  ? '提炼自八大开源 Agent 框架演进背后的工程共识，并补充对照 Claude Code / Agent SDK、Aider、OpenAI Agents SDK、CrewAI 与 AutoGen 的生态坐标差异。'
                  : '提炼自八大开源沙箱与隔离内核演进背后的工程共识，并补充对照 Daytona、Cloudflare Sandbox SDK、Bubblewrap、Modal Sandbox 与 Wasmtime 的生态坐标差异。'}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {trends.map((trend) => (
              <article
                key={trend.id}
                className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-6"
              >
                <div className="font-mono-tabular text-xs font-semibold text-[#1E3A8A]">
                  {trend.index}. 架构演进共识
                </div>
                <h3 className="mt-1.5 font-editorial text-lg font-semibold text-[#1C1917]">
                  {trend.title}
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-[#44403C]">{trend.summary}</p>
                <p className="mt-3 border-t border-[#E5DFD3] pt-3 text-xs text-[#57534E]">
                  工程佐证：{trend.evidence}
                </p>
              </article>
            ))}
          </div>

          <div id="ecosystem-supplements" className="mt-10 scroll-mt-20">
            <h3 className="font-editorial text-xl font-semibold text-[#1C1917]">
              周边关联生态与核心组件参考坐标
            </h3>
            <div className="mt-4 overflow-x-auto rounded-lg border border-[#E5DFD3] bg-[#FFFFFF]">
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                    <th className="px-4 py-3 font-semibold">
                      {isMemory ? '项目 / 组件' : isAgent ? '框架 / SDK' : '项目 / 平台'}
                    </th>
                    <th className="px-3 py-3 font-semibold">所属生态</th>
                    <th className="px-3 py-3 font-semibold">核心定位</th>
                    <th className="px-3 py-3 font-semibold">
                      {isMemory
                        ? '与八大记忆系统的关键差异'
                        : isAgent
                          ? '与八大深度调研框架的关键差异'
                          : '与八大开源调研项目的关键差异'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DFD3]">
                  {supplements.map((item) => {
                    const extLinks = getSupLinks(item.name);
                    return (
                      <tr key={item.name} className="align-top hover:bg-[#FBF9F5]">
                        <td className="px-4 py-3 font-semibold text-[#1C1917] whitespace-nowrap">
                          <div>{item.name}</div>
                          {extLinks.length > 0 && (
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#1E3A8A]">
                              {extLinks.map((l, idx) => (
                                <span key={l.url} className="inline-flex items-center gap-1.5">
                                  <a
                                    href={l.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-0.5 hover:underline underline-offset-2"
                                  >
                                    <span>{l.label}</span>
                                    <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                                  </a>
                                  {idx < extLinks.length - 1 && (
                                    <span className="text-[#78716C]" aria-hidden="true">·</span>
                                  )}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-3 text-[#57534E] whitespace-nowrap">{item.owner}</td>
                        <td className="px-3 py-3 text-[#44403C]">{item.positioning}</td>
                        <td className="px-3 py-3 leading-relaxed text-[#44403C]">
                          {item.keyDifference}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
