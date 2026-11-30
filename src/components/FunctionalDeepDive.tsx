import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import type { AgentFramework, FunctionalSubsystemTopic } from '../data/frameworks';
import {
  CODE_IMPLEMENTATIONS,
  SUBSYSTEM_IMPLEMENTATION_TABS,
  type SubsystemImplementationKey,
} from '../data/codeImplementations';
import { SUBSYSTEM_DIAGRAMS } from '../data/diagrams';
import { getFrameworkLinks, parseSourceFileLinks } from '../data/frameworkLinks';
import { findFunctionalTopicById } from '../utils/reportLogic';
import { FlowDiagram } from './FlowDiagram';

interface FunctionalDeepDiveProps {
  frameworks: AgentFramework[];
  topics: FunctionalSubsystemTopic[];
  activeTopicId: FunctionalSubsystemTopic['id'];
  onSelectTopic: (id: FunctionalSubsystemTopic['id']) => void;
  onSelectFrameworkAndSubsystem: (frameworkId: string, subsystem?: SubsystemImplementationKey) => void;
}

export function FunctionalDeepDive({
  frameworks,
  topics,
  activeTopicId,
  onSelectTopic,
  onSelectFrameworkAndSubsystem,
}: FunctionalDeepDiveProps) {
  const [mode, setMode] = useState<'functional' | 'code'>('functional');
  const [activeImplKey, setActiveImplKey] = useState<SubsystemImplementationKey>('sandbox');

  const activeTopic = findFunctionalTopicById(topics, activeTopicId);
  const activeImplTab =
    SUBSYSTEM_IMPLEMENTATION_TABS.find((t) => t.key === activeImplKey) ??
    SUBSYSTEM_IMPLEMENTATION_TABS[0];

  return (
    <section id="functional-subsystems" className="scroll-mt-20 border-b border-[#E5DFD3] bg-[#F3EFE7]/40 py-14">
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1C1917] sm:text-3xl">
              02. 核心功能子系统与源码实现深挖
            </h2>
            <p className="mt-2 max-w-[74ch] text-sm leading-relaxed text-[#57534E]">
              穿透表层特性清单，支持在“功能机制对比”与“源码实现对照”间无缝切换，逐项核对沙箱、权限熔断、任务调度、状态快照与记忆系统在各开源仓库中的真实模块路径与控制流实现。
            </p>
          </div>

          <div
            role="tablist"
            aria-label="深挖维度模式切换"
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'functional'}
              onClick={() => setMode('functional')}
              className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'functional'
                  ? 'bg-[#1E3A8A] text-[#FBF9F5]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              功能机制对比
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'code'}
              onClick={() => setMode('code')}
              className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'code'
                  ? 'bg-[#1E3A8A] text-[#FBF9F5]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              源码实现对照
            </button>
          </div>
        </div>

        {mode === 'functional' ? (
          <>
            <div
              role="tablist"
              aria-label="五大核心功能子系统专题"
              className="mt-6 flex flex-wrap gap-2"
            >
              {topics.map((topic) => {
                const isSelected = topic.id === activeTopic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onSelectTopic(topic.id)}
                    className={`rounded-md border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FBF9F5]'
                        : 'border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:border-[#D6CEBE] hover:text-[#1C1917]'
                    }`}
                  >
                    {topic.shortTitle}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-6">
              <div className="border-b border-[#E5DFD3] pb-4">
                <h3 className="font-editorial text-xl font-semibold text-[#1C1917]">
                  {activeTopic.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E]">{activeTopic.subtitle}</p>
                <div className="mt-3 rounded-md border border-[#E5DFD3] bg-[#FBF9F5] px-4 py-3 text-xs leading-relaxed text-[#1C1917]">
                  <span className="font-semibold text-[#1E3A8A]">核心工程结论：</span>
                  {activeTopic.engineeringTakeaway}
                </div>
              </div>

              <div className="mt-5">
                <FlowDiagram spec={SUBSYSTEM_DIAGRAMS[activeTopic.id]} />
              </div>

              <div className="mt-5 overflow-x-auto rounded-md border border-[#E5DFD3]">
                <table className="w-full min-w-[920px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                      <th className="w-32 px-4 py-3 font-semibold">框架</th>
                      {activeTopic.columns.map((col) => (
                        <th key={col} className="px-3.5 py-3 font-semibold">
                          {col}
                        </th>
                      ))}
                      <th className="w-20 px-3 py-3 text-right font-semibold">详情</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5DFD3]">
                    {activeTopic.rows.map((row) => {
                      const links = getFrameworkLinks(row.frameworkId);
                      return (
                        <tr key={row.frameworkId} className="align-top transition-colors hover:bg-[#FBF9F5]">
                          <td className="bg-[#FBF9F5]/60 px-4 py-3.5 font-semibold text-[#1C1917] whitespace-nowrap">
                            {links ? (
                              <a
                                href={links.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 hover:text-[#1E3A8A] hover:underline underline-offset-2"
                              >
                                <span>{row.frameworkName}</span>
                                <ExternalLink className="h-3 w-3 shrink-0 text-[#78716C]" aria-hidden="true" />
                              </a>
                            ) : (
                              row.frameworkName
                            )}
                          </td>
                          {row.cells.map((cell, idx) => (
                            <td
                              key={`${row.frameworkId}-${idx}`}
                              className="px-3.5 py-3.5 leading-relaxed text-[#44403C]"
                            >
                              {cell}
                            </td>
                          ))}
                          <td className="px-3 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectFrameworkAndSubsystem(row.frameworkId, activeTopic.id);
                                document.getElementById('deep-dive')?.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className="inline-flex items-center gap-1 rounded border border-[#E5DFD3] px-2 py-1 text-[11px] font-medium text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <span>源码</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <>
            <div
              role="tablist"
              aria-label="六大子系统源码实现专题"
              className="mt-6 flex flex-wrap gap-2"
            >
              {SUBSYSTEM_IMPLEMENTATION_TABS.map((tab) => {
                const isSelected = tab.key === activeImplKey;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveImplKey(tab.key)}
                    className={`rounded-md border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FBF9F5]'
                        : 'border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:border-[#D6CEBE] hover:text-[#1C1917]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-6">
              <div className="border-b border-[#E5DFD3] pb-4">
                <h3 className="font-editorial text-xl font-semibold text-[#1C1917]">
                  {activeImplTab.label} · 八大框架仓库源码路径与实现机制对照
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                  聚焦维度：{activeImplTab.shortDesc}。点击右侧“代码”可直接跳转至下方单体剖析区查看对应核心代码实现片段。
                </p>
              </div>

              <div className="mt-5">
                <FlowDiagram spec={SUBSYSTEM_DIAGRAMS[activeImplKey]} />
              </div>

              <div className="mt-5 overflow-x-auto rounded-md border border-[#E5DFD3]">
                <table className="w-full min-w-[840px] table-fixed border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5DFD3] bg-[#F3EFE7] text-[#1C1917]">
                      <th className="w-[10%] px-3.5 py-3 font-semibold">框架</th>
                      <th className="w-[22%] px-3.5 py-3 font-semibold">核心源码模块路径（可跳转）</th>
                      <th className="w-[21%] px-3.5 py-3 font-semibold">关键类 / 函数 / 协议符号</th>
                      <th className="w-[40%] px-3.5 py-3 font-semibold">底层代码实现机制</th>
                      <th className="w-[7%] px-3 py-3 text-right font-semibold">片段</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5DFD3]">
                    {frameworks.map((fw) => {
                      const detail = (CODE_IMPLEMENTATIONS[fw.id] ?? []).find(
                        (item) => item.subsystem === activeImplKey
                      );
                      if (!detail) return null;
                      const links = getFrameworkLinks(fw.id);
                      const sourceLinks = parseSourceFileLinks(fw.id, detail.sourceFiles);
                      return (
                        <tr key={fw.id} className="align-top transition-colors hover:bg-[#FBF9F5]">
                          <td className="bg-[#FBF9F5]/60 px-3.5 py-3.5 font-semibold text-[#1C1917] break-words">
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
                          </td>
                          <td className="px-3.5 py-3.5 font-mono-tabular text-[11px] leading-relaxed text-[#1E3A8A] break-all">
                            <div className="flex flex-col gap-1">
                              {sourceLinks.map((srcLink) => (
                                <a
                                  key={`${fw.id}-${srcLink.label}`}
                                  href={srcLink.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-start gap-1 hover:underline underline-offset-2"
                                >
                                  <span className="break-all">{srcLink.label}</span>
                                  <ExternalLink className="mt-0.5 h-2.5 w-2.5 shrink-0 opacity-75" aria-hidden="true" />
                                </a>
                              ))}
                            </div>
                          </td>
                          <td className="px-3.5 py-3.5 font-mono-tabular text-[11px] leading-relaxed text-[#1C1917] break-words">
                            {detail.coreSymbols}
                          </td>
                          <td className="px-3.5 py-3.5 leading-relaxed text-[#44403C] break-words">
                            {detail.mechanism}
                          </td>
                          <td className="px-3 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectFrameworkAndSubsystem(fw.id, activeImplKey);
                                document.getElementById('deep-dive')?.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className="inline-flex items-center gap-1 rounded border border-[#E5DFD3] px-2 py-1 text-[11px] font-medium text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <span>代码</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

