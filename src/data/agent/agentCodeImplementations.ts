export type AgentSubsystemImplementationKey =
  | 'sandbox'
  | 'permission'
  | 'scheduling'
  | 'memory'
  | 'multi_agent'
  | 'extensibility';

export interface AgentCodeImplementationDetail {
  subsystem: AgentSubsystemImplementationKey;
  subsystemLabel: string;
  sourceFiles: string;
  coreSymbols: string;
  mechanism: string;
  codeExcerpt: string;
}

export const AGENT_SUBSYSTEM_IMPLEMENTATION_TABS: {
  key: AgentSubsystemImplementationKey;
  label: string;
  shortDesc: string;
}[] = [
  { key: 'sandbox', label: '沙箱与执行隔离', shortDesc: 'bwrap / Landlock / Seatbelt / Worktree / Docker' },
  { key: 'permission', label: '权限与安全审批', shortDesc: 'ExecPolicy / PolicyRails / ClineIgnore / Judge' },
  { key: 'scheduling', label: '任务调度与后台循环', shortDesc: 'Schedule / Pregel Superstep / Inbox / Interrupt' },
  { key: 'memory', label: '上下文与记忆管理', shortDesc: 'Compaction / Condenser / ChatRecall / PG Store' },
  { key: 'multi_agent', label: '多智能体协同拓扑', shortDesc: 'Fork / Spawn / DelegateTool / Send() / Team' },
  { key: 'extensibility', label: '扩展与主循环内核', shortDesc: 'Effect / Cordis / ExtensionHooks / MCP / ACP' },
];

export const AGENT_CODE_IMPLEMENTATIONS: Record<string, AgentCodeImplementationDetail[]> = {
  opencode: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱与执行隔离',
      sourceFiles: 'packages/core/src/worktree.ts · packages/core/src/worktree/strategies.ts',
      coreSymbols: 'Worktree · StrategyID · DirectoryUnavailableError',
      mechanism:
        '不依赖重型容器，而是通过 Git Worktree（worktree/strategies.ts）为每个并发会话创建独立目录与分支副本，使代码编辑与测试运行互不污染主工作区，并支持外部目录边界告警。',
      codeExcerpt: `// packages/core/src/worktree.ts
export * as Worktree from "./worktree.js"
export type { Strategy, Editor } from "./worktree/strategies.js"
export { DirectoryUnavailableError } from "./worktree/directory.js"
export const StrategyID = Worktree.StrategyID
// 按策略创建/清理隔离工作目录，绑定独立 Git 分支与 PTY 会话`,
    },
    {
      subsystem: 'permission',
      subsystemLabel: '权限与安全审批',
      sourceFiles: 'packages/core/src/permission/policy.ts · packages/core/src/shell/permissions.ts',
      coreSymbols: 'PermissionPolicy · ignoresCase · ShellPermissions',
      mechanism:
        '使用 Shell AST 语法树拆解 Bash 复合命令提取真实可执行命令与路径，再通过 PermissionPolicy 规则匹配（支持平台大小写归一化与 Saved 规则持久化）决定 Allow / Deny / Ask。',
      codeExcerpt: `// packages/core/src/permission/policy.ts
export const pathActions = ["external_directory", "read", "edit"] as const
export function ignoresCase(action: string, resource?: string) {
  return process.platform === "win32" && pathActions.includes(action as any)
}
export type Policy = { readonly _tag: "rules"; readonly rules: readonly Rule[] }`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '任务调度与后台循环',
      sourceFiles: 'packages/core/src/session/background.ts · packages/core/src/automation/shell.ts',
      coreSymbols: 'SessionBackground · outstanding · list · AutomationShell',
      mechanism:
        '基于 Effect 协程追踪后台任务生命周期，SessionBackground.outstanding() 查询未完成作业，支持服务重启后的断点恢复与事件驱动式自动化脚本触发。',
      codeExcerpt: `// packages/core/src/session/background.ts
export const outstanding = Effect.fnUntraced(function* (filter: ListFilter) {
  // 从 SQLite 会话状态表恢复仍在运行或挂起的后台工具作业
})
export const list = Effect.fn("SessionBackground.list")(function* (filter) { ... })`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '上下文与记忆管理',
      sourceFiles: 'packages/core/src/session/compaction.ts',
      coreSymbols: 'SessionCompaction · Settings · Estimate · Trigger · Outcome',
      mechanism:
        '将对话状态持久化在 Drizzle + SQLite 中，SessionCompaction 在估算 Token 达到阈值时触发异步摘要压缩，保留关键工具输出摘要与最近轮次上下文。',
      codeExcerpt: `// packages/core/src/session/compaction.ts
export type Estimate = { readonly measured: number; readonly estimated: number }
export type Trigger = { readonly reason: "overflow" | "manual"; readonly auto: boolean }
export type Outcome = "compacted" | "skipped" | "failed"`,
    },
    {
      subsystem: 'multi_agent',
      subsystemLabel: '多智能体协同拓扑',
      sourceFiles: 'packages/core/src/session/execution/subagent-report.ts · packages/core/src/agent.ts',
      coreSymbols: 'SubagentReport · Outcome · Inbox · make',
      mechanism:
        '主 Agent 可在 Build/Plan/Explore 等内置专职角色间切换，并通过 SubagentReport.make() 建立子会话结果汇报邮箱（Inbox），自动将子任务中间日志清洗为结构化 Outcome 回传。',
      codeExcerpt: `// packages/core/src/session/execution/subagent-report.ts
export const make = (deps: Deps) => {
  // 监听子会话完成事件，封装 Outcome 与执行时长 Period 后投递主会话 Inbox
}`,
    },
    {
      subsystem: 'extensibility',
      subsystemLabel: '扩展与主循环内核',
      sourceFiles: 'packages/core/src/agent.ts · packages/core/src/mcp/client.ts',
      coreSymbols: 'Agent · MCPClient · Effect Layer',
      mechanism:
        '采用严格的 Client/Server 架构（Effect 依赖注入 + Hono HTTP/SSE），TUI、桌面端与 IDE 共用同一后端状态机；原生集成 LSP 诊断闭环与标准 MCP 客户端工具发现。',
      codeExcerpt: `// packages/core/src/mcp/client.ts & agent.ts
// 通过 Effect Service Layer 统一注入权限、会话、LSP 与 MCP 工具注册表
// TUI / Desktop / CLI 通过标准 RPC 协议并发订阅同一 Session 事件流`,
    },
  ],

  dsh: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱与执行隔离',
      sourceFiles: 'packages/sandbox/sandbox-local/src/profiles.ts · packages/sandbox/sandbox/src/escalation.ts · packages/shell/bash-sandbox/src/index.ts',
      coreSymbols: 'bwrapProfileArgs · landlockProfileArgs · seatbeltProfileArgs · SandboxEscalationError',
      mechanism:
        '在本地无需 Docker 即可直接生成跨平台 OS 内核沙箱策略参数：Linux 下支持 Bubblewrap 命名空间 + Landlock 文件系统限制，macOS 下生成 SBPL Seatbelt 配置；若越界触发 SandboxEscalationError 转交审批。',
      codeExcerpt: `// packages/sandbox/sandbox-local/src/profiles.ts
export function bwrapProfileArgs(policy: SandboxPolicy): string[] { ... }
export function landlockProfileArgs(policy: SandboxPolicy): string[] { ... }
export function seatbeltProfileArgs(policy: SandboxPolicy): string[] { ... }`,
    },
    {
      subsystem: 'permission',
      subsystemLabel: '权限与安全审批',
      sourceFiles: 'packages/interaction/permission-presets/src/types.ts · packages/sandbox/sandbox/src/escalation.ts',
      coreSymbols: 'PermissionCatalog · PermissionSelection · SandboxEscalationError',
      mechanism:
        '采用声明式分级权限预设目录（PermissionCatalog），支持只读安全、工作区可写、完全自主等多档预设，并与沙箱升级（Escalation）机制打通，允许单次危险命令临时提权。',
      codeExcerpt: `// packages/interaction/permission-presets/src/types.ts
export interface PermissionCatalog { presets: PresetOption[]; defaultPresetId: string }
export interface PermissionSelection { presetId: string; overrides?: Record<string, boolean> }`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '任务调度与后台循环',
      sourceFiles: 'packages/schedule/schedule/src/domain.ts · packages/core/agent-loop/src/inbox.ts',
      coreSymbols: 'ScheduleId · RecurringOccurrence · ScheduleLogError · DurableInbox',
      mechanism:
        '内置原生的 Cron / 周期性调度域模型（最小粒度 60 秒）与持久化 Inbox 队列，支持定时唤醒 Agent 执行巡检、批处理，并允许运行中随时通过 Inbox 队列插入人工转向指令。',
      codeExcerpt: `// packages/schedule/schedule/src/domain.ts
export const MIN_EVERY_INTERVAL_SECONDS = 60
export interface RecurringOccurrence { scheduleId: ScheduleIdType; runAt: Date }
export function ScheduleId(value: string): ScheduleIdType { ... }`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '上下文与记忆管理',
      sourceFiles: 'packages/compaction/compaction/src/checkpoint.ts',
      coreSymbols: 'compactCheckpointSource · isCompactCheckpointSource · ToolResultPruner',
      mechanism:
        '通过插件组合实现细粒度上下文压缩：compaction-tool-result-pruner 优先裁剪早期大体积工具输出与图片卸载（ImageOffload），达阈值时生成带唯一标记的 Checkpoint 摘要节点。',
      codeExcerpt: `// packages/compaction/compaction/src/checkpoint.ts
export type CompactionCheckpointSource = typeof COMPACT_CHECKPOINT_MARKER & {
  checkpointId: string
}
export function isCompactCheckpointSource(source: MessageSource): source is CompactionCheckpointSource`,
    },
    {
      subsystem: 'multi_agent',
      subsystemLabel: '多智能体协同拓扑',
      sourceFiles: 'packages/subagent/subagent/src/child-agent.ts · packages/subagent/subagent-fork-in-process/src/index.ts · packages/team/agent-team/src/client.ts',
      coreSymbols: 'resolveChildDepth · SubagentDepthError · parentAgentOptionsForDelegation · AgentTeam',
      mechanism:
        '同时支持轻量进程内 Fork（共享上下文检查点与插件容器）、独立子会话 Spawn 以及 AgentTeam 团队通信客户端，并强制用 resolveChildDepth 防止子代理无限递归分裂。',
      codeExcerpt: `// packages/subagent/subagent/src/child-agent.ts
export function resolveChildDepth(parent: Agent, maxDepth: number | undefined): number {
  const next = (parent.depth ?? 0) + 1
  if (maxDepth !== undefined && next > maxDepth) throw new SubagentDepthError(next, maxDepth)
  return next
}`,
    },
    {
      subsystem: 'extensibility',
      subsystemLabel: '扩展与主循环内核',
      sourceFiles: 'packages/core/agent-loop/src/agent.ts · packages/core/agent-loop/src/inbox.ts',
      coreSymbols: 'ReactLoopAgent · EpochHeader · AgentCancelCause',
      mechanism:
        '全仓基于 Cordis 微内核控制反转容器架构（Everything is a Plugin），ReactLoopAgent 核心仅保留 Epoch 级推理—工具循环与信号中断判定，UI、沙箱、权限、调度全部热插拔装配。',
      codeExcerpt: `// packages/core/agent-loop/src/agent.ts
export class ReactLoopAgent implements Agent {
  // 消费 Inbox 消息推进 Epoch，支持 AbortSignal 与插件服务动态注入
}`,
    },
  ],

  pi: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱与执行隔离',
      sourceFiles: 'packages/coding-agent/src/core/bash-executor.ts · packages/coding-agent/src/bun/sandbox-env-setup.ts',
      coreSymbols: 'executeBashWithOperations · BashExecutorOptions · bashSpawnHook',
      mechanism:
        '默认哲学是直接在宿主环境透明运行（无黑盒容器开销），但通过可插拔的 Operations 接口与 bashSpawnHook 允许用户将 Bash 执行无缝重定向到远程 SSH、Docker 或自定义沙箱环境。',
      codeExcerpt: `// packages/coding-agent/src/core/bash-executor.ts
export async function executeBashWithOperations(
  command: string,
  cwd: string,
  operations: BashOperations,
  options?: BashExecutorOptions,
): Promise<BashResult>`,
    },
    {
      subsystem: 'permission',
      subsystemLabel: '权限与安全审批',
      sourceFiles: 'packages/coding-agent/src/core/project-trust.ts · packages/coding-agent/src/core/extensions/runner.ts',
      coreSymbols: 'resolveProjectTrusted · ExtensionRunner · BeforeAgentStartTrigger',
      mechanism:
        '不设冗长的内置弹窗规则表，而是用 ProjectTrust 校验项目级本地配置可信度，并将命令白名单或审批拦截全部开放给开发者用几行 TypeScript Extension（tool_call / bashSpawnHook）自行编排。',
      codeExcerpt: `// packages/coding-agent/src/core/project-trust.ts
export async function resolveProjectTrusted(
  options: ResolveProjectTrustedOptions
): Promise<boolean>`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '任务调度与后台循环',
      sourceFiles: 'packages/agent/src/agent-loop.ts',
      coreSymbols: 'agentLoop · agentLoopContinue · runAgentLoop · AgentEventSink',
      mechanism:
        '提供极其精炼的响应式事件流主循环，内置 Steering 队列（在每轮工具执行间隙检查用户插队消息并提前终止后续冗余工具调用）与 Follow-up 队列。',
      codeExcerpt: `// packages/agent/src/agent-loop.ts
export function agentLoop(
  prompts: AgentMessage[],
  context: AgentContext,
  config: AgentLoopConfig,
  signal?: AbortSignal,
): EventStream<AgentEvent, AgentMessage[]>`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '上下文与记忆管理',
      sourceFiles: 'packages/coding-agent/src/core/session-manager.ts · packages/coding-agent/src/core/compaction/compaction.ts',
      coreSymbols: 'SessionManager · CompactionSettings · extractFileOperations',
      mechanism:
        '创新采用追加写 JSONL 树形结构存储所有对话（id / parentId 链接），支持 /tree 随时切换分支与 /fork 派生独立会话；Compaction 时自动提取期间读写过的文件清单写入分支摘要。',
      codeExcerpt: `// packages/coding-agent/src/core/compaction/compaction.ts
export interface CompactionSettings {
  enabled: boolean;
  reserveTokens: number;
  keepRecentTokens: number;
}
export const DEFAULT_COMPACTION_SETTINGS: CompactionSettings = { enabled: true, reserveTokens: 16384, keepRecentTokens: 20000 }`,
    },
    {
      subsystem: 'multi_agent',
      subsystemLabel: '多智能体协同拓扑',
      sourceFiles: 'packages/coding-agent/src/core/extensions/runner.ts · packages/agent/src/agent-loop.ts',
      coreSymbols: 'ForkHandler · NavigateTreeHandler · runAgentLoop',
      mechanism:
        '遵循“反黑盒框架”原则，核心包故意不内置隐式 Subagent 或自动 Plan 模式，而是鼓励开发者用 Extension 或 Bash 直接派生子 pi RPC 进程，实现 100% 可观察的显式多代理编排。',
      codeExcerpt: `// packages/coding-agent/src/core/extensions/runner.ts
export type ForkHandler = (entryId: string) => Promise<{ cancelled: boolean }>;
export type NavigateTreeHandler = (targetId: string, opts?: { summarize?: boolean }) => Promise<{ cancelled: boolean }>;`,
    },
    {
      subsystem: 'extensibility',
      subsystemLabel: '扩展与主循环内核',
      sourceFiles: 'packages/coding-agent/src/core/extensions/runner.ts · packages/coding-agent/src/core/bash-executor.ts',
      coreSymbols: 'BeforeAgentStartTrigger · ExtensionRunner · pi-ai',
      mechanism:
        '整个架构拆分为 pi-ai / pi-agent-core / pi-coding-agent / pi-tui 四个正交包；默认只暴露 read / write / edit / bash 四大原子工具，依靠 jiti 免编译加载用户的 TypeScript 扩展钩子。',
      codeExcerpt: `// packages/coding-agent/src/core/extensions/runner.ts
export type BeforeAgentStartTrigger =
  | { type: "user_input"; text: string }
  | { type: "steer"; text: string }
  | { type: "follow_up"; text: string };`,
    },
  ],

  codex: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱与执行隔离',
      sourceFiles: 'codex-rs/linux-sandbox/src/bwrap.rs · codex-rs/core/src/sandboxing/mod.rs',
      coreSymbols: 'expand_unreadable_globs · ExecRequest · DirectSandboxCommand',
      mechanism:
        '纯 Rust 编写零运行时外部依赖的 OS 原生强沙箱：Linux 使用 Bubblewrap + Seccomp BPF 系统调用过滤及可读根目录黑名单展开，macOS 使用 Seatbelt 限制磁盘写与直连网络，配合受控网络代理。',
      codeExcerpt: `// codex-rs/linux-sandbox/src/bwrap.rs
pub fn expand_unreadable_globs(
    writable_roots: &[AbsolutePathBuf],
    unreadable_globs: &[String],
) -> Vec<AbsolutePathBuf> { ... }`,
    },
    {
      subsystem: 'permission',
      subsystemLabel: '权限与安全审批',
      sourceFiles: 'codex-rs/execpolicy-rules/src/policy.rs · codex-rs/core/src/tools/sandboxing.rs',
      coreSymbols: 'RequirementsExecPolicy · Policy · MatchOptions',
      mechanism:
        '通过基于 Starlark/规则前缀匹配的 ExecPolicy 判定命令是否被允许、要求沙箱内执行、触发审批或直接禁止，同时记录 Policy 指纹并在用户选择“永久允许类似命令”时自动修订策略文件。',
      codeExcerpt: `// codex-rs/execpolicy-rules/src/policy.rs
pub struct RequirementsExecPolicy { policy: Policy }
impl RequirementsExecPolicy {
    pub fn fingerprint(&self) -> Vec<String> { ... }
}`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '任务调度与后台循环',
      sourceFiles: 'codex-rs/app-server/src/request_processors/turn_processor.rs',
      coreSymbols: 'turn_processor · TurnStart · Interrupt · SandboxPolicy',
      mechanism:
        '采用异步 Tokio 状态机管理 Turn 生命周期，支持外部客户端并发提交、Interrupt 中断正在执行的模型流或子命令，并在 app-server 模式中同时驱动多个会话。',
      codeExcerpt: `// codex-rs/app-server/src/request_processors/turn_processor.rs
// 接收用户 Turn 请求 -> 合并审批与沙箱覆盖参数 -> 启动并发模型推理与工具执行任务`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '上下文与记忆管理',
      sourceFiles: 'codex-rs/core/src/compact.rs',
      coreSymbols: 'AutoCompactionDisabled · build_compaction_replacement_history · run_compact_task',
      mechanism:
        '层级式发现项目根目录及各级目录的 AGENTS.md 注入规范，并在超限时由 compact.rs 调用远程或本地紧凑任务重建替换历史，同时强制在预算内截断过长历史消息防溢出。',
      codeExcerpt: `// codex-rs/core/src/compact.rs
pub(crate) async fn build_compaction_replacement_history(
    initial_context: &[ResponseItem],
    previous_items: &[ResponseItem],
    summary: &str,
) -> Vec<ResponseItem>`,
    },
    {
      subsystem: 'multi_agent',
      subsystemLabel: '多智能体协同拓扑',
      sourceFiles: 'codex-rs/core/src/agent/control/spawn.rs',
      coreSymbols: 'spawn_agent · effective_spawn_config · inherited_dynamic_tools',
      mechanism:
        '内置 Rust 原生 AgentControl 控制面，支持派生多角色子代理并配置生成深度与预算限额（Guards），父子代理通过异步 Mailbox 邮箱投递状态变更与交付报告。',
      codeExcerpt: `// codex-rs/core/src/agent/control/spawn.rs
pub(crate) async fn spawn_agent(
    &self,
    config: Config,
    prompt: UserInput,
    options: SpawnAgentOptions,
) -> CodexResult<ThreadId>`,
    },
    {
      subsystem: 'extensibility',
      subsystemLabel: '扩展与主循环内核',
      sourceFiles: 'codex-rs/core/src/sandboxing/mod.rs · codex-rs/core/src/tools/sandboxing.rs',
      coreSymbols: 'SandboxManager · Sandboxable · ToolRuntime',
      mechanism:
        '核心 Loop 用 Rust 构建高性能单二进制分发，向外提供 App Server JSON-RPC 协议接入 IDE/桌面端，并完整支持 stdio/SSE MCP Server 与动态工具继承。',
      codeExcerpt: `// codex-rs/core/src/sandboxing/mod.rs
// 所有 ToolRuntime 统一经过 SandboxManager 封装 ExecRequest 后分发给 OS 沙箱运行`,
    },
  ],

  goose: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱与执行隔离',
      sourceFiles: 'crates/goose/src/permission/permission_judge.rs · crates/goose/src/agents/extension_manager/mod.rs',
      coreSymbols: 'detect_read_only_requests · ExtensionManager · GooseMode',
      mechanism:
        'Goose 定位为本地开发与 MCP 工具编排框架，不强制接管 Linux 命名空间容器隔离，而是将执行边界建立在 GooseMode 运行档位、扩展目录授权与只读操作自动识别之上。',
      codeExcerpt: `// crates/goose/src/permission/permission_judge.rs
pub async fn detect_read_only_requests(
    tool_requests: &[ToolRequest],
) -> Vec<PermissionCheckResult>`,
    },
    {
      subsystem: 'permission',
      subsystemLabel: '权限与安全审批',
      sourceFiles: 'crates/goose/src/permission/permission_judge.rs',
      coreSymbols: 'PermissionCheckResult · detect_read_only_requests · SmartApprove',
      mechanism:
        '首创“规则 + LLM 辅助判别”的 SmartApprove 模式：先由静态 Inspector 检查工具声明与只读特征，模糊或高危写操作交由 PermissionJudge 结合会话语义判断自动放行或挂起询问。',
      codeExcerpt: `// crates/goose/src/permission/permission_judge.rs
pub struct PermissionCheckResult {
    pub approved: Vec<ToolRequest>,
    pub needs_approval: Vec<ToolRequest>,
    pub denied: Vec<ToolRequest>,
}`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '任务调度与后台循环',
      sourceFiles: 'crates/goose/src/scheduler/full.rs',
      coreSymbols: 'Scheduler · RunningTasksMap · read_validated_schedule_recipe',
      mechanism:
        '在 Rust 核心内原生产出完整调度引擎（scheduler/full.rs），可直接解析校验后的 YAML/JSON Recipe 模板文件，按 Cron 表达式后台自动创建独立会话跑批，并支持 CancellationToken 取消运行中作业。',
      codeExcerpt: `// crates/goose/src/scheduler/full.rs
type RunningTasksMap = HashMap<String, CancellationToken>;
type JobsMap = HashMap<String, (JobId, ScheduledJob)>;
fn read_validated_schedule_recipe(source_path: &Path) -> Result<Vec<u8>, SchedulerError>`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '上下文与记忆管理',
      sourceFiles: 'crates/goose/src/agents/platform_extensions/chatrecall.rs',
      coreSymbols: 'ChatRecallClient · handle_chatrecall · search_session_types',
      mechanism:
        '将跨会话记忆做成内置平台级 MCP 扩展 ChatRecall，Agent 需要回忆过往对话或技术方案时按需检索历史 Session 摘要，而非每次全量注入上下文窗口。',
      codeExcerpt: `// crates/goose/src/agents/platform_extensions/chatrecall.rs
pub struct ChatRecallClient { ... }
impl ChatRecallClient {
    async fn handle_chatrecall(&self, query: &str) -> Result<Vec<Content>, Error> { ... }
}`,
    },
    {
      subsystem: 'multi_agent',
      subsystemLabel: '多智能体协同拓扑',
      sourceFiles: 'crates/goose/src/agents/platform_extensions/summon.rs',
      coreSymbols: 'SummonClient · DelegateParams · discover_filesystem_sources',
      mechanism:
        '通过 Summon 平台扩展（summon.rs）将子代理创建、多目录上下文发现（Skills/Agents/Recipes）与同步/异步委派统一暴露为标准化工具接口，让主代理按需召唤专职子代理。',
      codeExcerpt: `// crates/goose/src/agents/platform_extensions/summon.rs
pub struct DelegateParams { pub instructions: String, pub async_run: Option<bool> }
pub fn discover_filesystem_sources(working_dir: &Path) -> Vec<SourceEntry>`,
    },
    {
      subsystem: 'extensibility',
      subsystemLabel: '扩展与主循环内核',
      sourceFiles: 'crates/goose/src/agents/extension_manager/mod.rs · crates/goose/src/agents/active_run.rs',
      coreSymbols: 'ExtensionManager · ExtensionMutation · active_run',
      mechanism:
        '由 Agentic AI Foundation (AAIF) 主导，把一切能力（本地开发、终端、Memory、Summon 甚至第三方集成）完全统一在 MCP（Model Context Protocol）扩展协议与 ACP 服务端协议之下。',
      codeExcerpt: `// crates/goose/src/agents/extension_manager/mod.rs
pub enum ExtensionMutation { Added(String), Removed(String) }
// 支持模型在对话期间动态加载/卸载 MCP Extension，实现按需工具扩展`,
    },
  ],

  cline: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱与执行隔离',
      sourceFiles: 'apps/vscode/src/core/ignore/ClineIgnoreController.ts · apps/vscode/src/hosts/vscode/terminal/VscodeTerminalManager.ts',
      coreSymbols: 'ClineIgnoreController · VscodeTerminalManager · LOCK_TEXT_SYMBOL',
      mechanism:
        '作为 IDE 原生 Coding Agent，不创建独立容器，而是依托 VS Code/JetBrains 宿主终端集成 Shell（解析 OSC-633 命令退出码），结合 .clineignore 对敏感密钥与目录施加强制访问锁。',
      codeExcerpt: `// apps/vscode/src/core/ignore/ClineIgnoreController.ts
export const LOCK_TEXT_SYMBOL = "\\u{1F512}"
export class ClineIgnoreController {
  // 监听 .clineignore 变化并使用 gitignore 规则阻断敏感文件读取与编辑
}`,
    },
    {
      subsystem: 'permission',
      subsystemLabel: '权限与安全审批',
      sourceFiles: 'apps/cli/src/acp/auto-approve.ts · apps/vscode/src/core/ignore/ClineIgnoreController.ts',
      coreSymbols: 'buildAutoApproveConfigOption · AutoApproveSettings · validateAccess',
      mechanism:
        '提供细粒度的交互式审批矩阵：可将“读项目文件 / 写工作区 / 执行安全终端命令 / 使用 MCP”拆开单独配置自动放行或逐条确认，并通过 IDE Diff 视图让开发者审查每行修改。',
      codeExcerpt: `// apps/cli/src/acp/auto-approve.ts
export function buildAutoApproveConfigOption(current: AutoApproveSettings) {
  // 生成覆盖 read / edit / execute / mcp 的细粒度自动审批策略配置选项
}`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '任务调度与后台循环',
      sourceFiles: 'apps/vscode/src/core/locks/SqliteLockManager.ts',
      coreSymbols: 'SqliteLockManager · Plan & Act Mode · TaskLoop',
      mechanism:
        '由 VS Code 控制器与 SQLite 锁管理器（SqliteLockManager）协调多窗口或多 CLI 实例对同一目录与缓存的并发访问，核心交互遵循经典的 Plan（架构规划）与 Act（执行变更）双阶段切换。',
      codeExcerpt: `// apps/vscode/src/core/locks/SqliteLockManager.ts
// 通过本地 SQLite 文件互斥锁防止多实例或并行终端写入产生工作区状态竞争`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '上下文与记忆管理',
      sourceFiles: 'apps/vscode/src/core/controller/checkpoints/checkpointRestore.ts · apps/vscode/src/core/context/context-tracking/FileContextTracker.ts',
      coreSymbols: 'checkpointRestore · FileContextTracker · ShadowGit',
      mechanism:
        '最具工程辨识度的是 Shadow Git Checkpoint（隐藏影子 Git 仓库在每次工具执行前后打快照，不污染业务 Git 历史）以及 FileContextTracker，专门检测人类是否在后台修改了 AI 曾读过的文件。',
      codeExcerpt: `// apps/vscode/src/core/controller/checkpoints/checkpointRestore.ts
export async function checkpointRestore(controller: Controller, request: CheckpointRestoreRequest) {
  await sdkRestoreCheckpoint.call(controller, {
    checkpointRunCount: Number(request.number),
    restoreType: request.restoreType as ClineCheckpointRestore,
  })
}`,
    },
    {
      subsystem: 'multi_agent',
      subsystemLabel: '多智能体协同拓扑',
      sourceFiles: 'apps/vscode/src/core/context/instructions/user-instructions/workflows.ts',
      coreSymbols: 'workflows · Subagent CLI Mode · Hook Scripts',
      mechanism:
        '早期以单线人类协同（Human-in-the-Loop）为主，新版通过 CLI Subagent 模式与 .clinerules/workflows/*.md 可复用工作流指令实现任务委派与自动化流水线编排。',
      codeExcerpt: `// apps/vscode/src/core/context/instructions/user-instructions/workflows.ts
// 解析工作区及全局 Workflows Markdown，结合条件触发器在会话内按步骤自动化调度执行`,
    },
    {
      subsystem: 'extensibility',
      subsystemLabel: '扩展与主循环内核',
      sourceFiles: 'apps/vscode/src/core/context/instructions/user-instructions/workflows.ts · apps/cli/src/acp/auto-approve.ts',
      coreSymbols: 'MCP Hub · ACP Server · .clinerules / Skills',
      mechanism:
        '支持在对话框内由 AI 自己帮用户安装与构建新 MCP Server，并支持通过 ACP (Agent Client Protocol) 与 JetBrains、Neovim 及其他 CLI 宿主打通跨编辑器体验。',
      codeExcerpt: `// apps/cli/src/acp/auto-approve.ts
// 将 VS Code Webview 与 CLI ACP 统一映射到共享 Cline Core 状态机与 MCP Hub`,
    },
  ],

  openhands: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱与执行隔离',
      sourceFiles: 'openhands-workspace/openhands/workspace/docker/workspace.py · openhands-workspace/openhands/workspace/agent_sandbox/workspace.py',
      coreSymbols: 'DockerWorkspace · ApptainerWorkspace · AgentSandboxWorkspace',
      mechanism:
        '把远程强隔离作为一等公民：默认提供完整 Rootfs、独立端口与资源限额的 DockerWorkspace，生产集群可无缝切换至基于 Kubernetes AgentSandbox CRD 的 WarmPool 预热容器池实现毫秒级调度。',
      codeExcerpt: `// openhands-workspace/openhands/workspace/docker/workspace.py
class DockerWorkspace(RemoteWorkspace):
    """在独立隔离 Docker 容器中运行 Agent Server，隔离文件系统、进程树与网络端口"""`,
    },
    {
      subsystem: 'permission',
      subsystemLabel: '权限与安全审批',
      sourceFiles: 'openhands-sdk/openhands/sdk/security/defense_in_depth/policy_rails.py · openhands-sdk/openhands/sdk/security/confirmation_policy.py',
      coreSymbols: 'RailDecision · ConfirmationPolicyBase · SecurityRisk',
      mechanism:
        '构建了严谨的纵深防御体系（Defense-in-Depth）：先用 Tree-sitter Shell AST 分析器检查结构化高危组合（如 curl | sh、毁灭性删库或裸盘写），映射到 LOW/HIGH/UNKNOWN 风险后再决定直接放行还是人工确认。',
      codeExcerpt: `// openhands-sdk/openhands/sdk/security/defense_in_depth/policy_rails.py
# v1 ships three rails: fetch-to-exec, raw-disk-op, catastrophic-delete.
# A matching rail maps to SecurityRisk.HIGH at the SDK boundary.`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '任务调度与后台循环',
      sourceFiles: 'openhands-sdk/openhands/sdk/agent/agent.py',
      coreSymbols: 'Agent · Conversation · EventStore · fifo_lock',
      mechanism:
        '所有输入、动作与工具观测均建模为不可变 Event 写入 EventStore，通过单线程 FIFO 锁与状态机驱动长程异步运行，天生适配云端后台任务队列与断线重连恢复。',
      codeExcerpt: `// openhands-sdk/openhands/sdk/agent/agent.py
# Conversation 通过 EventStore 顺序写入 ActionEvent 与 ObservationEvent
# 支持从任意历史事件点重启恢复长程容器任务`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '上下文与记忆管理',
      sourceFiles: 'openhands-sdk/openhands/sdk/context/condenser/llm_summarizing_condenser.py',
      coreSymbols: 'LLMSummarizingCondenser · PipelineCondenser · View',
      mechanism:
        '设计了可组合的 Condenser 上下文浓缩流水线，当对话事件超过窗口阈值时按规则保留前缀系统约束与最近事件，中间冗余区间自动由 LLM 摘要折叠，大幅降低 SWE-bench 类长任务开销。',
      codeExcerpt: `// openhands-sdk/openhands/sdk/context/condenser/llm_summarizing_condenser.py
class LLMSummarizingCondenser(RollingCondenser):
    """将超出保留窗口的历史事件列表滚动浓缩为高密度摘要事件"""`,
    },
    {
      subsystem: 'multi_agent',
      subsystemLabel: '多智能体协同拓扑',
      sourceFiles: 'openhands-tools/openhands/tools/delegate/definition.py',
      coreSymbols: 'DelegateAction · DelegateObservation · SubagentRegistry',
      mechanism:
        '通过工具化 DelegateTool（delegate/definition.py）在运行时动态派生多专职子代理，支持共享或独立 Workspace，并在所有子代理完成后将精炼结果归并为主事件流 Observation。',
      codeExcerpt: `// openhands-tools/openhands/tools/delegate/definition.py
class DelegateAction(Action):
    command: Literal["spawn", "delegate"]
    ids: list[str]
    tasks: dict[str, str]`,
    },
    {
      subsystem: 'extensibility',
      subsystemLabel: '扩展与主循环内核',
      sourceFiles: 'openhands-sdk/openhands/sdk/agent/agent.py · openhands-workspace/openhands/workspace/docker/workspace.py',
      coreSymbols: 'SoftwareAgentSDK · ToolDefinition · RemoteWorkspace',
      mechanism:
        '将 V1 重构为高度解耦的 Python Software Agent SDK（openhands-sdk + openhands-tools + openhands-workspace），全面基于 Pydantic V2 Schema 与 FastMCP 支持从本地到 K8s 的无痛迁移。',
      codeExcerpt: `// openhands-sdk/openhands/sdk/agent/agent.py
# SDK 将 Agent、Tool 与 Workspace 完全解耦，可脱离 Web UI 独立嵌入任何后端服务`,
    },
  ],

  langgraph: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱与执行隔离',
      sourceFiles: 'libs/langgraph/langgraph/pregel/_loop.py · libs/langgraph/langgraph/pregel/_retry.py',
      coreSymbols: 'PregelLoop · RetryPolicy · ToolNode',
      mechanism:
        'LangGraph 本身定位为确定性状态图编排引擎，核心仓库不内置 OS 级沙箱或 Docker 控制器；若需执行不可信代码，官方模式是在图节点 Tool 中接入 E2B、Modal 或 Docker 等外部沙箱适配器。',
      codeExcerpt: `// libs/langgraph/langgraph/pregel/_retry.py
# Pregel 引擎通过 RetryPolicy 对图节点与外部沙箱调用提供退避重试与异常隔离`,
    },
    {
      subsystem: 'permission',
      subsystemLabel: '权限与安全审批',
      sourceFiles: 'libs/langgraph/langgraph/pregel/_loop.py',
      coreSymbols: 'interrupt · Command · Checkpointer',
      mechanism:
        '通过一等公民原语 interrupt() 实现业界最优雅的人工审批流（HITL）：图在敏感节点调用 interrupt() 立即把当前全量状态快照落盘到 PostgreSQL 并释放计算进程，数天后凭借 Command(resume=...) 原地唤醒。',
      codeExcerpt: `// libs/langgraph/langgraph/pregel/_loop.py
# 当节点抛出 GraphInterrupt 时，PregelLoop 持久化当前 Channels 版本与待写入区
# 等待外部携带 Command(resume=decision) 从同一 Superstep 无损恢复`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '任务调度与后台循环',
      sourceFiles: 'libs/langgraph/langgraph/pregel/_loop.py · libs/langgraph/langgraph/pregel/_algo.py',
      coreSymbols: 'PregelLoop · prepare_next_tasks · apply_writes',
      mechanism:
        '灵感来自 Google Pregel 分布式图计算（BSP 超步模型）：每个 Superstep 并行执行所有输入 Channel 被更新的节点，汇总写入后原子推进版本，天然支持有环反思、时间旅行与断点重放。',
      codeExcerpt: `// libs/langgraph/langgraph/pregel/_loop.py
# 每个 Superstep：prepare_next_tasks() 确定就绪节点 -> Runner 并发执行 -> apply_writes() 更新通道并提交 Checkpoint`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '上下文与记忆管理',
      sourceFiles: 'libs/checkpoint-postgres/langgraph/checkpoint/postgres/base.py · libs/checkpoint-postgres/langgraph/store/postgres/base.py',
      coreSymbols: 'BasePostgresSaver · BasePostgresStore · CheckpointTuple',
      mechanism:
        '将记忆工程化地切分为两套独立 PostgreSQL 组件：Checkpointer 按 thread_id 负责短期对话与状态时间旅行快照；BaseStore 按 namespace 负责跨线程长期键值与向量语义检索（可接 LangMem）。',
      codeExcerpt: `// libs/checkpoint-postgres/langgraph/checkpoint/postgres/base.py
# BasePostgresSaver 原生维护 checkpoints / checkpoint_blobs / checkpoint_writes 表
# BasePostgresStore 支持带 pgvector Embedding 索引的跨会话长期命名空间存储`,
    },
    {
      subsystem: 'multi_agent',
      subsystemLabel: '多智能体协同拓扑',
      sourceFiles: 'libs/langgraph/langgraph/pregel/_algo.py',
      coreSymbols: 'Send · Subgraph · Supervisor Pattern',
      mechanism:
        '提供极其灵活的拓扑原语：既可通过 Command(goto=...) 实现多智能体控制权无缝 Handoff，也可通过 Send() 动态创建任意数量 Map-Reduce 并行子图节点并在下一超步用 Reducer 自动聚合。',
      codeExcerpt: `// libs/langgraph/langgraph/pregel/_algo.py
# prepare_next_tasks 处理节点返回的 Send(node_name, payload) 包，
# 在同一 Superstep 内动态扇出多路子代理任务并行计算`,
    },
    {
      subsystem: 'extensibility',
      subsystemLabel: '扩展与主循环内核',
      sourceFiles: 'libs/langgraph/langgraph/pregel/_loop.py · libs/langgraph/langgraph/pregel/_retry.py',
      coreSymbols: 'StateGraph · Pregel · LangGraph Server',
      mechanism:
        '构建于 LangChain Core 之上同时彻底去除了繁琐抽象，底层 StateGraph / Functional API 编译为 Pregel 运行时，可部署于自托管 FastAPI 或 LangGraph Platform（支持 Streaming 与 Cron）。',
      codeExcerpt: `// libs/langgraph/langgraph/pregel/_loop.py
# StateGraph 与 @entrypoint Functional API 统一编译为 Pregel BSP 引擎执行`,
    },
  ],
};

export function getAgentCodeImplementations(frameworkId: string): AgentCodeImplementationDetail[] {
  return AGENT_CODE_IMPLEMENTATIONS[frameworkId] ?? [];
}
