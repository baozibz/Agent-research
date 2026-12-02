export type MemoryCategory = 'pg-vector-fs' | 'graph-temporal-os';

export type TaskId =
  | 'chat-personalization'
  | 'temporal-facts'
  | 'multihop-graph'
  | 'pg-single-stack'
  | 'autonomous-state'
  | 'context-budget';

export interface CapabilityDimension {
  summary: string;
  detail: string;
  level: string;
}

export interface MemoryFramework {
  id: string;
  name: string;
  shortName: string;
  repo: string;
  maintainer: string;
  license: string;
  language: string;
  category: MemoryCategory;
  categoryLabel: string;
  starTier: string;
  starCountNumeric: number;
  tagline: string;
  paradigm: string;
  paradigmAxisX: number; // 0 = Flat Fact/Block Store, 100 = Graph/Hierarchical Context DB
  paradigmAxisY: number; // 0 = App/SDK Middleware, 100 = Self-Evolving OS / Temporal Engine
  scores: {
    extraction: number;
    retrieval: number;
    temporal: number;
    storageFlex: number;
    contextEfficiency: number;
    ecosystem: number;
    dx: number;
  };
  storageProfile: {
    primaryEngine: string;
    pgSupport: string;
    neo4jSupport: string;
    vectorAndFsSupport: string;
    deploymentFootprint: string;
  };
  capabilities: {
    memoryModel: CapabilityDimension;
    ingestion: CapabilityDimension;
    retrieval: CapabilityDimension;
    temporalAndConflict: CapabilityDimension;
    multiAgentAndIsolation: CapabilityDimension;
  };
  functionalDetails: {
    memoryHierarchy: string;
    extractionPipeline: string;
    conflictAndTemporal: string;
    retrievalAndReranking: string;
    consolidationAndDecay: string;
    storageAndIndexing: string;
    isolationAndMultiAgent: string;
    servingAndProtocols: string;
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

export interface StorageEngineBenchmark {
  id: string;
  name: string;
  category: string;
  dataModel: string;
  vectorAndFullText: string;
  multiHopGraph: string;
  acidAndOps: string;
  representativeSystems: string;
  idealScenario: string;
  limitations: string;
}

export interface FunctionalSubsystemTopic {
  id:
    | 'layering'
    | 'extraction_conflict'
    | 'storage_pg_neo4j'
    | 'retrieval_fusion'
    | 'consolidation_decay'
    | 'multi_agent_isolation';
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

export interface TaskProfile {
  id: TaskId;
  label: string;
  shortDesc: string;
  keyRequirements: string;
  evaluations: Record<string, { score: number; reason: string }>;
}

export interface ScenarioRecommendation {
  id: string;
  title: string;
  context: string;
  primaryId: string;
  runnerUpId: string;
  recommendedStorage: string;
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

export const MEMORY_FRAMEWORKS: MemoryFramework[] = [
  {
    id: 'mem0',
    name: 'Mem0',
    shortName: 'Mem0',
    repo: 'mem0ai/mem0',
    maintainer: 'Mem0 AI',
    license: 'Apache-2.0',
    language: 'Python / TypeScript',
    category: 'pg-vector-fs',
    categoryLabel: '事实抽取 / 混合检索中间件',
    starTier: '69.8k Stars',
    starCountNumeric: 69817,
    tagline: '高普及度通用记忆中间件：两阶段 LLM 事实提取 + ADD/UPDATE/DELETE/NOOP 增量消解',
    paradigm: 'Fact-Extraction + Pluggable Vector/Entity Store',
    paradigmAxisX: 28,
    paradigmAxisY: 36,
    scores: {
      extraction: 4.5,
      retrieval: 4.0,
      temporal: 3.0,
      storageFlex: 5.0,
      contextEfficiency: 4.0,
      ecosystem: 5.0,
      dx: 5.0,
    },
    storageProfile: {
      primaryEngine: 'Qdrant / PGVector / 20+ 可插拔向量库 + SQLite 审计日志',
      pgSupport: '原生支持（mem0/vector_stores/pgvector.py，支持 HNSW / IVFFlat / DiskANN）',
      neo4jSupport: '社区版偏向量与实体向量集合；完整 Neo4j 图谱记忆主要面向企业/托管栈',
      vectorAndFsSupport: '支持 Qdrant、Milvus、Chroma、Redis、Valkey、Supabase、Elasticsearch 等 25+ 后端',
      deploymentFootprint: '极低：pip install mem0ai 即可本地直跑，或对接现有 Postgres/Qdrant',
    },
    capabilities: {
      memoryModel: {
        level: 'User / Agent / Run 三级作用域',
        summary: '以原子化自然语言事实（Fact）+ 实体向量关联为核心，配合 SQLite 变更历史表',
        detail:
          '每条记忆存储为带向量 Embedding、hash、created_at/updated_at、expiration_date 与 user_id/agent_id/run_id 过滤键的 Payload。',
      },
      ingestion: {
        level: '两阶段 LLM 决策管线',
        summary: 'Extract Facts → Top-5 相似记忆召回 → LLM 判定 ADD / UPDATE / DELETE / NOOP',
        detail:
          '写入时先抽取事实，再检索库中相似旧记忆作为上下文，交由 LLM 决定新增、合并覆盖、逻辑删除或跳过，避免冗余堆积。',
      },
      retrieval: {
        level: 'Vector + Entity Store 混合',
        summary: '主向量召回 + 可选 Reranker 重排 + entity_store 关联记忆扩展',
        detail:
          '支持基于 user_id/agent_id/run_id 与 metadata 的精确过滤检索，并自动剔除超过 expiration_date 的过期条目。',
      },
      temporalAndConflict: {
        level: '覆盖更新型消解',
        summary: '通过 UPDATE/DELETE 直接修正冲突事实，并在 SQLite 记录前值与后值审计轨迹',
        detail:
          '默认采用现状覆盖策略以控制检索体积，对历史“当时真实但现已失效”的多跳时序追溯弱于双时态图谱。',
      },
      multiAgentAndIsolation: {
        level: 'Session Scope 隔离',
        summary: '通过 user_id / agent_id / run_id 组合键实现多租户与跨 Agent 共享隔离',
        detail:
          '所有向量读写均强制校验至少存在一个作用域标识，并支持 project 级自定义提取 Prompt 与敏感字段脱敏。',
      },
    },
    functionalDetails: {
      memoryHierarchy:
        '围绕 user_id（长期画像）、agent_id（智能体角色知识）与 run_id（单次会话/任务轨迹）三层命名空间建模；同时维护独立的 entity_store 向量集合记录实体到 linked_memory_ids 的映射。',
      extractionPipeline:
        'Memory.add() 在 infer=True 时调用 LLM 将原始对话切片提炼为独立事实数组，并行生成 Embedding；当 infer=False 时支持跳过抽取直写向量库，降低批导入延迟。',
      conflictAndTemporal:
        '先对每条新事实执行 top-5 向量相似检索，再将新旧事实交给第二轮 LLM 输出 ADD/UPDATE/DELETE/NOOP 动作并映射整数临时 ID 防幻觉；每次变更同步写入 SQLiteManager.add_history()。',
      retrievalAndReranking:
        'Memory.search() 对查询做 Embedding 后调用底层 vector_store.search()，过滤 payload_is_expired 过期项，并可配置 Cohere / SentenceTransformer / LLM Reranker 二次精排。',
      consolidationAndDecay:
        '主要依赖写入期即时合并（UPDATE）与 TTL expiration_date 软过期，无后台重计算 Mental Model 或异步社区聚类机制，结构轻量但依赖写入期 LLM 延迟。',
      storageAndIndexing:
        'mem0/vector_stores/pgvector.py 支持 HNSW（m/ef_construct）、IVFFlat 与 pgvectorscale DiskANN 索引；SQLiteManager 默认本地落盘变更历史；可无缝替换 Qdrant/Milvus/Redis。',
      isolationAndMultiAgent:
        '_build_filters_and_metadata() 将 user_id/agent_id/run_id 注入向量 payload 并做严格 scope 隔离，不同 Agent 可通过共享同一 user_id 实现跨智能体画像协同。',
      servingAndProtocols:
        '提供同步 Memory 与全异步 AsyncMemory 双客户端、TypeScript SDK、REST Server 与 MCP 集成能力，接入成本行业最低。',
    },
    architectureSummary:
      'Mem0 将“记忆写入”抽象为面向应用层的两阶段 LLM 事实精炼与增量状态机（ADD/UPDATE/DELETE/NOOP），并将向量持久化解耦为 25+ 可插拔适配器，以极低的心智负担成为个性化对话记忆的事实标准。',
    architectureLayers: [
      'API 与作用域层：Memory / AsyncMemory 校验 user_id / agent_id / run_id 与敏感字段过滤',
      '事实提炼与消解层：LLM Fact Extractor + Top-5 相似检索 + ADD/UPDATE/DELETE/NOOP 决策器',
      '实体索引层：entity_store 向量集合按 0.95 相似度阈值归一化实体并维护 linked_memory_ids',
      '可插拔存储与审计层：PGVector / Qdrant / Milvus / Redis 向量存储 + SQLiteManager 变更历史库',
    ],
    codeSnippetTitle: 'mem0/memory/main.py — 两阶段事实消解与实体关联核心流',
    codeSnippet: `from mem0 import Memory

m = Memory.from_config({
    "vector_store": {
        "provider": "pgvector",
        "config": {"host": "localhost", "port": 5432, "dbname": "agent_mem", "hnsw": True}
    }
})
# 内部执行: 1) Fact Extraction -> 2) Search Top-5 -> 3) ADD/UPDATE/DELETE/NOOP -> 4) _upsert_entity
m.add(messages, user_id="u_1024", metadata={"source": "support_chat"})
hits = m.search("用户最近迁移到哪个数据库？", user_id="u_1024", limit=5)`,
    maturityAndDx: {
      ecosystemSummary: '接近 7 万 Star，生态最庞大、向量后端覆盖最全，几乎被所有主流 Agent 框架原生集成。',
      extensibility: '支持自定义 Fact Extraction / Update Prompt、自定义 Reranker 与 Custom VectorStore 适配器。',
      dxHighlights: [
        '5 行代码即可完成接入，Python/TS API 极简直观，文档与示例极其丰富。',
        '支持 PGVector（含 HNSW/DiskANN）与本地 SQLite 零额外中间件快速验证。',
      ],
      knownFrictions: [
        '每次 add() 默认触发两轮串行 LLM 调用（抽取 + 消解），高频写入吞吐受限且 Token 成本较高。',
        '开源核心以扁平事实为主，复杂多跳关系与“历史时点真相”追溯能力弱于 Graphiti/Hindsight。',
      ],
      productionRisk: '高并发场景需开启异步队列包装 add()，并显式配置 expiration_date 与定期清理防向量膨胀。',
    },
    bestFor: ['跨会话用户画像与偏好个性化', '已有 PGVector/Qdrant 底座的快速记忆增强', '轻量级客服/助手记忆层'],
    avoidWhen: ['需要严格双时态历史真相审计（当时对 vs 现在对）', '重度多跳代码/文档知识图谱推理'],
  },
  {
    id: 'hindsight',
    name: 'Hindsight',
    shortName: 'Hindsight',
    repo: 'vectorize-io/hindsight',
    maintainer: 'Vectorize.io',
    license: 'MIT',
    language: 'Python (FastAPI / asyncpg)',
    category: 'pg-vector-fs',
    categoryLabel: '单库 PG 学习型记忆引擎',
    starTier: '64.3k Stars',
    starCountNumeric: 64342,
    tagline: '全栈押注 PostgreSQL 单库的“会学习”记忆引擎：Retain / Recall / Reflect 与 TEMPR 四路召回',
    paradigm: 'Single-DB PostgreSQL (pgvector + tsvector + Recursive CTE) + Mental Models',
    paradigmAxisX: 62,
    paradigmAxisY: 88,
    scores: {
      extraction: 5.0,
      retrieval: 5.0,
      temporal: 4.5,
      storageFlex: 3.5,
      contextEfficiency: 4.5,
      ecosystem: 4.5,
      dx: 4.5,
    },
    storageProfile: {
      primaryEngine: 'PostgreSQL 单库统一底座（asyncpg + pgvector + tsvector + JSONB + Recursive CTE）',
      pgSupport: '深度原教旨主义 PG 架构：分 fact_type 部分 HNSW 索引、GIN 全文索引、递归 CTE 图遍历与只读副本分流',
      neo4jSupport: '有意拒绝 Neo4j 等独立图库，所有实体共现/因果/时序图均以 memory_links 关系表 + 递归 CTE 实现',
      vectorAndFsSupport: 'pgvector（支持 vchord / HNSW partial index），配合 Alembic 精细化索引迁移体系',
      deploymentFootprint: '极简生产运维：只需一个 PostgreSQL（支持 pgvector），单连接串解决向量、全文、图与事务',
    },
    capabilities: {
      memoryModel: {
        level: '三层认知金字塔',
        summary: 'Raw Facts（world / experience）→ Consolidated Observations → Pre-computed Mental Models',
        detail:
          '底层按 world（外部事实）、experience（Agent 经历）、observation（归纳信念）区分，顶层沉淀结构化 Mental Model 宏观认知。',
      },
      ingestion: {
        level: 'Retain 结构化管线',
        summary: 'fact_extraction + 实体消歧 + 时序/因果链接构建 + 批处理 Embedding',
        detail:
          '写入阶段在事务内完成事实切片、实体标签归并、causal_links 与 temporal 区间解析，并投递后台巩固队列。',
      },
      retrieval: {
        level: 'TEMPR 四路并行 + RRF',
        summary: 'pgvector 部分 HNSW 语义 + tsvector BM25 + 递归 CTE 图遍历 + 时间范围检索 → RRF + Cross-Encoder',
        detail:
          '使用 UNION ALL 按 fact_type 拆分子查询以激活部分 HNSW 索引，避免 PARTITION BY 引发全表扫描，再经 Cross-Encoder 精排。',
      },
      temporalAndConflict: {
        level: '非破坏式观察演化',
        summary: '不粗暴覆盖旧事实，而是在 Consolidation 中形成带引文与失效标记的 Observation 历史',
        detail:
          '支持 invalidated_memory_units 与 observation_history 溯源，配合 chinese_temporal_periods 等多语言时序窗口解析。',
      },
      multiAgentAndIsolation: {
        level: 'Memory Bank 隔离模型',
        summary: '基于 bank_id 隔离读写、局部 HNSW 索引、模板配置与 Bank 级并发预算控制',
        detail:
          '支持 bank_aliases、tags_match（any/all）与 tag_groups 细粒度权限与标签过滤，可按银行/租户迁移快照。',
      },
    },
    functionalDetails: {
      memoryHierarchy:
        '检索时遵循严密认知阶梯：优先读取零延迟预计算的 Mental Models（结构化宏观摘要）→ 其次命中后台巩固生成的 Observations（去重演化信念）→ 兜底回查 Raw Facts（原始事实引文）。',
      extractionPipeline:
        'engine/retain/orchestrator.py 协同 fact_extraction、entity_processing 与 link_creation 提取四类边（实体、时序、语义、因果），通过 embedding_coalescer 合并批请求降低延迟。',
      conflictAndTemporal:
        'engine/consolidation/consolidator.py 与 triage.py 在后台异步聚类新入库事实，对矛盾或演化信息保留引文计数与失效时间轴，不丢失原始证据链。',
      retrievalAndReranking:
        'engine/memories/pg/recall.py 将语义与 tsvector BM25 合入单条 UNION ALL SQL（按 fact_type 命中部分 HNSW 索引），并行执行 pg/graph.py 图扩散与时间过滤，经 RRF 与 Jina/MLX/本地 Cross-Encoder 重排。',
      consolidationAndDecay:
        '后台异步维护队列（graph_maintenance_queue）与 mental_model_refresh.py 自动刷新预设问题的认知摘要，使运行时 Reflect/读取成本大幅下降。',
      storageAndIndexing:
        '全栈基于 PostgreSQL：部分 HNSW 索引（idx_mu_emb_world/observation/experience）、GIN tsvector 索引、trgm 实体模糊索引（entity_kind_partial_trgm_index）与递归 CTE 图边表。',
      isolationAndMultiAgent:
        '所有核心表与索引均以 bank_id 为分区键（如 memory_links_bank_id_index），配合 db_budget 与 fact_budget 防止单租户爆库，支持多智能体按 bank 共享或隔离。',
      servingAndProtocols:
        '提供 FastAPI HTTP 服务、原生 MCP Server（api/mcp.py）、Python/Node 客户端及只读副本读写分离配置。',
    },
    architectureSummary:
      'Hindsight 是“PostgreSQL 单库极致工程化”的代表作：它证明无需堆砌 Qdrant + Neo4j + Elastic 三套数据库，仅靠 PG 的部分 HNSW 索引、tsvector GIN 与递归 CTE 即可驱动 Retain/Recall/Reflect 三位一体的学习型记忆闭环。',
    architectureLayers: [
      '认知操作接口层：Retain（写入提炼）、Recall（四路召回）、Reflect（Agentic 深度综合）与 MCP/HTTP API',
      '后台学习与巩固层：Consolidator 将零散 Facts 聚类为 Observations，并异步刷新预计算 Mental Models',
      'TEMPR 多路检索层：UNION ALL 语义/BM25 混合 SQL + 时间窗筛选 + 图扩散（link_expansion）+ Cross-Encoder',
      'PostgreSQL 统一存储层：asyncpg 连接池 + 部分 HNSW 索引 + GIN 全文 + 递归 CTE 图表 + Alembic 迁移',
    ],
    codeSnippetTitle: 'hindsight_api/engine/memories/pg/recall.py — 单 SQL 分类型激活部分 HNSW 索引',
    codeSnippet: `# 使用 UNION ALL 按 fact_type 拆分，确保 PG 规划器命中部分 HNSW 索引而非 SeqScan
SELECT id, text, 1 - (embedding <=> $1::vector) AS sim
FROM memory_units
WHERE bank_id = $2 AND fact_type = 'world' AND invalidated_at IS NULL
ORDER BY embedding <=> $1::vector LIMIT $3
UNION ALL
SELECT id, text, 1 - (embedding <=> $1::vector) AS sim
FROM memory_units
WHERE bank_id = $2 AND fact_type = 'observation' AND invalidated_at IS NULL
ORDER BY embedding <=> $1::vector LIMIT $3;`,
    maturityAndDx: {
      ecosystemSummary: 'MIT 开源且社区飙升至 64k+ Stars，成为 2026 年“单库 PG 记忆底座”最具影响力的标杆项目。',
      extensibility: '支持自定义 Directives 约束、Bank 模板、多 LLM 路由（multi_llm）及本地 MLX/Cross-Encoder 推理。',
      dxHighlights: [
        '一条 PostgreSQL 连接串即可具备向量、全文、图遍历与事务 ACID，彻底消除跨库一致性难题。',
        'Mental Models 预计算机制让 Agent 启动注入几乎零延迟，大幅节省在线推理 Token。',
      ],
      knownFrictions: [
        '深度绑定 PostgreSQL 高级特性与 Alembic 迁移，无法像 Mem0 那样随意切换轻量级内存/Chroma 后端。',
        '百万级以上超深 5-6 跳复杂图遍历性能仍不及专有内存图引擎（如 Neo4j/FalkorDB）。',
      ],
      productionRisk: '需合理设置 HNSW ef_search 与后台 consolidation worker 并发，避免高写入时占用 PG 连接池。',
    },
    bestFor: ['希望用单一 PostgreSQL 统一承接向量+全文+图记忆的生产团队', '需要长期演化观察与高质量召回的助手/客服', '重视 ACID 备份与读写分离的企业部署'],
    avoidWhen: ['要求极简零数据库本地嵌入式脚本', '超大规模深多跳图谱分析（5 跳以上复杂拓扑）'],
  },
  {
    id: 'openviking',
    name: 'OpenViking',
    shortName: 'OpenViking',
    repo: 'volcengine/OpenViking',
    maintainer: '字节跳动 / 火山引擎 (Volcengine)',
    license: 'AGPL-3.0',
    language: 'Python / C++ / Go (AGFS)',
    category: 'pg-vector-fs',
    categoryLabel: '虚拟文件系统上下文数据库',
    starTier: '43.1k Stars',
    starCountNumeric: 43079,
    tagline: '以虚拟文件系统（viking://）统一 Memory/Knowledge/Skill：L0/L1/L2 分级加载与自迭代目录树',
    paradigm: 'Virtual Filesystem Context DB (VikingFS + L0/L1/L2 Hierarchical Retriever)',
    paradigmAxisX: 52,
    paradigmAxisY: 82,
    scores: {
      extraction: 4.5,
      retrieval: 4.5,
      temporal: 3.5,
      storageFlex: 4.5,
      contextEfficiency: 5.0,
      ecosystem: 4.5,
      dx: 4.0,
    },
    storageProfile: {
      primaryEngine: 'VikingFS（AGFS 内容层）+ VikingDB / PGVector / OpenGauss（向量索引层）+ SQL 编译元数据',
      pgSupport: '提供 pgvector_adapter.py 与 compile_store_postgres.py，支持 PostgreSQL 作为向量与状态编译后端',
      neo4jSupport: '不依赖图数据库，改用树形文件系统路径拓扑（viking:// URI）+ 交叉引用关系替代传统图谱',
      vectorAndFsSupport: '双层解耦：RAGFS 存储原文与 .abstract.md/.overview.md，索引层支持本地 C++/Python 向量引擎、VikingDB 与 SQLite',
      deploymentFootprint: '中等：支持本地嵌入式（SQLite + Local VectorDB）与企业分布式集群部署',
    },
    capabilities: {
      memoryModel: {
        level: '文件系统树形三层披露',
        summary: '将记忆、文档与 Skill 统一挂载为 viking:// 目录，每个目录自动生成 L0 摘要与 L1 概览',
        detail:
          'L0（.abstract.md 约 256 字）用于粗筛；L1（.overview.md 约 4000 字）用于目录导航；L2 保留原始完整上下文按需展开。',
      },
      ingestion: {
        level: 'Session Commit + ExtractLoop',
        summary: '会话结束同步提交记录，后台 ExtractLoop 提取多类记忆并以 JSON Patch 增量合并',
        detail:
          '支持用户画像、偏好、实体、事件与 Agent 经验轨迹（trajectory）抽取，自动修复非法 URI 与格式异常。',
      },
      retrieval: {
        level: 'HierarchicalRetriever 分层检索',
        summary: 'IntentAnalyzer 意图拆解 → 目录树优先队列递归下钻 → QUICK / THINKING 重排与上下文预算装配',
        detail:
          '支持仅召回 L0/L1 省去原文 Token，或通过 context_assembler 按预算动态决定哪些节点展开至 L2。',
      },
      temporalAndConflict: {
        level: '目录 Patch 与衰减保护',
        summary: 'MemoryUpdater 通过结构化 Patch 合并冲突记忆，支持 events_time_decay_protection',
        detail:
          '在检索期结合时间衰减权重排序，并保留 experience_lineage 经验演化血缘用于自我迭代。',
      },
      multiAgentAndIsolation: {
        level: 'URI 空间与租户代理隔离',
        summary: '按 viking://user/{id}/、viking://agent/{id}/ 路径隔离，由 VikingDBManagerProxy 绑定权限上下文',
        detail:
          '支持账户级 Scope DSL、隐私脱敏恢复（privacy/session_extractor）与多 Agent 共享技能/资源挂载。',
      },
    },
    functionalDetails: {
      memoryHierarchy:
        '打破传统“扁平 Chunk 池”黑盒，用类 POSIX 虚拟文件系统（viking://）组织长期记忆、知识库与可执行 Skills，人类与 Agent 均可直接 ls/grep/tree 检查记忆目录结构。',
      extractionPipeline:
        'openviking/session/memory/extract_loop.py 驱动 ExtractLoop 异步处理会话轨迹，通过 extraction_output_protocol 生成结构化记忆操作并具备 _retryable_resolution_issues 自动纠偏机制。',
      conflictAndTemporal:
        'memory_updater.py 与 merge_op 模块对比目标 URI 下既有记忆文件，计算语义增量与冲突合并补丁；支持配置 TTL 过期策略（scheduling/expiry/service.py）与时间衰减保护。',
      retrievalAndReranking:
        'HierarchicalRetriever 先通过语义索引定位高相关目录，沿目录树逐级比对 L0/L1 摘要，THINKING 模式调用 Rerank 模型精排，再由 context_assembler/budget.py 依剩余 Token 预算装配 L2。',
      consolidationAndDecay:
        'consolidation_context_provider 与 agent_evolution_service 持续将高频任务轨迹蒸馏为可复用经验记忆与 Skill 补丁，实现跨会话自我演进。',
      storageAndIndexing:
        'storage/viking_fs 管理底层内容与快照；storage/vectordb_adapters 同时兼容本地嵌入式引擎、pgvector_adapter.py、opengauss_adapter.py 与云端 VikingDB；compile_store_sql 支持 SQLite/MySQL/Postgres。',
      isolationAndMultiAgent:
        '所有检索与写入必须经过绑定 RequestContext 的 VikingDBManagerProxy 与 memory_isolation_handler，保证多租户账户哈希与目录 ACL 严格隔离。',
      servingAndProtocols:
        '提供 FastAPI HTTP Server、MCP Service（service/mcp_service.py）、pyagfs 客户端及内置参考机器人 VikingBot。',
    },
    architectureSummary:
      'OpenViking 用“操作系统目录树 + 渐进式披露（L0/L1/L2）”重构了 Agent 上下文与记忆基础设施：既保留了向量检索的语义灵活性，又赋予开发者可观测、可 grep、可按 Token 预算逐层展开的确定性工程体验。',
    architectureLayers: [
      'URI 协议与接入层：viking:// 统一命名空间 + FastAPI / MCP Service + 权限代理 VikingDBManagerProxy',
      '分级检索与装配层：IntentAnalyzer → HierarchicalRetriever（L0/L1/L2）→ Rerank → ContextAssembler Token 预算器',
      '记忆自迭代与抽取层：Session Commit → ExtractLoop（结构化抽取+修复）→ MemoryUpdater Patch 合并',
      '双层解耦存储层：VikingFS / AGFS（内容与摘要文件）+ VikingDB / PGVector / OpenGauss（向量与编译元数据）',
    ],
    codeSnippetTitle: 'openviking/retrieve/hierarchical_retriever.py — L0/L1/L2 分级检索入口',
    codeSnippet: `retriever = HierarchicalRetriever(vector_store=viking_db, embedder=embedder, rerank_client=reranker)
result = await retriever.retrieve(
    ctx=req_ctx,
    query=TypedQuery(text="定位上周排查 PostgreSQL 死锁的经验", target_directories=["viking://agent/ops/memories/"]),
    mode=RetrieverMode.THINKING,   # QUICK 仅向量评分; THINKING 触发目录重排
    level=[0, 1],                  # 先召回 L0(.abstract.md)/L1(.overview.md)，按预算按需展开 L2
    events_time_decay_protection="7d",
)`,
    maturityAndDx: {
      ecosystemSummary: '开源后迅速突破 43k Stars，是字节火山引擎在 Context Engineering 方向的核心开源底座。',
      extensibility: '支持自定义 MemoryTypeRegistry Schema、多源挂载（file/memory_source）及可插拔向量后端。',
      dxHighlights: [
        'L0/L1/L2 渐进式披露显著降低长上下文 Token 浪费，检索路径完全白盒可追踪。',
        '支持 PostgreSQL/pgvector、OpenGauss、SQLite 与本地引擎，既能单机跑也能企业级扩展。',
      ],
      knownFrictions: [
        'AGPL-3.0 协议对部分闭源商业 SaaS 内嵌分发存在合规审查门槛。',
        '为目录自动维护 .abstract.md 与 .overview.md 会产生额外的摘要编译开销。',
      ],
      productionRisk: '大规模目录树高频写入时需监控 compile_scheduler 积压，避免 L0/L1 摘要滞后于 L2 原文。',
    },
    bestFor: ['上下文 Token 预算极度敏感的长程 Coding / Research Agent', '需要人类直接审计与调试记忆目录的团队', '统一管理 Memory + Docs + Skills 的一体化底座'],
    avoidWhen: ['无法接受 AGPL-3.0 协议的闭源商用分发', '只需要简单平铺 Key-Value 画像的极简对话机器人'],
  },
  {
    id: 'lightrag',
    name: 'LightRAG',
    shortName: 'LightRAG',
    repo: 'HKUDS/LightRAG',
    maintainer: 'HKUDS（香港大学数据智能实验室）',
    license: 'MIT',
    language: 'Python',
    category: 'graph-temporal-os',
    categoryLabel: '双层图谱 + 向量增量记忆',
    starTier: '41.0k Stars',
    starCountNumeric: 41000,
    tagline: 'EMNLP 2025 代表作：实体/关系双层键值索引 + 增量图谱合并 + PG(Apache AGE)/Neo4j 双擎兼容',
    paradigm: 'Dual-Level Graph + Vector Retrieval (Low-Level Entity + High-Level Theme)',
    paradigmAxisX: 82,
    paradigmAxisY: 56,
    scores: {
      extraction: 4.5,
      retrieval: 4.5,
      temporal: 3.0,
      storageFlex: 5.0,
      contextEfficiency: 4.5,
      ecosystem: 5.0,
      dx: 4.5,
    },
    storageProfile: {
      primaryEngine: 'KV + Vector + Graph 三抽象存储槽（支持全 PG 一体化或 Neo4j + Qdrant 组合）',
      pgSupport: '行业罕见的原生 PG 全家桶支持：postgres_impl.py 集成了 pgvector（strict_order HNSW）+ Apache AGE 图扩展！',
      neo4jSupport: '原生支持 neo4j_impl.py 与 memgraph_impl.py，提供专用图导出与迁移工具（migrate_graph_storage.py）',
      vectorAndFsSupport: '默认零依赖本地模式：NanoVectorDB + NetworkX + JSON KV；生产可切 Qdrant / Milvus / Mongo / Redis',
      deploymentFootprint: '弹性极佳：从零配置单机 JSON+NetworkX 到单库 PG(pgvector+AGE) 或 Neo4j+Qdrant 集群',
    },
    capabilities: {
      memoryModel: {
        level: '双粒度知识图谱',
        summary: 'Entity（低层具体实体节点）+ Relation（高层主题概念边）+ Source Chunk 溯源三元模型',
        detail:
          '不同于传统 RAG 只索引文档块，LightRAG 将每个实体和每条关系描述分别向量化，实现局部细节与全局主题双向命中。',
      },
      ingestion: {
        level: '增量图谱归并',
        summary: '切片抽取实体/关系 → 按名称归一化锁定 → 新旧描述 LLM 增量摘要合并（无需全图重建）',
        detail:
          '通过 anchor_lock 与 write_seq 保证并发写入安全，增量更新局部节点描述而非像早期 GraphRAG 那样重算全局社区。',
      },
      retrieval: {
        level: '4 模式双层召回',
        summary: 'local（实体邻域）/ global（关系主题）/ hybrid（双层叠加）/ mix（图谱 + Chunk 混合）',
        detail:
          '查询同时抽提 low_level_keywords 与 high_level_keywords，在实体向量库与关系向量库并行匹配后扩展 1-hop 子图并回溯原文 Chunk。',
      },
      temporalAndConflict: {
        level: '描述演化摘要合并',
        summary: '同名实体/关系多次出现时触发 _handle_entity_relation_summary 重新压缩合并描述',
        detail:
          '支持文档级增量删除与 rebuild_knowledge_from_chunks 重建，但原生缺少边级双时态有效区间（valid_at/invalid_at）。',
      },
      multiAgentAndIsolation: {
        level: 'Workspace 命名空间隔离',
        summary: '通过 workspace 参数隔离表前缀、图谱标签（Neo4j/AGE label）与向量集合',
        detail:
          'shared_storage.py 管理多 worker 进程间状态锁与管道调度，适配企业文档与多租户知识库并发服务。',
      },
    },
    functionalDetails: {
      memoryHierarchy:
        '由四类协作存储构成：full_docs / text_chunks（KV 原文）、entities_vdb / relationships_vdb / chunks_vdb（向量空间）与 chunk_entity_relation_graph（属性图）。',
      extractionPipeline:
        'operate.py 中的实体/关系提取器支持 JSON 结构化输出与截断检测（_truncation_cause_suffix），提取后按实体名与边键聚合，并发安全地合并写入图节点与边。',
      conflictAndTemporal:
        '当同一个实体或关系边从新文档/新对话中重复抽取时，_handle_entity_relation_summary() 合并历史描述与新片段并在超长时调用 LLM 重摘要，避免节点文本无限膨胀。',
      retrievalAndReranking:
        '支持 naive/local/global/hybrid/mix 五种查询模式；mix 模式将双层图谱子图上下文与原始 Chunk 向量召回融合，并可挂载自定义 Reranker 精排。',
      consolidationAndDecay:
        '支持基于 file_fingerprint 的断点增量导入与 doc_status 状态机跟踪，以及单文档删除后的局部图节点重建（rebuild_knowledge_from_chunks），无时间衰减机制。',
      storageAndIndexing:
        'lightrag/kg/postgres_impl.py 极具工程含金量：自动探测 pg_extension 中的 Apache AGE 版本并设版本熔断保护（AGE_FIRST_UNSUPPORTED_VERSION），同时针对 pgvector >= 0.8 开启 SET LOCAL hnsw.iterative_scan = strict_order 确保过滤检索不丢召回。',
      isolationAndMultiAgent:
        '支持在单台 PostgreSQL 或 Neo4j 实例上通过 workspace 隔离不同 Agent 或用户的知识记忆空间，避免多租户交叉污染。',
      servingAndProtocols:
        '内置 FastAPI WebUI 与 REST Server（lightrag_server.py）、Ollama 兼容接口（ollama_api.py）及图谱可视化导出接口。',
    },
    architectureSummary:
      'LightRAG 以简洁高效的“实体-关系双层向量索引 + 增量图归并”打破了早期 GraphRAG 重构建、高成本的瓶颈，并在存储层率先打通了单库 PostgreSQL（pgvector + Apache AGE）与 Neo4j 的无缝平替。',
    architectureLayers: [
      '查询路由与服务层：Local / Global / Hybrid / Mix 多模态检索路由 + FastAPI / Ollama API Server',
      '双层抽取与增量合并层：Entity/Relation Extractor + Anchor Lock + _handle_entity_relation_summary 增量摘要',
      '三槽抽象存储接口层：BaseKVStorage / BaseVectorStorage / BaseGraphStorage（kg/factory.py 统一工厂）',
      '多后端执行层：NanoVectorDB+NetworkX（轻量） / PG(pgvector+Apache AGE) / Neo4j+Qdrant（生产）',
    ],
    codeSnippetTitle: 'lightrag/kg/postgres_impl.py — PostgreSQL 单库同时承载 pgvector 迭代扫描与 Apache AGE 图谱',
    codeSnippet: `# pgvector >= 0.8 启用 strict_order 迭代扫描，防止带 workspace 过滤的 HNSW 查询结果不足
HNSW_ITERATIVE_SCAN = "SET LOCAL hnsw.iterative_scan = strict_order"

# 同库检测 Apache AGE 图扩展版本并防范已知崩溃版本
AGE_INSTALLED_SQL = "SELECT extversion FROM pg_extension WHERE extname = 'age'"
rag = LightRAG(
    working_dir="./rag_storage",
    kv_storage="PGKVStorage", vector_storage="PGVectorStorage", graph_storage="PGGraphStorage"
)`,
    maturityAndDx: {
      ecosystemSummary: 'MIT 协议、41k+ Stars，拥有极其活跃的社区和覆盖几乎所有主流数据库（PG/Neo4j/Qdrant/Milvus/Mongo/Redis）的适配器。',
      extensibility: 'kg/factory.py 注册机制可轻松扩展新存储后端，chunker/plugins.py 支持语义与表格分块插件。',
      dxHighlights: [
        '默认本地零外部数据库即可跑通，同时一套代码无缝切换 PG（含 Apache AGE）或 Neo4j。',
        '相比传统 GraphRAG，增量写入成本降低一个数量级，内置 WebUI 可直观调试图谱。',
      ],
      knownFrictions: [
        '本质偏知识与文档型图谱记忆，缺少类似 Graphiti 的原生双时态有效区间与 Mem0 的对话实时 CRUD。',
        'Apache AGE 在部分 PostgreSQL 高版本下存在兼容性限制，源码中需额外做版本守卫。',
      ],
      productionRisk: '高并发文档/记忆注入时需合理配置 anchor_lock 与向量维度的模型后缀隔离。',
    },
    bestFor: ['复杂企业文档、代码库与多跳知识问答记忆', '希望用 PostgreSQL + Apache AGE 单库同时解决向量与图谱的团队', '需要零成本本地原型到生产集群平滑迁移'],
    avoidWhen: ['高频短对话事实秒级覆盖/失效（更适合 Mem0/Graphiti）', 'Agent 自主编辑工作记忆块（更适合 Letta）'],
  },
  {
    id: 'cognee',
    name: 'Cognee',
    shortName: 'Cognee',
    repo: 'topoteretes/cognee',
    maintainer: 'Topoteretes / Cognee',
    license: 'Apache-2.0',
    language: 'Python',
    category: 'graph-temporal-os',
    categoryLabel: 'ECL 语义知识图谱引擎',
    starTier: '33.8k Stars',
    starCountNumeric: 33765,
    tagline: '基于 DataPoint 本体建模的 ECL（Extract-Cognify-Load）记忆管线与 Memify 自增强图谱平台',
    paradigm: 'ECL Pipeline + Pydantic DataPoint Ontology + Memify Graph Enrichment',
    paradigmAxisX: 78,
    paradigmAxisY: 70,
    scores: {
      extraction: 4.5,
      retrieval: 4.5,
      temporal: 3.5,
      storageFlex: 5.0,
      contextEfficiency: 4.0,
      ecosystem: 4.5,
      dx: 4.0,
    },
    storageProfile: {
      primaryEngine: '三库协同架构：Relational DB + Vector DB + Graph DB（默认 SQLite + LanceDB + Kuzu）',
      pgSupport: '支持 PostgreSQL 作为关系元数据与 PGVector 向量引擎（并提供 postgres_demo 图适配探索）',
      neo4jSupport: '一等公民生产支持：专设 Neo4jAdapter、死锁重试（deadlock_retry.py）及 Community/Aura 处理器',
      vectorAndFsSupport: '默认嵌入式三件套（SQLite + LanceDB + Kuzu/Ladybug），生产可换 Neo4j + Qdrant/PGVector + Redis 缓存',
      deploymentFootprint: '开发零门槛（纯本地嵌入式三件套），生产可拆分为 Neo4j + Postgres + 分布式 Embedding Worker',
    },
    capabilities: {
      memoryModel: {
        level: '本体驱动 DataPoint 图',
        summary: '以 Pydantic DataPoint 为最小单元，声明 index_fields 实现图谱节点与向量自动双写',
        detail:
          '将 DocumentChunk、Entity、EntityType、Rule 与代码 AST 节点统一映射为强类型 DataPoint，保留完整血缘（memory_provenance）。',
      },
      ingestion: {
        level: 'ECL 可编排管线',
        summary: 'add（文档/结构化解析）→ cognify（分块、本体解析、图谱抽取与双写）→ memify（二次提纯）',
        detail:
          'Pipeline Task DAG 支持异步并行、断点恢复（recovery.py）、失败回滚（rollback.py）与自定义本体 OWL/RDF 约束。',
      },
      retrieval: {
        level: '10+ 策略检索器矩阵',
        summary: '支持 TripletSearch、GraphCompletion、SummarizedTriplet、BM25、CodeRetriever 与 AgenticRetriever',
        detail:
          '可根据查询意图在纯 Chunk 语义、三元组图谱补全、摘要压缩与代码图谱间切换，并支持 SSE 流式召回（recall_stream）。',
      },
      temporalAndConflict: {
        level: '图谱冲突检测与修复',
        summary: '内置 conflicts API 与 Memify 自修复任务，支持按数据集级别隔离更新与重索引',
        detail:
          '侧重知识图谱质量增强与本体一致性校验，时序边生命周期粒度较 Graphiti 略粗。',
      },
      multiAgentAndIsolation: {
        level: 'Dataset 级多数据库隔离',
        summary: '支持按 Dataset / User 动态切换独立图数据库实例（DatasetDatabaseHandler）与权限校验',
        detail:
          '如 KuzuDatasetDatabaseHandler 与 Neo4jDatasetDatabaseHandler 可为不同租户/Agent 分配独立图空间或库实例。',
      },
    },
    functionalDetails: {
      memoryHierarchy:
        '通过 DataPoint 模型连接原始文档、DocumentChunk、EntitySummary、KnowledgeGraph 节点与 Memify 衍生的规则/技能记忆（skill_improvement.py），打通跨模态记忆血缘。',
      extractionPipeline:
        'cognee/api/v1/cognify/cognify.py 编排 classify_documents → extract_chunks → extract_graph_and_summarize → add_data_points → index_chunks_for_search，并支持 GLiNER 本地实体抽取降本。',
      conflictAndTemporal:
        '提供 /api/v1/conflicts 冲突路由与 Memify 后处理管道，可对既有图谱执行社区摘要、孤立节点剪枝、推理规则注入与记忆评分信用（memory_credit）。',
      retrievalAndReranking:
        'cognee/modules/retrieval/ 提供 bounded_neighborhood 有界邻域扩展、degree_seeds 度中心性种子召回与 TripletSearchContextProvider，防止大图扩散爆炸。',
      consolidationAndDecay:
        '独有的 cognee.memify() 阶段对已入库图谱进行异步“反刍”（添加关联规则、压缩子图摘要、强化高频通路），持续提升后续 Recall 精度。',
      storageAndIndexing:
        '默认本地组合 SQLite + LanceDB + Kuzu，无需 Docker 即可体验完整图+向量记忆；生产环境通过 Neo4jAdapter（含 deadlock_retry.py）+ PostgreSQL/Qdrant 承载高并发。',
      isolationAndMultiAgent:
        'dataset_database_handler 抽象支持共享库多租户与每数据集独立库（如 Kuzu 每数据集一库）两种隔离模式，适配严格合规场景。',
      servingAndProtocols:
        '提供 Python SDK、FastAPI REST Server、CLI、Hermes/Agent 集成包以及可视化图谱血缘前端。',
    },
    architectureSummary:
      'Cognee 把智能体记忆工程化为一条标准的“数据认知 ETL（ECL + Memify）”管道：以 Pydantic DataPoint 统一图节点与向量字段索引，既能本地嵌入式零依赖跑通，也能平滑升级到 Neo4j + PostgreSQL 生产集群。',
    architectureLayers: [
      'API 与任务路由层：add / cognify / memify / recall / search + FastAPI & CLI 入口',
      'ECL 与 Memify 编排层：可恢复 Task DAG + 本体解析器（Ontology）+ GLiNER / LLM 图抽取',
      '多策略图向量检索层：bounded_neighborhood + TripletSearch + GraphCompletion + CodeRetriever',
      '三模存储抽象层：Relational（SQLite/PG）+ Vector（LanceDB/PGVector/Qdrant）+ Graph（Kuzu/Neo4j/Neptune）',
    ],
    codeSnippetTitle: 'cognee/api/v1/cognify/cognify.py — ECL 认知管线与 Memify 图谱增强流',
    codeSnippet: `import cognee

# 1. Extract & Stage: 接入非结构化对话、文档或代码仓库
await cognee.add(["用户偏好使用 PostgreSQL 且对 Neo4j 运维成本敏感"])
# 2. Cognify: 分块 -> 本体解析 -> extract_graph_and_summarize -> DataPoint 图/向量双写
await cognee.cognify()
# 3. Memify: 图谱二次提纯与规则增强
await cognee.memify()
results = await cognee.search("用户的数据库选型约束是什么？", query_type=SearchType.GRAPH_COMPLETION)`,
    maturityAndDx: {
      ecosystemSummary: 'Apache-2.0 协议、33.8k Stars，在知识图谱型记忆平台中架构最模块化、可视化与生态集成完善。',
      extensibility: '基于 DataPoint 继承即可定义全新记忆本体模型，支持自定义 Task 插入 cognify/memify DAG。',
      dxHighlights: [
        '本地开发默认 SQLite + LanceDB + Kuzu 零外部依赖开箱即用。',
        '支持自定义领域本体（OWL）与代码图谱（code_graph），特别适合复杂企业知识与代码库理解。',
      ],
      knownFrictions: [
        '管线抽象层次较深（Relational + Vector + Graph 三套接口），排查跨库写入一致性问题门槛高于单库方案。',
        '全量 cognify + memify 涉及多次 LLM 调用，对超短对话的实时写入延迟偏高。',
      ],
      productionRisk: '生产启用 Neo4j 时需保留 deadlock_retry 并为不同 Dataset 做好连接池与事务超时隔离。',
    },
    bestFor: ['需要将企业文档、代码仓库与对话混合构建知识图谱的系统', '要求本体（Ontology）强约束与血缘可解释性的场景', '从本地嵌入式原型向 Neo4j 生产平滑演进'],
    avoidWhen: ['毫秒级低延迟在线对话实时记忆写入', '团队只愿维护单库 PostgreSQL 不想引入三套存储抽象'],
  },
  {
    id: 'graphiti',
    name: 'Graphiti (Zep)',
    shortName: 'Graphiti',
    repo: 'getzep/graphiti',
    maintainer: 'Zep AI',
    license: 'Apache-2.0',
    language: 'Python',
    category: 'graph-temporal-os',
    categoryLabel: '双时态知识图谱引擎',
    starTier: '33.2k Stars',
    starCountNumeric: 33212,
    tagline: '行业“时序记忆”黄金标准：Bi-Temporal 双时态模型与非破坏式事实失效（valid_at / invalid_at）',
    paradigm: 'Bi-Temporal Dynamic Knowledge Graph (Neo4j / FalkorDB / Neptune / Kuzu)',
    paradigmAxisX: 92,
    paradigmAxisY: 84,
    scores: {
      extraction: 4.5,
      retrieval: 5.0,
      temporal: 5.0,
      storageFlex: 3.5,
      contextEfficiency: 4.5,
      ecosystem: 4.5,
      dx: 4.5,
    },
    storageProfile: {
      primaryEngine: '原生属性图数据库（Neo4j 5.26+ / FalkorDB / Amazon Neptune / Kuzu）',
      pgSupport: '官方核心不原生支持 PostgreSQL；架构围绕图数据库 Cypher/全文/向量索引深度定制',
      neo4jSupport: '一等核心引擎（neo4j_driver.py + 10+ 细粒度 operations），深度利用 Neo4j 向量索引与 Lucene 全文检索',
      vectorAndFsSupport: '向量与全文索引均内嵌于图节点/边属性中（如 Neo4j / FalkorDB 内置向量与 fulltext 索引），无需外挂独立向量库',
      deploymentFootprint: '中等偏重：生产需独立部署 Neo4j 5.26+ 或 Redis-based FalkorDB 集群（本地可用 Kuzu 轻量验证）',
    },
    capabilities: {
      memoryModel: {
        level: '三元时态图谱',
        summary: 'EpisodicNode（原始情节）→ EntityNode（实体）→ EntityEdge（带双时态窗口的事实边）+ CommunityNode',
        detail:
          '每条事实边同时维护事件真实发生时间（valid_at / invalid_at）与系统入库认知时间（created_at / expired_at）。',
      },
      ingestion: {
        level: '实时增量 Episode 注入',
        summary: 'add_episode 无需重算全图，实时抽取实体/边并与现有图谱做语义+字符消歧和矛盾检测',
        detail:
          '通过 ConcurrentIngestor 支持按 group_id 并发但同一会话保持顺序（Saga / next_episode 链），防止竞态覆盖。',
      },
      retrieval: {
        level: '亚秒级图+向量+BM25',
        summary: '纯库内 Cosine 向量 + BM25 全文 + BFS 图扩散 + RRF / MMR / Cross-Encoder（检索期零 LLM 调用）',
        detail:
          'search_config_recipes.py 预置 15+ 融合配方，支持从特定中心实体（center_node_uuid）计算图距离加权衰减。',
      },
      temporalAndConflict: {
        level: '非破坏式事实失效',
        summary: '_apply_temporal_invalidation() 将旧冲突边标为 invalid_at + expired_at，历史事实永久可溯',
        detail:
          '能精确回答“去年 6 月用户用什么框架 vs 现在用什么框架”，在长期动态事实评测（LongMemEval）中表现突出。',
      },
      multiAgentAndIsolation: {
        level: 'Group ID 与 Saga 隔离',
        summary: '所有节点与边强制携带 group_id 隔离域，支持 SagaNode 串联长对话情节链',
        detail:
          '允许同一业务实体在不同 group_id 下拥有独立隔离视图，也可跨 Agent 共享同一 group_id 图谱。',
      },
    },
    functionalDetails: {
      memoryHierarchy:
        '清晰划分为 Episodic 子图（保留对话/JSON 原始上下文）、Semantic Entity 子图（实体与带时态属性边）以及 Community 子图（高层实体聚落摘要），所有实体均可追溯回源 Episode。',
      extractionPipeline:
        'graphiti.py 的 add_episode() 协同 combined_extraction.py 抽取实体与关系边，再经 dedup_helpers.py（MinHash/LSH + 余弦相似度 + LLM 消歧）把“Postgres/PostgreSQL/PG”合并为统一 EntityNode。',
      conflictAndTemporal:
        'edge_operations.py 中的 resolve_extracted_edges() 与 _apply_temporal_invalidation() 检测同一实体对上的矛盾边，自动将旧边的 invalid_at 设为新边的 valid_at 并打上 expired_at=now，而非物理 DELETE。',
      retrievalAndReranking:
        'search/search.py 支持边向量、节点向量、Episode 与社区四类检索，内置 RRF、MMR（最大边际相关性去重）、Node Distance（图跳数距离）与 OpenAI/BGE/Gemini Cross-Encoder 重排。',
      consolidationAndDecay:
        '支持增量更新 CommunityNode 社区摘要，并通过 temporal_edge_utils 区分“当前有效事实（invalid_at IS NULL）”与“历史已失效事实”。',
      storageAndIndexing:
        'graphiti_core/driver/ 提供统一 GraphDriver 接口，完整实现 Neo4j（neo4j_driver.py）、FalkorDB（基于 Redis 模块的高速内存图，falkordb_driver.py）、Amazon Neptune 与嵌入式 Kuzu 四套驱动。',
      isolationAndMultiAgent:
        'SearchFilters 支持按 group_id、node_labels、edge_types 与 valid_at/invalid_at 时间窗口做精确组合过滤，多智能体可通过共享 group_id 实时感知彼此写入的最新事实。',
      servingAndProtocols:
        '提供异步 Python 核心库、MCP Server 集成，也是商业化 Zep Cloud / Zep Server 的底层开源图谱引擎。',
    },
    architectureSummary:
      'Graphiti 是业界解决“记忆随时间推翻旧事实时如何不失忆、不冲突”的标杆架构：通过将知识建模为带 valid_at/invalid_at 双时态窗口的属性图边，并在 Neo4j/FalkorDB 中实现检索期零 LLM 调用的混合召回，兼顾了时间精度与亚秒级响应。',
    architectureLayers: [
      '摄入与并发协调层：add_episode / add_episode_bulk + Saga 顺序链 + ConcurrentIngestor',
      '双时态消歧与冲突层：Entity Dedup + resolve_edge_contradictions + _apply_temporal_invalidation（旧边失效不删除）',
      '图内混合检索层：Cosine + Lucene/BM25 + 图 BFS 邻域扩展 + RRF / MMR / Cross-Encoder 配方引擎',
      '多图数据库驱动层：GraphDriver 抽象 → Neo4j 5.26+ / FalkorDB / Amazon Neptune / Kuzu',
    ],
    codeSnippetTitle: 'graphiti_core/utils/maintenance/edge_operations.py — 双时态冲突失效核心逻辑',
    codeSnippet: `def _apply_temporal_invalidation(resolved_edge: EntityEdge, candidate: EntityEdge, now: datetime):
    # 若新入库事实已带结束时间，补全认知失效时间
    if resolved_edge.invalid_at and not resolved_edge.expired_at:
        resolved_edge.expired_at = now
    # 关键机制: 当新事实推翻旧边时，不物理删除，而是把旧边 invalid_at 钉在新边 valid_at
    if candidate.expired_at is None and contradicts(resolved_edge, candidate):
        candidate.invalid_at = resolved_edge.valid_at
        candidate.expired_at = now`,
    maturityAndDx: {
      ecosystemSummary: 'Apache-2.0 协议、33.2k Stars，Zep 团队主力维护，已成为时间敏感型 Agent 记忆的行业标准参照。',
      extensibility: '支持自定义 Pydantic Entity/Edge 本体类型（enforce_edge_type_signatures）、自定义 LLM/Reranker 与 SearchConfig 配方。',
      dxHighlights: [
        '检索阶段完全不依赖 LLM 调用，P95 延迟稳定在数百毫秒级。',
        '双时态模型原生解决状态变更、价格变动、职位/偏好迁移等动态事实难题。',
      ],
      knownFrictions: [
        '写入阶段（add_episode）需多次 LLM 调用做实体消歧与矛盾判定，高并发写入成本与耗时高于纯向量方案。',
        '官方不支持 PostgreSQL，生产运维必须引入 Neo4j 5.26+ 或 FalkorDB。',
      ],
      productionRisk: 'Neo4j 5.26+ 版本硬性要求较高，若误用旧版 Neo4j 或未建全向量/全文索引会导致检索退化。',
    },
    bestFor: ['事实频繁演化且需追溯历史状态的企业客服/CRM/个人助理', '对检索时延敏感但要求多跳实体关联的在线应用', '已有 Neo4j 或 Redis/FalkorDB 基础设施的团队'],
    avoidWhen: ['基础设施严格限定仅用 PostgreSQL/SQLite', '纯静态文档库问答（无时间演化需求时过重）'],
  },
  {
    id: 'letta',
    name: 'Letta (MemGPT)',
    shortName: 'Letta',
    repo: 'letta-ai/letta-code',
    maintainer: 'Letta AI',
    license: 'Apache-2.0',
    language: 'TypeScript (2026 MemFS) / Python (V1)',
    category: 'pg-vector-fs',
    categoryLabel: 'OS 分页自编辑记忆 + Git MemFS',
    starTier: '25.6k Stars',
    starCountNumeric: 25606,
    tagline: '虚拟内存分页鼻祖的 2026 演进：从 PG/pgvector Core-Recall-Archival 迈向 Git 驱动的 MemFS',
    paradigm: 'Agent-Managed OS Memory Paging + Git-Backed Markdown MemFS',
    paradigmAxisX: 44,
    paradigmAxisY: 94,
    scores: {
      extraction: 4.0,
      retrieval: 3.5,
      temporal: 4.0,
      storageFlex: 4.0,
      contextEfficiency: 5.0,
      ecosystem: 5.0,
      dx: 4.5,
    },
    storageProfile: {
      primaryEngine: '2026 双形态：Letta Code Git 驱动本地 MemFS（Markdown）+ Letta Server PostgreSQL(pgvector)',
      pgSupport: 'V1 Server 深度依赖 PostgreSQL + pgvector（Aurora Postgres 官方最佳实践），持久化 Agent 状态、Block 与 Archival Passages',
      neo4jSupport: '不采用图数据库，依托层次化记忆块（Block）与 Markdown 目录树 + Git 版本控制组织上下文结构',
      vectorAndFsSupport: '2026 年主力演进为 Git 同步的本地记忆文件系统（.letta/agents/{id}/memory/），自带 pre-commit 校验与冲突自动修复',
      deploymentFootprint: 'Letta Code CLI 零外部数据库开箱即用；云端/服务端协同模式对接 Letta Server (Postgres)',
    },
    capabilities: {
      memoryModel: {
        level: 'Agent 自管分层内存',
        summary: 'Core Memory（常驻上下文块）/ Recall Memory（对话历史检索）/ Archival Memory（长期向量库）或 MemFS 目录',
        detail:
          '将上下文窗口视作 OS RAM，把外部数据库/文件系统视作磁盘，由智能体自己决定何时 swap in/out。',
      },
      ingestion: {
        level: 'Agent 主动工具写入',
        summary: '不依赖旁路盲抽，而是由 Agent 在思考循环中显式调用 core_memory_replace / archival_memory_insert 或编辑 MemFS 文件',
        detail:
          '2026 年 MemFS 引入 memory-constraints 审计与 pre-commit hook，防止 Agent 误删关键系统记忆块。',
      },
      retrieval: {
        level: '按需分页检索 + 目录直读',
        summary: 'Core Memory / system/ 块零检索直注 System Prompt；长尾历史按需调用 archival_memory_search 或 grep',
        detail:
          '因为核心工作记忆常驻 prompt，高频实体（人设、用户当前约束）零延迟命中，长尾知识走 pgvector 分页。',
      },
      temporalAndConflict: {
        level: 'Git 版本溯源 + 冲突修复',
        summary: 'MemFS 每次记忆更新对应一次 Git Commit（memory-git.ts），多端并发冲突由 memory-conflict-repair.ts 自动修复',
        detail:
          '相较早期单纯覆盖数据库字段，Git 提交历史天然赋予记忆“可 diff、可回滚、可多设备同步”的时序审计能力。',
      },
      multiAgentAndIsolation: {
        level: 'Shared Blocks + 多端 Git 同步',
        summary: '支持多 Agent 挂载同一共享 Memory Block（如共用项目规范块）与独立私有记忆目录隔离',
        detail:
          'client-skills-shared-memory.ts 与 attached-repository-git-sync.ts 支持团队/跨设备共享技能与仓库记忆。',
      },
    },
    functionalDetails: {
      memoryHierarchy:
        '经典 OS 三层架构（In-Context Core Blocks + Recall SQL + Archival pgvector）在 2026 Letta Code 中映射为 .letta/agents/{id}/memory/system/（常驻注入）与按需读取的分支子目录。',
      extractionPipeline:
        '核心差异在于“写入权归 Agent 本体”：由 LLM 在推理步中主动触发 memory_replace / memory_insert（或 Bash/文件工具修改 Markdown），而非外部黑盒管线强制覆盖。',
      conflictAndTemporal:
        'src/agent/memory-git.ts 与 memory-conflict-repair.ts 封装了 Git 自动拉取/提交、Config Lock 防重入、Pre-commit 约束审计（memory-constraints-audit.ts）及冲突修复工作流。',
      retrievalAndReranking:
        '常驻层直接通过 renderMemoryFilesystemTree() 以确定性树形摘要拼入 System Prompt；服务端档案库则通过 PostgreSQL pgvector 向量检索与时间过滤分页召回。',
      consolidationAndDecay:
        '当上下文接近 max-context 阈值时，触发 Agentic 摘要压缩并引导 Agent 将关键状态持久化回 Core Block 或 MemFS 文件。',
      storageAndIndexing:
        '服务端架构采用 PostgreSQL（存储 Agents/Messages/Blocks 关系表 + pgvector 向量表）；本地端架构直接复用 Git 对象库与本地文件系统，实现离线可用与跨机同步。',
      isolationAndMultiAgent:
        '通过 getScopedMemoryFilesystemRoot() 按 Agent ID 与仓库作用域隔离，同时支持共享只读/读写 Block 在多 Agent 间实时同步状态。',
      servingAndProtocols:
        '提供 Letta Code CLI（npm install -g @letta-ai/letta-code）、TypeScript Agent SDK、App Server 与多端渠道网关。',
    },
    architectureSummary:
      'Letta（原 MemGPT）开创了“Agent 自主管理记忆分页”的范式，并在 2026 年演进出一条极具想象力的双栈路径：服务端保留 PostgreSQL + pgvector 持久化档案库，终端与编码场景则直接用 Git + Markdown（MemFS）赋予记忆版本控制、冲突自愈与跨机漫游能力。',
    architectureLayers: [
      '上下文与工具契约层：renderMemoryFilesystemTree + core_memory_replace / archival_memory_search 原语',
      '约束与一致性层：memory-constraints-audit + pre-commit hook + memory-conflict-repair 自动冲突修复',
      '同步与版本控制层：memory-git.ts（Commit / Retry / Pull-Rebase / Config-Lock）跨端状态同步',
      '双栈持久化层：本地 Git-backed MemFS（Markdown 目录） + 服务端 PostgreSQL / pgvector（V1 Archive / Server）',
    ],
    codeSnippetTitle: 'letta-code/src/agent/memory-filesystem.ts — 记忆文件系统与树形上下文渲染',
    codeSnippet: `// 将 .letta/agents/<id>/memory 目录树渲染注入系统提示词，system/ 下块常驻上下文
export const MEMORY_FS_ROOT = ".letta";
export const MEMORY_SYSTEM_DIR = "system";

ensureMemoryFilesystemDirs(agentDir);
await ensureLocalMemfsCheckout({ agentId, serverUrl });
const promptTree = renderMemoryFilesystemTree(memoryRoot, {
  maxLines: MEMORY_TREE_MAX_LINES,
  maxChars: MEMORY_TREE_MAX_CHARS,
});`,
    maturityAndDx: {
      ecosystemSummary: '25.6k+ Stars，MemGPT 论文奠基者，2026 年全面转型 TypeScript Letta Code + App Server 架构。',
      extensibility: '支持自定义 Memory Block Schema、Git Hooks、Client Skills 共享记忆与 Letta Agent SDK。',
      dxHighlights: [
        '“记忆即 Git 仓库”带来前所未有的透明性：git log / git diff 即可审计 Agent 何时、为何修改了自己的记忆。',
        '服务端生产部署直接基于标准 PostgreSQL + pgvector，无额外异构图库依赖。',
      ],
      knownFrictions: [
        'Letta V1 Python Server（archive 分支）与 2026 主推的 TypeScript letta-code 存在架构迁移断层，选型需明确版本路线。',
        '依赖模型自身主动调用记忆工具，弱模型（小参数模型）可能遗漏写入或产生格式错误。',
      ],
      productionRisk: '多端并发修改同一 MemFS 分支时必须开启 memory-conflict-repair 与锁机制，防止 Git 合并卡死。',
    },
    bestFor: ['长程自主运行、需要自我反思与持久化人格/规则的 Coding Agent', '需要记忆版本回滚与跨设备同步的个人/团队工作台', '希望以 PostgreSQL 为底座构建有状态 Agent 服务'],
    avoidWhen: ['使用指令遵循能力较弱的小模型（难以可靠自主维护记忆块）', '纯被动旁路日志分析型业务（不希望 Agent 自己决定记什么）'],
  },
  {
    id: 'memos',
    name: 'MemOS',
    shortName: 'MemOS',
    repo: 'MemTensor/MemOS',
    maintainer: 'MemTensor（记忆张量）',
    license: 'Apache-2.0',
    language: 'Python / TypeScript',
    category: 'graph-temporal-os',
    categoryLabel: '三元基质记忆操作系统',
    starTier: '12.6k Stars',
    starCountNumeric: 12551,
    tagline: '操作系统级三元记忆抽象：MemCube 统一调度 Textual（图/向量）、Activation（KV Cache）与 Parametric（LoRA）',
    paradigm: 'Memory OS (MemCube Multi-Substrate + MemScheduler + TreeTextMemory)',
    paradigmAxisX: 88,
    paradigmAxisY: 96,
    scores: {
      extraction: 4.5,
      retrieval: 4.5,
      temporal: 4.0,
      storageFlex: 4.5,
      contextEfficiency: 4.5,
      ecosystem: 3.5,
      dx: 3.5,
    },
    storageProfile: {
      primaryEngine: 'MemCube 多基质存储池：Neo4j / PolarDB / Postgres（图）+ Qdrant / Milvus（向量）+ KV/LoRA 权重存储',
      pgSupport: '提供原生 src/memos/graph_dbs/postgres.py（PostgresGraphDB）与 PolarDB 适配，支持将树形文本记忆图存落入 PG',
      neo4jSupport: '一等核心图存储（graph_dbs/neo4j.py 与 neo4j_community.py），支撑 TreeTextMemory 树状层次组织与子图扩散',
      vectorAndFsSupport: '向量层支持 Qdrant / Milvus（vec_dbs/）；同时在 apps/memos-local-openclaw 提供纯本地 SQLite+向量插件版',
      deploymentFootprint: '全栈版较重（Neo4j + Qdrant + Scheduler + 可选 GPU KV/LoRA）；本地 OpenClaw 插件版极其轻量',
    },
    capabilities: {
      memoryModel: {
        level: '三基质 MemCube 容器',
        summary: 'MemCube 封装 TextualMemory（明文树图）+ ActivationMemory（KV Cache 状态）+ ParametricMemory（LoRA 参数）',
        detail:
          '突破“记忆只能是文本”的限制，支持高频文本记忆经蒸馏下沉为 KV Cache 甚至 LoRA 权重以加速推理。',
      },
      ingestion: {
        level: 'MemScheduler 异步调度',
        summary: '聊天请求同步响应，记忆抽取、偏好拆分、树图重组与激活缓存预热全部经异步队列与线程池调度',
        detail:
          '内置 feedback_handler、filter_pipeline 与 relation_reason_detector 自动构建树状主题节点与跨节点推理边。',
      },
      retrieval: {
        level: 'TreeTextMemory + 多路融合',
        summary: 'TaskGoalParser 任务意图拆解 → Qdrant 向量 + BM25 + Neo4j/PG 图谱子树召回 → Reranker / Reasoner 精排',
        detail:
          '支持 Working Memory、Long-Term Memory 与 User Memory 联合检索，本地 TS 版内置 RRF + MMR + Recency 衰减引擎。',
      },
      temporalAndConflict: {
        level: 'Reorganizer 异步整理',
        summary: '后台 Reorganizer 持续检测矛盾节点、合并重复树枝、淘汰最老记忆（remove_oldest_memory）与强化偏好',
        detail:
          '在 Activation 层亦可配合 KVCacheMemory 淘汰策略与版本化 MemCube 快照管理生命周期。',
      },
      multiAgentAndIsolation: {
        level: 'MemCube 多租户与跨体共享',
        summary: 'MOSCore 通过 user_id 与 cube_id 鉴权（_validate_cube_access），支持多个 MemCube 挂载与权限共享',
        detail:
          'Agent 间可通过授权读取同一只读/共享 MemCube 实现记忆即插即用迁移，如同挂载可移动磁盘。',
      },
    },
    functionalDetails: {
      memoryHierarchy:
        '独创三层基质映射：Textual（TreeTextMemory 管理 Working / Long-Term / User 树形记忆）↔ Activation（KVCacheMemory / vLLMKV 加速首字延迟）↔ Parametric（LoRA 权重持久化技能）。',
      extractionPipeline:
        'MOSCore 与 MemScheduler 协同 task_goal_parser、prefer_text_memory/extractor 与 tree_text_memory/organize/handler，异步抽取事实与用户偏好并挂载到树形知识结构。',
      conflictAndTemporal:
        'tree_text_memory/organize/reorganizer.py 与 relation_reason_detector.py 在后台定期执行冲突检测、因果边补全与陈旧节点裁剪。',
      retrievalAndReranking:
        'retrieve/searcher.py 与 advanced_searcher.py 组合向量召回、BM25（bm25_util.py）、互联网搜索（bocha/tavily）与图谱邻居扩展（get_relevant_subgraph）。',
      consolidationAndDecay:
        'activation_memory_manager.py 支持将高频稳定的 TextualMemory 转换为 KV Cache（from_textual_memory）甚至微调为 ParametricMemory（lora.py），实现真正的跨形态记忆晋升。',
      storageAndIndexing:
        'graph_dbs/factory.py 统一抽象 Neo4j、Neo4j Community、PostgreSQL（PostgresGraphDB）与 PolarDB；vec_dbs/factory.py 对接 Qdrant 与 Milvus。',
      isolationAndMultiAgent:
        '每个 MemCube 自带独立 cube_id 与访问控制列表（UserManager），支持一键导出/加载整个 MemCube 包实现智能体记忆迁徙。',
      servingAndProtocols:
        '提供 FastAPI Server Router（server_router.py）、MCP Server（mcp_serve.py）、Python Client 与 OpenClaw 本地 TypeScript 记忆插件。',
    },
    architectureSummary:
      'MemOS 是业内最具操作系统雄心的记忆框架：它不仅用 Neo4j/PostgreSQL + Qdrant 组织树形文本记忆，更首创以 MemCube 容器把 KV Cache（Activation）和 LoRA（Parametric）纳入统一调度体系，探索了“文本记忆向模型隐状态与权重下沉”的前沿路径。',
    architectureLayers: [
      'MOSCore 控制面：多用户 / 多 MemCube 注册、权限校验与统一 chat / search / feedback 接口',
      'MemScheduler 异步调度面：任务队列、工作线程池、Reorganizer 图重组与激活缓存预加载',
      'MemCube 三元基质容器：TextualMemory（TreeText / Preference）+ ActivationMemory（KV/vLLM）+ ParametricMemory（LoRA）',
      '双引擎持久化存储面：Neo4j / PolarDB / PostgresGraphDB（图与树）+ Qdrant / Milvus（向量索引）',
    ],
    codeSnippetTitle: 'src/memos/mem_os/core.py — MOSCore 统筹 MemCube、异步调度器与图重组',
    codeSnippet: `from memos.mem_os.core import MOSCore
from memos.configs.mem_os import MOSConfig

mos = MOSCore(MOSConfig.from_json_file("mos_config.json"))
mos.mem_scheduler_on()     # 启动异步 MemScheduler（负责后台提炼、KV 预热与过滤）
mos.mem_reorganizer_on()   # 启动树形图谱后台重组（合并冗余节点与补全推理边）
mos.register_mem_cube("cubes/dev_assistant", user_id="alice")
reply = mos.chat("根据我之前的配置偏好生成部署脚本", user_id="alice")`,
    maturityAndDx: {
      ecosystemSummary: 'Apache-2.0 协议、12.6k+ Stars，MemTensor 团队主导，兼具前沿学术深度与 OpenClaw 等工程落地插件。',
      extensibility: '支持自定义 MemCube、图/向量工厂扩展及基于 vLLM 的 KV Cache 注入插件。',
      dxHighlights: [
        '唯一同时提供 Textual + KV Cache + LoRA 三态记忆抽象的开源框架，MemCube 迁移概念清晰。',
        '同时支持 Neo4j 与 PostgresGraphDB，且为本地轻量场景提供纯 TS 的 OpenClaw 本地记忆插件。',
      ],
      knownFrictions: [
        '全功能栈组件较多（MOSCore + MemScheduler + Neo4j + Qdrant + 可选推理引擎），配置与运维复杂度偏高。',
        'Activation/Parametric 记忆强依赖特定推理引擎（如 Transformers / vLLM）与本地 GPU 权控权限，闭源 API 模型无法使用这两层。',
      ],
      productionRisk: '在仅调用闭源商业模型 API 时，MemOS 的 Activation/Parametric 优势无法发挥，此时需评估是否过重。',
    },
    bestFor: ['自托管开源大模型（vLLM）且追求 KV Cache 复用加速的团队', '需要统一管理文本、偏好与多智能体记忆包（MemCube）的平台', '学术与前沿记忆 OS 架构探索'],
    avoidWhen: ['纯调用外部商业 API 且只需轻量级事实记忆的团队', '希望 10 分钟内零基础设施部署上线的极简应用'],
  },
];

export const STORAGE_ENGINE_BENCHMARKS: StorageEngineBenchmark[] = [
  {
    id: 'pg-pgvector',
    name: 'PostgreSQL + pgvector + tsvector + CTE',
    category: '单库融合型（Relational + Vector + FTS + CTE Graph）',
    dataModel: '关系表 + JSONB 文档 + vector/halfvec 向量 + tsvector 全文 + 自引用边表',
    vectorAndFullText: 'HNSW / IVFFlat / DiskANN（pgvector >= 0.8 支持 strict_order 迭代过滤）+ 原生 GIN tsvector BM25 级词法检索',
    multiHopGraph: '通过递归 CTE（WITH RECURSIVE）执行 1~3 跳实体/因果扩散，满足绝大多数 Agent 记忆关联查询',
    acidAndOps: '强 ACID 事务、单连接串、成熟备份/PITR/只读副本生态，无需维护跨库双写一致性',
    representativeSystems: 'Hindsight（全栈单库）、Letta Server、Mem0（PGVector）、OpenViking（PGAdapter）',
    idealScenario: '80% 以上企业生产环境首选：团队已有 Postgres 运维能力，追求低运维复杂度与事务一致性',
    limitations: '4 跳以上超深任意图路径遍历、动态中心性/社区发现算法效率明显低于原生免索引邻接图库',
  },
  {
    id: 'pg-age',
    name: 'PostgreSQL + pgvector + Apache AGE',
    category: '单库原生图扩展型（Postgres Graph Extension）',
    dataModel: '在 Postgres 同一实例内同时提供关系表、pgvector 向量与 Apache AGE openCypher 属性图',
    vectorAndFullText: 'pgvector HNSW/IVFFlat + Postgres 全文检索与关系过滤无缝 Join',
    multiHopGraph: '支持在 SQL 中嵌套 Cypher 查询执行多跳图谱模式匹配',
    acidAndOps: '继承 Postgres 事务与单库部署优势，但需严格锁定 PG 与 AGE 扩展匹配版本',
    representativeSystems: 'LightRAG（postgres_impl.py 原生支持 PGKV + PGVector + PGGraph）',
    idealScenario: '既想用 Cypher 表达多跳图查询、又坚决不想引入独立 Neo4j 集群的 Postgres 技术栈团队',
    limitations: 'Apache AGE 在 PG 新主版本适配与高并发极端图遍历下稳定性需额外版本守卫（如 LightRAG 内置崩溃版本拦截）',
  },
  {
    id: 'neo4j',
    name: 'Neo4j (5.26+ Aura / Community)',
    category: '专有原生属性图数据库（Index-Free Adjacency）',
    dataModel: 'Node / Relationship 一等公民属性图 + 节点/边属性可挂 Embedding 与双时态时间戳',
    vectorAndFullText: '5.26+ 原生集成 HNSW 向量索引与 Apache Lucene 全文索引，支持单库图+向量+词法三合一查询',
    multiHopGraph: '免索引邻接（Index-Free Adjacency）带来 O(1) 单跳指针追踪，3~6 跳复杂图遍历与社区分析性能最强',
    acidAndOps: 'ACID 图事务，支持 Aura 云托管与企业集群，但需独立部署、JVM 调优与独立备份体系',
    representativeSystems: 'Graphiti / Zep（主引擎）、Cognee（生产主图库）、MemOS（TreeTextMemory 主图库）、LightRAG',
    idealScenario: '重度实体关系演化、双时态冲突追溯、复杂代码/企业知识多跳推理与大规模图分析',
    limitations: '引入第二套数据库运维与数据同步链路；社区版在多数据库隔离与水平分片上受限',
  },
  {
    id: 'falkordb-kuzu',
    name: 'FalkorDB / Kuzu（轻量高性能图引擎）',
    category: '内存稀疏矩阵图（Redis 模块） / 嵌入式列式图（进程内）',
    dataModel: 'Cypher 属性图（FalkorDB 基于 GraphBLAS 稀疏矩阵；Kuzu 类 DuckDB 进程内零服务端列式存储）',
    vectorAndFullText: '支持图内向量检索与全文索引（Graphiti 为 FalkorDB 实现专用 fulltext 与 search_ops）',
    multiHopGraph: 'FalkorDB 内存矩阵运算极快（毫秒级 P99）；Kuzu 单机嵌入式零网络序列化开销',
    acidAndOps: 'FalkorDB 复用 Redis 运维栈轻量部署；Kuzu 单文件/目录零运维，适合桌面端或按租户隔离单库',
    representativeSystems: 'Graphiti（FalkorDB / Kuzu 驱动）、Cognee（默认嵌入式 Kuzu / Ladybug）',
    idealScenario: '需要极低检索延迟的在线服务（FalkorDB），或桌面端/本地 CLI 零配置图谱原型（Kuzu）',
    limitations: '社区与云生态体量小于 Neo4j/Postgres；超大规模分布式多节点图集群成熟度仍在演进',
  },
  {
    id: 'dedicated-vector',
    name: 'Qdrant / Milvus / LanceDB（专有向量库）',
    category: '专用向量检索与过滤引擎',
    dataModel: 'Dense / Sparse 向量 + JSON Payload（Qdrant）/ 列式 Lance 格式（LanceDB）',
    vectorAndFullText: '极致 SIMD 加速 HNSW、二进制量化（BQ）、内置 Sparse BM25 混合搜索与 Payload 高基数过滤',
    multiHopGraph: '无原生多跳图遍历能力，需应用层拼接或与 Neo4j/PG 组成双擎架构',
    acidAndOps: '极高向量吞吐与亿级低延迟检索；与关系状态双写时需应用层保证最终一致性',
    representativeSystems: 'Mem0（默认 Qdrant）、MemOS（Qdrant/Milvus）、Cognee（默认本地 LanceDB）、LightRAG（Qdrant/Milvus）',
    idealScenario: '千万至亿级记忆条目高 QPS 语义召回、需要极简扁平记忆过滤或混合稀疏+稠密检索的场景',
    limitations: '缺乏原生事务与多跳关系推理能力，复杂状态更新易与主业务库产生状态漂移',
  },
  {
    id: 'fs-sqlite',
    name: 'VikingFS / Git MemFS / SQLite（文件系统与嵌入式）',
    category: '树形文件系统 + Git 版本控制 + 嵌入式索引',
    dataModel: '人类可读 Markdown/JSON 文件目录（L0/L1/L2 或 System/Project 块）+ SQLite/Git 元数据',
    vectorAndFullText: '配合 ripgrep/glob 原生正则检索，或外挂轻量 SQLite-vec / 本地向量文件加速语义定位',
    multiHopGraph: '通过目录树层级与 URI 交叉链接表达结构关系，不依赖图数据库',
    acidAndOps: '零服务端运维成本、天然具备 git diff/rollback 审计与离线本地优先（Local-First）特性',
    representativeSystems: 'OpenViking（VikingFS/AGFS）、Letta Code（Git-backed MemFS）、Mem0（SQLiteManager）',
    idealScenario: 'Coding Agent、本地桌面智能体、强审计/可解释性要求及极度关注 Token 渐进式披露的场景',
    limitations: '海量百万级并发多用户在线 SaaS 写入时，文件系统锁与 Git 合并冲突管理复杂度急剧上升',
  },
];

export const FUNCTIONAL_SUBSYSTEM_TOPICS: FunctionalSubsystemTopic[] = [
  {
    id: 'layering',
    title: '专题一：记忆分层模型与生命周期抽象（Working / Episodic / Semantic / Procedural）',
    shortTitle: '记忆分层与建模',
    subtitle: '对比 8 款系统如何将认知心理学概念映射为具体的存储数据结构与上下文注入策略',
    engineeringTakeaway:
      '业界已全面超越“单一向量表存聊天记录”的初级阶段：领先框架普遍建立 Working（常驻块）→ Episodic（原始情节）→ Semantic/Entity（事实与图谱）→ Pre-computed Reflection/Mental Model 的多层结构，显著压缩推理期 Token 消耗。',
    columns: ['核心记忆分层模型', '最小持久化单元', '常驻上下文 vs 按需召回边界', '结构可观测性'],
    rows: [
      {
        frameworkId: 'mem0',
        frameworkName: 'Mem0',
        cells: [
          'User / Agent / Run 三域事实层 + 独立 Entity Store',
          '带 hash 与 expiration_date 的自然语言 Fact Payload',
          '全部按需 search() 召回注入；无默认常驻块',
          '向量列表 + SQLite 变更历史审计表',
        ],
      },
      {
        frameworkId: 'hindsight',
        frameworkName: 'Hindsight',
        cells: [
          'Raw Facts（world/experience）→ Observations → Mental Models',
          '带双时间与引文血缘的 memory_units 行及实体边',
          'Mental Models 零延迟常驻/直读；Facts/Observations 走 TEMPR 召回',
          'SQL + 引文溯源（proof_count & source_memory_ids）',
        ],
      },
      {
        frameworkId: 'openviking',
        frameworkName: 'OpenViking',
        cells: [
          'L0（.abstract.md）→ L1（.overview.md）→ L2（原文/轨迹）',
          'viking:// 虚拟目录节点与结构化 Patch 文件',
          '检索先注入 L0/L1 导航，按剩余 Token 预算决定是否展开 L2',
          '极高：类 POSIX 目录树，支持 ls / grep 直接检视',
        ],
      },
      {
        frameworkId: 'lightrag',
        frameworkName: 'LightRAG',
        cells: [
          'Chunk 原文层 + Low-level Entity 层 + High-level Relation 层',
          'Entity 节点、Relation 边与 Source Chunk ID 映射',
          '按查询模式（local/global/hybrid/mix）动态拼装子图与 Chunk',
          '内置 WebUI 图谱可视化与 GraphML/JSON 导出',
        ],
      },
      {
        frameworkId: 'cognee',
        frameworkName: 'Cognee',
        cells: [
          'DocumentChunk → Entity/Ontology → Memify 衍生规则/技能层',
          '强类型 Pydantic DataPoint（声明 index_fields 双写）',
          '依 Retriever 策略返回摘要三元组或补全上下文',
          'memory_provenance API 与图谱血缘视图',
        ],
      },
      {
        frameworkId: 'graphiti',
        frameworkName: 'Graphiti',
        cells: [
          'EpisodicNode → EntityNode/EntityEdge → CommunityNode',
          '带 valid_at/invalid_at/expired_at 四维时间戳的事实边',
          '检索期纯图+向量+BM25 命中有效边与源情节',
          'Neo4j Browser / Cypher 原生可查每条边生命周期',
        ],
      },
      {
        frameworkId: 'letta',
        frameworkName: 'Letta',
        cells: [
          'Core Memory（System Blocks）+ Recall（对话）+ Archival（档案）',
          'Editable Block / .letta/.../memory/*.md 文件节点',
          'Core / system/ 目录常驻 System Prompt；其余由 Agent 分页检索',
          '极高：Git Commit/Diff 记录每次记忆自编辑',
        ],
      },
      {
        frameworkId: 'memos',
        frameworkName: 'MemOS',
        cells: [
          'MemCube 统一三基质：Textual（Tree）+ Activation（KV）+ Parametric（LoRA）',
          'TextualMemoryItem / KVCacheItem / LoRA Adapter',
          'KV Cache 直接注入推理显存免重算，文本树按需检索',
          'MemScheduler Web 日志 + Neo4j 树形图谱',
        ],
      },
    ],
  },
  {
    id: 'extraction_conflict',
    title: '专题二：写入提炼管线、实体消歧与冲突演化机制',
    shortTitle: '写入提炼与冲突消解',
    subtitle: '剖析新事实与旧记忆冲突时，各框架选择“覆盖删除”、“双时态失效”还是“观察重组”的工程取舍',
    engineeringTakeaway:
      '简单覆盖（Mem0 默认）会丢失“历史真相演变轨迹”；Graphiti 的非破坏式双时态失效与 Hindsight 的引文式 Observation 演化代表了 2026 高可靠记忆的主流方向，而 Letta 将写入判断权交给 Agent 自身工具调用。',
    columns: ['写入触发与抽取方式', '实体归并 / 去重算法', '新旧冲突消解策略', '写入 LLM 开销'],
    rows: [
      {
        frameworkId: 'mem0',
        frameworkName: 'Mem0',
        cells: [
          '应用显式调用 add()，旁路 LLM 抽取原子事实（支持 infer=False 跳过）',
          'entity_store 按规范化文本精确匹配 + 0.95 余弦相似度阈值合并',
          'Top-5 召回后由 LLM 输出 ADD / UPDATE / DELETE / NOOP 覆盖改写',
          '中高（每次 add 默认 2 次串行 LLM 调用）',
        ],
      },
      {
        frameworkId: 'hindsight',
        frameworkName: 'Hindsight',
        cells: [
          'Retain 批处理抽取事实、时序锚点、因果边并后台异步巩固',
          'pg/entity_resolver.py 基于规范名 + Trigram 局部索引 + 共现评分消歧',
          '不销毁旧事实：Consolidator 归纳为带引文计数的 Observation 并记录失效节点',
          '中（异步队列合并 Embedding 与批巩固均摊成本）',
        ],
      },
      {
        frameworkId: 'openviking',
        frameworkName: 'OpenViking',
        cells: [
          'Session Commit 同步落盘，ExtractLoop 异步提取画像/事件/经验轨迹',
          '按 viking:// URI 路径定位同主题目录，结构化 Repair 循环纠偏',
          'MemoryUpdater 生成增量 Patch 合并目标文件，保留经验血缘 lineage',
          '中（会话级批量提炼，异步不阻塞前端响应）',
        ],
      },
      {
        frameworkId: 'lightrag',
        frameworkName: 'LightRAG',
        cells: [
          '文档/片段异步批量提取 Entity 与 Relation（JSON 提取+截断恢复）',
          '按标准化实体名与 (src, tgt) 边键全局哈希归并，Anchor Lock 锁保护',
          '_handle_entity_relation_summary() 将新旧描述合并压缩，不支持物理时态失效',
          '中（支持缓存 Chunk 跳过与增量合入，远低于全量 GraphRAG）',
        ],
      },
      {
        frameworkId: 'cognee',
        frameworkName: 'Cognee',
        cells: [
          'cognify() DAG 管线批量抽取（可选本地 GLiNER 替代 LLM 降本）',
          'Ontology 本体解析器 + 同名/别名图节点合并与结构对账',
          '提供专门 Conflicts API 检测矛盾节点，并靠 memify() 后台重整',
          '高（cognify + memify 双管线，适合离线/准实时批处理）',
        ],
      },
      {
        frameworkId: 'graphiti',
        frameworkName: 'Graphiti',
        cells: [
          'add_episode() 实时增量抽取，按 Saga 顺序链防并发竞态',
          'dedup_helpers：MinHash/LSH + 向量余弦 + LLM 实体消歧三段式去重',
          '非破坏式双时态失效：旧边保留并打上 invalid_at=new.valid_at 与 expired_at',
          '高（单次 Episode 涉及实体、边、消歧、矛盾检测多步 LLM）',
        ],
      },
      {
        frameworkId: 'letta',
        frameworkName: 'Letta',
        cells: [
          'Agent 在推理步自主决定调用 core_memory_replace / 编辑 MemFS 文件',
          '由 Agent 提示词策略与 memory-constraints 规则约束结构一致性',
          'Git Commit 留痕；多端并行改动由 memory-conflict-repair 自动解决',
          '零旁路额外调用（复用 Agent 主推理步，但占用对话上下文步数）',
        ],
      },
      {
        frameworkId: 'memos',
        frameworkName: 'MemOS',
        cells: [
          'MemScheduler 监听对话队列，异步触发 Extractor 写入树形节点',
          'candidate-pool + similarity.ts 候选池比对与签名去重',
          'Reorganizer 异步合并冲突树枝并由 relation_reason_detector 补全推理边',
          '中高（同步聊天与异步 Scheduler 解耦，前端体感无阻塞）',
        ],
      },
    ],
  },
  {
    id: 'storage_pg_neo4j',
    title: '专题三：底层存储架构深度对比（PostgreSQL vs Neo4j vs 专有向量 vs 文件系统）',
    shortTitle: '存储对比：PG vs Neo4j',
    subtitle: '深入对比 PostgreSQL（pgvector / tsvector / CTE / Apache AGE）、Neo4j、FalkorDB/Kuzu、Qdrant 与文件系统方案在工程落地中的权衡',
    engineeringTakeaway:
      '“先上单库 PostgreSQL（Hindsight / Letta / Mem0 PGVector / LightRAG PG+AGE），仅当业务确实存在 3 跳以上高频动态实体推理或严格双时态图遍历时再引入 Neo4j / FalkorDB”是 2026 生产架构的普遍共识。',
    columns: ['默认 / 主推存储引擎', 'PostgreSQL (pgvector/AGE) 适配度', 'Neo4j / 图引擎适配度', '运维复杂度与一致性保障'],
    rows: [
      {
        frameworkId: 'mem0',
        frameworkName: 'Mem0',
        cells: [
          'Qdrant / PGVector + SQLiteManager（历史审计）',
          '一级支持：pgvector.py 支持 HNSW / IVFFlat / DiskANN',
          '开源版以向量+实体向量集合为主，完整图存储偏向托管/商业版',
          '低：单向量库 + 本地 SQLite 即可跑通，迁移成本低',
        ],
      },
      {
        frameworkId: 'hindsight',
        frameworkName: 'Hindsight',
        cells: [
          '全栈单库 PostgreSQL（asyncpg + pgvector + tsvector + 递归 CTE）',
          '极致标杆：分 fact_type 部分 HNSW 索引 + GIN + 递归 CTE 取代独立图库',
          '架构级不引入 Neo4j，所有图扩散均通过 SQL 递归 CTE 与索引完成',
          '极佳：单连接串强 ACID 事务，天然支持读写副本分离',
        ],
      },
      {
        frameworkId: 'openviking',
        frameworkName: 'OpenViking',
        cells: [
          'VikingFS（AGFS 内容层）+ VikingDB / 本地向量（索引层）',
          '提供 pgvector_adapter.py 与 compile_store_postgres.py 完整适配',
          '以目录树路径拓扑与交叉引用代替属性图数据库',
          '中：本地开发可 SQLite 单机运行；分布式部署需协调 FS 与向量索引同步',
        ],
      },
      {
        frameworkId: 'lightrag',
        frameworkName: 'LightRAG',
        cells: [
          '本地 NanoVectorDB + NetworkX；生产可选 PG 全家桶或 Neo4j+Qdrant',
          '极佳：postgres_impl.py 同时支持 PGKV + PGVector(strict_order) + Apache AGE 图扩展',
          '原生支持 neo4j_impl.py / memgraph_impl.py，并提供跨图库迁移脚本',
          '中：可从零依赖 JSON/NetworkX 一键平滑升级到单库 PG 或 Neo4j',
        ],
      },
      {
        frameworkId: 'cognee',
        frameworkName: 'Cognee',
        cells: [
          '默认嵌入式 SQLite + LanceDB + Kuzu；生产 Neo4j + PG/Qdrant',
          '支持 Postgres 作为关系库与 PGVector 向量引擎，含 postgres_demo 图探索',
          '生产主推 Neo4jAdapter（内置死锁重试与 Aura 支持）及轻量嵌入式 Kuzu',
          '偏高：三库抽象需管理关系、向量、图三方事务边界与清理一致性',
        ],
      },
      {
        frameworkId: 'graphiti',
        frameworkName: 'Graphiti',
        cells: [
          '原生图库一体化（Neo4j 5.26+ / FalkorDB / Neptune / Kuzu）',
          '官方不支持 PostgreSQL（强依赖图内原生向量 + 全文 + 邻接遍历）',
          '行业最高水准：图库本身同时充当向量索引、Lucene 全文与双时态图存储',
          '中偏高：需独立运维 Neo4j 5.26+ 或 Redis/FalkorDB 集群，但无需外挂向量库',
        ],
      },
      {
        frameworkId: 'letta',
        frameworkName: 'Letta',
        cells: [
          '2026 本地端 Git MemFS（Markdown）；服务端 PostgreSQL + pgvector',
          '服务端原生强耦合 PostgreSQL + pgvector（AWS Aurora 生产推荐方案）',
          '不使用图库，由 Agent 工具与层次化记忆块/目录树维护结构关联',
          '低（本地 Git 零外部库，或标准 Postgres 单库服务端）',
        ],
      },
      {
        frameworkId: 'memos',
        frameworkName: 'MemOS',
        cells: [
          'Neo4j/PolarDB/Postgres（树图）+ Qdrant/Milvus（向量）+ KV/LoRA',
          '提供 graph_dbs/postgres.py（PostgresGraphDB）与 PolarDB 适配器',
          '核心 TreeTextMemory 深度依托 Neo4j 存储树状父子与跨节点推理边',
          '高：全量部署需协同图库、向量库、Scheduler 与可选推理显存缓存',
        ],
      },
    ],
  },
  {
    id: 'retrieval_fusion',
    title: '专题四：多路混合召回、图扩散、RRF 融合与上下文预算装配',
    shortTitle: '多路召回与重排融合',
    subtitle: '解析记忆检索如何从单路 Cosine Top-K 演进到“语义+BM25+图跳数+时序+RRF+Cross-Encoder+Token 预算控制”',
    engineeringTakeaway:
      '单一向量相似度在精确专有名词、人名、代码标识符及时间范围查询上极易失效。生产级引擎已普遍标配至少 3 路混合召回 + RRF/Cross-Encoder，并在注入前引入渐进式目录披露或严格 Token 预算门控。',
    columns: ['并发召回通道', '融合与精排机制', '检索期是否调用 LLM', '上下文注入防膨胀设计'],
    rows: [
      {
        frameworkId: 'mem0',
        frameworkName: 'Mem0',
        cells: [
          'Dense 向量相似 + Metadata 作用域过滤 + Entity 关联查找',
          '向量距离阈值（threshold）过滤 + 可选 Cohere / BGE / LLM Reranker',
          '默认否（仅当配置 LLM Reranker 时调用）',
          '依赖 limit / threshold 截断与 expiration_date 自动剔除',
        ],
      },
      {
        frameworkId: 'hindsight',
        frameworkName: 'Hindsight',
        cells: [
          'TEMPR 4 路并行：pgvector 语义 + tsvector BM25 + 图扩展 + 时间窗筛选',
          'Reciprocal Rank Fusion (RRF) + Cross-Encoder（Jina/MLX/API）精排',
          'Recall 否（仅 Reflect 综合模式调用 Agentic LLM 循环）',
          '优先读预计算 Mental Model + fact_budget 精确配额拦截',
        ],
      },
      {
        frameworkId: 'openviking',
        frameworkName: 'OpenViking',
        cells: [
          'IntentAnalyzer 意图改写 + 目录树优先队列递归 + 稀疏/稠密向量',
          'QUICK 向量直出 / THINKING Rerank 重排 + 时间衰减权重',
          '意图分析期可选轻量 LLM，遍历匹配本身靠向量与树形摘要',
          '核心优势：L0/L1/L2 三级按需展开 + ContextAssembler Budget 硬控制',
        ],
      },
      {
        frameworkId: 'lightrag',
        frameworkName: 'LightRAG',
        cells: [
          '实体向量（Low）+ 关系向量（High）+ 原文 Chunk（Mix）+ 1-hop 子图',
          '关键字匹配分 + 图度加权 + 可插拔 Reranker',
          '查询需先提取 high/low 关键词（约 1 次轻量 LLM），可开启关键词缓存',
          '按实体/关系/Chunk 三类独立 Token 上限（max_token_for_text_unit 等）严格裁剪',
        ],
      },
      {
        frameworkId: 'cognee',
        frameworkName: 'Cognee',
        cells: [
          'Triplet 向量 + BM25 + bounded_neighborhood 有界邻域 + Degree Seeds',
          '局部评分 + SummarizedTriplet 压缩或 GraphCompletion 推理',
          'GRAPH_COMPLETION 模式调用 LLM 总结；CHUNKS/TRIPLET 可零 LLM 返回',
          'bounded_neighborhood 限制最大节点展开数防大图上下文爆炸',
        ],
      },
      {
        frameworkId: 'graphiti',
        frameworkName: 'Graphiti',
        cells: [
          'Edge Cosine + BM25 Lucene + BFS 邻域扩展 + Temporal Window Filter',
          'RRF / MMR 去重 / Node Distance 图距离衰减 / Cross-Encoder',
          '检索期完全零 LLM 调用，纯图+向量毫秒级返回',
          '返回精炼 Fact 句子与时间窗区间，天然比整段 Chunk 节省 60%+ Token',
        ],
      },
      {
        frameworkId: 'letta',
        frameworkName: 'Letta',
        cells: [
          '常驻 Core/System 块直注 + Agent 主动发起 archival_memory_search / grep',
          'pgvector 余弦排序 + 时间范围分页游标',
          '由 Agent 自主决定何时检索与翻页，属于 Agentic Pull 模式',
          'MEMORY_TREE_MAX_LINES/CHARS 硬限制与 max-context 自动触发压缩',
        ],
      },
      {
        frameworkId: 'memos',
        frameworkName: 'MemOS',
        cells: [
          'Qdrant 向量 + BM25 + Neo4j/PG 相关子图 + 可选联网搜索',
          'TaskGoalParser + Reranker + Reasoner +（本地版 RRF+MMR+Recency）',
          'TaskGoalParser 与 Reasoner 模式可选启用 LLM 语义重推',
          'Activation KV Cache 模式免除重复前缀 Token 重算成本',
        ],
      },
    ],
  },
  {
    id: 'consolidation_decay',
    title: '专题五：遗忘机制、时间衰减与后台异步巩固（Consolidation）',
    shortTitle: '遗忘衰减与异步巩固',
    subtitle: '揭示长期运行数月后记忆库不发生“信噪比崩塌”的后台治理机制：巩固、抽象与 TTL 清理',
    engineeringTakeaway:
      '只增不减的记忆库在三个月后必然引发检索噪声飙升。2026 年最前沿的工程实践是“写时快速落盘 + 后台异步巩固归纳（Hindsight Consolidator / Cognee Memify / OpenViking Evolution）”，同时保留时间衰减或 Git 版本快照。',
    columns: ['异步巩固 / 反刍机制', '时间衰减 / 遗忘策略', '跨会话抽象产物', '防信噪比退化能力'],
    rows: [
      {
        frameworkId: 'mem0',
        frameworkName: 'Mem0',
        cells: [
          '无后台反刍循环，全部依赖写入期即时 UPDATE/DELETE 合并',
          '支持每条记忆配置 expiration_date（检索期自动剔除过期项）',
          '扁平更新后的最新 Fact 与 entity_store 关联列表',
          '中等：能合并明显重复，但缺乏跨会话高层规律归纳',
        ],
      },
      {
        frameworkId: 'hindsight',
        frameworkName: 'Hindsight',
        cells: [
          '后台 Consolidation Worker 自动聚类零散 Facts 生成 Observations，并触发 Mental Model 异步刷新',
          '支持时序相关性排序与失效记录（invalidated_at）过滤',
          'Observations（带引文计数）+ Mental Models（结构化常驻摘要）',
          '极强：三层蒸馏机制从根本上避免原始对话碎片淹没关键认知',
        ],
      },
      {
        frameworkId: 'openviking',
        frameworkName: 'OpenViking',
        cells: [
          'ExtractLoop + agent_evolution_service 后台提炼任务经验并同步更新目录 .abstract.md/.overview.md',
          '内置 scheduling/expiry TTL 清理服务与 events_time_decay_protection',
          '目录分级摘要与可复用经验 Skill Patch',
          '强：目录级摘要使历史冷数据退守 L2 不干扰日常检索',
        ],
      },
      {
        frameworkId: 'lightrag',
        frameworkName: 'LightRAG',
        cells: [
          '仅在重复实体/边合并超阈值时触发 _summarize_descriptions 文本压缩',
          '无内置时间衰减权重；依赖手动文档删除与局部图重建',
          '合并精炼后的全局实体/关系描述向量',
          '中等：偏静态文档/知识图谱积累，不擅长时间敏感对话遗忘',
        ],
      },
      {
        frameworkId: 'cognee',
        frameworkName: 'Cognee',
        cells: [
          '专属 cognee.memify() 管道执行图谱自省、规则提取与记忆信用（memory_credit）加权',
          '依赖数据集级清理与 memify 剪枝',
          '高层关联边、推理规则与技能改进节点',
          '较强：通过 Memify 持续提升图谱拓扑紧凑度',
        ],
      },
      {
        frameworkId: 'graphiti',
        frameworkName: 'Graphiti',
        cells: [
          '支持异步更新 CommunityNode 社区摘要（build_communities）',
          '不主动衰减/删除，而是精准将推翻事实标记 invalid_at 与 expired_at',
          '结构化实体聚落社区与完整有效/失效时间轴',
          '极强：检索默认聚焦有效区间，噪声旧事实天然被时态过滤隔离',
        ],
      },
      {
        frameworkId: 'letta',
        frameworkName: 'Letta',
        cells: [
          'Agent 在上下文超限时自我总结，并将结论写回 Core Block / MemFS',
          'Agent 自主执行 memory_replace 删改旧条目；Git 保留历史快照不丢失',
          '高度精炼的 Core Memory Markdown 文件',
          '强：人机均可直接审查并裁剪过时的 Markdown 记忆文件',
        ],
      },
      {
        frameworkId: 'memos',
        frameworkName: 'MemOS',
        cells: [
          'MemScheduler + Reorganizer 后台重构树枝；支持将高频 Textual 蒸馏为 KV Cache / LoRA',
          'PostgresGraphDB 内置 remove_oldest_memory() 容量淘汰，TS 插件版内置 recency.ts 时间衰减',
          '树形主题摘要、预热 KVCacheItem 与微调参数权重',
          '强：多基质晋升让热知识零文本占用直接进入激活/参数层',
        ],
      },
    ],
  },
  {
    id: 'multi_agent_isolation',
    title: '专题六：多租户隔离、权限边界与多智能体记忆共享拓扑',
    shortTitle: '多智能体与隔离边界',
    subtitle: '对比多 User / 多 Agent 协作时如何保证私有隐私不越权泄露，同时支持团队共享认知沉淀',
    engineeringTakeaway:
      '记忆系统一旦进入多智能体或企业多租户场景，必须具备严格的物理或作用域硬隔离（user_id/bank_id/group_id/cube_id）。其中 MemOS（MemCube 挂载）、Letta（Shared Block/Git 分支）与 Cognee（每数据集独立库）提供了最丰富的共享拓扑。',
    columns: ['租户 / 会话隔离主键', '跨 Agent 记忆共享机制', '安全越权防线', '典型协作拓扑'],
    rows: [
      {
        frameworkId: 'mem0',
        frameworkName: 'Mem0',
        cells: [
          'user_id / agent_id / run_id 三元组 Scope 过滤键',
          '多个 Agent 传入相同的 user_id 或共享自定义 metadata 标识即可读写公共事实',
          '强制校验至少一个 Scope 键 + 敏感字段自动剔除',
          '扁平共享池：多专职 Agent 共同维护同一个用户的统一画像',
        ],
      },
      {
        frameworkId: 'hindsight',
        frameworkName: 'Hindsight',
        cells: [
          'bank_id（记忆银行）+ tags / tag_groups 二级标签组',
          '多 Agent 共享同一 bank_id 或通过 tags_match="all"/"any" 精细订阅不同维度事实',
          '所有索引（含部分 HNSW 与链接表）均以 bank_id 分区 + 请求级鉴权与审计日志',
          'Bank 分区协作：私有经验库与团队公共 Mental Model 库分离挂载',
        ],
      },
      {
        frameworkId: 'openviking',
        frameworkName: 'OpenViking',
        cells: [
          'viking://user/{id}/ 与 viking://agent/{id}/ 层次化路径 + 账户哈希',
          '多 Agent 挂载共享资源目录（viking://resources/...）与公共 Skills 空间',
          'VikingDBManagerProxy 绑定 RequestContext、Scope DSL 与隐私会话还原控制',
          '共享虚拟文件系统：类 Unix 权限目录共享知识与经验库',
        ],
      },
      {
        frameworkId: 'lightrag',
        frameworkName: 'LightRAG',
        cells: [
          'workspace 字段（物理表前缀 / Neo4j 标签隔离）',
          '多 Agent 指向同一 workspace 共享知识图谱，各自保留会话外层状态',
          'Anchor Lock + Write Seq 防并发多写覆盖损坏节点',
          '集中式领域知识图谱 + 独立多会话调用端',
        ],
      },
      {
        frameworkId: 'cognee',
        frameworkName: 'Cognee',
        cells: [
          'User + Dataset 级权限模型 + DatasetDatabaseHandler 独立库隔离',
          '支持多 Agent 访问授权共享 Dataset，或在 Kuzu 模式下物理隔离每数据集库文件',
          '服务端 JWT/API Key 鉴权 + 数据集访问控制列表',
          '联邦/共享数据集图谱：不同 Agent 按权限读取特定业务子图',
        ],
      },
      {
        frameworkId: 'graphiti',
        frameworkName: 'Graphiti',
        cells: [
          'group_id（强制挂载于全部节点与边）',
          '多个 Agent 写入同一 group_id，通过 Saga 顺序链保证情节因果有序合并',
          'SearchFilters 强制约束 group_ids 白名单，防止跨租户图遍历泄露',
          '实时协同事件流：A 智能体刚写入的变更新状态，B 智能体毫秒级可见',
        ],
      },
      {
        frameworkId: 'letta',
        frameworkName: 'Letta',
        cells: [
          'agent_id 独立文件夹（.letta/agents/{id}/）+ Scoped Repository Dir',
          '多个 Agent 挂载同一个 Shared Memory Block，或通过 Git 远端仓库 sync 同步共享目录',
          'memory-constraints-audit 与权限白名单校验（memory-auth.ts）',
          '主从/团队共享记忆块：Coordinator 与 Subagent 共享项目上下文块',
        ],
      },
      {
        frameworkId: 'memos',
        frameworkName: 'MemOS',
        cells: [
          'user_id + cube_id 双重校验（_validate_cube_access）',
          '同一个 MemCube 可按权限注册给多个用户或智能体，支持即插即用导入导出',
          '中间件鉴权（middleware/auth.py）+ Cube 访问矩阵隔离',
          '可插拔记忆盘模式：为不同任务 Agent 动态挂载专属领域 MemCube',
        ],
      },
    ],
  },
];

export const TASK_PROFILES: TaskProfile[] = [
  {
    id: 'chat-personalization',
    label: '多轮对话个性化',
    shortDesc: '记住用户偏好、习惯、历史沟通细节并跨会话连贯回复',
    keyRequirements: '低接入成本、事实去重合并、高生态兼容性',
    evaluations: {
      mem0: { score: 96, reason: '开箱即用事实抽取 + ADD/UPDATE/DELETE 去重，跨会话用户画像接入最快' },
      hindsight: { score: 92, reason: 'Observations 自动归纳偏好且 Mental Model 零延迟加载，质量极高' },
      openviking: { score: 85, reason: 'ExtractLoop 自动沉淀用户画像目录，上下文 Token 控制出色' },
      graphiti: { score: 86, reason: '偏好变更时保留时序轨迹不失忆，检索毫秒级' },
      letta: { score: 82, reason: 'Core Block 常驻人设与用户档案，适合强人格长期伴随式对话' },
      memos: { score: 80, reason: '内置 Preference 记忆抽取器与本地插件，但全栈部署偏重' },
      cognee: { score: 74, reason: '偏向文档与知识图谱 ETL，纯轻对话场景链路偏重' },
      lightrag: { score: 66, reason: '主打文档/知识图谱检索，缺少原生对话事实覆盖更新机制' },
    },
  },
  {
    id: 'temporal-facts',
    label: '强时序与防幻觉',
    shortDesc: '职位变更、规则修订、价格变化等动态事实不可误用过期结论',
    keyRequirements: '双时态窗口、非破坏式失效、引文可溯源',
    evaluations: {
      graphiti: { score: 98, reason: '原生 valid_at/invalid_at/expired_at 双时态边，冲突旧事实自动失效不删除' },
      hindsight: { score: 93, reason: '保留原始 Facts 引文链与失效时间戳，Observation 演化可追溯' },
      letta: { score: 80, reason: 'MemFS 依托 Git Commit 记录每次修改 Diff，支持回看任意历史时点' },
      openviking: { score: 78, reason: '支持 events_time_decay_protection 与 Patch 血缘，无完整双时态边' },
      memos: { score: 74, reason: 'Reorganizer 可整理冲突节点，时间窗口精细度略逊于 Graphiti' },
      cognee: { score: 72, reason: '有 Conflicts 检测接口但缺精细边级有效时间窗口' },
      mem0: { score: 65, reason: '默认 UPDATE 覆盖与 SQLite 历史表，难以回答跨时间点对比查询' },
      lightrag: { score: 60, reason: '描述文本增量合并易混淆新旧事实生效时间段' },
    },
  },
  {
    id: 'multihop-graph',
    label: '复杂文档与多跳推理',
    shortDesc: '代码仓库、企业制度、科研文献的跨实体关联推理',
    keyRequirements: '实体关系抽取、多跳图扩散、本体约束',
    evaluations: {
      cognee: { score: 95, reason: 'DataPoint 本体图谱 + 代码 AST 图谱 + Memify 自增强，深度图推理最完整' },
      lightrag: { score: 94, reason: 'Entity/Relation 双层索引 + Mix 混合子图召回，兼具低成本与高多跳召回' },
      graphiti: { score: 90, reason: 'Neo4j 原生多跳 BFS + 社区聚类，关联检索延迟极低' },
      hindsight: { score: 84, reason: 'PG 递归 CTE 支撑 1-3 跳因果/实体扩散，中轻度多跳表现扎实' },
      memos: { score: 82, reason: 'TreeTextMemory + Neo4j 支持相关子图扩展与推理边补全' },
      openviking: { score: 78, reason: '依赖目录树层级导航处理文档结构极佳，跨目录任意多跳弱于图库' },
      mem0: { score: 64, reason: '实体向量仅做 1-hop 关联映射，不适合复杂知识图谱推理' },
      letta: { score: 62, reason: '无原生知识图谱抽取，需靠 Agent 自己 grep 或查档案向量库' },
    },
  },
  {
    id: 'pg-single-stack',
    label: '单栈 PG 低运维落地',
    shortDesc: '生产环境限定仅使用 PostgreSQL，拒绝额外运维 Neo4j / 独立向量库',
    keyRequirements: 'PG 原生索引优化、ACID 事务、单一连接串运维',
    evaluations: {
      hindsight: { score: 98, reason: '全栈单库 PostgreSQL 极致典范（部分 HNSW + tsvector GIN + 递归 CTE）' },
      lightrag: { score: 90, reason: 'postgres_impl.py 原生同时支持 PGKV + PGVector + Apache AGE 图扩展' },
      mem0: { score: 88, reason: 'PGVector 适配器完善（支持 HNSW/DiskANN），可免去 Qdrant 运维' },
      letta: { score: 86, reason: 'Letta Server 原生深度绑定 PostgreSQL + pgvector，适合云原生部署' },
      openviking: { score: 80, reason: '提供 pgvector_adapter 与 compile_store_postgres，配合本地/对象存储落地' },
      memos: { score: 74, reason: '提供 PostgresGraphDB 适配，但默认向量组件仍偏向 Qdrant/Milvus' },
      cognee: { score: 70, reason: '支持 PGVector 与关系库，但生产图谱完整能力仍重度依赖 Neo4j' },
      graphiti: { score: 35, reason: '官方不支持 PostgreSQL，必须独立部署 Neo4j 5.26+ 或 FalkorDB' },
    },
  },
  {
    id: 'autonomous-state',
    label: '长程自主 Agent 状态',
    shortDesc: '需要 Agent 自主编辑工作记忆、跨重启保持习惯与经验迭代',
    keyRequirements: '可编辑工作块、经验沉淀、版本回滚与自我约束',
    evaluations: {
      letta: { score: 98, reason: 'Agent 自编辑 Core Memory 与 Git-backed MemFS 是长程自主状态的黄金范式' },
      openviking: { score: 90, reason: 'agent_evolution_service 自动把历史轨迹沉淀为可复用经验与 Skill' },
      hindsight: { score: 88, reason: 'Experience 轨道 + Mental Model 持续自我校准，Reflect 支持深度自省' },
      memos: { score: 84, reason: 'MemCube 支持把高频经验从文本下沉为 KV Cache/LoRA 技能' },
      cognee: { score: 78, reason: 'Memify 与 skill_improvement 模块支持离线自增强' },
      mem0: { score: 72, reason: '偏被动旁路工具库，缺少 Agent 主动自我规划与状态重整循环' },
      graphiti: { score: 70, reason: '作为底层只读/写图引擎极强，但缺少 Agent 工作区与自省外壳' },
      lightrag: { score: 58, reason: '定位为静态/增量知识检索底座，无自主运行态记忆管理' },
    },
  },
  {
    id: 'context-budget',
    label: '上下文 Token 极致省流',
    shortDesc: '控制注入 Prompt 的冗余噪声，提升大窗口命中率与推理速度',
    keyRequirements: '分级披露、预计算摘要、KV Cache 复用与精简事实',
    evaluations: {
      openviking: { score: 97, reason: 'L0/L1/L2 三级渐进式披露 + ContextAssembler Budget 硬控省流效果顶尖' },
      memos: { score: 90, reason: '自托管模型下可用 KVCacheMemory 直接复用激活前缀，省去大量重算' },
      hindsight: { score: 89, reason: 'Mental Model 一段高密度摘要即可替代数十条原始碎片检索' },
      graphiti: { score: 88, reason: '仅返回去重后的精准关系事实边，大幅压缩 Chunk 噪声' },
      letta: { score: 86, reason: 'System 块极度精炼常驻，其余海量记忆按需分页拉取' },
      lightrag: { score: 82, reason: '支持实体/关系/Chunk 三路独立 Token 配额上限控制' },
      mem0: { score: 78, reason: '原子事实条短小精悍，但缺少目录树级宏观看板' },
      cognee: { score: 75, reason: 'GraphCompletion 与摘要三元组比纯 Chunk 省流，可调性一般' },
    },
  },
];

export const SCENARIO_RECOMMENDATIONS: ScenarioRecommendation[] = [
  {
    id: 'saas-pg-prod',
    title: '企业 SaaS 生产级记忆系统（单栈 PostgreSQL 优先）',
    context:
      '团队已有成熟的 PostgreSQL / RDS / Aurora 运维体系，不希望为了 AI 记忆额外引入并维护 Neo4j、Qdrant 等异构数据库集群，同时要求支持语义、关键词与实体关联检索。',
    primaryId: 'hindsight',
    runnerUpId: 'mem0',
    recommendedStorage: 'PostgreSQL 16+（pgvector HNSW + GIN tsvector + 递归 CTE）',
    rationale:
      'Hindsight 原生单库利用按 fact_type 划分的部分 HNSW 索引、tsvector 与递归 CTE 完成 TEMPR 四路召回，配合 Mental Models 预计算实现极低读取延迟与强 ACID 一致性；若业务仅需轻量化事实画像，Mem0 + PGVector 接入更轻。',
    keyConstraints: ['单一数据库连接串', 'ACID 备份与读写分离', '高召回精度与低幻觉'],
    pitfallToAvoid:
      '避免在单张大表上直接用 PARTITION BY ROW_NUMBER() 做过滤向量检索，这会导致 PG 退化为全表顺序扫描；应效仿 Hindsight 拆分子查询或启用 pgvector 0.8+ iterative_scan。',
  },
  {
    id: 'dynamic-temporal-crm',
    title: '强时序企业客服、医疗健康与动态事实追踪 Agent',
    context:
      '用户订单状态、公司任职、合规条款或设备拓扑随时间频繁发生推翻与更新，Agent 必须严格区分“过去曾成立的事实”与“当前仍有效的状态”，绝对不能把过期事实当成现状。',
    primaryId: 'graphiti',
    runnerUpId: 'hindsight',
    recommendedStorage: 'Neo4j 5.26+（图+向量+Lucene 三合一）或 FalkorDB（极速内存图）',
    rationale:
      'Graphiti 在属性图边上构建的 Bi-Temporal（valid_at / invalid_at / expired_at）模型允许旧边非破坏式失效，检索期不调用 LLM 即可在毫秒级完成时态切片与多跳关联，解决传统向量库覆盖即遗忘或新旧冲突的顽疾。',
    keyConstraints: ['双时态历史追溯', '亚秒级在线检索延迟', '实体消歧与矛盾自动失效'],
    pitfallToAvoid:
      '写入端 add_episode 会高频调用 LLM，切勿在同步 HTTP 请求中阻塞等待图谱入库，务必通过异步队列与 Saga 顺序链控制并发写。',
  },
  {
    id: 'coding-context-os',
    title: '长程自主 Coding Agent 与桌面个人研发工作台',
    context:
      'Agent 需要在数周乃至数月的跨会话任务中持续积累代码库规范、排障经验与个人习惯，要求上下文窗口高度可控、记忆修改过程透明可回滚、支持离线与跨机同步。',
    primaryId: 'letta',
    runnerUpId: 'openviking',
    recommendedStorage: '本地 Git-backed MemFS（Markdown）+ 可选服务端 PostgreSQL(pgvector)',
    rationale:
      'Letta Code 的 Git MemFS 让每条工作记忆变成可审查、可 git diff/revert 的 Markdown 文件，配合 pre-commit 审计避免误删核心规则；若同时需要统一纳管海量项目文档与 Skills，OpenViking 的 L0/L1/L2 分级上下文库是绝佳互补。',
    keyConstraints: ['记忆透明可审计', 'Token 渐进式披露', '版本控制与跨设备同步'],
    pitfallToAvoid:
      '不要让强自主记忆 Agent 在无约束规则下随意重写核心系统目录，应启用类似 Letta memory-constraints-audit 的校验钩子或只读保护路径。',
  },
  {
    id: 'enterprise-kg-rag',
    title: '复杂企业文档、研发知识库与多跳关系图谱问答',
    context:
      '数据源以长篇架构文档、代码仓库、PDF 合同与表格为主，查询往往需要跨越多个实体与主题进行全局归纳，同时希望能从本地零成本原型平滑扩展到生产集群。',
    primaryId: 'lightrag',
    runnerUpId: 'cognee',
    recommendedStorage: '单库路线：PG(pgvector+Apache AGE)；重度图分析路线：Neo4j + Qdrant',
    rationale:
      'LightRAG 的实体/关系双层键值索引与增量合并算法比传统 GraphRAG 成本低一个数量级，且原生打通了 PG(Apache AGE) 与 Neo4j；若需要更强的 Pydantic 本体约束、GLiNER 降本与 Memify 离线规则提纯，首选 Cognee。',
    keyConstraints: ['增量低成本建图', '局部细节 + 全局主题双层召回', '本地原型平滑上生产'],
    pitfallToAvoid:
      '使用 PostgreSQL + Apache AGE 方案时需注意 PG 主版本与 AGE 扩展的兼容矩阵，生产上线前务必复核版本兼容并做好长文本摘要截断保护。',
  },
  {
    id: 'self-hosted-kv-os',
    title: '自托管私有大模型（vLLM）高并发推理与多基质记忆平台',
    context:
      '企业拥有自建 GPU 推理集群运行开源模型，希望将高频稳定的人设、规范与领域背景直接固化为 KV Cache 或轻量 LoRA 适配器，降低每次对话的 Prefill 延迟与显存浪费。',
    primaryId: 'memos',
    runnerUpId: 'openviking',
    recommendedStorage: 'Neo4j / PostgresGraphDB + Qdrant + vLLM KV Cache / LoRA 存储池',
    rationale:
      'MemOS 是目前唯一将 Textual（图/向量）、Activation（KVCacheMemory/vLLMKV）与 Parametric（LoRA）纳入同一 MemCube 调度生命周期的开源架构，能让稳定记忆下沉到模型激活态以换取极低首字延迟。',
    keyConstraints: ['自托管推理权重可控', 'Prefill 加速与 KV 复用', 'MemCube 标准化迁移'],
    pitfallToAvoid:
      '如果业务完全依赖闭源外部商业模型 API（无法读写 KV Cache 与加载 LoRA），切勿强上 MemOS 全量栈，否则会承担不必要的重型组件运维负担。',
  },
];

export const TREND_INSIGHTS: TrendInsight[] = [
  {
    id: 'pg-renaissance',
    index: '01',
    title: '“单库 PostgreSQL 复兴”对抗“三库拼接复杂度”',
    summary:
      '2024–2025 年流行“向量库 + 图数据库 + 关系库”三套底座拼装，2026 年以 Hindsight、Letta、LightRAG(PG+AGE) 为代表掀起了回归 PostgreSQL 的浪潮：依靠 pgvector 0.8 iterative_scan、部分 HNSW 索引、GIN tsvector 与递归 CTE，单库即可满足 80% 生产场景且彻底消除跨库一致性噩梦。',
    evidence:
      'Hindsight 全量删繁就简仅支持 PostgreSQL；LightRAG 在 postgres_impl.py 中完整实现了 PGKV + PGVector + Apache AGE 三合一。',
  },
  {
    id: 'bitemporal-and-consolidation',
    index: '02',
    title: '写入即覆写走向终结：双时态失效与后台异步“记忆反刍”成标配',
    summary:
      '单纯对记忆做覆盖式 UPDATE 会破坏时间因果。领先系统分化出两条演进路径：一是以 Graphiti 为代表的边级 Bi-Temporal（valid_at/invalid_at）非破坏式失效；二是以 Hindsight（Consolidator → Mental Models）和 Cognee（Memify）为代表的“快速入库 + 后台异步聚类蒸馏”。',
    evidence:
      'Graphiti edge_operations.py 保留旧边并钉入失效时间戳；Hindsight 通过后台定时刷新 Mental Model 让运行时读取降至单行 SQL 查询。',
  },
  {
    id: 'filesystem-progressive-disclosure',
    index: '03',
    title: '文件系统回归（Context as Filesystem）与 L0/L1/L2 渐进式披露',
    summary:
      '扁平 Top-K 向量检索正因黑盒不可调试、Chunk 碎片撑爆上下文而遇冷。OpenViking（viking:// + L0/L1/L2）与 Letta Code（Git-backed MemFS）证明：以人类可读的目录树、Markdown 摘要和 Git 版本管理组织记忆，不仅方便 grep 与 diff 审计，还能将 Context Token 消耗压缩一半以上。',
    evidence:
      'OpenViking HierarchicalRetriever 支持按 level=[0,1] 先筛摘要再按预算展开；Letta 2026 主仓全面转向基于 Git 的 MemFS。',
  },
  {
    id: 'multi-substrate-memory',
    index: '04',
    title: '记忆基质突破纯文本边界：向 KV Cache 与轻量参数权重下沉',
    summary:
      '伴随 vLLM 等推理引擎支持前缀缓存复用与多 LoRA 热插拔，MemOS 等探索将高频不变的文本记忆（Textual）进一步编译为激活态 KV Cache（Activation）甚至参数适配器（Parametric），使长记忆从“每次拼进 Prompt 的昂贵负担”变成“零开销推理状态”。',
    evidence:
      'MemOS 在 MemCube 中统一封装 TreeTextMemory、KVCacheMemory/vLLMKV 与 LoRA ParametricMemory，由 MemScheduler 异步驱动转换。',
  },
];

export const ECOSYSTEM_SUPPLEMENTS: EcosystemSupplement[] = [
  {
    name: 'LangMem',
    owner: 'LangChain / LangGraph',
    positioning: '内嵌于 LangGraph BaseStore / PostgresStore 的记忆工具与 Prompt 优化库',
    keyDifference: '非独立记忆服务，而是提供 Semantic/Episodic 抽取器与 Reflection Prompt 优化函数，深度复用 LangGraph PostgresStore 存储。',
  },
  {
    name: 'Supermemory',
    owner: 'Supermemory AI',
    positioning: 'TypeScript / Cloudflare 边缘驱动的超低延迟记忆与多端连接器引擎',
    keyDifference: '聚焦极速边缘检索与 Notion/Drive/GitHub 等 SaaS 连接器自动同步，适合 Web/Edge 轻量级应用接入。',
  },
  {
    name: 'MemU',
    owner: 'NevaMind AI',
    positioning: '面向个人智能体的跨应用主动式记忆中间件',
    keyDifference: '强调多 Agent 间统一个人上下文捕获与主动触发，生态体量成长迅速但底层存储开放度低于 Mem0/Hindsight。',
  },
  {
    name: 'Khoj',
    owner: 'Khoj AI',
    positioning: '基于 Django + PostgreSQL(pgvector) 的自托管个人 AI 第二大脑服务器',
    keyDifference: '偏重完整端到端知识助理产品（含定时调研与多客户端），底层也是典型的单库 PG + pgvector 工程实践。',
  },
  {
    name: 'PostgreSQL (pgvector + Apache AGE)',
    owner: 'PostgreSQL 开源生态',
    positioning: '业界记忆系统最核心的统一持久化基石组件',
    keyDifference: 'pgvector 0.8+ 提供的 iterative_scan 与 halfvec 量化，结合 Apache AGE 使得单库 PG 成为对抗多数据库碎片化的核心武器。',
  },
];
