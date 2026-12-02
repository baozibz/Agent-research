export type SubsystemImplementationKey =
  | 'extraction'
  | 'storage_engine'
  | 'retrieval'
  | 'temporal_conflict'
  | 'consolidation'
  | 'sdk_api';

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
  { key: 'extraction', label: '写入抽取管线', shortDesc: 'Fact / Entity / Episode 提取与去重' },
  { key: 'storage_engine', label: '存储引擎 (PG/Neo4j)', shortDesc: 'PGVector / CTE / AGE / Neo4j / FS 适配器' },
  { key: 'retrieval', label: '检索与重排融合', shortDesc: 'Semantic + BM25 + Graph BFS + RRF' },
  { key: 'temporal_conflict', label: '冲突与时序演进', shortDesc: 'ADD/UPDATE/DELETE · Bi-Temporal · Git' },
  { key: 'consolidation', label: '异步巩固与衰减', shortDesc: 'Mental Model · Memify · L0/L1 · KV' },
  { key: 'sdk_api', label: '隔离与服务接口', shortDesc: 'Scope 权限 · MCP / FastAPI / SDK' },
];

export const CODE_IMPLEMENTATIONS: Record<string, CodeImplementationDetail[]> = {
  mem0: [
    {
      subsystem: 'extraction',
      subsystemLabel: '写入抽取管线',
      sourceFiles: 'mem0/memory/main.py · mem0/configs/prompts.py',
      coreSymbols: 'Memory.add · _add_to_vector_store · FACT_RETRIEVAL_PROMPT',
      mechanism:
        'Memory.add() 在 infer=True 时将消息序列化送入 FACT_RETRIEVAL_PROMPT 提取独立事实数组，随后并行生成 Embedding，再调用 _upsert_entity() 将实体同步索引至 entity_store 向量集合。',
      codeExcerpt: `# mem0/memory/main.py
def _add_to_vector_store(self, messages, metadata, filters, infer, prompt=None):
    parsed = parse_messages(messages)
    facts = self._extract_facts(parsed, custom_prompt=prompt) if infer else [parsed]
    new_embeddings = {f: self.embedding_model.embed(f, "add") for f in facts}
    for fact in facts:
        existing = self.vector_store.search(query=fact, vectors=new_embeddings[fact], limit=5, filters=filters)
        # 送入第二轮 LLM 判定 ADD / UPDATE / DELETE / NOOP`,
    },
    {
      subsystem: 'storage_engine',
      subsystemLabel: '存储引擎 (PG/Neo4j)',
      sourceFiles: 'mem0/vector_stores/pgvector.py · mem0/vector_stores/qdrant.py · mem0/memory/storage.py',
      coreSymbols: 'PGVector · Qdrant · SQLiteManager',
      mechanism:
        '通过 VectorStoreFactory 解耦 25+ 向量后端：PGVector 适配器原生建表并支持 HNSW、IVFFlat 与 pgvectorscale DiskANN 索引；同时使用 SQLiteManager 在本地记录每次记忆变更的前值与后值审计日志。',
      codeExcerpt: `# mem0/vector_stores/pgvector.py
CREATE TABLE IF NOT EXISTS {collection_name} (
    id UUID PRIMARY KEY,
    vector vector({embedding_model_dims}),
    payload JSONB
);
-- 依据配置自动创建 HNSW 或 DiskANN 索引
CREATE INDEX IF NOT EXISTS {idx} ON {collection_name}
USING hnsw (vector vector_cosine_ops);`,
    },
    {
      subsystem: 'retrieval',
      subsystemLabel: '检索与重排融合',
      sourceFiles: 'mem0/memory/main.py · mem0/configs/rerankers/',
      coreSymbols: 'Memory.search · _search_vector_store · RerankerConfig',
      mechanism:
        'search() 先校验查询参数与作用域过滤键，执行 vector_store.search() 获取候选记忆，自动过滤 _payload_is_expired() 过期项，并可挂载 Cohere / SentenceTransformer / LLM Reranker 二次精排。',
      codeExcerpt: `# mem0/memory/main.py
def search(self, query, user_id=None, agent_id=None, run_id=None, limit=100, threshold=None, rerank=True):
    filters = _build_filters_and_metadata(user_id=user_id, agent_id=agent_id, run_id=run_id)[1]
    memories = self._search_vector_store(query, filters, limit, threshold=threshold)
    if rerank and self.reranker:
        memories = self.reranker.rerank(query, memories, top_k=limit)
    return {"results": memories}`,
    },
    {
      subsystem: 'temporal_conflict',
      subsystemLabel: '冲突与时序演进',
      sourceFiles: 'mem0/memory/main.py · mem0/memory/storage.py',
      coreSymbols: 'temp_uuid_mapping · SQLiteManager.add_history · _payload_is_expired',
      mechanism:
        '采用“整数临时 ID 映射”防止 LLM 改写 UUID 幻觉：将候选旧记忆编号为 0..N 送入更新 Prompt，依据输出执行 ADD/UPDATE/DELETE/NOOP 覆盖旧记录，并在 SQLite 保留历史快照。',
      codeExcerpt: `# mem0/memory/main.py (整数映射防 UUID 幻觉)
temp_uuid_mapping = {str(idx): item["id"] for idx, item in enumerate(retrieved_old_memory)}
# LLM 返回 {"id": "0", "text": "...", "event": "UPDATE"}
real_id = temp_uuid_mapping[resp["id"]]
self._update_memory(memory_id=real_id, data=resp["text"], existing_embeddings=new_embeddings)`,
    },
    {
      subsystem: 'consolidation',
      subsystemLabel: '异步巩固与衰减',
      sourceFiles: 'mem0/memory/main.py',
      coreSymbols: '_normalize_expiration_date · _payload_is_expired · _upsert_entity',
      mechanism:
        '不设后台定期聚类的反刍循环，生命周期治理主要依赖写入期即时合并（UPDATE）与每条 Payload 上的 expiration_date UTC 时间戳过期裁剪。',
      codeExcerpt: `# mem0/memory/main.py
def _payload_is_expired(payload: Optional[Dict[str, Any]]) -> bool:
    exp = (payload or {}).get("expiration_date")
    if not exp:
        return False
    exp_dt = datetime.fromisoformat(exp.replace("Z", "+00:00"))
    return exp_dt <= datetime.now(timezone.utc)`,
    },
    {
      subsystem: 'sdk_api',
      subsystemLabel: '隔离与服务接口',
      sourceFiles: 'mem0/memory/main.py · mem0/client/main.py',
      coreSymbols: 'AsyncMemory · MemoryClient · _build_session_scope',
      mechanism:
        '严格要求每次操作至少携带 user_id / agent_id / run_id 之一，_reject_top_level_entity_params() 与 _is_sensitive_field() 防止元数据注入与敏感键污染，提供 Python/TS SDK 与 AsyncMemory。',
      codeExcerpt: `# mem0/memory/main.py
if not any(filters.get(k) for k in ("user_id", "agent_id", "run_id")):
    raise ValueError("One of the filters: user_id, agent_id or run_id is required!")`,
    },
  ],
  hindsight: [
    {
      subsystem: 'extraction',
      subsystemLabel: '写入抽取管线',
      sourceFiles: 'hindsight-api-slim/hindsight_api/engine/retain/orchestrator.py · hindsight-api-slim/hindsight_api/engine/retain/fact_extraction.py',
      coreSymbols: 'retain_batch · extract_facts · embedding_coalescer',
      mechanism:
        'Retain 编排器批量接收文档/对话，并行调用 LLM 抽取事实（world/experience）、时间区间（chinese_temporal_periods 等）与因果边，再经 embedding_coalescer 合并批请求一次计算向量。',
      codeExcerpt: `# hindsight_api/engine/retain/orchestrator.py
facts, chunks = await extract_facts_batch(contents, llm_wrapper=llm, fact_budget=budget)
embeddings = await embedding_coalescer.embed_texts([f.text for f in facts])
await pg_retain.insert_facts_and_links(conn, bank_id=bank_id, facts=facts, embeddings=embeddings)`,
    },
    {
      subsystem: 'storage_engine',
      subsystemLabel: '存储引擎 (PG/Neo4j)',
      sourceFiles: 'hindsight-api-slim/hindsight_api/engine/memories/postgres.py · hindsight-api-slim/hindsight_api/engine/memories/pg/retain.py',
      coreSymbols: 'PostgresMemories · asyncpg · partial HNSW indexes · GIN tsvector',
      mechanism:
        '全栈单库押注 PostgreSQL：按 fact_type 建局部 HNSW 索引（idx_mu_emb_world/observation/experience）、tsvector GIN 索引与 Trigram 实体模糊索引，通过 memory_links 表与递归 CTE 替代独立图库。',
      codeExcerpt: `-- Alembic 迁移建立的局部 HNSW 索引，避免跨类型过滤触发全表扫描
CREATE INDEX idx_mu_emb_world ON memory_units USING hnsw (embedding vector_cosine_ops)
WHERE fact_type = 'world' AND invalidated_at IS NULL;
CREATE INDEX idx_mu_text_gin ON memory_units USING gin (search_vector);`,
    },
    {
      subsystem: 'retrieval',
      subsystemLabel: '检索与重排融合',
      sourceFiles: 'hindsight-api-slim/hindsight_api/engine/memories/pg/recall.py · hindsight-api-slim/hindsight_api/engine/memories/pg/graph.py · hindsight-api-slim/hindsight_api/engine/cross_encoder.py',
      coreSymbols: 'retrieve_semantic_bm25_combined_sql · retrieve_temporal_combined_sql · RRF',
      mechanism:
        'Recall 在 PG 内并行触发四路检索（局部 HNSW 语义、tsvector BM25、时序组合、图边扩散），通过 UNION ALL 规避 ROW_NUMBER() PARTITION BY 导致的 SeqScan，再经 RRF 与 Cross-Encoder 精排。',
      codeExcerpt: `-- hindsight_api/engine/memories/pg/recall.py
-- UNION ALL 分支使 PG 规划器为每个 fact_type 独立走局部 HNSW 索引
(SELECT id, text, 1 - (embedding <=> $1::vector) AS sim FROM memory_units
 WHERE bank_id = $2 AND fact_type = 'world' ORDER BY embedding <=> $1::vector LIMIT $3)
UNION ALL
(SELECT id, text, 1 - (embedding <=> $1::vector) AS sim FROM memory_units
 WHERE bank_id = $2 AND fact_type = 'observation' ORDER BY embedding <=> $1::vector LIMIT $3)`,
    },
    {
      subsystem: 'temporal_conflict',
      subsystemLabel: '冲突与时序演进',
      sourceFiles: 'hindsight-api-slim/hindsight_api/engine/memories/pg/entity_resolver.py · hindsight-api-slim/hindsight_api/engine/consolidation/triage.py',
      coreSymbols: 'EntityResolver · invalidated_at · observation_history',
      mechanism:
        '采用非破坏式事实演化：新事实不覆盖旧行，而是在 Consolidation 阶段形成带有 source_memory_ids 引文血缘与 proof_count 的 Observation，对失效事实标记 invalidated_at 保留完整历史审计。',
      codeExcerpt: `# hindsight_api/engine/consolidation/consolidator.py
# 新事实与既有 Observation 比对：支持巩固强化(proof_count+1)或标记旧单位失效
if decision.action == "INVALIDATE":
    await mark_memory_units_invalidated(conn, unit_ids=decision.superseded_ids)
await append_observation_history(conn, obs_id=obs.id, source_ids=new_fact_ids)`,
    },
    {
      subsystem: 'consolidation',
      subsystemLabel: '异步巩固与衰减',
      sourceFiles: 'hindsight-api-slim/hindsight_api/engine/consolidation/consolidator.py · hindsight-api-slim/hindsight_api/engine/mental_model_refresh.py · hindsight-api-slim/hindsight_api/engine/reflect/agent.py',
      coreSymbols: 'Consolidator · MentalModelRefresh · ReflectAgent',
      mechanism:
        '后台 Consolidation Worker 将碎片 Facts 归纳为 Observations，并异步刷新预计算的 Mental Models（结构化常驻问答摘要）；运行时直接读取 Mental Models 可实现毫秒级零 LLM 认知注入。',
      codeExcerpt: `# hindsight_api/engine/mental_model_refresh.py
async def refresh_mental_model(bank_id: str, model_id: str):
    # 使用 ReflectAgent 综合最新 Observations 与 Facts，回写结构化 Markdown 摘要
    synthesis = await reflect_agent.run(bank_id=bank_id, query=model.standing_query)
    await update_mental_model_content(conn, model_id, synthesis.text, last_seen_at=now)`,
    },
    {
      subsystem: 'sdk_api',
      subsystemLabel: '隔离与服务接口',
      sourceFiles: 'hindsight-api-slim/hindsight_api/api/http.py · hindsight-api-slim/hindsight_api/api/mcp.py · hindsight-api-slim/hindsight_api/engine/db_budget.py',
      coreSymbols: 'FastAPI Router · MCP Server · bank_id · tag_groups · db_budget',
      mechanism:
        '以 bank_id 为物理索引分区核心，配合 tags_match（any/all）、tag_groups 与 db_budget / fact_budget 配额控制多租户资源，原生暴露 HTTP API 与 MCP Server 工具端点。',
      codeExcerpt: `# hindsight_api/api/mcp.py
@mcp.tool()
async def recall(bank_id: str, query: str, tags: list[str] | None = None, budget: str = "mid"):
    return await engine.recall(bank_id=bank_id, query=query, tags=tags, budget=budget)`,
    },
  ],
  openviking: [
    {
      subsystem: 'extraction',
      subsystemLabel: '写入抽取管线',
      sourceFiles: 'openviking/session/memory/extract_loop.py · openviking/session/memory/memory_updater.py',
      coreSymbols: 'ExtractLoop.run · _retryable_resolution_issues · MemoryUpdater',
      mechanism:
        'Session 提交后触发 ExtractLoop 异步提取用户画像、事件与 Agent 经验轨迹；内置 Schema 校验与 _build_resolution_repair_instruction() 自修复重试，确保提取结果合法映射到 viking:// URI。',
      codeExcerpt: `# openviking/session/memory/extract_loop.py
operations, raw_records = await self._run_extraction_pass()
issues = self._retryable_resolution_issues(operations)
if issues:
    repair_prompt = self._build_resolution_repair_instruction(issues)
    operations = await self._repair_operations(repair_prompt)
await self.memory_updater.apply(operations)`,
    },
    {
      subsystem: 'storage_engine',
      subsystemLabel: '存储引擎 (PG/Neo4j)',
      sourceFiles: 'openviking/storage/viking_fs/_ops.py · openviking/storage/vectordb_adapters/pgvector_adapter.py · openviking/service/compile_store_postgres.py',
      coreSymbols: 'VikingFS · PGVectorAdapter · CompileStorePostgres',
      mechanism:
        '采用内容与索引双层解耦：RAGFS/VikingFS 存储目录树原文、.abstract.md(L0) 与 .overview.md(L1)；向量索引层通过 Adapter 统一支持本地引擎、PGVector、OpenGauss 与火山 VikingDB。',
      codeExcerpt: `# openviking/storage/vectordb_adapters/pgvector_adapter.py
# 双层解耦: 向量索引表仅保存 URI、层级(0/1/2)、元数据与 Embedding，正文存于 VikingFS
class PGVectorAdapter(VectorDBAdapter):
    async def search(self, collection: str, vector: list[float], filter_expr: dict, top_k: int):
        # 结合 scope_dsl 与 level 过滤执行 pgvector 检索并返回 viking:// URI`,
    },
    {
      subsystem: 'retrieval',
      subsystemLabel: '检索与重排融合',
      sourceFiles: 'openviking/retrieve/hierarchical_retriever.py · openviking/retrieve/context_assembler/budget.py · openviking/retrieve/intent_analyzer.py',
      coreSymbols: 'HierarchicalRetriever.retrieve · RetrieverMode.THINKING · ContextAssembler',
      mechanism:
        '先由 IntentAnalyzer 拆解会话意图，再由 HierarchicalRetriever 沿目录树优先队列递归下钻（level=[0,1] 粗筛摘要），THINKING 模式调用 Reranker 精排，最后由 ContextAssembler 按 Token 预算按需展开 L2 原文。',
      codeExcerpt: `# openviking/retrieve/hierarchical_retriever.py
if mode is None:
    mode = RetrieverMode.THINKING if self._rerank_client else RetrieverMode.QUICK
# 支持按 level=[0, 1, 2] 控制仅拉取 L0(.abstract.md)/L1(.overview.md) 或展开 L2 原文
candidates = await vector_proxy.search_hierarchical(
    query_vector=query_vector, target_dirs=target_dirs, level=level, scope_dsl=scope_dsl
)`,
    },
    {
      subsystem: 'temporal_conflict',
      subsystemLabel: '冲突与时序演进',
      sourceFiles: 'openviking/session/memory/memory_updater.py · openviking/retrieve/memory_lifecycle.py · openviking/scheduling/expiry/service.py',
      coreSymbols: 'MemoryUpdater · events_time_decay_protection · ExpiryService',
      mechanism:
        'MemoryUpdater 通过 merge_op 对同一 URI 目录下的旧记忆生成增量 Patch，保留 experience_lineage 经验演化谱系；检索期支持 events_time_decay_protection 时间衰减与定期 TTL 过期清理。',
      codeExcerpt: `# openviking/retrieve/hierarchical_retriever.py
if events_time_decay_protection is not None:
    parse_duration_ms(events_time_decay_protection, parameter_name="events_time_decay_protection")
    decay_kwargs = {"events_time_decay_protection": events_time_decay_protection, "request_now": request_now}`,
    },
    {
      subsystem: 'consolidation',
      subsystemLabel: '异步巩固与衰减',
      sourceFiles: 'openviking/service/agent_evolution_service.py · openviking/service/compile_scheduler.py',
      coreSymbols: 'AgentEvolutionService · CompileScheduler · consolidation_context_provider',
      mechanism:
        'CompileScheduler 在目录文件更新后异步重算 .abstract.md(L0) 与 .overview.md(L1) 摘要；AgentEvolutionService 将重复任务轨迹持续蒸馏成经验记忆与 Skill 优化补丁。',
      codeExcerpt: `# openviking/service/compile_scheduler.py
# 异步调度器监听目录脏标记，重编 L0 摘要(~256字) 与 L1 概览(~4000字) 并更新向量索引
await compile_scheduler.enqueue(target_uri="viking://agent/ops/memories/", reason="memory_patch")`,
    },
    {
      subsystem: 'sdk_api',
      subsystemLabel: '隔离与服务接口',
      sourceFiles: 'openviking/session/memory/memory_isolation_handler.py · openviking/service/mcp_service.py · openviking/pyagfs/',
      coreSymbols: 'VikingDBManagerProxy · MemoryIsolationHandler · MCP Service',
      mechanism:
        '所有读写强制经由绑定 RequestContext 的 VikingDBManagerProxy，按账户哈希与 Scope DSL 隔离租户目录空间；提供 FastAPI Server、MCP 工具协议与 pyagfs 文件系统客户端。',
      codeExcerpt: `# openviking/retrieve/hierarchical_retriever.py
# 每次检索必须绑定当前 RequestContext 包装代理，防止跨账户越权访问
vector_proxy = VikingDBManagerProxy(self.vector_store, ctx)`,
    },
  ],
  lightrag: [
    {
      subsystem: 'extraction',
      subsystemLabel: '写入抽取管线',
      sourceFiles: 'lightrag/operate.py · lightrag/lightrag.py',
      coreSymbols: '_process_json_extraction_result · _handle_single_entity_extraction · _handle_single_relationship_extraction',
      mechanism:
        '文本分块后调用 LLM 按 JSON/分隔符抽取实体（Entity）与关系（Relation），内置截断原因检测（_truncation_cause_suffix）与标识符标准化，并发写入三类向量表与知识图谱。',
      codeExcerpt: `# lightrag/operate.py
entities, relationships = await _process_json_extraction_result(
    raw_result, chunk_key=chunk_id, timestamp=now, file_path=file_path
)
# 按标准化实体名与 (src, tgt) 边键全局聚合，避免重复建节点`,
    },
    {
      subsystem: 'storage_engine',
      subsystemLabel: '存储引擎 (PG/Neo4j)',
      sourceFiles: 'lightrag/kg/postgres_impl.py · lightrag/kg/neo4j_impl.py · lightrag/kg/factory.py',
      coreSymbols: 'PGKVStorage · PGVectorStorage · PGGraphStorage (Apache AGE) · Neo4JStorage',
      mechanism:
        '通过 kg/factory.py 解耦 KV、Vector 与 Graph 三大存储槽：生产环境既可用 Neo4j + Qdrant，也可在 postgres_impl.py 中实现全 PG 单库方案（pgvector strict_order + Apache AGE 图扩展，带 AGE 版本崩溃熔断保护）。',
      codeExcerpt: `# lightrag/kg/postgres_impl.py
AGE_FIRST_UNSUPPORTED_VERSION = (1, 8, 0)
AGE_INSTALLED_SQL = "SELECT extversion FROM pg_extension WHERE extname = 'age'"
# pgvector >= 0.8 启用迭代扫描，防止带 workspace 条件过滤时 HNSW 召回不满 top_k
HNSW_ITERATIVE_SCAN = "SET LOCAL hnsw.iterative_scan = strict_order"`,
    },
    {
      subsystem: 'retrieval',
      subsystemLabel: '检索与重排融合',
      sourceFiles: 'lightrag/operate.py · lightrag/lightrag.py',
      coreSymbols: 'kg_query · local / global / hybrid / mix · _truncate_vdb_content',
      mechanism:
        '检索先抽提 low_level_keywords（具体实体）与 high_level_keywords（宏观主题），分别检索 entities_vdb 与 relationships_vdb 并沿图扩展 1-hop 邻域；mix 模式叠加 chunks_vdb 后按三类独立 Token 配额装配。',
      codeExcerpt: `# lightrag/lightrag.py
resp = await rag.aquery(
    "分析订单服务与库存中心之间的数据一致性瓶颈",
    param=QueryParam(mode="mix", top_k=40, chunk_top_k=10, enable_rerank=True)
)`,
    },
    {
      subsystem: 'temporal_conflict',
      subsystemLabel: '冲突与时序演进',
      sourceFiles: 'lightrag/operate.py · lightrag/kg/anchor_lock.py',
      coreSymbols: '_handle_entity_relation_summary · _summarize_descriptions · anchor_lock',
      mechanism:
        '并发写入时通过 anchor_lock 锁住目标实体/边；新旧文档描述叠加后若超出阈值，触发 _handle_entity_relation_summary() 调用 LLM 增量合并摘要，无双时态有效区间字段。',
      codeExcerpt: `# lightrag/operate.py
async def _handle_entity_relation_summary(entity_or_relation_name, description_list, global_config):
    # 若累计描述片段超过 force_llm_summary_on_merge 阈值，调用 LLM 合并压缩
    if len(description_list) >= threshold:
        return await _summarize_descriptions(entity_or_relation_name, description_list, global_config)`,
    },
    {
      subsystem: 'consolidation',
      subsystemLabel: '异步巩固与衰减',
      sourceFiles: 'lightrag/operate.py · lightrag/kg/file_fingerprint.py',
      coreSymbols: 'rebuild_knowledge_from_chunks · _locked_rebuild_entity · file_fingerprint',
      mechanism:
        '通过 file_fingerprint 校验跳过已入库文档实现增量构建；删除单篇文档后通过 rebuild_knowledge_from_chunks() 精准重算受影响实体与边，无需全图推倒重来。',
      codeExcerpt: `# lightrag/operate.py
async def rebuild_knowledge_from_chunks(entities_to_rebuild, relationships_to_rebuild, ...):
    # 文档删除后仅对受波及实体/边加锁重聚合并刷新图与向量索引`,
    },
    {
      subsystem: 'sdk_api',
      subsystemLabel: '隔离与服务接口',
      sourceFiles: 'lightrag/api/lightrag_server.py · lightrag/kg/shared_storage.py · lightrag/api/routers/graph_routes.py',
      coreSymbols: 'workspace · shared_storage · LightRAG FastAPI Server',
      mechanism:
        '支持多进程 shared_storage 锁与 workspace 租户命名空间（隔离 PG 表前缀或 Neo4j Label），内置带图谱可视化的 FastAPI WebUI 与 Ollama 兼容接口。',
      codeExcerpt: `# lightrag/lightrag.py
rag = LightRAG(working_dir="./data", workspace="tenant_finance", graph_storage="Neo4JStorage")`,
    },
  ],
  cognee: [
    {
      subsystem: 'extraction',
      subsystemLabel: '写入抽取管线',
      sourceFiles: 'cognee/api/v1/cognify/cognify.py · cognee/modules/cognify/config.py',
      coreSymbols: 'cognify · Task · DataPoint · extract_graph_and_summarize',
      mechanism:
        'cognify() 编排任务 DAG：文档分类 → 分块 → Ontology 本体解析 → extract_graph_and_summarize（可选 GLiNER 本地加速）→ add_data_points 自动按 index_fields 双写图节点与向量。',
      codeExcerpt: `# cognee/api/v1/cognify/cognify.py
tasks = [
    Task(classify_documents),
    Task(extract_chunks_from_documents, chunker=chunker),
    Task(extract_graph_and_summarize, ontology_adapter=ontology_resolver),
    Task(add_data_points, task_config={"batch_size": 20}),
]`,
    },
    {
      subsystem: 'storage_engine',
      subsystemLabel: '存储引擎 (PG/Neo4j)',
      sourceFiles: 'cognee/infrastructure/databases/graph/neo4j_driver/adapter.py · cognee/infrastructure/databases/graph/neo4j_driver/deadlock_retry.py · cognee/infrastructure/databases/vector/pgvector/PGVectorAdapter.py · cognee/infrastructure/databases/graph/kuzu/adapter.py',
      coreSymbols: 'Neo4jAdapter · retry_on_deadlock · PGVectorAdapter · KuzuAdapter',
      mechanism:
        '严格解耦 Relational（SQLite/PG）、Vector（LanceDB/PGVector/Qdrant）与 Graph（Kuzu/Neo4j/Neptune）三套适配器：生产 Neo4jAdapter 内置事务死锁指数退避重试，PGVectorAdapter 承接向量检索。',
      codeExcerpt: `# cognee/infrastructure/databases/graph/neo4j_driver/deadlock_retry.py
# 针对 Neo4j 并发合并相同实体节点时的 TransientError / Deadlock 自动退避重试
@retry_on_neo4j_deadlock(max_retries=5, base_delay=0.1)
async def add_edges(self, edges: list[tuple]): ...`,
    },
    {
      subsystem: 'retrieval',
      subsystemLabel: '检索与重排融合',
      sourceFiles: 'cognee/api/v1/search/search.py · cognee/infrastructure/databases/graph/bounded_neighborhood.py · cognee/modules/retrieval/chunks_retriever.py',
      coreSymbols: 'SearchType · bounded_neighborhood · degree_seeds · TripletSearchContextProvider',
      mechanism:
        '支持 10 余种 SearchType：先由向量/BM25/degree_seeds 命中种子节点，再通过 bounded_neighborhood 执行有界邻居展开防止稠密节点爆内存，最后交由 TripletSearch 或 GraphCompletion 生成结果。',
      codeExcerpt: `# cognee/infrastructure/databases/graph/bounded_neighborhood.py
# 限制最大跳数与每层扇出度，避免超级节点（如 "User"）拉取整张知识图谱
subgraph = await get_bounded_neighborhood(
    graph_engine, seed_ids=seeds, max_hops=2, max_neighbors_per_node=25
)`,
    },
    {
      subsystem: 'temporal_conflict',
      subsystemLabel: '冲突与时序演进',
      sourceFiles: 'cognee/api/v1/conflicts/routers/get_conflicts_router.py · cognee/modules/cognify/rollback.py',
      coreSymbols: 'conflicts_router · cognify_rollback_handler · recovery.py',
      mechanism:
        '提供独立 /conflicts API 暴露并审核图谱实体冲突；同时 cognify DAG 支持任务级异常回滚（cognify_rollback_handler）与断点状态恢复，保证入库管道一致性。',
      codeExcerpt: `# cognee/modules/cognify/rollback.py
async def cognify_rollback_handler(dataset_id: UUID, run_id: UUID):
    # 当图写入或向量索引中途失败时，清理半成品 DataPoint 与状态锁`,
    },
    {
      subsystem: 'consolidation',
      subsystemLabel: '异步巩固与衰减',
      sourceFiles: 'cognee/api/v1/memify/memify.py · cognee/modules/memify/run_memify_tasks.py · cognee/modules/memify/skill_improvement.py',
      coreSymbols: 'memify · run_memify_tasks · skill_improvement',
      mechanism:
        'memify() 是 Cognee 独有的图谱“反刍增强”阶段：对已建好的知识图谱运行自定义提纯 Task，提取高层推理规则、压缩子图摘要并反馈更新记忆信用（memory_credit）。',
      codeExcerpt: `# cognee/api/v1/memify/memify.py
await memify(
    extraction_tasks=[Task(extract_rules_from_subgraph)],
    enrichment_tasks=[Task(add_data_points)],
    dataset="engineering_kb"
)`,
    },
    {
      subsystem: 'sdk_api',
      subsystemLabel: '隔离与服务接口',
      sourceFiles: 'cognee/infrastructure/databases/dataset_database_handler/supported_dataset_database_handlers.py · cognee/api/v1/visualize/memory_provenance.py',
      coreSymbols: 'DatasetDatabaseHandler · memory_provenance · recall_stream',
      mechanism:
        '通过 DatasetDatabaseHandler 支持“共享库租户过滤”与“每数据集独立数据库实例（如每数据集独立 Kuzu/Neo4j 库）”双模式隔离；支持 SSE 流式召回与血缘追溯可视化。',
      codeExcerpt: `# cognee/infrastructure/databases/dataset_database_handler/
# 每个 Dataset 可绑定独立的图/向量库连接配置，实现物理级租户隔离`,
    },
  ],
  graphiti: [
    {
      subsystem: 'extraction',
      subsystemLabel: '写入抽取管线',
      sourceFiles: 'graphiti_core/graphiti.py · graphiti_core/utils/maintenance/combined_extraction.py · graphiti_core/utils/maintenance/dedup_helpers.py',
      coreSymbols: 'Graphiti.add_episode · combined_extraction · dedup_helpers',
      mechanism:
        'add_episode() 从对话/文本/JSON Episode 提取实体与关系边并附带参考时间戳 reference_time，随后通过 MinHash/LSH + 余弦相似度 + LLM 消歧把新实体并入现有 EntityNode。',
      codeExcerpt: `# graphiti_core/graphiti.py
await graphiti.add_episode(
    name="support_turn_42",
    episode_body="用户告知：公司已从 MongoDB 全面迁移至 PostgreSQL pgvector",
    source=EpisodeType.message,
    reference_time=datetime.now(timezone.utc),
    group_id="org_acme"
)`,
    },
    {
      subsystem: 'storage_engine',
      subsystemLabel: '存储引擎 (PG/Neo4j)',
      sourceFiles: 'graphiti_core/driver/neo4j_driver.py · graphiti_core/driver/falkordb_driver.py · graphiti_core/driver/driver.py',
      coreSymbols: 'GraphDriver · Neo4jDriver · FalkorDriver · KuzuDriver',
      mechanism:
        '通过 GraphDriver 抽象屏蔽 Neo4j 5.26+、FalkorDB（Redis 图模块）、Amazon Neptune 与嵌入式 Kuzu；向量索引与 BM25 全文索引直接建在图库节点/边上，实现单图库多模检索。',
      codeExcerpt: `# graphiti_core/driver/neo4j_driver.py
# Neo4j 5.26+ 在同一图引擎内执行向量索引查询 + Lucene 全文 + Cypher 邻域扩展
CALL db.index.vector.queryNodes('entity_name_embedding', $limit, $vec)
YIELD node, score WHERE node.group_id IN $group_ids`,
    },
    {
      subsystem: 'retrieval',
      subsystemLabel: '检索与重排融合',
      sourceFiles: 'graphiti_core/search/search.py · graphiti_core/search/search_config_recipes.py · graphiti_core/search/search_helpers.py',
      coreSymbols: 'search · EDGE_HYBRID_SEARCH_RRF · node_distance_reranker · mmr',
      mechanism:
        '检索期完全零 LLM 调用！依据 search_config_recipes 配方并行执行 Cosine 向量、BM25 全文与 BFS 图扩散，再按 RRF、MMR 最大边际相关性、中心节点图跳数距离或 Cross-Encoder 精排。',
      codeExcerpt: `# graphiti_core/search/search_config_recipes.py
EDGE_HYBRID_SEARCH_RRF = SearchConfig(
    edge_config=EdgeSearchConfig(
        search_methods=[EdgeSearchMethod.cosine_similarity, EdgeSearchMethod.bm25],
        reranker=EdgeReranker.rrf,
    ),
    limit=10,
)`,
    },
    {
      subsystem: 'temporal_conflict',
      subsystemLabel: '冲突与时序演进',
      sourceFiles: 'graphiti_core/utils/maintenance/edge_operations.py · graphiti_core/utils/maintenance/temporal_edge_utils.py · graphiti_core/edges.py',
      coreSymbols: 'resolve_extracted_edges · _apply_temporal_invalidation · resolve_edge_contradictions',
      mechanism:
        '双时态核心引擎：每条 EntityEdge 携带 valid_at / invalid_at（事实有效窗口）与 created_at / expired_at（系统认知窗口）。检测到矛盾边时保留旧边并精确填充失效时间，绝不物理抹除历史。',
      codeExcerpt: `# graphiti_core/utils/maintenance/edge_operations.py
def _apply_temporal_invalidation(resolved_edge: EntityEdge, candidate: EntityEdge, now: datetime):
    if resolved_edge.invalid_at and not resolved_edge.expired_at:
        resolved_edge.expired_at = now
    if resolved_edge.expired_at is None:
        # 将被推翻的旧边失效时间钉在新事实生效时刻 valid_at
        resolved_edge.invalid_at = candidate.valid_at
        resolved_edge.expired_at = now`,
    },
    {
      subsystem: 'consolidation',
      subsystemLabel: '异步巩固与衰减',
      sourceFiles: 'graphiti_core/utils/maintenance/community_operations.py · graphiti_core/nodes.py',
      coreSymbols: 'build_communities · update_community · CommunityNode · SagaNode',
      mechanism:
        '通过标签传播聚落生成 CommunityNode 宏观社区摘要，同时利用 SagaNode 与 next_episode 边串联跨时间轴的完整对话情节，配合有效时间窗口过滤自然屏蔽历史过期事实。',
      codeExcerpt: `# graphiti_core/utils/maintenance/community_operations.py
async def build_communities(driver: GraphDriver, llm_client: LLMClient, group_ids: list[str]):
    # 聚类高连通 EntityNode 生成高层 CommunityNode 摘要，加速全局主题提问`,
    },
    {
      subsystem: 'sdk_api',
      subsystemLabel: '隔离与服务接口',
      sourceFiles: 'graphiti_core/search/search_filters.py · graphiti_core/graphiti.py',
      coreSymbols: 'SearchFilters · ConcurrentIngestor · group_id · SagaNode',
      mechanism:
        '以 group_id 强制隔离全部节点与边；ConcurrentIngestor 保证不同会话并发入库的同时、同一 Saga 会话内维持严格时序链；SearchFilters 支持复杂时间与本体类型过滤。',
      codeExcerpt: `# graphiti_core/search/search_filters.py
SearchFilters(
    node_labels=["Organization", "Database"],
    valid_at=[[DateFilter(date=now, comparison_operator=ComparisonOperator.is_null)]]
)`,
    },
  ],
  letta: [
    {
      subsystem: 'extraction',
      subsystemLabel: '写入抽取管线',
      sourceFiles: 'src/agent/memory-filesystem.ts · letta/services/block_manager.py',
      coreSymbols: 'ensureMemoryFilesystemDirs · core_memory_replace · BlockManager',
      mechanism:
        '与旁路盲抽不同，Letta 将写入主动权交给 Agent 本体：Agent 通过修改 .letta/agents/{id}/memory/ 下的 Markdown 文件（或调用 V1 core_memory_replace/archival_memory_insert 工具）主动整理关键记忆。',
      codeExcerpt: `// letta-code/src/agent/memory-filesystem.ts
export const MEMORY_FS_ROOT = ".letta";
export const MEMORY_SYSTEM_DIR = "system";
// system/ 目录下文件作为常驻 Core Memory 直接编译进 System Prompt`,
    },
    {
      subsystem: 'storage_engine',
      subsystemLabel: '存储引擎 (PG/Neo4j)',
      sourceFiles: 'src/agent/memory-git.ts · letta/orm/passage.py · letta/services/passage_manager.py',
      coreSymbols: 'memory-git (Git MemFS) · ArchivalPassage (pgvector) · BlockManager',
      mechanism:
        '2026 双栈存储：Letta Code 端采用本地 Git 仓库管理的 Markdown MemFS；服务端（Letta Server / V1 Archive）采用 PostgreSQL + pgvector 持久化 Passage 向量、Block 块与 Agent 状态表。',
      codeExcerpt: `# letta (archive) letta/orm/passage.py
class ArchivalPassage(BasePassage):
    __tablename__ = "archival_passages"
    text: Mapped[str]
    embedding: Mapped[Vector] = mapped_column(Vector(MAX_EMBEDDING_DIM))
    agent_id: Mapped[str] = mapped_column(ForeignKey("agents.id"))`,
    },
    {
      subsystem: 'retrieval',
      subsystemLabel: '检索与重排融合',
      sourceFiles: 'src/agent/memory-filesystem.ts · letta/services/passage_manager.py',
      coreSymbols: 'renderMemoryFilesystemTree · archival_memory_search · conversation_search',
      mechanism:
        'System/Core 记忆块以固定树形目录摘要（renderMemoryFilesystemTree）零检索直注 System Prompt；海量历史则由 Agent 按需调用 grep/read 或 pgvector archival_memory_search 分页拉取。',
      codeExcerpt: `// letta-code/src/agent/memory-filesystem.ts
export function renderMemoryFilesystemTree(
  memoryDir: string,
  options?: MemoryTreeRenderOptions // 受 maxLines / maxChars 严格预算限制
): string`,
    },
    {
      subsystem: 'temporal_conflict',
      subsystemLabel: '冲突与时序演进',
      sourceFiles: 'src/agent/memory-conflict-repair.ts · src/agent/memory-git.ts · src/agent/memory-constraints-audit.ts',
      coreSymbols: 'memory-conflict-repair · memory-constraints-audit · pre-commit hook',
      mechanism:
        'MemFS 将每次记忆编辑转化为 Git Commit，天然保留可回滚的历史 diff；多端同步发生 Git Merge 冲突时由 memory-conflict-repair.ts 自动调度修复，并由 pre-commit hook 拦截违规结构破坏。',
      codeExcerpt: `// letta-code/src/agent/memory-git.ts & memory-conflict-repair.ts
// 带 config-lock 与重试机制的 Git 同步，冲突时拉起结构化修复避免记忆丢失`,
    },
    {
      subsystem: 'consolidation',
      subsystemLabel: '异步巩固与衰减',
      sourceFiles: 'src/agent/context.ts · src/agent/max-context.ts',
      coreSymbols: 'max-context compaction · memory-constraints',
      mechanism:
        '当对话逼近 max-context 窗口阈值时，触发上下文压缩与反思提示，引导 Agent 把长对话中有价值的规律固化写入 system/ 或主题记忆 Markdown 文件中。',
      codeExcerpt: `// letta-code/src/agent/max-context.ts
// 监测 token 占用触发压缩，提醒 Agent 将临时会话结论持久化至 MemFS`,
    },
    {
      subsystem: 'sdk_api',
      subsystemLabel: '隔离与服务接口',
      sourceFiles: 'src/agent/memory-auth.ts · src/agent/attached-repository-git-sync.ts',
      coreSymbols: 'getScopedMemoryFilesystemRoot · Shared Blocks · Git Sync',
      mechanism:
        '按 agent_id 与项目仓库路径隔离 MemFS 根目录，同时支持多 Agent 挂载共享 Memory Block 或通过 attached-repository-git-sync 跨设备、跨团队同步技能与项目记忆。',
      codeExcerpt: `// letta-code/src/agent/memory-filesystem.ts
export function getScopedMemoryFilesystemRoot(agentId: string, scopeKey?: string): string`,
    },
  ],
  memos: [
    {
      subsystem: 'extraction',
      subsystemLabel: '写入抽取管线',
      sourceFiles: 'src/memos/mem_scheduler/general_scheduler.py · src/memos/memories/textual/prefer_text_memory/extractor.py',
      coreSymbols: 'GeneralScheduler · TreeTextMemory.extract · PreferenceExtractor',
      mechanism:
        'MOSCore.chat() 同步响应对话同时向 MemScheduler 投递消息任务，由后台线程池异步抽取 TreeTextMemory 节点与用户偏好（Preference），对前端交互零阻塞。',
      codeExcerpt: `# src/memos/mem_os/core.py
self._register_chat_history(query, response, user_id=target_user_id)
if self.mem_scheduler_on():
    self.mem_scheduler.submit_messages(user_id=target_user_id, cube_id=cube_id, messages=turn)`,
    },
    {
      subsystem: 'storage_engine',
      subsystemLabel: '存储引擎 (PG/Neo4j)',
      sourceFiles: 'src/memos/graph_dbs/neo4j.py · src/memos/graph_dbs/postgres.py · src/memos/vec_dbs/qdrant.py',
      coreSymbols: 'Neo4jGraphDB · PostgresGraphDB · QdrantVecDB',
      mechanism:
        'graph_dbs/factory.py 同时支持 Neo4j、PolarDB 与 PostgreSQL（PostgresGraphDB），承载树形文本记忆层级边；vec_dbs/factory.py 对接 Qdrant/Milvus，并支持本地 OpenClaw SQLite 插件模式。',
      codeExcerpt: `# src/memos/graph_dbs/postgres.py
class PostgresGraphDB(BaseGraphDB):
    def add_nodes_batch(self, nodes: list[dict[str, Any]], user_name: str) -> None: ...
    def remove_oldest_memory(self, memory_type: str, keep_latest: int, user_name: str): ...`,
    },
    {
      subsystem: 'retrieval',
      subsystemLabel: '检索与重排融合',
      sourceFiles: 'src/memos/memories/textual/tree_text_memory/retrieve/searcher.py · src/memos/memories/textual/tree.py · apps/memos-local-openclaw/src/recall/engine.ts',
      coreSymbols: 'Searcher · TaskGoalParser · TreeTextMemory.get_relevant_subgraph · rrf/mmr/recency',
      mechanism:
        'TaskGoalParser 先解析任务目标，再由 Searcher 并行召回 Qdrant 向量、BM25、Neo4j/PG 图谱子树（get_relevant_subgraph）与互联网检索，经 Reranker/Reasoner 融合；本地 TS 版内置 RRF+MMR+Recency。',
      codeExcerpt: `# src/memos/memories/textual/tree.py
def search(self, query: str, top_k: int, info: dict | None = None, mode: str = "fast", user_name: str | None = None):
    # mode="fine" 激活 TaskGoalParser + 图谱多跳子图扩展 + Reasoner 精排`,
    },
    {
      subsystem: 'temporal_conflict',
      subsystemLabel: '冲突与时序演进',
      sourceFiles: 'src/memos/memories/textual/tree_text_memory/organize/reorganizer.py · src/memos/memories/textual/tree_text_memory/organize/relation_reason_detector.py',
      coreSymbols: 'Reorganizer · relation_reason_detector · remove_oldest_memory',
      mechanism:
        '后台 Reorganizer 周期性扫描树形记忆节点，检测冲突陈述、合并冗余树枝并由 relation_reason_detector 自动补全跨节点因果/推理边；超限节点触发最老记忆淘汰。',
      codeExcerpt: `# src/memos/memories/textual/tree_text_memory/organize/reorganizer.py
# 后台线程持续重组局部簇，去重冲突节点并补全推理关联边`,
    },
    {
      subsystem: 'consolidation',
      subsystemLabel: '异步巩固与衰减',
      sourceFiles: 'src/memos/memories/activation/kv.py · src/memos/memories/parametric/lora.py · src/memos/mem_scheduler/memory_manage_modules/activation_memory_manager.py',
      coreSymbols: 'KVCacheMemory.from_textual_memory · LoRAParametricMemory · ActivationMemoryManager',
      mechanism:
        'MemOS 最独特的多基质巩固机制：ActivationMemoryManager 将高频稳定的文本记忆预计算转换为 KV Cache（from_textual_memory / vLLMKV），甚至进一步微调固化为 LoRA 权重参数。',
      codeExcerpt: `# src/memos/memories/activation/kv.py
class KVCacheMemory(BaseActMemory):
    def from_textual_memory(self, mem: TextualMemoryItem) -> KVCacheItem:
        # 将稳定文本记忆预先前向传播缓存为 DynamicCache KV 张量，免去推理重复计算`,
    },
    {
      subsystem: 'sdk_api',
      subsystemLabel: '隔离与服务接口',
      sourceFiles: 'src/memos/mem_os/core.py · src/memos/mem_cube/general.py · src/memos/api/mcp_serve.py',
      coreSymbols: 'MOSCore · GeneralMemCube · _validate_cube_access · mcp_serve',
      mechanism:
        '以 MemCube 为可插拔隔离与迁移容器，MOSCore 通过 _validate_cube_access(user_id, cube_id) 严格鉴权，支持多 Agent 挂载共享 Cube，并暴露 FastAPI 与 MCP Server。',
      codeExcerpt: `# src/memos/mem_os/core.py
def register_mem_cube(self, mem_cube_name_or_path: str, mem_cube_id: str | None = None, user_id: str | None = None):
    # 动态挂载/卸载独立 MemCube 记忆容器，支持多智能体共享或隔离`,
    },
  ],
};

export function getCodeImplementations(frameworkId: string): CodeImplementationDetail[] {
  return CODE_IMPLEMENTATIONS[frameworkId] ?? [];
}

