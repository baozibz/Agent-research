import type { SubsystemImplementationKey } from './codeImplementations';

export type DiagramTone = 'default' | 'primary' | 'terracotta' | 'forest' | 'warn' | 'dark';
export type GroupTone = 'neutral' | 'blue' | 'terracotta' | 'forest';
export type BoxSide = 'left' | 'right' | 'top' | 'bottom';
export type EdgeRoute = 'straight' | 'ortho-hv' | 'ortho-vh' | 'curve-bottom' | 'curve-top';

export interface DiagramGroup {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: GroupTone;
}

export interface DiagramNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sublines?: string[];
  tone?: DiagramTone;
}

export interface DiagramEdge {
  from: string;
  to: string;
  fromSide?: BoxSide;
  toSide?: BoxSide;
  label?: string;
  dashed?: boolean;
  tone?: DiagramTone;
  route?: EdgeRoute;
  curveOffset?: number;
}

export interface DiagramSpec {
  id: string;
  title: string;
  caption: string;
  width: number;
  height: number;
  groups?: DiagramGroup[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export const SUBSYSTEM_DIAGRAMS: Record<SubsystemImplementationKey, DiagramSpec> = {
  sandbox: {
    id: 'subsystem-sandbox',
    title: '图 1：三大沙箱隔离架构执行路径对照图',
    caption: '对比“逻辑边界校验”、“OS 内核级 Fail-Closed 隔离”与“强容器 / MicroVM 远端隔离”的命令落点与安全兜底边界。',
    width: 960,
    height: 360,
    groups: [
      { id: 'g-lane-a', label: '路径 A：宿主直跑 / 逻辑路径边界（OpenCode / Pi / Goose）', x: 16, y: 12, w: 928, h: 92, tone: 'neutral' },
      { id: 'g-lane-b', label: '路径 B：OS 内核级原生 Fail-Closed（DeepSeek Harness / dsh）', x: 16, y: 116, w: 928, h: 120, tone: 'blue' },
      { id: 'g-lane-c', label: '路径 C：强容器 / MicroVM 物理隔离（OpenHands / AutoGen / OpenClaw）', x: 16, y: 248, w: 928, h: 96, tone: 'forest' },
    ],
    nodes: [
      { id: 'a1', x: 32, y: 38, w: 196, h: 54, title: '模型发起 Bash/Write 调用', sublines: ['OpenCode / Pi / Goose'], tone: 'default' },
      { id: 'a2', x: 282, y: 38, w: 220, h: 54, title: 'AST 解析与路径白名单校验', sublines: ['tree-sitter / external_directory'], tone: 'terracotta' },
      { id: 'a3', x: 556, y: 38, w: 184, h: 54, title: 'Bun / Tokio / Node 子进程', sublines: ['直接在宿主机工作区执行'], tone: 'default' },
      { id: 'a4', x: 786, y: 38, w: 142, h: 54, title: '外置容器包装', sublines: ['Docker / Worktree'], tone: 'warn' },

      { id: 'b1', x: 32, y: 142, w: 196, h: 56, title: 'ctx.sandbox.confine()', sublines: ['Cordis 统一沙箱契约入口'], tone: 'primary' },
      { id: 'b2', x: 282, y: 142, w: 220, h: 56, title: 'OS 原生沙箱内核分发', sublines: ['Linux Landlock/bwrap · macOS Seatbelt'], tone: 'primary' },
      { id: 'b3', x: 556, y: 142, w: 184, h: 56, title: '受限读写根目录执行', sublines: ['仅 writableRoots 可写'], tone: 'forest' },
      { id: 'b4', x: 786, y: 142, w: 142, h: 56, title: 'Fail-Closed 拒跑', sublines: ['SANDBOX_UNAVAILABLE'], tone: 'warn' },

      { id: 'c1', x: 32, y: 274, w: 174, h: 56, title: '宿主 SDK / 编排控制面', sublines: ['OpenHands / AutoGen 进程'], tone: 'default' },
      { id: 'c2', x: 280, y: 274, w: 196, h: 56, title: 'Workspace 网络边界', sublines: ['HTTP / WS / 端口映射'], tone: 'forest' },
      { id: 'c3', x: 552, y: 274, w: 174, h: 56, title: 'ActionExecutionServer', sublines: ['Docker / K8s MicroVM'], tone: 'dark' },
      { id: 'c4', x: 794, y: 274, w: 136, h: 56, title: '无宿主机凭证暴露', sublines: ['高危命令物理兜底'], tone: 'forest' },
    ],
    edges: [
      { from: 'a1', to: 'a2', fromSide: 'right', toSide: 'left', label: '校验路径' },
      { from: 'a2', to: 'a3', fromSide: 'right', toSide: 'left', label: '放行' },
      { from: 'a3', to: 'a4', fromSide: 'right', toSide: 'left', label: '生产建议', dashed: true, tone: 'warn' },

      { from: 'b1', to: 'b2', fromSide: 'right', toSide: 'left', label: '匹配策略', tone: 'primary' },
      { from: 'b2', to: 'b3', fromSide: 'right', toSide: 'left', label: '后端就绪', tone: 'forest' },
      { from: 'b2', to: 'b4', fromSide: 'bottom', toSide: 'bottom', label: '缺失后端直拒', dashed: true, tone: 'warn', route: 'curve-bottom', curveOffset: 24 },

      { from: 'c1', to: 'c2', fromSide: 'right', toSide: 'left', label: '下发指令', tone: 'forest' },
      { from: 'c2', to: 'c3', fromSide: 'right', toSide: 'left', label: '隔离执行', tone: 'forest' },
      { from: 'c3', to: 'c4', fromSide: 'right', toSide: 'left', label: '返回结果', tone: 'forest' },
    ],
  },

  permissions: {
    id: 'subsystem-permissions',
    title: '图 2：统一权限拦截、挂起审批与防死循环熔断流程图',
    caption: '呈现工具意图从规则引擎匹配、人工确认（含 dsh 无 UI 空椅子规则与 LangGraph 跨天中断）到重复调用熔断的闭环控制流。',
    width: 960,
    height: 326,
    groups: [
      { id: 'g-perm-mid', label: '静态规则与风险评估层', x: 222, y: 16, w: 230, h: 294, tone: 'blue' },
      { id: 'g-perm-right', label: '三态处置出口与挂起恢复', x: 486, y: 16, w: 454, h: 294, tone: 'neutral' },
    ],
    nodes: [
      { id: 'p-start', x: 20, y: 98, w: 166, h: 64, title: '1. 模型输出 ToolCall', sublines: ['携带工具名 + JSON 参数'], tone: 'dark' },
      { id: 'p-loop', x: 242, y: 236, w: 190, h: 56, title: '循环 / 步数熔断器', sublines: ['doom_loop(3次) / max_iter'], tone: 'warn' },

      { id: 'p-eval', x: 242, y: 94, w: 190, h: 72, title: '2. 权限与风控评估', sublines: ['OpenCode Wildcard · Goose', 'OpenHands SecurityAnalyzer'], tone: 'primary' },

      { id: 'p-allow', x: 512, y: 40, w: 190, h: 52, title: 'Allow：直接放行执行', sublines: ['低风险只读或已授权前缀'], tone: 'forest' },
      { id: 'p-ask', x: 512, y: 114, w: 190, h: 56, title: 'Ask：挂起等待审批', sublines: ['HIGH 风险 / 越界写操作'], tone: 'terracotta' },
      { id: 'p-deny', x: 512, y: 194, w: 190, h: 52, title: 'Deny：拦截并返回原因', sublines: ['阻断破坏指令注入错误提示'], tone: 'warn' },

      { id: 'p-exec', x: 742, y: 40, w: 182, h: 52, title: '执行工具写回观察值', sublines: ['ToolResult 回填上下文'], tone: 'forest' },
      { id: 'p-chair', x: 742, y: 114, w: 182, h: 56, title: '无 UI 空椅子 / 图中断', sublines: ['dsh 自动拒绝 · LangGraph 落盘'], tone: 'primary' },
      { id: 'p-self', x: 742, y: 194, w: 182, h: 52, title: '模型自纠正重试', sublines: ['按拒收原因改用安全方案'], tone: 'default' },
    ],
    edges: [
      { from: 'p-start', to: 'p-eval', fromSide: 'right', toSide: 'left', label: '签名检查', tone: 'primary' },
      { from: 'p-start', to: 'p-loop', fromSide: 'bottom', toSide: 'left', label: '连续相同调用', dashed: true, tone: 'warn', route: 'ortho-vh' },
      { from: 'p-loop', to: 'p-eval', fromSide: 'top', toSide: 'bottom', label: '强制触发 ask', dashed: true, tone: 'warn' },

      { from: 'p-eval', to: 'p-allow', fromSide: 'right', toSide: 'left', label: 'allow', tone: 'forest', route: 'ortho-hv' },
      { from: 'p-eval', to: 'p-ask', fromSide: 'right', toSide: 'left', label: 'ask', tone: 'terracotta' },
      { from: 'p-eval', to: 'p-deny', fromSide: 'right', toSide: 'left', label: 'deny', tone: 'warn', route: 'ortho-hv' },

      { from: 'p-allow', to: 'p-exec', fromSide: 'right', toSide: 'left', tone: 'forest' },
      { from: 'p-ask', to: 'p-chair', fromSide: 'right', toSide: 'left', label: '批复 / 挂起', tone: 'terracotta' },
      { from: 'p-deny', to: 'p-self', fromSide: 'right', toSide: 'left', label: '错误反馈', tone: 'warn' },
      { from: 'p-chair', to: 'p-self', fromSide: 'bottom', toSide: 'top', label: '无UI拒收', dashed: true, tone: 'primary' },
    ],
  },

  scheduling: {
    id: 'subsystem-scheduling',
    title: '图 3：三大典型调度机制对照图（Steer 纠偏 · 事件定时 · Pregel 超步）',
    caption: '直观对比 Pi 的“单工具粒实时插队纠偏”、dsh 的“不可变事件折叠定时器”与 LangGraph 的“Plan-Execute-Update 同步超步”。',
    width: 960,
    height: 338,
    groups: [
      { id: 'g-sch-pi', label: '机制 1：Pi 双队列实时纠偏循环 (agent-loop.ts)', x: 16, y: 12, w: 928, h: 98, tone: 'terracotta' },
      { id: 'g-sch-dsh', label: '机制 2：dsh 事件溯源定时折叠 (packages/schedule/)', x: 16, y: 120, w: 928, h: 96, tone: 'blue' },
      { id: 'g-sch-lg', label: '机制 3：LangGraph Pregel 同步超步 (PregelLoop)', x: 16, y: 226, w: 928, h: 98, tone: 'forest' },
    ],
    nodes: [
      { id: 'sp1', x: 32, y: 40, w: 168, h: 54, title: '模型输出 Tool 1, 2, 3', sublines: ['串行排队逐个执行'], tone: 'default' },
      { id: 'sp2', x: 244, y: 40, w: 184, h: 54, title: '执行 Tool 1 完成', sublines: ['立即轮询 getSteering()'], tone: 'terracotta' },
      { id: 'sp3', x: 472, y: 40, w: 204, h: 54, title: '命中 steer() 用户插队', sublines: ['跳过剩余 Tool 2, 3 不执行'], tone: 'warn' },
      { id: 'sp4', x: 722, y: 40, w: 204, h: 54, title: 'Drain followUp 队列', sublines: ['主循环空闲后顺序追问'], tone: 'forest' },

      { id: 'sd1', x: 32, y: 146, w: 168, h: 54, title: 'Agent 注册定时任务', sublines: ['after / at / every 语义'], tone: 'primary' },
      { id: 'sd2', x: 244, y: 146, w: 184, h: 54, title: '写入不可变调度事件', sublines: ['Append-Only Session Log'], tone: 'primary' },
      { id: 'sd3', x: 472, y: 146, w: 204, h: 54, title: '状态折叠器重算到期表', sublines: ['重启恢复不丢闹钟状态'], tone: 'default' },
      { id: 'sd4', x: 722, y: 146, w: 204, h: 54, title: '后台并发池触发唤醒', sublines: ['主动拉起新轮推理巡检'], tone: 'forest' },

      { id: 'sl1', x: 32, y: 254, w: 168, h: 54, title: 'Plan 阶段', sublines: ['扫描触发边 + Send() 扇出'], tone: 'forest' },
      { id: 'sl2', x: 244, y: 254, w: 184, h: 54, title: 'Execute 阶段', sublines: ['活跃节点无锁并发执行'], tone: 'forest' },
      { id: 'sl3', x: 472, y: 254, w: 204, h: 54, title: 'Update 归并阶段', sublines: ['Reducer 合并输出写 Channel'], tone: 'primary' },
      { id: 'sl4', x: 722, y: 254, w: 204, h: 54, title: 'Checkpointer 落盘快照', sublines: ['支持 Time-Travel 与重放'], tone: 'dark' },
    ],
    edges: [
      { from: 'sp1', to: 'sp2', fromSide: 'right', toSide: 'left', tone: 'terracotta' },
      { from: 'sp2', to: 'sp3', fromSide: 'right', toSide: 'left', label: '立即转向', tone: 'warn' },
      { from: 'sp3', to: 'sp4', fromSide: 'right', toSide: 'left', label: '收尾清空', tone: 'forest' },

      { from: 'sd1', to: 'sd2', fromSide: 'right', toSide: 'left', tone: 'primary' },
      { from: 'sd2', to: 'sd3', fromSide: 'right', toSide: 'left', label: '事件折叠', tone: 'primary' },
      { from: 'sd3', to: 'sd4', fromSide: 'right', toSide: 'left', label: '到点触发', tone: 'forest' },

      { from: 'sl1', to: 'sl2', fromSide: 'right', toSide: 'left', tone: 'forest' },
      { from: 'sl2', to: 'sl3', fromSide: 'right', toSide: 'left', tone: 'forest' },
      { from: 'sl3', to: 'sl4', fromSide: 'right', toSide: 'left', label: '超步推进', tone: 'primary' },
    ],
  },

  memory: {
    id: 'subsystem-memory',
    title: '图 4：不可变状态回滚、DAG 分叉与上下文冷凝架构对比图',
    caption: '展示 OpenCode Shadow-Git、Pi DAG 树、OpenHands 冷凝器与 dsh 静态 KV Cache 分区如何解决“误改回滚”与“长上下文膨胀”。',
    width: 960,
    height: 316,
    groups: [
      { id: 'gm-1', label: '文件级回滚：OpenCode Shadow-Git', x: 16, y: 14, w: 454, h: 138, tone: 'terracotta' },
      { id: 'gm-2', label: '会话级分叉：Pi DAG JSONL 树', x: 490, y: 14, w: 454, h: 138, tone: 'blue' },
      { id: 'gm-3', label: '无损事件流压缩：OpenHands Condenser', x: 16, y: 166, w: 454, h: 138, tone: 'forest' },
      { id: 'gm-4', label: '缓存友好 + 跨会话记忆：dsh Memory', x: 490, y: 166, w: 454, h: 138, tone: 'neutral' },
    ],
    nodes: [
      { id: 'm1a', x: 32, y: 46, w: 126, h: 52, title: '工作区修改文件', sublines: ['不碰项目 .git'], tone: 'default' },
      { id: 'm1b', x: 182, y: 46, w: 134, h: 52, title: '独立裸仓写树', sublines: ['git write-tree'], tone: 'terracotta' },
      { id: 'm1c', x: 340, y: 46, w: 114, h: 52, title: '/undo 回退', sublines: ['Snapshot.revert'], tone: 'primary' },

      { id: 'm2a', x: 506, y: 46, w: 126, h: 52, title: '追加 JSONL 节点', sublines: ['id + parentId'], tone: 'primary' },
      { id: 'm2b', x: 656, y: 46, w: 134, h: 52, title: '/tree 切分支', sublines: ['移动 leafId 游标'], tone: 'default' },
      { id: 'm2c', x: 814, y: 46, w: 114, h: 52, title: 'branchSummary', sublines: ['摘要废弃分支'], tone: 'forest' },

      { id: 'm3a', x: 32, y: 198, w: 126, h: 52, title: 'EventStream 历史', sublines: ['只增不删原始事件'], tone: 'default' },
      { id: 'm3b', x: 182, y: 198, w: 134, h: 52, title: '触发 Condenser', sublines: ['超阈值生成摘要'], tone: 'forest' },
      { id: 'm3c', x: 340, y: 198, w: 114, h: 52, title: '投影精简视图', sublines: ['forgotten_ids'], tone: 'primary' },

      { id: 'm4a', x: 506, y: 198, w: 126, h: 52, title: '静态 System 分区', sublines: ['最大化 KV Cache'], tone: 'primary' },
      { id: 'm4b', x: 656, y: 198, w: 134, h: 52, title: 'pre-step 记忆注入', sublines: ['Zod + TTL 清理'], tone: 'terracotta' },
      { id: 'm4c', x: 814, y: 198, w: 114, h: 52, title: '图谱去重合并', sublines: ['Jaccard + 限深'], tone: 'forest' },
    ],
    edges: [
      { from: 'm1a', to: 'm1b', fromSide: 'right', toSide: 'left', tone: 'terracotta' },
      { from: 'm1b', to: 'm1c', fromSide: 'right', toSide: 'left', tone: 'primary' },
      { from: 'm1c', to: 'm1a', fromSide: 'bottom', toSide: 'bottom', label: '恢复磁盘快照', dashed: true, route: 'curve-bottom', curveOffset: 24, tone: 'terracotta' },

      { from: 'm2a', to: 'm2b', fromSide: 'right', toSide: 'left', tone: 'primary' },
      { from: 'm2b', to: 'm2c', fromSide: 'right', toSide: 'left', tone: 'forest' },
      { from: 'm2b', to: 'm2a', fromSide: 'bottom', toSide: 'bottom', label: 'getBranch() 重投影', dashed: true, route: 'curve-bottom', curveOffset: 24, tone: 'primary' },

      { from: 'm3a', to: 'm3b', fromSide: 'right', toSide: 'left', tone: 'forest' },
      { from: 'm3b', to: 'm3c', fromSide: 'right', toSide: 'left', tone: 'primary' },

      { from: 'm4a', to: 'm4b', fromSide: 'right', toSide: 'left', tone: 'primary' },
      { from: 'm4b', to: 'm4c', fromSide: 'right', toSide: 'left', tone: 'forest' },
    ],
  },

  multiagent: {
    id: 'subsystem-multiagent',
    title: '图 5：四大主流多智能体协作拓扑与路由控制模式图',
    caption: '对照主从层级委派、dsh 递归限深与异构桥接、LangGraph 状态图移交以及 AutoGen Actor 群聊调度。',
    width: 960,
    height: 316,
    groups: [
      { id: 'gma-1', label: '模式 A：主从隔离委派（OpenCode / Goose）', x: 16, y: 14, w: 454, h: 138, tone: 'neutral' },
      { id: 'gma-2', label: '模式 B：递归池 + 跨代理桥接（dsh）', x: 490, y: 14, w: 454, h: 138, tone: 'blue' },
      { id: 'gma-3', label: '模式 C：Swarm 对等移交与子图（LangGraph）', x: 16, y: 166, w: 454, h: 138, tone: 'forest' },
      { id: 'gma-4', label: '模式 D：Actor 总线 + 群聊选人（AutoGen）', x: 490, y: 166, w: 454, h: 138, tone: 'terracotta' },
    ],
    nodes: [
      { id: 'ma1', x: 32, y: 58, w: 122, h: 56, title: '主智能体', sublines: ['build / plan'], tone: 'primary' },
      { id: 'ma2', x: 186, y: 58, w: 126, h: 56, title: 'Task / Sub-recipe', sublines: ['独立上下文隔离'], tone: 'default' },
      { id: 'ma3', x: 342, y: 58, w: 112, h: 56, title: '只读探索子体', sublines: ['降权不污染主窗'], tone: 'forest' },

      { id: 'mb1', x: 506, y: 58, w: 122, h: 56, title: 'dsh 父会话', sublines: ['maxActive 并发池'], tone: 'primary' },
      { id: 'mb2', x: 658, y: 58, w: 126, h: 56, title: '递归子智能体', sublines: ['maxDepth 防爆炸'], tone: 'terracotta' },
      { id: 'mb3', x: 814, y: 58, w: 114, h: 56, title: '外部运行时桥接', sublines: ['Claude Code/Codex'], tone: 'dark' },

      { id: 'mc1', x: 32, y: 210, w: 122, h: 56, title: '智能体节点 A', sublines: ['局部任务处理'], tone: 'forest' },
      { id: 'mc2', x: 186, y: 210, w: 130, h: 56, title: 'Command(goto=)', sublines: ['原子更新并移交'], tone: 'primary' },
      { id: 'mc3', x: 346, y: 210, w: 108, h: 56, title: '智能体 B / 父图', sublines: ['接力续跑'], tone: 'forest' },

      { id: 'md1', x: 506, y: 210, w: 122, h: 56, title: 'asyncio.Queue', sublines: ['Actor 事件投递'], tone: 'terracotta' },
      { id: 'md2', x: 658, y: 210, w: 130, h: 56, title: 'Selector / Ledger', sublines: ['动态选下位发言人'], tone: 'default' },
      { id: 'md3', x: 818, y: 210, w: 110, h: 56, title: '群聊智能体群', sublines: ['Coder / Reviewer'], tone: 'primary' },
    ],
    edges: [
      { from: 'ma1', to: 'ma2', fromSide: 'right', toSide: 'left', tone: 'primary' },
      { from: 'ma2', to: 'ma3', fromSide: 'right', toSide: 'left', label: '派生', tone: 'forest' },

      { from: 'mb1', to: 'mb2', fromSide: 'right', toSide: 'left', label: '准入', tone: 'primary' },
      { from: 'mb2', to: 'mb3', fromSide: 'right', toSide: 'left', label: 'ACP 适配', tone: 'terracotta' },

      { from: 'mc1', to: 'mc2', fromSide: 'right', toSide: 'left', tone: 'forest' },
      { from: 'mc2', to: 'mc3', fromSide: 'right', toSide: 'left', label: 'Handoff', tone: 'primary' },

      { from: 'md1', to: 'md2', fromSide: 'right', toSide: 'left', tone: 'terracotta' },
      { from: 'md2', to: 'md3', fromSide: 'right', toSide: 'left', label: '路由', tone: 'primary' },
    ],
  },

  tools: {
    id: 'subsystem-tools',
    title: '图 6：工具链注册、LSP 闭环校验与 MCP 服务化总线图',
    caption: '对比“极简 4 工具 + SKILL.md 渐进披露”、“LSP 写后自动语法诊断”以及“Cordis 依赖注入 / Rust rmcp 标准化协议”。',
    width: 960,
    height: 292,
    groups: [
      { id: 'gt-left', label: '工具意图与按需加载层', x: 16, y: 16, w: 280, h: 260, tone: 'neutral' },
      { id: 'gt-mid', label: '运行时内核总线与校验层', x: 320, y: 16, w: 300, h: 260, tone: 'blue' },
      { id: 'gt-right', label: '标准化外设与多端接口层', x: 644, y: 16, w: 300, h: 260, tone: 'forest' },
    ],
    nodes: [
      { id: 't1', x: 34, y: 50, w: 244, h: 58, title: '原子工具集 / Tool 定义', sublines: ['Pi 仅 4 工具 · OpenCode Tool.define'], tone: 'default' },
      { id: 't2', x: 34, y: 128, w: 244, h: 58, title: 'SKILL.md / Recipe 按需加载', sublines: ['渐进披露避免启动膨胀'], tone: 'terracotta' },
      { id: 't3', x: 34, y: 206, w: 244, h: 54, title: 'Zod / Pydantic 类型校验', sublines: ['入参 Schema 强约束'], tone: 'primary' },

      { id: 't4', x: 342, y: 50, w: 256, h: 58, title: '强类型总线 / DI 容器', sublines: ['OpenCode Bus · dsh Cordis'], tone: 'primary' },
      { id: 't5', x: 342, y: 128, w: 256, h: 58, title: 'Edit 后自动 LSP 诊断', sublines: ['编译错误直接回流修补'], tone: 'forest' },
      { id: 't6', x: 342, y: 206, w: 256, h: 54, title: '扩展钩子 / Middleware', sublines: ['pi.on / AutoGen 拦截链'], tone: 'default' },

      { id: 't7', x: 666, y: 50, w: 256, h: 58, title: 'MCP 工具协议标准化', sublines: ['Goose rmcp · McpWorkbench'], tone: 'forest' },
      { id: 't8', x: 666, y: 128, w: 256, h: 58, title: 'Headless HTTP / SSE / RPC', sublines: ['opencode serve · pi --mode rpc'], tone: 'dark' },
      { id: 't9', x: 666, y: 206, w: 256, h: 54, title: 'IDE / TUI / 多渠道网关', sublines: ['Desktop / CLI / OpenClaw'], tone: 'default' },
    ],
    edges: [
      { from: 't1', to: 't4', fromSide: 'right', toSide: 'left', label: '注册', tone: 'primary' },
      { from: 't2', to: 't5', fromSide: 'right', toSide: 'left', label: '指令触发', tone: 'terracotta' },
      { from: 't3', to: 't6', fromSide: 'right', toSide: 'left', label: '拦截校验', tone: 'primary' },
      { from: 't4', to: 't7', fromSide: 'right', toSide: 'left', label: '外部能力', tone: 'forest' },
      { from: 't5', to: 't8', fromSide: 'right', toSide: 'left', label: '状态推流', tone: 'primary' },
      { from: 't6', to: 't9', fromSide: 'right', toSide: 'left', label: '客户端适配', tone: 'default' },
    ],
  },
};

export const FRAMEWORK_FLOW_DIAGRAMS: Record<string, DiagramSpec> = {
  opencode: {
    id: 'fw-opencode',
    title: 'OpenCode 运行时主循环与 Shadow-Git / Bus 协同流程图',
    caption: '从 Prompt 输入到 AST 路径守卫、Shadow-Git 树哈希快照、LSP 自动语义诊断与 Hono SSE 推送的完整控制流。',
    width: 960,
    height: 272,
    groups: [
      { id: 'foc-1', label: 'SessionPrompt & PermissionNext 事件驱动主循环', x: 14, y: 14, w: 932, h: 244, tone: 'blue' },
    ],
    nodes: [
      { id: 'oc1', x: 30, y: 46, w: 152, h: 62, title: 'TUI / OpenAPI 输入', sublines: ['Hono /event SSE'], tone: 'dark' },
      { id: 'oc2', x: 214, y: 46, w: 168, h: 62, title: 'SessionPrompt.loop', sublines: ['75+ Provider 路由'], tone: 'primary' },
      { id: 'oc3', x: 414, y: 46, w: 176, h: 62, title: 'PermissionNext 校验', sublines: ['AST 边界 + doom_loop'], tone: 'terracotta' },
      { id: 'oc4', x: 622, y: 46, w: 156, h: 62, title: 'Shadow-Git 快照', sublines: ['write-tree /undo 锚点'], tone: 'forest' },
      { id: 'oc5', x: 808, y: 46, w: 122, h: 62, title: 'LSP 自动诊断', sublines: ['错误回流修补'], tone: 'primary' },

      { id: 'oc6', x: 178, y: 184, w: 240, h: 58, title: 'Part 消息持久 + Compaction', sublines: ['超窗自动摘要 · SQLite 落盘'], tone: 'default' },
      { id: 'oc7', x: 568, y: 184, w: 264, h: 58, title: 'Bus.publish 广播 & TaskTool', sublines: ['异步派生 build/plan/explore 子会话'], tone: 'default' },
    ],
    edges: [
      { from: 'oc1', to: 'oc2', fromSide: 'right', toSide: 'left', tone: 'primary' },
      { from: 'oc2', to: 'oc3', fromSide: 'right', toSide: 'left', label: '工具调用', tone: 'terracotta' },
      { from: 'oc3', to: 'oc4', fromSide: 'right', toSide: 'left', label: '放行前追踪', tone: 'forest' },
      { from: 'oc4', to: 'oc5', fromSide: 'right', toSide: 'left', label: 'Edit 执行', tone: 'primary' },
      { from: 'oc5', to: 'oc2', fromSide: 'bottom', toSide: 'bottom', label: '诊断结果与 ToolResult 回填循环', dashed: true, route: 'curve-bottom', curveOffset: 30, tone: 'primary' },
      { from: 'oc2', to: 'oc6', fromSide: 'bottom', toSide: 'top', tone: 'default' },
      { from: 'oc4', to: 'oc7', fromSide: 'bottom', toSide: 'top', label: '事件推送/委派', dashed: true, tone: 'default' },
    ],
  },

  dsh: {
    id: 'fw-dsh',
    title: 'DeepSeek Harness (dsh) Cordis 微内核与 Fail-Closed 沙箱流水线',
    caption: 'Cordis IoC 容器按“静态缓存分区 -> pre-step 记忆注入 -> 权限/空椅子门控 -> OS/E2B 沙箱 -> 轨迹折叠”驱动。',
    width: 960,
    height: 272,
    groups: [
      { id: 'fdsh-1', label: 'Cordis 微内核插件链 (ctx.inject / ctx.effect 热替换)', x: 14, y: 14, w: 932, h: 244, tone: 'blue' },
    ],
    nodes: [
      { id: 'dh1', x: 30, y: 46, w: 162, h: 62, title: 'Static KV Partition', sublines: ['System 静置保缓存'], tone: 'primary' },
      { id: 'dh2', x: 222, y: 46, w: 170, h: 62, title: 'pre-step 记忆召回', sublines: ['Zod + TTL + Jaccard'], tone: 'default' },
      { id: 'dh3', x: 422, y: 46, w: 168, h: 62, title: '统一权限与空椅子门控', sublines: ['无UI ask 自动拒绝'], tone: 'terracotta' },
      { id: 'dh4', x: 620, y: 46, w: 164, h: 62, title: 'ctx.sandbox.confine', sublines: ['Landlock/Seatbelt/E2B'], tone: 'forest' },
      { id: 'dh5', x: 814, y: 46, w: 116, h: 62, title: 'Trajectory 落盘', sublines: ['SQLite 只读投影'], tone: 'dark' },

      { id: 'dh6', x: 182, y: 184, w: 250, h: 58, title: 'packages/schedule 定时事件折叠', sublines: ['after / at / every 重启不丢'], tone: 'default' },
      { id: 'dh7', x: 562, y: 184, w: 280, h: 58, title: 'Subagent 池 (maxDepth) & 外部桥接', sublines: ['路由至 dsh-sdk / Claude Code / Codex'], tone: 'primary' },
    ],
    edges: [
      { from: 'dh1', to: 'dh2', fromSide: 'right', toSide: 'left', tone: 'primary' },
      { from: 'dh2', to: 'dh3', fromSide: 'right', toSide: 'left', label: '推理输出', tone: 'terracotta' },
      { from: 'dh3', to: 'dh4', fromSide: 'right', toSide: 'left', label: 'allow', tone: 'forest' },
      { from: 'dh4', to: 'dh5', fromSide: 'right', toSide: 'left', label: '追加事件', tone: 'primary' },
      { from: 'dh4', to: 'dh3', fromSide: 'bottom', toSide: 'bottom', label: 'Fail-Closed / ToolResult 重试', dashed: true, route: 'curve-bottom', curveOffset: 30, tone: 'warn' },
      { from: 'dh2', to: 'dh6', fromSide: 'bottom', toSide: 'top', tone: 'default' },
      { from: 'dh4', to: 'dh7', fromSide: 'bottom', toSide: 'top', dashed: true, tone: 'primary' },
    ],
  },

  pi: {
    id: 'fw-pi',
    title: 'Pi (pi-mono) 极简双循环实时纠偏与 DAG JSONL 会话图',
    caption: '展示不足 700 行的 runLoop 双层队列中断逻辑（steer 插队 / followUp 追问）及只追加 JSONL 有向无环图投影。',
    width: 960,
    height: 272,
    groups: [
      { id: 'fpi-1', label: 'pi-agent-core 极简运行时 + pi-coding-agent DAG 树', x: 14, y: 14, w: 932, h: 244, tone: 'terracotta' },
    ],
    nodes: [
      { id: 'pi1', x: 30, y: 46, w: 156, h: 62, title: 'DAG getBranch()', sublines: ['leafId 回溯投影视图'], tone: 'primary' },
      { id: 'pi2', x: 216, y: 46, w: 162, h: 62, title: 'pi-ai 流式推理', sublines: ['4 工具 + SKILL.md'], tone: 'default' },
      { id: 'pi3', x: 408, y: 46, w: 168, h: 62, title: 'tool_call 扩展钩子', sublines: ['可选 block / 改写参数'], tone: 'terracotta' },
      { id: 'pi4', x: 606, y: 46, w: 152, h: 62, title: '执行单个工具', sublines: ['read/write/edit/bash'], tone: 'default' },
      { id: 'pi5', x: 788, y: 46, w: 142, h: 62, title: '轮询 steer() 队列', sublines: ['命中则跳过后续工具'], tone: 'warn' },

      { id: 'pi6', x: 30, y: 184, w: 256, h: 58, title: 'SessionManager JSONL /tree 分支', sublines: ['/fork 派生 · 切换触发 branchSummary'], tone: 'forest' },
      { id: 'pi7', x: 620, y: 184, w: 280, h: 58, title: 'followUp 队列 & OpenClaw 外壳', sublines: ['Alt+Enter 顺序追问 · 外包 Docker/ACP'], tone: 'default' },
    ],
    edges: [
      { from: 'pi1', to: 'pi2', fromSide: 'right', toSide: 'left', tone: 'primary' },
      { from: 'pi2', to: 'pi3', fromSide: 'right', toSide: 'left', tone: 'terracotta' },
      { from: 'pi3', to: 'pi4', fromSide: 'right', toSide: 'left', tone: 'default' },
      { from: 'pi4', to: 'pi5', fromSide: 'right', toSide: 'left', label: '立即检查', tone: 'warn' },
      { from: 'pi5', to: 'pi2', fromSide: 'bottom', toSide: 'bottom', label: '注入纠偏消息 / 消费 followUp', dashed: true, route: 'curve-bottom', curveOffset: 30, tone: 'terracotta' },
      { from: 'pi1', to: 'pi6', fromSide: 'bottom', toSide: 'top', tone: 'forest' },
      { from: 'pi5', to: 'pi7', fromSide: 'bottom', toSide: 'top', dashed: true, tone: 'default' },
    ],
  },

  openhands: {
    id: 'fw-openhands',
    title: 'OpenHands 不可变 EventStream 与容器化 Action-Observation 执行流',
    caption: '控制面与容器内 ActionExecutionServer 完全解耦，并由 SecurityAnalyzer 与 Condenser 守护安全性与上下文窗口。',
    width: 960,
    height: 272,
    groups: [
      { id: 'foh-1', label: '控制面 SDK + EventStream', x: 14, y: 14, w: 540, h: 244, tone: 'blue' },
      { id: 'foh-2', label: '容器 / MicroVM 隔离执行面', x: 572, y: 14, w: 374, h: 244, tone: 'forest' },
    ],
    nodes: [
      { id: 'oh1', x: 30, y: 46, w: 148, h: 62, title: 'Condenser 视图', sublines: ['超窗冷凝压缩事件'], tone: 'primary' },
      { id: 'oh2', x: 204, y: 46, w: 158, h: 62, title: 'CodeActAgent 决策', sublines: ['生成 Action / Delegate'], tone: 'default' },
      { id: 'oh3', x: 388, y: 46, w: 150, h: 62, title: 'SecurityAnalyzer', sublines: ['LOW / MED / HIGH 分级'], tone: 'terracotta' },

      { id: 'oh4', x: 590, y: 46, w: 168, h: 62, title: 'Docker / MicroVM', sublines: ['ActionExecutionServer'], tone: 'dark' },
      { id: 'oh5', x: 786, y: 46, w: 144, h: 62, title: '容器内 Bash/Browser', sublines: ['隔离仓库与 Playwright'], tone: 'forest' },

      { id: 'oh6', x: 112, y: 184, w: 344, h: 58, title: '不可变 EventStream + MEMORY.md 双层记忆', sublines: ['Action / Observation / Condensation 全量事件溯源'], tone: 'default' },
      { id: 'oh7', x: 590, y: 184, w: 340, h: 58, title: 'AgentDelegateAction 专职分工子代理', sublines: ['CodeAct / Browsing / Verifier 并行评测池'], tone: 'forest' },
    ],
    edges: [
      { from: 'oh1', to: 'oh2', fromSide: 'right', toSide: 'left', tone: 'primary' },
      { from: 'oh2', to: 'oh3', fromSide: 'right', toSide: 'left', tone: 'terracotta' },
      { from: 'oh3', to: 'oh4', fromSide: 'right', toSide: 'left', label: 'HTTP/WS', tone: 'forest' },
      { from: 'oh4', to: 'oh5', fromSide: 'right', toSide: 'left', tone: 'forest' },
      { from: 'oh5', to: 'oh6', fromSide: 'bottom', toSide: 'right', label: '回写 Observation', dashed: true, route: 'ortho-vh', tone: 'primary' },
      { from: 'oh6', to: 'oh1', fromSide: 'left', toSide: 'bottom', dashed: true, route: 'ortho-hv', tone: 'primary' },
    ],
  },

  goose: {
    id: 'fw-goose',
    title: 'Goose Rust (oi-kit) ToolInspector 拦截管道与 MCP 扩展架构图',
    caption: '由 Rust Tokio 驱动高性能主循环，所有工具经 ToolInspector 管道审查后，通过 rmcp 协议扇出至本地与远端 MCP Server。',
    width: 960,
    height: 272,
    groups: [
      { id: 'fg-1', label: 'Rust oi-kit 核心引擎 + Tokio 异步运行时', x: 14, y: 14, w: 932, h: 244, tone: 'neutral' },
    ],
    nodes: [
      { id: 'gs1', x: 30, y: 46, w: 162, h: 62, title: 'CLI / Electron / Recipe', sublines: ['minijinja YAML SOP'], tone: 'default' },
      { id: 'gs2', x: 224, y: 46, w: 162, h: 62, title: 'oi-kit 对话与压缩', sublines: ['compact_messages'], tone: 'primary' },
      { id: 'gs3', x: 418, y: 46, w: 176, h: 62, title: 'ToolInspectionManager', sublines: ['Manual / Smart / Auto'], tone: 'terracotta' },
      { id: 'gs4', x: 626, y: 46, w: 158, h: 62, title: 'ExtensionManager', sublines: ['Rust rmcp SDK 调度'], tone: 'forest' },
      { id: 'gs5', x: 814, y: 46, w: 116, h: 62, title: 'MCP Server 群', sublines: ['Developer / SaaS'], tone: 'dark' },

      { id: 'gs6', x: 172, y: 184, w: 266, h: 58, title: 'Memory MCP + 三级权限策略表', sublines: ['Always Allow / Ask Before / Never Allow'], tone: 'default' },
      { id: 'gs7', x: 565, y: 184, w: 280, h: 58, title: 'Sub-recipes 委派 & ACP 互联网格', sublines: ['多代理互连与可复用排障工作流'], tone: 'forest' },
    ],
    edges: [
      { from: 'gs1', to: 'gs2', fromSide: 'right', toSide: 'left', tone: 'primary' },
      { from: 'gs2', to: 'gs3', fromSide: 'right', toSide: 'left', label: '逐工具检查', tone: 'terracotta' },
      { from: 'gs3', to: 'gs4', fromSide: 'right', toSide: 'left', label: 'Allow', tone: 'forest' },
      { from: 'gs4', to: 'gs5', fromSide: 'right', toSide: 'left', label: 'stdio/HTTP', tone: 'forest' },
      { from: 'gs5', to: 'gs2', fromSide: 'bottom', toSide: 'bottom', label: 'ToolResult 异步回流', dashed: true, route: 'curve-bottom', curveOffset: 30, tone: 'primary' },
      { from: 'gs3', to: 'gs6', fromSide: 'bottom', toSide: 'top', dashed: true, tone: 'default' },
      { from: 'gs4', to: 'gs7', fromSide: 'bottom', toSide: 'top', dashed: true, tone: 'forest' },
    ],
  },

  langgraph: {
    id: 'fw-langgraph',
    title: 'LangGraph Pregel 超步图计算、interrupt() 挂起与 Checkpointer 时光机',
    caption: '围绕 StateGraph、Checkpointer 断点持久化与 interrupt() 人工恢复构建的确定性有向有环图引擎。',
    width: 960,
    height: 272,
    groups: [
      { id: 'flg-1', label: 'PregelLoop 三阶段同步超步 + Checkpointer 持久化总线', x: 14, y: 14, w: 932, h: 244, tone: 'forest' },
    ],
    nodes: [
      { id: 'lg1', x: 30, y: 46, w: 152, h: 62, title: 'StateGraph + Thread', sublines: ['带 thread_id 恢复'], tone: 'primary' },
      { id: 'lg2', x: 214, y: 46, w: 162, h: 62, title: 'Plan 规划超步', sublines: ['条件边 / Send() 扇出'], tone: 'forest' },
      { id: 'lg3', x: 408, y: 46, w: 170, h: 62, title: 'Execute 并行节点', sublines: ['ToolNode / Subgraph'], tone: 'forest' },
      { id: 'lg4', x: 610, y: 46, w: 158, h: 62, title: 'interrupt() 挂起', sublines: ['抛 GraphInterrupt 暂停'], tone: 'terracotta' },
      { id: 'lg5', x: 798, y: 46, w: 132, h: 62, title: 'Checkpointer 落盘', sublines: ['Postgres / Time-Travel'], tone: 'dark' },

      { id: 'lg6', x: 162, y: 184, w: 266, h: 58, title: 'Command(goto=..., resume=...)', sublines: ['单步原子路由移交 + 人工审批唤醒'], tone: 'primary' },
      { id: 'lg7', x: 552, y: 184, w: 276, h: 58, title: 'BaseStore 跨线程语义存储', sublines: ['namespace + vector 搜索支持长期记忆'], tone: 'default' },
    ],
    edges: [
      { from: 'lg1', to: 'lg2', fromSide: 'right', toSide: 'left', tone: 'primary' },
      { from: 'lg2', to: 'lg3', fromSide: 'right', toSide: 'left', tone: 'forest' },
      { from: 'lg3', to: 'lg4', fromSide: 'right', toSide: 'left', label: '需人审', tone: 'terracotta' },
      { from: 'lg4', to: 'lg5', fromSide: 'right', toSide: 'left', label: '保存状态', tone: 'primary' },
      { from: 'lg5', to: 'lg2', fromSide: 'bottom', toSide: 'bottom', label: 'Update 写入 Channel 进入下一超步', dashed: true, route: 'curve-bottom', curveOffset: 30, tone: 'forest' },
      { from: 'lg3', to: 'lg6', fromSide: 'bottom', toSide: 'top', dashed: true, tone: 'primary' },
      { from: 'lg4', to: 'lg7', fromSide: 'bottom', toSide: 'top', dashed: true, tone: 'default' },
    ],
  },

  crewai: {
    id: 'fw-crewai',
    title: 'CrewAI 双引擎架构图（Flows 事件路由骨架 + Crew 角色团队执行）',
    caption: '上层 Flows 通过 @start/@listen/@router 保障状态路由确定性，下层 Crew 驱动角色智能体、Guardrail 校验与三层记忆协同。',
    width: 960,
    height: 272,
    groups: [
      { id: 'fcw-1', label: 'Flows 事件状态机骨架 + Crew 角色编排层', x: 14, y: 14, w: 932, h: 244, tone: 'terracotta' },
    ],
    nodes: [
      { id: 'cw1', x: 30, y: 46, w: 158, h: 62, title: 'Flow @start/@router', sublines: ['Pydantic 状态路由'], tone: 'primary' },
      { id: 'cw2', x: 220, y: 46, w: 164, h: 62, title: 'Crew 流程调度器', sublines: ['顺序 / 管理者分层'], tone: 'terracotta' },
      { id: 'cw3', x: 416, y: 46, w: 164, h: 62, title: 'Agent 角色与委派', sublines: ['DelegateWork / Ask'], tone: 'default' },
      { id: 'cw4', x: 612, y: 46, w: 154, h: 62, title: 'Task Guardrail', sublines: ['函数校验不通过重试'], tone: 'warn' },
      { id: 'cw5', x: 796, y: 46, w: 134, h: 62, title: 'CodeInterpreter', sublines: ['可选 Docker 隔离'], tone: 'forest' },

      { id: 'cw6', x: 358, y: 184, w: 280, h: 58, title: '三层统一记忆 (memory=True)', sublines: ['Chroma 短期 + SQLite 长期 + 实体记忆'], tone: 'forest' },
      { id: 'cw7', x: 30, y: 184, w: 276, h: 58, title: '@persist SQLiteFlowPersistence', sublines: ['Flow 状态断点持久化与人类审阅'], tone: 'primary' },
    ],
    edges: [
      { from: 'cw1', to: 'cw2', fromSide: 'right', toSide: 'left', label: '触发 Crew', tone: 'primary' },
      { from: 'cw2', to: 'cw3', fromSide: 'right', toSide: 'left', tone: 'terracotta' },
      { from: 'cw3', to: 'cw4', fromSide: 'right', toSide: 'left', tone: 'warn' },
      { from: 'cw4', to: 'cw5', fromSide: 'right', toSide: 'left', label: '代码执行', tone: 'forest' },
      { from: 'cw4', to: 'cw3', fromSide: 'bottom', toSide: 'bottom', label: 'guardrail 失败携带反馈重试', dashed: true, route: 'curve-bottom', curveOffset: 30, tone: 'warn' },
      { from: 'cw3', to: 'cw6', fromSide: 'bottom', toSide: 'top', tone: 'forest' },
      { from: 'cw1', to: 'cw7', fromSide: 'bottom', toSide: 'top', dashed: true, tone: 'primary' },
    ],
  },

  autogen: {
    id: 'fw-autogen',
    title: 'AutoGen v0.4 Actor 异步事件总线与群聊协作架构图',
    caption: 'autogen-core 提供基于消息队列的 Actor 分布式底座，autogen-agentchat 在其上构建群聊选人、Docker 沙箱与可组合终止条件。',
    width: 960,
    height: 272,
    groups: [
      { id: 'fag-1', label: 'autogen-core Actor 消息总线 + autogen-agentchat 团队层', x: 14, y: 14, w: 932, h: 244, tone: 'neutral' },
    ],
    nodes: [
      { id: 'ag1', x: 30, y: 46, w: 162, h: 62, title: 'AgentRuntime 消息队列', sublines: ['asyncio.Queue / gRPC'], tone: 'primary' },
      { id: 'ag2', x: 224, y: 46, w: 168, h: 62, title: 'GroupChat 调度器', sublines: ['Selector / Magentic'], tone: 'terracotta' },
      { id: 'ag3', x: 424, y: 46, w: 162, h: 62, title: 'RoutedAgent 群体', sublines: ['Coder / Reviewer 博弈'], tone: 'default' },
      { id: 'ag4', x: 618, y: 46, w: 158, h: 62, title: 'CodeExecutor 沙箱', sublines: ['Docker / Azure ACA'], tone: 'forest' },
      { id: 'ag5', x: 806, y: 46, w: 124, h: 62, title: 'Termination 组合', sublines: ['MaxMsg | Text'], tone: 'warn' },

      { id: 'ag6', x: 170, y: 184, w: 274, h: 58, title: 'Memory 协议 & ChatCompletionContext', sublines: ['Buffered / HeadAndTail 窗口裁剪'], tone: 'default' },
      { id: 'ag7', x: 560, y: 184, w: 280, h: 58, title: 'save_state() / McpWorkbench', sublines: ['JSON 状态快照迁移与 MCP 工具集成'], tone: 'primary' },
    ],
    edges: [
      { from: 'ag1', to: 'ag2', fromSide: 'right', toSide: 'left', label: '事件分发', tone: 'primary' },
      { from: 'ag2', to: 'ag3', fromSide: 'right', toSide: 'left', label: '选定发言', tone: 'terracotta' },
      { from: 'ag3', to: 'ag4', fromSide: 'right', toSide: 'left', label: '运行代码', tone: 'forest' },
      { from: 'ag4', to: 'ag5', fromSide: 'right', toSide: 'left', label: '检查终止', tone: 'warn' },
      { from: 'ag5', to: 'ag2', fromSide: 'bottom', toSide: 'bottom', label: '未终止则发布消息进入下一轮', dashed: true, route: 'curve-bottom', curveOffset: 30, tone: 'primary' },
      { from: 'ag3', to: 'ag6', fromSide: 'bottom', toSide: 'top', tone: 'default' },
      { from: 'ag4', to: 'ag7', fromSide: 'bottom', toSide: 'top', dashed: true, tone: 'primary' },
    ],
  },
};
