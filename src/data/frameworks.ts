export type FrameworkCategory = 'harness' | 'orchestration';

export type IsolationLevel = '强容器/MicroVM 原生' | 'OS 内核/插件可扩展隔离' | '宿主直跑 (BYOE)';

export interface CapabilityScores {
  sandbox: number; // 1-5
  permissions: number; // 1-5
  scheduling: number; // 1-5
  memory: number; // 1-5
  multiAgent: number; // 1-5
  ecosystem: number; // 1-5
  dx: number; // 1-5
}

export interface FunctionalDetails {
  builtInTools: string;
  sandboxBackend: string;
  guardrailsAndLoops: string;
  rollbackAndBranching: string;
  contextCompaction: string;
  longTermMemoryGovernance: string;
  schedulingAndSteering: string;
  serverAndHeadlessApi: string;
}

export interface AgentFramework {
  id: string;
  name: string;
  shortName: string;
  repo: string;
  maintainer: string;
  category: FrameworkCategory;
  categoryLabel: string;
  language: string;
  license: string;
  starTier: string;
  starCountNumeric: number;
  tagline: string;
  paradigm: string;
  paradigmAxisX: number; // 0 (极简内核/自由编排) -> 100 (全栈开箱即用 Harness)
  paradigmAxisY: number; // 0 (宿主直跑/轻量) -> 100 (强沙箱/企业级隔离)
  architectureSummary: string;
  architectureLayers: string[];
  codeSnippetTitle: string;
  codeSnippet: string;
  functionalDetails: FunctionalDetails;
  capabilities: {
    sandbox: {
      summary: string;
      level: IsolationLevel;
      detail: string;
      defaultPosture: string;
    };
    permissions: {
      summary: string;
      policyEngine: string;
      detail: string;
      hilSupport: string;
    };
    scheduling: {
      summary: string;
      concurrencyModel: string;
      detail: string;
    };
    memory: {
      summary: string;
      persistenceLayer: string;
      detail: string;
    };
    multiAgent: {
      summary: string;
      topology: string;
      detail: string;
    };
  };
  maturityAndDx: {
    ecosystemSummary: string;
    extensibility: string;
    dxHighlights: string[];
    knownFrictions: string[];
    productionRisk: string;
  };
  bestFor: string[];
  avoidWhen: string[];
  scores: CapabilityScores;
}

export interface FunctionalSubsystemTopic {
  id: 'sandbox' | 'permissions' | 'scheduling' | 'memory' | 'multiagent';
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

export interface ScenarioRecommendation {
  id: string;
  title: string;
  context: string;
  primaryId: string;
  runnerUpId: string;
  rationale: string;
  keyConstraints: string[];
  pitfallToAvoid: string;
}

export interface TrendInsight {
  id: string;
  index: string;
  title: string;
  summary: string;
  evidence: string;
}

export interface EcosystemSupplement {
  name: string;
  owner: string;
  positioning: string;
  keyDifference: string;
}

export const FRAMEWORKS: AgentFramework[] = [
  {
    id: 'opencode',
    name: 'OpenCode',
    shortName: 'OpenCode',
    repo: 'anomalyco/opencode',
    maintainer: 'Anomaly Innovations (SST)',
    category: 'harness',
    categoryLabel: '编码 Harness',
    language: 'TypeScript / Go (TUI)',
    license: 'MIT',
    starTier: '220k+ Stars',
    starCountNumeric: 229000,
    tagline: '模型无关的开源终端/桌面编码智能体，以事件总线、Shadow-Git 快照与声明式权限为核心',
    paradigm: '事件驱动模块化编码 Harness',
    paradigmAxisX: 82,
    paradigmAxisY: 54,
    architectureSummary:
      'OpenCode 将编码智能体拆解为解耦的事件驱动运行时：底层通过 Provider 抽象层统一接入 75+ LLM 供应商，内核依托强类型事件总线（Bus.publish / Bus.subscribe）驱动工具调用、LSP 代码智能、Shadow-Git 快照回滚与权限拦截，上层同时提供 TUI 终端、桌面端及完整的 OpenAPI 3.1 无头服务模式。',
    architectureLayers: [
      '交互与服务层：TUI / Desktop App / Headless opencode serve（OpenAPI 3.1 HTTP 规范）',
      '控制平面：Strongly-Typed Event Bus（Bus.publish / subscribe）与 V2 权限/熔断评估器',
      '会话与快照层：Session -> Message -> Part 三层存储 + Shadow-Git 工作区快照（/undo, /redo）',
      '工具与模型层：bash / edit / patch / lsp / webfetch / todowrite / task + MCP + 75+ 模型适配',
    ],
    codeSnippetTitle: 'opencode.json · V2 细粒度权限、doom_loop 熔断与外部目录防护',
    codeSnippet: `{
  "$schema": "https://opencode.ai/schema.json",
  "permission": {
    "edit": "allow",
    "bash": { "git status": "allow", "rm -rf *": "deny", "*": "ask" },
    "external_directory": "ask",
    "doom_loop": "ask"
  },
  "agent": {
    "researcher": {
      "mode": "subagent",
      "model": "anthropic/claude-3-5-haiku",
      "permission": { "edit": "deny", "bash": "deny" }
    }
  }
}`,
    functionalDetails: {
      builtInTools:
        '内置 bash、read、write、edit（精确替换）、patch（多文件 Diff 片段）、glob、grep、list、webfetch、todowrite/todoread、task、question 与实验性 lsp（goToDefinition / findReferences / hover / diagnostics）',
      sandboxBackend:
        '内核无强 OS 容器沙箱；通过 external_directory 拦截越界路径，生产环境需外置 Docker / gVisor / Bubblewrap（:ro 只读挂载）或独立 Git Worktree 实现物理隔离',
      guardrailsAndLoops:
        'V2 顺序匹配规则引擎（Action/Resource/Effect: allow/ask/deny）+ 命令前缀通配符 + doom_loop 启发式熔断器（检测模型陷入重复失败工具调用死循环时强制挂起）',
      rollbackAndBranching:
        '依托本地 Shadow-Git 快照机制追踪每轮文件变更，TUI 支持 /undo（ctrl+x u）与 /redo 一键联动回滚对话消息与磁盘源码状态',
      contextCompaction:
        '超窗触发自动 Compaction 摘要裁剪；支持按项目自动加载 AGENTS.md / CLAUDE.md 及 .opencode/skills/ 指令集',
      longTermMemoryGovernance:
        '原生偏重会话内三层 Part 快照持久化，跨会话长期记忆与代码库知识图谱主要通过挂载 Engram 等外部 MCP 服务器实现',
      schedulingAndSteering:
        '支持主智能体（build/plan）通过 task 工具异步拉起子会话（max_parallel_subagents 并发上限），子任务在后台运行并在空闲时回传合成载荷',
      serverAndHeadlessApi:
        '提供 opencode serve 无头服务端模式，暴露完整 OpenAPI 3.1 HTTP/SSE 接口供 Web 仪表盘、CI/CD 流水线或远程客户端接入',
    },
    capabilities: {
      sandbox: {
        summary: '逻辑路径边界（external_directory）+ 外置容器/Worktree 隔离',
        level: 'OS 内核/插件可扩展隔离',
        detail:
          'OpenCode 聚焦开发机与项目工作区直连，内置 external_directory 规则拦截工作区外读写；但逻辑权限并非 OS 安全边界，运行 --auto 无头模式或不可信仓库时，官方建议外包 Docker、gVisor、Bubblewrap 或只读挂载（:ro）的 MicroVM。',
        defaultPosture: '默认本机项目目录内直接运行，通过 plan 只读模式与 external_directory 防越界',
      },
      permissions: {
        summary: 'V2 声明式规则（allow/ask/deny）+ 命令前缀匹配 + doom_loop 熔断',
        policyEngine: 'opencode.json 顺序通配符规则 + doom_loop 死循环启发式检测',
        detail:
          '支持细化到 bash 子命令前缀（如放行 git status、拦截 rm -rf *）、external_directory 越界访问与 todowrite 等工具权限；内置 doom_loop 保护机制可在智能体连续重复无效操作时及时暂停交由人工介入。',
        hilSupport: '支持 ask 交互审批暂停与 question 主动澄清；--auto 绕过 ask 但严守 deny',
      },
      scheduling: {
        summary: '主从异步子会话调度 + OpenAPI 3.1 远程服务化调用',
        concurrencyModel: '异步子会话（task 工具）+ max_parallel_subagents 并发限流',
        detail:
          '主智能体可自动委派或经 @agent-name 显式触发子智能体在子会话中异步并发执行，父会话可继续交互；通过 opencode serve 可将调度能力暴露为标准 OpenAPI 3.1 服务供 CI 与多客户端调度。',
      },
      memory: {
        summary: '三层 Part 会话模型 + Shadow-Git 快照回滚 + Compaction',
        persistenceLayer: 'Session/Message/Part 快照 + Shadow-Git（/undo,/redo）+ MCP',
        detail:
          '消息被拆分为文本、Diff、工具调用与快照等强类型 Part；依托 Shadow-Git 实现对话与代码文件的原子级 /undo 回退。长会话触发自动摘要压缩，长期知识依赖 AGENTS.md 与 Engram 等 MCP 记忆扩展。',
      },
      multiAgent: {
        summary: '内建 build/plan/general/explore 角色与 Markdown 声明式子智能体',
        topology: '主从层次委派（Primary <-> Subagents）',
        detail:
          '支持在 ~/.config/opencode/agents/ 或 .opencode/agents/ 中以 Markdown 定义专职子智能体，独立指定模型（如轻量 Haiku 做检索、Sonnet 做重构）并下发比主智能体更严格的 deny 权限。',
      },
    },
    maturityAndDx: {
      ecosystemSummary:
        '开源编码 Harness 阵营头部项目，拥有活跃的社区子智能体模板库（awesome-opencode-subagents）、SST 云原生工作流集成与丰富 MCP 生态。',
      extensibility: 'MCP 原生接入、Markdown 子智能体、Skill 发现、事件总线插件与 OpenAPI 3.1',
      dxHighlights: [
        '/undo 与 /redo 联动 Shadow-Git 回滚代码与对话，试错心理负担极低',
        '内置 LSP 语义诊断工具（定义跳转/引用/编译报错），显著减少模型“盲改”幻觉',
        'opencode serve 提供规范的 OpenAPI 3.1 接口，易于二次集成至内部研发平台',
      ],
      knownFrictions: [
        '部分本地模型（Ollama/LM Studio）上报异常 Token 值曾引发“Compaction Loop”死循环',
        '上下文压缩边界若处理不当，偶发导致子智能体丢失原始模式约束或意外切回 build 模式',
        '默认缺少内建 OS 级沙箱，无人值守运行必须额外维护 Docker/Worktree 隔离脚本',
      ],
      productionRisk: '中（本地研发体验极佳；无人值守 CI/CD 需配合外置容器与 Worktree 隔离）',
    },
    bestFor: [
      '追求模型自由、LSP 语义辅助与一键代码回滚的终端/桌面日常编码',
      '需要团队 Git 共享精细权限基线（含命令前缀与外部目录规则）的研发团队',
      '需要通过 OpenAPI 3.1 HTTP 服务远程集成编码能力的内部工具平台',
    ],
    avoidWhen: [
      '需要在云端批量运行不可信第三方仓库（缺乏原生 MicroVM 集群调度）',
      '需要极简可通读源码且高度可控的 700 行级底层内核',
    ],
    scores: {
      sandbox: 3,
      permissions: 5,
      scheduling: 4,
      memory: 4,
      multiAgent: 4,
      ecosystem: 5,
      dx: 4,
    },
  },
  {
    id: 'dsh',
    name: 'DeepSeek Harness (dsh)',
    shortName: 'dsh',
    repo: 'deepseek-ai/deepseek-harness',
    maintainer: 'DeepSeek AI',
    category: 'harness',
    categoryLabel: '编码 Harness',
    language: 'TypeScript (Cordis)',
    license: 'MIT',
    starTier: '260k+ Stars',
    starCountNumeric: 260000,
    tagline: '基于 Cordis 微内核的插件化底座，内置 OS 原生 Fail-Closed 沙箱、定时调度与事件溯源记忆',
    paradigm: '微内核插件化运行时（Everything is a Plugin）',
    paradigmAxisX: 68,
    paradigmAxisY: 78,
    architectureSummary:
      'dsh 构筑在具备时空可组合性的 Cordis 微内核之上，无硬编码不可替换核心。工具注册表、Agent 循环、事件溯源日志、OS 沙箱契约（ctx.sandbox.confine）、权限拦截管道、定时作业调度与跨会话记忆均通过依赖注入组装，并支持 Profile/Bundle 分层补丁与运行时插件扩展。',
    architectureLayers: [
      '分布与定制层：Profile / Bundle 分层补丁配置（无需 Fork 上游即可覆盖任意行为）',
      '微内核底座：Cordis 依赖注入（ctx.inject）、生命周期管理（mount/dispose）与事件传播',
      '状态与提示词引擎：Event-Sourced 不可变追加日志 + 静态 System Prompt 分区（优化 KV Cache）',
      '隔离与调度能力层：OS 沙箱（Landlock/bwrap/Seatbelt）+ E2B 远端 + dsh-schedule + dsh-subagent',
    ],
    codeSnippetTitle: 'dsh Cordis 服务契约 · 沙箱 Fail-Closed、记忆 TTL 与语义定时调度',
    codeSnippet: `// dsh 通过 Cordis 契约解耦沙箱、记忆与定时任务，无审批服务时自动 Fail-Closed
export function apply(ctx: Context) {
  ctx.inject(['sandbox', 'permissions', 'schedule'], (c) => {
    // Linux 自动启用 Landlock/bwrap，macOS 启用 Seatbelt；不可用则抛出 SANDBOX_UNAVAILABLE
    c.sandbox.setMode('workspace-write');
    c.schedule.register({ after: '15m', prompt: '复查 CI 构建与测试覆盖率' });
  });
}`,
    functionalDetails: {
      builtInTools:
        '内置 read、write、edit、read_image（多模态）、glob、grep（内置 ripgrep）、bash/powershell、持久化 PTY 伪终端、web_search/web_fetch、todo、ask_user_question、dsh-tool-jobs 与 MCP 接入',
      sandboxBackend:
        '原生实现 OS 内核级 ctx.sandbox.confine 契约：Linux 使用 Landlock（降级 Bubblewrap bwrap）、macOS 使用 Seatbelt（sandbox-exec）、Windows 使用 WRITE_RESTRICTED 受限令牌；采用 Fail-Closed 设计（无可用沙箱直接抛 SANDBOX_UNAVAILABLE），支持通过 ctx.subprocess 切换 E2B 云端沙箱',
      guardrailsAndLoops:
        '统一工具拦截管道评估 allow/ask/deny；若触发 ask 且当前无交互审批 UI 挂载则自动拒绝（auto-deny），并将拒绝原因直接作为 tool result 反馈模型引导自纠正',
      rollbackAndBranching:
        '会话即不可变 Event-Sourced 追加日志（Trajectory），原生支持会话精确回放、分叉（Fork）、历史查询（dsh-session-query-sqlite）与时间点回滚',
      contextCompaction:
        '采用“静态 System Prompt 分区 + 动态状态用户消息注入”设计，严格保持系统提示词不变以最大化 Provider 端 Prompt Caching / KV Cache 命中率；配合轨迹压缩处理长上下文',
      longTermMemoryGovernance:
        '内置 dsh-agent-instructions（AGENTS.md），扩展插件 dsh-agent-memory 提供 ctx.storageDomain.open 存储域、agent/pre-step 自动召回、Zod Schema 校验、TTL（expiresAt）过期清理、Jaccard 相似去重与关联图谱 maxDepth 遍历限制',
      schedulingAndSteering:
        '原生 @deepseek-ai/dsh-schedule 与 dsh-tool-jobs 支持 after / at / every 语义化相对/绝对定时触发（向现有或新建会话注入任务），实现主动后台巡检',
      serverAndHeadlessApi:
        '支持 npx @deepseek-ai/dsh web 本地 Web 工作台、Headless CLI 单次/守护执行及 dsh-agent-sdk 嵌入式 TypeScript SDK；支持跨运行时路由至 Claude Code / Codex',
    },
    capabilities: {
      sandbox: {
        summary: 'OS 内核级三档隔离（Landlock / bwrap / Seatbelt）+ Fail-Closed + E2B 可插拔',
        level: 'OS 内核/插件可扩展隔离',
        detail:
          '通过 ctx.sandbox.confine 在操作系统层约束文件系统读写（默认 read-only，可选 workspace-write 与 danger-full-access）；若内核后端不可用会 Fail-Closed 抛出 SANDBOX_UNAVAILABLE。网络隔离与完整命名空间隔离可通过 ctx.subprocess 无缝对接 E2B 等云端 MicroVM。',
        defaultPosture: '默认 read-only + Fail-Closed，未挂载沙箱后端拒绝降级裸跑',
      },
      permissions: {
        summary: '统一拦截管道（allow/ask/deny）+ 无 UI 自动拒绝 + 错误反馈自纠正',
        policyEngine: 'Cordis 前置拦截管道 + 审批服务解耦',
        detail:
          '每次工具调用必经策略管道。触发 ask 时若未挂载 Web/CLI 审批交互器则自动安全拒绝；被拒细节直接回写工具返回值，让模型在上下文中理解边界并自主寻找替代路径。',
        hilSupport: '支持 ask_user_question 主动澄清与审批管道阻塞确认',
      },
      scheduling: {
        summary: '原生语义定时任务套件（after / at / every）+ 后台作业池',
        concurrencyModel: '语义化时间触发器 + 异步后台作业调度（dsh-tool-jobs）',
        detail:
          '无需外部 Cron，模型或用户可直接注册 after、at、every 定时指令，到期后自动唤醒既有会话或开启新会话执行巡检、提醒与长周期流水线跟进。',
      },
      memory: {
        summary: 'Event-Sourced 轨迹日志 + 静态缓存友好分区 + TTL/去重长期记忆插件',
        persistenceLayer: 'Append-Only Trajectory + SQLite 检索 + dsh-agent-memory（Zod/TTL/Jaccard）',
        detail:
          '不可变事件流确保会话恢复与分叉的绝对确定性；静态 System Prompt 保护 Provider 端 KV Cache；长期记忆插件通过 pre-step 钩子按 TTL、Jaccard 相似合并与 maxDepth 治理策略动态召回。',
      },
      multiAgent: {
        summary: '一等公民递归子智能体（深度限流）+ 跨异构编码代理桥接',
        topology: '递归受控委派树（maxDepth）+ 跨运行时桥接（Claude Code / Codex）',
        detail:
          '@deepseek-ai/dsh-subagent 提供 subagent、send_message、interrupt_agent、list_agents、report 完整原语，统一管理子代理准入、中断与深度限制，并能把子任务桥接委派给外部异构 Agent。',
      },
    },
    maturityAndDx: {
      ecosystemSummary:
        '插件生态演进极为迅速，已沉淀 codsh 垂直编码套件、dsh-agent-sdk、dsh-agent-memory 及企业级私有化分层 Bundle 模式。',
      extensibility: 'Cordis 微内核服务注入、Profile 分层补丁、MCP 与运行时动态插件加载',
      dxHighlights: [
        '静态/动态 Prompt 分离与 Trajectory 视图兼顾了 Token 经济性与全链路可观测性',
        '内置跨平台 OS 沙箱（Landlock/bwrap/Seatbelt）且 Fail-Closed，无需强依赖 Docker 即可获得文件写保护',
        '定时任务（after/at/every）与异构子代理路由让长周期运维自动化开箱可用',
      ],
      knownFrictions: [
        'Cordis 的 Context / Scope / Inject 依赖注入范式对初次接触的开发者有一定学习曲线',
        'OS 级本地沙箱主要限制文件系统写入，若需严格网络与系统调用隔离仍需搭配 E2B/容器',
        '动态自写插件热加载能力强大，企业生产发布前需锁定插件加载白名单',
      ],
      productionRisk: '低-中（默认 read-only + Fail-Closed + 无审批自动拒绝，接入 E2B 可达高安全生产级）',
    },
    bestFor: [
      '需要深度二开、免 Fork 维护企业定制发行版的 AI 工程平台团队',
      '重视 Prompt Cache 命中率、Event Sourcing 审计及跨会话 TTL 记忆治理的系统',
      '需要定时巡检（after/at/every）或编排异构编码代理的自动化研发中台',
    ],
    avoidWhen: [
      '团队全员纯 Python 背景且拒绝 TypeScript / Cordis 依赖注入心智模型',
      '仅需一个极轻量的单文件原型脚本',
    ],
    scores: {
      sandbox: 4,
      permissions: 5,
      scheduling: 5,
      memory: 5,
      multiAgent: 5,
      ecosystem: 4,
      dx: 4,
    },
  },
  {
    id: 'pi',
    name: 'Pi (pi-mono)',
    shortName: 'Pi',
    repo: 'badlogic/pi-mono · earendil-works/pi',
    maintainer: 'Mario Zechner (badlogic)',
    category: 'harness',
    categoryLabel: '编码 Harness',
    language: 'TypeScript',
    license: 'MIT',
    starTier: '95k+ Stars',
    starCountNumeric: 95000,
    tagline: '极简反膨胀编码内核：<700 行核心循环、4 个原子工具、DAG 会话树与实时 Steering 操控',
    paradigm: '极简四工具核心 + DAG 会话树 + TS 钩子扩展内核',
    paradigmAxisX: 25,
    paradigmAxisY: 22,
    architectureSummary:
      'Pi 针对臃肿商用编码代理做减法：核心系统提示词极短（<1k Token），开箱仅提供 read/write/edit/bash 四个工具，依赖前沿模型自身能力与渐进披露的 SKILL.md。Monorepo 清晰拆分为 pi-ai（4 大线协议统一接口）、pi-agent-core（循环与队列）、pi-tui（差分渲染终端）与 pi-coding-agent（DAG JSONL 树会话）。',
    architectureLayers: [
      'pi-ai 协议层：围绕 OpenAI Completions/Responses、Anthropic、Google 4 条线协议统一流式与 Thinking Blocks',
      'pi-agent-core 运行时：不足 700 行的核心循环 + steer / followUp 双队列与 drain 机制',
      'pi-tui 表现层：零闪烁差分渲染终端 + Markdown/Thinking 折叠块 + 多模式（Interactive/-p/JSON/RPC）',
      'pi-coding-agent 扩展层：DAG JSONL 会话树（/tree, /fork, branchSummary）+ TS Lifecycle Hooks + Skills',
    ],
    codeSnippetTitle: 'pi-coding-agent 扩展钩子 · tool_call 拦截与实时 steer / followUp',
    codeSnippet: `// 通过轻量 TypeScript 扩展钩子按需注入策略、动态提示与压缩拦截
export default function (pi: ExtensionAPI) {
  pi.on("tool_call", async (event) => {
    if (event.tool === "bash" && /rm\\s+-rf/.test(event.args.command)) {
      return { block: true, reason: "禁止执行高危递归删除" };
    }
  });
  pi.on("session_before_compact", async (ctx) => { /* 保存快照或定制摘要 */ });
}`,
    functionalDetails: {
      builtInTools:
        '核心极度克制，仅内置 4 个原子工具：read、write、edit、bash（刻意省略冗余的 grep/glob/todo 工具，全由 bash + ripgrep 解决）；扩展技能通过 SKILL.md 渐进披露按需加载',
      sandboxBackend:
        '裸内核无内置沙箱，工具直接在宿主执行；生产级强隔离由生态外壳 OpenClaw 包装提供（如 sandbox.mode: "non-main" 自动把非主会话关入 Docker / gVisor 容器）',
      guardrailsAndLoops:
        '核心刻意取消阻塞式权限弹窗以消除交互摩擦；需要安全拦截时可通过 TS 扩展订阅 tool_call 事件阻断或改写参数，或由 OpenClaw 注入 8 层工具策略链',
      rollbackAndBranching:
        '独创带 id 与 parentId 的追加式 JSONL 有向无环图（DAG）会话树：支持 /tree 任意节点跳转分支、/fork 派生新分支，并在切换分支时自动生成 branchSummary 防止废弃路径污染主上下文',
      contextCompaction:
        '支持自动压缩与 session_before_compact 扩展钩子（可接入代码感知摘要模型）；通过 SKILL.md 渐进披露避免启动时塞入上万 Token 说明书',
      longTermMemoryGovernance:
        '启动自动沿目录向上发现并加载 AGENTS.md（~/.pi/agent/ 至当前目录）；跨会话向量/全文检索由扩展或 OpenClaw 的 FTS5 + Chroma 混合检索模块补齐',
      schedulingAndSteering:
        '交互控制极为精细：运行中敲 Enter 触发 steer()（当前工具一结束立即插队纠偏并中断后续排队工具），Alt+Enter 触发 followUp()（待当前循环彻底完成后顺序 drain 排空）',
      serverAndHeadlessApi:
        '支持 Interactive TUI、Print（-p 单次脚本）、JSON 结构化输出与 RPC 模式（方便无头嵌入 IDE 或 OpenClaw 多渠道网关）',
    },
    capabilities: {
      sandbox: {
        summary: '裸内核宿主直跑；生产环境由 OpenClaw 外包 Docker / gVisor 沙箱',
        level: '宿主直跑 (BYOE)',
        detail:
          'Pi 本体假定本地开发机处于完全受信任状态，追求零容器启动延迟与直接操作系统工具链；当作为内核嵌入 OpenClaw 等常驻代理系统时，外层会为非主会话强制开启 Docker/gVisor 沙箱。',
        defaultPosture: '本地宿主直跑，最小运行时摩擦',
      },
      permissions: {
        summary: '核心无弹窗摩擦；通过 tool_call 钩子或 OpenClaw 8 层策略实现管控',
        policyEngine: 'TS 扩展 tool_call 事件拦截 / OpenClaw 8 层策略链',
        detail:
          '拒绝为了合规把工程师困在无休止的 Y/N 弹窗中；需要细粒度权限时，几十行 TS 扩展即可在 tool_call 钩子里实现自定义白名单，或者直接借助 OpenClaw 的 8 层工具策略（profile -> global -> agent -> sandbox -> subagent）。',
        hilSupport: '以运行中实时 steer() 纠偏代替事前逐条弹窗阻塞',
      },
      scheduling: {
        summary: '独创 steer 实时插队中断与 followUp 顺序 drain 队列调度',
        concurrencyModel: '单循环异步流 + 显式双队列 drain 原语 + RPC 嵌入',
        detail:
          '用户无需等 AI 跑完一整轮错误尝试再打断：steer() 会在当前单个工具返回后立刻注入新指令并丢弃队列余项；followUp() 则安全排队等待任务收尾。四种运行模式覆盖从人机交互到自动化脚本的全场景。',
      },
      memory: {
        summary: 'DAG 树状 JSONL 会话（/tree, branchSummary）+ 渐进披露 Skills',
        persistenceLayer: 'DAG JSONL 树 + session_before_compact + AGENTS.md',
        detail:
          '所有会话记录均为带父子指针的树节点，随时可在历史节点分叉探索方案，切回主线时借助 branchSummary 保留精华结论而不浪费窗口；SKILL.md 按需加载进一步压低基础 Token 占用。',
      },
      multiAgent: {
        summary: '核心零内建 Subagent；支持扩展包装或由 OpenClaw 提供注册表与 ACP',
        topology: '纯粹单循环内核（可扩展包装或由上层承载多智能体）',
        detail:
          '故意不在核心引入隐藏子智能体黑盒以防上下文爆炸；真正需要多代理协同时，可用 TS 扩展注册子代理工具，或直接采用以 Pi 为内核的 OpenClaw 子智能体注册表与 ACP 协议。',
      },
    },
    maturityAndDx: {
      ecosystemSummary:
        '凭借极致清晰的 Monorepo 分层成为众多个人常驻代理与定制系统的底层内核（如 OpenClaw），在资深开发者与独立黑客社区拥有极高推崇度。',
      extensibility: '强类型 TS 扩展（before_agent_start / tool_call / session_before_compact）、SKILL.md、RPC',
      dxHighlights: [
        '源码极简透明（核心 <700 行），开发者可在一小时内彻底掌握全部执行细节',
        'DAG 会话树与 steer() 实时纠偏极大提升了高阶工程师与模型协同迭代的流畅度',
        'Token 上下文极度干净，无臃肿提示词包袱，复杂代码库长程推理稳定性优异',
      ],
      knownFrictions: [
        '原生缺少内置容器沙箱与企业 RBAC 权限台账，无法直接作为多租户 SaaS 暴露给外部用户',
        '默认不内置 grep/glob/subagent 等现成工具，偏重对 Shell 工具链熟悉的专业程序员',
        '长期向量记忆与多代理编排需要自行拼装扩展或引入 OpenClaw',
      ],
      productionRisk: '高（裸机直跑完全依赖操作者与扩展约束；对外托管需接入 OpenClaw/Docker 隔离）',
    },
    bestFor: [
      '希望完全掌控 Agent 循环、热衷用 TS 钩子定制工作流的核心研发工程师',
      '重视 DAG 会话分支探索、极低 Token 开销与实时 Steering 操控的终端重度用户',
      '寻找干净轻量的嵌入式 Agent 内核（pi-agent-core / pi-ai / RPC）的产品团队',
    ],
    avoidWhen: [
      '企业需要开箱即用的多租户 Docker 沙箱、图形化审批流与零配置合规报告',
      '期望不开一行代码就拥有角色扮演式多智能体协作团队的业务人员',
    ],
    scores: {
      sandbox: 2,
      permissions: 2,
      scheduling: 4,
      memory: 4,
      multiAgent: 2,
      ecosystem: 4,
      dx: 5,
    },
  },
  {
    id: 'openhands',
    name: 'OpenHands',
    shortName: 'OpenHands',
    repo: 'All-Hands-AI/OpenHands',
    maintainer: 'All Hands AI (原 OpenDevin)',
    category: 'harness',
    categoryLabel: '编码 Harness',
    language: 'Python (Composable V1 SDK)',
    license: 'MIT',
    starTier: '60k+ Stars',
    starCountNumeric: 65000,
    tagline: '工业级自主软件工程平台，以 EventStream、Condenser 压缩与容器/MicroVM 强沙箱为核心壁垒',
    paradigm: 'EventStream 异步事件流 + 容器化自主 SWE SDK',
    paradigmAxisX: 90,
    paradigmAxisY: 94,
    architectureSummary:
      'OpenHands V1 将原先单体架构重构为轻量化、可组合的 Python Software Agent SDK：控制平面基于不可变 Action/Observation 事件流（EventStream）运行，记忆层通过 Condenser（如 LLMSummarizingCondenser）抑制长任务膨胀，执行平面则隔离在独立 Docker 或云端 MicroVM（Modal / Kubernetes）沙箱内。',
    architectureLayers: [
      '应用与编排层：Web Workspace / Headless CLI / 分布式 SWE-bench 评测调度器',
      'V1 可组合 SDK：EventStream（Action / Observation 发布订阅流）+ 同步/异步 Conversation 循环',
      '安全与记忆层：SecurityAnalyzer（LOW/MEDIUM/HIGH 风险分级）+ Condenser + 双层 MEMORY.md',
      '强隔离执行平面：Docker Runtime / Remote MicroVM（Modal, K8s）+ Jupyter 内核 + 无头浏览器',
    ],
    codeSnippetTitle: 'OpenHands V1 SDK · Condenser 压缩、SecurityAnalyzer 与隔离沙箱',
    codeSnippet: `from openhands.sdk import Agent, SandboxConfig, Conversation
from openhands.sdk.context import LLMSummarizingCondenser

agent = Agent(
    llm=llm_config,
    condenser=LLMSummarizingCondenser(max_size=120, keep_first=4),
    security_analyzer="default",  # 配合 ConfirmRisky 策略拦截 HIGH 风险动作
    load_memory=True              # 加载用户级与项目级 MEMORY.md
)
session = Conversation(agent=agent, sandbox=SandboxConfig(runtime="docker", network_isolation=True))`,
    functionalDetails: {
      builtInTools:
        '内置 CodeActAgent（Python/Jupyter + Bash 执行媒体）、BrowsingAgent（Playwright 无头浏览器交互）、文件编辑工具、Git 工作流工具与 MCP 扩展接口',
      sandboxBackend:
        '业界最强原生容器沙箱：默认在独立 Docker 容器或远程云端 MicroVM（Modal / Kubernetes Pod）中运行完整 Linux、Jupyter 与浏览器实例，支持网络隔离与资源配额限制',
      guardrailsAndLoops:
        'V1 SecurityAnalyzer 在动作执行前进行风险评级（LOW / MEDIUM / HIGH），并与确认策略（AlwaysConfirm / ConfirmRisky）联动拦截高危操作（如外发凭据或危险命令）',
      rollbackAndBranching:
        '全量交互作为不可变 Action / Observation 事件记录在 EventStream 日志中，支持完整任务轨迹回放、容器状态重置与 Git 分支快照恢复',
      contextCompaction:
        '内置专用 Condenser（上下文冷凝器，默认 LLMSummarizingCondenser）在事件历史超过阈值时保留头部初始目标（keep_first）并智能摘要中段冗余终端输出，大幅降低 Token 费用',
      longTermMemoryGovernance:
        '通过 load_memory=True 启用人类可读的双层持久化记忆（用户级与项目级 MEMORY.md 索引 + 每日 Markdown 日志），跨会话自动注入仓库构建习惯与排错经验',
      schedulingAndSteering:
        '支持同步/异步 Conversation 循环及云端大规模并行容器调度（可同时拉起数十个隔离沙箱并发修 Issue 与跑基准评测）',
      serverAndHeadlessApi:
        '提供完整 REST / WebSocket 服务端 API、GitHub Issue/PR 自动触发机器人及模块化 openhands.sdk 供第三方产品嵌入',
    },
    capabilities: {
      sandbox: {
        summary: '原生 Docker 容器与 Modal / K8s 云端 MicroVM 强隔离沙箱',
        level: '强容器/MicroVM 原生',
        detail:
          '每项会话均隔离在独立容器或云端 MicroVM 中执行终端、代码与浏览器操作，配合网络隔离开关，彻底杜绝越权访问宿主机文件或横向渗透风险。',
        defaultPosture: '默认强容器隔离执行，严禁无防护直触宿主机',
      },
      permissions: {
        summary: 'SecurityAnalyzer 风险分级（LOW/MEDIUM/HIGH）+ ConfirmRisky 策略',
        policyEngine: 'Action 风险评估器 + 可配置 ConfirmationPolicy',
        detail:
          '在容器物理隔离之上再加一层语义护栏：SecurityAnalyzer 评估每条 Action 的系统影响，若命中高风险阈值且开启 ConfirmRisky，则暂停等待人工确认。',
        hilSupport: '支持基于风险分级的暂停审批及在 Web 控制台实时接管容器终端',
      },
      scheduling: {
        summary: 'EventStream 异步事件循环 + 分布式云端多容器并发评测调度',
        concurrencyModel: '异步事件流 + 云端沙箱池并发编排',
        detail:
          '专为无人值守批量软件工程任务优化，支持高并发拉起远程隔离环境运行测试、验证修复并回收 PR 结果。',
      },
      memory: {
        summary: 'Condenser 上下文冷凝器 + 双层持久化 MEMORY.md',
        persistenceLayer: 'EventStream + LLMSummarizingCondenser + MEMORY.md',
        detail:
          'Condenser 解决长程编码过程中海量终端日志撑爆上下文的痛点；双层 Markdown 记忆则将人类可审查的仓库知识点沉淀至跨会话复用。',
      },
      multiAgent: {
        summary: '原生 AgentDelegateAction（CodeAct / Browsing / Verifier 分工委派）',
        topology: '层次化专职委派（CodeActAgent <-> BrowsingAgent）',
        detail:
          '主编码代理可通过委托动作唤起浏览器代理检索在线文档或验证前端页面，并将结构化 Observation 回传主事件流。',
      },
    },
    maturityAndDx: {
      ecosystemSummary:
        '自主 SWE 与基准评测领域标杆平台，V1 SDK 极大降低了将安全沙箱编码能力嵌入自有企业系统的难度。',
      extensibility: 'openhands.sdk 模块化组件、自定义 Condenser/SecurityAnalyzer/Runtime 与 MCP',
      dxHighlights: [
        '开箱自带生产级容器/MicroVM 与浏览器沙箱，安全性无需从零造轮子',
        'Web 控制台支持逐帧回放 Action/Observation 轨迹、终端输出与浏览器画面',
        'Condenser 与双层 MEMORY.md 对长程多轮研发任务成本控制显著',
      ],
      knownFrictions: [
        '本地拉起完整 Docker Runtime 镜像体积较大、冷启动耗时显著高于纯 CLI 工具',
        '对于本地微调单文件的小需求，整体架构与运维组件偏重',
        '自由编排复杂企业审批状态机不如 LangGraph 直观',
      ],
      productionRisk: '极低（容器与 MicroVM 物理隔离+风险分析器双保险）',
    },
    bestFor: [
      '企业级自主研发流水线（自动修 GitHub Issue、全自动测试与跨仓库迁移）',
      '需要执行不可信代码、操作真实浏览器及跑通完整集成测试的云端任务',
      '需要安全隔离与可回放审计的无人值守后台研发代理',
    ],
    avoidWhen: [
      '工程师仅希望在本地终端毫秒级启动修改几个文件',
      '无 Docker/容器化基础设施的轻量端侧环境',
    ],
    scores: {
      sandbox: 5,
      permissions: 4,
      scheduling: 4,
      memory: 4,
      multiAgent: 4,
      ecosystem: 5,
      dx: 4,
    },
  },
  {
    id: 'goose',
    name: 'Goose',
    shortName: 'Goose',
    repo: 'block/goose',
    maintainer: 'Block / Agentic AI Foundation (Linux Foundation)',
    category: 'harness',
    categoryLabel: '编码 Harness',
    language: 'Rust (oi-kit) + Electron',
    license: 'Apache-2.0',
    starTier: '30k+ Stars',
    starCountNumeric: 30000,
    tagline: 'Linux 基金会托管的 Rust 原生桌面/CLI 智能体，以全 MCP 扩展、Recipes 与分级审批为核心',
    paradigm: 'Rust 高性能本地运行时 + MCP 协议中心化架构',
    paradigmAxisX: 76,
    paradigmAxisY: 45,
    architectureSummary:
      'Goose 底层由 Rust 编写的 oi-kit（Open Intelligence Kit）驱动，提供极低内存开销的状态机、多供应商（85+ LLM）流式适配与高速上下文压缩。所有核心与外设功能（Developer、Memory、Computer Controller 及第三方服务）均抽象为标准 MCP 扩展，并通过 YAML Recipes 实现自动化任务复用。',
    architectureLayers: [
      '用户界面层：Rust 原生 CLI 与跨平台 Electron 桌面应用',
      'oi-kit Rust 内核：状态机引擎、85+ 模型适配、权限模式评估与高速 Compaction',
      'MCP 扩展总线：Developer / Memory / Computer Controller 内置扩展 + 外部 MCP 服务器',
      '跨代理编排层：YAML Recipes（参数化配方）+ Subagents MCP + ACP 互联协议',
    ],
    codeSnippetTitle: 'Goose · YAML Recipe 参数化工作流与 MCP 权限模式配置',
    codeSnippet: `# goose run --recipe deploy-check.yaml
version: "1.0.0"
title: "发布前健康检查配方"
instructions: "检查当前分支测试状态并核对最近 GitHub PR 阻塞项"
extensions:
  - type: builtin
    name: developer
  - type: stdio
    name: github
    cmd: npx
    args: ["-y", "@modelcontextprotocol/server-github"]`,
    functionalDetails: {
      builtInTools:
        '内置 Developer（文件读写/Shell/编辑器）、Memory、Computer Controller 等原生扩展，其余所有能力（GitHub、K8s、Slack、数据库等）均通过标准 MCP（stdio / SSE / Streamable HTTP）无缝热插拔',
      sandboxBackend:
        '本机原生运行优先，无内建 OS 容器沙箱；企业或个人如需隔离运行，通常结合 Nix Flakes 或 Docker DevContainer 封装启动环境',
      guardrailsAndLoops:
        '支持三种全局权限模式（Manual / Smart / Autonomous），并在工具粒度提供 Always Allow（只读免批）、Ask Before（变更操作弹窗确认）与 Never Allow（硬性禁用）三档精确开关',
      rollbackAndBranching:
        '支持本地会话历史持久化与恢复；代码修改回滚主要依托 Git 工具本身而非内建 Shadow-Git 快照层',
      contextCompaction:
        '在 oi-kit Rust 内核中实现高性能会话历史压缩（Compaction），在超长运维排障会话接近窗口上限时自动摘要早期里程碑与冗长输出',
      longTermMemoryGovernance:
        '通过内置 Memory MCP 扩展将用户偏好、项目高频命令与经验知识持久化至本地文件/SQLite 存储，支持跨会话自动检索注入',
      schedulingAndSteering:
        '支持将复杂操作流固化为参数化 YAML Recipe（goose run --recipe）实现 CLI/CI 无人值守跑批；依托 Rust Tokio 异步引擎并发调用多个 MCP 工具',
      serverAndHeadlessApi:
        '支持桌面 GUI、CLI 交互与 Headless Recipe 批处理执行，并通过开放的 ACP（Agent Client Protocol）与外部系统及代理网格通信',
    },
    capabilities: {
      sandbox: {
        summary: '本地原生执行优先；需隔离时配合 Nix Flakes 或 Docker 容器封装',
        level: '宿主直跑 (BYOE)',
        detail:
          'Goose 的设计目标是充当工程师本机的全能自动化助手，直接触达本地 CLI、IDE 与内网工具；高风险环境建议在容器中运行 Goose 本身。',
        defaultPosture: '本机直接执行，依靠工具级审批降低误操作风险',
      },
      permissions: {
        summary: '三档模式（Manual/Smart/Autonomous）+ 逐工具 Always/Ask/Never 策略',
        policyEngine: 'MCP 工具级分级授权表',
        detail:
          'Smart 模式下自动放行只读工具（Always Allow），对修改文件或执行 Shell 等写操作弹窗询问（Ask Before），高危工具可设为 Never Allow 彻底屏蔽。',
        hilSupport: '原生支持桌面端与 CLI 工具执行前审批弹窗及中断控制',
      },
      scheduling: {
        summary: 'Rust Tokio 异步并发 + YAML Recipe 可复用工作流跑批',
        concurrencyModel: 'Tokio 异步引擎 + 参数化 Recipe / Sub-recipes',
        detail:
          '工程师可将高频排障与发布流程编写为 YAML Recipe，既可在桌面端一键触发，也能在 CI/CD 或定时任务中以无头模式批量执行。',
      },
      memory: {
        summary: 'Rust 原生高速 Compaction + 内置 Memory MCP 本地持久库',
        persistenceLayer: '本地会话记录 + Memory MCP 持久存储',
        detail:
          '在 Rust 层完成极低开销的上下文摘要压缩；内置 Memory 扩展让常用环境知识得以跨会话沉淀。',
      },
      multiAgent: {
        summary: 'Subagents MCP 工具集与 Sub-recipes 委派 + ACP 网格互联',
        topology: 'Recipe 子任务委派 + ACP 跨代理协议',
        detail:
          '通过 Subagents MCP 配置专门的后端、数据库或安全子代理，结合 Recipes 实现顺序或并行分派，并可通过 ACP 接入更大规模多智能体系统。',
      },
    },
    maturityAndDx: {
      ecosystemSummary:
        '由 Linux 基金会 AAIF 中立托管并采用 Apache-2.0 协议，企业法务接受度极高；拥有庞大的官方与社区 MCP 扩展及 Recipe 模板库。',
      extensibility: '全量基于 MCP 标准扩展 + 参数化 YAML Recipes',
      dxHighlights: [
        'Rust 内核带来极快启动速度与极低内存占用，桌面端 GUI 体验友好',
        'Recipe 机制将提示词、MCP 依赖与参数打包为可版本控制的 YAML 文件，极易在团队内推广',
        'Apache-2.0 + Linux 基金会中立治理消除了大厂锁定顾虑',
      ],
      knownFrictions: [
        '缺乏内建 OS 级文件/进程沙箱，全自动模式下对宿主机依赖较高',
        '深度魔改内核循环需要编写 Rust 代码，不如 TypeScript 的 Pi/dsh 轻量灵活',
        '复杂有环多智能体编排能力弱于 LangGraph 与 AutoGen',
      ],
      productionRisk: '中（本地人机协同安全性高；无头自动化建议套壳容器或开启 Never Allow 白名单）',
    },
    bestFor: [
      '需要打通代码库、K8s、Jira、数据库等内网工具链的本地 DevOps / SRE 运维与全栈研发',
      '对 Apache-2.0 开源合规性与 Linux 基金会托管有硬性要求的企业',
      '偏好桌面 GUI 与标准化 YAML Recipe 复用团队工作流的组织',
    ],
    avoidWhen: [
      '需要极其复杂的有环条件状态机与跨天级数据库断点挂起',
      '需要在云端批量隔离执行不可信代码仓库',
    ],
    scores: {
      sandbox: 2,
      permissions: 4,
      scheduling: 4,
      memory: 4,
      multiAgent: 3,
      ecosystem: 5,
      dx: 5,
    },
  },
  {
    id: 'langgraph',
    name: 'LangGraph',
    shortName: 'LangGraph',
    repo: 'langchain-ai/langgraph',
    maintainer: 'LangChain',
    category: 'orchestration',
    categoryLabel: '通用编排',
    language: 'Python / TypeScript',
    license: 'MIT',
    starTier: '25k+ Stars (生态百万级安装)',
    starCountNumeric: 110000,
    tagline: '有向有环状态图引擎，定义生产级确定性流转、Superstep 并发与跨天断点挂起恢复标准',
    paradigm: '有向有环状态机（Stateful Cyclic Graph）',
    paradigmAxisX: 12,
    paradigmAxisY: 62,
    architectureSummary:
      'LangGraph 将智能体工作流显式建模为 StateGraph（节点 Node + 条件边 Edge + 强类型 State Reducer）。底层采用受 Google Pregel 启发的 Superstep 执行模型，配合 Checkpointer（PostgreSQL/Redis）实现每一步自动落盘快照、时间旅行回溯与跨天级 Human-in-the-Loop 挂起恢复。',
    architectureLayers: [
      '编排定义层：StateGraph / Functional API（Nodes + Conditional Edges + Subgraphs）',
      '状态与持久化层：Typed State Reducers + Checkpointer（Postgres / Redis / SQLite）+ BaseStore',
      '并发与控制原语：Pregel Superstep 并行执行 + Send 动态扇出 + Command(goto=...)',
      '运维观测层：LangGraph Platform 队列服务 + LangSmith 全链路 Trace 与 Studio 可视化调试',
    ],
    codeSnippetTitle: 'LangGraph · Send 动态并发扇出、Checkpointer 快照与 interrupt 挂起',
    codeSnippet: `from langgraph.graph import StateGraph
from langgraph.types import interrupt, Command, Send

def fan_out_tasks(state):
    return [Send("worker_node", {"item": item}) for item in state["items"]]

def human_gate(state):
    approved = interrupt({"pending_action": state["action"]})
    return Command(goto="execute" if approved else "revise")`,
    functionalDetails: {
      builtInTools:
        '不预设特定编码或终端工具；通过 @tool 装饰器、ToolNode 及 langchain-mcp-adapters 接入任意业务 API 与 MCP 工具',
      sandboxBackend:
        '纯编排引擎（BYOE），无内置沙箱；若业务节点需运行生成代码，开发者需在 Node 内显式调用 E2B、Modal、Pyodide 或自建 Docker SDK',
      guardrailsAndLoops:
        '支持节点级 interrupt() 动态断点挂起与 recursion_limit 最大步数熔断；敏感节点可在执行前将完整 State 序列化入库等待外部系统回调唤醒',
      rollbackAndBranching:
        '业界最强的 Checkpointer 状态时间旅行（Time-Travel）：每次 Superstep 均有唯一 checkpoint_id，支持回溯任意历史节点、人工篡改 State 后派生新分支重跑',
      contextCompaction:
        '通过 State Reducer 与 RemoveMessage / trim_messages 或自定义摘要节点精细控制历史消息裁剪，完全由开发者按业务规则编写',
      longTermMemoryGovernance:
        '明确区分短期线程记忆（Thread-scoped Checkpointer）与跨线程长期语义记忆（BaseStore，支持 Namespace 隔离与向量检索），适合多租户用户画像沉淀',
      schedulingAndSteering:
        '基于 Pregel 模型按 Superstep 推进，同层多节点自动并行；Send() API 支持运行时动态 Map-Reduce 扇出 N 个子任务并汇总；支持流式推送节点状态与 Token',
      serverAndHeadlessApi:
        '可通过 LangGraph Platform（或自托管 FastAPI/Express）暴露具备后台队列、Cron 定时任务、Webhook 与流式恢复能力的无头 API 服务',
    },
    capabilities: {
      sandbox: {
        summary: '编排内核与执行环境解耦（BYOE），需业务节点自接 E2B/Docker',
        level: '宿主直跑 (BYOE)',
        detail:
          '专注于图状态流转与持久化的可靠性，不绑定任何代码执行器，生产环境执行不受信任脚本需显式对接外部沙箱 SDK。',
        defaultPosture: '纯应用层编排进程，安全性取决于具体 Tool 节点实现',
      },
      permissions: {
        summary: '图级 interrupt() 跨天级断点挂起恢复 + recursion_limit 熔断',
        policyEngine: '状态机显式人工审批节点（interrupt / Command）',
        detail:
          '相比简单的命令行 Y/N 阻塞，LangGraph 的 interrupt() 能将状态机完整持久化进 PostgreSQL，即使审批人在三天后于 OA 系统点击同意，系统仍能从断点精确续跑。',
        hilSupport: '原生支持跨天级异步审批、人工修改中间状态（State）与时间旅行重放',
      },
      scheduling: {
        summary: 'Pregel Superstep 同步超步并发 + Send 动态 Map-Reduce 扇出',
        concurrencyModel: '超步并发 + 动态图分支扇出 + 平台后台队列',
        detail:
          '在同一 Superstep 中活跃的多个独立节点会自动并发执行；利用 Send 可根据上游列表长度动态生成并行子任务节点，兼顾高并发与状态合并的确定性。',
      },
      memory: {
        summary: '线程级 Checkpointer（支持 Time-Travel）+ 跨线程 BaseStore 语义库',
        persistenceLayer: 'PostgresSaver / RedisSaver + BaseStore (Namespace + Vector)',
        detail:
          '短期对话与中间变量按 thread_id 自动版本化落盘；长期记忆通过独立的 Store 按命名空间管理跨会话事实与用户偏好。',
      },
      multiAgent: {
        summary: '原生支持 Supervisor、Swarm 移交（Handoff）、层级子图等任意拓扑',
        topology: '全拓扑自由定制（Supervisor / Swarm / Subgraphs / Map-Reduce）',
        detail:
          '通过 Command(goto=...) 实现极干净的智能体间控制权移交（Handoff），并用 Subgraph 严格隔离各子代理的私有中间状态避免上下文串味。',
      },
    },
    maturityAndDx: {
      ecosystemSummary:
        '企业级复杂 Agent 工作流编排的事实行业标准，Python 与 TypeScript 双端功能齐备，配套 LangSmith 评估追踪与 LangGraph Studio 可视化调试。',
      extensibility: '自定义 Node/Edge/Reducer、BaseStore 后端、Checkpointer 驱动与 MCP 适配器',
      dxHighlights: [
        '对每一步跳转拥有绝对确定性控制，彻底消除黑盒自主循环在关键业务中的不可控风险',
        'Time-Travel 状态回放与 Studio 图谱可视化极大简化复杂分叉逻辑的排错',
        '短/长期记忆分层与跨天异步中断恢复直击严肃企业生产痛点',
      ],
      knownFrictions: [
        '样板代码明显多于 CrewAI 或 Pi，简单任务也需定义 TypedDict State 与图拓扑',
        '不自带代码编辑、LSP 或开箱即用容器沙箱，不适合直接当作终端写代码助手',
        '概念体系较庞大（State/Reducer/Send/Command/Store），团队上手需一定培训成本',
      ],
      productionRisk: '极低（针对确定性业务流与企业审批场景已是成熟工业级方案）',
    },
    bestFor: [
      '金融审核、供应链决策、复杂 RAG 检索与客服工单等要求强确定性与审计追溯的生产系统',
      '需要跨小时/跨天人工审批挂起（interrupt）及多路动态 Map-Reduce 并发的业务流',
      '已有成熟研发团队、希望 100% 掌控每个条件分支与状态合并逻辑的系统',
    ],
    avoidWhen: [
      '只想在本地终端快速安装一个开箱即用的编码助手',
      '追求极简几行代码快速验证灵感的小型个人脚本',
    ],
    scores: {
      sandbox: 2,
      permissions: 5,
      scheduling: 5,
      memory: 5,
      multiAgent: 5,
      ecosystem: 5,
      dx: 3,
    },
  },
  {
    id: 'crewai',
    name: 'CrewAI',
    shortName: 'CrewAI',
    repo: 'crewAIInc/crewAI',
    maintainer: 'CrewAI Inc.',
    category: 'orchestration',
    categoryLabel: '通用编排',
    language: 'Python',
    license: 'MIT',
    starTier: '45k+ Stars',
    starCountNumeric: 45000,
    tagline: '以角色团队（Crews）与事件控制流（Flows）双引擎为核心的多智能体业务编排框架',
    paradigm: '角色扮演团队（Crews）+ 轻量事件流（Flows）混合架构',
    paradigmAxisX: 52,
    paradigmAxisY: 36,
    architectureSummary:
      'CrewAI 完全独立于 LangChain 构建，采用组织学“团队协作”隐喻降低多智能体设计门槛：由 Crews 承担高自由度的多角色协作（Sequential / Hierarchical），并引入事件驱动的 Flows（@start / @listen / @router）补齐精确分支控制、状态持久化与多 Crew 串联能力。',
    architectureLayers: [
      '配置与角色层：YAML/Python 声明 Agent（Role/Goal/Backstory）与 Task（Pydantic 结构化产出）',
      '双编排引擎：Crews（Sequential / Hierarchical 自主协作）+ Flows（事件驱动状态路由）',
      '记忆与知识层：内置 Short-Term (Chroma) / Long-Term (SQLite) / Entity Memory + Knowledge 源',
      '工具与执行层：CrewAI Tools 生态 + CodeInterpreterTool（可选 Docker）+ MCP 集成',
    ],
    codeSnippetTitle: 'CrewAI · Flows 事件路由结合角色团队与 Docker 代码解释器',
    codeSnippet: `from crewai.flow.flow import Flow, listen, router, start
from crewai import Agent, Crew

class ResearchFlow(Flow):
    @start()
    def gather(self):
        return research_crew.kickoff(inputs={"topic": "Agent Sandbox"})

    @router(gather)
    def check_quality(self, result):
        return "publish" if result.score >= 8 else "revise"`,
    functionalDetails: {
      builtInTools:
        '内置数十种开箱即用业务工具（网页抓取、Serper 搜索、PDF/CSV RAG 检索、文件读写、DirectorySearch 等）及可选容器化的 CodeInterpreterTool，同时支持 MCP 工具挂载',
      sandboxBackend:
        '常规工具运行于宿主 Python 进程；仅当显式开启 allow_code_execution=True（且保持 unsafe_mode=False）时，CodeInterpreterTool 会拉起本地 Docker 容器隔离执行动态代码',
      guardrailsAndLoops:
        '支持 Task 级 guardrail 校验函数（校验失败自动要求模型重写）、max_iter / max_rpm 迭代与速率熔断，以及 human_input=True 人工审阅介入',
      rollbackAndBranching:
        'Flows 支持 @persist 装饰器持久化 Flow 状态至数据库以支持断点恢复；传统 Crew 内部过程偏黑盒循环，缺乏细粒度节点级时间旅行',
      contextCompaction:
        '通过 respect_context_window=True 在单次 Task 执行逼近模型上下文限制时自动总结压缩中间记忆与观察历史，防止超窗报错',
      longTermMemoryGovernance:
        '设置 memory=True 即可零配置启用三层记忆：短期记忆（ChromaDB RAG）、长期记忆（SQLite 存储历史任务评分与经验教训）及实体记忆（自动抽取跟踪人物/系统/概念）',
      schedulingAndSteering:
        '支持 Process.sequential、Process.hierarchical（由 Manager LLM 动态分发）、Task 级 async_execution=True 异步并发，以及 Flows 事件驱动调度与 kickoff_async()',
      serverAndHeadlessApi:
        '可通过 CrewAI Enterprise 控制台、Webhook 触发器或 FastAPI 封装提供服务化部署与可视化跟踪面板',
    },
    capabilities: {
      sandbox: {
        summary: '业务工具宿主直跑；CodeInterpreterTool 可选启用 Docker 容器隔离',
        level: '宿主直跑 (BYOE)',
        detail:
          '主要面向信息检索、文本加工与 API 集成等业务流程，仅代码解释器提供标准 Docker 隔离选项。',
        defaultPosture: 'Python 宿主进程直跑，高危系统操作需由工具权限与 guardrails 限制',
      },
      permissions: {
        summary: 'Task 级 guardrail 校验 + human_input=True 审阅 + max_iter 限流',
        policyEngine: 'Task 级校验回调与迭代上限控制',
        detail:
          '虽然没有文件名或命令前缀级的精细策略表，但通过 Task guardrail 函数可对模型最终输出的格式、合规性与内容安全做自动把关并在不通过时触发自重试。',
        hilSupport: '支持 Task 提交前暂停等待人类反馈（human_input=True）与修改意见注入',
      },
      scheduling: {
        summary: 'Sequential / Hierarchical 团队流程 + Flows @listen/@router 事件驱动',
        concurrencyModel: 'async_execution 任务并发 + Flows 异步状态路由',
        detail:
          'Flows 的引入弥补了早期版本难做复杂条件分支的短板，使多 Crew 编排、循环重试与并行收集数据变得简洁高效。',
      },
      memory: {
        summary: '一键启用三层记忆（Chroma 短期 / SQLite 长期 / 实体记忆）+ 自动超窗摘要',
        persistenceLayer: 'ChromaDB + SQLite3 + respect_context_window 压缩',
        detail:
          '开发体验上记忆集成度极高，无需手工拼装向量数据库即能让团队在多次运行中积累“避坑经验”。',
      },
      multiAgent: {
        summary: '以角色团队协作为核心设计，支持自主委派（Delegation）与管理者调度',
        topology: '顺序流水线 / 管理者-执行者层级树 / Flows 多团队串联',
        detail:
          '当 allow_delegation=True 时，成员可在执行中自主向团队内其他专家提问或转交子任务；Hierarchical 模式由 Manager LLM 负责全局分工与验收。',
      },
    },
    maturityAndDx: {
      ecosystemSummary:
        '商业化推进与企业模板生态最完善的多智能体框架之一，拥有 CrewAI Enterprise 云平台与海量行业开箱用例。',
      extensibility: 'BaseTool 自定义工具、YAML 团队配置、Flows 装饰器与 MCP 接入',
      dxHighlights: [
        '概念直观且 YAML 化程度高，非底层架构师也能在半小时内构建可演示的多智能体团队',
        'memory=True 与内置 Knowledge 源省去了大量 RAG 与向量存储的样板搭建工作',
        'Flows + Crews 组合兼顾了原型敏捷度与上线所需的确定性分支控制',
      ],
      knownFrictions: [
        '角色扮演 Prompt 冗长且自主委派易引发无效“来回沟通”，Token 消耗波动较大',
        '缺乏文件/命令级细粒度权限策略与原生终端交互（不适合做编码 Harness）',
        '高度封装的隐式 Prompt 在深度排错时不如 LangGraph 直观透明',
      ],
      productionRisk: '中（非常适合研究分析与内容/业务流自动化；不建议直接赋予宿主机运维写权限）',
    },
    bestFor: [
      '行业研究、竞品分析、内容生产审校、销售线索研判等多角色协作场景',
      '需要在几天内完成多智能体 PoC 验证并平滑过渡到 Flows 编排的敏捷团队',
      '希望开箱即得记忆系统与结构化 Pydantic 输出的 Python 工程团队',
    ],
    avoidWhen: [
      '需要逐行控制文件 Diff、LSP 诊断与本地 Shell 命令的软件工程编码场景',
      '要求微秒级低延迟或严格每一步确定性合规审计的金融核心交易流',
    ],
    scores: {
      sandbox: 2,
      permissions: 3,
      scheduling: 4,
      memory: 4,
      multiAgent: 5,
      ecosystem: 5,
      dx: 5,
    },
  },
  {
    id: 'autogen',
    name: 'AutoGen / MS Agent Framework',
    shortName: 'AutoGen',
    repo: 'microsoft/autogen',
    maintainer: 'Microsoft Research & Azure',
    category: 'orchestration',
    categoryLabel: '通用编排',
    language: 'Python / .NET (C#)',
    license: 'MIT (代码) / CC-BY-4.0',
    starTier: '50k+ Stars',
    starCountNumeric: 52000,
    tagline: '基于异步 Actor 消息总线与对话拓扑的企业级多智能体运行时，统一 Python 与 .NET 生态',
    paradigm: '异步事件驱动 Actor + 对话式多智能体拓扑',
    paradigmAxisX: 35,
    paradigmAxisY: 66,
    architectureSummary:
      'AutoGen v0.4 完成了向全异步事件驱动分层架构（Core Actor 层 + AgentChat 高阶层 + Extensions 扩展层）的彻底重构，并正与 Semantic Kernel 融汇为统一的 Microsoft Agent Framework。Core 层支持跨进程/跨语言 Pub-Sub 消息调度，AgentChat 则沉淀了群聊、辩论与 Magentic-One 规划账本拓扑。',
    architectureLayers: [
      'Core Actor 运行时：异步消息传递、主题 Pub/Sub 路由、分布式跨进程/跨语言扩展',
      'AgentChat 协作层：AssistantAgent、UserProxyAgent 与 RoundRobin/Selector/Swarm/Magentic-One',
      '安全与沙箱执行层：DockerCommandLineCodeExecutor / Azure Container Apps 动态会话沙箱',
      '企业治理观测层：.NET + Python 统一 Middleware 拦截器、OpenTelemetry 追踪与 AutoGen Studio',
    ],
    codeSnippetTitle: 'AutoGen v0.4 · Docker 沙箱执行器、Termination 条件与群聊调度',
    codeSnippet: `from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.teams import SelectorGroupChat
from autogen_agentchat.conditions import MaxMessageTermination, TextMentionTermination
from autogen_ext.code_executors.docker import DockerCommandLineCodeExecutor

executor = DockerCommandLineCodeExecutor(image="python:3.12-slim")
team = SelectorGroupChat(
    [coder_agent, reviewer_agent],
    model_client=client,
    termination_condition=TextMentionTermination("APPROVE") | MaxMessageTermination(12)
)`,
    functionalDetails: {
      builtInTools:
        '内置通用 FunctionTool 封装、代码执行器工具、Magentic-One 多模态网页冲浪/文件冲浪代理工具集以及 autogen_ext.tools.mcp 原生 MCP Workbench',
      sandboxBackend:
        '将 CodeExecutor 作为一等公民抽象：内置 LocalCommandLineCodeExecutor、DockerCommandLineCodeExecutor（隔离容器运行模型生成脚本）及 Azure Container Apps 无服务器动态会话沙箱',
      guardrailsAndLoops:
        '通过组合式 TerminationCondition（如 MaxMessageTermination、TokenUsageTermination、HandoffTermination）严格防止群聊无限循环；支持 UserProxyAgent 拦截审批与企业 Middleware 中间件过滤',
      rollbackAndBranching:
        '所有 Agent 与 Team 均实现 save_state() / load_state() JSON 状态序列化，支持挂起保存完整团队记忆与会话进度并在后续进程恢复',
      contextCompaction:
        '提供 BufferedChatCompletionContext、HeadAndTailChatCompletionContext 与 TokenLimitedChatCompletionContext 等可插拔上下文窗口裁剪器',
      longTermMemoryGovernance:
        'Core 与 AgentChat 暴露标准 Memory 协议（update_context / query），官方提供 ListMemory、ChromaDBVectorMemory、RedisMemory 与 Mem0 适配器',
      schedulingAndSteering:
        'Core 层依托分布式 Actor 事件订阅实现高并发异步调度；AgentChat 层支持轮询、LLM 动态选人（SelectorGroupChat）、Swarm 控制权移交及 Magentic-One 双账本动态规划重调度',
      serverAndHeadlessApi:
        '配套 AutoGen Studio（低代码可视化调试与 API 导出）、gRPC 分布式 Worker 运行时与 Microsoft Agent Framework 企业服务端托管能力',
    },
    capabilities: {
      sandbox: {
        summary: '内置 Docker 执行器与 Azure Container Apps 动态云端沙箱抽象',
        level: 'OS 内核/插件可扩展隔离',
        detail:
          '极早确立了模型生成代码必须在隔离执行器中运行的规范，通过替换 CodeExecutor 实例即可从本地容器平滑切换到 Azure 云端动态沙箱。',
        defaultPosture: '支持显式选择 Local 或 Docker 执行器，生产建议强制 Docker/Azure 沙箱',
      },
      permissions: {
        summary: 'UserProxyAgent 接管 + Middleware 拦截 + 组合式 Termination 熔断',
        policyEngine: '消息拦截中间件 + 组合式终止条件（TerminationCondition）',
        detail:
          '允许用布尔逻辑组合多种熔断条件（消息数、Token 上限、特定关键词、人工移交），并在 Middleware 层完成鉴权、敏感信息脱敏与工具阻断。',
        hilSupport: '原生支持 UserProxyAgent 在任意轮次介入对话或通过 HandoffTermination 交还人类',
      },
      scheduling: {
        summary: 'Actor 异步事件总线 + SelectorGroupChat / Magentic-One 规划账本',
        concurrencyModel: '分布式 Actor Pub-Sub 并发 + 群聊动态发言调度',
        detail:
          '既能由分布式 Actor 处理高吞吐异步事件流，也能通过 Magentic-One 的任务账本（Task Ledger）与进度账本（Progress Ledger）在任务卡壳时自动重新规划调度策略。',
      },
      memory: {
        summary: '可插拔 Memory 协议 + save_state/load_state + 上下文裁剪器',
        persistenceLayer: 'save_state 状态字典 + Chroma/Redis Memory + Context 裁剪器',
        detail:
          '上下文窗口策略与长期 Memory 存储解耦，方便企业根据模型成本和窗口大小灵活配置 Head-and-Tail 保留策略。',
      },
      multiAgent: {
        summary: '对话式群聊、Coder/Reviewer 博弈反思与跨语言分布式协作典范',
        topology: 'GroupChat / Actor Pub-Sub / Magentic-One / Swarm',
        detail:
          '在多角色互相辩论、生成-验证自纠正方面积淀深厚，且支持 Python 与 .NET (C#) 智能体通过统一运行时协同工作。',
      },
    },
    maturityAndDx: {
      ecosystemSummary:
        '背靠微软研究院与 Azure 云原生体系，具备稀缺的 Python + C#/.NET 双语言企业级治理能力与完整的 OpenTelemetry 可观测标准。',
      extensibility: 'Actor 运行时扩展、CodeExecutor 后端、Memory 协议、Context 裁剪器与 MCP Workbench',
      dxHighlights: [
        'v0.4 全异步重构后，状态序列化、类型安全与流式事件消费比 v0.2 清晰得多',
        'DockerCodeExecutor 与组合式 TerminationCondition 开箱解决“模型死循环烧钱”痛点',
        'Python 与 .NET 企业团队可在同一套框架概念下协同开发',
      ],
      knownFrictions: [
        '从 v0.2 -> v0.4 -> Microsoft Agent Framework 演进跨度大，网上旧版本代码极多易踩坑',
        'Core 层 Actor 编程模型抽象较高，简单需求显得重手',
        '开放式群聊若未调好 Selector Prompt，可能产生较多冗余对话轮次',
      ],
      productionRisk: '低-中（启用 Docker/Azure 沙箱 + Token/消息双熔断后稳健可控）',
    },
    bestFor: [
      '采用 Python + .NET (C#) 混合架构、深度依托 Azure 合规与 OpenTelemetry 观测的企业',
      '需要代码生成-审查互相博弈（Coder vs Critic）、自动化数据分析与容器化代码执行的平台',
      '需要跨进程分布式 Actor 通信与 Magentic-One 长链条动态规划的科研或企业应用',
    ],
    avoidWhen: [
      '个人开发者日常写代码用的轻量终端编码助手',
      '需要绝对确定性的线性/状态图流转且不想维护群聊选人逻辑的简单接口',
    ],
    scores: {
      sandbox: 4,
      permissions: 4,
      scheduling: 4,
      memory: 4,
      multiAgent: 5,
      ecosystem: 5,
      dx: 3,
    },
  },
];

export const FUNCTIONAL_SUBSYSTEM_TOPICS: FunctionalSubsystemTopic[] = [
  {
    id: 'sandbox',
    title: '一、沙箱隔离与底层执行边界对比',
    shortTitle: '沙箱与执行隔离',
    subtitle: '深入对比 OS 内核级隔离（Landlock / bwrap / Seatbelt）、容器 / MicroVM 沙箱与 Fail-Closed 容错设计。',
    engineeringTakeaway:
      '行业共识：JSON 或 Prompt 里的权限声明只是“逻辑门控”，不能代替物理沙箱。在无需 Docker 的本地轻量级沙箱方面，dsh 的 ctx.sandbox.confine（Linux Landlock/bwrap + macOS Seatbelt + Fail-Closed）设计最为严谨；而在云端无人值守强隔离层面，OpenHands 的原生 Docker/Modal/K8s MicroVM 是事实标杆。',
    columns: ['隔离架构层级', '底层技术栈 / 系统调用', '默认安全姿态与 Fail-Closed 机制', '文件 / 网络 / 进程隔离范围'],
    rows: [
      {
        frameworkId: 'opencode',
        frameworkName: 'OpenCode',
        cells: [
          '逻辑边界 + 外置容器/Worktree',
          'external_directory 路径检查；推荐外包 Docker / gVisor / bwrap / Git Worktree',
          '默认本机工作区直连；--auto 需运维手动在容器或 :ro 只读挂载卷中运行',
          '内置仅限路径边界；强进程/网络隔离完全依赖外部容器包装',
        ],
      },
      {
        frameworkId: 'dsh',
        frameworkName: 'dsh',
        cells: [
          'OS 内核级原生 + 云端可插拔',
          'Linux Landlock/bwrap · macOS Seatbelt (sandbox-exec) · Windows 受限令牌 · E2B',
          '默认 read-only；严格 Fail-Closed（无可用沙箱直接抛 SANDBOX_UNAVAILABLE）',
          '本地精细管控文件读写；通过 ctx.subprocess 切换 E2B 可获完整网络与进程隔离',
        ],
      },
      {
        frameworkId: 'pi',
        frameworkName: 'Pi',
        cells: [
          '裸内核直跑（上层外壳补齐）',
          '核心无内置沙箱；OpenClaw 外壳提供 Docker / gVisor（non-main 会话隔离）',
          '默认本地高信任直跑；OpenClaw 可配置非主会话强制进隔离容器',
          '裸内核完全开放宿主机；搭配 OpenClaw 后可实现容器化文件与执行隔离',
        ],
      },
      {
        frameworkId: 'openhands',
        frameworkName: 'OpenHands',
        cells: [
          '全栈原生容器 / MicroVM',
          'Docker Runtime / Modal / Kubernetes Pods + 隔离无头浏览器沙箱',
          '默认在独立容器内启动完整 Linux 与 Jupyter 环境，不接触宿主机',
          '文件、进程、网络（network_isolation）与浏览器全栈物理级强隔离',
        ],
      },
      {
        frameworkId: 'goose',
        frameworkName: 'Goose',
        cells: [
          '宿主直跑（Nix/Docker 外部封装）',
          '本机 Rust 进程直接调用 CLI 与 MCP；社区常用 Nix Flakes / DevContainer',
          '本地原生优先；依赖工具级人工确认降低高危变更风险',
          '无内置跨进程/网络隔离边界，安全依赖运行宿主自身权限',
        ],
      },
      {
        frameworkId: 'langgraph',
        frameworkName: 'LangGraph',
        cells: [
          'BYOE（执行环境解耦）',
          '编排引擎不带沙箱；业务节点需自行对接 E2B / Modal / Pyodide / Docker',
          '全由开发者在 Tool Node 内自行兜底',
          '取决于所接入的外部代码执行服务',
        ],
      },
      {
        frameworkId: 'crewai',
        frameworkName: 'CrewAI',
        cells: [
          '宿主直跑 + 可选解释器容器',
          '常规工具宿主机运行；CodeInterpreterTool 可选启用本地 Docker 容器',
          '默认 unsafe_mode=False 尝试容器隔离代码执行；业务工具直接执行',
          '仅动态生成代码段受 Docker 隔离，其余 API/文件工具运行在宿主进程',
        ],
      },
      {
        frameworkId: 'autogen',
        frameworkName: 'AutoGen',
        cells: [
          '一等公民 CodeExecutor 抽象',
          'DockerCommandLineCodeExecutor / Azure Container Apps 动态会话沙箱',
          '支持显式切换 Local 与 Docker/Azure 执行器',
          '模型生成的 Python/Shell 脚本完全局限在容器或云端沙箱内执行',
        ],
      },
    ],
  },
  {
    id: 'permissions',
    title: '二、权限治理、故障熔断与人机协同 (HIL) 对比',
    shortTitle: '权限与故障熔断',
    subtitle: '拆解规则匹配粒度、无限循环熔断机制（doom_loop / Termination）、无审批服务兜底与跨天异步审批。',
    engineeringTakeaway:
      '编码 Harness 强调“不卡顿的细粒度防线”：OpenCode 的命令前缀通配符 + doom_loop 熔断与 dsh 的“无 UI 自动拒绝并回传模型自纠正”各具巧思；而长链路企业审批则以 LangGraph 的图级 interrupt() 跨天断点挂起恢复为绝对标杆。',
    columns: ['策略引擎机制', '颗粒度与规则写法', '死循环/异常熔断机制', '人机协同 (HIL) 与无头行为'],
    rows: [
      {
        frameworkId: 'opencode',
        frameworkName: 'OpenCode',
        cells: [
          'V2 顺序规则数组（allow/ask/deny）',
          '精确到工具、文件路径通配符、bash 命令前缀及 external_directory',
          '内置 doom_loop 启发式熔断器，阻断模型重复无效调用死循环',
          '交互式 ask 暂停；--auto 跳过 ask 但仍严格执行 deny 规则',
        ],
      },
      {
        frameworkId: 'dsh',
        frameworkName: 'dsh',
        cells: [
          'Cordis 统一工具拦截管道',
          '按插件/服务维度编排 allow/ask/deny 中间件，支持按子代理独立隔离策略',
          '拒绝原因直接作为 tool result 返回模型，驱动自纠正而非盲目重试',
          'ask_user_question 澄清；未挂载审批 UI 时自动 Fail-Closed 拒绝',
        ],
      },
      {
        frameworkId: 'pi',
        frameworkName: 'Pi',
        cells: [
          '扩展钩子 / OpenClaw 8 层策略链',
          '核心无内置弹窗；TS tool_call 事件按任意代码逻辑拦截，OpenClaw 支持 8 层策略',
          '由用户随时通过 steer() 实时插队打断错误方向',
          '以运行中实时 Steering 纠偏取代事前逐条 Y/N 弹窗阻塞',
        ],
      },
      {
        frameworkId: 'openhands',
        frameworkName: 'OpenHands',
        cells: [
          'V1 SecurityAnalyzer + 确认策略',
          '对每个 Action 做 LOW / MEDIUM / HIGH 三级语义风险评估',
          '内置最大步数、重复动作检测与 Condenser 状态收敛保护',
          'ConfirmRisky 仅高危暂停；支持 Web 端随时接管容器实时终端',
        ],
      },
      {
        frameworkId: 'goose',
        frameworkName: 'Goose',
        cells: [
          '三档模式 + 逐工具授权表',
          'Manual / Smart / Autonomous 模式 + Always Allow / Ask Before / Never Allow',
          '依赖模式边界与 MCP 工具执行超时/错误回传',
          'Smart 模式下自动放行只读工具，写操作与外部变更弹窗审批',
        ],
      },
      {
        frameworkId: 'langgraph',
        frameworkName: 'LangGraph',
        cells: [
          '图级状态断点 interrupt()',
          '可精确指定任意 Node 前或运行中动态抛出中断并携带任意审批上下文',
          'Graph recursion_limit 最大超步数硬熔断',
          '原生支持数据库持久化挂起数天，人工审批后从精确断点恢复续跑',
        ],
      },
      {
        frameworkId: 'crewai',
        frameworkName: 'CrewAI',
        cells: [
          'Task 级回调与 guardrail 校验',
          '按 Task 配置 human_input=True 与输出校验 guardrail 函数',
          '支持 max_iter 最大迭代数与 max_rpm 速率上限',
          '任务产出提交前阻塞等待人类审阅文本并支持多轮打回重写',
        ],
      },
      {
        frameworkId: 'autogen',
        frameworkName: 'AutoGen',
        cells: [
          'Middleware 中间件 + UserProxyAgent',
          'Core Middleware 可在工具/消息前后进行鉴权、脱敏与策略拦截',
          '组合式 TerminationCondition（消息数/Token/关键词/移交）防群聊失控',
          'UserProxyAgent 随时插话或通过 HandoffTermination 将控制权交还人类',
        ],
      },
    ],
  },
  {
    id: 'scheduling',
    title: '三、任务调度、并发模型与服务化接口对比',
    shortTitle: '调度、并发与 API',
    subtitle: '考察异步子任务并发、主动定时巡检（Cron/after/at/every）、实时插队控制与无头 HTTP/RPC 服务能力。',
    engineeringTakeaway:
      '过去 Agent 只能“一问一答被动响应”，如今分化出三类高级调度能力：① 主动定时调度（dsh 的 after/at/every 与 LangGraph Platform Cron）；② 运行时实时插队（Pi 的 steer vs followUp 双队列）；③ 标准服务端化（OpenCode opencode serve 的 OpenAPI 3.1 与 Pi RPC）。',
    columns: ['核心调度范式', '并发与队列控制机制', '主动定时 / 后台作业能力', '无头运行与服务化接口'],
    rows: [
      {
        frameworkId: 'opencode',
        frameworkName: 'OpenCode',
        cells: [
          '事件总线 + 异步子会话委派',
          'task 工具拉起后台子会话，通过 max_parallel_subagents 限制并发度',
          '支持子任务异步后台运行并在空闲时回传合成结果至父会话',
          '原生 opencode serve 暴露完整 OpenAPI 3.1 HTTP/SSE 规范服务端',
        ],
      },
      {
        frameworkId: 'dsh',
        frameworkName: 'dsh',
        cells: [
          'Cordis 异步事件 + 作业调度器',
          '子代理队列支持准入、取消（interrupt_agent）与深度（maxDepth）控制',
          '原生 @deepseek-ai/dsh-schedule 支持 after / at / every 语义化定时触发',
          '支持 dsh web 本地工作台、Headless CLI 与 dsh-agent-sdk 嵌入',
        ],
      },
      {
        frameworkId: 'pi',
        frameworkName: 'Pi',
        cells: [
          '单循环流式 + 双队列 drain 原语',
          'Enter 触发 steer() 立即中断后续队列；Alt+Enter 触发 followUp() 顺序排空',
          '核心刻意不做重型后台调度，专注交互式响应零阻塞',
          '提供 Interactive、Print (-p)、JSON 与标准 RPC 进程嵌入模式',
        ],
      },
      {
        frameworkId: 'openhands',
        frameworkName: 'OpenHands',
        cells: [
          'EventStream 异步循环 + 云容器池',
          '支持分布式拉起数十个隔离容器并发执行代码修复与测试基准评测',
          '会话与容器生命周期分离，天然支持长时异步无人值守后台执行',
          '完整 REST / WebSocket API、GitHub Webhook 集成与 V1 Python SDK',
        ],
      },
      {
        frameworkId: 'goose',
        frameworkName: 'Goose',
        cells: [
          'Rust Tokio 异步引擎 + Recipes',
          '高并发异步调用多个 MCP 工具；Sub-recipes 支持顺序或子任务编排',
          '可通过 YAML Recipe + 外部 CI/Cron 定时触发自动化运维任务',
          '提供跨平台桌面 GUI、CLI 与 goose run --recipe 无头批处理',
        ],
      },
      {
        frameworkId: 'langgraph',
        frameworkName: 'LangGraph',
        cells: [
          'Pregel 超步（Superstep）模型',
          '同层节点自动并行；Send() API 运行时动态 Map-Reduce 扇出 N 个子图',
          'LangGraph Platform 原生内置后台任务队列、Webhook 与 Cron 定时任务',
          '原生提供流式 HTTP 服务与后台异步线程管理 API',
        ],
      },
      {
        frameworkId: 'crewai',
        frameworkName: 'CrewAI',
        cells: [
          'Crews 模式 + Flows 事件路由',
          'Task 支持 async_execution=True 异步并行；Flows @router 驱动条件分支',
          '依托 CrewAI Enterprise 或外部定时触发器调度 kickoff_async()',
          '提供 Enterprise 托管 API、Webhook 与低代码可视化控制台',
        ],
      },
      {
        frameworkId: 'autogen',
        frameworkName: 'AutoGen',
        cells: [
          '分布式 Actor Pub-Sub + 群聊选人',
          'Core 层天然异步并发；SelectorGroupChat 与 Magentic-One 动态选择发言者',
          '支持分布式 Worker 长驻监听主题事件并异步唤醒协作',
          '支持 gRPC 分布式运行时与 AutoGen Studio 调试及 API 导出',
        ],
      },
    ],
  },
  {
    id: 'memory',
    title: '四、记忆管理、状态回滚与上下文压缩优化对比',
    shortTitle: '记忆、压缩与快照',
    subtitle: '对比会话分支回滚（Shadow-Git / DAG JSONL）、上下文防膨胀（Condenser / KV Cache）与跨会话治理（TTL / Jaccard）。',
    engineeringTakeaway:
      '记忆系统已拆分为三个正交层：①【可回滚状态快照】（OpenCode Shadow-Git /undo、Pi DAG JSONL /tree + branchSummary、LangGraph Checkpointer）；②【上下文压缩与缓存经济性】（dsh 静态 System Prompt 保 KV Cache、OpenHands LLMSummarizingCondenser、Pi SKILL.md 渐进披露）；③【跨会话长期治理】（dsh dsh-agent-memory 的 TTL + Jaccard 去重、OpenHands MEMORY.md）。',
    columns: ['会话存储与回滚/分支', '上下文压缩与 KV Cache 优化', '项目规则与渐进披露', '跨会话长期记忆与治理'],
    rows: [
      {
        frameworkId: 'opencode',
        frameworkName: 'OpenCode',
        cells: [
          '三层 Part 模型 + Shadow-Git 快照（/undo, /redo 联动回滚代码与对话）',
          '超窗自动 Compaction 摘要（本地模型偶发 Token 误报循环需注意）',
          '自动发现 AGENTS.md / CLAUDE.md 与 .opencode/skills/',
          '依赖挂载 Engram 等外部记忆型 MCP 服务器持久化代码库知识图谱',
        ],
      },
      {
        frameworkId: 'dsh',
        frameworkName: 'dsh',
        cells: [
          'Event-Sourced 不可变轨迹日志，原生支持精确回放、Fork 与 SQLite 查询',
          '静态 System Prompt 与动态消息严格分区，最大化保护 Provider KV Cache 命中率',
          '内置 dsh-agent-instructions 加载静态工程规范（AGENTS.md）',
          'dsh-agent-memory 提供 Zod 校验、TTL(expiresAt)、Jaccard 去重与 maxDepth 限制',
        ],
      },
      {
        frameworkId: 'pi',
        frameworkName: 'Pi',
        cells: [
          'DAG JSONL 树（id/parentId），/tree 任意跳转、/fork 分叉并生成 branchSummary',
          '自动压缩 + session_before_compact 钩子可挂载代码感知摘要模型',
          '多层级向上发现 AGENTS.md + SKILL.md 渐进披露压低初始 Token',
          '扩展或 OpenClaw 提供 FTS5 全文 + Chroma 向量混合长记忆召回',
        ],
      },
      {
        frameworkId: 'openhands',
        frameworkName: 'OpenHands',
        cells: [
          'Action/Observation 不可变 EventStream 日志，支持完整过程回放',
          '专用 Condenser（LLMSummarizingCondenser）保留首部目标并压缩冗长日志',
          '通过工作区上下文及双层记忆自动注入仓库惯例',
          '原生双层人类可读 MEMORY.md（用户级 + 项目级）与每日 Markdown 日志',
        ],
      },
      {
        frameworkId: 'goose',
        frameworkName: 'Goose',
        cells: [
          '本地持久化会话记录，代码回滚依托常规 Git 工作流',
          'Rust (oi-kit) 原生高性能历史摘要压缩，延迟与内存开销极低',
          '通过 YAML Recipe 固化工作流指令与上下文约束',
          '内置 Memory MCP 扩展，自动沉淀环境偏好与常用运维命令',
        ],
      },
      {
        frameworkId: 'langgraph',
        frameworkName: 'LangGraph',
        cells: [
          'Checkpointer（Postgres/Redis）按 Superstep 落盘，支持时间旅行修改 State 重跑',
          '通过 State Reducer + trim_messages / RemoveMessage 精确编程裁剪',
          '由开发者在系统节点 Prompt 中显式管理',
          '线程级 Checkpointer（短期）与跨线程 BaseStore（Namespace + 向量）严格分离',
        ],
      },
      {
        frameworkId: 'crewai',
        frameworkName: 'CrewAI',
        cells: [
          'Flows @persist 装饰器持久化状态；Crew 内部过程偏黑盒',
          '开启 respect_context_window=True 在超窗时自动摘要中间步骤',
          '通过 agents.yaml / tasks.yaml + Knowledge RAG 数据源注入',
          'memory=True 开箱即得 Chroma 短期 + SQLite 长期经验 + Entity 实体三层记忆',
        ],
      },
      {
        frameworkId: 'autogen',
        frameworkName: 'AutoGen',
        cells: [
          'Team / Agent 全量支持 save_state() 与 load_state() 序列化恢复',
          '可插拔 Context 裁剪器（Buffered / HeadAndTail / TokenLimited）',
          '通过 Agent system_message 与工具描述注入',
          '标准化 Memory 协议对接 ListMemory、ChromaDB、Redis 与 Mem0',
        ],
      },
    ],
  },
  {
    id: 'multiagent',
    title: '五、多智能体协作拓扑与异构互操作协议对比',
    shortTitle: '多智能体协作',
    subtitle: '对比子智能体委派原语、Supervisor/Swarm/群聊拓扑、跨模型路由与 MCP/ACP 异构协作能力。',
    engineeringTakeaway:
      '多智能体并非越多越好：Pi 在核心层刻意剔除内置子代理以防上下文膨胀（交给 OpenClaw 处理），而 dsh 与 OpenCode 则把“可受控、可配置不同模型与降权权限的子代理”做成一等公民；在通用编排侧，LangGraph 的 Subgraph/Swarm 与 AutoGen 的 GroupChat/Actor 仍是最强大的拓扑底座。',
    columns: ['原生协作拓扑', '子代理控制原语 / 配置方式', '异构模型分配与权限隔离', '跨框架/跨进程协议支持'],
    rows: [
      {
        frameworkId: 'opencode',
        frameworkName: 'OpenCode',
        cells: [
          '主从层次委派（Primary <-> Subagents）',
          'Markdown 文件（.opencode/agents/）或 opencode.json 定义，支持 @mention 与 task 工具',
          '支持按子智能体指定不同模型（如 Haiku 检索/Sonnet 编码）并下发更严 deny 权限',
          '原生 MCP 工具协议 + OpenAPI 3.1 Server',
        ],
      },
      {
        frameworkId: 'dsh',
        frameworkName: 'dsh',
        cells: [
          '递归受控树状委派 + 异构桥接',
          '完整控制原语：subagent / send_message / interrupt_agent / list_agents / report',
          '支持独立 Profile、模型路由、深度（maxDepth）限制与隔离权限策略',
          '原生支持桥接委派至外部 Claude Code / Codex + MCP 集成',
        ],
      },
      {
        frameworkId: 'pi',
        frameworkName: 'Pi',
        cells: [
          '核心单智能体纯粹循环（可外包扩展）',
          '核心无内建 Subagent；可通过 TS 扩展封装工具或由 OpenClaw 注册表接管',
          'pi-ai 统一 4 大协议支持跨供应商上下文无缝切换；OpenClaw 提供 8 层子代理策略',
          'RPC 模式嵌入 + OpenClaw 原生支持 ACP（Agent Client Protocol）',
        ],
      },
      {
        frameworkId: 'openhands',
        frameworkName: 'OpenHands',
        cells: [
          '层次化专职委派',
          '通过 AgentDelegateAction 在 CodeAct / Browsing / Verifier 代理间委派任务',
          '不同角色可配置独立 LLM 配置并映射共享或隔离沙箱工作区',
          '支持 MCP 扩展 + V1 SDK 自定义多代理事件流编排',
        ],
      },
      {
        frameworkId: 'goose',
        frameworkName: 'Goose',
        cells: [
          '单核为主 + Sub-recipes / Subagents',
          '通过 Subagents MCP 工具集与参数化 Sub-recipes 拆分角色子任务',
          '支持为不同 Recipe 或扩展指定针对性指令边界与权限模式',
          '强推 MCP 工具总线与开放 ACP 协议接入外部多智能体网格',
        ],
      },
      {
        frameworkId: 'langgraph',
        frameworkName: 'LangGraph',
        cells: [
          'Supervisor / Swarm / 层级子图全拓扑',
          '使用 Subgraph 隔离状态，通过 Command(goto=...) 实现显式控制权移交（Handoff）',
          '每个节点/子图均可自由绑定任意模型、专用工具与独立状态字段',
          'MCP 适配器 + LangGraph Platform 跨服务调用',
        ],
      },
      {
        frameworkId: 'crewai',
        frameworkName: 'CrewAI',
        cells: [
          'Sequential / Hierarchical / Flows 多团队',
          'allow_delegation=True 自主委派或 Manager LLM 统筹调度',
          '每个 Agent 可单独配置 LLM、专属 Tools、角色目标与记忆开关',
          '支持 MCP 工具接入与 Flows 多 Crew 状态传递',
        ],
      },
      {
        frameworkId: 'autogen',
        frameworkName: 'AutoGen',
        cells: [
          'GroupChat / Actor Pub-Sub / Magentic-One / Swarm',
          'RoundRobin / SelectorGroupChat / Swarm Handoff / 分布式主题订阅',
          '异构 Agent（Coder / Critic / UserProxy）绑定不同模型与执行器',
          'gRPC 跨进程分布式运行时（统一 Python 与 .NET）+ MCP Workbench',
        ],
      },
    ],
  },
];

export const SCENARIO_RECOMMENDATIONS: ScenarioRecommendation[] = [
  {
    id: 'daily-cli-coding',
    title: '个人与团队日常终端编码（模型自由）',
    context: '希望在终端或桌面端高效写代码、借助 LSP 诊断减少盲改、用 /undo 快速回滚，并灵活切换 Claude/GPT/DeepSeek/本地模型。',
    primaryId: 'opencode',
    runnerUpId: 'pi',
    rationale:
      'OpenCode 提供最均衡的 TUI/Desktop 体验、内置 LSP 语义诊断、Shadow-Git /undo 回滚与 opencode.json 命令前缀级权限基线；若工程师极度厌恶上下文膨胀且希望全程可控，则选 Pi 配合 DAG /tree 与实时 steer() 干预。',
    keyConstraints: ['高交互响应速度', '模型供应商不锁定', '代码回滚与命令级权限边界'],
    pitfallToAvoid: '在 OpenCode 中接入本地小模型时需留意 Token 统计上报异常导致的 Compaction Loop；多任务并行务必配合独立 Git Worktree。',
  },
  {
    id: 'enterprise-swe-sandbox',
    title: '企业云端自主研发与无人值守修 Bug 平台',
    context: '在后台批量领取 GitHub Issue，自主克隆仓库、安装未知依赖、运行集成测试、操作浏览器验证并提交 PR。',
    primaryId: 'openhands',
    runnerUpId: 'dsh',
    rationale:
      'OpenHands 原生绑定 Docker 与 Modal/K8s MicroVM 沙箱，辅以 Condenser 冷凝器、SecurityAnalyzer 与双层 MEMORY.md，能彻底隔离恶意代码或破坏性命令；dsh 配合 E2B 沙箱插件亦可胜任并具备更好的定时巡检能力。',
    keyConstraints: ['强容器/MicroVM 物理隔离', '网络访问控制', '异步批量评测并发'],
    pitfallToAvoid: '切勿在宿主机直接裸跑无人值守的编码智能体；任何 --auto 或无人值守模式必须运行在无宿主机凭证挂载的容器或 MicroVM 内。',
  },
  {
    id: 'custom-agent-kernel',
    title: '深度二开与自研企业内部专有 Agent 底座',
    context: '团队不满足于套壳现成应用，希望将 Agent 引擎嵌入自有 IDE、内部研发门户或构建定制化插件平台。',
    primaryId: 'dsh',
    runnerUpId: 'pi',
    rationale:
      'DeepSeek Harness (dsh) 基于 Cordis 微内核，无需 Fork 即可用 Bundle 补丁替换任意层级，内置 OS 级 Fail-Closed 沙箱、静态 System Prompt KV Cache 分区与事件溯源日志；若追求极致精简与 <700 行可读内核（或嵌入多渠道网关如 OpenClaw），选 Pi (pi-agent-core)。',
    keyConstraints: ['架构可插拔与免 Fork 维护', 'Event-Sourced 可回溯审计', 'Prompt Cache 成本优化'],
    pitfallToAvoid: '使用 dsh 的动态自加载插件能力时，需在企业版默认锁死插件白名单或禁用未授权动态加载；接入 OpenCode 服务化则可直接复用 opencode serve OpenAPI 3.1。',
  },
  {
    id: 'deterministic-enterprise-workflow',
    title: '高确定性、跨天人工审批的复杂业务工作流',
    context: '金融风控审核、企业报销/采购流、复杂多路 RAG 检索管线，要求每一步状态可持久化、可回溯且支持人机长时挂起。',
    primaryId: 'langgraph',
    runnerUpId: 'autogen',
    rationale:
      'LangGraph 的 StateGraph + Postgres Checkpointer + interrupt() 原语是目前唯一在图级时间旅行、跨天级断点挂起恢复与超步并发（Send）上形成事实工业标准的框架。',
    keyConstraints: ['状态机强确定性', '数据库级 Checkpointer 持久恢复', '全链路合规可审计'],
    pitfallToAvoid: '避免在简单线性流程中过度使用复杂子图嵌套；做好 State Schema 版本兼容以防旧快照反序列化失败。',
  },
  {
    id: 'role-based-research-crew',
    title: '多角色内容生产、市场情报研究与快速原型',
    context: '快速组建“研究员 + 数据分析师 + 撰稿人 + 审校员”虚拟团队，自动采集信息并产出结构化报告或商业简报。',
    primaryId: 'crewai',
    runnerUpId: 'autogen',
    rationale:
      'CrewAI 的角色/任务隐喻与 YAML 声明极其直观，memory=True 开箱即提供短期/长期/实体三层记忆，Flows @router 也能补充必要的分支路由，原型验证速度最快。',
    keyConstraints: ['低代码快速上线', '结构化 Pydantic 交付', '多角色分工与复盘'],
    pitfallToAvoid: '谨慎开启无限自主委派（allow_delegation），务必设定 max_iter 与 guardrail 防止多角色互相踢皮球烧光额度。',
  },
  {
    id: 'local-sre-devops',
    title: '本地 DevOps / SRE 运维排障与多 SaaS 工具串联',
    context: '工程师在本地桌面或终端连接公司内网 K8s、GitHub、Jira、PagerDuty 与数据库日志进行一站式故障排查与日常运维。',
    primaryId: 'goose',
    runnerUpId: 'opencode',
    rationale:
      'Goose 由 Linux 基金会 AAIF 托管（Apache-2.0），Rust 内核内存占用极低且响应迅速，天然以 MCP 为中心串联各类内网运维服务，Recipe 机制方便沉淀团队标准排障 SOP。',
    keyConstraints: ['Apache-2.0 企业开源合规', 'MCP 生态广度', '桌面 GUI + CLI 双形态'],
    pitfallToAvoid: '本地运行串联生产级 SaaS 的 MCP 工具时，务必保持写入/删除类工具为 Ask Before 或 Never Allow，切勿全局开启 Autonomous 放行。',
  },
];

export const TREND_INSIGHTS: TrendInsight[] = [
  {
    id: 'harness-over-prompt',
    index: '01',
    title: '从“提示词工程”走向“Harness 工程”：外围设施决定下限，Prompt 越简练越好',
    summary:
      '2025–2026 年的实践证明，繁冗的系统提示词反而干扰前沿模型规划（Pi 仅凭 4 个原子工具 + 渐进披露 SKILL.md 即取得极佳表现）。真正拉开工程差距的是外围 Harness 质量：LSP 语义校验、Shadow-Git/DAG 回滚、KV Cache 静态分区及上下文冷凝保真度。',
    evidence: 'Pi 以 <700 行核心循环崛起；dsh 将系统提示词静态分区以最大化保护 Provider KV Cache 命中率。',
  },
  {
    id: 'event-sourcing',
    index: '02',
    title: '不可变事件流（Event Sourcing）与 DAG 状态树取代传统可变对话数组',
    summary:
      'OpenCode（Part + Shadow-Git）、dsh（Append-Only Trajectory）、Pi（DAG JSONL /tree）、OpenHands（EventStream）与 LangGraph（Superstep Checkpoints）不约而同采用不可变状态记录。可观测性、分支试错、时间旅行调试与合规审计由此成为架构原生能力。',
    evidence: '工程团队不再直接 splice 修改 messages[]，而是从不可变事件流或 DAG 树分支投影当前上下文视图。',
  },
  {
    id: 'sandbox-policy-decoupling',
    index: '03',
    title: '“逻辑权限门控”与“OS/容器物理沙箱”双层解耦成为安全铁律',
    summary:
      '规则配置文件（OpenCode V2、Goose 权限表）负责拦截意图与防呆，OS 内核隔离（dsh Landlock/bwrap/Seatbelt + Fail-Closed）或容器 MicroVM（OpenHands、OpenClaw）负责物理兜底。单一层的防御均不足以应对无人值守或不可信仓库场景。',
    evidence: 'dsh 在沙箱不可用时直接抛 SANDBOX_UNAVAILABLE Fail-Closed；OpenClaw 为极简的 Pi 外包 8 层策略 + Docker/gVisor。',
  },
  {
    id: 'protocol-convergence',
    index: '04',
    title: 'MCP 与 ACP/A2A 正在终结工具适配与跨智能体通信的碎片化',
    summary:
      'MCP 已完成工具侧标准化，让 Goose、OpenCode、dsh、LangGraph 与 AutoGen 共享同一套生态工具。而在智能体互联层面，ACP 与跨运行时桥接正让单核引擎（Pi/OpenClaw、Goose）或微内核底座（dsh）能直接调遣异构外部代理协同完成复杂工程。',
    evidence: 'dsh 已原生支持通过插件将子任务路由至 Claude Code 或 Codex 等外部编码运行时执行。',
  },
];

export const ECOSYSTEM_SUPPLEMENTS: EcosystemSupplement[] = [
  {
    name: 'OpenClaw',
    owner: '社区 / Pi 生态',
    positioning: '常驻型多渠道个人与生产 Agent 外壳（基于 Pi 内核）',
    keyDifference: '在 Pi 极简内核上补齐了 8 层工具策略、Docker/gVisor（non-main）沙箱、Subagent 注册表与 FTS5+Chroma 混合长记忆。',
  },
  {
    name: 'Cline / Roo Code',
    owner: '开源 IDE 插件生态',
    positioning: 'VS Code 深度集成的自主编码智能体扩展',
    keyDifference: '强依赖 IDE 编辑器视图与终端托管，适合强 GUI Diff 审查体验，但脱离 VS Code 后的服务端/CI 可编程性弱于 OpenCode（opencode serve）与 dsh。',
  },
  {
    name: 'OpenAI Agents SDK / Claude Agent SDK',
    owner: '模型原厂官方 SDK',
    positioning: '原厂轻量级代码编排与 Handoff/Harness 开发套件',
    keyDifference: '与各自旗舰模型（GPT / Claude）深度调优耦合度最高，但跨模型中立性与社区插件自由度不及 OpenCode、dsh 或 LangGraph。',
  },
  {
    name: 'Mastra / PydanticAI',
    owner: '现代 Web / 类型安全应用框架',
    positioning: '面向 TypeScript 全栈（Mastra）与 Python 强类型（PydanticAI）的轻量框架',
    keyDifference: '开发体验极佳且类型校验严谨，定位偏向 Web SaaS 后端内置 AI 工作流，而非终端编码 Harness。',
  },
];

export type TaskId =
  | 'coding'
  | 'automated-testing'
  | 'info-gathering'
  | 'devops-ops'
  | 'approval-workflow'
  | 'embedded-kernel';

export interface TaskFrameworkEvaluation {
  score: number; // 0-100
  reason: string;
}

export interface TaskProfile {
  id: TaskId;
  label: string;
  shortDesc: string;
  keyRequirements: string;
  evaluations: Record<string, TaskFrameworkEvaluation>;
}

export const TASK_PROFILES: TaskProfile[] = [
  {
    id: 'coding',
    label: '开发代码与重构',
    shortDesc: '代码编辑 Diff、LSP 语义诊断与快照回滚',
    keyRequirements: '精准文件修改 · 本地回滚 · 上下文保真',
    evaluations: {
      opencode: {
        score: 96,
        reason: '内置 LSP 语义诊断、Shadow-Git /undo 回滚与命令前缀权限基线',
      },
      dsh: {
        score: 90,
        reason: 'codsh 编码套件 + Landlock 写保护 + KV Cache 静态分区降本',
      },
      pi: {
        score: 88,
        reason: '极简 4 原子工具 + DAG /tree 分支回溯 + steer() 实时纠偏',
      },
      openhands: {
        score: 82,
        reason: 'CodeActAgent 容器全栈编码 + Condenser 压缩（冷启动略重）',
      },
      goose: {
        score: 76,
        reason: 'Rust Developer 扩展响应迅捷，但缺乏内建快照回滚与沙箱',
      },
      autogen: {
        score: 56,
        reason: '支持 Coder/Reviewer 代码生成，但非交互式终端/IDE 编码 Harness',
      },
      langgraph: {
        score: 45,
        reason: '纯通用状态图编排内核，不预设 Diff/LSP 与本地代码工具',
      },
      crewai: {
        score: 38,
        reason: '侧重多角色文本与业务流，缺少终端交互与精确代码编辑能力',
      },
    },
  },
  {
    id: 'automated-testing',
    label: '自动化测试与 CI 修复',
    shortDesc: '沙箱隔离跑测、无头批处理与失败自动重修',
    keyRequirements: '强容器/OS 隔离 · 无头 API · 熔断防死循环',
    evaluations: {
      openhands: {
        score: 96,
        reason: '原生 Docker/Modal MicroVM 沙箱 + 并行容器池 + 轨迹回放',
      },
      dsh: {
        score: 91,
        reason: 'Fail-Closed OS 沙箱 + E2B 云端切换 + after/at/every 巡检',
      },
      opencode: {
        score: 80,
        reason: 'opencode serve OpenAPI 3.1 无头集成 + doom_loop 熔断（需外置容器）',
      },
      autogen: {
        score: 78,
        reason: 'DockerCommandLineCodeExecutor 隔离执行 + Termination 熔断',
      },
      goose: {
        score: 70,
        reason: 'YAML Recipe 支持 CI 无头批处理，强隔离需外部容器封装',
      },
      langgraph: {
        score: 66,
        reason: 'Pregel 超步并发适合流水线编排，但测试沙箱需节点自接',
      },
      pi: {
        score: 55,
        reason: 'Print (-p)/JSON/RPC 可接入脚本，但裸内核无内置沙箱隔离',
      },
      crewai: {
        score: 48,
        reason: '仅 CodeInterpreterTool 支持 Docker，缺少完整仓库 CI 运行时',
      },
    },
  },
  {
    id: 'info-gathering',
    label: '信息搜集与多源调研',
    shortDesc: '网页检索抓取、浏览器冲浪与长期知识沉淀',
    keyRequirements: '多路并行检索 · 向量/实体记忆 · 多角色汇总',
    evaluations: {
      crewai: {
        score: 94,
        reason: '内置 Serper/网页/PDF RAG 工具 + 三层记忆 + 多角色调研团队',
      },
      autogen: {
        score: 89,
        reason: 'Magentic-One 网页/文件冲浪代理 + 群聊交叉核验结论',
      },
      langgraph: {
        score: 86,
        reason: 'Send() 动态 Map-Reduce 并行扇出检索 + BaseStore 语义库',
      },
      dsh: {
        score: 79,
        reason: '内置 web_search/fetch + dsh-agent-memory TTL 与 Jaccard 去重',
      },
      openhands: {
        score: 75,
        reason: 'Playwright BrowsingAgent 真实浏览器抓取 + MEMORY.md 索引',
      },
      opencode: {
        score: 68,
        reason: 'webfetch 与并行探索子智能体偏重代码库而非复杂商业调研',
      },
      goose: {
        score: 66,
        reason: '可通过 MCP 挂载搜索与爬虫扩展，配合 Memory MCP 沉淀经验',
      },
      pi: {
        score: 48,
        reason: '核心极简未内置搜索与多智能体，需由扩展或 OpenClaw 补齐',
      },
    },
  },
  {
    id: 'devops-ops',
    label: '运维排障与工具串联',
    shortDesc: '连接 K8s/GitHub/数据库等内网系统执行 SOP',
    keyRequirements: 'MCP 生态广度 · 精细高危拦截 · 定时巡检',
    evaluations: {
      goose: {
        score: 95,
        reason: '全量 MCP 扩展总线 + YAML Recipe SOP + Smart 读写分级审批',
      },
      dsh: {
        score: 88,
        reason: 'dsh-schedule 定时巡检 + 持久化 PTY + Fail-Closed 防误删',
      },
      opencode: {
        score: 82,
        reason: 'MCP 接入 + bash 子命令前缀白名单 + opencode serve 服务化',
      },
      langgraph: {
        score: 76,
        reason: 'Platform Cron 定时任务 + MCP 适配器 + 持久化人工审批门控',
      },
      autogen: {
        score: 70,
        reason: 'MCP Workbench 工具集成 + Middleware 鉴权与敏感数据脱敏',
      },
      openhands: {
        score: 68,
        reason: 'SecurityAnalyzer 高危拦截，但全容器架构偏重于轻量本地运维',
      },
      crewai: {
        score: 62,
        reason: '支持 MCP 与业务工具，但缺少本地终端 PTY 与命令前缀规则',
      },
      pi: {
        score: 54,
        reason: '可凭 bash 直连各类 CLI，但核心缺少内置策略表与定时触发器',
      },
    },
  },
  {
    id: 'approval-workflow',
    label: '跨天审批与确定性流转',
    shortDesc: '金融/企业级多步状态机、断点挂起与合规审计',
    keyRequirements: '数据库级持久化 · 跨天挂起恢复 · 确定性跳转',
    evaluations: {
      langgraph: {
        score: 97,
        reason: 'StateGraph + Postgres Checkpointer + interrupt() 跨天断点恢复',
      },
      autogen: {
        score: 80,
        reason: 'save_state/load_state 状态序列化 + HandoffTermination 人工接管',
      },
      crewai: {
        score: 76,
        reason: 'Flows @persist 状态持久化 + @router 分支 + human_input 审阅',
      },
      dsh: {
        score: 74,
        reason: 'Event-Sourced 不可变审计轨迹 + 无 UI 自动拒绝管道',
      },
      openhands: {
        score: 70,
        reason: 'ConfirmRisky 风险暂停确认 + Action/Observation 事件回放',
      },
      opencode: {
        score: 62,
        reason: '支持实时 ask 交互暂停，但并非面向跨天级企业审批工作流',
      },
      goose: {
        score: 58,
        reason: '支持桌面/CLI 实时确认弹窗，缺少跨天数据库级挂起续跑',
      },
      pi: {
        score: 36,
        reason: '刻意以运行中 steer() 纠偏代替阻塞审批，不适合强合规挂起',
      },
    },
  },
  {
    id: 'embedded-kernel',
    label: '内核二开与 SDK 嵌入',
    shortDesc: '免 Fork 定制插件体系或嵌入自有研发平台',
    keyRequirements: '插件化/微内核 · 源码可控性 · 标准 RPC/HTTP API',
    evaluations: {
      dsh: {
        score: 95,
        reason: 'Cordis 依赖注入免 Fork Profile 补丁 + dsh-agent-sdk 嵌入式开发',
      },
      pi: {
        score: 93,
        reason: '<700 行透明内核 + TS 生命周期钩子 + RPC/JSON 模式零阻力嵌入',
      },
      langgraph: {
        score: 86,
        reason: '高度模块化的图状态引擎，可任意替换 Checkpointer 与 Store',
      },
      openhands: {
        score: 81,
        reason: 'V1 可组合 openhands.sdk 支持自定义 Condenser 与沙箱 Runtime',
      },
      opencode: {
        score: 78,
        reason: 'opencode serve 提供规范 OpenAPI 3.1 + 事件总线插件接口',
      },
      autogen: {
        score: 75,
        reason: 'Core Actor 运行时支持 Python/.NET 跨进程 gRPC 分布式扩展',
      },
      goose: {
        score: 60,
        reason: '适合通过 MCP 与 Recipe 扩展，修改内部循环需改动 Rust 核心',
      },
      crewai: {
        score: 56,
        reason: '高层隐式 Prompt 封装较厚，底层执行循环可塑性相对有限',
      },
    },
  },
];
