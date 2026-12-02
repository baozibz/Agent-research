import { ArrowUpRight, RotateCcw } from 'lucide-react';
import type { TaskProfile } from '../data/frameworks';
import type { AgentTaskProfile } from '../data/agent/agentFrameworks';
import type { SandboxTaskProfile } from '../data/sandbox/sandboxFrameworks';
import type {
  AgentCompatibilityResult,
  FrameworkCompatibilityResult,
  ReportTrack,
  SandboxCompatibilityResult,
  SortField,
} from '../utils/reportLogic';

interface TaskCompatibilityDashboardProps {
  track: ReportTrack;
  tasks: (TaskProfile | AgentTaskProfile | SandboxTaskProfile)[];
  selectedTaskIds: string[];
  onToggleTask: (taskId: string) => void;
  onSetTasks: (taskIds: string[]) => void;
  onClearTasks: () => void;
  results: (
    | FrameworkCompatibilityResult
    | AgentCompatibilityResult
    | SandboxCompatibilityResult
  )[];
  sortBy: SortField;
  onSortByTaskFit: () => void;
  onInspectFramework: (frameworkId: string) => void;
}

export function TaskCompatibilityDashboard({
  track,
  tasks,
  selectedTaskIds,
  onToggleTask,
  onSetTasks,
  onClearTasks,
  results,
  sortBy,
  onSortByTaskFit,
  onInspectFramework,
}: TaskCompatibilityDashboardProps) {
  const isMemory = track === 'memory';
  const isAgent = track === 'agent';
  const bestCount = results.filter((item) => item.tier === 'best').length;

  return (
    <aside
      aria-label={
        isMemory
          ? '基于业务负载的记忆系统匹配仪表盘'
          : isAgent
            ? '基于工程需求的 Agent 框架匹配仪表盘'
            : '基于安全与基础设施约束的沙箱匹配仪表盘'
      }
      className="rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-4 lg:sticky lg:top-20"
    >
      <div className="flex items-start justify-between gap-2 border-b border-[#E5DFD3] pb-3">
        <div>
          <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
            负载兼容性仪表盘
          </h3>
          <p className="mt-0.5 text-[11.5px] leading-snug text-[#57534E]">
            {isMemory
              ? '勾选记忆负载与约束条件，实时计算匹配度并高亮左侧对比表。'
              : isAgent
                ? '勾选研发需求与安全约束，实时计算匹配度并高亮左侧框架表。'
                : '勾选沙箱安全边界与环境约束，实时计算契合度并高亮左侧矩阵。'}
          </p>
        </div>
        {selectedTaskIds.length > 0 && (
          <button
            type="button"
            onClick={onClearTasks}
            className="inline-flex items-center gap-1 rounded border border-[#E5DFD3] bg-[#FBF9F5] px-2 py-1 text-[11px] font-medium text-[#57534E] hover:bg-[#F3EFE7] hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>清空</span>
          </button>
        )}
      </div>

      <fieldset className="mt-3">
        <legend className="text-xs font-semibold text-[#1C1917]">
          目标工作负载与技术约束（可多选）
        </legend>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {tasks.map((task) => {
            const checked = selectedTaskIds.includes(task.id);
            return (
              <label
                key={task.id}
                title={task.shortDesc}
                className={`flex min-h-[44px] cursor-pointer items-start gap-2 rounded-md border px-2.5 py-2 transition-colors ${
                  checked
                    ? 'border-[#1E3A8A] bg-[#EFF6FF]/70'
                    : 'border-[#E5DFD3] bg-[#FBF9F5] hover:border-[#D6CEBE] hover:bg-[#F3EFE7]/60'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleTask(task.id)}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-[#D6CEBE] accent-[#1E3A8A] cursor-pointer"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11.5px] font-semibold text-[#1C1917]">
                    {task.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-[#57534E]">
                    {task.keyRequirements}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-3.5 border-t border-[#E5DFD3] pt-3">
        {selectedTaskIds.length === 0 ? (
          <div className="py-2">
            <p className="text-xs leading-relaxed text-[#57534E]">
              当前未勾选任何负载条件。请勾选上方复选框，或直接选用常见工程组合：
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {isMemory ? (
                <>
                  <button
                    type="button"
                    onClick={() => onSetTasks(['chat-personalization', 'pg-single-stack'])}
                    className="rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1.5 text-[11px] font-medium text-[#1C1917] hover:bg-[#F3EFE7] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    对话画像 + 单栈 PG
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetTasks(['temporal-facts', 'multihop-graph'])}
                    className="rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1.5 text-[11px] font-medium text-[#1C1917] hover:bg-[#F3EFE7] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    双时态 + 多跳图谱
                  </button>
                </>
              ) : isAgent ? (
                <>
                  <button
                    type="button"
                    onClick={() => onSetTasks(['sandbox-isolation', 'cli-coding'])}
                    className="rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1.5 text-[11px] font-medium text-[#1C1917] hover:bg-[#F3EFE7] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    强沙箱 + 日常编程
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetTasks(['scheduled-automation', 'multi-agent-team'])}
                    className="rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1.5 text-[11px] font-medium text-[#1C1917] hover:bg-[#F3EFE7] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    定时批跑 + 多智能体
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onSetTasks(['untrusted-code', 'sub150ms-coldstart'])}
                    className="rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1.5 text-[11px] font-medium text-[#1C1917] hover:bg-[#F3EFE7] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    强隔离 + &lt;150ms 快启
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetTasks(['egress-credential-vault', 'k8s-multitenant'])}
                    className="rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1.5 text-[11px] font-medium text-[#1C1917] hover:bg-[#F3EFE7] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    凭据防漏 + K8s 多租户
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[#1C1917]">
                兼容性评估排行
                <span className="ml-1.5 font-mono-tabular font-normal text-[#57534E]">
                  · {bestCount} 款高度契合
                </span>
              </div>
              {sortBy !== 'taskFit' && (
                <button
                  type="button"
                  onClick={onSortByTaskFit}
                  className="text-[11px] font-medium text-[#1E3A8A] underline-offset-2 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  矩阵按契合度排序
                </button>
              )}
            </div>

            <div className="mt-2 divide-y divide-[#E5DFD3]" data-testid="compatibility-results">
              {results.map((item) => {
                const isBest = item.tier === 'best';
                const isGood = item.tier === 'good';
                const barColor = isBest
                  ? 'bg-[#1E3A8A]'
                  : isGood
                    ? 'bg-[#14532D]'
                    : 'bg-[#D6CEBE]';
                const labelClass = isBest
                  ? 'text-[#1E3A8A] font-semibold'
                  : isGood
                    ? 'text-[#14532D] font-medium'
                    : 'text-[#78716C]';

                return (
                  <div
                    key={item.framework.id}
                    className={`py-2 first:pt-1 last:pb-0 ${
                      isBest ? 'opacity-100' : isGood ? 'opacity-90' : 'opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onInspectFramework(item.framework.id);
                          document.getElementById('deep-dive')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="group inline-flex items-center gap-1 text-left text-xs font-semibold text-[#1C1917] hover:text-[#1E3A8A] cursor-pointer"
                      >
                        <span>{item.framework.shortName}</span>
                        <ArrowUpRight
                          className="h-3 w-3 text-[#78716C] group-hover:text-[#1E3A8A]"
                          aria-hidden="true"
                        />
                      </button>

                      <div className="flex items-center gap-1.5 text-[11px] font-mono-tabular whitespace-nowrap">
                        <span className={labelClass}>{item.tierLabel}</span>
                        <span className="text-[#57534E]" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-semibold text-[#1C1917]">{item.score}%</span>
                      </div>
                    </div>

                    <div
                      className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#F3EFE7]"
                      role="progressbar"
                      aria-valuenow={item.score}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${item.framework.shortName} 负载契合度 ${item.score}%`}
                    >
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${item.score}%` }}
                      />
                    </div>

                    {item.matchedReasons[0] && (
                      <p className="mt-1 text-[11px] leading-snug text-[#57534E]">
                        {selectedTaskIds.length > 1
                          ? `${item.matchedReasons[0].taskLabel}：${item.matchedReasons[0].reason}`
                          : item.matchedReasons[0].reason}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
