import { ExternalLink } from 'lucide-react';
import type {
  AgentFramework,
  EcosystemSupplement,
  ScenarioRecommendation,
  TrendInsight,
} from '../data/frameworks';
import { getFrameworkLinks, getSupplementLinks } from '../data/frameworkLinks';
import { findScenarioById } from '../utils/reportLogic';

interface ScenarioAndTrendsProps {
  frameworks: AgentFramework[];
  scenarios: ScenarioRecommendation[];
  selectedScenarioId: string;
  onSelectScenario: (id: string) => void;
  trends: TrendInsight[];
  supplements: EcosystemSupplement[];
  onJumpToFramework: (id: string) => void;
}

export function ScenarioAndTrends({
  frameworks,
  scenarios,
  selectedScenarioId,
  onSelectScenario,
  trends,
  supplements,
  onJumpToFramework,
}: ScenarioAndTrendsProps) {
  const activeScenario = findScenarioById(scenarios, selectedScenarioId);
  const primaryFw = frameworks.find((f) => f.id === activeScenario?.primaryId);
  const runnerUpFw = frameworks.find((f) => f.id === activeScenario?.runnerUpId);

  return (
    <>
      <section id="scenarios" className="scroll-mt-20 border-b border-[#E5DFD3] py-14">
        <div className="mx-auto max-w-[1240px] px-6">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1C1917] sm:text-3xl">
              04. 适用场景决策矩阵与工程选型指南
            </h2>
            <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[#57534E]">
              不存在“唯一最强”的 Agent 框架。选择下方典型工程场景查看首选架构、备选方案与关键避坑提示，或直接查阅完整选型对照表。
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex flex-col gap-2 lg:col-span-5" role="listbox" aria-label="典型工程场景列表">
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

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-md border border-[#1E3A8A]/30 bg-[#FBF9F5] p-4">
                    <div className="text-xs text-[#57534E]">首选推荐架构</div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="font-editorial text-lg font-semibold text-[#1E3A8A]">
                        {primaryFw?.name ?? activeScenario.primaryId}
                      </span>
                      {primaryFw && (
                        <div className="flex items-center gap-2.5 text-xs">
                          {getFrameworkLinks(primaryFw.id) && (
                            <a
                              href={getFrameworkLinks(primaryFw.id)?.repoUrl}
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
                            查看架构详情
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
                          {getFrameworkLinks(runnerUpFw.id) && (
                            <a
                              href={getFrameworkLinks(runnerUpFw.id)?.repoUrl}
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
                            查看架构详情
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
            <table className="w-full min-w-[860px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                  <th className="px-4 py-3 font-semibold">业务与研发场景</th>
                  <th className="px-3 py-3 font-semibold">首选方案</th>
                  <th className="px-3 py-3 font-semibold">备选方案</th>
                  <th className="px-3 py-3 font-semibold">核心选型理由</th>
                  <th className="px-3 py-3 font-semibold">生产落地关键防线</th>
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
              05. 2026 生态演进共识与补充生态图谱
            </h2>
            <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[#57534E]">
              提炼自八大开源框架架构演化背后的共性规律，并补充对照 OpenClaw、Cline、原厂 Agents SDK 及类型安全应用框架的定位差异。
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {trends.map((trend) => (
              <article
                key={trend.id}
                className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-6"
              >
                <div className="font-mono-tabular text-xs font-semibold text-[#1E3A8A]">
                  {trend.index}. 架构趋势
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

          <div className="mt-10">
            <h3 className="font-editorial text-xl font-semibold text-[#1C1917]">
              周边关联生态参考坐标（IDE 插件 / 原厂 SDK / Web 框架）
            </h3>
            <div className="mt-4 overflow-x-auto rounded-lg border border-[#E5DFD3] bg-[#FFFFFF]">
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                    <th className="px-4 py-3 font-semibold">项目 / 套件</th>
                    <th className="px-3 py-3 font-semibold">所属生态</th>
                    <th className="px-3 py-3 font-semibold">核心定位</th>
                    <th className="px-3 py-3 font-semibold">与前述八大框架的关键差异</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DFD3]">
                  {supplements.map((item) => {
                    const extLinks = getSupplementLinks(item.name);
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
