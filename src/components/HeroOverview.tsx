import type { MemoryFramework } from '../data/frameworks';
import type { AgentFramework } from '../data/agent/agentFrameworks';
import type { SandboxFramework } from '../data/sandbox/sandboxFrameworks';
import type { ReportTrack } from '../utils/reportLogic';

interface HeroOverviewProps {
  track: ReportTrack;
  frameworks: (MemoryFramework | AgentFramework | SandboxFramework)[];
  selectedFrameworkId: string;
  onSelectFramework: (id: string) => void;
}

export function HeroOverview({
  track,
  frameworks,
  selectedFrameworkId,
  onSelectFramework,
}: HeroOverviewProps) {
  const isMemory = track === 'memory';
  const isAgent = track === 'agent';

  return (
    <section id="overview" className="scroll-mt-20 border-b border-[#E5DFD3] pt-10 pb-12">
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-medium text-[#57534E]">
                <span>{isMemory || isAgent ? '2026 年 11 月' : '2026 年 12 月'}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {isMemory
                    ? '业界 Agent 记忆系统深度调研专刊'
                    : isAgent
                      ? '业界开源 AI Agent 框架深度调研专刊'
                      : '业界先进 AI Agent 沙箱深度调研专刊'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {isMemory
                    ? 'Mem0 / Hindsight / OpenViking / LightRAG / Cognee / Graphiti / Letta / MemOS'
                    : isAgent
                      ? 'OpenCode / DSH / Pi / Codex CLI / Goose / Cline / OpenHands SDK / LangGraph'
                      : 'Firecracker / gVisor / Kata / libkrun / E2B / OpenSandbox / microsandbox / K8s Agent Sandbox'}
                </span>
              </div>

              <h1 className="font-editorial headline-balance text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.16]">
                {isMemory
                  ? 'AI Agent 记忆系统架构设计、存储引擎对比与源码实现深度调研报告'
                  : isAgent
                    ? 'AI Agent 开源框架架构设计、沙箱权限、调度协同与源码实现深度调研报告'
                    : 'AI Agent 沙箱隔离架构、安全内核与源码实现深度调研报告'}
              </h1>

              {isMemory ? (
                <p className="mt-5 max-w-[68ch] text-base leading-relaxed text-[#44403C]">
                  2025 至 2026 年间，AI Agent 记忆基础设施彻底走出早期“聊天记录塞进单一向量库 Top-K”的粗放阶段，分化出两大技术演进阵营：以{' '}
                  <strong className="font-semibold text-[#1C1917]">Mem0、Hindsight、OpenViking、Letta</strong>{' '}
                  为代表的 PostgreSQL 单库融合与分级文件系统流派，以及以{' '}
                  <strong className="font-semibold text-[#1C1917]">LightRAG、Cognee、Graphiti (Zep)、MemOS</strong>{' '}
                  为代表的属性图谱、双时态演化与多基质记忆操作系统。本报告深入源码级实现与 PostgreSQL vs Neo4j 存储底座权衡展开系统剖析。
                </p>
              ) : isAgent ? (
                <p className="mt-5 max-w-[68ch] text-base leading-relaxed text-[#44403C]">
                  2025 至 2026 年间，开源 AI Agent 框架彻底超越“简单循环拼接 Prompt”的玩具期，分化为两大工程阵营：以{' '}
                  <strong className="font-semibold text-[#1C1917]">OpenCode、DSH (DeepSeek Harness)、Pi、Codex CLI</strong>{' '}
                  为代表的 CLI / Harness 微内核流派，以及以{' '}
                  <strong className="font-semibold text-[#1C1917]">Goose、Cline、OpenHands SDK、LangGraph</strong>{' '}
                  为代表的 MCP 扩展总线、IDE 协同、云原生容器沙箱与 Pregel 状态图编排引擎。本报告深入真实仓源码剖解其核心机制。
                </p>
              ) : (
                <p className="mt-5 max-w-[68ch] text-base leading-relaxed text-[#44403C]">
                  2025 至 2026 年间，共享内核的裸 Docker 容器已无法阻挡自主执行不可信代码的 AI Agent 越权逃逸与凭据窃密风险，业界沙箱演进为两大互补层级：以{' '}
                  <strong className="font-semibold text-[#1C1917]">Firecracker、gVisor、Kata Containers、libkrun</strong>{' '}
                  为核心的硬件虚拟化微虚机与用户态安全内核底座，以及以{' '}
                  <strong className="font-semibold text-[#1C1917]">E2B、OpenSandbox、microsandbox、K8s Agent Sandbox</strong>{' '}
                  为核心的 UFFD 懒加载、Active Credential Vault 与云原生 WarmPool 编排平台。
                </p>
              )}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#E5DFD3] pt-6 sm:grid-cols-2">
              {isMemory ? (
                <>
                  <div>
                    <h2 className="font-sans text-sm font-semibold text-[#1C1917]">
                      阵营一：PG 单库 / 向量 / 分级文件系统
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                      以单栈 PostgreSQL（pgvector + GIN tsvector + CTE）或类 POSIX/Git 虚拟目录树组织 L0/L1/L2 记忆分层，兼具低运维复杂度、ACID 事务与极致 Token 预算控制。
                    </p>
                  </div>
                  <div>
                    <h2 className="font-sans text-sm font-semibold text-[#1C1917]">
                      阵营二：图谱 / 双时态 / Memory OS
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                      依托 Neo4j、FalkorDB、Apache AGE 等引擎建模实体关系与 valid_at/invalid_at 双时态演化，甚至将稳定记忆进一步下沉为 KV Cache 与 LoRA 参数基质。
                    </p>
                  </div>
                </>
              ) : isAgent ? (
                <>
                  <div>
                    <h2 className="font-sans text-sm font-semibold text-[#1C1917]">
                      阵营一：CLI / Harness / 微内核流派
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                      聚焦毫秒级启动、OS 原生微沙箱（Bubblewrap/Landlock/Seatbelt）、Git Worktree 隔离、Steering 实时转向与 Cordis/Effect 高内聚插件内核。
                    </p>
                  </div>
                  <div>
                    <h2 className="font-sans text-sm font-semibold text-[#1C1917]">
                      阵营二：扩展总线 / IDE / 容器 / 状态图
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                      覆盖 MCP/ACP 生态总线与 Cron Recipe 调度（Goose）、Shadow Git 人机 Diff 审查（Cline）、Docker/K8s 热池沙箱（OpenHands）与 Pregel 持久中断编排（LangGraph）。
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <h2 className="font-sans text-sm font-semibold text-[#1C1917]">
                      阵营一：虚拟化与内核隔离底座
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                      涵盖 Rust KVM MicroVM 黄金标杆 Firecracker、无需 KVM 的 Go 用户态内核 gVisor、支持 GPU/TDX 的 Kata Containers 以及跨 Linux KVM 与 macOS HVF 的嵌入式微内核 libkrun。
                    </p>
                  </div>
                  <div>
                    <h2 className="font-sans text-sm font-semibold text-[#1C1917]">
                      阵营二：AI Agent 沙箱编排平台
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                      聚焦 UFFD 按需缺页与 NBD 差分快照（E2B）、MITM Credential Vault 零秘钥出站（OpenSandbox）、32MB 分片自托管微虚机（microsandbox）与 Kubernetes SIG WarmPool CRD 规范。
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] p-5 lg:col-span-5">
            <div className="flex items-baseline justify-between border-b border-[#E5DFD3] pb-3">
              <div>
                <h2 className="font-sans text-sm font-semibold text-[#1C1917]">
                  {isMemory
                    ? '记忆系统范式定位坐标图（交互点击下钻）'
                    : isAgent
                      ? 'Agent 框架架构定位坐标图（交互点击下钻）'
                      : '沙箱引擎架构定位坐标图（交互点击下钻）'}
                </h2>
                <p className="mt-0.5 text-xs text-[#57534E]">
                  {isMemory
                    ? '横轴：扁平/块存储 → 图谱/统一上下文库 · 纵轴：轻量中间件 → 时序/自演化引擎'
                    : isAgent
                      ? '横轴：轻量本地原语 → 强沙箱容器/状态图 · 纵轴：单线研发工具 → 平台化调度编排'
                      : '横轴：底层隔离底座 → 全栈 Agent 编排控制面 · 纵轴：单机轻量嵌入 → 多租户强快照云集群'}
                </p>
              </div>
            </div>

            <div className="relative mt-4 flex-1">
              <svg
                viewBox="0 0 460 300"
                className="h-full w-full min-h-[250px]"
                role="img"
                aria-label={
                  isMemory
                    ? '八大主流开源 Agent 记忆系统范式定位坐标图'
                    : isAgent
                      ? '八大主流开源 AI Agent 框架架构定位坐标图'
                      : '八大业界主流 AI Agent 沙箱与隔离内核定位坐标图'
                }
              >
                <rect x="44" y="16" width="396" height="244" fill="#FBF9F5" stroke="#E5DFD3" strokeWidth="1" />
                <line x1="242" y1="16" x2="242" y2="260" stroke="#D6CEBE" strokeDasharray="3 3" />
                <line x1="44" y1="138" x2="440" y2="138" stroke="#D6CEBE" strokeDasharray="3 3" />

                <text x="54" y="30" fontSize="10" fill="#78716C">
                  {isMemory ? '强自主 / 时序演化' : isAgent ? '强调度 / 插件微内核' : '高隔离 VMM / 用户态内核'}
                </text>
                <text x="430" y="30" textAnchor="end" fontSize="10" fill="#78716C">
                  {isMemory ? '双时态图谱 / Memory OS' : isAgent ? '容器热池 / Pregel 状态图' : 'UFFD / Vault / WarmPool 集群'}
                </text>
                <text x="54" y="252" fontSize="10" fill="#78716C">
                  {isMemory ? '轻量旁路事实中间件' : isAgent ? '极简终端原语 / IDE 协同' : '嵌入式库 / 跨平台微 VM'}
                </text>
                <text x="430" y="252" textAnchor="end" fontSize="10" fill="#78716C">
                  {isMemory ? '文档知识图谱检索' : isAgent ? 'OS 强沙箱本地 Harness' : '本地自托管一体化编排'}
                </text>

                <text x="242" y="284" textAnchor="middle" fontSize="11" fill="#57534E">
                  {isMemory
                    ? '扁平事实 / 块存储 ←——————————→ 图谱与分层上下文结构'
                    : isAgent
                      ? '宿主直跑 / 极简原语 ←——————————→ OS/容器隔离与确定性状态图'
                      : '底层 VMM / 用户态内核 ←——————————→ 全栈 Agent 编排控制面'}
                </text>
                <text
                  x="16"
                  y="138"
                  textAnchor="middle"
                  fontSize="11"
                  fill="#57534E"
                  transform="rotate(-90 16 138)"
                >
                  {isMemory
                    ? '时态演化、调度与自组织深度'
                    : isAgent
                      ? '多代理编排、调度与平台化复杂度'
                      : '多租户密度、快照与云原生编排复杂度'}
                </text>

                {frameworks.map((fw) => {
                  const cx = 56 + (fw.paradigmAxisX / 100) * 368;
                  const cy = 246 - (fw.paradigmAxisY / 100) * 212;
                  const isSelected = fw.id === selectedFrameworkId;
                  const isCampOne = isMemory
                    ? fw.category === 'pg-vector-fs'
                    : isAgent
                      ? fw.category === 'cli-harness'
                      : fw.category === 'isolation-kernel';
                  const fill = isSelected ? '#1E3A8A' : isCampOne ? '#9A3412' : '#14532D';
                  const labelAlignRight = fw.id === 'openviking' || fw.paradigmAxisX > 72;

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
              <span>
                {isMemory
                  ? 'PG / 向量 / FS 派：陶土棕标记'
                  : isAgent
                    ? 'CLI / Harness 派：陶土棕标记'
                    : '内核 / 隔离底座：陶土棕标记'}
              </span>
              <span>
                {isMemory
                  ? '图谱 / 时态 / OS 派：深林绿标记'
                  : isAgent
                    ? '总线 / 容器 / 图派：深林绿标记'
                    : '编排 / 平台派：深林绿标记'}
              </span>
              <span>点击节点跳转至深度剖析</span>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#E5DFD3] pt-6 md:grid-cols-4">
          <div className="min-w-0 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3.5">
            <div className="text-xs text-[#57534E]">
              {isMemory ? '深度剖析记忆系统' : isAgent ? '深度剖析开源框架' : '深度剖析沙箱项目'}
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[#1C1917]">8 款</div>
            <div className="mt-0.5 text-xs text-[#78716C] break-words">
              {isMemory
                ? '4 PG/向量/FS + 4 图谱/双时态/OS'
                : isAgent
                  ? '4 CLI/微内核 + 4 总线/容器/状态图'
                  : '4 内核隔离底座 + 4 编排控制面平台'}
            </div>
          </div>
          <div className="min-w-0 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3.5">
            <div className="text-xs text-[#57534E]">
              {isMemory ? '对比存储引擎底座' : isAgent ? '对比执行沙箱引擎' : '对比底层隔离技术'}
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[#1C1917]">6 类</div>
            <div className="mt-0.5 text-xs text-[#78716C] break-words">
              {isMemory
                ? 'PG(pgvector/AGE) · Neo4j · FalkorDB · Qdrant · FS'
                : isAgent
                  ? 'bwrap · Seatbelt · Landlock · Worktree · Docker · K8s'
                  : 'Firecracker · gVisor · Kata · libkrun · bwrap · Wasm'}
            </div>
          </div>
          <div className="min-w-0 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3.5">
            <div className="text-xs text-[#57534E]">核心机制与源码专题</div>
            <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[#1C1917]">6 大维度</div>
            <div className="mt-0.5 text-xs text-[#78716C] break-words">
              {isMemory
                ? '分层 · 抽取冲突 · 存储 · 召回 · 巩固 · 隔离'
                : isAgent
                  ? '沙箱 · 权限 · 调度 · 记忆 · 多智能体 · 扩展'
                  : '隔离 · 快照 · 文件 CoW · 凭据代理 · 守护 · 池化'}
            </div>
          </div>
          <div className="min-w-0 rounded-md border border-[#E5DFD3] bg-[#FFFFFF] px-4 py-3.5">
            <div className="text-xs text-[#57534E]">
              {isMemory || isAgent ? '2026 关键架构演进' : '2026 关键安全演进'}
            </div>
            <div className="mt-1 font-mono-tabular text-xl leading-tight font-semibold text-[#1C1917] sm:text-2xl">
              {isMemory ? 'Bi-Temporal' : isAgent ? 'OS Sandbox + AST' : 'MicroVM + Vault'}
            </div>
            <div className="mt-0.5 text-xs text-[#78716C] break-words">
              {isMemory
                ? '单库 PG · L0/L1/L2 · KV/Git 记忆'
                : isAgent
                  ? 'bwrap/Seatbelt · Steering · MCP/ACP'
                  : 'UFFD 懒加载 · WarmPool · MITM 秘钥代填'}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
