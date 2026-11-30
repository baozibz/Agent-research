import { ArrowUpRight } from 'lucide-react';
import type { FunctionalSubsystemTopic } from '../data/frameworks';
import { findFunctionalTopicById } from '../utils/reportLogic';

interface FunctionalDeepDiveProps {
  topics: FunctionalSubsystemTopic[];
  activeTopicId: FunctionalSubsystemTopic['id'];
  onSelectTopic: (id: FunctionalSubsystemTopic['id']) => void;
  onSelectFramework: (id: string) => void;
}

export function FunctionalDeepDive({
  topics,
  activeTopicId,
  onSelectTopic,
  onSelectFramework,
}: FunctionalDeepDiveProps) {
  const activeTopic = findFunctionalTopicById(topics, activeTopicId);

  return (
    <section id="functional-subsystems" className="scroll-mt-20 border-b border-[#E5DFD3] bg-[#F3EFE7]/40 py-14">
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1C1917] sm:text-3xl">
              02. 五大核心功能子系统技术深挖
            </h2>
            <p className="mt-2 max-w-[74ch] text-sm leading-relaxed text-[#57534E]">
              穿透表层特性清单，按“沙箱内核与系统调用”、“权限策略与死循环熔断”、“任务调度与实时纠偏”、“记忆治理与 KV Cache 优化”、“多智能体与跨框架协议”五大功能专题展开细粒度工程对比。
            </p>
          </div>
        </div>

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
                {activeTopic.rows.map((row) => (
                  <tr key={row.frameworkId} className="align-top transition-colors hover:bg-[#FBF9F5]">
                    <td className="bg-[#FBF9F5]/60 px-4 py-3.5 font-semibold text-[#1C1917] whitespace-nowrap">
                      {row.frameworkName}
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
                          onSelectFramework(row.frameworkId);
                          document.getElementById('deep-dive')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1 rounded border border-[#E5DFD3] px-2 py-1 text-[11px] font-medium text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>架构</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </td>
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
