import type { CapabilityDimension, EcosystemSupplement, ScenarioRecommendation, TrendInsight } from '../frameworks';

export type AgentCategory = 'cli-harness' | 'bus-container-graph';

export type AgentTaskId =
  | 'sandbox-isolation'
  | 'cli-coding'
  | 'scheduled-automation'
  | 'multi-agent-team'
  | 'durable-hitl'
  | 'plugin-customization';

export interface AgentFramework {
  id: string;
  name: string;
  shortName: string;
  repo: string;
  maintainer: string;
  license: string;
  language: string;
  category: AgentCategory;
  categoryLabel: string;
  starTier: string;
  starCountNumeric: number;
  tagline: string;
  paradigm: string;
  paradigmAxisX: number; // 0 = 轻量本地原语 / Host 直连, 100 = 强隔离容器 / 确定性状态图
  paradigmAxisY: number; // 0 = 单线开发工具 / CLI, 100 = 企业编排 / 平台化调度引擎
  scores: {
    sandbox: number;
    permission: number;
    scheduling: number;
    memory: number;
    multiAgent: number;
    ecosystem: number;
    dx: number;
  };
  runtimeProfile: {
    isolationModel: string;
    permissionModel: string;
    schedulingModel: string;
    memoryModel: string;
    deploymentFootprint: string;
  };
  capabilities: {
    sandbox: CapabilityDimension;
    permission: CapabilityDimension;
    scheduling: CapabilityDimension;
    memory: CapabilityDimension;
    multiAgent: CapabilityDimension;
  };
  functionalDetails: {
    sandboxArchitecture: string;
    permissionPipeline: string;
    taskScheduling: string;
    contextAndMemory: string;
    multiAgentTopology: string;
    extensibilityAndProtocol: string;
    observabilityAndRecovery: string;
    runtimeFootprint: string;
  };
  architectureSummary: string;
  architectureLayers: string[];
  codeSnippetTitle: string;
  codeSnippet: string;
  maturityAndDx: {
    ecosystemSummary: string;
    extensibility: string;
    dxHighlights: string[];
    knownFrictions: string[];
    productionRisk: string;
  };
  bestFor: string[];
  avoidWhen: string[];
}

export interface AgentSandboxBenchmark {
  id: string;
  name: string;
  category: string;
  isolationBoundary: string;
  startupOverhead: string;
  networkAndFsControl: string;
  crossPlatformSupport: string;
  representativeFrameworks: string;
  idealScenario: string;
  limitations: string;
}

export interface AgentFunctionalTopic {
  id: 'sandbox' | 'permission' | 'scheduling' | 'memory' | 'multi_agent' | 'extensibility';
  title: string;
  shortTitle: string;
  subtitle: string;
  engineeringTakeaway: string;
  columns: string[];
  rows: {
    frameworkId: string;
    frameworkName: string;
    cells: string[];
  }[];
}

export interface AgentTaskProfile {
  id: AgentTaskId;
  label: string;
  shortDesc: string;
  keyRequirements: string;
  evaluations: Record<string, { score: number; reason: string }>;
}

export const AGENT_FRAMEWORKS: AgentFramework[] = [
  {
    id: 'opencode',
    name: 'OpenCode',
    shortName: 'OpenCode',
    repo: 'anomalyco/opencode',
    maintainer: 'Anomaly Co',
    license: 'MIT',
    language: 'TypeScript (Bun / Effect)',
    category: 'cli-harness',
    categoryLabel: 'CLI / Server / 微内核 Harness',
    starTier: '230.3k Stars',
    starCountNumeric: 230300,
    tagline: '高人气 Client/Server 架构开源 Coding Agent：Effect 状态机 + Git Worktree 隔离 + 原生 LSP 闭环',
    paradigm: 'Effect Service Layer + Client/Server RPC + Worktree',
    paradigmAxisX: 38,
    paradigmAxisY: 48,
    scores: {
      sandbox: 3.5,
      permission: 4.5,
      scheduling: 4.0,
      memory: 4.0,
      multiAgent: 4.0,
      ecosystem: 5.0,
      dx: 5.0,
    },
    runtimeProfile: {
      isolationModel: 'Git Worktree 多分支物理目录隔离 + 外部路径读写边界告警',
      permissionModel: 'Shell AST 命令解析 + PermissionPolicy 规则匹配 + Saved 策略复用',
      schedulingModel: 'Effect 后台作业追踪 (SessionBackground) + AutomationShell 事件驱动',
      memoryModel: 'Drizzle SQLite 全量会话状态 + SessionCompaction 阈值触发摘要压缩',
      deploymentFootprint: '低：单命令启动本地 Server，TUI / Desktop / IDE 客户端共享连接',
    },
    capabilities: {
      sandbox: {
        level: 'Git Worktree 隔离',
        summary: '按策略生成独立 Git Worktree 目录与分支，不依赖重型容器即可隔离多任务修改',
        detail:
          'packages/core/src/worktree.ts 为并行开发任务分配隔离工作区；对超出项目根目录的外部路径访问触发 external_directory 权限门控。',
      },
      permission: {
        level: 'AST + Policy 规则',
        summary: 'ShellPermissions 解析复合 Bash AST，结合 PermissionPolicy 判断 Allow / Deny / Ask',
        detail:
          '避免简单正则匹配被管道或子 Shell 绕过，并区分平台大小写规则（ignoresCase），支持记住常用授权规则。',
      },
      scheduling: {
        level: 'Effect 后台作业',
        summary: 'SessionBackground 跟踪异步命令与子会话，支持异常退出后 JobRecovery 恢复',
        detail:
          '配合 AutomationShell 与 SQLite 状态落盘，客户端断线重连后后台构建或子代理任务依然可观测、可接管。',
      },
      memory: {
        level: 'SQLite + 自动压缩',
        summary: 'Drizzle SQLite 持久化全量消息树，SessionCompaction 接近窗口上限自动摘要折叠',
        detail:
          '自动发现项目 AGENTS.md / CLAUDE.md 指令规范，并结合 LSP 实时编译诊断减少重复排障轮次。',
      },
      multiAgent: {
        level: 'Build/Plan + Subagent',
        summary: '内置 Build/Plan 模式与 Task 子会话派生，SubagentReport 结构化回传结果至主 Inbox',
        detail:
          '子会话拥有独立上下文窗口与精简工具权限，执行结束后将 Outcome 与耗时统计精准回报主会话。',
      },
    },
    functionalDetails: {
      sandboxArchitecture:
        '优先通过 worktree/strategies.ts 创建独立 Git Worktree 目录隔离代码改动，配合 PTY 伪终端与外部目录边界检测，兼顾零启动延迟与安全写时隔离。',
      permissionPipeline:
        'packages/core/src/shell/permissions.ts 使用 Shell AST 拆解管道/子命令，交由 PermissionPolicy 规则引擎逐项裁决 external_directory / read / edit / bash 动作。',
      taskScheduling:
        '基于 Effect 协程管理后台 Shell 与子任务，SessionBackground.outstanding() 支持服务重启后扫描未完结作业并续接状态流。',
      contextAndMemory:
        '所有 Session、Part 与 ToolState 落盘于 Drizzle SQLite；SessionCompaction 在估算 Token 超限时压缩旧工具输出并生成承接摘要。',
      multiAgentTopology:
        '原生区分 Build（全权限修改）、Plan（只读规划）与 Explore 等内置 Agent，通过 SubagentReport Inbox 机制实现结构化结果回传。',
      extensibilityAndProtocol:
        '严格 Client/Server 架构（Hono SSE + RPC），原生内置 LSP 客户端（自动获取编译报错）与完整 MCP 工具发现（mcp/client.ts）。',
      observabilityAndRecovery:
        'SQLite 结构化事件流记录每次工具调用耗时、Token 消耗与 Diff 变更，支持多终端同时 attach 同一后台会话。',
      runtimeFootprint:
        '基于 Bun / TypeScript 单仓架构，本地零依赖直跑，非常适合个人开发者工作站与团队共享 Dev Server。',
    },
    architectureSummary:
      'OpenCode 以 TypeScript + Effect 打造了极具工程一致性的 Client/Server Coding Agent：核心状态机常驻服务端驱动 SQLite 会话、Git Worktree 隔离、AST 权限网关与原生 LSP 闭环，让 TUI、Desktop 与远程控制端共享同一可靠内核。',
    architectureLayers: [
      '多端接入层：TUI / Desktop App / CLI 客户端通过 HTTP + SSE RPC 并发订阅服务端事件流',
      '服务编排与权限层：Effect Service Layer 注入 PermissionPolicy、Shell AST 校验与 Build/Plan 角色切换',
      '执行与环境隔离层：Git Worktree 多分支隔离 + PTY Shell 执行 + 原生 LSP 编译器诊断闭环',
      '持久化与子代理层：Drizzle SQLite 会话库 + SessionCompaction 摘要压缩 + SubagentReport 结果投递',
    ],
    codeSnippetTitle: 'packages/core/src/permission/policy.ts — 基于路径动作与规则表的权限网关',
    codeSnippet: `// packages/core/src/permission/policy.ts
export const pathActions = ["external_directory", "read", "edit"] as const
export function ignoresCase(action: string, resource?: string) {
  return process.platform === "win32" && pathActions.includes(action as any)
}
// ShellPermissions 先解析 Bash AST 再匹配 PermissionPolicy rules，决定放行或弹窗询问`,
    maturityAndDx: {
      ecosystemSummary: '230k+ Stars 超高社区活跃度，支持 75+ 模型提供商、桌面端与海量社区插件',
      extensibility: '支持自定义 Agent Markdown 定义、Plugin Hooks、MCP Server 与多种 Client 前端',
      dxHighlights: [
        'TUI 与桌面客户端体验打磨极佳，内置 LSP 报错自动反馈让改代码准确率显著提高',
        '不绑定单一商业模型或供应商，OpenAI/Anthropic/DeepSeek/本地 Ollama 一键切换',
      ],
      knownFrictions: [
        '默认偏向 Git Worktree 目录级隔离而非 Linux 内核 Seccomp 容器沙箱',
        'Effect 函数式依赖注入层较深，二次开发定制底层核心需适应 Effect 编程范式',
      ],
      productionRisk: '低–中（本地研发极成熟；高危不可信代码运行建议叠加 Docker/OS 沙箱）',
    },
    bestFor: [
      '追求高完成度终端/桌面体验与多模型自由切换的个人或团队研发工程师',
      '需要多端协同（本地写代码 + 远程连 Server 监控后台任务）的工作流',
    ],
    avoidWhen: [
      '需要在纯云端多租户集群中执行完全不可信代码的强隔离场景（此时应选 OpenHands）',
    ],
  },

  {
    id: 'dsh',
    name: 'DSH (DeepSeek Harness)',
    shortName: 'DSH',
    repo: 'deepseek-ai/deepseek-harness',
    maintainer: 'DeepSeek AI',
    license: 'MIT',
    language: 'TypeScript (Cordis Microkernel)',
    category: 'cli-harness',
    categoryLabel: 'CLI / Server / 微内核 Harness',
    starTier: '289.4k Stars',
    starCountNumeric: 289400,
    tagline: '全插件化微内核 Agent Harness：Cordis IOC 总线 + 跨平台 OS 内核沙箱 + 原生 Cron 与 AgentTeam',
    paradigm: 'Cordis Plugin Bus + OS Sandbox + In-Process Fork',
    paradigmAxisX: 52,
    paradigmAxisY: 64,
    scores: {
      sandbox: 5.0,
      permission: 4.5,
      scheduling: 5.0,
      memory: 4.5,
      multiAgent: 5.0,
      ecosystem: 4.5,
      dx: 4.5,
    },
    runtimeProfile: {
      isolationModel: '原生跨平台 OS 内核沙箱（Linux bwrap+Landlock / macOS Seatbelt / Windows ACL）',
      permissionModel: 'PermissionCatalog 分级权限预设矩阵 + SandboxEscalationError 越界提权审批',
      schedulingModel: '原生 Cron / 周期调度域引擎 (schedule) + Durable Inbox 实时转向队列',
      memoryModel: 'ToolResultPruner 智能裁剪 + ImageOffload + Checkpoint 标记摘要压缩',
      deploymentFootprint: '低–中：模块化 Monorepo 按需装配 Cordis 插件，支持 CLI / Daemon / Team 集群',
    },
    capabilities: {
      sandbox: {
        level: '三平台内核级沙箱',
        summary: 'bwrap + Landlock（Linux）、Seatbelt SBPL（macOS）与 Windows ACL 原生一体支持',
        detail:
          '无需 Docker 守护进程即可构造文件系统只读根目录、网络控制与越界逃逸告警（SandboxEscalationError）。',
      },
      permission: {
        level: '声明式权限预设矩阵',
        summary: '通过 PermissionPresets 目录化管理只读/工作区写/完全自主档位并支持单次提权',
        detail:
          'bash-sandbox 包在调用底层 OS 沙箱前先执行命令策略预检，越界访问会抛出可控异常请求人工放行。',
      },
      scheduling: {
        level: '原生 Schedule + Inbox',
        summary: '内置定时周期调度引擎（>=60s 粒度）与持久 Inbox，支撑巡检、自动批处理与人工插队',
        detail:
          'schedule 包具备独立域模型、防重入执行与持久化调度日志，远超普通 CLI 工具的一次性对话循环。',
      },
      memory: {
        level: '裁剪 + Checkpoint 压缩',
        summary: 'ToolResultPruner 精准剔除陈旧工具输出，ImageOffload 卸载大图，超限时写 Checkpoint',
        detail:
          '在保持近期推理完整性的同时大幅延长长程任务上下文续航，避免粗暴截断导致的“遗忘目标”。',
      },
      multiAgent: {
        level: 'Fork + Spawn + Team',
        summary: '同时支持进程内 Fork、独立子会话 Spawn 与 AgentTeam 客户端，带递归深度熔断',
        detail:
          'subagent-fork-in-process 直接共享容器检查点免去重复预热，resolveChildDepth() 强制限制最大派生深度。',
      },
    },
    functionalDetails: {
      sandboxArchitecture:
        'packages/sandbox/sandbox-local/src/profiles.ts 针对不同操作系统生成细粒度策略参数（bwrapProfileArgs / landlockProfileArgs / seatbeltProfileArgs），真正实现零 Docker 强内核隔离。',
      permissionPipeline:
        'permission-presets 提供结构化 PermissionCatalog，运行时由 bash-sandbox 拦截高危路径写入或外网指令并触发 SandboxEscalationError 升级弹窗。',
      taskScheduling:
        'ReactLoopAgent 通过 Durable Inbox 逐 Epoch 推进执行；packages/schedule 原生实现 Cron 与循环作业调度，使 Agent 可7×24后台巡检。',
      contextAndMemory:
        '采用分治压缩策略：先由 compaction-tool-result-pruner 清除早期大体积工具结果与图片，仅在必需时调用 compaction/checkpoint 生成替换锚点。',
      multiAgentTopology:
        '具备开源 Harness 中最完整的多智能体拼图：既能轻量进程内 Fork（继承上下文/插件），又能跨会话 Spawn 与组建多角色 AgentTeam 互相发消息。',
      extensibilityAndProtocol:
        '基于 Cordis IOC 控制反转微内核（Everything is a Plugin）：连 AgentLoop、沙箱、权限、UI、MCP、ACP 全都作为可替换插件注入容器。',
      observabilityAndRecovery:
        '每个 Epoch、压缩检查点与子代理生命周期均结构化落盘（schedule log / checkpoint source），支持 ArchivedGate 归档拦截与无缝恢复。',
      runtimeFootprint:
        '极度清晰的 TypeScript Monorepo 分包设计（packages/core、sandbox、schedule、subagent、team），可只抽取核心包嵌入自有产品。',
    },
    architectureSummary:
      'DSH (DeepSeek Harness) 代表了 2026 年模块化 Agent Harness 的最高工程集成度：以 Cordis 全插件微内核解耦主循环与能力组件，同时在单个仓库内打通了三平台 OS 内核沙箱、定时调度、智能上下文裁剪与进程内/团队级多智能体协作。',
    architectureLayers: [
      'Cordis 微内核容器层：ctx.inject() 控制反转总线管理全系统服务生命周期与热插拔',
      'ReAct 与调度驱动层：ReactLoopAgent + Durable Inbox 队列 + Schedule 周期定时触发器',
      '安全与沙箱隔离层：PermissionPresets 预设矩阵 + bwrap/Landlock/Seatbelt 原生内核沙箱 + Escalation 升级',
      '记忆压缩与团队协作层：ToolResultPruner + Checkpoint 压缩 + In-Process Fork / AgentTeam 协作',
    ],
    codeSnippetTitle: 'packages/sandbox/sandbox-local/src/profiles.ts — 跨平台 OS 内核沙箱生成',
    codeSnippet: `// packages/sandbox/sandbox-local/src/profiles.ts
export function bwrapProfileArgs(policy: SandboxPolicy): string[] { ... }
export function landlockProfileArgs(policy: SandboxPolicy): string[] { ... }
export function seatbeltProfileArgs(policy: SandboxPolicy): string[] { ... }
// 搭配 packages/sandbox/sandbox/src/escalation.ts 实现越界拦截与临时人工提权`,
    maturityAndDx: {
      ecosystemSummary: '289k+ Stars 现象级开源关注度，插件分包粒度极细且架构前瞻性极强',
      extensibility: '基于 Cordis 插件总线实现“一切皆可替换”，原生支持 ACP 与自定义插件装配',
      dxHighlights: [
        '沙箱、调度、压缩、Subagent 分包边界极清晰，既能作完整 CLI 用又能拆包复用底座',
        '进程内 Fork 与 ToolResultPruner 设计极大降低了多代理与长会话的 Token 与启动成本',
      ],
      knownFrictions: [
        'Cordis 依赖注入体系插件数量庞大，初次通读全部 Monorepo 包有一定架构心智门槛',
        'Windows ACL 沙箱边界相比 Linux bwrap/Landlock 精细度受限于操作系统特性',
      ],
      productionRisk: '低（OS 沙箱 + 深度熔断 + Escalation 防线完整，工程稳健性高）',
    },
    bestFor: [
      '需要“本地零 Docker 强安全沙箱 + 后台定时调度 + 多智能体协作”的自研 Harness 团队',
      '希望基于成熟微内核插件体系深度定制企业专属 Coding/Ops Agent 平台的架构师',
    ],
    avoidWhen: [
      '仅需一个极简 200 行循环脚本且不想引入微内核插件框架的个人小工具',
    ],
  },

  {
    id: 'pi',
    name: 'Pi',
    shortName: 'Pi',
    repo: 'earendil-works/pi',
    maintainer: 'Earendil Works (Mario Zechner)',
    license: 'MIT',
    language: 'TypeScript',
    category: 'cli-harness',
    categoryLabel: 'CLI / Server / 微内核 Harness',
    starTier: '125.0k Stars',
    starCountNumeric: 125000,
    tagline: '反黑盒“极简原语”派代表：4 大基础工具 + Steering 实时插队 + JSONL 树形会话与 TS 热扩展',
    paradigm: 'Composable Primitives + JSONL Tree + TS Extensions',
    paradigmAxisX: 18,
    paradigmAxisY: 28,
    scores: {
      sandbox: 2.5,
      permission: 3.0,
      scheduling: 3.5,
      memory: 4.5,
      multiAgent: 3.0,
      ecosystem: 4.5,
      dx: 5.0,
    },
    runtimeProfile: {
      isolationModel: '默认宿主直接透明运行，通过 BashOperations / bashSpawnHook 外挂任意容器/SSH 沙箱',
      permissionModel: 'ProjectTrust 本地配置可信检查 + 开发者用 TS Extension 自主编写拦截规则',
      schedulingModel: 'agentLoop 事件流驱动 + Steering（运行中插队）/ Follow-up 队列',
      memoryModel: 'Append-Only JSONL 树形会话（支持 /tree 分支漫游与分支压缩摘要）',
      deploymentFootprint: '极低：正交四包（pi-ai / pi-agent-core / pi-coding-agent / pi-tui）轻量嵌入',
    },
    capabilities: {
      sandbox: {
        level: '可插拔 Operations 边界',
        summary: '核心不内置强制容器，通过 bash-executor Operations 接口无缝桥接 Docker/SSH/WASM',
        detail:
          '开发者可在不改动核心 Loop 的前提下替换 Bash 与读写底层，保持默认零损耗本地速度。',
      },
      permission: {
        level: 'Extension 编程控制',
        summary: 'reject 冗长黑盒默认策略，允许通过 tool_call Hook 与 ProjectTrust 显式拦截',
        detail:
          '只信任通过 ProjectTrust 审核的工作区扩展与项目脚本，其余全部交由用户透明的 TS 逻辑决定。',
      },
      scheduling: {
        level: 'Steering / Follow-up 队列',
        summary: 'agentLoop 在每轮工具边界实时响应 Steering 插队消息并中断无效后续动作',
        detail:
          '人类发现 Agent 跑偏时无需 kill 重来，直接输入引导指令即可在下一微步瞬间转向。',
      },
      memory: {
        level: 'JSONL 树形分支会话',
        summary: '独创带 parentId 的树形 JSONL 存储：支持 /tree 退回分支节点并自动摘要旁支',
        detail:
          'Compaction 自动从树节点提取已读写文件集合保留上下文锚点，防止长任务越改越乱。',
      },
      multiAgent: {
        level: '显式 RPC 进程/Extension',
        summary: '故意不在核心内置隐式 Subagent，推荐用 TS Extension 或 RPC 模式显式派生子代理',
        detail:
          '避免隐式多代理暗中消耗海量 Token 且不可观察，把多代理控制权完全交还给工程师。',
      },
    },
    functionalDetails: {
      sandboxArchitecture:
        '默认透明直跑宿主机以获得极致的响应速度；同时在 bash-executor.ts 与 bun/sandbox-env-setup.ts 预留拦截钩子，需要强隔离时用数行代码即可接入远程 Docker 或 QuickJS WASM。',
      permissionPipeline:
        '由 project-trust.ts 对工作区本地指令与扩展做前置信任拦截，运行期任何工具调用均派发给 ExtensionRunner 的 Hook（如 tool_call / user_bash）做精确放行或阻断。',
      taskScheduling:
        'packages/agent/src/agent-loop.ts 的 agentLoop() 以高度可读的异步迭代器实现：每完成一个工具就检查 getSteeringMessages()，一旦用户插队立即跳过余下排队工具。',
      contextAndMemory:
        'SessionManager 用纯文本 JSONL 记录整棵探索树（/tree 可随时切换到早先任意检查点另起分支，/fork 生成新会话），CompactionSettings 精确管理保留窗口 Token。',
      multiAgentTopology:
        '秉持极简正交原则，核心只做好单代理 loop 与 RPC 接口；多代理通信、Plan 模式、Subagent 派发全部由社区扩展包用相同公共 API 拼装。',
      extensibilityAndProtocol:
        '内建 jiti 运行时免编译加载用户目录的 .ts 扩展脚本，并支持热重载 UI 组件与自定义 Slash Command，黑客改造体验全行业领先。',
      observabilityAndRecovery:
        'JSONL 会话文件人类可直接 grep 阅读与排障，不存在任何隐藏 Prompt 注入或黑盒压缩丢步问题。',
      runtimeFootprint:
        '正交分层极轻量，OpenClaw 等大批开源 Agent 生态直接复用 pi-ai 与 pi-agent-core 作为底层心脏。',
    },
    architectureSummary:
      'Pi 走出了一条“反臃肿框架”的清流路线：把 System Prompt 缩减至最低限度、核心仅内置 read/write/edit/bash 四大工具，依靠 Steering 实时插队队列、JSONL 树形时间分支与 jiti TS 热扩展，实现 100% 透明可控的 Agent 底座。',
    architectureLayers: [
      'pi-ai 多模型统一层：抹平 Anthropic / OpenAI / Google / Bedrock / 本地模型流式与 ToolCall 差异',
      'pi-agent-core 主循环层：极简 agentLoop() 事件流 + AbortSignal + Steering 实时插队队列',
      'pi-coding-agent 运行时层：四大原子工具 + ExtensionRunner TS 热扩展钩子 + Compaction 压缩',
      'SessionManager 与 pi-tui 层：Append-only JSONL 树形会话（/tree /fork）+ 无闪烁终端差分渲染',
    ],
    codeSnippetTitle: 'packages/agent/src/agent-loop.ts — 可实时插队的极简响应式 AgentLoop',
    codeSnippet: `// packages/agent/src/agent-loop.ts
export function agentLoop(
  prompts: AgentMessage[],
  context: AgentContext,
  config: AgentLoopConfig,
  signal?: AbortSignal,
): EventStream<AgentEvent, AgentMessage[]>
// 每步工具结束后检查 steeringQueue，有人工纠正消息则跳过后续未执行工具立刻转向`,
    maturityAndDx: {
      ecosystemSummary: '125k+ Stars（从 badlogic/pi-mono 演进至 earendil-works/pi），催生大批衍生智能体框架',
      extensibility: 'jiti 免编译 TS Extension Hooks（可直接改写 UI、工具与上下文构建）+ RPC 嵌入模式',
      dxHighlights: [
        '代码极其清晰易读、零魔法黑盒，1 小时内即可读懂核心循环并魔改成自有产品底座',
        '/tree 树形会话与 Steering 插队机制是重度 Coding 场景最顺手的交互创新之一',
      ],
      knownFrictions: [
        '刻意不默认自带多智能体编排与内置 OS 沙箱，开箱安全防线与团队协同需靠安装扩展补齐',
        '默认缺少企业级后台持久化定时调度器（Cron）与集中管控台',
      ],
      productionRisk: '中（用作核心 SDK 底座极其稳固，但开箱直接跑高危命令需外挂沙箱扩展）',
    },
    bestFor: [
      '希望完全掌控每一行 Prompt、上下文细节与工具行为的硬核开发者与底座团队',
      '基于 pi-ai / pi-agent-core 二次封装垂直领域 Agent（安全/运维/量化/桌面助手）',
    ],
    avoidWhen: [
      '需要开箱即用企业多租户 Web 面板、定时批处理集群或内置强 Docker 隔离的团队',
    ],
  },

  {
    id: 'codex',
    name: 'OpenAI Codex CLI',
    shortName: 'Codex CLI',
    repo: 'openai/codex',
    maintainer: 'OpenAI',
    license: 'Apache-2.0',
    language: 'Rust (codex-rs)',
    category: 'cli-harness',
    categoryLabel: 'CLI / Server / 微内核 Harness',
    starTier: '136.9k Stars',
    starCountNumeric: 136900,
    tagline: '纯 Rust 高性能本地 Agent 标杆：bwrap+Seccomp / Seatbelt 内核沙箱、ExecPolicy 前缀规则与 Mailbox 协同',
    paradigm: 'Rust Native OS Sandbox + ExecPolicy + AgentControl',
    paradigmAxisX: 64,
    paradigmAxisY: 54,
    scores: {
      sandbox: 5.0,
      permission: 5.0,
      scheduling: 4.0,
      memory: 4.0,
      multiAgent: 4.5,
      ecosystem: 5.0,
      dx: 4.5,
    },
    runtimeProfile: {
      isolationModel: '零运行时依赖 Rust 原生沙箱：Linux Bubblewrap+Seccomp / macOS Seatbelt + 受控网络代理',
      permissionModel: 'ExecPolicy 声明式前缀规则引擎 + Policy 指纹校验 + 自动规则修订',
      schedulingModel: 'Tokio TurnProcessor 并发调度 + Interrupt 中断 + App Server 多会话通道',
      memoryModel: 'AGENTS.md 层级规范注入 + compact.rs 预算控制历史压缩替换',
      deploymentFootprint: '极低：单个 Rust 编译二进制即可分发，自带强 OS 隔离',
    },
    capabilities: {
      sandbox: {
        level: 'Rust 原生强沙箱',
        summary: 'Linux bwrap+Seccomp 禁止直连外网与未授权写盘；支持 unreadable_globs 敏感路径遮蔽',
        detail:
          'codex-rs/linux-sandbox/src/bwrap.rs 支持以空挂载屏蔽项目内敏感密钥文件，同时通过 managed_tcp 代理精确白名单出站请求。',
      },
      permission: {
        level: 'ExecPolicy 规则引擎',
        summary: 'execpolicy-rules 基于语义化程序前缀规则判断放行/禁令/人工批准，可增量追加规则',
        detail:
          '用户选择“以后总是允许此前缀命令”时，系统自动生成规则指纹并持久化写入策略文件。',
      },
      scheduling: {
        level: 'App Server Turn 状态机',
        summary: '基于 Tokio 异步驱动 TurnAdmission，支持多任务并行执行、随时 Interrupt 与远程挂载',
        detail:
          '不仅支持交互式终端，还通过 App Server JSON-RPC 为 IDE 插件与桌面 App 提供统一引擎。',
      },
      memory: {
        level: 'AGENTS.md + 预算压缩',
        summary: '自顶向下发现多级 AGENTS.md 规范，compact.rs 在超限前构建紧凑替换历史',
        detail:
          '结合 remote/inline auto-compact 机制严格锁定 compact_token_budget，保护长期会话不溃散。',
      },
      multiAgent: {
        level: 'AgentControl + Mailbox',
        summary: 'spawn.rs 内置多角色子代理生成守护、深度/并发预算控制及父子 Mailbox 邮箱投递',
        detail:
          '支持继承或裁剪动态工具集（inherited_dynamic_tools），防止子代理滥用高危权限或无限递归。',
      },
    },
    functionalDetails: {
      sandboxArchitecture:
        '2025–2026 年全面用 Rust 重写后，Codex CLI 摆脱 Node 依赖，直接在 Linux 利用 bwrap+seccomp-bpf、macOS 利用 seatbelt、Windows 利用 sandbox token 构建工业级默认开启沙箱。',
      permissionPipeline:
        'codex-rs/execpolicy-rules/src/policy.rs 实现可验证的多级命令规则集（RequirementsExecPolicy），与沙箱写根目录约束正交叠加，实现“即便模型幻觉也改不坏系统”。',
      taskScheduling:
        'app-server/request_processors/turn_processor.rs 协调并发 Turn、模型流中断（Interrupt）与动态审批回传，支撑桌面端多会话并发开发。',
      contextAndMemory:
        '通过 AGENTS.md 分层加载仓库架构规范，并在 compact.rs 中实现带安全预算护栏的历史重建（build_compaction_replacement_history）。',
      multiAgentTopology:
        'codex-rs/core/src/agent/control/spawn.rs 管理子代理线程（ThreadId），配套 spawn_guard、最大并发数限额与异步 Mailbox 状态投递。',
      extensibilityAndProtocol:
        '支持标准 MCP（stdio/HTTP）、自定义 Skills 包以及 App Server JSON-RPC 协议供第三方编辑器接入。',
      observabilityAndRecovery:
        '完整记录 Rollout 事件日志，支持会话恢复（restore_agent_identities）与策略指纹审计。',
      runtimeFootprint:
        'Rust 单二进制分发，启动时间毫秒级，内存占用极低。',
    },
    architectureSummary:
      'OpenAI Codex CLI (codex-rs) 展现了大厂工程团队对“本地自治安全”的极致追求：通过纯 Rust 实现零外部依赖的 bwrap+Seccomp/Seatbelt 内核沙箱、可审计的 ExecPolicy 规则引擎与原生 Mailbox 多代理控制面，成为高性能 CLI Harness 的标杆。',
    architectureLayers: [
      '接入协议层：Ratatui 终端 UI 与 App Server JSON-RPC（服务 IDE / 桌面端）',
      'Turn 调度与多代理层：TurnProcessor 状态机 + AgentControl (spawn_agent / Mailbox 投递)',
      '安全与沙箱隔离层：RequirementsExecPolicy 规则引擎 + bwrap/Seccomp/Seatbelt OS 沙箱 + 受控网络代理',
      '上下文与扩展层：AGENTS.md 分层规范 + compact.rs 自动历史压缩 + MCP ToolRuntime',
    ],
    codeSnippetTitle: 'codex-rs/linux-sandbox/src/bwrap.rs — 敏感通配遮蔽与内核沙箱构建',
    codeSnippet: `// codex-rs/linux-sandbox/src/bwrap.rs
pub fn expand_unreadable_globs(
    writable_roots: &[AbsolutePathBuf],
    unreadable_globs: &[String],
) -> Vec<AbsolutePathBuf> {
    // 展开如 **/.env 敏感路径并在 Bubblewrap 挂载层彻底遮蔽，配合 seccomp 阻断网络逃逸
}`,
    maturityAndDx: {
      ecosystemSummary: '136.9k+ Stars，Apache-2.0 开源，与 VS Code / JetBrains / Desktop 深度整合',
      extensibility: '支持 AGENTS.md、Skills、MCP Server 与 App Server RPC 二次集成',
      dxHighlights: [
        'Rust 单二进制秒开无环境依赖问题，默认开启强沙箱让 --full-auto 模式真正敢在生产目录跑',
        'ExecPolicy 允许企业安全团队下发只读/合规策略基线并生成指纹校验',
      ],
      knownFrictions: [
        '整体围绕 OpenAI Responses/模型格式优化最深，适配非常规小众开源模型不如 OpenCode/Pi 灵活',
        'Rust 代码库庞大（60+ crates），魔改核心循环的编译和开发门槛高于 TypeScript',
      ],
      productionRisk: '极低（默认强 OS 沙箱 + 企业 ExecPolicy 合规基线非常稳健）',
    },
    bestFor: [
      '看重“默认开启强操作系统沙箱”与企业合规规则审计（ExecPolicy）的工程团队',
      '重度使用全自动重构、批量测试修复与多代理子线程协同的终端研发工作流',
    ],
    avoidWhen: [
      '需要用 TypeScript 快速编写深度嵌入私有业务系统的小型定制编排框架',
    ],
  },

  {
    id: 'goose',
    name: 'Goose',
    shortName: 'Goose',
    repo: 'aaif-goose/goose',
    maintainer: 'Agentic AI Foundation (ex-Block)',
    license: 'Apache-2.0',
    language: 'Rust (Workspace) / Electron',
    category: 'bus-container-graph',
    categoryLabel: '扩展总线 / IDE / 容器 / 状态图',
    starTier: '57.2k Stars',
    starCountNumeric: 57200,
    tagline: 'AAIF 基金会核心项目：MCP 原生扩展总线 + SmartApprove 安全裁决 + Recipe 定时调度与 ChatRecall',
    paradigm: 'MCP-First Bus + Recipe Scheduler + SmartApprove',
    paradigmAxisX: 54,
    paradigmAxisY: 72,
    scores: {
      sandbox: 3.0,
      permission: 4.5,
      scheduling: 5.0,
      memory: 4.0,
      multiAgent: 4.0,
      ecosystem: 4.5,
      dx: 4.5,
    },
    runtimeProfile: {
      isolationModel: '基于 GooseMode 权限档位与 MCP Extension 进程边界隔离（无强制 OS 容器沙箱）',
      permissionModel: 'PermissionJudge 规则/只读扫描 + SmartApprove（LLM 语义风险裁决）',
      schedulingModel: '原生内置 Cron Recipe 调度器 (scheduler/full.rs) + CancellationToken 控制',
      memoryModel: 'ChatRecall 跨会话按需检索扩展 + LargeResponseHandler 分片摘录卸载',
      deploymentFootprint: '低–中：CLI / Desktop / ACP Server 多端形态，Recipe YAML 即分享自动化工作流',
    },
    capabilities: {
      sandbox: {
        level: '扩展与模式边界',
        summary: '通过 GooseMode (Auto/Approve/SmartApprove/Chat) 控制扩展能力边界，不强绑定容器',
        detail:
          '将本地 Developer 命令、电脑操作、记忆和子代理全部作为独立 MCP Extension 隔离加载与启停。',
      },
      permission: {
        level: 'SmartApprove 智能裁决',
        summary: 'permission_judge.rs 结合只读指令识别与 LLM 辅助上下文判别，减少无意义弹窗打扰',
        detail:
          'PermissionCheckResult 将批量工具请求拆分为 approved / needs_approval / denied 三组精准放行。',
      },
      scheduling: {
        level: '原生 Recipe Cron 调度',
        summary: '在 Rust 核心直接内置完整 Cron 调度引擎，定时执行经过校验的 YAML Recipe 任务',
        detail:
          '支持前后台作业管理、运行中强制取消以及为每次定时调度自动分配独立审计 Session。',
      },
      memory: {
        level: 'ChatRecall + 分片压缩',
        summary: '利用 ChatRecall 平台扩展跨会话按需回忆历史摘要，避免 Prompt 长期膨胀',
        detail:
          '遇到超大输出自动触发 LargeResponseHandler 写盘并给模型返回关键摘要片段。',
      },
      multiAgent: {
        level: 'Summon MCP 子代理扩展',
        summary: 'summon.rs 将委派（DelegateParams）与多目录上下文发现暴露为 MCP 标准工具',
        detail:
          '主代理可通过 Summon 异步唤起专职子代理跑测试或调研，同时发现本地 Skills/Agents 定义。',
      },
    },
    functionalDetails: {
      sandboxArchitecture:
        '架构重心在于用 MCP 协议隔离工具域而非接管 Linux 内核命名空间，适合桌面办公自动化与本地开发者信任工作区，生产高危环境需外层容器配合。',
      permissionPipeline:
        'crates/goose/src/permission/permission_judge.rs 提供静态只读检测（detect_read_only_requests）与 SmartApprove 模式，结合 permission_inspector 给每个工具打风险标。',
      taskScheduling:
        'crates/goose/src/scheduler/full.rs 支持基于 Cron 触发可复现的 Recipe 模板（含 Prompt、扩展列表、参数校验），真正实现跨工具的个人/团队自动化流水线。',
      contextAndMemory:
        'chatrecall.rs 允许模型以工具调用方式主动检索历史会话，配合内置 memory 平台扩展记录用户长期偏好。',
      multiAgentTopology:
        'summon.rs 实现基于会话管理器的新建子代理会话（create_subagent_session）及本地文件系统资源发现，天然支持同步阻塞或后台异步收集。',
      extensibilityAndProtocol:
        '最早把 MCP（Model Context Protocol）作为一切内核抽象的主流 Agent 之一，现归属 Linux 基金会旗下 Agentic AI Foundation (AAIF)，并支持 ACP 跨客户端接入。',
      observabilityAndRecovery:
        '支持在对话中途动态挂载或卸载 MCP 扩展（ExtensionMutation），完整记录每个 Session 的工具调用与调度记录。',
      runtimeFootprint:
        'Rust 核心大幅降低了桌面与服务端资源占用，提供开箱即用的桌面应用与无头 CLI/ACP 服务。',
    },
    architectureSummary:
      '由 Block 开源并捐赠给 AAIF 基金会的 Goose，以“MCP 扩展总线 + Recipe 自动化配方”为核心思想，巧妙地将工具扩展、ChatRecall 跨会话回忆、Summon 子代理甚至定时调度器全部统一在 Rust + MCP/ACP 标准之下。',
    architectureLayers: [
      '交互与协议入口层：Goose Desktop (Electron) / Rust CLI / ACP Server',
      '安全与权限裁决层：GooseMode 策略 + PermissionJudge (只读检测 & SmartApprove 智能审批)',
      '调度与编排控制层：active_run 状态机 + Scheduler (YAML Recipe 定时批跑)',
      'MCP 平台扩展层：ExtensionManager 动态管线 (Developer · ChatRecall · Summon · 第三方 MCP)',
    ],
    codeSnippetTitle: 'crates/goose/src/permission/permission_judge.rs — 智能权限三态分流裁决',
    codeSnippet: `// crates/goose/src/permission/permission_judge.rs
pub struct PermissionCheckResult {
    pub approved: Vec<ToolRequest>,
    pub needs_approval: Vec<ToolRequest>,
    pub denied: Vec<ToolRequest>,
}
pub async fn detect_read_only_requests(tool_requests: &[ToolRequest]) -> Vec<PermissionCheckResult>`,
    maturityAndDx: {
      ecosystemSummary: '57.2k+ Stars，已纳入 Linux 基金会 AAIF 托管，MCP + Recipe 生态丰富',
      extensibility: 'MCP 原生一等公民 + 可移植 YAML Recipe + 平台内置扩展系统',
      dxHighlights: [
        '不仅能写代码，极擅长用 MCP 连接 Jira/Slack/GitHub/Google Drive 做跨系统定时自动化',
        'YAML Recipe 格式让团队可以把“日报/CI 排障/巡检流”像基础设施一样版本化共享',
      ],
      knownFrictions: [
        '缺少 Codex/DSH 级别的默认 Linux bwrap/Landlock 内核级网络与磁盘隔离沙箱',
        'SmartApprove 若底层小模型误判，仍需人工兜底重要写操作权限边界',
      ],
      productionRisk: '中（本地与受控内网自动化极成熟；跑不可信外包脚本需配合 Docker）',
    },
    bestFor: [
      '需要深度打通 MCP 生态（代码库 + 工单 + 文档 + 定时巡检）的研发效率与自动化团队',
      '希望将 Agent 任务沉淀为标准化、可定时跑批的 YAML Recipe 资产的组织',
    ],
    avoidWhen: [
      '需要强制拦截内核级系统调用（seccomp）或隔离恶意任意二进制执行的场景',
    ],
  },

  {
    id: 'cline',
    name: 'Cline',
    shortName: 'Cline',
    repo: 'cline/cline',
    maintainer: 'Cline Bot Inc.',
    license: 'Apache-2.0',
    language: 'TypeScript (IDE + CLI Runtime)',
    category: 'bus-container-graph',
    categoryLabel: '扩展总线 / IDE / 容器 / 状态图',
    starTier: '72.0k Stars',
    starCountNumeric: 72000,
    tagline: 'IDE 原生人机协同标杆：Shadow Git 每步快照回滚、ClineIgnore 文件硬锁与可视化 Diff 审批矩阵',
    paradigm: 'IDE HostBridge + Shadow Git Checkpoints + Plan/Act',
    paradigmAxisX: 30,
    paradigmAxisY: 42,
    scores: {
      sandbox: 3.0,
      permission: 4.5,
      scheduling: 3.5,
      memory: 4.5,
      multiAgent: 3.0,
      ecosystem: 5.0,
      dx: 5.0,
    },
    runtimeProfile: {
      isolationModel: '宿主终端执行（OSC-633 解析）+ .clineignore 强制路径访问锁 + 工作区 Diff 审查',
      permissionModel: '分维 AutoApprove 权限矩阵（读/写/命令/浏览器/MCP 独立开关）+ 逐行审批',
      schedulingModel: 'Plan & Act 双模式循环 + SqliteLockManager 并发锁 + Workflows 触发',
      memoryModel: 'Shadow Git 隐藏快照仓库 + FileContextTracker 人类并发改写脏读检测 + .clinerules',
      deploymentFootprint: '极低：VS Code / JetBrains 插件一键安装，现已附带独立 CLI 与 ACP 支持',
    },
    capabilities: {
      sandbox: {
        level: 'Ignore 锁 + 宿主终端',
        summary: 'ClineIgnoreController 用 gitignore 规则强制锁定 .env/密钥文件禁止读取与篡改',
        detail:
          '不创建独立容器，而是深度接入 IDE Terminal（VscodeTerminalManager）直接利用本机环境、环境变量与构建缓存。',
      },
      permission: {
        level: '可视化细粒度矩阵',
        summary: 'AutoApprove 把本地读写、外部读写、安全/危险命令与 MCP 调用完全拆分配置',
        detail:
          '每个文件修改都在 IDE 内以原生的三栏 Diff 实时呈现，人类随时可驳回或部分修改后放行。',
      },
      scheduling: {
        level: 'Plan/Act + SQLite 锁',
        summary: 'SqliteLockManager 协调多工作区锁，结合 Plan & Act 强制先对齐设计再写代码',
        detail:
          '支持 headless CLI 与 ACP 模式在 CI 或外部终端调用相同内核逻辑，且有 .clinerules/workflows 自动化。',
      },
      memory: {
        level: 'Shadow Git + 脏读追踪',
        summary: '每一步任务自动提交至隐藏 Shadow Git，点击即可一键时光倒流或对比任意跨步 Diff',
        detail:
          'FileContextTracker 持续监控人类是否在 AI 任务期间手工修改了同一文件，防止覆盖人类最新代码。',
      },
      multiAgent: {
        level: 'WorkFlows + CLI Subagent',
        summary: '主线偏向极高透明度的人机协同，新版补充 CLI Subagent 委派并行处理子调研',
        detail:
          '通过 .clinerules、Skills 与 Workflows Markdown 规则体系沉淀团队规范并按需加载。',
      },
    },
    functionalDetails: {
      sandboxArchitecture:
        '依托 IDE 宿主终端执行与实时浏览器自动化，通过 ClineIgnoreController.ts 实时监听 .clineignore 变动阻断敏感目录，强调“人在回路中（Human-in-the-Loop）”的可视化控制而非黑盒容器。',
      permissionPipeline:
        'apps/cli/src/acp/auto-approve.ts 与 VS Code AutoApproveSettings 让开发者精确勾选可免审的动作类别，高危终端操作必须经人工确认。',
      taskScheduling:
        '利用 SqliteLockManager.ts 避免多窗口竞争写状态文件，通过 Plan/Act 双态切换控制大模型先输出变更计划再进入实际文件写操作。',
      contextAndMemory:
        'checkpointRestore.ts 管理隐藏的 Shadow Git 仓库，既保证回滚不弄脏项目真实 Git Commit 历史，又能让用户在对话任意节点恢复代码与对话状态。',
      multiAgentTopology:
        '在人机协同上做到了行业体验标杆；近期向 Monorepo 演进后新增独立 CLI 与 Subagent 委派，实现“IDE 精细审查 + CLI 批量派生”。',
      extensibilityAndProtocol:
        '原生内置 MCP Marketplace 与“让 Cline 自己写并安装 MCP 工具”的特色能力，并支持 ACP 对接更多编辑器。',
      observabilityAndRecovery:
        '每个步骤的 Token 计费、API 耗时、终端退出码（OSC-633）与文件追踪警告（FileContextTracker）均在侧边栏一目了然。',
      runtimeFootprint:
        '零额外后台服务部署成本，打开 VS Code / JetBrains 或命令行直接可用。',
    },
    architectureSummary:
      'Cline 是 IDE 原生人机协同 Agent 的黄金参照系：它没有走重容器黑盒路线，而是凭借可视化文件 Diff 审批、Shadow Git 无损时光机与 FileContextTracker 并发冲突检测，把人类审查效率与 Agent 自主能力结合到极高水准。',
    architectureLayers: [
      '多宿主表现层：VS Code Webview / JetBrains HostBridge / CLI ACP Server',
      '安全与门控层：ClineIgnoreController 敏感路径锁 + AutoApprove 细粒度权限矩阵',
      '执行与环境融合层：VscodeTerminalManager (OSC-633) + 浏览器自动化 + MCP Hub',
      '状态快照与上下文层：Shadow Git Checkpoint Restore + FileContextTracker 脏读检测 + .clinerules/Workflows',
    ],
    codeSnippetTitle: 'apps/vscode/src/core/ignore/ClineIgnoreController.ts — 敏感文件硬隔离防线',
    codeSnippet: `// apps/vscode/src/core/ignore/ClineIgnoreController.ts
export const LOCK_TEXT_SYMBOL = "\\u{1F512}"
export class ClineIgnoreController {
  // 热监听 .clineignore 并在读写/列目录工具执行前拦截匹配敏感文件（如 .env、密钥等）
}`,
    maturityAndDx: {
      ecosystemSummary: '72k+ Stars（且 VS Code 插件安装量数百万），Apache-2.0 协议透明度极高',
      extensibility: '.clinerules / Skills / Workflows + 自助构建安装 MCP Server + ACP 多端接入',
      dxHighlights: [
        'Shadow Git Checkpoint“一键回退到第 3 步改代码之前”彻底消除了 AI 改乱代码的焦虑',
        '人机协同的透明度和可控感在 IDE 插件阵营中属于第一梯队',
      ],
      knownFrictions: [
        '没有内建 Linux Namespace/Docker 隔离沙箱，完全信赖自动运行命令存在宿主机风险',
        '原生定位偏重交互式编程辅助，不直接适用于无头服务端自动化定时批量跑批',
      ],
      productionRisk: '低–中（人工把关极严；若开启全自动跑未知仓库则必须放进 DevContainer 运行）',
    },
    bestFor: [
      '日常在 VS Code / JetBrains 中做全栈开发、希望每步改动可见可回滚的工程师团队',
      '需要团队统一分发 .clinerules / Workflows 规范与 MCP 工具链的企业研发组',
    ],
    avoidWhen: [
      '需要在无人值守云端后台高并发自动化处理外部 Issue / PR 的场景（优先 OpenHands）',
    ],
  },

  {
    id: 'openhands',
    name: 'OpenHands SDK',
    shortName: 'OpenHands',
    repo: 'OpenHands/software-agent-sdk',
    maintainer: 'OpenHands (All Hands AI)',
    license: 'MIT',
    language: 'Python (Pydantic V2)',
    category: 'bus-container-graph',
    categoryLabel: '扩展总线 / IDE / 容器 / 状态图',
    starTier: '94.7k Stars (App)',
    starCountNumeric: 94700,
    tagline: '云端容器强沙箱与 SWE-bench 标杆：EventStream + Tree-sitter 纵深安全护栏 + Docker/K8s 热池调度',
    paradigm: 'EventStream + Defense-in-Depth + Docker/K8s Workspace',
    paradigmAxisX: 88,
    paradigmAxisY: 84,
    scores: {
      sandbox: 5.0,
      permission: 4.5,
      scheduling: 4.0,
      memory: 4.5,
      multiAgent: 4.5,
      ecosystem: 5.0,
      dx: 4.0,
    },
    runtimeProfile: {
      isolationModel: '全隔离远程容器/集群底座：DockerWorkspace / Apptainer / K8s AgentSandbox WarmPool',
      permissionModel: 'Tree-sitter AST 纵深防御策略轨道 (PolicyRails) + ConfirmationPolicy 风险确认',
      schedulingModel: '不可变 EventStore 有序事件流 + FIFO 锁驱动异步长程 Conversation',
      memoryModel: '可组合 Condenser 上下文浓缩流水线（LLMSummarizingCondenser + PipelineCondenser）',
      deploymentFootprint: '中–重：需 Docker/K8s 运行时支撑容器工作区，极其契合云端并发沙箱调度',
    },
    capabilities: {
      sandbox: {
        level: 'Docker & K8s 云沙箱',
        summary: '每个会话独占 Docker 容器或 K8s WarmPool 预热 Pod，彻底隔离进程、网络与文件系统',
        detail:
          'openhands-workspace 抽象统一 Local/Docker/Apptainer/Kubernetes AgentSandbox 接口，生产规模化弹性极佳。',
      },
      permission: {
        level: 'AST 纵深防御护栏',
        summary: 'policy_rails.py 基于 Tree-sitter 解析复杂 Shell 组合危险语义并映射 SecurityRisk',
        detail:
          '可精确识别如 fetch-to-exec (curl | sh)、raw-disk-op、catastrophic-delete 等跨管道组合威胁。',
      },
      scheduling: {
        level: 'EventStream 状态驱动',
        summary: 'ActionEvent 与 ObservationEvent 全部持久化进不可变 EventStore，支持长任务断点重续',
        detail:
          'Conversation 状态与容器分离，服务端重启或网络抖动后仍可重新接管同一 RemoteWorkspace。',
      },
      memory: {
        level: '可组合 Condenser 流水线',
        summary: '通过 PipelineCondenser 串联多级压缩器，长程 SWE-bench 任务自动折叠冗余观察事件',
        detail:
          '保留首条系统目标与近期工作区事件，把中间几十轮探索日志浓缩为高信噪比摘要视图。',
      },
      multiAgent: {
        level: 'DelegateTool 多子代理',
        summary: 'openhands-tools/delegate 原生提供 spawn/delegate 指令调度并行子代理并合并观测',
        detail:
          '支持多专职子代理共享或各自拥有隔离的工作区，完成子任务后回传结构化 DelegateObservation。',
      },
    },
    functionalDetails: {
      sandboxArchitecture:
        'OpenHands V1 剥离出独立的 openhands-workspace 模块，将执行引擎部署在隔离 Docker/K8s 容器内部的 Agent Server，宿主仅通过安全 HTTP/WebSocket 与其通信，是云端多租户不可信代码执行的标准答案。',
      permissionPipeline:
        'openhands-sdk/security/defense_in_depth/policy_rails.py 使用 Tree-sitter AST 对命令行做结构化图分析，配合 ConfirmationPolicyBase 与 SecurityAnalyzer 实现多级风控。',
      taskScheduling:
        '以 Conversation + EventStore 为中心记录不可变事件流，搭配持久化 FIFO 锁保证并发请求严格顺序推进与状态一致。',
      contextAndMemory:
        'context/condenser/llm_summarizing_condenser.py 可按时间、Token 或轮次阈值滚动摘要历史事件，显著优化 100 步以上超长编码任务的 Token 账单。',
      multiAgentTopology:
        'delegate/definition.py 定义 DelegateAction 支持批量拉起子代理协作处理多模块拆解任务。',
      extensibilityAndProtocol:
        '拆分后的 Software Agent SDK（openhands-sdk / openhands-tools / openhands-workspace）高度模块化，并全面支持 Pydantic V2 与 FastMCP 工具扩展。',
      observabilityAndRecovery:
        '不可变 EventStore 天然是完美的审计日志与评测回放底座（SWE-bench/Evaluation 一致性极佳）。',
      runtimeFootprint:
        '个人快速尝鲜需启动 Docker daemon，企业生产推荐部署在带 WarmPool 的 Kubernetes 集群以消除冷启动延迟。',
    },
    architectureSummary:
      'OpenHands SDK（OpenHands V1 解耦重构版）代表了云原生软件工程 Agent 的工业级上限：通过将 Agent 决策环、Tree-sitter 纵深安全护栏、Condenser 滚动摘要与 Docker/Kubernetes 热池工作区彻底解耦，让同一份 SDK 既能本地调试又可直接跑在千节点云端评测/生产集群。',
    architectureLayers: [
      'SDK 编排与状态层：openhands-sdk (Agent · Conversation · EventStore · Pydantic V2 Schema)',
      '纵深安全防御层：Tree-sitter _shell_ast PolicyRails + ConfirmationPolicy + SecurityAnalyzer',
      '上下文与协作层：PipelineCondenser 滚动浓缩 + DelegateTool 多子代理并行派发',
      '远程沙箱执行层：openhands-workspace (DockerWorkspace · Apptainer · K8s AgentSandbox WarmPool)',
    ],
    codeSnippetTitle: 'openhands-sdk/security/defense_in_depth/policy_rails.py — AST 级纵深防线',
    codeSnippet: `# openhands-sdk/openhands/sdk/security/defense_in_depth/policy_rails.py
# v1 ships three rails: fetch-to-exec, raw-disk-op, catastrophic-delete.
# 借助 tree-sitter _shell_ast 解析语义组合（如 curl ... | sh）直接标为 SecurityRisk.HIGH`,
    maturityAndDx: {
      ecosystemSummary: '主站 App 94.7k+ Stars，开源 V1 SDK 模块化架构在云端 Coding Agent 中影响力领先',
      extensibility: 'Python SDK 解耦设计 + FastMCP 工具扩展 + 可插拔 Workspace 后端',
      dxHighlights: [
        'V1 SDK 代码极为干净，不用启动整个庞大 Web 平台即可在 Python 脚本里调度隔离容器跑代码',
        'K8s AgentSandbox WarmPool 与 EventStore 回放机制非常适合企业自动化修 Bug / 评测平台',
      ],
      knownFrictions: [
        '容器镜像与 Docker/K8s 环境准备比轻量 CLI (Pi/OpenCode) 重得多',
        '纯本地小规模改几行代码的交互轻快感不如 Cline 或 OpenCode',
      ],
      productionRisk: '极低（容器物理强隔离 + Tree-sitter AST 防护rails，适合高危无人值守运行）',
    },
    bestFor: [
      '自动化修 Issue/提 PR 的云端 SWE Agent 平台与企业 CI/CD 自愈流水线',
      '大规模模型编码评测（SWE-bench 集群）与多租户安全代码沙箱服务',
    ],
    avoidWhen: [
      '只在本地笔记本改少量日常业务代码、不想安装运维 Docker/K8s 的轻量开发场景',
    ],
  },

  {
    id: 'langgraph',
    name: 'LangGraph',
    shortName: 'LangGraph',
    repo: 'langchain-ai/langgraph',
    maintainer: 'LangChain',
    license: 'MIT',
    language: 'Python / TypeScript',
    category: 'bus-container-graph',
    categoryLabel: '扩展总线 / IDE / 容器 / 状态图',
    starTier: '45.6k Stars',
    starCountNumeric: 45600,
    tagline: '确定性状态图与长程编排底座：Pregel BSP 超步引擎、interrupt() 永久挂起审批与 PostgreSQL 记忆分离',
    paradigm: 'Pregel BSP StateGraph + Checkpointer & BaseStore',
    paradigmAxisX: 84,
    paradigmAxisY: 94,
    scores: {
      sandbox: 2.0,
      permission: 4.5,
      scheduling: 5.0,
      memory: 5.0,
      multiAgent: 5.0,
      ecosystem: 5.0,
      dx: 4.5,
    },
    runtimeProfile: {
      isolationModel: '纯状态机编排内核（无内置 OS 沙箱），需在节点 Tool 内对接 E2B / Modal / Docker',
      permissionModel: '一等公民 interrupt() 断点中断 + Command(resume=...) 跨天持久化人工审批',
      schedulingModel: 'Google Pregel BSP 超步引擎（并行扇出、确定性重试、Time-Travel 与 Cron）',
      memoryModel: '双轨 PostgreSQL：BasePostgresSaver (短程 Thread Checkpoint) + BasePostgresStore (跨线程向量记忆)',
      deploymentFootprint: '低–中：轻量 Python/TS 库可自托管任意 FastAPI，也可部署企业级 LangGraph Server',
    },
    capabilities: {
      sandbox: {
        level: '外部沙箱 Tool 适配',
        summary: '专注于控制流与持久化而非操作系统容器，通常配合 E2B / Docker / OpenHands 执行代码',
        detail:
          '这种职责分离使得 LangGraph 可被轻松嵌入已有微服务后端，通过节点 RetryPolicy 隔离外部超时故障。',
      },
      permission: {
        level: '持久 HITL interrupt()',
        summary: '任意图节点调用 interrupt() 即可零资源冻结状态进 PG，数小时或数天后原位恢复',
        detail:
          '支持人工在唤醒前直接修改状态通道值（Time-Travel & State Editing），解决传统轮询挂起阻塞线程问题。',
      },
      scheduling: {
        level: 'Pregel BSP 超步调度',
        summary: '基于 Superstep + Channels 机制精确控制并发、有环反思、断点重跑与分步回放',
        detail:
          '每次 Superstep 原子提交 CheckpointTuple，即使进程宕机也可从中断前的精确节点无缝重启。',
      },
      memory: {
        level: 'Saver + PG Store 双轨',
        summary: '短期 Thread 状态由 PostgresSaver 维护，跨会话长期记忆交由 PostgresStore (pgvector)',
        detail:
          '原生搭配 LangMem 提取工具可构建具备长期用户画像、程序化记忆与情景回溯的企业智能体。',
      },
      multiAgent: {
        level: 'Send() / Subgraph / Handoff',
        summary: '原语级支持 Supervisor、Swarm 动态 Handoff、层级 Subgraph 与 Send() 动态 Map-Reduce 扇出',
        detail:
          '可组合任意复杂多智能体拓扑，且每层子图均可独立挂载 Checkpointer 或继承父状态通道。',
      },
    },
    functionalDetails: {
      sandboxArchitecture:
        '核心库特意保持极度纯净的编排职责，不直接集成 bwrap/Docker；若需打造通用 Coding Agent，业界常采用“LangGraph 状态编排 + E2B/OpenHands 容器执行节点”的黄金组合。',
      permissionPipeline:
        'interrupt() 在底层抛出特定控制流信号由 PregelLoop 捕获，将 PendingWrites 写入数据库并立即向客户端推送审批载荷，支持极其复杂的企业级多级会签流程。',
      taskScheduling:
        'libs/langgraph/langgraph/pregel/_loop.py 实现完整的 Pregel 超步推进器，结合 _algo.py 中的 prepare_next_tasks 与 apply_writes 确保并发节点确定性收敛。',
      contextAndMemory:
        'libs/checkpoint-postgres 提供了生产打磨极深的 PostgreSQL Checkpointer 与带向量检索能力的 BaseStore，是生产级长程 Agent 记忆持久化的标准底座之一。',
      multiAgentTopology:
        '通过 Send(node, payload) 实现动态数量并发任务扇出，以及 Command(goto=target_agent, graph=Command.PARENT) 实现跨层级智能体无痛交接。',
      extensibilityAndProtocol:
        '提供声明式 StateGraph 与命令式 @entrypoint Functional API 双接口，完全脱敏于 LangChain 繁琐链条，且原生支持 MCP 适配器与 LangSmith 可观测性。',
      observabilityAndRecovery:
        '任意历史 thread_id 均可列出全量 Checkpoint 快照并分叉复现（Time-Travel Replay），极大降低生产线上复杂多智能体 Bug 的复现成本。',
      runtimeFootprint:
        '极灵活：单机内嵌 SQLite Saver 可跑通，生产切到 PostgresSaver + FastAPI 即可水平扩展。',
    },
    architectureSummary:
      'LangGraph 是当前企业级生产复杂工作流与多智能体系统的底层编排事实标准。它以 Google Pregel 超步状态机为内核，提供业界最完备的持久中断审批（interrupt）、时间旅行恢复（Time-Travel）与 PostgreSQL 短期/长期双轨记忆基础设施。',
    architectureLayers: [
      'API 抽象层：StateGraph 声明式状态图 / Functional API (@entrypoint / @task)',
      'Pregel BSP 运行时层：PregelLoop + Channels (LastValue/Topic) + _retry.py 退避容错',
      '多智能体与人机协同层：interrupt() 零资源挂起 + Command Handoff + Send() 动态扇出 Subgraph',
      '企业持久化记忆层：PostgresSaver (Thread Checkpoint) + PostgresStore (pgvector 长期记忆)',
    ],
    codeSnippetTitle: 'libs/langgraph/langgraph/pregel/_loop.py — Pregel 超步状态提交与恢复',
    codeSnippet: `# libs/langgraph/langgraph/pregel/_loop.py
# 每个 Superstep 严格执行：
# 1) prepare_next_tasks() 计算触发节点 (含 Send() 动态扇出)
# 2) Runner 并发运行并处理 interrupt() / RetryPolicy
# 3) apply_writes() 原子提交 Channels 版本与 PostgresSaver Checkpoint`,
    maturityAndDx: {
      ecosystemSummary: '45.6k+ Stars（且 PyPI/npm 周下载量数百万级别），企业级多智能体编排标准件',
      extensibility: 'Python / JS 双语言同步演进，支持 MCP、LangMem、Postgres/Redis/MongoSaver',
      dxHighlights: [
        'interrupt() 与 Time-Travel 让企业审批流、长程异步回放与故障重放变得极易工程化落地',
        '短期对话 Checkpoint 与长期跨线程向量记忆 (BaseStore) 的存储解耦非常清晰',
      ],
      knownFrictions: [
        '本身不是开箱即用的终端 Coding Harness，缺内置代码编辑器、OS 沙箱与本地 Shell TUI',
        '初学者容易把过于简单的单轮问答也硬套成复杂状态图，增加不必要心智负担',
      ],
      productionRisk: '低（状态机与 PostgreSQL 持久化经过海量金融/客服/SaaS 生产考验；代码沙箱需外接）',
    },
    bestFor: [
      '需要确定性流转、多级人工审批挂起恢复（HITL）与状态时间旅行的企业级多智能体平台',
      '金融研报、合规审核、深度研究（Deep Research）与跨天后台长程工作流引擎',
    ],
    avoidWhen: [
      '只想在个人终端或 IDE 里马上开始“读代码→改文件→跑测试”的轻量个人编程助手',
    ],
  },
];

export const AGENT_SANDBOX_BENCHMARKS: AgentSandboxBenchmark[] = [
  {
    id: 'bwrap-seccomp',
    name: 'Bubblewrap (bwrap) + Seccomp BPF',
    category: 'Linux 用户命名空间 + 系统调用过滤',
    isolationBoundary: '挂载独立 Mount/PID/Net Namespace，只读绑定系统目录，按可写根目录加 glob 黑名单屏蔽（unreadable_globs）',
    startupOverhead: '极低（~5–15ms / 命令级直接拉起，无需守护进程）',
    networkAndFsControl: '通过 unshare-net 彻底断网或路由到本地 managed_tcp 代理白名单；Seccomp 拦截危险 syscall',
    crossPlatformSupport: '仅 Linux（需内核启用 unprivileged user namespaces）',
    representativeFrameworks: 'Codex CLI · DSH (sandbox-local)',
    idealScenario: 'Linux 工作站与 CI 节点上的高频、强安全本地命令行沙箱执行',
    limitations: '无法直接在 macOS/Windows 运行，且受部分受限容器环境禁止嵌套 userns 影响',
  },
  {
    id: 'macos-seatbelt',
    name: 'macOS Seatbelt (sandbox-exec SBPL)',
    category: 'Darwin 内核强制访问控制 (MAC)',
    isolationBoundary: '基于 Lisp 风格 SBPL 策略文件限制文件写权限、子进程派生、Mach 端口与 TCP 出站访问',
    startupOverhead: '极低（~3–10ms 原生内核级包装启动）',
    networkAndFsControl: '可精细放行指定项目工作区写入，封禁读写 ~/.ssh 或出站访问非授权主机',
    crossPlatformSupport: '仅 macOS 原生自带，零外部安装依赖',
    representativeFrameworks: 'Codex CLI · DSH (seatbeltProfileArgs)',
    idealScenario: 'MacBook 开发者日常全自动跑测试与脚本时防止越权泄露个人凭据',
    limitations: 'Apple 官方将 sandbox-exec 标记为私有旧接口且策略语法调试不如 Linux namespace 直观',
  },
  {
    id: 'landlock-lsm',
    name: 'Linux Landlock LSM',
    category: 'Linux 无特权内核安全模块',
    isolationBoundary: '无需 root 与独立命名空间，直接在当前进程树自我收紧未来所有子进程的文件目录访问掩码',
    startupOverhead: '零额外子进程开销（当前线程 prctl 系统调用生效）',
    networkAndFsControl: '内核 5.13+ 支持文件系统细粒度读写删限制，6.7+ 逐步扩展 TCP 端口绑定与连接控制',
    crossPlatformSupport: '仅 Linux（Kernel >= 5.13，且容器内无需 CAP_SYS_ADMIN）',
    representativeFrameworks: 'DSH (landlockProfileArgs) · 现代 Rust Harness',
    idealScenario: '本身已运行在无特权 Docker/Pod 内部、无法再嵌套 bwrap userns 的云端 Runner',
    limitations: '老旧发行版内核（< 5.13）不支持，网络端口限制需较新 6.7+ 内核',
  },
  {
    id: 'git-worktree-shadow',
    name: 'Git Worktree / Shadow Git Checkpoint',
    category: '版本库写时目录隔离与快照',
    isolationBoundary: '隔离“代码文件变更状态”本身，让并行任务工作在互不干扰的分支与目录或随时一键回滚快照',
    startupOverhead: '低–中（~50–300ms 取决于仓库体积与工作区校验）',
    networkAndFsControl: '不限制进程系统调用或网络访问，必须配合 OS 沙箱或人工审批防止恶意命令破坏宿主机',
    crossPlatformSupport: '全平台（Windows / macOS / Linux 只要有 Git 即可）',
    representativeFrameworks: 'OpenCode (Worktree) · Cline (Shadow Git)',
    idealScenario: '多并发特性开发隔离、IDE 人机协同防改乱一键时光倒流',
    limitations: '仅隔离 Git 受控文件状态，若代码执行 rm -rf ~/ 或偷取环境变量，Git 无法阻止',
  },
  {
    id: 'docker-apptainer',
    name: 'Docker / Apptainer 容器工作区',
    category: '完整 Rootfs 命名空间与 Cgroup 容器',
    isolationBoundary: '独立操作系统镜像、依赖工具链、独立虚拟网卡、CPU/内存配额与只读卷挂载控制',
    startupOverhead: '中（冷启动 1–4s，热复用已运行容器 Server 后单命令 < 20ms）',
    networkAndFsControl: '完整 Linux Bridge/iptables 防火墙、容器配额限流与任意语言依赖包彻底不污染宿主',
    crossPlatformSupport: 'Linux 原生 / macOS & Windows 依赖 Docker Desktop 或 OrbStack',
    representativeFrameworks: 'OpenHands (DockerWorkspace · ApptainerWorkspace)',
    idealScenario: '自动化修 Issue/PR、高危无人值守跑任意第三方仓库构建与测试',
    limitations: '镜像体积大、本地开发者配置挂载权限与 UID 映射时有一定运维摩擦',
  },
  {
    id: 'k8s-agentsandbox',
    name: 'Kubernetes AgentSandbox WarmPool',
    category: '云原生微虚机 / 预热容器资源池',
    isolationBoundary: 'Pod / Kata / gVisor 强多租户硬隔离 + 预热池 WarmPool 毫秒级认领销毁',
    startupOverhead: '亚秒级认领（借助 WarmPool 提前预热好 Python/Node 容器底座）',
    networkAndFsControl: 'K8s NetworkPolicy 东西向/南北向硬隔离 + CRD 生命周期自动 TTL 回收',
    crossPlatformSupport: '云端 Kubernetes 集群标准',
    representativeFrameworks: 'OpenHands (AgentSandboxWorkspace) · 云平台 E2B 类架构',
    idealScenario: '企业 SaaS 并发数百个 Agent 沙箱会话、大规模 Benchmark 评测集群',
    limitations: '架构最重，需要完整的 K8s 控制面与 CRD 运维团队支撑',
  },
];

export const AGENT_FUNCTIONAL_TOPICS: AgentFunctionalTopic[] = [
  {
    id: 'sandbox',
    title: '专题一：四级执行沙箱与操作系统隔离深度对比',
    shortTitle: '沙箱与执行隔离',
    subtitle: '深入对比 8 大 Agent 框架在无感本地直跑、Git Worktree 隔离、OS 内核限制与 Docker/K8s 强沙箱间的架构抉择',
    engineeringTakeaway:
      '本地高频研发正全面向“零 Docker 原生内核沙箱（Codex bwrap/Seatbelt、DSH bwrap/Landlock/Seatbelt）”或“Git Worktree/Shadow Git 状态隔离（OpenCode、Cline）”演进；而无人值守云端自主编程则必须选择“容器+热池（OpenHands）”。',
    columns: ['核心隔离层级', '底层技术机制', '网络与敏感路径控制', '启动延迟与运维成本'],
    rows: [
      {
        frameworkId: 'opencode',
        frameworkName: 'OpenCode',
        cells: [
          'L2.5 Git Worktree 分支目录隔离',
          'worktree/strategies.ts 为并行任务派发独立工作区目录 + PTY 隔离',
          'external_directory 规则拦截项目外读写，网络默认沿用宿主机权限',
          '百毫秒级切换分支；零容器运维成本',
        ],
      },
      {
        frameworkId: 'dsh',
        frameworkName: 'DSH',
        cells: [
          'L2 三平台 OS 原生内核沙箱',
          'bwrap + Landlock（Linux）、Seatbelt（macOS）与 Windows ACL',
          '细粒度目录读写约束 + 越界自动抛出 SandboxEscalationError 提权',
          '~10ms 命令级拉起；无需 Docker 守护进程',
        ],
      },
      {
        frameworkId: 'pi',
        frameworkName: 'Pi',
        cells: [
          'L1 宿主透明执行 + 可插拔边界',
          'bash-executor.ts 暴露 Operations 接口与 bashSpawnHook 重定向',
          '默认不限制网络与路径，由用户 TS 扩展自行对接 SSH/Docker/WASM',
          '0ms 额外启动开销；强隔离需用户挂载外部扩展',
        ],
      },
      {
        frameworkId: 'codex',
        frameworkName: 'Codex CLI',
        cells: [
          'L2 Rust 原生强内核沙箱',
          'Linux bwrap + seccomp BPF、macOS Seatbelt、Windows Token 沙箱',
          'expand_unreadable_globs 遮蔽密钥 + managed_tcp 代理控制出站流量',
          '单二进制毫秒级启动；默认开启即具备强抗逃逸能力',
        ],
      },
      {
        frameworkId: 'goose',
        frameworkName: 'Goose',
        cells: [
          'L1 模式档位 + MCP 扩展进程隔离',
          '依 GooseMode 与独立 MCP 进程隔离工具域，无强制 Linux namespace 封装',
          '依赖 Extension 目录配置与权限检查，默认信任宿主本地网络',
          '低运维成本；高危场景需外部跑在 DevContainer 内',
        ],
      },
      {
        frameworkId: 'cline',
        frameworkName: 'Cline',
        cells: [
          'L1 + L2.5 Ignore 锁与 Shadow Git',
          'IDE HostTerminal 运行命令 + ClineIgnoreController 实时拦截敏感文件',
          '.clineignore 锁死私密路径读取；靠 IDE Diff 与人工确认守住防线',
          '零部署开销；依赖人机共驾审查',
        ],
      },
      {
        frameworkId: 'openhands',
        frameworkName: 'OpenHands SDK',
        cells: [
          'L3–L4 Docker / K8s 全容器沙箱',
          'DockerWorkspace / Apptainer / K8s AgentSandbox WarmPool 独立执行器',
          '完整 Rootfs、独立虚拟网卡、防火墙与多租户资源配额限制',
          '预热热池可达亚秒级认领；需 Docker 或 K8s 基础设施',
        ],
      },
      {
        frameworkId: 'langgraph',
        frameworkName: 'LangGraph',
        cells: [
          '纯编排引擎（外挂 Tool 沙箱）',
          '内核聚焦状态图，按需在节点中调用 E2B / Modal / Docker 沙箱接口',
          '由外部挂接沙箱提供商决定；内部靠 RetryPolicy 隔离节点异常',
          '编排层轻量；代码执行成本取决于外部沙箱服务',
        ],
      },
    ],
  },
  {
    id: 'permission',
    title: '专题二：工具调用权限模型、Shell AST 防注入与 HITL 审批流',
    shortTitle: '权限与安全审批',
    subtitle: '剖析框架如何识别 curl|sh 等隐蔽复合命令、固化长期规则，以及在不阻塞服务线程下实现跨天人工审批',
    engineeringTakeaway:
      '现代安全网关已经升级到“AST 语法树语义审计 + 分级风险矩阵 + 持久状态断点”：OpenCode、OpenHands 与 Codex 先用 AST/Ruleset 解析复合 Shell 语法防止正则绕过，LangGraph 则通过 interrupt() 让人工审批支持跨进程无损休眠恢复。',
    columns: ['权限架构范式', '防命令注入与静态校验', '人工审批与策略记住机制', '精细粒度与可审计性'],
    rows: [
      {
        frameworkId: 'opencode',
        frameworkName: 'OpenCode',
        cells: [
          'PermissionPolicy 规则网关',
          'ShellPermissions 解析真实 Bash AST 提取每条子命令与目标路径',
          '弹窗支持 Allow Once / Always Allow / Deny 并落盘 Saved Policy',
          '细到单个命令模式与外部目录动作（read/edit/external_directory）',
        ],
      },
      {
        frameworkId: 'dsh',
        frameworkName: 'DSH',
        cells: [
          'PermissionPresets 分级目录 + 越界升级',
          'bash-sandbox 在内核沙箱边界做预检，越界抛 SandboxEscalationError',
          '用户批准后可单次临时提权放行或切换全局 Preset 档位',
          'OS 内核边界与上层 Preset 联动，防漏网之鱼极强',
        ],
      },
      {
        frameworkId: 'pi',
        frameworkName: 'Pi',
        cells: [
          'ProjectTrust + 可编程 Extension Hook',
          '加载本地项目配置前核验信任态，命令校验开放给用户 TS Hook',
          '开发者可用 15 行 TS 自定义任意确认弹窗、白名单或只读拦截器',
          '极致自由透明，但安全下限取决于所写扩展质量',
        ],
      },
      {
        frameworkId: 'codex',
        frameworkName: 'Codex CLI',
        cells: [
          'ExecPolicy 前缀规则 + 指纹校验',
          'execpolicy-rules 以结构化语义匹配程序与子命令，拒绝隐晦绕过',
          '审批确认可一键自动修订 ExecPolicy 规则文件供企业复用',
          '自带 Policy 指纹审计能力，高度契合大型研发组织规范',
        ],
      },
      {
        frameworkId: 'goose',
        frameworkName: 'Goose',
        cells: [
          'Rule Inspector + LLM SmartApprove',
          'detect_read_only_requests 自动放行只读工具，疑难操作交语义评估',
          '支持 Auto / Approve / SmartApprove / Chat 四档模式随时切换',
          '平衡安全性与流畅度，显著降低频繁人工打断',
        ],
      },
      {
        frameworkId: 'cline',
        frameworkName: 'Cline',
        cells: [
          '可视化分维 AutoApprove + ClineIgnore',
          '.clineignore 使用 gitignore 语法强锁敏感配置文件',
          '读/写/终端/浏览器/MCP 独立开关 + 逐文件 IDE Diff 人工把关',
          '人类审批直观度最高，每行代码修改皆在眼皮底下',
        ],
      },
      {
        frameworkId: 'openhands',
        frameworkName: 'OpenHands SDK',
        cells: [
          'Tree-sitter PolicyRails 纵深防御',
          '直接用 Tree-sitter AST 检测 fetch-to-exec / 裸盘写 / 级联删库等危险组合',
          'ConfirmationPolicyBase 对 HIGH/UNKNOWN 风险动作触发人类挂起确认',
          '结构化 SecurityRisk 分级标准，不因字符串拼接技巧被欺骗',
        ],
      },
      {
        frameworkId: 'langgraph',
        frameworkName: 'LangGraph',
        cells: [
          'Pregel interrupt() 持久化中断原语',
          '靠图流转边与节点校验逻辑把关输入，无内置 Bash AST 分析器',
          'interrupt() 将全图状态持久化进 PostgreSQL 后立即释放进程资源',
          '支持人类审批后修改状态值并以 Command(resume=...) 跨天无损唤醒',
        ],
      },
    ],
  },
  {
    id: 'scheduling',
    title: '专题三：主循环机制、后台定时调度 (Cron) 与中断恢复能力',
    shortTitle: '任务调度与主循环',
    subtitle: '对比 ReAct 交互式循环、Steering 实时插队、内置 Cron 定时器与 Pregel BSP 确定性超步状态机的工程差异',
    engineeringTakeaway:
      '如果目标是“交互式即时编程”，Pi 的 Steering 插队与 OpenCode 的 Effect 后台作业体验最佳；若需要“无人值守后台巡检/长周期流程”，DSH（Schedule + Durable Inbox）、Goose（YAML Recipe Cron）和 LangGraph（Pregel BSP + PostgresSaver）提供了原生生产级调度原语。',
    columns: ['核心循环范式', '定时批处理 / 后台任务', '运行中人工插队 / 中断', '进程崩溃恢复机制'],
    rows: [
      {
        frameworkId: 'opencode',
        frameworkName: 'OpenCode',
        cells: [
          'Effect 服务驱动的异步会话状态机',
          'AutomationShell + SessionBackground 托管长耗时构建与后台作业',
          'TUI/客户端支持随时 Cancel 与中断当前生成转入新指令',
          'SQLite 全量事件落盘 + outstanding() 扫描恢复未完后台任务',
        ],
      },
      {
        frameworkId: 'dsh',
        frameworkName: 'DSH',
        cells: [
          'ReactLoopAgent + Epoch 推进循环',
          '原生 packages/schedule 模块支持 >=60s 粒度 Cron 与周期调度',
          'Durable Inbox 队列支持随时追加新消息打断或引导下一 Epoch',
          'Checkpoint 锚点 + 持久化 Schedule Log 支持无损接续',
        ],
      },
      {
        frameworkId: 'pi',
        frameworkName: 'Pi',
        cells: [
          '极简事件流 agentLoop() 异步迭代器',
          '核心不设 Cron 守护进程，由外部 CLI/RPC 或定时脚本触发运行',
          '业界标杆级 Steering 队列：工具间隙即时拦截无效链条瞬间转向',
          'Append-only JSONL 树实时落盘每条记录，重启即刻继续当前树分支',
        ],
      },
      {
        frameworkId: 'codex',
        frameworkName: 'Codex CLI',
        cells: [
          'Tokio TurnProcessor 并发异步循环',
          'App Server 支持多会话并行挂载执行长耗时工程修正任务',
          '原生 TurnInterrupt 信号毫秒级终止推理流与沙箱子进程',
          'Rollout 日志流支持线程身份恢复（restore_agent_identities）',
        ],
      },
      {
        frameworkId: 'goose',
        frameworkName: 'Goose',
        cells: [
          'Rust active_run 异步消息循环',
          'scheduler/full.rs 内置完整 Cron 引擎，按 YAML Recipe 定期新建会话批跑',
          '通过 tokio CancellationToken 精细取消指定后台运行任务',
          'SQLite Session 持久化，支持重启后续接或重新触发定时 Recipe',
        ],
      },
      {
        frameworkId: 'cline',
        frameworkName: 'Cline',
        cells: [
          'Plan & Act 双阶段任务循环',
          '依托 IDE 面板前台/工作流运行；CLI 模式可脚本化触发单次批处理',
          'IDE 内一键 Cancel 终止终端与请求，并通过 Shadow Git 立即回退文件',
          '任务历史本地落盘恢复，SqliteLockManager 防止多窗口写锁冲突',
        ],
      },
      {
        frameworkId: 'openhands',
        frameworkName: 'OpenHands SDK',
        cells: [
          'EventStream 不可变事件驱动循环',
          'Conversation + 远程容器 AgentServer 天生适配异步队列长跑任务',
          '通过向 EventStore 投递中止/新 UserEvent 打断远程容器内的当前行动',
          '全量 EventStore 重放恢复：断网或服务端升级后容器仍可无缝续跑',
        ],
      },
      {
        frameworkId: 'langgraph',
        frameworkName: 'LangGraph',
        cells: [
          'Google Pregel BSP 超步图状态机',
          '企业级 LangGraph Platform 原生内置 Cron 定时与异步 Run 队列',
          '支持原生 interrupt()、外部 Cancel 与基于历史 Checkpoint 分叉修改重跑',
          '最强确定性恢复：每超步提交 PostgresSaver，故障精确回溯到节点级',
        ],
      },
    ],
  },
  {
    id: 'memory',
    title: '专题四：上下文窗口压缩 (Compaction / Condenser) 与会话记忆治理',
    shortTitle: '上下文与记忆管理',
    subtitle: '深入源码看框架如何解决动辄 200k+ Token 工具日志爆仓、规范自动发现以及跨会话长期记忆检索',
    engineeringTakeaway:
      '单纯“截断头部历史”已被淘汰：DSH 的 ToolResultPruner、OpenHands 的 PipelineCondenser、Pi 的 JSONL 树形分支摘要以及 LangGraph 的 Checkpointer+BaseStore 双轨设计，正成为 2026 年防止长程 Agent 失忆失焦的标准配置。',
    columns: ['项目规范发现机制', '窗口防爆压缩策略 (Compaction)', '会话与长期记忆载体', '历史回溯与上下文防污染'],
    rows: [
      {
        frameworkId: 'opencode',
        frameworkName: 'OpenCode',
        cells: [
          '自动发现 AGENTS.md / CLAUDE.md + LSP 诊断上下文',
          'SessionCompaction 监测 measured/estimated Token 超限触发结构化摘要',
          'Drizzle SQLite 结构化持久化全量会话、Part 与成本统计',
          'Worktree 物理目录隔离，防止不同分支实验污染主会话文件态',
        ],
      },
      {
        frameworkId: 'dsh',
        frameworkName: 'DSH',
        cells: [
          '基于插件按需注入项目上下文与环境画像',
          'ToolResultPruner 先清陈旧大输出 + ImageOffload，再落盘 Checkpoint 锚点',
          '本地持久化会话存储与紧凑检查点标记源',
          '保留最近工具完整反馈同时剔除历史噪音，显着延缓“迷失中间”问题',
        ],
      },
      {
        frameworkId: 'pi',
        frameworkName: 'Pi',
        cells: [
          '显式加载目录 AGENTS.md 与精简 System Prompt（最小化 Token 占用）',
          '触发分支摘要时自动提取曾读/修改过的文件清单（extractFileOperations）',
          'Append-only JSONL 树形文本文件（原生人类可读可 grep）',
          '/tree 一键退回干净祖先分支，彻底摆脱误导性错误尝试造成的上下文污染',
        ],
      },
      {
        frameworkId: 'codex',
        frameworkName: 'Codex CLI',
        cells: [
          '自顶向下遍历各级子目录动态融合 AGENTS.md 规范',
          'compact.rs 根据 compact_token_budget 严格裁剪并重塑替换历史',
          '本地 JSONL Rollout 文件流与配置快照',
          '在核心 Loop 强制护栏内确保输入永远不越过上下文硬顶导致崩溃',
        ],
      },
      {
        frameworkId: 'goose',
        frameworkName: 'Goose',
        cells: [
          '发现本地目录 Skills/Recipes 与项目指令文件',
          'LargeResponseHandler 将超大工具返回值转存文件并只把摘录送进模型',
          'SQLite 会话表 + ChatRecall 平台扩展（跨会话回忆）',
          '把过往经验做成按需调用的工具（ChatRecall），只在必要时拉入当前窗口',
        ],
      },
      {
        frameworkId: 'cline',
        frameworkName: 'Cline',
        cells: [
          '.clinerules 目录条件规则 + Workflows 工作流注入',
          '自动紧凑历史消息并高亮标记曾操作过的文件关联上下文',
          '本地任务历史 JSON + Shadow Git 快照仓库',
          'FileContextTracker 实时检测人类并发编辑，主动告警防止陈旧上下文覆写',
        ],
      },
      {
        frameworkId: 'openhands',
        frameworkName: 'OpenHands SDK',
        cells: [
          '按工作区环境元数据动态装配系统上下文与工具声明',
          'PipelineCondenser 组合滚动压缩与 LLMSummarizingCondenser 浓缩中间事件',
          '不可变 EventStore 事件存储',
          'View 视图抽象使原始全量审计事件与送入模型的压缩窗口彻底解耦',
        ],
      },
      {
        frameworkId: 'langgraph',
        frameworkName: 'LangGraph',
        cells: [
          '状态模式（State Schema / Reducer）强类型精准控制每轮保留字段',
          '支持 TrimMessages / SummarizationNode 与自定义 Reducer 灵活裁剪',
          'Checkpointer (Thread 短期状态) + PostgresStore (带 pgvector 长期跨线程记忆)',
          '支持基于任意过去 Checkpoint_ID 执行 Time-Travel 状态覆盖重算',
        ],
      },
    ],
  },
  {
    id: 'multi_agent',
    title: '专题五：多智能体协同拓扑、深度控制与通信归约',
    shortTitle: '多智能体协作机制',
    subtitle: '全面拆解进程内 Fork、独立线程 Mailbox、工具化 Delegate/Summon 与 Pregel Send() Map-Reduce 四大主流范式',
    engineeringTakeaway:
      '多智能体失控的常见病是“子代理无限套娃分裂”和“中间海量废话撑爆主代理窗口”。DSH 的 resolveChildDepth 深度锁、Codex 的 spawn_guard 与 OpenCode 的 SubagentReport 结果清洗，为工程化落地多智能体提供了核心保障。',
    columns: ['协作拓扑范式', '子代理创建与隔离方式', '父子通信与结果聚合', '防失控与预算护栏'],
    rows: [
      {
        frameworkId: 'opencode',
        frameworkName: 'OpenCode',
        cells: [
          'Build/Plan 切换 + 专职 Subagent 子会话',
          '主会话派发 Task 生成独立子会话与受限权限集合',
          'SubagentReport 将子会话执行浓缩为结构化 Outcome 投递主 Inbox',
          '父子上下文物理隔离，子过程试错日志不污染主代理上下文',
        ],
      },
      {
        frameworkId: 'dsh',
        frameworkName: 'DSH',
        cells: [
          'In-Process Fork + Spawn + AgentTeam',
          '既可进程内共享插件轻量 Fork，也能跨会话 Spawn 或组建 AgentTeam 互信网',
          '支持团队点对点/广播消息通信与检查点共享',
          'resolveChildDepth() 强制校验 maxDepth，超限立即抛出 SubagentDepthError',
        ],
      },
      {
        frameworkId: 'pi',
        frameworkName: 'Pi',
        cells: [
          '显式扩展组合（刻意无隐式内置）',
          '由开发者通过 TS Extension 或 pi --rpc 模式显式启动独立子进程',
          '标准 JSON RPC 事件流透传，完全可观测可定制',
          '无黑盒隐式衍生，每一笔子代理 Token 开销都由开发者显式授权',
        ],
      },
      {
        frameworkId: 'codex',
        frameworkName: 'Codex CLI',
        cells: [
          'AgentControl + 异步 Mailbox 邮箱',
          'spawn_agent 创建独立 ThreadId 与受控继承的工具列表',
          '通过 Mailbox 消息系统投递子代理阶段性发现与最终完成状态',
          '内置 spawn_guard 深度限额、最大并行代理数控制与配置继承降权',
        ],
      },
      {
        frameworkId: 'goose',
        frameworkName: 'Goose',
        cells: [
          'Summon 工具化子代理平台扩展',
          'create_subagent_session 按独立 Session 隔离，可同步或后台异步跑',
          'DelegateParams 支持传参委派并收集子代理最终报告',
          '结合 Recipe 与工作目录发现（discover_filesystem_sources）限定角色边界',
        ],
      },
      {
        frameworkId: 'cline',
        frameworkName: 'Cline',
        cells: [
          '主线人机单代理 + 新版 CLI Subagent',
          '通过 CLI 子代理模式分担只读代码库搜索与前期调研任务',
          '精简研究结论返回主 Task 界面继续后续人工审核改写',
          '继承主目录 ClineIgnore 与只读策略，不放任高危自修改',
        ],
      },
      {
        frameworkId: 'openhands',
        frameworkName: 'OpenHands SDK',
        cells: [
          'DelegateTool 动态委派协作',
          'DelegateAction 支持在同一容器/多 Workspace 下生成专职子代理',
          '子代理收敛为标准化 DelegateObservation 返回主对话事件流',
          '继承 SDK 安全轨道 PolicyRails，防止子代理绕过主护栏',
        ],
      },
      {
        frameworkId: 'langgraph',
        frameworkName: 'LangGraph',
        cells: [
          'Supervisor / Swarm Handoff / Map-Reduce',
          'Send(node, state) 动态扇出任意并发 Subgraph 与专职 Agent 节点',
          '依托强类型 Channels Reducer 自动归约汇总并行子图输出',
          '每条超步均受 max_concurrency 与全局 recursion_limit 严格熔断约束',
        ],
      },
    ],
  },
  {
    id: 'extensibility',
    title: '专题六：微内核插件总线、MCP/ACP 协议生态与开发体验 (DX)',
    shortTitle: '扩展生态与 DX',
    subtitle: '深入对比开源框架的可扩展边界设计：Cordis IOC 插件容器 vs TS 热脚本钩子 vs MCP/ACP 标准协议栈',
    engineeringTakeaway:
      '生态分水岭正在清晰形成：MCP（工具协议）与 ACP（客户端协议）已经成为跨工具、跨 IDE 互通的最大公约数；而在二次开发灵活性上，DSH 的 Cordis IOC 总线适合大型平台拼装，Pi 的 jiti TS Hooks 则是个人/小团队极速魔改的首选。',
    columns: ['核心扩展机制', '标准协议支持 (MCP/ACP)', '二次开发与调试体验 (DX)', '工程落地摩擦点'],
    rows: [
      {
        frameworkId: 'opencode',
        frameworkName: 'OpenCode',
        cells: [
          'Plugin Hooks + Markdown Agents + Effect Service',
          '完整原生 MCP 客户端 + 自有 Client/Server HTTP SSE RPC',
          'TUI/Desktop 开箱体验满分，自带 LSP 自动报错诊断极度省心',
          '深度改造核心逻辑需熟悉 TypeScript Effect 依赖注入生态',
        ],
      },
      {
        frameworkId: 'dsh',
        frameworkName: 'DSH',
        cells: [
          'Cordis IOC 全插件控制反转微内核',
          '原生插件支持 MCP、ACP 与自定义多通道通信协议',
          '包拆解极其细粒度（sandbox/schedule/subagent 可独立抽取复用）',
          '插件树与服务依赖关系丰富，初学需理解 Cordis 生命周期规范',
        ],
      },
      {
        frameworkId: 'pi',
        frameworkName: 'Pi',
        cells: [
          'jiti 免编译 TS Extension + 自定义 UI/工具',
          '轻量 RPC 接口；故意保持原生工具集极简，MCP 可由扩展按需引入',
          '代码干净零魔法，几分钟即可动手写扩改写主循环行为',
          '缺少一站式开箱即用的重型平台管理台与企业 RBAC',
        ],
      },
      {
        frameworkId: 'codex',
        frameworkName: 'Codex CLI',
        cells: [
          'Skills 包 + ExecPolicy + App Server',
          '支持 stdio/HTTP MCP 与 App Server JSON-RPC',
          'Rust 单文件无依赖运行极快，默认强沙箱心智无负担',
          'Rust 仓库庞大编译较重，对非标准 OpenAI 协议生态倾斜较强',
        ],
      },
      {
        frameworkId: 'goose',
        frameworkName: 'Goose',
        cells: [
          '一切皆 MCP Extension + YAML Recipe',
          'MCP + ACP（Agent Client Protocol）行业标准的核心推动者',
          '通过 YAML Recipe 即可编排分享跨系统复杂自动工作流，门槛极低',
          '无内置强内核沙箱隔离，不可信代码需额外套容器运行',
        ],
      },
      {
        frameworkId: 'cline',
        frameworkName: 'Cline',
        cells: [
          '.clinerules / Skills / Workflows + 自助装 MCP',
          '支持主流 MCP Hub 与跨编辑器 ACP 协议',
          'VS Code/JetBrains 即装即用，对话就能让 AI 自己帮装新 MCP Server',
          '架构重心绑定人机协同场景，非云端多租户分布式集群底座',
        ],
      },
      {
        frameworkId: 'openhands',
        frameworkName: 'OpenHands SDK',
        cells: [
          '解耦三件套 SDK / Tools / Workspace + FastMCP',
          '全面拥抱 Pydantic V2 Schema 与 FastMCP 远程工具协议',
          'Python 生态友好的 API 让本地脚本可无缝无缝升级到 K8s 容器群',
          '运行 Docker/K8s Workspace 对本地开发机资源与镜像环境有要求',
        ],
      },
      {
        frameworkId: 'langgraph',
        frameworkName: 'LangGraph',
        cells: [
          'StateGraph / Functional API / 自定义 Node & Checkpointer',
          '提供官方 langchain-mcp-adapters，可结合 LangMem 与任意 SaaS',
          '可视化调试（LangGraph Studio）与 Time-Travel 状态回溯极爽',
          '偏底层编排发动机，搭 Coding CLI 需自行拼装文件与终端执行层',
        ],
      },
    ],
  },
];

export const AGENT_TASK_PROFILES: AgentTaskProfile[] = [
  {
    id: 'sandbox-isolation',
    label: '强沙箱与安全执行',
    shortDesc: '高危或不可信仓库自动修改、防删库、防窃取凭据与网络外泄',
    keyRequirements: 'OS 内核沙箱或容器隔离、AST 防注入、敏感路径屏蔽',
    evaluations: {
      codex: { score: 97, reason: '纯 Rust 原生 bwrap+seccomp / Seatbelt + ExecPolicy 默认开启，防线无死角' },
      dsh: { score: 96, reason: '跨三平台 OS 内核沙箱（bwrap/Landlock/Seatbelt/ACL）+ 越界提权异常' },
      openhands: { score: 98, reason: 'Docker/K8s 全容器物理隔离 + Tree-sitter PolicyRails 纵深防御' },
      opencode: { score: 80, reason: 'Git Worktree 隔离代码变化 + Shell AST 权限检查，但非容器级断网隔离' },
      cline: { score: 76, reason: 'ClineIgnore 硬锁敏感文件 + 逐行人工 Diff 确认，缺自动内核隔离' },
      goose: { score: 70, reason: '依赖 SmartApprove 与模式开关，默认直跑宿主无底层命名空间隔离' },
      pi: { score: 66, reason: '默认透传宿主机，需通过 bashSpawnHook 手工外接沙箱容器' },
      langgraph: { score: 62, reason: '纯状态机内核，必须依靠外部接驳 E2B/Docker Tool 节点补齐沙箱' },
    },
  },
  {
    id: 'cli-coding',
    label: '日常高频编程助手',
    shortDesc: '终端或 IDE 日常高频写代码、跑单测、实时修报错与直观审查',
    keyRequirements: '极低交互摩擦、LSP/Diff 回滚体验、快速迭代响应',
    evaluations: {
      opencode: { score: 97, reason: '极佳 TUI/桌面体验 + 原生 LSP 报错闭环 + Build/Plan + Worktree 切换' },
      cline: { score: 95, reason: 'IDE 集成度极高，Shadow Git 一键时光倒流 + 脏读追踪极其贴心' },
      codex: { score: 93, reason: 'Rust 单二进制秒开 + 强默认沙箱，终端全自动重构安心度极高' },
      pi: { score: 92, reason: '极简零臃肿 + Steering 瞬时插队 + /tree 树形回溯，硬核工程师挚爱' },
      dsh: { score: 89, reason: 'OS 沙箱 + ToolResultPruner 让超长编程任务兼具安全与高续航' },
      goose: { score: 85, reason: 'MCP + SmartApprove 上手快，多扩展协作能力全面' },
      openhands: { score: 78, reason: 'Docker 容器拉起比纯本地 CLI 略重，更适合长程异步托管修 Bug' },
      langgraph: { score: 55, reason: '编排框架而非面向程序员交互的终端/IDE Coding 产品' },
    },
  },
  {
    id: 'scheduled-automation',
    label: '定时巡检与无人批处理',
    shortDesc: 'CI 自愈、夜间回归测试、Issue 自动分类修复与周期性 Ops 自动化',
    keyRequirements: '原生 Cron / 队列调度、无头容器化运行、故障恢复',
    evaluations: {
      dsh: { score: 96, reason: '原生 schedule 域引擎（Cron/Recurring）+ Durable Inbox + OS 沙箱极稳' },
      goose: { score: 94, reason: '内置 scheduler/full.rs 与标准化 YAML Recipe 模板，开箱定时自动化神器' },
      openhands: { score: 93, reason: 'Docker/K8s 热池 + EventStore 重放天生专为云端无人值守 SWE 任务打造' },
      langgraph: { score: 95, reason: 'Pregel 确定性快照 + LangGraph Cron + PostgresSaver 支持跨周稳定批跑' },
      opencode: { score: 82, reason: '支持 AutomationShell 与后台恢复，但定位仍以人机 Server 会话为主' },
      codex: { score: 78, reason: '支持非交互模式脚本批跑与 App Server，缺少内置定时调度器' },
      pi: { score: 70, reason: '极简 CLI/RPC 可被外部系统 crontab 驱动，本身不含调度守护进程' },
      cline: { score: 66, reason: '专注 IDE 人机共驾与可视化确认，无人批处理非其强项' },
    },
  },
  {
    id: 'multi-agent-team',
    label: '复杂多智能体团队协同',
    shortDesc: '主控代理动态拆分调研、并行开发子分支并汇总归约结果',
    keyRequirements: 'Subagent 隔离上下文、防递归失控、通信 Mailbox / 归约图',
    evaluations: {
      langgraph: { score: 98, reason: 'Supervisor/Handoff/Send() 动态扇出 Subgraph 与强类型 Reducer 业界最强' },
      dsh: { score: 96, reason: '兼具进程内 Fork、独立 Spawn 与 AgentTeam 团队通信 + 深度熔断锁' },
      codex: { score: 91, reason: 'AgentControl 原生支持多子线程 Spawn、预算护栏与 Mailbox 状态投递' },
      openhands: { score: 89, reason: 'DelegateTool 在安全隔离工作区下批量委派并行子代理并合并观测' },
      opencode: { score: 86, reason: 'Build/Plan 角色协作 + SubagentReport 清洗子会话噪声回报主 Inbox' },
      goose: { score: 85, reason: 'Summon 平台扩展按目录发现角色并支持异步委派子代理会话' },
      pi: { score: 72, reason: '须由开发者通过 Extension / RPC 手工显式拼装多进程协同' },
      cline: { score: 65, reason: '仅 CLI 提供轻量 Subagent 辅助调研，主体还是单线协同' },
    },
  },
  {
    id: 'durable-hitl',
    label: '持久中断审批与企业合规',
    shortDesc: '跨小时/跨天人工审批、企业权限基线审计与故障后无损断点续传',
    keyRequirements: '状态持久化挂起、ExecPolicy 审计、事件回放与 Time-Travel',
    evaluations: {
      langgraph: { score: 98, reason: 'interrupt() 零资源挂起进 Postgres + Time-Travel 任意步状态编辑重放' },
      openhands: { score: 91, reason: '不可变 EventStore 事件重放 + ConfirmationPolicy + SecurityRisk 审计链' },
      codex: { score: 90, reason: 'RequirementsExecPolicy 指纹基线 + Rollout 会话级恢复契合企业安全审计' },
      dsh: { score: 88, reason: 'Durable Inbox + 权限预设目录 + Compaction 检查点状态恢复扎实' },
      opencode: { score: 86, reason: 'SQLite 结构化落盘 + PermissionPolicy 持久化规则 + JobRecovery' },
      cline: { score: 84, reason: 'Shadow Git 全历史可逆回退 + 精细化 AutoApprove 与敏感锁极适合个人合规' },
      goose: { score: 78, reason: 'SQLite Session 与 SmartApprove 审计记录完整，无挂起冻结跨天恢复设计' },
      pi: { score: 76, reason: 'Append-only JSONL 树全量透明审计，但缺少服务端级远程审批队列' },
    },
  },
  {
    id: 'plugin-customization',
    label: '微内核二次开发与协议定制',
    shortDesc: '作为底层 Agent 引擎被拆包集成或深度魔改工具、UI 与扩展协议',
    keyRequirements: '模块边界清晰、插件/钩子开放度、MCP/ACP 等开放协议',
    evaluations: {
      dsh: { score: 97, reason: 'Cordis 全插件控制反转总线“一切皆可替换”，Monorepo 分包可单独抽离' },
      pi: { score: 96, reason: '正交四包极简干净 + jiti 免编译 TS 热扩展钩子，魔改速度最快' },
      langgraph: { score: 94, reason: '高度解耦的状态图编排引擎，可自由嵌入任意后端与记忆底座' },
      opencode: { score: 90, reason: '严格 Client/Server 分离 + Effect Service Layer + 原生 MCP/Plugin 系统' },
      openhands: { score: 90, reason: 'V1 SDK 将 Agent / Tools / Workspace 干净解耦，FastMCP 原生适配' },
      goose: { score: 89, reason: '一切基于 MCP 扩展与 ACP 开放协议，非入侵式挂载第三方能力最顺滑' },
      cline: { score: 78, reason: '代码重度耦合 IDE/CLI 宿主交互桥接，适合作为终端插件而非底层库' },
      codex: { score: 74, reason: 'Rust 核心功能极强且支持 App Server RPC，但内部 Crate 二改门槛较高' },
    },
  },
];

export const AGENT_SCENARIO_RECOMMENDATIONS: ScenarioRecommendation[] = [
  {
    id: 'local-safe-cli',
    title: '高频终端研发与强安全本地自主重构（零 Docker 依赖）',
    context:
      '开发者或团队希望直接在笔记本/Linux 开发机终端全自动跑单测、修编译错误与大规模重构，同时严防模型误删系统文件、偷读 ~/.ssh/.env 或私自对外网发送数据，但又嫌维护 Docker 容器太重。',
    primaryId: 'codex',
    runnerUpId: 'dsh',
    recommendedStorage: 'OS 原生沙箱（bwrap+seccomp / Landlock / Seatbelt）+ 本地 SQLite/Rollout',
    rationale:
      'Codex CLI 用纯 Rust 将 Bubblewrap/Seccomp 与 Seatbelt 做到开箱即用，搭配 ExecPolicy 前缀规则与网络代理护栏几乎无心智负担；若偏好 TypeScript 生态并希望叠加后台定时任务与团队协同，DSH 是同级别强沙箱首选。',
    keyConstraints: ['毫秒级拉起不卡顿', '默认防删库与防读密钥', '单文件或轻量分发'],
    pitfallToAvoid:
      '千万不要在宿主机直接对支持自动执行 Shell 的极简框架开启“免审全自动”而未挂沙箱；若使用 Pi 或 Goose 跑未知第三方代码，务必放入 DevContainer 或手动配置 bashSpawnHook 隔离。',
  },
  {
    id: 'custom-harness-platform',
    title: '自研企业专属 Agent 底座或深度定制微内核引擎',
    context:
      '研发效能团队或 AI 创业团队打算打造面向公司内部的专属 Agent 平台，需要复用现成的循环、上下文压缩、权限矩阵与多代理调度能力，但 UI、模型路由和业务工具必须高度可控可替换。',
    primaryId: 'dsh',
    runnerUpId: 'pi',
    recommendedStorage: 'Cordis 插件总线 + Drizzle SQLite / PostgreSQL + 原生 OS 沙箱',
    rationale:
      'DSH 的 Cordis 微内核把 Loop、Schedule、Compaction、Sandbox 与 Subagent 清晰拆包，可像积木一样按需装配且自带企业安全防线；如果团队信奉“零黑盒极简可控”，想从 4 个工具与几千行透明 TS 代码起步打造垂直 Agent，首选 Pi。',
    keyConstraints: ['模块清晰不绑死 UI', '高透明可插拔钩子', 'MIT 宽松开源协议'],
    pitfallToAvoid:
      '不要在还没跑通垂直业务闭环前就自己从零手写 Bash 截断、Steering 插队与容器封装，直接基于 pi-agent-core 或 DSH/OpenHands SDK 分包二次封装可省下数月坑期。',
  },
  {
    id: 'cloud-unattended-swe',
    title: '云端高并发无人值守 SWE Agent 与自动化 CI 修复集群',
    context:
      '平台需要从 GitHub Issue / Sentry 报警自动拉起上百个并发 Agent，拉取任意复杂代码仓库、安装系统依赖、跑全套集成测试并提 PR，执行代码完全不可信且可能运行长达数十分钟。',
    primaryId: 'openhands',
    runnerUpId: 'langgraph',
    recommendedStorage: 'Docker / Kubernetes AgentSandbox WarmPool + EventStore 事件流存储',
    rationale:
      'OpenHands V1 SDK 专为云端远程容器打造，提供本地 Docker 与 K8s WarmPool 热池的无缝切换，叠加 Tree-sitter PolicyRails 纵深护栏与 Condenser 滚动摘要，能够安全可靠地托底无人值守长程软件工程任务。',
    keyConstraints: ['多租户容器强隔离', '预热冷启动加速', '全过程事件可重放审计'],
    pitfallToAvoid:
      '切忌在高并发云端环境直接让 Agent 共享同一个宿主机或复用未重置的 Docker 容器，必须借助 WarmPool 实现每会话干净隔离与 TTL 自动销毁。',
  },
  {
    id: 'ide-human-copilot',
    title: 'IDE 深度人机协同开发与团队规范落地工作台',
    context:
      '团队大多数日常编码依然发生在 VS Code / JetBrains 内，更看重每一处代码变更的可视化 Diff 审查、人类手工修改不与 AI 冲突，以及一键时光倒流回滚的能力。',
    primaryId: 'cline',
    runnerUpId: 'opencode',
    recommendedStorage: 'Shadow Git 隐藏快照仓库 + .clinerules / AGENTS.md + 本地 SQLite',
    rationale:
      'Cline 凭借 IDE 原生三栏 Diff 审阅、Shadow Git 每步快照回退以及 FileContextTracker 并发修改告警，在“人机互信可控性”上表现最好；若团队更偏爱终端 TUI + 桌面端并重且追求原汁原味 LSP 自动修错，OpenCode 是极佳搭档。',
    keyConstraints: ['每步 Diff 清晰审查', '误改一键无损回滚', '团队 Rules/MCP 一键同步'],
    pitfallToAvoid:
      '千万记得在项目根目录正确配置 .clineignore 或 OpenCode external_directory 拦截生产密钥与私钥目录，防止大模型上下文意外上传敏感凭据。',
  },
  {
    id: 'enterprise-hitl-workflow',
    title: '需要持久人工审批与状态回溯的复杂多智能体生产工作流',
    context:
      '业务流程并非单纯敲代码，而是横跨数据查询、风控研判、多专职 Agent 会诊与多级人类经理批复，可能因等待审批挂起数小时乃至数天，且要求每一次状态转移均可回放审计。',
    primaryId: 'langgraph',
    runnerUpId: 'goose',
    recommendedStorage: 'PostgreSQL (PostgresSaver Checkpointer + pgvector PostgresStore)',
    rationale:
      'LangGraph 以 Pregel BSP 状态机配合 interrupt() 与 PostgresSaver，是业界少有能把“有环多智能体协作 + 跨天无资源挂起审批 + 历史状态时间旅行”全部工业化的框架；若流程偏向围绕个人办公 MCP 工具定时跑批，则可优先用 Goose Recipe。',
    keyConstraints: ['跨天零资源 HITL 挂起', 'PostgreSQL 状态时间旅行', 'Send() 动态多分支归约'],
    pitfallToAvoid:
      '避免在内存里用全局字典硬扛长周期审批会话；凡涉及等待外部 Webhook 或人类审批的生产流，务必使用 Checkpointer 持久化线程状态并做好状态版本 Schema 迁移管理。',
  },
];

export const AGENT_TREND_INSIGHTS: TrendInsight[] = [
  {
    id: 'os-sandbox-standard',
    index: '01',
    title: 'OS 原生微沙箱回归：Bubblewrap + Landlock + Seatbelt 成 CLI 标配',
    summary:
      '为了消除 Docker 对本地开发者的启动重担与文件路径摩擦，Codex CLI 与 DeepSeek Harness (DSH) 全面转向在系统底层直接拼装 Linux Bubblewrap + Seccomp/Landlock 及 macOS Seatbelt 规则，实现了 ~10ms 启动且默认封禁越界写盘与未授权出站流量的原生安全体验。',
    evidence:
      'codex-rs/linux-sandbox/src/bwrap.rs 与 dsh packages/sandbox/sandbox-local/src/profiles.ts 均不依赖 Docker daemon 即可完成沙箱策略编译执行。',
  },
  {
    id: 'steering-and-ast-rails',
    index: '02',
    title: '从“正则弹窗”走向“AST 语义拦截 + Steering 实时转向”',
    summary:
      '早期简单正则命令匹配极易被管道或变量拼接绕过，而 2026 年领先框架普遍引入了 Shell AST 语法树审计（OpenCode ShellPermissions、OpenHands Tree-sitter PolicyRails、Codex ExecPolicy）；同时以 Pi 为代表的 Steering 队列允许人类在每轮工具间隙实时纠偏而不必杀死整条任务。',
    evidence:
      'OpenHands policy_rails.py 利用 Tree-sitter 识别 fetch-to-exec 等组合结构风险；Pi agentLoop 在工具回调间隙检查 steeringQueue 实现瞬时中断转向。',
  },
  {
    id: 'compaction-condenser',
    index: '03',
    title: '上下文治理分化：ToolResultPruner + Condenser + JSONL 分支树',
    summary:
      '面对动辄 200k+ Token 的长程编程轨迹，简单暴力截断头部消息会破坏系统约束。工程界演化出更聪明的分段降噪手段：优先卸载大图与早期冗余工具结果（DSH Pruner），借助不可变视图动态浓缩中间事件（OpenHands Condenser），以及 Pi 的可分叉 JSONL 会话树。',
    evidence:
      'DSH compaction-tool-result-pruner、OpenHands LLMSummarizingCondenser 与 Pi SessionManager (/tree /fork) 构成三种经典长程上下文延寿方案。',
  },
  {
    id: 'protocol-convergence',
    index: '04',
    title: '架构两端收敛：微内核插件总线化 + MCP/ACP 协议标准化',
    summary:
      '一方面框架内部越来越向“极简核心循环 + 可替换插件”收敛（DSH Cordis IOC、Pi 4 工具核心、OpenHands V1 SDK 三分包）；另一方面外部生态彻底以 MCP（工具上下文接入）和 ACP（编辑器与 Agent 宿主通信协议）为标准边界，打破 IDE 与 CLI 的壁垒。',
    evidence:
      'Goose（AAIF 托管）、Cline、OpenCode、DSH 与 Codex CLI 已全面在工具侧互通 MCP，并在客户端交互层加速兼容 ACP 协议。',
  },
];

export const AGENT_ECOSYSTEM_SUPPLEMENTS: EcosystemSupplement[] = [
  {
    name: 'Claude Code / Agent SDK',
    owner: 'Anthropic',
    positioning: '行业现象级商业 CLI Agent 及可编程 TypeScript/Python Agent SDK',
    keyDifference: '闭合核心驱动了 CLAUDE.md、Subagent、Hooks 与 Worktree 等大量业界共识，与 OpenCode/DSH/Pi 形成直接交互与生态参照，但本身非完全开源内核。',
  },
  {
    name: 'Aider',
    owner: 'Aider AI',
    positioning: '极客向 Git-Native 结对编程 CLI 先驱（RepoMap + 自动 Commit）',
    keyDifference: '主打基于 Tree-sitter RepoMap 精准定位代码与每轮自动 Git Commit，强调简洁高效的传统辅助编辑环而非完整 OS 沙箱/多智能体调度器。',
  },
  {
    name: 'OpenAI Agents SDK',
    owner: 'OpenAI',
    positioning: '极简轻量 Python 多智能体 Handoff、Guardrails 与 Tracing SDK',
    keyDifference: '聚焦服务端轻量多 Agent Handoff 与输入输出护栏，定位类似通用编排 SDK，与主打本地强 OS 沙箱编程的 Codex CLI (Rust) 形成互补。',
  },
  {
    name: 'CrewAI',
    owner: 'CrewAI Inc.',
    positioning: '面向业务角色扮演（Role/Goal/Backstory）的团队协作与 Flows 编排框架',
    keyDifference: '上手门槛极低，适合快速构建营销、研报等多角色 Crew 工作流；但底层图状态机控制精度与代码执行沙箱深度弱于 LangGraph 与 OpenHands。',
  },
  {
    name: 'AutoGen',
    owner: 'Microsoft',
    positioning: 'v0.4 全面转向异步事件驱动 Actor 模型的多智能体对话与 Studio 框架',
    keyDifference: '擅长构建异构分布式 Agent 消息总线与群体辩论协作，与 LangGraph 的 Pregel 状态图及 DSH/OpenCode 等 Coding Harness 定位各有侧重。',
  },
];
