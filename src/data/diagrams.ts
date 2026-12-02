export type DiagramTone = 'default' | 'primary' | 'terracotta' | 'forest' | 'warn' | 'dark';
export type GroupTone = 'neutral' | 'blue' | 'terracotta' | 'forest';
export type BoxSide = 'top' | 'right' | 'bottom' | 'left';
export type EdgeRoute = 'straight' | 'ortho-hv' | 'ortho-vh' | 'curve-bottom' | 'curve-top';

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

export interface DiagramGroup {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  tone?: GroupTone;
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

export const SUBSYSTEM_DIAGRAMS: Record<string, DiagramSpec> = {
  layering: {
    id: 'sub-layering',
    title: '图 1：Agent 记忆系统四级认知分层与数据晋升流向图',
    caption:
      '现代记忆系统已从扁平 Vector RAG 演进为四级金字塔：高速常驻工作块（L0/Core）→ 原始情节日志（Episodic）→ 结构化事实/图谱（Semantic）→ 异步蒸馏认知摘要/模型激活态（Mental Model / KV）。',
    width: 960,
    height: 310,
    groups: [
      { id: 'g-hot', x: 16, y: 16, w: 928, h: 122, label: '在线推理热路径（低延迟 / 严格 Token 预算控制）', tone: 'blue' },
      { id: 'g-cold', x: 16, y: 158, w: 928, h: 136, label: '离线持久化与异步蒸馏路径（非阻塞后台巩固）', tone: 'forest' },
    ],
    nodes: [
      { id: 'l-working', x: 36, y: 52, w: 190, h: 66, title: '1. Working / Core 层', sublines: ['System Blocks · L0/L1', '零检索直注上下文'], tone: 'primary' },
      { id: 'l-episodic', x: 274, y: 52, w: 190, h: 66, title: '2. Episodic 情节层', sublines: ['原始对话轮次 · Episode', '时间戳 + 引文溯源 ID'], tone: 'default' },
      { id: 'l-semantic', x: 512, y: 52, w: 190, h: 66, title: '3. Semantic 事实图谱', sublines: ['实体 / 双时态边 / 向量', '支持多跳扩散与消歧'], tone: 'terracotta' },
      { id: 'l-abstract', x: 744, y: 52, w: 184, h: 66, title: '4. Mental Model / KV', sublines: ['预计算宏观摘要 · LoRA', '毫秒级直读或前缀复用'], tone: 'dark' },
      { id: 's-ingest', x: 140, y: 196, w: 210, h: 68, title: '写入抽取与冲突消解', sublines: ['Fact Extract + Entity Dedup', 'ADD/UPDATE 或失效标记'], tone: 'default' },
      { id: 's-consolidate', x: 400, y: 196, w: 220, h: 68, title: '后台巩固与目录编译', sublines: ['Consolidator / Memify', '聚类归纳 Observations'], tone: 'forest' },
      { id: 's-store', x: 672, y: 196, w: 248, h: 68, title: '统一持久化底座', sublines: ['PG(pgvector+CTE) / Neo4j', 'Qdrant / Git MemFS / VikingFS'], tone: 'primary' },
    ],
    edges: [
      { from: 'l-working', to: 'l-episodic', fromSide: 'right', toSide: 'left', label: '交互日志', tone: 'primary' },
      { from: 'l-episodic', to: 'l-semantic', fromSide: 'right', toSide: 'left', label: '抽取提炼', tone: 'terracotta' },
      { from: 'l-semantic', to: 'l-abstract', fromSide: 'right', toSide: 'left', label: '蒸馏晋升', tone: 'dark' },
      { from: 'l-episodic', to: 's-ingest', fromSide: 'bottom', toSide: 'top', label: '异步入库', tone: 'default', route: 'ortho-vh' },
      { from: 's-ingest', to: 's-consolidate', fromSide: 'right', toSide: 'left', label: '投递巩固', tone: 'forest' },
      { from: 's-consolidate', to: 's-store', fromSide: 'right', toSide: 'left', label: '落盘索引', tone: 'primary' },
      { from: 's-consolidate', to: 'l-abstract', fromSide: 'top', toSide: 'bottom', label: '刷新认知', dashed: true, tone: 'forest', route: 'ortho-vh' },
    ],
  },

  extraction_conflict: {
    id: 'sub-extraction-conflict',
    title: '图 2：记忆写入提炼、实体消歧与三种冲突消解范式控制流',
    caption:
      '面对“用户迁移了数据库/更换了公司”等矛盾信息，业界分化为三类处理分支：覆盖改写（Mem0）、双时态非破坏失效（Graphiti）与保留证据链的观察演化（Hindsight）。',
    width: 960,
    height: 320,
    groups: [
      { id: 'g-branch', x: 468, y: 16, w: 476, h: 288, label: '三大冲突消解实现路线分叉', tone: 'terracotta' },
    ],
    nodes: [
      { id: 'e-in', x: 24, y: 122, w: 158, h: 68, title: '原始对话 / 文档输入', sublines: ['Session Turn / Chunk', '附带 reference_time'], tone: 'default' },
      { id: 'e-extract', x: 230, y: 48, w: 186, h: 68, title: '结构化事实与实体抽取', sublines: ['LLM Extractor / GLiNER', '生成候选 Fact & Triplet'], tone: 'primary' },
      { id: 'e-dedup', x: 230, y: 196, w: 186, h: 68, title: '实体归并 & 候选召回', sublines: ['LSH + Cosine>=0.95', '召回 Top-K 历史相关记录'], tone: 'default' },
      { id: 'b-mem0', x: 492, y: 48, w: 204, h: 68, title: '路线 A：增量 CRUD 覆盖', sublines: ['Mem0: ADD / UPDATE / DELETE', 'SQLite 记录前值/后值历史'], tone: 'default' },
      { id: 'b-graphiti', x: 492, y: 132, w: 204, h: 68, title: '路线 B：双时态非破坏失效', sublines: ['Graphiti: 保留旧边不物理删除', '设 invalid_at & expired_at'], tone: 'terracotta' },
      { id: 'b-hindsight', x: 492, y: 216, w: 204, h: 68, title: '路线 C：观察巩固与引文演化', sublines: ['Hindsight: 保留 Raw Facts', 'Consolidator 更新信念与引文'], tone: 'forest' },
      { id: 'e-commit', x: 742, y: 132, w: 182, h: 68, title: '事务落盘与索引刷新', sublines: ['Vector + Graph + Audit', '异步触发摘要/Mental Model'], tone: 'dark' },
    ],
    edges: [
      { from: 'e-in', to: 'e-extract', fromSide: 'top', toSide: 'left', label: '提炼事实', tone: 'primary', route: 'ortho-vh' },
      { from: 'e-extract', to: 'e-dedup', fromSide: 'bottom', toSide: 'top', label: '检索旧记忆', tone: 'default' },
      { from: 'e-dedup', to: 'b-mem0', fromSide: 'right', toSide: 'left', label: '覆盖派', tone: 'default', route: 'ortho-hv' },
      { from: 'e-dedup', to: 'b-graphiti', fromSide: 'right', toSide: 'left', label: '时态图谱派', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'e-dedup', to: 'b-hindsight', fromSide: 'right', toSide: 'left', label: '引文演化派', tone: 'forest', route: 'ortho-hv' },
      { from: 'b-mem0', to: 'e-commit', fromSide: 'right', toSide: 'top', tone: 'default', route: 'ortho-hv' },
      { from: 'b-graphiti', to: 'e-commit', fromSide: 'right', toSide: 'left', tone: 'terracotta' },
      { from: 'b-hindsight', to: 'e-commit', fromSide: 'right', toSide: 'bottom', tone: 'forest', route: 'ortho-hv' },
    ],
  },

  storage_pg_neo4j: {
    id: 'sub-storage-pg-neo4j',
    title: '图 3：存储底座架构抉择 — PostgreSQL 单库一体化 vs Neo4j+Vector 异构双擎',
    caption:
      '左侧展示以 Hindsight/LightRAG(PG+AGE) 为代表的单库 PG 融合架构（零跨库同步、强 ACID）；右侧展示以 Graphiti/MemOS/Cognee 为代表的 Neo4j 图引擎方案（原生 O(1) 邻接多跳遍历）。',
    width: 960,
    height: 330,
    groups: [
      { id: 'g-pg', x: 16, y: 16, w: 452, h: 298, label: '路线一：PostgreSQL 单库统一架构（Hindsight / Letta / LightRAG PG）', tone: 'blue' },
      { id: 'g-neo', x: 492, y: 16, w: 452, h: 298, label: '路线二：Neo4j 原生图库 + 向量引擎（Graphiti / Cognee / MemOS）', tone: 'terracotta' },
    ],
    nodes: [
      { id: 'pg-app', x: 38, y: 50, w: 184, h: 62, title: '记忆服务 / Agent 层', sublines: ['单一连接串 asyncpg/Pool', '强事务 ACID 边界'], tone: 'primary' },
      { id: 'pg-vec', x: 38, y: 142, w: 184, h: 66, title: 'pgvector + 局部 HNSW', sublines: ['strict_order 迭代过滤', '分 fact_type 局部索引'], tone: 'default' },
      { id: 'pg-fts', x: 256, y: 50, w: 190, h: 62, title: 'tsvector + GIN 全文', sublines: ['原生 BM25 词法打分', 'JSONB 结构化 Metadata'], tone: 'default' },
      { id: 'pg-cte', x: 256, y: 142, w: 190, h: 66, title: '递归 CTE / Apache AGE', sublines: ['WITH RECURSIVE 1~3跳', '或 AGE openCypher 扩展'], tone: 'forest' },
      { id: 'pg-ops', x: 38, y: 234, w: 408, h: 58, title: '单库优势：零双写一致风险 · 只读副本分流 · 运维极简', sublines: ['适合 80% SaaS 生产环境（4跳以上超深随机图遍历较弱）'], tone: 'dark' },

      { id: 'neo-app', x: 514, y: 50, w: 184, h: 62, title: '图谱记忆引擎层', sublines: ['Cypher 查询 + Deadlock 重试', 'Saga 写顺序协调'], tone: 'terracotta' },
      { id: 'neo-graph', x: 514, y: 142, w: 184, h: 66, title: 'Neo4j 免索引邻接图', sublines: ['O(1) 单跳指针追踪', '3~6 跳复杂路径/社区聚落'], tone: 'terracotta' },
      { id: 'neo-idx', x: 732, y: 50, w: 190, h: 62, title: '图内 Vector + Lucene', sublines: ['Neo4j 5.26+ / FalkorDB', '或外挂 Qdrant/PGVector'], tone: 'default' },
      { id: 'neo-bi', x: 732, y: 142, w: 190, h: 66, title: '双时态属性边 / 本体', sublines: ['valid_at / invalid_at 边属性', 'OWL 本体约束与血缘追踪'], tone: 'forest' },
      { id: 'neo-ops', x: 514, y: 234, w: 408, h: 58, title: '图库优势：超深多跳推理 & 时态边拓扑最强', sublines: ['代价：需独立部署 Neo4j/FalkorDB 集群并维护跨库同步'], tone: 'dark' },
    ],
    edges: [
      { from: 'pg-app', to: 'pg-vec', fromSide: 'bottom', toSide: 'top', label: '语义SQL', tone: 'primary' },
      { from: 'pg-app', to: 'pg-fts', fromSide: 'right', toSide: 'left', label: 'UNION ALL', tone: 'primary' },
      { from: 'pg-fts', to: 'pg-cte', fromSide: 'bottom', toSide: 'top', label: 'Join 图表', tone: 'forest' },
      { from: 'neo-app', to: 'neo-graph', fromSide: 'bottom', toSide: 'top', label: 'Cypher', tone: 'terracotta' },
      { from: 'neo-app', to: 'neo-idx', fromSide: 'right', toSide: 'left', label: '向量+全文', tone: 'terracotta' },
      { from: 'neo-idx', to: 'neo-bi', fromSide: 'bottom', toSide: 'top', label: '过滤边界', tone: 'forest' },
    ],
  },

  retrieval_fusion: {
    id: 'sub-retrieval-fusion',
    title: '图 4：多路并发召回、RRF/Cross-Encoder 融合与渐进式上下文装配流',
    caption:
      '领先引擎（Hindsight TEMPR、Graphiti、OpenViking）在检索期尽量避免重型 LLM 调用，采用 3~4 路并发召回 + 倒数排序融合（RRF）+ 精排，最后按 Token 预算逐层展开。',
    width: 960,
    height: 300,
    nodes: [
      { id: 'r-query', x: 24, y: 112, w: 144, h: 66, title: '查询意图与预算', sublines: ['Intent / Keywords', 'Scope & Time Filter'], tone: 'primary' },
      { id: 'r-vec', x: 234, y: 24, w: 174, h: 54, title: '1. 稠密向量 ANN', sublines: ['HNSW / DiskANN Cosine'], tone: 'default' },
      { id: 'r-bm25', x: 234, y: 92, w: 174, h: 54, title: '2. BM25 词法精确', sublines: ['PG tsvector / Lucene'], tone: 'default' },
      { id: 'r-graph', x: 234, y: 160, w: 174, h: 54, title: '3. 图谱 BFS / CTE', sublines: ['1~3 跳实体/因果扩散'], tone: 'terracotta' },
      { id: 'r-time', x: 234, y: 228, w: 174, h: 54, title: '4. 时序/层级直达', sublines: ['valid_at / L0-L1 树定位'], tone: 'forest' },
      { id: 'r-rrf', x: 472, y: 112, w: 174, h: 66, title: 'RRF 融合 + Cross-Encoder', sublines: ['倒数排名融合去重 (MMR)', 'BGE/Jina 精排与衰减加权'], tone: 'primary' },
      { id: 'r-asm', x: 716, y: 112, w: 216, h: 66, title: 'Token 预算与渐进装配', sublines: ['优先 Mental Model / L0-L1', '按剩余配额展开 L2 / 引文'], tone: 'dark' },
    ],
    edges: [
      { from: 'r-query', to: 'r-vec', fromSide: 'right', toSide: 'left', tone: 'primary', route: 'ortho-hv' },
      { from: 'r-query', to: 'r-bm25', fromSide: 'right', toSide: 'left', tone: 'default', route: 'ortho-hv' },
      { from: 'r-query', to: 'r-graph', fromSide: 'right', toSide: 'left', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'r-query', to: 'r-time', fromSide: 'right', toSide: 'left', tone: 'forest', route: 'ortho-hv' },
      { from: 'r-vec', to: 'r-rrf', fromSide: 'right', toSide: 'left', tone: 'primary', route: 'ortho-hv' },
      { from: 'r-bm25', to: 'r-rrf', fromSide: 'right', toSide: 'left', tone: 'default', route: 'ortho-hv' },
      { from: 'r-graph', to: 'r-rrf', fromSide: 'right', toSide: 'left', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'r-time', to: 'r-rrf', fromSide: 'right', toSide: 'left', tone: 'forest', route: 'ortho-hv' },
      { from: 'r-rrf', to: 'r-asm', fromSide: 'right', toSide: 'left', label: 'Top-K 精排', tone: 'dark' },
    ],
  },

  consolidation_decay: {
    id: 'sub-consolidation-decay',
    title: '图 5：异步巩固、时间衰减与多基质记忆演化生命周期图',
    caption:
      '为防止数月积累后记忆信噪比退化，系统在后台对零散事实执行聚类归纳（Observations/Community）、目录摘要重编（L0/L1）、陈旧裁剪或下沉为 KV Cache/LoRA。',
    width: 960,
    height: 280,
    nodes: [
      { id: 'c-raw', x: 28, y: 100, w: 162, h: 66, title: '高频原始碎片', sublines: ['Facts / Episodes / Logs', '随会话持续积聚'], tone: 'default' },
      { id: 'c-queue', x: 244, y: 100, w: 170, h: 66, title: '异步调度与队列', sublines: ['MemScheduler / MaintQueue', '不阻塞在线对话延迟'], tone: 'primary' },
      { id: 'c-cluster', x: 472, y: 30, w: 204, h: 66, title: '聚类巩固 & 社区摘要', sublines: ['Hindsight Observations', 'Cognee Memify / Graphiti 社区'], tone: 'forest' },
      { id: 'c-decay', x: 472, y: 172, w: 204, h: 66, title: '时间衰减 & 失效淘汰', sublines: ['TTL / Recency 衰减', 'remove_oldest / Git 归档'], tone: 'warn' },
      { id: 'c-distill', x: 732, y: 100, w: 204, h: 66, title: '稳态知识资产输出', sublines: ['Mental Models / L0-L1 摘要', 'MemOS KV Cache / LoRA'], tone: 'dark' },
    ],
    edges: [
      { from: 'c-raw', to: 'c-queue', fromSide: 'right', toSide: 'left', label: '触发阈值', tone: 'primary' },
      { from: 'c-queue', to: 'c-cluster', fromSide: 'right', toSide: 'left', label: '高频强化', tone: 'forest', route: 'ortho-hv' },
      { from: 'c-queue', to: 'c-decay', fromSide: 'right', toSide: 'left', label: '低频/过期', tone: 'warn', route: 'ortho-hv' },
      { from: 'c-cluster', to: 'c-distill', fromSide: 'right', toSide: 'left', label: '蒸馏固化', tone: 'dark', route: 'ortho-hv' },
      { from: 'c-decay', to: 'c-distill', fromSide: 'right', toSide: 'left', label: '瘦身提纯', dashed: true, tone: 'default', route: 'ortho-hv' },
    ],
  },

  multi_agent_isolation: {
    id: 'sub-multi-agent',
    title: '图 6：多智能体与多租户记忆隔离及共享命名空间拓扑图',
    caption:
      '生产级多智能体记忆需同时兼顾“私有工作区防越权”和“公共认知池共享”：各系统通过 bank_id/group_id/MemCube/Shared Block 构建细粒度访问边界。',
    width: 960,
    height: 290,
    groups: [
      { id: 'g-agents', x: 20, y: 20, w: 240, h: 250, label: '多智能体执行节点', tone: 'neutral' },
      { id: 'g-guard', x: 310, y: 20, w: 240, h: 250, label: '作用域校验与权限代理', tone: 'blue' },
      { id: 'g-spaces', x: 600, y: 20, w: 340, h: 250, label: '逻辑隔离 / 共享记忆空间', tone: 'forest' },
    ],
    nodes: [
      { id: 'a-1', x: 44, y: 64, w: 190, h: 58, title: 'Agent A（规划主控）', sublines: ['user_id + agent_id=planner'], tone: 'primary' },
      { id: 'a-2', x: 44, y: 170, w: 190, h: 58, title: 'Agent B（代码执行）', sublines: ['user_id + agent_id=coder'], tone: 'terracotta' },
      { id: 'm-gate', x: 334, y: 112, w: 192, h: 72, title: 'Context / Scope 鉴权代理', sublines: ['VikingProxy / bank_id / ACL', '校验 group_ids & cube_id'], tone: 'primary' },
      { id: 's-priv', x: 626, y: 54, w: 290, h: 58, title: '私有记忆分区（Private）', sublines: ['Agent 专属状态 / MemFS / Run Scope'], tone: 'default' },
      { id: 's-shared', x: 626, y: 130, w: 290, h: 58, title: '共享组织记忆（Shared Cube/Bank）', sublines: ['跨体共读 Shared Block / 公共图谱'], tone: 'forest' },
      { id: 's-audit', x: 626, y: 204, w: 290, h: 50, title: '写冲突串行保障', sublines: ['Saga 链 / Anchor Lock / Git Pre-Commit'], tone: 'dark' },
    ],
    edges: [
      { from: 'a-1', to: 'm-gate', fromSide: 'right', toSide: 'left', tone: 'primary', route: 'ortho-hv' },
      { from: 'a-2', to: 'm-gate', fromSide: 'right', toSide: 'left', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'm-gate', to: 's-priv', fromSide: 'right', toSide: 'left', label: '私有隔离', tone: 'default', route: 'ortho-hv' },
      { from: 'm-gate', to: 's-shared', fromSide: 'right', toSide: 'left', label: '受控共享', tone: 'forest', route: 'ortho-hv' },
      { from: 's-shared', to: 's-audit', fromSide: 'bottom', toSide: 'top', tone: 'dark' },
    ],
  },
};

export const FRAMEWORK_FLOW_DIAGRAMS: Record<string, DiagramSpec> = {
  mem0: {
    id: 'fw-mem0',
    title: 'Mem0 核心代码流：两阶段事实抽取 + ADD/UPDATE/DELETE/NOOP 状态机',
    caption:
      '对应源码 mem0/memory/main.py 与 mem0/vector_stores/pgvector.py：先提炼原子事实并向量召回 Top-5 旧记忆，经 LLM 决策改写后同步更新 entity_store 与 SQLite 历史表。',
    width: 960,
    height: 290,
    nodes: [
      { id: 'm-add', x: 24, y: 108, w: 146, h: 66, title: 'Memory.add()', sublines: ['校验 user/agent/run', 'Scope 过滤键生成'], tone: 'primary' },
      { id: 'm-ext', x: 214, y: 40, w: 168, h: 64, title: 'LLM 事实抽取', sublines: ['FACT_RETRIEVAL', '输出事实列表 + Embed'], tone: 'default' },
      { id: 'm-old', x: 214, y: 176, w: 168, h: 64, title: 'Top-5 旧记忆召回', sublines: ['vector_store.search', '建 0..N 整数映射表'], tone: 'default' },
      { id: 'm-dec', x: 432, y: 108, w: 186, h: 66, title: 'LLM 增量冲突决策', sublines: ['ADD / UPDATE / DELETE', '或 NOOP 跳过冗余'], tone: 'terracotta' },
      { id: 'm-pg', x: 676, y: 40, w: 256, h: 64, title: '主向量存储 (PGVector/Qdrant)', sublines: ['写入 Payload + expiration_date', 'HNSW / DiskANN 索引更新'], tone: 'primary' },
      { id: 'm-ent', x: 676, y: 176, w: 256, h: 64, title: 'Entity Store + SQLite 历史', sublines: ['_upsert_entity(0.95 合并)', 'SQLiteManager.add_history'], tone: 'forest' },
    ],
    edges: [
      { from: 'm-add', to: 'm-ext', fromSide: 'right', toSide: 'left', tone: 'primary', route: 'ortho-hv' },
      { from: 'm-ext', to: 'm-old', fromSide: 'bottom', toSide: 'top', label: '并行嵌入', tone: 'default' },
      { from: 'm-old', to: 'm-dec', fromSide: 'right', toSide: 'left', label: '新旧对照', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'm-dec', to: 'm-pg', fromSide: 'right', toSide: 'left', label: '执行CRUD', tone: 'primary', route: 'ortho-hv' },
      { from: 'm-dec', to: 'm-ent', fromSide: 'right', toSide: 'left', label: '关联&审计', tone: 'forest', route: 'ortho-hv' },
    ],
  },

  hindsight: {
    id: 'fw-hindsight',
    title: 'Hindsight 运行时流：PostgreSQL 单库 Retain / Recall (TEMPR) / Reflect',
    caption:
      '对应源码 hindsight_api/engine/memories/pg/recall.py 与 consolidator.py：单 PG 实例靠局部 HNSW + tsvector + 递归 CTE 完成四路并发召回，并后台巩固为 Mental Models。',
    width: 960,
    height: 332,
    groups: [
      { id: 'g-pg-core', x: 300, y: 18, w: 388, h: 258, label: 'PostgreSQL 单库统一引擎（pgvector + GIN + CTE）', tone: 'blue' },
    ],
    nodes: [
      { id: 'h-ret', x: 24, y: 46, w: 210, h: 66, title: 'Retain 摄入管线', sublines: ['fact_extraction + 实体消歧', 'causal_links + 合并嵌入'], tone: 'primary' },
      { id: 'h-rec', x: 24, y: 184, w: 210, h: 66, title: 'Recall (TEMPR 四路)', sublines: ['语义 + BM25 + 图 + 时序', 'RRF + Cross-Encoder'], tone: 'terracotta' },
      { id: 'h-sql1', x: 326, y: 50, w: 336, h: 62, title: 'UNION ALL 分类型局部 HNSW + GIN', sublines: ['idx_mu_emb_world / observation / experience', '消除 PARTITION BY 触发的 SeqScan'], tone: 'primary' },
      { id: 'h-sql2', x: 326, y: 132, w: 336, h: 56, title: 'memory_links 递归 CTE 图扩散', sublines: ['实体共现 / 因果 / 时序边扩展'], tone: 'default' },
      { id: 'h-obs', x: 326, y: 204, w: 336, h: 54, title: 'Consolidator 异步演化与失效标记', sublines: ['聚合 Facts → Observations(引文+proof_count)'], tone: 'forest' },
      { id: 'h-mm', x: 726, y: 112, w: 210, h: 74, title: 'Mental Models & Reflect', sublines: ['异步预计算结构化认知摘要', '运行时零延迟单行直读'], tone: 'dark' },
    ],
    edges: [
      { from: 'h-ret', to: 'h-sql1', fromSide: 'right', toSide: 'left', label: '事务写入', tone: 'primary' },
      { from: 'h-rec', to: 'h-sql1', fromSide: 'right', toSide: 'left', label: '单SQL查询', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'h-rec', to: 'h-sql2', fromSide: 'right', toSide: 'left', label: 'CTE扩散', tone: 'default', route: 'ortho-hv' },
      { from: 'h-sql1', to: 'h-obs', fromSide: 'right', toSide: 'right', dashed: true, label: '后台触发', tone: 'forest', curveOffset: 18 },
      { from: 'h-obs', to: 'h-mm', fromSide: 'right', toSide: 'bottom', label: 'refresh()', tone: 'dark', route: 'ortho-hv' },
      { from: 'h-mm', to: 'h-rec', fromSide: 'bottom', toSide: 'bottom', label: '最高优直读', dashed: true, tone: 'primary', route: 'curve-bottom', curveOffset: 150 },
    ],
  },

  openviking: {
    id: 'fw-openviking',
    title: 'OpenViking 运行时流：VikingFS 双层存储与 L0/L1/L2 分级检索',
    caption:
      '对应源码 openviking/retrieve/hierarchical_retriever.py 与 session/memory/extract_loop.py：内容与向量解耦，检索沿目录树从 L0/L1 逐步向 L2 预算内展开。',
    width: 960,
    height: 290,
    nodes: [
      { id: 'v-sess', x: 24, y: 42, w: 184, h: 64, title: 'Session Commit', sublines: ['会话轨迹同步归档', 'ExtractLoop + 自修复'], tone: 'primary' },
      { id: 'v-upd', x: 24, y: 180, w: 184, h: 64, title: 'MemoryUpdater', sublines: ['Patch 增量合并目录', 'CompileScheduler 编摘要'], tone: 'forest' },
      { id: 'v-fs', x: 278, y: 42, w: 224, h: 68, title: '内容层 VikingFS (AGFS)', sublines: ['L0(.abstract.md) ~256字', 'L1(.overview.md) · L2原文'], tone: 'terracotta' },
      { id: 'v-idx', x: 278, y: 176, w: 224, h: 68, title: '索引层 PGVector / VikingDB', sublines: ['VikingDBManagerProxy', 'URI + level + Scope DSL'], tone: 'default' },
      { id: 'v-ret', x: 564, y: 108, w: 178, h: 70, title: 'HierarchicalRetriever', sublines: ['IntentAnalyzer 意图分析', 'QUICK / THINKING 重排'], tone: 'primary' },
      { id: 'v-asm', x: 782, y: 108, w: 154, h: 70, title: 'ContextAssembler', sublines: ['时间衰减加权', 'Token 预算展开 L2'], tone: 'dark' },
    ],
    edges: [
      { from: 'v-sess', to: 'v-upd', fromSide: 'bottom', toSide: 'top', label: '异步抽取', tone: 'forest' },
      { from: 'v-upd', to: 'v-fs', fromSide: 'right', toSide: 'left', label: '写入Patch', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'v-upd', to: 'v-idx', fromSide: 'right', toSide: 'left', label: '更新向量', tone: 'default' },
      { from: 'v-fs', to: 'v-ret', fromSide: 'right', toSide: 'left', label: '读L0/L1', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'v-idx', to: 'v-ret', fromSide: 'right', toSide: 'left', label: '树路由定位', tone: 'primary', route: 'ortho-hv' },
      { from: 'v-ret', to: 'v-asm', fromSide: 'right', toSide: 'left', label: '预算裁剪', tone: 'dark' },
    ],
  },

  lightrag: {
    id: 'fw-lightrag',
    title: 'LightRAG 核心架构流：实体-关系双层向量索引 + PG(AGE)/Neo4j 增量合图',
    caption:
      '对应源码 lightrag/operate.py 与 lightrag/kg/postgres_impl.py：低层实体与高层主题双键并发检索，支持在单个 PostgreSQL 内融合 pgvector 与 Apache AGE。',
    width: 960,
    height: 290,
    nodes: [
      { id: 'lr-doc', x: 24, y: 108, w: 146, h: 66, title: '文档 / 记忆切片', sublines: ['file_fingerprint 去重', 'Chunk Token 切分'], tone: 'default' },
      { id: 'lr-ext', x: 214, y: 108, w: 186, h: 66, title: 'Entity & Relation 抽取', sublines: ['anchor_lock 并发锁保护', '超长触发描述重摘要'], tone: 'primary' },
      { id: 'lr-vdb', x: 458, y: 38, w: 224, h: 64, title: '三路向量空间 (VDB)', sublines: ['entities_vdb + relations_vdb', 'chunks_vdb (pgvector/Qdrant)'], tone: 'terracotta' },
      { id: 'lr-gdb', x: 458, y: 178, w: 224, h: 64, title: '属性图库 (AGE / Neo4j)', sublines: ['PG Apache AGE 版本守卫', '或 Neo4j / NetworkX'], tone: 'forest' },
      { id: 'lr-qry', x: 740, y: 108, w: 196, h: 70, title: '双层混合召回 (Mix)', sublines: ['Low/High Keywords 匹配', '1-hop 子图 + Chunk 配额'], tone: 'dark' },
    ],
    edges: [
      { from: 'lr-doc', to: 'lr-ext', fromSide: 'right', toSide: 'left', tone: 'primary' },
      { from: 'lr-ext', to: 'lr-vdb', fromSide: 'right', toSide: 'left', label: '双键向量', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'lr-ext', to: 'lr-gdb', fromSide: 'right', toSide: 'left', label: '增量合图', tone: 'forest', route: 'ortho-hv' },
      { from: 'lr-vdb', to: 'lr-qry', fromSide: 'right', toSide: 'left', label: '实体/主题', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'lr-gdb', to: 'lr-qry', fromSide: 'right', toSide: 'left', label: '子图邻域', tone: 'forest', route: 'ortho-hv' },
    ],
  },

  cognee: {
    id: 'fw-cognee',
    title: 'Cognee 核心管线流：ECL (Cognify) + DataPoint 三库双写 + Memify 增强',
    caption:
      '对应源码 cognee/api/v1/cognify/cognify.py 与 memify.py：以 Pydantic DataPoint 统一图节点和向量索引，本地 Kuzu/LanceDB 开发，生产平滑切换 Neo4j+PGVector。',
    width: 960,
    height: 290,
    nodes: [
      { id: 'cg-add', x: 24, y: 108, w: 144, h: 66, title: 'cognee.add()', sublines: ['文件/代码/文本接入', 'Dataset 隔离校验'], tone: 'default' },
      { id: 'cg-cog', x: 214, y: 108, w: 194, h: 66, title: 'cognify() DAG 管线', sublines: ['Chunk + Ontology 本体', 'LLM / GLiNER 构图'], tone: 'primary' },
      { id: 'cg-dp', x: 460, y: 40, w: 222, h: 64, title: 'DataPoint 三库落盘', sublines: ['Graph: Neo4j(死锁重试)/Kuzu', 'Vector: PGVector / LanceDB'], tone: 'terracotta' },
      { id: 'cg-mem', x: 460, y: 176, w: 222, h: 64, title: 'memify() 离线反刍增强', sublines: ['提炼推理规则与技能节点', 'Conflicts 路由与信用加权'], tone: 'forest' },
      { id: 'cg-sea', x: 740, y: 108, w: 196, h: 70, title: '有界邻域检索 (Search)', sublines: ['bounded_neighborhood', 'Triplet / GraphCompletion'], tone: 'dark' },
    ],
    edges: [
      { from: 'cg-add', to: 'cg-cog', fromSide: 'right', toSide: 'left', label: 'Task DAG', tone: 'primary' },
      { from: 'cg-cog', to: 'cg-dp', fromSide: 'right', toSide: 'left', label: '双写索引', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'cg-dp', to: 'cg-mem', fromSide: 'bottom', toSide: 'top', label: '二次提纯', tone: 'forest' },
      { from: 'cg-dp', to: 'cg-sea', fromSide: 'right', toSide: 'left', label: '图+向量', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'cg-mem', to: 'cg-sea', fromSide: 'right', toSide: 'left', label: '规则赋能', tone: 'forest', route: 'ortho-hv' },
    ],
  },

  graphiti: {
    id: 'fw-graphiti',
    title: 'Graphiti 双时态引擎流：Episode 消歧 + 非破坏式时间失效 + 零 LLM 混合检索',
    caption:
      '对应源码 graphiti_core/graphiti.py 与 edge_operations.py：写时按 Saga 链并发控制并将旧矛盾边标为 invalid_at；读时在 Neo4j/FalkorDB 内零 LLM 毫秒级返回。',
    width: 960,
    height: 300,
    nodes: [
      { id: 'gr-ep', x: 24, y: 112, w: 158, h: 66, title: 'add_episode()', sublines: ['Saga 顺序链控制', '附 reference_time'], tone: 'primary' },
      { id: 'gr-dedup', x: 230, y: 40, w: 194, h: 64, title: '实体抽取与多维消歧', sublines: ['LSH + 余弦 + LLM 消歧', '合并统一 EntityNode'], tone: 'default' },
      { id: 'gr-inv', x: 230, y: 180, w: 194, h: 68, title: '双时态矛盾失效检测', sublines: ['保留旧边不物理删除', '填充 invalid_at / expired_at'], tone: 'terracotta' },
      { id: 'gr-drv', x: 472, y: 112, w: 196, h: 68, title: 'Neo4j / FalkorDB / Kuzu', sublines: ['图内 Cosine + Lucene 全文', 'group_id 强隔离分区'], tone: 'forest' },
      { id: 'gr-ret', x: 748, y: 112, w: 190, h: 68, title: '零 LLM 混合检索 (search)', sublines: ['BFS 扩散 + RRF / MMR', 'Node Distance / CrossEncoder'], tone: 'dark' },
    ],
    edges: [
      { from: 'gr-ep', to: 'gr-dedup', fromSide: 'right', toSide: 'left', tone: 'primary', route: 'ortho-hv' },
      { from: 'gr-dedup', to: 'gr-inv', fromSide: 'bottom', toSide: 'top', label: '边冲突校验', tone: 'terracotta' },
      { from: 'gr-dedup', to: 'gr-drv', fromSide: 'right', toSide: 'left', tone: 'default', route: 'ortho-hv' },
      { from: 'gr-inv', to: 'gr-drv', fromSide: 'right', toSide: 'left', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'gr-drv', to: 'gr-ret', fromSide: 'right', toSide: 'left', label: '毫秒级返回', tone: 'dark' },
    ],
  },

  letta: {
    id: 'fw-letta',
    title: 'Letta (MemGPT) 运行时流：Agent 自主分层分页 + 2026 Git-backed MemFS',
    caption:
      '对应源码 letta-code/src/agent/memory-filesystem.ts 与 memory-git.ts：Agent 亲自调用工具维护常驻系统块，底层由 Git Pre-Commit 约束校验与 PostgreSQL pgvector 档案库支撑。',
    width: 960,
    height: 290,
    nodes: [
      { id: 'lt-llm', x: 24, y: 108, w: 174, h: 68, title: 'Agent 推理主循环', sublines: ['system/ 块常驻 Prompt', '自主决定何时读写记忆'], tone: 'primary' },
      { id: 'lt-tool', x: 256, y: 40, w: 196, h: 64, title: '自主记忆工具原语', sublines: ['core_memory_replace', '编辑 .letta/.../memory/*.md'], tone: 'terracotta' },
      { id: 'lt-arch', x: 256, y: 178, w: 196, h: 64, title: 'Archival 按需分页检索', sublines: ['archival_memory_search', 'grep / PG pgvector 分页'], tone: 'default' },
      { id: 'lt-audit', x: 514, y: 40, w: 196, h: 64, title: '约束审计与冲突修复', sublines: ['pre-commit hook 校验', 'memory-conflict-repair'], tone: 'warn' },
      { id: 'lt-git', x: 760, y: 108, w: 176, h: 70, title: 'Git MemFS + PG Server', sublines: ['Git Commit 留痕跨端同步', 'V1/Server PG pgvector'], tone: 'dark' },
    ],
    edges: [
      { from: 'lt-llm', to: 'lt-tool', fromSide: 'right', toSide: 'left', label: '主动写入', tone: 'terracotta', route: 'ortho-hv' },
      { from: 'lt-llm', to: 'lt-arch', fromSide: 'right', toSide: 'left', label: '按需拉取', tone: 'default', route: 'ortho-hv' },
      { from: 'lt-tool', to: 'lt-audit', fromSide: 'right', toSide: 'left', label: '合规拦截', tone: 'warn' },
      { from: 'lt-audit', to: 'lt-git', fromSide: 'right', toSide: 'left', label: 'Commit', tone: 'dark', route: 'ortho-hv' },
      { from: 'lt-arch', to: 'lt-git', fromSide: 'right', toSide: 'left', label: 'PG/FS 读', tone: 'primary', route: 'ortho-hv' },
    ],
  },

  memos: {
    id: 'fw-memos',
    title: 'MemOS 三元记忆架构流：MemCube 多基质调度与 MemScheduler 异步流水线',
    caption:
      '对应源码 src/memos/mem_os/core.py、tree.py 与 kv.py：MemScheduler 异步重组树形文本记忆，并将稳定热点知识下沉为 Activation KV Cache 与 Parametric LoRA。',
    width: 960,
    height: 300,
    groups: [
      { id: 'g-cube', x: 454, y: 20, w: 486, h: 260, label: 'MemCube 标准化记忆容器（支持多 Agent 挂载与权限共享）', tone: 'forest' },
    ],
    nodes: [
      { id: 'mo-core', x: 24, y: 112, w: 164, h: 68, title: 'MOSCore 控制面', sublines: ['user_id + cube_id 鉴权', '同步 chat / search 接口'], tone: 'primary' },
      { id: 'mo-sch', x: 238, y: 112, w: 174, h: 68, title: 'MemScheduler 异步调度', sublines: ['消息队列 + 后台线程池', 'Reorganizer 图重组'], tone: 'terracotta' },
      { id: 'mo-txt', x: 478, y: 52, w: 214, h: 64, title: 'TextualMemory (Tree)', sublines: ['Working / Long-Term / User', 'TaskGoalParser + Reranker'], tone: 'primary' },
      { id: 'mo-kv', x: 478, y: 132, w: 214, h: 62, title: 'ActivationMemory (KV)', sublines: ['from_textual_memory()', 'vLLM 激活前缀零重算'], tone: 'forest' },
      { id: 'mo-lora', x: 478, y: 208, w: 214, h: 58, title: 'ParametricMemory (LoRA)', sublines: ['高频技能微调固化进权重'], tone: 'dark' },
      { id: 'mo-db', x: 734, y: 112, w: 186, h: 72, title: 'Neo4j / PG + Qdrant', sublines: ['PostgresGraphDB / Neo4j', 'Qdrant / Milvus 向量索引'], tone: 'default' },
    ],
    edges: [
      { from: 'mo-core', to: 'mo-sch', fromSide: 'right', toSide: 'left', label: '异步投递', tone: 'terracotta' },
      { from: 'mo-sch', to: 'mo-txt', fromSide: 'right', toSide: 'left', tone: 'primary', route: 'ortho-hv' },
      { from: 'mo-sch', to: 'mo-kv', fromSide: 'right', toSide: 'left', tone: 'forest', route: 'ortho-hv' },
      { from: 'mo-txt', to: 'mo-kv', fromSide: 'bottom', toSide: 'top', label: '预热转化', dashed: true, tone: 'forest' },
      { from: 'mo-kv', to: 'mo-lora', fromSide: 'bottom', toSide: 'top', label: '权重巩固', dashed: true, tone: 'dark' },
      { from: 'mo-txt', to: 'mo-db', fromSide: 'right', toSide: 'left', label: '树图/向量', tone: 'default', route: 'ortho-hv' },
    ],
  },
};
