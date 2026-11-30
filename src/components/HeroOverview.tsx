import type { AgentFramework } from '../data/frameworks';

interface HeroOverviewProps {
  frameworks: AgentFramework[];
  selectedFrameworkId: string;
  onSelectFramework: (id: string) => void;
}

export function HeroOverview({
  frameworks,
  selectedFrameworkId,
  onSelectFramework,
}: HeroOverviewProps) {
  return (
    <section id="overview" className="scroll-mt-20 border-b border-[#E5DFD3] pt-10 pb-12">
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-medium text-[#57534E]">
                <span>2026 年 11 月</span>
                <span aria-hidden="true">·</span>
                <span>开源 Agent 技术调研专刊</span>
                <span aria-hidden="true">·</span>
                <span>OpenCode / DeepSeek Harness (dsh) / Pi / OpenHands / Goose / LangGraph</span>
              </div>

              <h1 className="font-editorial headline-balance text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.16]">
                开源 AI Agent 框架架构设计、核心机制与生态全景调研报告
              </h1>

              <p className="mt-5 max-w-[68ch] text-base leading-relaxed text-[#44403C]">
                2025 至 2026 年间，随着基础模型工具调用与代码生成能力趋于成熟，开源智能体生态分化出两条主线：以{' '}
                <strong className="font-semibold text-[#1C1917]">OpenCode、DeepSeek Harness (dsh)、Pi、OpenHands、Goose</strong>{' '}
                为代表的新一代编码与通用运行时底座（Agent Harness），以及以{' '}
                <strong className="font-semibold text-[#1C1917]">LangGraph、CrewAI、AutoGen</strong>{' '}
                为代表的通用工作流与多智能体编排框架。本报告围绕沙箱隔离、权限控制、任务调度、记忆管理、多智能体协作与开发体验展开系统性剖析。
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#E5DFD3] pt-6 sm:grid-cols-2">
              <div>
                <h2 className="font-sans text-sm font-semibold text-[#1C1917]">
                  流派一：Agent Harness 运行时底座
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                  直接面向工具执行循环、Diff 编辑、终端 PTY、LSP 反馈与上下文压缩，强调事件溯源、策略拦截与开箱即用或极简可插拔内核。
                </p>
              </div>
              <div>
                <h2 className="font-sans text-sm font-semibold text-[#1C1917]">
                  流派二：通用多智能体编排引擎
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                  聚焦业务状态机、Checkpointer 断点持久化、角色扮演委派与分布式 Actor 消息拓扑，将沙箱与具体工具交由开发者按需接入。
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-5 lg:col-span-5">
            <div className="flex items-baseline justify-between border-b border-[#E5DFD3] pb-3">
              <div>
                <h2 className="font-sans text-sm font-semibold text-[#1C1917]">
                  架构定位坐标图（交互点击下钻）
                </h2>
                <p className="mt-0.5 text-xs text-[#57534E]">
                  横轴：内核极简/编排自由度 → 开箱即用集成度 · 纵轴：宿主直跑 → 强容器隔离
                </p>
              </div>
            </div>

            <div className="relative mt-4 flex-1">
              <svg
                viewBox="0 0 460 300"
                className="h-full w-full min-h-[250px]"
                role="img"
                aria-label="八大开源 Agent 框架架构定位坐标图"
              >
                <rect x="44" y="16" width="396" height="244" fill="#FBF9F5" stroke="#E5DFD3" strokeWidth="1" />
                <line x1="242" y1="16" x2="242" y2="260" stroke="#D6CEBE" strokeDasharray="3 3" />
                <line x1="44" y1="138" x2="440" y2="138" stroke="#D6CEBE" strokeDasharray="3 3" />

                <text x="54" y="30" fontSize="10" fill="#78716C">
                  强隔离 / 自由编排
                </text>
                <text x="430" y="30" textAnchor="end" fontSize="10" fill="#78716C">
                  强隔离 / 全栈集成
                </text>
                <text x="54" y="252" fontSize="10" fill="#78716C">
                  轻量内核 / 宿主直跑
                </text>
                <text x="430" y="252" textAnchor="end" fontSize="10" fill="#78716C">
                  本地原生 / 开箱即用
                </text>

                <text x="242" y="284" textAnchor="middle" fontSize="11" fill="#57534E">
                  极简内核与底层编排 ←——————————→ 全栈 Harness 集成度
                </text>
                <text
                  x="16"
                  y="138"
                  textAnchor="middle"
                  fontSize="11"
                  fill="#57534E"
                  transform="rotate(-90 16 138)"
                >
                  隔离强度与安全边界
                </text>

                {frameworks.map((fw) => {
                  const cx = 56 + (fw.paradigmAxisX / 100) * 368;
                  const cy = 246 - (fw.paradigmAxisY / 100) * 212;
                  const isSelected = fw.id === selectedFrameworkId;
                  const isHarness = fw.category === 'harness';
                  const fill = isSelected ? '#1E3A8A' : isHarness ? '#9A3412' : '#14532D';
                  const labelAlignRight = fw.paradigmAxisX > 72;

                  return (
                    <g
                      key={fw.id}
                      onClick={() => {
                        onSelectFramework(fw.id);
                        document.getElementById('deep-dive')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="cursor-pointer"
                    >
                      {isSelected && (
                        <circle cx={cx} cy={cy} r="13" fill="none" stroke="#1E3A8A" strokeWidth="1.5" opacity="0.45" />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isSelected ? 7.5 : 6}
                        fill={fill}
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                      <text
                        x={labelAlignRight ? cx - 10 : cx + 10}
                        y={cy + 4}
                        textAnchor={labelAlignRight ? 'end' : 'start'}
                        fontSize="11"
                        fontWeight={isSelected ? '700' : '500'}
                        fill={isSelected ? '#1E3A8A' : '#1C1917'}
                      >
                        {fw.shortName}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DFD3] pt-3 text-xs text-[#57534E]">
              <span>编码 Harness：陶土棕标记</span>
              <span>通用编排引擎：深林绿标记</span>
              <span>点击节点跳转至深度剖析</span>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#E5DFD3] pt-6 md:grid-cols-4">
          <div className="rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3.5">
            <div className="text-xs text-[#57534E]">深度调研框架</div>
            <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[#1C1917]">8 款</div>
            <div className="mt-0.5 text-xs text-[#78716C]">5 Harness + 3 通用编排</div>
          </div>
          <div className="rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3.5">
            <div className="text-xs text-[#57534E]">核心对比维度</div>
            <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[#1C1917]">7 项</div>
            <div className="mt-0.5 text-xs text-[#78716C]">沙箱 · 权限 · 调度 · 记忆 · 协作 · 生态 · DX</div>
          </div>
          <div className="rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3.5">
            <div className="text-xs text-[#57534E]">最高安全隔离标准</div>
            <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[#1C1917]">MicroVM</div>
            <div className="mt-0.5 text-xs text-[#78716C]">OpenHands 原生 / dsh E2B / Docker</div>
          </div>
          <div className="rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3.5">
            <div className="text-xs text-[#57534E]">2026 事实互操作协议</div>
            <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[#1C1917]">MCP / ACP</div>
            <div className="mt-0.5 text-xs text-[#78716C]">工具连接标准化与跨代理协作</div>
          </div>
        </div>
      </div>
    </section>
  );
}
