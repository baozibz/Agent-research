export type SubsystemImplementationKey =
  | 'sandbox'
  | 'permissions'
  | 'scheduling'
  | 'memory'
  | 'multiagent'
  | 'tools';

export interface CodeImplementationDetail {
  subsystem: SubsystemImplementationKey;
  subsystemLabel: string;
  sourceFiles: string;
  coreSymbols: string;
  mechanism: string;
  codeExcerpt: string;
}

export const SUBSYSTEM_IMPLEMENTATION_TABS: {
  key: SubsystemImplementationKey;
  label: string;
  shortDesc: string;
}[] = [
  {
    key: 'sandbox',
    label: '沙箱隔离实现',
    shortDesc: '内核调用 / 容器通信 / 降级阻断路径',
  },
  {
    key: 'permissions',
    label: '权限与熔断实现',
    shortDesc: '规则匹配 / 中断异常 / 循环检测逻辑',
  },
  {
    key: 'scheduling',
    label: '调度与并发实现',
    shortDesc: '主循环 / 队列中断 / 超步 / 定时折叠',
  },
  {
    key: 'memory',
    label: '记忆与压缩实现',
    shortDesc: 'Shadow-Git / DAG 树 / Condenser / Checkpointer',
  },
  {
    key: 'multiagent',
    label: '多智能体协作实现',
    shortDesc: '子会话 / 准入池 / 移交原语 / 群聊选人',
  },
  {
    key: 'tools',
    label: '工具链与总线实现',
    shortDesc: '工具定义 / 事件总线 / MCP 适配层',
  },
];

export const CODE_IMPLEMENTATIONS: Record<string, CodeImplementationDetail[]> = {
  opencode: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱隔离实现',
      sourceFiles: 'packages/core/src/tool/plugin/shell.ts · packages/core/src/shell/parse.ts · packages/core/src/permission/policy.ts',
      coreSymbols: 'BashTool.execute · external_directory · tree-sitter bash AST',
      mechanism:
        'OpenCode 核心不内置 OS 内核或 Docker 容器沙箱，而是在 shell/parse.ts 与 tool/plugin/shell.ts 中解析 Bash 命令行 AST，提取子命令与路径参数；在读取或写入文件前由路径规范化校验器比对当前工作区根路径，若路径越界则触发 external_directory 权限规则交由 Permission 策略模块拦截（ask/deny）。生产容器隔离需在外部以 Docker / Bubblewrap 只读挂载启动进程。',
      codeExcerpt: `// packages/core/src/tool/plugin/shell.ts & shell/parse.ts 概念实现流程
const tree = await parser.parse(args.command);
const patterns = extractCommandPrefixesAndPaths(tree);
for (const targetPath of patterns.paths) {
  if (!isWithinWorkspace(targetPath, Instance.directory)) {
    await ctx.ask({ permission: "external_directory", patterns: [targetPath] });
  }
}
const proc = Bun.spawn(["bash", "-c", args.command], { cwd: args.workdir });`,
    },
    {
      subsystem: 'permissions',
      subsystemLabel: '权限与熔断实现',
      sourceFiles: 'packages/core/src/permission.ts · permission/policy.ts · session/runner/step.ts',
      coreSymbols: 'PermissionNext.evaluate · Wildcard.match · doom_loop 检测器',
      mechanism:
        'Permission 评估器按规则数组顺序通过通配符比对工具名与参数模式（如 bash 命令前缀 git status -> allow、rm -rf * -> deny），支持会话级临时放行缓存（always）；同时在 session/runner/step.ts 的主推理循环中持续比对连续工具调用签名，若同一工具携带完全一致的参数连续出现 3 次，自动触发 doom_loop 规则（默认 ask）挂起循环。',
      codeExcerpt: `// packages/core/src/permission/policy.ts & session/runner/step.ts
export function evaluate(permission: string, pattern: string, ruleset: Rule[]) {
  const matched = ruleset.findLast(
    (r) => Wildcard.match(permission, r.permission) && Wildcard.match(pattern, r.pattern)
  );
  return matched?.action ?? "ask";
}
// step.ts: 连续 3 次相同 tool + input 触发 doom_loop 熔断
if (lastThreeCalls.every((c) => c.tool === cur.tool && deepEqual(c.input, cur.input))) {
  await PermissionNext.ask({ permission: "doom_loop", patterns: [cur.tool] });
}`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '调度与并发实现',
      sourceFiles: 'packages/core/src/session/prompt.ts · tool/plugin/subagent.ts · packages/server/src/api.ts',
      coreSymbols: 'SessionPrompt.loop · TaskTool · Hono OpenAPI 3.1 SSE',
      mechanism:
        'SessionPrompt.loop 驱动基于 Bun + AI SDK 的流式工具循环，每次工具结果回填 Part 列表后由 Bus.publish 推送 SSE 事件；subagent 工具负责派生子 Session（共享或降权权限集），受 max_parallel_subagents 控制并发度；packages/server/src/api.ts 基于 Hono 与 OpenAPI 暴露完整的 REST 与 /event SSE 实时流接口。',
      codeExcerpt: `// packages/server/src/api.ts & tool/plugin/subagent.ts
app.get("/event", (c) => streamSSE(c, async (stream) => {
  const unsub = Bus.subscribeAll((evt) => stream.writeSSE({ data: JSON.stringify(evt) }));
  c.req.raw.signal.addEventListener("abort", unsub);
}));
// 派生隔离的子会话并等待完成载荷
const child = await Session.create({ parentID: ctx.sessionID, agent: args.subagent_type });
await SessionPrompt.prompt({ sessionID: child.id, parts: [{ type: "text", text: args.prompt }] });`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '记忆与压缩实现',
      sourceFiles: 'packages/core/src/snapshot.ts · session/compaction.ts',
      coreSymbols: 'Snapshot.track / patch / revert · SessionCompaction.process',
      mechanism:
        'Snapshot 引擎在用户数据目录（~/.local/share/opencode/snapshot/<projectId>）维护独立的 Shadow-Git 裸仓库，通过注入环境变量 GIT_DIR 与 GIT_WORK_TREE 执行 git add 与 git write-tree 生成不可变树哈希（完全不污染用户项目的真实 .git 提交记录）；/undo 时调用 Snapshot.revert 恢复磁盘文件并回退 Session Message/Part 游标。Compaction 模块在 Token 逼近模型窗口时触发独立摘要步。',
      codeExcerpt: `// packages/core/src/snapshot.ts 核心原理
async function gitArgs(worktree: string) {
  const gitDir = path.join(Global.Path.data, "snapshot", Instance.project.id);
  return ["--git-dir", gitDir, "--work-tree", worktree];
}
export async function track() {
  await $\`git \${await gitArgs(worktree)} add .\`.quiet();
  return (await $\`git \${await gitArgs(worktree)} write-tree\`.text()).trim();
}
export async function revert(patches: Snapshot.Patch[]) {
  await $\`git \${await gitArgs(worktree)} read-tree \${patch.hash} && git checkout-index -a -f\`;
}`,
    },
    {
      subsystem: 'multiagent',
      subsystemLabel: '多智能体协作实现',
      sourceFiles: 'packages/core/src/agent.ts · tool/plugin/subagent.ts',
      coreSymbols: 'Agent.Info · mode: "primary" | "subagent" · .opencode/agents/*.md',
      mechanism:
        'agent.ts 启动时扫描全局配置、项目 opencode.json 及 .opencode/agents/*.md（解析 YAML Frontmatter 获取 description、model、temperature 与 permission 覆盖项）。Primary 代理（build/plan）通过 @mention 或子代理工具唤醒 mode="subagent" 代理，运行时把子代理的私有权限规则叠合并至基础规则集末尾。',
      codeExcerpt: `// packages/core/src/agent.ts 权限叠加合并
const effectiveRules = PermissionNext.merge(
  globalPermission,
  agentConfig.permission // 子代理通常将 edit / bash 设为 deny
);
const subagentModel = agentConfig.model ?? parentSession.model;`,
    },
    {
      subsystem: 'tools',
      subsystemLabel: '工具链与总线实现',
      sourceFiles: 'packages/core/src/bus.ts · tool.ts · packages/schema/src/lsp-event.ts',
      coreSymbols: 'Bus.define / Bus.publish · Tool.define · LSPClient diagnostics',
      mechanism:
        '所有状态变更（file.edited、message.part.updated、permission.asked）通过 Zod 校验的 Bus.define 强类型事件总线广播；Tool.define 用 Zod 描述入参并统一注入 AbortSignal 与 ask() 审批句柄；lsp/index.ts 自动拉起对应语言的 Language Server，向模型提供代码定义跳转、引用查找与实时编译错误诊断。',
      codeExcerpt: `// packages/opencode/src/bus/index.ts & tool/registry.ts
export const Event = {
  Updated: Bus.define("message.part.updated", z.object({ part: PartSchema })),
};
export const EditTool = Tool.define("edit", {
  parameters: z.object({ filePath: z.string(), oldString: z.string(), newString: z.string() }),
  async execute(args, ctx) { /* 执行精确替换并触发 LSP diagnostics */ }
});`,
    },
  ],
  dsh: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱隔离实现',
      sourceFiles: 'packages/sandbox/sandbox/ · packages/sandbox/sandbox-local/',
      coreSymbols: 'ctx.sandbox.confine · bwrap / Landlock / sandbox-exec · SANDBOX_UNAVAILABLE',
      mechanism:
        'dsh 在 Cordis 容器中定义了抽象服务契约 ctx.sandbox.confine(argv, policy)。本地实现包 @deepseek-ai/dsh-sandbox-local 按操作系统分发：Linux 优先组合 Bubblewrap（bwrap）命名空间挂载与 Landlock 内核文件权限规则，macOS 拼装 Seatbelt（sandbox-exec -p）策略描述文件，Windows 调用 dsh-sandbox-windows-acl 受限令牌。若策略要求隔离而宿主机缺少对应后端，严格 Fail-Closed 抛出 SANDBOX_UNAVAILABLE 错误拒绝裸跑。',
      codeExcerpt: `// packages/sandbox/sandbox-local/ 抽象实现逻辑
async confine(argv: string[], policy: SandboxPolicy) {
  if (policy.mode === "danger-full-access") return { executable: argv[0], args: argv.slice(1) };
  if (process.platform === "linux") {
    if (!hasBwrapOrLandlock()) throw new Error("SANDBOX_UNAVAILABLE");
    return wrapWithBwrapLandlock(argv, policy.writableRoots);
  }
  if (process.platform === "darwin") return wrapWithSeatbeltProfile(argv, policy);
  throw new Error("SANDBOX_UNAVAILABLE");
}`,
    },
    {
      subsystem: 'permissions',
      subsystemLabel: '权限与熔断实现',
      sourceFiles: 'packages/core/ · packages/interaction/permission-presets/',
      coreSymbols: 'Cordis Middleware Pipeline · Empty-Chair Auto-Deny',
      mechanism:
        '所有工具执行均经过 Cordis 注册的前置策略拦截管道，评估返回 allow / ask / deny。核心采用“Empty-Chair（空椅子）”安全原则：当规则命中 ask 时尝试调用注入的审批 UI 服务；如果处于无人头守护或子代理场景（未注册审批交互服务），管道直接判定为 deny，并把具体策略拒绝文本写入 tool_result 返回给 LLM 引导其更换方案。',
      codeExcerpt: `// Empty-Chair 权限拦截管道原理
const decision = await ctx.permissions.evaluate(toolCall);
if (decision === "ask") {
  if (!ctx.approvalUi) {
    return { isError: true, content: "DENIED: 当前无交互审批界面，请改用只读命令。" };
  }
  const approved = await ctx.approvalUi.confirm(toolCall);
  if (!approved) return { isError: true, content: "DENIED: 用户拒绝该操作。" };
}`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '调度与并发实现',
      sourceFiles: 'packages/schedule/ · packages/jobs/tool-jobs/',
      coreSymbols: '@deepseek-ai/dsh-schedule · Event Projection Fold · dsh-tool-jobs',
      mechanism:
        '区别于外挂系统 Crontab，dsh-schedule 将定时指令（after / at / every）作为一等公民事件写入会话不可变日志，启动或恢复会话时通过投影折叠函数（Event Fold）重建当前活跃定时器与触发时间戳，到期后直接向目标会话循环注入唤醒指令或派生新会话执行。',
      codeExcerpt: `// packages/schedule/ 事件投影重建调度表
function foldScheduleState(events: SessionEvent[]) {
  const jobs = new Map<string, ScheduledJob>();
  for (const ev of events) {
    if (ev.type === "schedule.registered") jobs.set(ev.jobId, ev.payload);
    if (ev.type === "schedule.cancelled" || ev.type === "schedule.fired") jobs.delete(ev.jobId);
  }
  return jobs;
}`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '记忆与压缩实现',
      sourceFiles: 'packages/session/ · packages/session-query/session-query-sqlite/ · packages/compaction/',
      coreSymbols: 'Append-Only Trajectory · Static KV Partition · ctx.storageDomain.open',
      mechanism:
        '会话层将完整交互作为不可变 Event-Sourced Trajectory 落盘，并通过 dsh-session-query-sqlite 建立只读投影索引供回放与分叉；提示词组装器将 System Prompt 固定置于静态分区，而把日期、Git 状态等动态信息后置至用户消息区以保护 Provider 端 KV Cache。长期记忆与压缩插件通过 ctx.storageDomain.open 持久化记忆条目的同时，在 agent/pre-step 钩子中执行 Zod Schema 验证、TTL 清理与 Jaccard 相似合并。',
      codeExcerpt: `// dsh-agent-memory agent/pre-step 钩子治理流水线
ctx.on("agent/pre-step", async (stepCtx) => {
  const domain = await ctx.storageDomain.open("agent-memory");
  const validItems = (await domain.list())
    .map((raw) => MemoryRecordSchema.parse(raw))
    .filter((item) => !item.expiresAt || item.expiresAt > Date.now());
  const recalled = traverseGraphWithDepth(validItems, stepCtx.query, { maxDepth: 2 });
  stepCtx.injectDynamicContext(deduplicateByJaccard(recalled, 0.85));
});`,
    },
    {
      subsystem: 'multiagent',
      subsystemLabel: '多智能体协作实现',
      sourceFiles: 'packages/subagent/ · packages/subagent/subagent-dsh-sdk/ · packages/subagent/subagent-claude-code/',
      coreSymbols: '@deepseek-ai/dsh-subagent · maxActiveSubagents · maxDepth',
      mechanism:
        'dsh-subagent 在 Cordis 中注册 subagent、send_message、interrupt_agent、list_agents 与 report 五个协作原语，并维护带 maxActiveSubagents 并发槽位与递归 maxDepth 计数器的准入池。具体运行时后端通过适配器可插拔：既可由 subagent-dsh-sdk 拉起隔离的 dsh 子进程，也可通过 subagent-claude-code / codex 将子任务路由给外部异构 Agent。',
      codeExcerpt: `// packages/subagent/ 准入控制与递归深度校验
async function spawnSubagent(input: SpawnParams, currentDepth: number) {
  if (currentDepth >= config.maxDepth) throw new Error("MAX_SUBAGENT_DEPTH_EXCEEDED");
  await admissionPool.acquire(config.maxActiveSubagents);
  const handle = await backendProvider.spawn({ ...input, depth: currentDepth + 1 });
  registry.set(handle.id, handle);
  return { agentId: handle.id };
}`,
    },
    {
      subsystem: 'tools',
      subsystemLabel: '工具链与总线实现',
      sourceFiles: 'packages/core/ · packages/core/tools/',
      coreSymbols: 'Cordis ctx.inject · Profile / Bundle 分层补丁',
      mechanism:
        '基于具备时空可组合性的 Cordis 微内核，每个工具、模型适配器、PTY 伪终端和 UI 均是独立插件，通过 ctx.inject([...deps], apply) 声明依赖并借助可逆副作用（ctx.effect）支持运行时热卸载；企业定制时通过 Profile / Bundle 补丁表声明覆盖目标插件配置或替换子模块，无需 Fork 主仓库代码。',
      codeExcerpt: `// Cordis 依赖注入与插件生命周期封装
export const name = "tool-ripgrep";
export const inject = ["sandbox", "toolRegistry"];
export function apply(ctx: Context) {
  ctx.effect(() => {
    const unregister = ctx.toolRegistry.register(ripgrepToolDef);
    return () => unregister(); // 卸载插件时自动清理工具注册
  });
}`,
    },
  ],
  pi: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱隔离实现',
      sourceFiles: 'packages/coding-agent/src/core/tools/bash.ts · OpenClaw Sandbox Wrapper',
      coreSymbols: 'child_process.spawn · OpenClaw sandbox.mode: "non-main"',
      mechanism:
        'Pi 内核秉持零抽象摩擦哲学，packages/coding-agent/src/core/tools/bash.ts 直接通过 Node child_process.spawn 在宿主机工作目录执行命令，不内嵌 Docker 或 Landlock。当 Pi 作为内核嵌入多渠道常驻外壳 OpenClaw 时，由 OpenClaw 的沙箱包装层截获非主会话（sandbox.mode: "non-main"）并改写执行器进 Docker / gVisor 容器。',
      codeExcerpt: `// packages/coding-agent/src/core/tools/bash.ts (内核直跑)
const child = spawn(shell, ["-c", command], { cwd: resolvedCwd, env: process.env });
// 若在 OpenClaw 外壳中运行，外层通过 CustomTool / extension hook 改写为容器内执行：
// docker exec -i openclaw-sandbox-<sessionId> sh -c <command>`,
    },
    {
      subsystem: 'permissions',
      subsystemLabel: '权限与熔断实现',
      sourceFiles: 'packages/coding-agent/src/core/extensions/runner.ts',
      coreSymbols: 'pi.on("tool_call") · ExtensionRunner.emitToolCall · OpenClaw 8 层策略',
      mechanism:
        'Pi 内核刻意删除了交互式 Y/N 阻塞弹窗以消除工程师操作中断；安全管控完全下放到轻量 TypeScript 扩展机制中。ExtensionRunner 在每次执行工具前异步触发 "tool_call" 钩子，任一扩展返回 { block: true, reason } 即可直接阻断工具执行并将 reason 作为错误结果回传给 LLM。',
      codeExcerpt: `// packages/coding-agent/src/core/extensions/runner.ts 拦截路径
const hookRes = await extensionRunner.emit({ type: "tool_call", toolName, input });
if (hookRes?.block) {
  return {
    content: [{ type: "text", text: \`Blocked by extension: \${hookRes.reason}\` }],
    isError: true,
  };
}`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '调度与并发实现',
      sourceFiles: 'packages/agent/src/agent-loop.ts',
      coreSymbols: 'agentLoop · runLoop · executeToolCalls · getSteeringMessages / getFollowUpMessages',
      mechanism:
        'pi-agent-core/src/agent-loop.ts 采用极其精炼的双层循环（核心代码不足 700 行）：外层循环控制整个轮次结束前是否通过 getFollowUpMessages() 排空顺序追加消息；内层循环在 executeToolCalls 遍历当前工具批次时，每执行完一个工具立即调用 getSteeringMessages()，一旦发现用户敲 Enter 注入的纠偏指令，立即终止循环并把其余未跑的工具全部标记为 "Skipped due to queued user message."。',
      codeExcerpt: `// packages/agent/src/agent-loop.ts 双队列调度核心骨架
while (true) { // Outer loop: drains followUpMessages after agent would otherwise stop
  while (hasMoreToolCalls || pendingMessages.length > 0) { // Inner loop: turns & steering
    const assistantMsg = await streamAssistantResponse(context, config);
    const { toolResults, steering } = await executeToolCalls(assistantMsg.toolCalls, config);
    // executeToolCalls 内部每执行完一个工具即检查 config.getSteeringMessages():
    // if (queued.length) { skipRemainingTools("Skipped due to queued user message."); break; }
    pendingMessages = steering ?? (await config.getSteeringMessages?.()) ?? [];
  }
  const followUps = (await config.getFollowUpMessages?.()) ?? [];
  if (followUps.length === 0) break;
  pendingMessages = followUps;
}`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '记忆与压缩实现',
      sourceFiles: 'packages/coding-agent/src/core/session-manager.ts · compaction/compaction.ts',
      coreSymbols: 'SessionManager · leafId · parentId JSONL DAG · branchSummary · session_before_compact',
      mechanism:
        'SessionManager 将所有对话消息、工具记录、分支摘要与压缩事件作为只追加节点写入本地 .jsonl 文件，每条 SessionEntry 携带唯一 id 与 parentId 形成有向无环图（DAG），并通过指针 leafId 标识当前活跃分支末端。执行 /tree 或 branch(entryId) 仅需移动 leafId 并沿 parentId 向上回溯 getBranch() 投影当前上下文；切换分支时触发 branchSummary，超窗时触发 compaction.ts 及 session_before_compact 扩展钩子。',
      codeExcerpt: `// packages/coding-agent/src/core/session-manager.ts DAG 投影逻辑
export interface SessionEntry { id: string; parentId: string | null; type: string; data: unknown; }
getBranch(fromId = this.leafId): SessionEntry[] {
  const path: SessionEntry[] = [];
  let cursor = this.byId.get(fromId);
  while (cursor) { path.push(cursor); cursor = cursor.parentId ? this.byId.get(cursor.parentId) : undefined; }
  return path.reverse();
}`,
    },
    {
      subsystem: 'multiagent',
      subsystemLabel: '多智能体协作实现',
      sourceFiles: 'packages/coding-agent/src/modes/rpc/ · OpenClaw Subagent Registry',
      coreSymbols: 'RPC JSON-Line stdin/stdout · pi-ai 4 Wire Protocols',
      mechanism:
        'Pi 本体刻意不在 core 中内置多智能体调度，防止隐藏子代理黑盒导致上下文与成本失控；需要嵌入多智能体系统时，一方面可通过 RPC 模式（stdin/stdout JSON-line 协议）被外部控制器（如 OpenClaw 的 Subagent Registry 与 ACP 网关）无头拉起多个隔离实例，另一方面也可在扩展内注册自定义工具调用 agentLoop()。',
      codeExcerpt: `// RPC 模式无头进程控制协议示意 (stdin -> stdout event stream)
// 父编排器写入 stdin: {"type":"prompt","message":"Analyze auth.ts"}
// Pi 子进程流式输出 stdout: {"type":"message_update",...} {"type":"agent_end",...}`,
    },
    {
      subsystem: 'tools',
      subsystemLabel: '工具链与总线实现',
      sourceFiles: 'packages/coding-agent/src/core/tools/ · packages/ai/src/',
      coreSymbols: 'read / write / edit / bash · pi-ai streamSimple · SKILL.md Progressive Disclosure',
      mechanism:
        'pi-coding-agent 仅注册 read、write、edit、bash 四个原子工具，刻意省去单独的 grep/glob 工具而交由 bash + ripgrep 处理；复杂领域指令不预先塞入 System Prompt，而是只注入 SKILL.md 的简短摘要，待模型需要时用 read 工具按需读取完整技能文档。底层 pi-ai 包围绕 OpenAI Completions/Responses、Anthropic Messages 与 Google Gemini 四条线协议统一流式输出与 Thinking Blocks。',
      codeExcerpt: `// 极简四原子工具注册表 + 渐进式 SKILL.md 发现
const builtinTools = [readTool, writeTool, editTool, bashTool];
// System prompt 仅包含 <available_skills> 名称与路径索引（<1k tokens），
// 触发特定工作流时模型自行调用 read(path=".../SKILL.md") 加载完整规范`,
    },
  ],
  openhands: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱隔离实现',
      sourceFiles: 'openhands-workspace/ · openhands-sdk/openhands/sdk/workspace/remote/',
      coreSymbols: 'DockerWorkspace · RemoteWorkspace · ActionExecutionServer',
      mechanism:
        'OpenHands 将运行环境抽象为独立的 Workspace 客户端与运行在容器内部的 ActionExecutionServer（HTTP/WebSocket 守护进程）。Agent 在宿主机或控制平面生成的每一条 Bash 或文件操作 Action，都经序列化通过 REST/WS 发送到隔离 Docker 容器或云端 Modal/K8s MicroVM 内的服务端执行，并配合 network_isolation 开关隔离外网请求。',
      codeExcerpt: `// openhands-workspace Docker/Remote 执行边界示意
class DockerWorkspace(BaseWorkspace):
    def execute_action(self, action: Action) -> Observation:
        # 通过容器端口映射向沙箱内部 ActionExecutionServer 发送序列化指令
        resp = self.http_client.post(f"{self.server_url}/execute_action", json=action.model_dump())
        return Observation.model_validate(resp.json())`,
    },
    {
      subsystem: 'permissions',
      subsystemLabel: '权限与熔断实现',
      sourceFiles: 'openhands-sdk/openhands/sdk/security/analyzer.py · openhands-sdk/openhands/sdk/security/confirmation_policy.py',
      coreSymbols: 'SecurityAnalyzer · SecurityRisk (LOW/MEDIUM/HIGH) · ConfirmRisky',
      mechanism:
        '在 V1 SDK 中，Conversation 循环在调度待执行的 Tool Action 前先调用 SecurityAnalyzer.security_risk(action) 进行静态或 LLM 风险评估，打上 LOW / MEDIUM / HIGH / UNKNOWN 标签；随后交由 ConfirmationPolicy（如 ConfirmRisky(threshold=HIGH)）判断是否命中拦截阈值，一旦命中立即把会话状态机置为 WAITING_FOR_CONFIRMATION 挂起等待人工放行。',
      codeExcerpt: `# openhands-sdk/openhands/sdk/security/confirmation_policy.py
risk = self.security_analyzer.security_risk(action)
if self.confirmation_policy.should_confirm(risk):
    self.state.execution_status = ConversationExecutionStatus.WAITING_FOR_CONFIRMATION
    return  # 挂起等待人工 approve / reject 回调`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '调度与并发实现',
      sourceFiles: 'openhands-sdk/openhands/sdk/conversation/ · openhands-sdk/openhands/sdk/event/',
      coreSymbols: 'Conversation.run() · EventStream · Stagnation / MaxIterations Guard',
      mechanism:
        'Conversation 类围绕不可变 EventStream 运行主状态机循环：每次迭代从 EventStream 切片视图构造 Prompt 请求模型，产出的 ActionEvent 写入流并分派给工具/沙箱执行，返回的 ObservationEvent 再次追加进流并通知所有订阅者（UI/WebSocket/日志器）。服务端层通过分布式沙箱池调度数百个并发 SWE 任务。',
      codeExcerpt: `# openhands-sdk/openhands/sdk/conversation/ 核心迭代步
while not self.is_finished():
    view = View.from_events(self.state.events)
    if self.condenser.should_condense(view):
        self.state.events.append(self.condenser.condense(view))
    action_event = self.agent.step(view)
    observation = self.workspace.execute(action_event)
    self.state.events.append(observation)`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '记忆与压缩实现',
      sourceFiles: 'openhands-sdk/openhands/sdk/context/condenser/llm_summarizing_condenser.py',
      coreSymbols: 'LLMSummarizingCondenser · Condensation Event · keep_first · MEMORY.md',
      mechanism:
        'LLMSummarizingCondenser 并不物理删除 EventStream 中的历史记录，而是计算窗口超限后保留前 keep_first 条初始任务目标与近期事件，调用摘要模型生成摘要并向 EventStream 追加一条携带 forgotten_event_ids 与 summary 的 Condensation 事件；后续 View 视图生成器自动过滤被遗忘事件并替换为该摘要。长期记忆则通过 load_memory=True 注入用户级与项目级 MEMORY.md。',
      codeExcerpt: `# openhands-sdk/openhands/sdk/context/condenser/llm_summarizing_condenser.py
class LLMSummarizingCondenser(Condenser):
    def condense(self, view: View) -> Condensation:
        head = view.events[:self.keep_first]
        to_forget = view.events[self.keep_first : -self.keep_recent]
        summary_text = self.llm.summarize(to_forget)
        return Condensation(forgotten_event_ids=[e.id for e in to_forget], summary=summary_text)`,
    },
    {
      subsystem: 'multiagent',
      subsystemLabel: '多智能体协作实现',
      sourceFiles: 'openhands-sdk/openhands/sdk/subagent/ · openhands-sdk/openhands/sdk/agent/',
      coreSymbols: 'AgentDelegateAction · CodeActAgent · BrowsingAgent',
      mechanism:
        '主智能体（如 CodeActAgent）通过发出 AgentDelegateAction（指定目标代理名与子任务参数）在共享或嵌套的 Workspace 上下文里拉起专职子智能体（如负责操作 Playwright 无头浏览器的 BrowsingAgent 或测试验证代理），子代理完成后将 AgentDelegateObservation 回填进父 EventStream。',
      codeExcerpt: `# AgentDelegateAction 跨角色委派协议
action = AgentDelegateAction(
    agent="BrowsingAgent",
    inputs={"task": "打开 http://localhost:3000 检查登录页控制台报错"}
)`,
    },
    {
      subsystem: 'tools',
      subsystemLabel: '工具链与总线实现',
      sourceFiles: 'openhands-sdk/openhands/sdk/tool/ · openhands-sdk/openhands/sdk/mcp/',
      coreSymbols: 'ToolDefinition · Action / Observation Pydantic Schema · MCPClient',
      mechanism:
        '所有工具（Bash、FileEditor、Browser、MCP 工具）均基于强类型 Pydantic Action/Observation 模型契约定义，天然支持序列化跨网络传输到容器内的 ActionExecutionServer 执行，并通过 FastMCP 客户端统一映射外部 MCP 工具Schema。',
      codeExcerpt: `# openhands/sdk/tool/ 契约定义范式
class BashAction(Action):
    command: str
    timeout: int = 60
class BashObservation(Observation):
    exit_code: int
    stdout: str`,
    },
  ],
  goose: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱隔离实现',
      sourceFiles: 'crates/goose/src/agents/extension_manager/mod.rs',
      coreSymbols: 'tokio::process::Command · RMCP Stdio Child Process',
      mechanism:
        'Goose 由 Rust 内核 oi-kit 驱动，设计定位为本地桌面与 CLI 高性能助手，内置 Developer 扩展及外部 stdio MCP 服务器直接通过 tokio::process::Command 在宿主机工作目录拉起运行，无内核级 Landlock/容器包装；企业或高危场景需外部用 Nix Flakes 或 DevContainer 运行整个 Goose 实例。',
      codeExcerpt: `// crates/goose/src/agents/extension_manager/mod.rs
let transport = TokioChildProcess::new(
    Command::new(&cmd).args(&args).current_dir(&working_dir)
)?;
let client = ().serve(transport).await?;`,
    },
    {
      subsystem: 'permissions',
      subsystemLabel: '权限与熔断实现',
      sourceFiles: 'crates/goose/src/tool_inspection.rs · permission/',
      coreSymbols: 'ToolInspector Trait · ToolInspectionManager · Allow / Deny / RequireApproval',
      mechanism:
        'crates/goose/src/tool_inspection.rs 定义了异步 ToolInspector trait 与 ToolInspectionManager 编排链：在模型返回工具调用请求后，检查器按当前权限模式（Autonomous / Smart Approve / Manual）及逐工具权限表（Always Allow / Ask Before / Never Allow）并行或顺序审查，返回 InspectionResult（Allow、Deny 或触发前端弹窗等待用户决策的 RequireApproval）。',
      codeExcerpt: `// crates/goose/src/tool_inspection.rs 检查器架构
#[async_trait]
pub trait ToolInspector: Send + Sync {
    async fn inspect(&self, tool_requests: &[ToolRequest], messages: &[Message]) -> Vec<InspectionResult>;
}
// InspectionAction::Allow | InspectionAction::Deny | InspectionAction::RequireApproval`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '调度与并发实现',
      sourceFiles: 'crates/goose/src/recipe/mod.rs · template_recipe.rs · validate_recipe.rs',
      coreSymbols: 'Recipe / SubRecipe · minijinja Template Rendering · Tokio Async Join',
      mechanism:
        'Goose 通过 crates/goose/src/recipe/ 将可复用工作流声明为 YAML Recipe 与 SubRecipe；template_recipe.rs 借助 minijinja 模板引擎渲染变量参数、扩展列表与系统指令；运行时依托 Rust Tokio 异步运行时并发驱动多个 MCP 工具调用，支持 headless CLI（goose run --recipe）无缝嵌入 CI/Cron。',
      codeExcerpt: `// crates/goose/src/recipe/template_recipe.rs 渲染管线
pub fn render_recipe_content(raw_yaml: &str, params: HashMap<String, String>) -> Result<Recipe> {
    let env = minijinja::Environment::new();
    let rendered = env.render_str(raw_yaml, params)?;
    let recipe: Recipe = serde_yaml::from_str(&rendered)?;
    validate_recipe(&recipe)?;
    Ok(recipe)
}`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '记忆与压缩实现',
      sourceFiles: 'crates/goose/src/context_mgmt/mod.rs · crates/oi-kit-provider-types/src/conversation/message.rs',
      coreSymbols: 'Conversation · oi-kit compact_messages · Builtin Memory MCP',
      mechanism:
        'crates/oi-kit-provider-types/src/conversation/ 维护强类型 Message 序列与 Token 计数预算；当 crates/goose/src/context_mgmt/mod.rs 检测到上下文接近阈值时，调用 oi-kit 压缩管线将早期工具输出与对话轮次压缩为紧凑摘要消息；长期跨会话记忆则完全统一抽象为内置的 Memory MCP 扩展，由本地文件/SQLite 读写持久化。',
      codeExcerpt: `// crates/goose/src/context_mgmt/mod.rs 上下文超限自动压缩判断
if self.token_usage_ratio(&conversation) > COMPACTION_THRESHOLD {
    conversation = compact_messages(&self.provider, &conversation).await?;
}`,
    },
    {
      subsystem: 'multiagent',
      subsystemLabel: '多智能体协作实现',
      sourceFiles: 'crates/goose/src/agents/state_machine/ · agents/subagent_handler.rs · recipe/mod.rs',
      coreSymbols: 'SubRecipe · Subagents MCP Extension · ACP Protocol',
      mechanism:
        '一方面在 Recipe 层面支持嵌套 SubRecipe（为子任务分配独立的指令、模型与受限 MCP 扩展列表）以及通过 Subagents MCP 工具动态派生隔离会话；另一方面在网络协议层实现开放的 ACP（Agent Client Protocol），让 Goose 能作为标准客户端或节点与外部异构代理网格通信。',
      codeExcerpt: `// crates/goose/src/recipe/mod.rs SubRecipe 隔离结构
pub struct SubRecipe {
    pub name: String,
    pub path: String,
    pub values: Option<HashMap<String, Value>>,
    pub sequential_when_repeated: bool,
}`,
    },
    {
      subsystem: 'tools',
      subsystemLabel: '工具链与总线实现',
      sourceFiles: 'crates/goose/src/agents/extension_manager/mod.rs',
      coreSymbols: 'ExtensionManager · rmcp (Rust MCP SDK) · ExtensionConfig',
      mechanism:
        'Goose 几乎将全部工具能力统一沉淀到 MCP 协议层：ExtensionManager 基于官方 Rust MCP SDK（rmcp）统一管理内置扩展（developer、memory、computercontroller）与第三方 stdio / SSE / Streamable HTTP 服务器，负责工具列表聚合、命名空间前缀防冲突与并发路由。',
      codeExcerpt: `// crates/goose/src/agents/extension_manager.rs 工具调用路由
pub async fn dispatch_tool_call(&self, call: CallToolRequest) -> Result<CallToolResult> {
    let (ext_name, tool_name) = parse_prefixed_tool(&call.name)?;
    let client = self.clients.get(ext_name).ok_or(ExtensionError::NotFound)?;
    client.call_tool(CallToolRequestParam { name: tool_name, arguments: call.arguments }).await
}`,
    },
  ],
  langgraph: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱隔离实现',
      sourceFiles: 'libs/prebuilt/langgraph/prebuilt/tool_node.py（BYOE 解耦架构）',
      coreSymbols: 'ToolNode · 外部 E2B / Modal / Pyodide Tool 封装',
      mechanism:
        'LangGraph 作为纯状态图编排引擎不耦合任何代码执行环境（BYOE）。需要安全执行生成代码时，开发者将 E2B Sandbox、Modal 或 Docker SDK 封装成常规 Python @tool 节点注册进 ToolNode，由图状态驱动执行并回收结果。',
      codeExcerpt: `@tool
def run_python_in_sandbox(code: str) -> str:
    # 业务节点自行管理外部 MicroVM 生命周期
    with Sandbox() as sbx:
        execution = sbx.run_code(code)
        return execution.text`,
    },
    {
      subsystem: 'permissions',
      subsystemLabel: '权限与熔断实现',
      sourceFiles: 'libs/langgraph/langgraph/types.py · pregel/_loop.py',
      coreSymbols: 'interrupt(value) · GraphInterrupt 异常 · Command(resume=...) · recursion_limit',
      mechanism:
        'LangGraph 实现跨天级人工审批的核心机制异常精巧：当 Node 内执行到 interrupt(payload) 时，函数直接抛出内部控制流异常 GraphInterrupt；PregelLoop 在当前 Superstep 边界捕获该异常后，将完整状态、pending_writes 及中断载荷通过 BaseCheckpointSaver 持久化入库并终止当前进程。数天后外部系统传入 Command(resume=decision) 恢复时，PregelLoop 读取快照重放当前节点并把 decision 作为 interrupt() 的返回值继续运行。',
      codeExcerpt: `# libs/langgraph/langgraph/pregel/_loop.py & types.py 机制示意
def interrupt(value: Any) -> Any:
    # 若当前运行上下文已有 resume 注入值则返回，否则抛 GraphInterrupt 挂起
    if resume_val := get_resume_value_from_scratchpad():
        return resume_val
    raise GraphInterrupt((Interrupt(value=value),))`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '调度与并发实现',
      sourceFiles: 'libs/langgraph/langgraph/pregel/_loop.py · main.py · types.py',
      coreSymbols: 'PregelLoop (Plan -> Execute -> Update) · Send(node, arg)',
      mechanism:
        'Pregel 引擎按离散 Superstep 推进三阶段循环：① Plan：根据通道版本变更（channels_to_nodes）筛选本轮待激活节点与动态 Send() 任务；② Execute：通过线程池或 asyncio 并发执行所有就绪节点，各自写入独立暂存区（writes）；③ Update：屏障同步后经 State Reducer 原子归约更新全局状态并推进版本号，直到无待写通道或触及 recursion_limit。',
      codeExcerpt: `# libs/langgraph/langgraph/pregel/_loop.py 三阶段超步模型
while loop.tick(): # 1. Plan: 判定触发的节点 + Send() 动态扇出任务
    # 2. Execute: 并行执行本轮所有 tasks，收集各自写入
    await runner.execute(loop.tasks)
    # 3. Update: 原子应用 Reducer 更新 Channels 并持久化 Checkpoint
    loop.apply_writes()`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '记忆与压缩实现',
      sourceFiles: 'libs/checkpoint/langgraph/checkpoint/base/__init__.py · store/base/__init__.py',
      coreSymbols: 'BaseCheckpointSaver (put / put_writes / get_tuple) · BaseStore · RemoveMessage',
      mechanism:
        '短期线程状态由 BaseCheckpointSaver 按 (thread_id, checkpoint_ns, checkpoint_id) 链表落盘，每次 Superstep 生成唯一 checkpoint_id，天然支持读取任意历史快照并修改 State 派生时间旅行新分支。跨线程长期语义记忆交由独立的 BaseStore 接口管理，按 Tuple Namespace（如 (user_id, "preferences")）隔离存取并支持向量检索。',
      codeExcerpt: `# BaseCheckpointSaver & BaseStore 分层契约
tuple = checkpointer.get_tuple({"configurable": {"thread_id": "t1", "checkpoint_id": "ckpt_02"}})
# 跨线程语义记忆读取（Namespace 隔离）
memories = store.search(("user_42", "coding_style"), query="formatting preferences")`,
    },
    {
      subsystem: 'multiagent',
      subsystemLabel: '多智能体协作实现',
      sourceFiles: 'libs/langgraph/langgraph/graph/state.py · types.py',
      coreSymbols: 'StateGraph Subgraph · Command(goto=..., update=..., graph=Command.PARENT)',
      mechanism:
        '每个子智能体可以封装为拥有私有 State Schema 的独立编译子图（Subgraph）防止内部推理细节污染全局消息流；智能体之间的移交（Handoff）与 Supervisor 路由不再依赖脆弱的文本解析，而是直接从节点或工具返回 Command(goto="target_agent", update={...}) 精确切换控制权。',
      codeExcerpt: `# Command(goto=...) 实现显式 Handoff 移交
def transfer_to_reviewer(state: AgentState) -> Command[Literal["reviewer"]]:
    return Command(
        goto="reviewer",
        update={"draft_code": state["code"]},
        graph=Command.PARENT
    )`,
    },
    {
      subsystem: 'tools',
      subsystemLabel: '工具链与总线实现',
      sourceFiles: 'libs/prebuilt/langgraph/prebuilt/tool_node.py',
      coreSymbols: 'ToolNode · InjectedState / InjectedStore · langchain-mcp-adapters',
      mechanism:
        'ToolNode 接收模型输出的 tool_calls 数组，自动并发调度工具执行、通过 InjectedState/InjectedStore 向工具函数安全注入不可由模型伪造的后端状态与长期记忆句柄，并可选捕获异常转为 ToolMessage 交由模型自纠正。',
      codeExcerpt: `@tool
def update_user_note(note: str, store: Annotated[BaseStore, InjectedStore]) -> str:
    # 模型只需提供 note，store 句柄由 ToolNode 在服务端安全注入
    store.put(("user_notes",), "latest", {"text": note})
    return "saved"`,
    },
  ],
  crewai: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱隔离实现',
      sourceFiles: 'crewai-tools/crewai_tools/tools/code_interpreter_tool/code_interpreter_tool.py',
      coreSymbols: 'CodeInterpreterTool · docker.from_env() · SandboxPython',
      mechanism:
        'CrewAI 常规业务工具直接运行在宿主 Python 进程内；仅当 Agent 开启 allow_code_execution=True 时注入 CodeInterpreterTool。源码中当 unsafe_mode=False 时优先通过 Docker Python SDK（docker.from_env()）拉起或复用容器执行模型生成的脚本；无 Docker 时提供 SandboxPython AST/全局变量受限沙箱降级（禁止 os、sys、subprocess、exec 等）。',
      codeExcerpt: `# CodeInterpreterTool 容器隔离执行路径
if not self.unsafe_mode:
    client = docker.from_env()
    container = self._init_docker_container(client)
    res = container.exec_run(["python3", "-c", code])
    return res.output.decode()`,
    },
    {
      subsystem: 'permissions',
      subsystemLabel: '权限与熔断实现',
      sourceFiles: 'lib/crewai/src/crewai/task.py · lib/crewai/src/crewai/agent/core.py',
      coreSymbols: 'guardrail 校验循环 · guardrail_max_retries · human_input · max_iter / max_rpm',
      mechanism:
        'Task._execute_core 在 Agent 产出最终结果后执行挂载的 guardrail 校验函数（支持同步函数或 LLM 裁判）：若返回 (False, error_feedback)，框架自动拦截交付、把反馈注入上下文要求 Agent 重做，直至通过或达到 guardrail_max_retries；同时 Agent 内置 max_iter（单任务最大推理迭代）与 max_rpm（全局令牌桶限流）防死循环烧钱，human_input=True 则在最终返回前阻塞终端等待审阅意见。',
      codeExcerpt: `# lib/crewai/src/crewai/task.py guardrail 校验重做循环逻辑
for attempt in range(self.guardrail_max_retries + 1):
    passed, result_or_err = self._invoke_guardrail(task_output)
    if passed:
        return result_or_err
    task_output = agent.execute_task(self, context=f"Fix previous error: {result_or_err}")`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '调度与并发实现',
      sourceFiles: 'lib/crewai/src/crewai/crew.py · lib/crewai/src/crewai/flow/flow.py',
      coreSymbols: 'Process.sequential / hierarchical · async_execution · @start / @listen / @router',
      mechanism:
        'Crew.kickoff 按 Process.sequential 顺序推进或 Process.hierarchical 生成临时 Manager Agent 动态派单；标注 async_execution=True 的相邻 Task 通过线程池/Future 并发执行并在下游依赖节点 await 汇合。外层 Flow 引擎（flow.py）维护事件图监听器注册表，方法执行完按返回事件名触发所有 @listen/@router 匹配节点。',
      codeExcerpt: `# lib/crewai/src/crewai/flow/flow.py 事件路由注册与触发
class Flow(Generic[T]):
    @start()
    def fetch(self): ...
    @router(fetch)
    def branch(self, data):
        return "ok" if data.valid else "retry"`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '记忆与压缩实现',
      sourceFiles: 'lib/crewai/src/crewai/memory/ · flow/persistence/sqlite.py',
      coreSymbols: 'Memory.remember / recall · composite_score(semantic + recency + importance) · @persist',
      mechanism:
        '新版 CrewAI 统一 Memory 模块在 remember() 时由 LLM 自动分析文本语义域、分类标签与重要度权重；任务前由 contextual_memory 调用 recall() 结合“向量语义相似度 + 时间衰减 recency + 重要度 importance”复合排序召回上下文。Flows 则通过 @persist 装饰器在每次节点完成后将 Pydantic self.state 序列化存入 SQLiteFlowPersistence；respect_context_window=True 在超窗时触发自动摘要。',
      codeExcerpt: `# 复合评分召回与 Flows @persist 持久化机制
score = (
    semantic_weight * cosine_sim(query_vec, item.vec)
    + recency_weight * decay(now - item.created_at)
    + importance_weight * item.importance
)`,
    },
    {
      subsystem: 'multiagent',
      subsystemLabel: '多智能体协作实现',
      sourceFiles: 'lib/crewai/src/crewai/tools/agent_tools/ · lib/crewai/src/crewai/crew.py',
      coreSymbols: 'DelegateWorkTool · AskQuestionTool · allow_delegation=True',
      mechanism:
        '当 Agent 配置 allow_delegation=True 时，Crew 在组装阶段自动向该 Agent 的工具列表中注入 DelegateWorkTool（委派完整子任务给指定同事）和 AskQuestionTool（向指定同事提问获取信息），并把所有队友的 Role 与 Goal 拼入工具描述中供模型动态协作。',
      codeExcerpt: `# lib/crewai/src/crewai/crew.py 动态注入委派工具
if agent.allow_delegation:
    coworkers = [a for a in self.agents if a != agent]
    tools.extend([DelegateWorkTool(agents=coworkers), AskQuestionTool(agents=coworkers)])`,
    },
    {
      subsystem: 'tools',
      subsystemLabel: '工具链与总线实现',
      sourceFiles: 'lib/crewai/src/crewai/tools/base_tool.py · events/',
      coreSymbols: 'BaseTool (_run / args_schema) · crewai_event_bus · MCPServerAdapter',
      mechanism:
        '所有自定义工具继承 BaseTool 并以 Pydantic BaseModel 定义 args_schema，执行期由内部 CrewEventsBus（支持 OpenTelemetry Span 追踪）派发工具启停事件，并可通过 MCPServerAdapter 把外部 MCP 服务器工具一键转为 BaseTool 实例供 Agent 调用。',
      codeExcerpt: `class CustomSearchTool(BaseTool):
    name: str = "search_docs"
    args_schema: Type[BaseModel] = SearchInput
    def _run(self, query: str) -> str:
        return search_backend(query)`,
    },
  ],
  autogen: [
    {
      subsystem: 'sandbox',
      subsystemLabel: '沙箱隔离实现',
      sourceFiles: 'python/packages/autogen-ext/src/autogen_ext/code_executors/',
      coreSymbols: 'DockerCommandLineCodeExecutor · CodeExecutor.execute_code_blocks',
      mechanism:
        'AutoGen 将代码执行抽象为统一异步接口 CodeExecutor.execute_code_blocks(code_blocks, cancellation_token)。DockerCommandLineCodeExecutor 初始化时拉起绑定工作目录的持久化隔离容器，并在每次接收到模型生成的 Markdown 代码块时通过 container.exec_run 在容器内沙箱隔离运行，超时或被 Token 取消时主动清理子进程。',
      codeExcerpt: `# autogen_ext.code_executors.docker 核心执行契约
async def execute_code_blocks(self, code_blocks: Sequence[CodeBlock], cancellation_token: CancellationToken):
    # 将代码写入临时挂载脚本并在隔离 Docker 容器中执行
    exit_code, output = await self._run_command_in_container(["python3", script_path], cancellation_token)
    return CommandLineCodeResult(exit_code=exit_code, output=output)`,
    },
    {
      subsystem: 'permissions',
      subsystemLabel: '权限与熔断实现',
      sourceFiles: 'python/packages/autogen-agentchat/src/autogen_agentchat/conditions/',
      coreSymbols: 'TerminationCondition (| / & 组合子) · MaxMessageTermination · TokenUsageTermination',
      mechanism:
        'autogen_agentchat 将终止策略设计为可进行布尔代数运算的组合式类（重载 __or__ 与 __and__ 运算符生成 _OrTerminationCondition / _AndTerminationCondition）。Team 每流转一条新消息均异步评估 termination_condition(delta_messages)，一旦命中消息上限、Token 额度或特定终止词立即中断群聊循环；UserProxyAgent 则负责在人类介入轮次阻塞等待输入。',
      codeExcerpt: `# 组合式 TerminationCondition 运算符重载实现
class TerminationCondition(ABC):
    def __or__(self, other: "TerminationCondition") -> "TerminationCondition":
        return OrTerminationCondition(self, other)
# 用法: TextMentionTermination("APPROVE") | MaxMessageTermination(12) | TokenUsageTermination(50000)`,
    },
    {
      subsystem: 'scheduling',
      subsystemLabel: '调度与并发实现',
      sourceFiles: 'python/packages/autogen-core/src/autogen_core/_single_threaded_agent_runtime.py',
      coreSymbols: 'SingleThreadedAgentRuntime · _message_queue (asyncio.Queue) · SelectorGroupChatManager',
      mechanism:
        'Core 层实现了完整的 Actor 运行时：SingleThreadedAgentRuntime 维护异步 FIFO _message_queue，send_message / publish_message 将信封入队，后台调度协程按订阅关系（TypeSubscription）反射路由至目标 RoutedAgent 的 @message_handler 协程。AgentChat 层在此 Actor 模型上构建了 RoundRobin、LLM 选人的 SelectorGroupChat 与双账本重规划的 MagenticOneGroupChat。',
      codeExcerpt: `# autogen_core SingleThreadedAgentRuntime 消息派发核心
async def _process_next_message(self) -> None:
    envelope = await self._message_queue.get()
    recipient = await self._get_agent(envelope.recipient) # 惰性实例化并缓存 Actor
    response = await recipient.on_message(envelope.message, message_ctx)
    if envelope.future: envelope.future.set_result(response)`,
    },
    {
      subsystem: 'memory',
      subsystemLabel: '记忆与压缩实现',
      sourceFiles: 'autogen_core/model_context/ · autogen_agentchat/teams/_group_chat/_base_group_chat.py',
      coreSymbols: 'save_state() / load_state() · Buffered/HeadAndTailChatCompletionContext · Memory.query',
      mechanism:
        '每个 Agent 与 Team 均实现异步 save_state() / load_state() 方法：Team.save_state() 递归收集内部 Manager 账本状态与所有成员 Agent 的消息上下文打包为 JSON 字典；在 SingleThreadedAgentRuntime 中调用 runtime.save_state() 可一次性快照所有活跃 Actor。上下文裁剪由可插拔 ChatCompletionContext 实现，长期记忆遵循 Memory.update_context(model_context) 协议注入。',
      codeExcerpt: `# 递归聚合 Team 与所有成员状态快照
async def save_state(self) -> Mapping[str, Any]:
    return {
        "manager": await self._group_chat_manager.save_state(),
        "participants": {name: await p.save_state() for name, p in self._participants.items()},
    }`,
    },
    {
      subsystem: 'multiagent',
      subsystemLabel: '多智能体协作实现',
      sourceFiles: 'autogen_agentchat/teams/_group_chat/ · autogen_ext/runtimes/grpc/',
      coreSymbols: 'RoutedAgent · SelectorGroupChat · MagenticOneGroupChat · gRPC WorkerRuntime',
      mechanism:
        'Core 层通过 gRPC GrpcWorkerAgentRuntimeHost 支持 Python 与 .NET (C#) Agent 跨进程跨语言订阅同一主题总线协作；AgentChat 层的 SelectorGroupChatManager 在每轮结束后收集近期对话渲染候选发言者提示词，请求选人模型决策下一位参与者，而 MagenticOne 通过 TaskLedger + ProgressLedger 双账本检测停滞并动态重规划任务流。',
      codeExcerpt: `# SelectorGroupChatManager 动态选人核心
candidate_names = [p.name for p in self._participants]
next_speaker = await self._select_speaker(thread_messages, candidate_names)
await self.publish_message(GroupChatRequestPublish(), topic_id=TopicId(next_speaker, self._id.key))`,
    },
    {
      subsystem: 'tools',
      subsystemLabel: '工具链与总线实现',
      sourceFiles: 'autogen_core/tools/ · autogen_ext/tools/mcp/',
      coreSymbols: 'FunctionTool · McpWorkbench · OpenTelemetry Tracing',
      mechanism:
        'FunctionTool 自动从 Python 函数类型注解与 Docstring 提取 JSON Schema（支持 Pydantic 参数校验），McpWorkbench 管理与外部 MCP 服务器的会话并批量导出为标准工具列表；所有 Actor 投递、模型调用与工具执行原生接入 OpenTelemetry Span 追踪以供企业观测。',
      codeExcerpt: `# autogen_ext.tools.mcp 挂载外部 MCP 工具集
async with McpWorkbench(StdioServerParams(command="npx", args=["-y", "@modelcontextprotocol/server-filesystem"])) as wb:
    tools = await wb.list_tools()
    agent = AssistantAgent("coder", model_client=client, tools=tools)`,
    },
  ],
};

export function getCodeImplementations(frameworkId: string): CodeImplementationDetail[] {
  return CODE_IMPLEMENTATIONS[frameworkId] ?? [];
}
