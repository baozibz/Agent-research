import {
  ECOSYSTEM_SUPPLEMENTS,
  FUNCTIONAL_SUBSYSTEM_TOPICS,
  MEMORY_FRAMEWORKS,
  SCENARIO_RECOMMENDATIONS,
  STORAGE_ENGINE_BENCHMARKS,
  TASK_PROFILES,
  TREND_INSIGHTS,
  type EcosystemSupplement,
  type FunctionalSubsystemTopic,
  type MemoryFramework,
  type ScenarioRecommendation,
  type StorageEngineBenchmark,
  type TaskProfile,
  type TrendInsight,
} from '../data/frameworks';
import {
  CODE_IMPLEMENTATIONS,
  SUBSYSTEM_IMPLEMENTATION_TABS,
  getCodeImplementations,
} from '../data/codeImplementations';
import { FRAMEWORK_FLOW_DIAGRAMS, SUBSYSTEM_DIAGRAMS } from '../data/diagrams';
import {
  getFrameworkLinks,
  getSupplementLinks,
  parseSourceFileLinks,
} from '../data/frameworkLinks';
import {
  AGENT_ECOSYSTEM_SUPPLEMENTS,
  AGENT_FRAMEWORKS,
  AGENT_FUNCTIONAL_TOPICS,
  AGENT_SANDBOX_BENCHMARKS,
  AGENT_SCENARIO_RECOMMENDATIONS,
  AGENT_TASK_PROFILES,
  AGENT_TREND_INSIGHTS,
  type AgentFramework,
  type AgentFunctionalTopic,
  type AgentSandboxBenchmark,
  type AgentTaskProfile,
} from '../data/agent/agentFrameworks';
import {
  AGENT_CODE_IMPLEMENTATIONS,
  AGENT_SUBSYSTEM_IMPLEMENTATION_TABS,
  getAgentCodeImplementations,
} from '../data/agent/agentCodeImplementations';
import { AGENT_FLOW_DIAGRAMS, AGENT_SUBSYSTEM_DIAGRAMS } from '../data/agent/agentDiagrams';
import {
  getAgentLinks,
  getAgentSupplementLinks,
  parseAgentSourceFileLinks,
} from '../data/agent/agentLinks';
import {
  SANDBOX_ECOSYSTEM_SUPPLEMENTS,
  SANDBOX_FRAMEWORKS,
  SANDBOX_FUNCTIONAL_TOPICS,
  SANDBOX_SCENARIO_RECOMMENDATIONS,
  SANDBOX_SUBSTRATE_BENCHMARKS,
  SANDBOX_TASK_PROFILES,
  SANDBOX_TREND_INSIGHTS,
  type SandboxFramework,
  type SandboxFunctionalTopic,
  type SandboxSubstrateBenchmark,
  type SandboxTaskProfile,
} from '../data/sandbox/sandboxFrameworks';
import {
  SANDBOX_CODE_IMPLEMENTATIONS,
  SANDBOX_SUBSYSTEM_IMPLEMENTATION_TABS,
  getSandboxCodeImplementations,
} from '../data/sandbox/sandboxCodeImplementations';
import { SANDBOX_FLOW_DIAGRAMS, SANDBOX_SUBSYSTEM_DIAGRAMS } from '../data/sandbox/sandboxDiagrams';
import {
  getSandboxLinks,
  getSandboxSupplementLinks,
  parseSandboxSourceFileLinks,
} from '../data/sandbox/sandboxLinks';
import { renderDiagramToSvgString } from './diagramRenderer';

export type OfflineReportTrack = 'memory' | 'agent' | 'sandbox';

interface LinkItem {
  label: string;
  url: string;
}

interface NormalizedProfileItem {
  label: string;
  value: string;
  accent?: 'neutral' | 'lapis' | 'forest';
}

interface NormalizedScoreItem {
  key: string;
  label: string;
  value: number;
}

interface NormalizedFunctionalDetailItem {
  title: string;
  level: string;
  text: string;
  highlight?: boolean;
}

interface NormalizedCodeImpl {
  subsystem: string;
  subsystemLabel: string;
  sourceFiles: string;
  sourceLinks: LinkItem[];
  coreSymbols: string;
  mechanism: string;
  codeExcerpt: string;
}

interface NormalizedFramework {
  id: string;
  name: string;
  shortName: string;
  repo: string;
  repoUrl: string;
  secondaryRepoUrl?: string;
  secondaryRepoLabel?: string;
  docsUrl: string;
  docsLabel: string;
  maintainer: string;
  category: string;
  categoryLabel: string;
  language: string;
  license: string;
  starTier: string;
  starCountNumeric: number;
  paradigm: string;
  tagline: string;
  paradigmAxisX: number;
  paradigmAxisY: number;
  architectureSummary: string;
  architectureLayers: string[];
  codeSnippetTitle: string;
  codeSnippet: string;
  diagramSvg: string;
  profileItems: NormalizedProfileItem[];
  scoreItems: NormalizedScoreItem[];
  retrievalSortScore: number;
  dxScore: number;
  ecosystemScore: number;
  matrixViews: Record<
    string,
    {
      primaryCol?: { title: string; sub?: string };
      cells: { label: string; text: string; isScore?: boolean }[];
    }
  >;
  functionalDetailCards: NormalizedFunctionalDetailItem[];
  sideBySideValues: Record<string, { text: string; score?: number }>;
  codeImplementations: NormalizedCodeImpl[];
  ecosystemSummary: string;
  extensibility: string;
  dxHighlights: string[];
  knownFrictions: string[];
  productionRisk: string;
  bestFor: string[];
  avoidWhen: string[];
  searchCorpus: string;
}

interface NormalizedBenchmarkTable {
  title: string;
  badge: string;
  topicId: string;
  columns: string[];
  rows: {
    id: string;
    name: string;
    category: string;
    cells: string[];
    representativeLabel: string;
    representativeText: string;
    idealScenario: string;
    limitations: string;
  }[];
}

interface NormalizedTopic {
  id: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  engineeringTakeaway: string;
  mappedImplKey: string;
  diagramSvg: string;
  columns: string[];
  rows: {
    frameworkId: string;
    frameworkName: string;
    repoUrl: string;
    cells: string[];
  }[];
}

interface NormalizedImplTab {
  key: string;
  label: string;
  shortDesc: string;
  diagramSvg: string;
}

interface NormalizedSideBySideRow {
  key: string;
  dimension: string;
}

interface NormalizedTaskProfile {
  id: string;
  label: string;
  shortDesc: string;
  keyRequirements: string;
  evaluations: Record<string, { score: number; reason: string }>;
}

interface NormalizedMatrixColumnDef {
  title: string;
  width: string;
  align?: 'left' | 'right';
}

interface NormalizedMatrixViewDef {
  key: string;
  label: string;
  firstColTitle: string;
  firstColWidth: string;
  columns: NormalizedMatrixColumnDef[];
  hasDetailButton?: boolean;
}

interface NormalizedChapterItem {
  id: string;
  number?: string;
  title: string;
  subtitle: string;
  isSubItem?: boolean;
}

interface OfflineTrackBundle {
  id: OfflineReportTrack;
  label: string;
  shortLabel: string;
  documentTitle: string;
  headerSubsystemLabel: string;
  sidebarHeading: string;
  dateLabel: string;
  heroBadgeCategory: string;
  heroBadgeItems: string;
  heroTitle: string;
  heroIntroHtml: string;
  camps: { title: string; desc: string }[];
  quadrantTitle: string;
  quadrantSubtitle: string;
  quadrantCornerTopLeft: string;
  quadrantCornerTopRight: string;
  quadrantCornerBottomLeft: string;
  quadrantCornerBottomRight: string;
  quadrantAxisX: string;
  quadrantAxisY: string;
  quadrantCampOneKey: string;
  quadrantLegendOne: string;
  quadrantLegendTwo: string;
  kpis: { label: string; value: string; sub: string }[];
  chapters: NormalizedChapterItem[];
  section1Title: string;
  section1Subtitle: string;
  campFilters: { key: string; label: string }[];
  searchPlaceholder: string;
  emptyRecordNoun: string;
  emptySearchHint: string;
  sortRetrievalLabel: string;
  matrixViews: NormalizedMatrixViewDef[];
  compatSubtitle: string;
  compatPresets: { label: string; taskIds: string[] }[];
  section2Title: string;
  section2Subtitle: string;
  section2FunctionalTabLabel: string;
  section2ImplEntityLabel: string;
  section3Title: string;
  section3Subtitle: string;
  section3SubsystemsHeading: string;
  section3ScoreTitle: string;
  sideBySideTitle: string;
  sideBySideSubtitle: string;
  section4Title: string;
  section4Subtitle: string;
  scenarioRecommendedLabel: string;
  scenarioPrimaryLabel: string;
  scenarioTableCols: {
    primary: string;
    storage: string;
  };
  section5Title: string;
  section5Subtitle: string;
  supplementsEntityLabel: string;
  supplementsDiffLabel: string;
  footerText: string;
  defaultState: {
    frameworkId: string;
    topicId: string;
    implKey: string;
    deepDiveImplKey: string;
    taskIds: string[];
    compareIds: string[];
    scenarioId: string;
  };
  frameworks: NormalizedFramework[];
  tasks: NormalizedTaskProfile[];
  topics: NormalizedTopic[];
  benchmarkTable: NormalizedBenchmarkTable;
  implTabs: NormalizedImplTab[];
  sideBySideSchema: NormalizedSideBySideRow[];
  scenarios: ScenarioRecommendation[];
  trends: TrendInsight[];
  supplements: {
    name: string;
    owner: string;
    positioning: string;
    keyDifference: string;
    links: LinkItem[];
  }[];
}

export interface MemoryTrackOverrides {
  frameworks?: MemoryFramework[];
  scenarios?: ScenarioRecommendation[];
  trends?: TrendInsight[];
  functionalTopics?: FunctionalSubsystemTopic[];
  supplements?: EcosystemSupplement[];
  storageBenchmarks?: StorageEngineBenchmark[];
  tasks?: TaskProfile[];
}

export interface AgentTrackOverrides {
  frameworks?: AgentFramework[];
  scenarios?: ScenarioRecommendation[];
  trends?: TrendInsight[];
  functionalTopics?: AgentFunctionalTopic[];
  supplements?: EcosystemSupplement[];
  sandboxBenchmarks?: AgentSandboxBenchmark[];
  tasks?: AgentTaskProfile[];
}

export interface SandboxTrackOverrides {
  frameworks?: SandboxFramework[];
  scenarios?: ScenarioRecommendation[];
  trends?: TrendInsight[];
  functionalTopics?: SandboxFunctionalTopic[];
  supplements?: EcosystemSupplement[];
  substrateBenchmarks?: SandboxSubstrateBenchmark[];
  tasks?: SandboxTaskProfile[];
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeJsonForHtmlScript(value: unknown): string {
  return JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
}

function renderLinksInlineHtml(links: LinkItem[]): string {
  return links
    .map(
      (l) =>
        `<a class="ext-link mono" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)} ↗</a>`
    )
    .join(' <span class="sep">·</span> ');
}

function buildMemoryBundle(overrides: MemoryTrackOverrides = {}): OfflineTrackBundle {
  const frameworks = overrides.frameworks ?? MEMORY_FRAMEWORKS;
  const scenarios = overrides.scenarios ?? SCENARIO_RECOMMENDATIONS;
  const trends = overrides.trends ?? TREND_INSIGHTS;
  const functionalTopics = overrides.functionalTopics ?? FUNCTIONAL_SUBSYSTEM_TOPICS;
  const supplements = overrides.supplements ?? ECOSYSTEM_SUPPLEMENTS;
  const storageBenchmarks = overrides.storageBenchmarks ?? STORAGE_ENGINE_BENCHMARKS;
  const tasks = overrides.tasks ?? TASK_PROFILES;

  const topicToImpl: Record<string, string> = {
    layering: 'sdk_api',
    extraction_conflict: 'extraction',
    storage_pg_neo4j: 'storage_engine',
    retrieval_fusion: 'retrieval',
    consolidation_decay: 'consolidation',
    multi_agent_isolation: 'sdk_api',
  };

  const implToDiagram: Record<string, string> = {
    extraction: 'extraction_conflict',
    storage_engine: 'storage_pg_neo4j',
    retrieval: 'retrieval_fusion',
    temporal_conflict: 'extraction_conflict',
    consolidation: 'consolidation_decay',
    sdk_api: 'multi_agent_isolation',
  };

  const normalizedFrameworks: NormalizedFramework[] = frameworks.map((fw) => {
    const links = getFrameworkLinks(fw.id);
    const codeList = getCodeImplementations(fw.id);
    const normalizedCode: NormalizedCodeImpl[] = codeList.map((c) => ({
      subsystem: c.subsystem,
      subsystemLabel: c.subsystemLabel,
      sourceFiles: c.sourceFiles,
      sourceLinks: parseSourceFileLinks(fw.id, c.sourceFiles),
      coreSymbols: c.coreSymbols,
      mechanism: c.mechanism,
      codeExcerpt: c.codeExcerpt,
    }));

    const implSearch = codeList
      .map((impl) => `${impl.sourceFiles} ${impl.coreSymbols} ${impl.mechanism}`)
      .join(' ');

    const searchCorpus = [
      fw.name,
      fw.shortName,
      fw.repo,
      fw.maintainer,
      fw.language,
      fw.paradigm,
      fw.tagline,
      fw.storageProfile.primaryEngine,
      fw.storageProfile.pgSupport,
      fw.storageProfile.neo4jSupport,
      fw.storageProfile.vectorAndFsSupport,
      fw.capabilities.memoryModel.summary,
      fw.capabilities.ingestion.summary,
      fw.capabilities.retrieval.summary,
      fw.capabilities.temporalAndConflict.summary,
      fw.capabilities.multiAgentAndIsolation.summary,
      fw.functionalDetails.memoryHierarchy,
      fw.functionalDetails.extractionPipeline,
      fw.functionalDetails.conflictAndTemporal,
      fw.functionalDetails.retrievalAndReranking,
      fw.functionalDetails.consolidationAndDecay,
      fw.functionalDetails.storageAndIndexing,
      fw.functionalDetails.isolationAndMultiAgent,
      fw.functionalDetails.servingAndProtocols,
      implSearch,
    ]
      .join(' ')
      .toLowerCase();

    return {
      id: fw.id,
      name: fw.name,
      shortName: fw.shortName,
      repo: fw.repo,
      repoUrl: links?.repoUrl ?? `https://github.com/${fw.repo}`,
      secondaryRepoUrl: links?.secondaryRepoUrl,
      secondaryRepoLabel: links?.secondaryRepoLabel,
      docsUrl: links?.docsUrl ?? `https://github.com/${fw.repo}`,
      docsLabel: links?.docsLabel ?? '官方文档',
      maintainer: fw.maintainer,
      category: fw.category,
      categoryLabel: fw.categoryLabel,
      language: fw.language,
      license: fw.license,
      starTier: fw.starTier,
      starCountNumeric: fw.starCountNumeric,
      paradigm: fw.paradigm,
      tagline: fw.tagline,
      paradigmAxisX: fw.paradigmAxisX,
      paradigmAxisY: fw.paradigmAxisY,
      architectureSummary: fw.architectureSummary,
      architectureLayers: fw.architectureLayers,
      codeSnippetTitle: fw.codeSnippetTitle,
      codeSnippet: fw.codeSnippet,
      diagramSvg: FRAMEWORK_FLOW_DIAGRAMS[fw.id]
        ? renderDiagramToSvgString(FRAMEWORK_FLOW_DIAGRAMS[fw.id])
        : '',
      profileItems: [
        { label: '主推引擎', value: fw.storageProfile.primaryEngine, accent: 'neutral' },
        { label: '部署形态', value: fw.storageProfile.deploymentFootprint, accent: 'neutral' },
        { label: 'PostgreSQL 适配', value: fw.storageProfile.pgSupport, accent: 'lapis' },
        { label: 'Neo4j / 图引擎', value: fw.storageProfile.neo4jSupport, accent: 'forest' },
      ],
      scoreItems: [
        { key: 'extraction', label: '写入抽取', value: fw.scores.extraction },
        { key: 'retrieval', label: '检索精度', value: fw.scores.retrieval },
        { key: 'temporal', label: '时序冲突', value: fw.scores.temporal },
        { key: 'storageFlex', label: '存储弹性', value: fw.scores.storageFlex },
        { key: 'contextEfficiency', label: '省流效率', value: fw.scores.contextEfficiency },
        { key: 'ecosystem', label: '生态成熟', value: fw.scores.ecosystem },
        { key: 'dx', label: '开发体验', value: fw.scores.dx },
      ],
      retrievalSortScore: fw.scores.retrieval * 10 + fw.scores.temporal,
      dxScore: fw.scores.dx,
      ecosystemScore: fw.scores.ecosystem,
      matrixViews: {
        overview: {
          primaryCol: { title: fw.shortName, sub: `${fw.categoryLabel} · ${fw.starTier}` },
          cells: [
            { label: fw.capabilities.memoryModel.level, text: fw.capabilities.memoryModel.summary },
            { label: '', text: fw.storageProfile.primaryEngine },
            { label: '', text: fw.capabilities.ingestion.summary },
            { label: '', text: fw.capabilities.temporalAndConflict.summary },
            { label: '', text: fw.capabilities.retrieval.summary },
          ],
        },
        storage: {
          primaryCol: { title: fw.shortName, sub: fw.storageProfile.deploymentFootprint },
          cells: [
            { label: '', text: fw.storageProfile.pgSupport },
            { label: '', text: fw.storageProfile.neo4jSupport },
            { label: '', text: fw.storageProfile.vectorAndFsSupport },
            { label: '', text: `${fw.scores.storageFlex}/5`, isScore: true },
          ],
        },
        ingestion: {
          primaryCol: { title: fw.shortName },
          cells: [
            { label: '', text: fw.functionalDetails.extractionPipeline },
            { label: '', text: fw.functionalDetails.conflictAndTemporal },
            { label: '', text: `${fw.scores.extraction}/5`, isScore: true },
            { label: '', text: `${fw.scores.temporal}/5`, isScore: true },
          ],
        },
        retrieval: {
          primaryCol: { title: fw.shortName },
          cells: [
            { label: '', text: fw.functionalDetails.retrievalAndReranking },
            { label: '', text: fw.functionalDetails.consolidationAndDecay },
            { label: '', text: fw.functionalDetails.isolationAndMultiAgent },
            { label: '', text: `${fw.scores.retrieval}/5`, isScore: true },
            { label: '', text: `${fw.scores.contextEfficiency}/5`, isScore: true },
          ],
        },
        ecosystem: {
          primaryCol: { title: fw.shortName, sub: fw.license },
          cells: [
            { label: '', text: fw.starTier },
            { label: '', text: fw.maturityAndDx.extensibility },
            { label: '', text: fw.maturityAndDx.dxHighlights[0] ?? '' },
            { label: '', text: fw.maturityAndDx.knownFrictions[0] ?? '' },
            { label: '', text: `${fw.scores.ecosystem}/5`, isScore: true },
            { label: '', text: `${fw.scores.dx}/5`, isScore: true },
          ],
        },
      },
      functionalDetailCards: [
        {
          title: '1. 记忆分层建模与上下文注入',
          level: fw.capabilities.memoryModel.level,
          text: fw.functionalDetails.memoryHierarchy,
          highlight: true,
        },
        {
          title: '2. 写入抽取与实体消歧管线',
          level: fw.capabilities.ingestion.level,
          text: fw.functionalDetails.extractionPipeline,
        },
        {
          title: '3. 新旧冲突消解与时序演化',
          level: fw.capabilities.temporalAndConflict.level,
          text: fw.functionalDetails.conflictAndTemporal,
        },
        {
          title: '4. 多路召回、图扩展与重排融合',
          level: fw.capabilities.retrieval.level,
          text: fw.functionalDetails.retrievalAndReranking,
        },
        {
          title: '5. 异步巩固、蒸馏与遗忘衰减',
          level: 'Consolidation & Decay',
          text: fw.functionalDetails.consolidationAndDecay,
        },
        {
          title: '6. 存储底座与索引设计细节',
          level: 'PG / Neo4j / Vector / FS',
          text: fw.functionalDetails.storageAndIndexing,
        },
        {
          title: '7. 多租户隔离与服务接口协议',
          level: fw.capabilities.multiAgentAndIsolation.level,
          text: `${fw.functionalDetails.isolationAndMultiAgent}；${fw.functionalDetails.servingAndProtocols}`,
        },
      ],
      sideBySideValues: {
        paradigm: { text: `${fw.paradigm}（${fw.language}）` },
        primaryEngine: { text: fw.storageProfile.primaryEngine, score: fw.scores.storageFlex },
        pgSupport: { text: fw.storageProfile.pgSupport },
        neo4jSupport: { text: fw.storageProfile.neo4jSupport },
        memoryHierarchy: { text: fw.functionalDetails.memoryHierarchy, score: fw.scores.contextEfficiency },
        extractionPipeline: { text: fw.functionalDetails.extractionPipeline, score: fw.scores.extraction },
        conflictAndTemporal: { text: fw.functionalDetails.conflictAndTemporal, score: fw.scores.temporal },
        retrievalAndReranking: { text: fw.functionalDetails.retrievalAndReranking, score: fw.scores.retrieval },
        consolidationAndDecay: { text: fw.functionalDetails.consolidationAndDecay },
        isolationAndMultiAgent: { text: fw.functionalDetails.isolationAndMultiAgent },
        ecosystem: { text: `${fw.starTier} · ${fw.license} — ${fw.maturityAndDx.ecosystemSummary}`, score: fw.scores.ecosystem },
        dx: { text: fw.maturityAndDx.dxHighlights[0] ?? '', score: fw.scores.dx },
      },
      codeImplementations: normalizedCode,
      ecosystemSummary: fw.maturityAndDx.ecosystemSummary,
      extensibility: fw.maturityAndDx.extensibility,
      dxHighlights: fw.maturityAndDx.dxHighlights,
      knownFrictions: fw.maturityAndDx.knownFrictions,
      productionRisk: fw.maturityAndDx.productionRisk,
      bestFor: fw.bestFor,
      avoidWhen: fw.avoidWhen,
      searchCorpus,
    };
  });

  const normalizedTopics: NormalizedTopic[] = functionalTopics.map((topic) => ({
    id: topic.id,
    shortTitle: topic.shortTitle,
    title: topic.title,
    subtitle: topic.subtitle,
    engineeringTakeaway: topic.engineeringTakeaway,
    mappedImplKey: topicToImpl[topic.id] ?? 'storage_engine',
    diagramSvg: SUBSYSTEM_DIAGRAMS[topic.id]
      ? renderDiagramToSvgString(SUBSYSTEM_DIAGRAMS[topic.id])
      : '',
    columns: topic.columns,
    rows: topic.rows.map((r) => ({
      frameworkId: r.frameworkId,
      frameworkName: r.frameworkName,
      repoUrl: getFrameworkLinks(r.frameworkId)?.repoUrl ?? '',
      cells: r.cells,
    })),
  }));

  const normalizedImplTabs: NormalizedImplTab[] = SUBSYSTEM_IMPLEMENTATION_TABS.map((tab) => {
    const dKey = implToDiagram[tab.key];
    const spec = dKey ? SUBSYSTEM_DIAGRAMS[dKey] : undefined;
    return {
      key: tab.key,
      label: tab.label,
      shortDesc: tab.shortDesc,
      diagramSvg: spec ? renderDiagramToSvgString(spec) : '',
    };
  });

  return {
    id: 'memory',
    label: '记忆系统调研',
    shortLabel: '记忆系统',
    documentTitle: 'AI Agent 记忆系统架构、存储选型与代码实现深度调研报告 (2026)',
    headerSubsystemLabel: '机制与存储',
    sidebarHeading: '直达 8 大记忆系统剖析',
    dateLabel: '2026 年 11 月',
    heroBadgeCategory: '业界 Agent 记忆系统深度调研专刊',
    heroBadgeItems: 'Mem0 / Hindsight / OpenViking / LightRAG / Cognee / Graphiti / Letta / MemOS',
    heroTitle: 'AI Agent 记忆系统架构设计、存储引擎对比与源码实现深度调研报告',
    heroIntroHtml:
      '2025 至 2026 年间，AI Agent 记忆基础设施彻底走出早期“聊天记录塞进单一向量库 Top-K”的粗放阶段，分化出两大技术演进阵营：以 <strong>Mem0、Hindsight、OpenViking、Letta</strong> 为代表的 PostgreSQL 单库融合与分级文件系统流派，以及以 <strong>LightRAG、Cognee、Graphiti (Zep)、MemOS</strong> 为代表的属性图谱、双时态演化与多基质记忆操作系统。本报告深入源码级实现与 PostgreSQL vs Neo4j 存储底座权衡展开系统剖析。',
    camps: [
      {
        title: '阵营一：PG 单库 / 向量 / 分级文件系统',
        desc: '以单栈 PostgreSQL（pgvector + GIN tsvector + CTE）或类 POSIX/Git 虚拟目录树组织 L0/L1/L2 记忆分层，兼具低运维复杂度、ACID 事务与极致 Token 预算控制。',
      },
      {
        title: '阵营二：图谱 / 双时态 / Memory OS',
        desc: '依托 Neo4j、FalkorDB、Apache AGE 等引擎建模实体关系与 valid_at/invalid_at 双时态演化，甚至将稳定记忆进一步下沉为 KV Cache 与 LoRA 参数基质。',
      },
    ],
    quadrantTitle: '记忆系统范式定位坐标图（交互点击下钻）',
    quadrantSubtitle: '横轴：扁平/块存储 → 图谱/统一上下文库 · 纵轴：轻量中间件 → 时序/自演化引擎',
    quadrantCornerTopLeft: '强自主 / 时序演化',
    quadrantCornerTopRight: '双时态图谱 / Memory OS',
    quadrantCornerBottomLeft: '轻量旁路事实中间件',
    quadrantCornerBottomRight: '文档知识图谱检索',
    quadrantAxisX: '扁平事实 / 块存储 ←——————————→ 图谱与分层上下文结构',
    quadrantAxisY: '时态演化、调度与自组织深度',
    quadrantCampOneKey: 'pg-vector-fs',
    quadrantLegendOne: 'PG / 向量 / FS 派：陶土棕标记',
    quadrantLegendTwo: '图谱 / 时态 / OS 派：深林绿标记',
    kpis: [
      { label: '深度剖析记忆系统', value: '8 款', sub: '4 PG/向量/FS + 4 图谱/双时态/OS' },
      { label: '对比存储引擎底座', value: '6 类', sub: 'PG(pgvector/AGE) · Neo4j · FalkorDB · Qdrant · FS' },
      { label: '核心机制与源码专题', value: '6 大维度', sub: '分层 · 抽取冲突 · 存储 · 召回 · 巩固 · 隔离' },
      { label: '2026 关键架构演进', value: 'Bi-Temporal', sub: '单库 PG · L0/L1/L2 · KV/Git 记忆' },
    ],
    chapters: [
      { id: 'overview', number: '00', title: '调研总览与范式坐标', subtitle: '双阵营定位 · 8 大记忆系统' },
      { id: 'matrix', number: '01', title: '全景对比矩阵', subtitle: '分层模型 · PG/Neo4j · 负载评分' },
      { id: 'functional-subsystems', number: '02', title: '存储引擎与机制剖析', subtitle: 'PG vs Neo4j 基准 · 6 大专题图' },
      { id: 'deep-dive', number: '03', title: '单体架构与源码拆解', subtitle: '8 大系统流程图 · 源码直链' },
      { id: 'side-by-side', title: '多系统并排对比台', subtitle: '2~4 系统 Granular 逐项对比', isSubItem: true },
      { id: 'scenarios', number: '04', title: '场景选型与避坑指南', subtitle: '5 类业务场景推荐方案' },
      { id: 'trends', number: '05', title: '技术演进趋势共识', subtitle: '2026 四大工程演进洞察' },
      { id: 'ecosystem-supplements', title: '周边生态参考坐标', subtitle: 'MemGPT · Zep · Supermemory 等', isSubItem: true },
    ],
    section1Title: '01. 八大记忆系统全景对比矩阵',
    section1Subtitle:
      '按架构阵营筛选或切换五大专题视角，系统对比八大开源记忆系统在认知分层、PostgreSQL vs Neo4j 存储适配、冲突演化、混合召回与开发体验上的差异。',
    campFilters: [
      { key: 'all', label: '全部系统' },
      { key: 'pg-vector-fs', label: 'PG / 向量 / FS' },
      { key: 'graph-temporal-os', label: '图谱 / 双时态 / OS' },
    ],
    searchPlaceholder: '搜索 pgvector、Apache AGE、Neo4j、MemFS...',
    emptyRecordNoun: '记忆系统',
    emptySearchHint: '请尝试更换关键词（如 Hindsight、Apache AGE、valid_at、L0、KVCacheMemory、MemFS）或清空筛选条件。',
    sortRetrievalLabel: '按检索与时序能力',
    matrixViews: [
      {
        key: 'overview',
        label: '核心机制总览',
        firstColTitle: '记忆系统与仓库',
        firstColWidth: '16%',
        hasDetailButton: true,
        columns: [
          { title: '分层抽象模型', width: '16%' },
          { title: '主推存储引擎', width: '15%' },
          { title: '写入抽取与消歧', width: '15%' },
          { title: '冲突与时序演进', width: '15%' },
          { title: '召回与多体隔离', width: '14%' },
        ],
      },
      {
        key: 'storage',
        label: '存储引擎 (PG/Neo4j)',
        firstColTitle: '系统',
        firstColWidth: '15%',
        columns: [
          { title: 'PostgreSQL (pgvector / CTE / AGE) 适配', width: '27%' },
          { title: 'Neo4j / FalkorDB / Kuzu 图引擎适配', width: '26%' },
          { title: '向量引擎与文件系统存储', width: '24%' },
          { title: '存储弹性', width: '8%', align: 'right' },
        ],
      },
      {
        key: 'ingestion',
        label: '写入与冲突演化',
        firstColTitle: '系统',
        firstColWidth: '14%',
        columns: [
          { title: '写入抽取与实体消歧管线', width: '37%' },
          { title: '新旧冲突消解与双时态演进机制', width: '37%' },
          { title: '抽取', width: '6%', align: 'right' },
          { title: '时序', width: '6%', align: 'right' },
        ],
      },
      {
        key: 'retrieval',
        label: '检索与巩固预算',
        firstColTitle: '系统',
        firstColWidth: '14%',
        columns: [
          { title: '多路混合召回、图扩散与重排', width: '27%' },
          { title: '异步巩固归纳、衰减与遗忘机制', width: '24%' },
          { title: '隔离边界与服务协议', width: '23%' },
          { title: '检索', width: '6%', align: 'right' },
          { title: '省流', width: '6%', align: 'right' },
        ],
      },
      {
        key: 'ecosystem',
        label: '生态与 DX',
        firstColTitle: '系统 / 开源协议',
        firstColWidth: '15%',
        columns: [
          { title: '社区热度 (2026)', width: '11%' },
          { title: '可扩展机制', width: '21%' },
          { title: '核心 DX 亮点', width: '21%' },
          { title: '已知痛点与工程摩擦', width: '20%' },
          { title: '生态', width: '6%', align: 'right' },
          { title: 'DX', width: '6%', align: 'right' },
        ],
      },
    ],
    compatSubtitle: '勾选记忆负载与约束条件，实时计算匹配度并高亮左侧对比表。',
    compatPresets: [
      { label: '对话画像 + 单栈 PG', taskIds: ['chat-personalization', 'pg-single-stack'] },
      { label: '双时态 + 多跳图谱', taskIds: ['temporal-facts', 'multihop-graph'] },
    ],
    section2Title: '02. 核心记忆机制、PG vs Neo4j 存储对比与源码实现深挖',
    section2Subtitle:
      '支持在“机制与存储对比”与“源码实现对照”之间自由切换：六大功能子系统深度对比、PG vs Neo4j 存储基准与流程图，深入各大开源仓库的真实模块路径与控制流。',
    section2FunctionalTabLabel: '机制与存储对比',
    section2ImplEntityLabel: '系统',
    section3Title: '03. 单体架构、存储底座与源码实现深度剖析',
    section3Subtitle:
      '点选下方任意记忆系统，查看其架构流向图、PostgreSQL/Neo4j 存储剖析、7 项核心记忆子系统机制拆解、真实源码片段与开发体验（DX）评估。',
    section3SubsystemsHeading: '核心记忆子系统精细拆解',
    section3ScoreTitle: '记忆工程能力刻度（1–5）',
    sideBySideTitle: '多系统横向并排对比台',
    sideBySideSubtitle:
      '自由勾选 2 至 4 个记忆系统，直接对比其存储引擎（PG vs Neo4j）、分层模型、写入抽取、双时态、召回融合与 DX 差异。',
    section4Title: '04. 适用场景与存储引擎选型决策指南',
    section4Subtitle:
      '记忆系统选型的核心往往不在“模型 Prompt 怎么写”，而在于业务强约束（单库 PostgreSQL vs 原生双时态图谱 vs 本地 Git 文件系统）。选择下方场景查看推荐组合与落地防线。',
    scenarioRecommendedLabel: '推荐存储底座组合：',
    scenarioPrimaryLabel: '首选记忆系统',
    scenarioTableCols: { primary: '首选系统', storage: '推荐存储底座' },
    section5Title: '05. 2026 记忆系统技术演进趋势与生态参考坐标',
    section5Subtitle:
      '提炼自八大开源记忆架构演化背后的工程共识，并补充对照 LangMem、Supermemory、MemU、Khoj 及 PostgreSQL (pgvector + Apache AGE) 生态基石组件的定位差异。',
    supplementsEntityLabel: '项目 / 组件',
    supplementsDiffLabel: '与八大记忆系统的关键差异',
    footerText:
      'AI Agent 记忆系统架构与存储调研报告 · 2026 年 11 月 · 涵盖 Mem0 / Hindsight / OpenViking / LightRAG / Cognee / Graphiti / Letta / MemOS',
    defaultState: {
      frameworkId: normalizedFrameworks.some((f) => f.id === 'hindsight')
        ? 'hindsight'
        : normalizedFrameworks[0]?.id ?? 'mem0',
      topicId: 'storage_pg_neo4j',
      implKey: 'storage_engine',
      deepDiveImplKey: 'storage_engine',
      taskIds: ['chat-personalization'],
      compareIds: ['mem0', 'hindsight', 'graphiti'].filter((id) =>
        normalizedFrameworks.some((f) => f.id === id)
      ),
      scenarioId: scenarios[0]?.id ?? '',
    },
    frameworks: normalizedFrameworks,
    tasks: tasks.map((t) => ({
      id: t.id,
      label: t.label,
      shortDesc: t.shortDesc,
      keyRequirements: t.keyRequirements,
      evaluations: t.evaluations,
    })),
    topics: normalizedTopics,
    benchmarkTable: {
      title: '业界主流存储引擎底座架构横向基准对照（PostgreSQL vs Neo4j vs 专有向量 vs 文件系统）',
      badge: '6 大存储引擎能力矩阵',
      topicId: 'storage_pg_neo4j',
      columns: ['核心数据模型', '向量与全文检索', '多跳图扩散能力', '一致性与运维开销'],
      rows: storageBenchmarks.map((b) => ({
        id: b.id,
        name: b.name,
        category: b.category,
        cells: [b.dataModel, b.vectorAndFullText, b.multiHopGraph, b.acidAndOps],
        representativeLabel: '代表：',
        representativeText: b.representativeSystems,
        idealScenario: b.idealScenario,
        limitations: b.limitations,
      })),
    },
    implTabs: normalizedImplTabs,
    sideBySideSchema: [
      { key: 'paradigm', dimension: '核心架构范式' },
      { key: 'primaryEngine', dimension: '默认与主推存储底座' },
      { key: 'pgSupport', dimension: 'PostgreSQL (pgvector/AGE) 支持' },
      { key: 'neo4jSupport', dimension: 'Neo4j / 图引擎支持' },
      { key: 'memoryHierarchy', dimension: '记忆分层与数据建模' },
      { key: 'extractionPipeline', dimension: '写入抽取与去重管线' },
      { key: 'conflictAndTemporal', dimension: '冲突消解与双时态演化' },
      { key: 'retrievalAndReranking', dimension: '多路召回与重排融合' },
      { key: 'consolidationAndDecay', dimension: '异步巩固与衰减遗忘' },
      { key: 'isolationAndMultiAgent', dimension: '多租户与多智能体隔离' },
      { key: 'ecosystem', dimension: '生态成熟度' },
      { key: 'dx', dimension: '开发体验 (DX)' },
    ],
    scenarios,
    trends,
    supplements: supplements.map((s) => ({
      ...s,
      links: getSupplementLinks(s.name),
    })),
  };
}

function buildAgentBundle(overrides: AgentTrackOverrides = {}): OfflineTrackBundle {
  const frameworks = overrides.frameworks ?? AGENT_FRAMEWORKS;
  const scenarios = overrides.scenarios ?? AGENT_SCENARIO_RECOMMENDATIONS;
  const trends = overrides.trends ?? AGENT_TREND_INSIGHTS;
  const functionalTopics = overrides.functionalTopics ?? AGENT_FUNCTIONAL_TOPICS;
  const supplements = overrides.supplements ?? AGENT_ECOSYSTEM_SUPPLEMENTS;
  const sandboxBenchmarks = overrides.sandboxBenchmarks ?? AGENT_SANDBOX_BENCHMARKS;
  const tasks = overrides.tasks ?? AGENT_TASK_PROFILES;

  const normalizedFrameworks: NormalizedFramework[] = frameworks.map((fw) => {
    const links = getAgentLinks(fw.id);
    const codeList = getAgentCodeImplementations(fw.id);
    const normalizedCode: NormalizedCodeImpl[] = codeList.map((c) => ({
      subsystem: c.subsystem,
      subsystemLabel: c.subsystemLabel,
      sourceFiles: c.sourceFiles,
      sourceLinks: parseAgentSourceFileLinks(fw.id, c.sourceFiles),
      coreSymbols: c.coreSymbols,
      mechanism: c.mechanism,
      codeExcerpt: c.codeExcerpt,
    }));

    const implSearch = codeList
      .map((impl) => `${impl.sourceFiles} ${impl.coreSymbols} ${impl.mechanism}`)
      .join(' ');

    const searchCorpus = [
      fw.name,
      fw.shortName,
      fw.repo,
      fw.maintainer,
      fw.language,
      fw.paradigm,
      fw.tagline,
      fw.runtimeProfile.isolationModel,
      fw.runtimeProfile.permissionModel,
      fw.runtimeProfile.schedulingModel,
      fw.runtimeProfile.memoryModel,
      fw.capabilities.sandbox.summary,
      fw.capabilities.permission.summary,
      fw.capabilities.scheduling.summary,
      fw.capabilities.memory.summary,
      fw.capabilities.multiAgent.summary,
      fw.functionalDetails.sandboxArchitecture,
      fw.functionalDetails.permissionPipeline,
      fw.functionalDetails.taskScheduling,
      fw.functionalDetails.contextAndMemory,
      fw.functionalDetails.multiAgentTopology,
      fw.functionalDetails.extensibilityAndProtocol,
      implSearch,
    ]
      .join(' ')
      .toLowerCase();

    return {
      id: fw.id,
      name: fw.name,
      shortName: fw.shortName,
      repo: fw.repo,
      repoUrl: links?.repoUrl ?? `https://github.com/${fw.repo}`,
      secondaryRepoUrl: links?.secondaryRepoUrl,
      secondaryRepoLabel: links?.secondaryRepoLabel,
      docsUrl: links?.docsUrl ?? `https://github.com/${fw.repo}`,
      docsLabel: links?.docsLabel ?? '官方文档',
      maintainer: fw.maintainer,
      category: fw.category,
      categoryLabel: fw.categoryLabel,
      language: fw.language,
      license: fw.license,
      starTier: fw.starTier,
      starCountNumeric: fw.starCountNumeric,
      paradigm: fw.paradigm,
      tagline: fw.tagline,
      paradigmAxisX: fw.paradigmAxisX,
      paradigmAxisY: fw.paradigmAxisY,
      architectureSummary: fw.architectureSummary,
      architectureLayers: fw.architectureLayers,
      codeSnippetTitle: fw.codeSnippetTitle,
      codeSnippet: fw.codeSnippet,
      diagramSvg: AGENT_FLOW_DIAGRAMS[fw.id]
        ? renderDiagramToSvgString(AGENT_FLOW_DIAGRAMS[fw.id])
        : '',
      profileItems: [
        { label: '隔离机制', value: fw.runtimeProfile.isolationModel, accent: 'neutral' },
        { label: '部署形态', value: fw.runtimeProfile.deploymentFootprint, accent: 'neutral' },
        { label: '权限门控', value: fw.runtimeProfile.permissionModel, accent: 'lapis' },
        { label: '调度与记忆', value: fw.runtimeProfile.schedulingModel, accent: 'forest' },
      ],
      scoreItems: [
        { key: 'sandbox', label: '沙箱隔离', value: fw.scores.sandbox },
        { key: 'permission', label: '权限门控', value: fw.scores.permission },
        { key: 'scheduling', label: '调度循环', value: fw.scores.scheduling },
        { key: 'memory', label: '上下文记忆', value: fw.scores.memory },
        { key: 'multiAgent', label: '多智能体', value: fw.scores.multiAgent },
        { key: 'ecosystem', label: '生态成熟', value: fw.scores.ecosystem },
        { key: 'dx', label: '开发体验', value: fw.scores.dx },
      ],
      retrievalSortScore: fw.scores.sandbox * 10 + fw.scores.permission * 10 + fw.scores.scheduling,
      dxScore: fw.scores.dx,
      ecosystemScore: fw.scores.ecosystem,
      matrixViews: {
        overview: {
          primaryCol: { title: fw.shortName, sub: `${fw.language} · ${fw.starTier}` },
          cells: [
            { label: fw.capabilities.sandbox.level, text: fw.capabilities.sandbox.summary },
            { label: '', text: fw.capabilities.permission.summary },
            { label: '', text: fw.capabilities.scheduling.summary },
            { label: '', text: fw.capabilities.memory.summary },
            { label: '', text: fw.capabilities.multiAgent.summary },
          ],
        },
        sandbox: {
          primaryCol: { title: fw.shortName, sub: fw.runtimeProfile.deploymentFootprint },
          cells: [
            { label: '', text: fw.functionalDetails.sandboxArchitecture },
            { label: '', text: fw.functionalDetails.permissionPipeline },
            { label: '', text: `${fw.scores.sandbox}/5`, isScore: true },
            { label: '', text: `${fw.scores.permission}/5`, isScore: true },
          ],
        },
        scheduling: {
          primaryCol: { title: fw.shortName },
          cells: [
            { label: '', text: fw.functionalDetails.taskScheduling },
            { label: '', text: fw.functionalDetails.contextAndMemory },
            { label: '', text: `${fw.scores.scheduling}/5`, isScore: true },
            { label: '', text: `${fw.scores.memory}/5`, isScore: true },
          ],
        },
        multi_agent: {
          primaryCol: { title: fw.shortName },
          cells: [
            { label: '', text: fw.functionalDetails.multiAgentTopology },
            { label: '', text: fw.functionalDetails.extensibilityAndProtocol },
            { label: '', text: fw.functionalDetails.observabilityAndRecovery },
            { label: '', text: `${fw.scores.multiAgent}/5`, isScore: true },
          ],
        },
        ecosystem: {
          primaryCol: { title: fw.shortName, sub: fw.license },
          cells: [
            { label: '', text: fw.starTier },
            { label: '', text: fw.maturityAndDx.extensibility },
            { label: '', text: fw.maturityAndDx.dxHighlights[0] ?? '' },
            { label: '', text: fw.maturityAndDx.knownFrictions[0] ?? '' },
            { label: '', text: `${fw.scores.ecosystem}/5`, isScore: true },
            { label: '', text: `${fw.scores.dx}/5`, isScore: true },
          ],
        },
      },
      functionalDetailCards: [
        {
          title: '1. 执行沙箱与环境隔离模型',
          level: fw.capabilities.sandbox.level,
          text: fw.functionalDetails.sandboxArchitecture,
          highlight: true,
        },
        {
          title: '2. 权限审批、AST 防注入与护栏',
          level: fw.capabilities.permission.level,
          text: fw.functionalDetails.permissionPipeline,
        },
        {
          title: '3. 主循环、定时调度与打断恢复',
          level: fw.capabilities.scheduling.level,
          text: fw.functionalDetails.taskScheduling,
        },
        {
          title: '4. 上下文窗口压缩与会话记忆',
          level: fw.capabilities.memory.level,
          text: fw.functionalDetails.contextAndMemory,
        },
        {
          title: '5. 多智能体协作与递归防线',
          level: fw.capabilities.multiAgent.level,
          text: fw.functionalDetails.multiAgentTopology,
        },
        {
          title: '6. 扩展插件机制与 MCP / ACP 协议',
          level: 'Cordis / Hooks / MCP / RPC',
          text: fw.functionalDetails.extensibilityAndProtocol,
        },
        {
          title: '7. 审计回放与部署资源开销',
          level: 'Observability & Footprint',
          text: `${fw.functionalDetails.observabilityAndRecovery}；${fw.functionalDetails.runtimeFootprint}`,
        },
      ],
      sideBySideValues: {
        paradigm: { text: `${fw.paradigm}（${fw.language}）` },
        isolationModel: { text: fw.functionalDetails.sandboxArchitecture, score: fw.scores.sandbox },
        permissionPipeline: { text: fw.functionalDetails.permissionPipeline, score: fw.scores.permission },
        taskScheduling: { text: fw.functionalDetails.taskScheduling, score: fw.scores.scheduling },
        contextAndMemory: { text: fw.functionalDetails.contextAndMemory, score: fw.scores.memory },
        multiAgentTopology: { text: fw.functionalDetails.multiAgentTopology, score: fw.scores.multiAgent },
        extensibilityAndProtocol: { text: fw.functionalDetails.extensibilityAndProtocol },
        observabilityAndRecovery: { text: fw.functionalDetails.observabilityAndRecovery },
        deploymentFootprint: { text: fw.runtimeProfile.deploymentFootprint },
        ecosystem: { text: `${fw.starTier} · ${fw.license} — ${fw.maturityAndDx.ecosystemSummary}`, score: fw.scores.ecosystem },
        dx: { text: fw.maturityAndDx.dxHighlights[0] ?? '', score: fw.scores.dx },
      },
      codeImplementations: normalizedCode,
      ecosystemSummary: fw.maturityAndDx.ecosystemSummary,
      extensibility: fw.maturityAndDx.extensibility,
      dxHighlights: fw.maturityAndDx.dxHighlights,
      knownFrictions: fw.maturityAndDx.knownFrictions,
      productionRisk: fw.maturityAndDx.productionRisk,
      bestFor: fw.bestFor,
      avoidWhen: fw.avoidWhen,
      searchCorpus,
    };
  });

  const normalizedTopics: NormalizedTopic[] = functionalTopics.map((topic) => ({
    id: topic.id,
    shortTitle: topic.shortTitle,
    title: topic.title,
    subtitle: topic.subtitle,
    engineeringTakeaway: topic.engineeringTakeaway,
    mappedImplKey: topic.id,
    diagramSvg: AGENT_SUBSYSTEM_DIAGRAMS[topic.id]
      ? renderDiagramToSvgString(AGENT_SUBSYSTEM_DIAGRAMS[topic.id])
      : '',
    columns: topic.columns,
    rows: topic.rows.map((r) => ({
      frameworkId: r.frameworkId,
      frameworkName: r.frameworkName,
      repoUrl: getAgentLinks(r.frameworkId)?.repoUrl ?? '',
      cells: r.cells,
    })),
  }));

  const normalizedImplTabs: NormalizedImplTab[] = AGENT_SUBSYSTEM_IMPLEMENTATION_TABS.map((tab) => {
    const spec = AGENT_SUBSYSTEM_DIAGRAMS[tab.key];
    return {
      key: tab.key,
      label: tab.label,
      shortDesc: tab.shortDesc,
      diagramSvg: spec ? renderDiagramToSvgString(spec) : '',
    };
  });

  return {
    id: 'agent',
    label: 'Agent 框架调研',
    shortLabel: 'Agent 框架',
    documentTitle: 'AI Agent 开源框架架构设计、沙箱权限与代码实现深度调研报告 (2026)',
    headerSubsystemLabel: '沙箱与机制',
    sidebarHeading: '直达 8 大 Agent 框架剖析',
    dateLabel: '2026 年 11 月',
    heroBadgeCategory: '业界开源 AI Agent 框架深度调研专刊',
    heroBadgeItems: 'OpenCode / DSH / Pi / Codex CLI / Goose / Cline / OpenHands SDK / LangGraph',
    heroTitle: 'AI Agent 开源框架架构设计、沙箱权限、调度协同与源码实现深度调研报告',
    heroIntroHtml:
      '2025 至 2026 年间，开源 AI Agent 框架彻底超越“简单循环拼接 Prompt”的玩具期，分化为两大工程阵营：以 <strong>OpenCode、DSH (DeepSeek Harness)、Pi、Codex CLI</strong> 为代表的 CLI / Harness 微内核流派，以及以 <strong>Goose、Cline、OpenHands SDK、LangGraph</strong> 为代表的 MCP 扩展总线、IDE 协同、云原生容器沙箱与 Pregel 状态图编排引擎。本报告深入真实仓源码剖解其核心机制。',
    camps: [
      {
        title: '阵营一：CLI / Harness / 微内核流派',
        desc: '聚焦毫秒级启动、OS 原生微沙箱（Bubblewrap/Landlock/Seatbelt）、Git Worktree 隔离、Steering 实时转向与 Cordis/Effect 高内聚插件内核。',
      },
      {
        title: '阵营二：扩展总线 / IDE / 容器 / 状态图',
        desc: '覆盖 MCP/ACP 生态总线与 Cron Recipe 调度（Goose）、Shadow Git 人机 Diff 审查（Cline）、Docker/K8s 热池沙箱（OpenHands）与 Pregel 持久中断编排（LangGraph）。',
      },
    ],
    quadrantTitle: 'Agent 框架架构定位坐标图（交互点击下钻）',
    quadrantSubtitle: '横轴：轻量本地原语 → 强沙箱容器/状态图 · 纵轴：单线研发工具 → 平台化调度编排',
    quadrantCornerTopLeft: '强调度 / 插件微内核',
    quadrantCornerTopRight: '容器热池 / Pregel 状态图',
    quadrantCornerBottomLeft: '极简终端原语 / IDE 协同',
    quadrantCornerBottomRight: 'OS 强沙箱本地 Harness',
    quadrantAxisX: '宿主直跑 / 极简原语 ←——————————→ OS/容器隔离与确定性状态图',
    quadrantAxisY: '多代理编排、调度与平台化复杂度',
    quadrantCampOneKey: 'cli-harness',
    quadrantLegendOne: 'CLI / Harness 派：陶土棕标记',
    quadrantLegendTwo: '总线 / 容器 / 图派：深林绿标记',
    kpis: [
      { label: '深度剖析开源框架', value: '8 款', sub: '4 CLI/微内核 + 4 总线/容器/状态图' },
      { label: '对比执行沙箱引擎', value: '6 类', sub: 'bwrap · Seatbelt · Landlock · Worktree · Docker · K8s' },
      { label: '核心机制与源码专题', value: '6 大维度', sub: '沙箱 · 权限 · 调度 · 记忆 · 多智能体 · 扩展' },
      { label: '2026 关键架构演进', value: 'OS Sandbox + AST', sub: 'bwrap/Seatbelt · Steering · MCP/ACP' },
    ],
    chapters: [
      { id: 'overview', number: '00', title: '调研总览与架构坐标', subtitle: 'CLI 原语派 vs 状态机沙箱派' },
      { id: 'matrix', number: '01', title: '全景对比矩阵', subtitle: '沙箱 · 权限 · 调度 · 协同 · DX' },
      { id: 'functional-subsystems', number: '02', title: '沙箱底座与机制专题', subtitle: '6 大隔离底座 · 6 大专题图' },
      { id: 'deep-dive', number: '03', title: '框架单体深度剖析', subtitle: '8 大框架流程图 · GitHub 源码' },
      { id: 'side-by-side', title: '多框架并排对比台', subtitle: '2~4 框架 Granular 逐项对比', isSubItem: true },
      { id: 'scenarios', number: '04', title: '场景选型与落地决策', subtitle: '5 类研发场景选型建议' },
      { id: 'trends', number: '05', title: '技术演进趋势共识', subtitle: '2026 四大架构工程洞察' },
      { id: 'ecosystem-supplements', title: '周边生态参考坐标', subtitle: 'Claude SDK · ADK · AutoGen 等', isSubItem: true },
    ],
    section1Title: '01. 八大开源 Agent 框架全景对比矩阵',
    section1Subtitle:
      '按技术阵营筛选或切换五大专题视角，系统对比八大开源 Agent 框架在沙箱隔离、权限审批、定时调度、上下文记忆、多智能体协同与开发体验上的差异。',
    campFilters: [
      { key: 'all', label: '全部框架' },
      { key: 'cli-harness', label: 'CLI / 微内核 Harness' },
      { key: 'bus-container-graph', label: '总线 / IDE / 容器 / 图' },
    ],
    searchPlaceholder: '搜索 bwrap、Seatbelt、Cordis、interrupt...',
    emptyRecordNoun: 'Agent 框架',
    emptySearchHint: '请尝试更换关键词（如 bwrap、Cordis、Steering、ExecPolicy、Shadow Git、Pregel）或清空筛选条件。',
    sortRetrievalLabel: '按沙箱与权限能力',
    matrixViews: [
      {
        key: 'overview',
        label: '核心机制总览',
        firstColTitle: '框架与仓库',
        firstColWidth: '16%',
        hasDetailButton: true,
        columns: [
          { title: '执行沙箱隔离', width: '16%' },
          { title: '权限审批网关', width: '15%' },
          { title: '任务调度与主循环', width: '15%' },
          { title: '上下文与记忆压缩', width: '15%' },
          { title: '多智能体协同', width: '14%' },
        ],
      },
      {
        key: 'sandbox',
        label: '沙箱与权限模型',
        firstColTitle: '框架',
        firstColWidth: '14%',
        columns: [
          { title: '执行沙箱与隔离深度', width: '37%' },
          { title: '权限审批、AST 防注入与越界拦截', width: '37%' },
          { title: '沙箱', width: '6%', align: 'right' },
          { title: '权限', width: '6%', align: 'right' },
        ],
      },
      {
        key: 'scheduling',
        label: '调度与上下文记忆',
        firstColTitle: '框架',
        firstColWidth: '14%',
        columns: [
          { title: '主循环、Cron 调度与打断机制', width: '37%' },
          { title: '上下文压缩 (Compaction) 与会话记忆', width: '37%' },
          { title: '调度', width: '6%', align: 'right' },
          { title: '记忆', width: '6%', align: 'right' },
        ],
      },
      {
        key: 'multi_agent',
        label: '多智能体与扩展',
        firstColTitle: '框架',
        firstColWidth: '14%',
        columns: [
          { title: '多智能体拓扑与子代理治理', width: '29%' },
          { title: '插件扩展机制与 MCP/ACP 协议', width: '26%' },
          { title: '可观测性与恢复保障', width: '23%' },
          { title: '多代理', width: '8%', align: 'right' },
        ],
      },
      {
        key: 'ecosystem',
        label: '生态与 DX',
        firstColTitle: '框架 / 开源协议',
        firstColWidth: '15%',
        columns: [
          { title: '社区热度 (2026)', width: '11%' },
          { title: '可扩展机制', width: '21%' },
          { title: '核心 DX 亮点', width: '21%' },
          { title: '已知痛点与工程摩擦', width: '20%' },
          { title: '生态', width: '6%', align: 'right' },
          { title: 'DX', width: '6%', align: 'right' },
        ],
      },
    ],
    compatSubtitle: '勾选研发需求与安全约束，实时计算匹配度并高亮左侧框架表。',
    compatPresets: [
      { label: '强沙箱 + 日常编程', taskIds: ['sandbox-isolation', 'cli-coding'] },
      { label: '定时批跑 + 多智能体', taskIds: ['scheduled-automation', 'multi-agent-team'] },
    ],
    section2Title: '02. 核心机制、沙箱隔离基准与源码实现深挖',
    section2Subtitle:
      '支持在“机制与沙箱对比”与“源码实现对照”之间自由切换：深入对比 bwrap/Landlock/Seatbelt/Worktree/Docker/K8s 沙箱隔离、AST 权限网关、定时调度、上下文压缩与多智能体协同在各大开源仓中的真实实现路径。',
    section2FunctionalTabLabel: '机制与沙箱对比',
    section2ImplEntityLabel: '框架',
    section3Title: '03. 单体架构、沙箱运行时与源码实现深度剖析',
    section3Subtitle:
      '点选下方任意开源 Agent 框架，查看其控制流架构图、隔离与权限机制剖析、7 项核心子系统机制拆解、核心模块源码路径与片段，以及开发体验（DX）评估。',
    section3SubsystemsHeading: '核心 Agent 子系统精细拆解',
    section3ScoreTitle: 'Agent 工程能力刻度（1–5）',
    sideBySideTitle: '多框架横向并排对比台',
    sideBySideSubtitle:
      '自由勾选 2 至 4 个 Agent 框架，直接对比其沙箱隔离、权限审批、任务调度、上下文记忆、多智能体与 DX 差异。',
    section4Title: '04. 适用场景与 Agent 框架选型决策指南',
    section4Subtitle:
      'Agent 框架选型的关键往往在于安全隔离边界与运行态形态（零 Docker 原生 OS 沙箱 vs IDE 人机 Diff 协同 vs 云端容器热池 vs Pregel 持久状态机）。选择下方场景查看推荐与避坑策略。',
    scenarioRecommendedLabel: '推荐底座与隔离环境：',
    scenarioPrimaryLabel: '首选 Agent 框架',
    scenarioTableCols: { primary: '首选框架', storage: '推荐运行底座' },
    section5Title: '05. 2026 Agent 框架技术演进趋势与生态参考坐标',
    section5Subtitle:
      '提炼自八大开源 Agent 框架演进背后的工程共识，并补充对照 Claude Code / Agent SDK、Aider、OpenAI Agents SDK、CrewAI 与 AutoGen 的生态坐标差异。',
    supplementsEntityLabel: '框架 / SDK',
    supplementsDiffLabel: '与八大深度调研框架的关键差异',
    footerText:
      'AI Agent 开源框架架构与源码调研报告 · 2026 年 11 月 · 涵盖 OpenCode / DSH / Pi / Codex CLI / Goose / Cline / OpenHands SDK / LangGraph',
    defaultState: {
      frameworkId: normalizedFrameworks.some((f) => f.id === 'dsh')
        ? 'dsh'
        : normalizedFrameworks[0]?.id ?? 'opencode',
      topicId: 'sandbox',
      implKey: 'sandbox',
      deepDiveImplKey: 'sandbox',
      taskIds: ['sandbox-isolation'],
      compareIds: ['opencode', 'dsh', 'codex'].filter((id) =>
        normalizedFrameworks.some((f) => f.id === id)
      ),
      scenarioId: scenarios[0]?.id ?? '',
    },
    frameworks: normalizedFrameworks,
    tasks: tasks.map((t) => ({
      id: t.id,
      label: t.label,
      shortDesc: t.shortDesc,
      keyRequirements: t.keyRequirements,
      evaluations: t.evaluations,
    })),
    topics: normalizedTopics,
    benchmarkTable: {
      title: '主流执行沙箱与运行时隔离技术横向基准（bwrap / Seatbelt / Landlock / Worktree / Docker / K8s）',
      badge: '6 大隔离引擎能力矩阵',
      topicId: 'sandbox',
      columns: ['隔离边界与机制', '启动与单命令开销', '网络与路径控制', '跨平台支持'],
      rows: sandboxBenchmarks.map((b) => ({
        id: b.id,
        name: b.name,
        category: b.category,
        cells: [b.isolationBoundary, b.startupOverhead, b.networkAndFsControl, b.crossPlatformSupport],
        representativeLabel: '代表：',
        representativeText: b.representativeFrameworks,
        idealScenario: b.idealScenario,
        limitations: b.limitations,
      })),
    },
    implTabs: normalizedImplTabs,
    sideBySideSchema: [
      { key: 'paradigm', dimension: '核心架构范式' },
      { key: 'isolationModel', dimension: '执行沙箱与隔离模型' },
      { key: 'permissionPipeline', dimension: '权限门控与防注入' },
      { key: 'taskScheduling', dimension: '主循环与定时调度' },
      { key: 'contextAndMemory', dimension: '上下文压缩与记忆治理' },
      { key: 'multiAgentTopology', dimension: '多智能体协同拓扑' },
      { key: 'extensibilityAndProtocol', dimension: '扩展总线与标准协议' },
      { key: 'observabilityAndRecovery', dimension: '状态恢复与可观测性' },
      { key: 'deploymentFootprint', dimension: '运行时部署开销' },
      { key: 'ecosystem', dimension: '生态成熟度' },
      { key: 'dx', dimension: '开发体验 (DX)' },
    ],
    scenarios,
    trends,
    supplements: supplements.map((s) => ({
      ...s,
      links: getAgentSupplementLinks(s.name),
    })),
  };
}

function buildSandboxBundle(overrides: SandboxTrackOverrides = {}): OfflineTrackBundle {
  const frameworks = overrides.frameworks ?? SANDBOX_FRAMEWORKS;
  const scenarios = overrides.scenarios ?? SANDBOX_SCENARIO_RECOMMENDATIONS;
  const trends = overrides.trends ?? SANDBOX_TREND_INSIGHTS;
  const functionalTopics = overrides.functionalTopics ?? SANDBOX_FUNCTIONAL_TOPICS;
  const supplements = overrides.supplements ?? SANDBOX_ECOSYSTEM_SUPPLEMENTS;
  const substrateBenchmarks = overrides.substrateBenchmarks ?? SANDBOX_SUBSTRATE_BENCHMARKS;
  const tasks = overrides.tasks ?? SANDBOX_TASK_PROFILES;

  const normalizedFrameworks: NormalizedFramework[] = frameworks.map((fw) => {
    const links = getSandboxLinks(fw.id);
    const codeList = getSandboxCodeImplementations(fw.id);
    const normalizedCode: NormalizedCodeImpl[] = codeList.map((c) => ({
      subsystem: c.subsystem,
      subsystemLabel: c.subsystemLabel,
      sourceFiles: c.sourceFiles,
      sourceLinks: parseSandboxSourceFileLinks(fw.id, c.sourceFiles),
      coreSymbols: c.coreSymbols,
      mechanism: c.mechanism,
      codeExcerpt: c.codeExcerpt,
    }));

    const implSearch = codeList
      .map((impl) => `${impl.sourceFiles} ${impl.coreSymbols} ${impl.mechanism}`)
      .join(' ');

    const searchCorpus = [
      fw.name,
      fw.shortName,
      fw.repo,
      fw.maintainer,
      fw.language,
      fw.paradigm,
      fw.tagline,
      fw.runtimeProfile.isolationLayer,
      fw.runtimeProfile.coldStartLatency,
      fw.runtimeProfile.snapshotMechanism,
      fw.runtimeProfile.networkControl,
      fw.capabilities.isolationModel.summary,
      fw.capabilities.snapshotAndBoot.summary,
      fw.capabilities.filesystemAndIo.summary,
      fw.capabilities.networkAndVault.summary,
      fw.capabilities.execAndControlPlane.summary,
      fw.functionalDetails.kernelIsolation,
      fw.functionalDetails.coldStartAndSnapshot,
      fw.functionalDetails.filesystemAndPersistence,
      fw.functionalDetails.networkEgressAndVault,
      fw.functionalDetails.guestDaemonAndProtocol,
      fw.functionalDetails.orchestrationAndPool,
      implSearch,
    ]
      .join(' ')
      .toLowerCase();

    return {
      id: fw.id,
      name: fw.name,
      shortName: fw.shortName,
      repo: fw.repo,
      repoUrl: links?.repoUrl ?? `https://github.com/${fw.repo}`,
      secondaryRepoUrl: links?.secondaryRepoUrl,
      secondaryRepoLabel: links?.secondaryRepoLabel,
      docsUrl: links?.docsUrl ?? `https://github.com/${fw.repo}`,
      docsLabel: links?.docsLabel ?? '官方文档',
      maintainer: fw.maintainer,
      category: fw.category,
      categoryLabel: fw.categoryLabel,
      language: fw.language,
      license: fw.license,
      starTier: fw.starTier,
      starCountNumeric: fw.starCountNumeric,
      paradigm: fw.paradigm,
      tagline: fw.tagline,
      paradigmAxisX: fw.paradigmAxisX,
      paradigmAxisY: fw.paradigmAxisY,
      architectureSummary: fw.architectureSummary,
      architectureLayers: fw.architectureLayers,
      codeSnippetTitle: fw.codeSnippetTitle,
      codeSnippet: fw.codeSnippet,
      diagramSvg: SANDBOX_FLOW_DIAGRAMS[fw.id]
        ? renderDiagramToSvgString(SANDBOX_FLOW_DIAGRAMS[fw.id])
        : '',
      profileItems: [
        { label: '隔离层与边界', value: fw.runtimeProfile.isolationLayer, accent: 'neutral' },
        { label: '冷启延迟特征', value: fw.runtimeProfile.coldStartLatency, accent: 'neutral' },
        { label: '快照机制', value: fw.runtimeProfile.snapshotMechanism, accent: 'lapis' },
        { label: '出站网络控制', value: fw.runtimeProfile.networkControl, accent: 'forest' },
      ],
      scoreItems: [
        { key: 'isolation', label: '隔离边界', value: fw.scores.isolation },
        { key: 'coldStart', label: '冷启快照', value: fw.scores.coldStart },
        { key: 'filesystem', label: '文件 CoW', value: fw.scores.filesystem },
        { key: 'networkEgress', label: '出站防线', value: fw.scores.networkEgress },
        { key: 'execProtocol', label: '守护协议', value: fw.scores.execProtocol },
        { key: 'ecosystem', label: '生态成熟', value: fw.scores.ecosystem },
        { key: 'dx', label: '开发体验', value: fw.scores.dx },
      ],
      retrievalSortScore: fw.scores.isolation * 10 + fw.scores.coldStart * 10 + fw.scores.networkEgress,
      dxScore: fw.scores.dx,
      ecosystemScore: fw.scores.ecosystem,
      matrixViews: {
        overview: {
          primaryCol: { title: fw.shortName, sub: `${fw.language} · ${fw.starTier}` },
          cells: [
            { label: fw.capabilities.isolationModel.level, text: fw.capabilities.isolationModel.summary },
            { label: '', text: fw.capabilities.snapshotAndBoot.summary },
            { label: '', text: fw.capabilities.filesystemAndIo.summary },
            { label: '', text: fw.capabilities.networkAndVault.summary },
            { label: '', text: fw.capabilities.execAndControlPlane.summary },
          ],
        },
        isolation: {
          primaryCol: { title: fw.shortName, sub: fw.runtimeProfile.deploymentFootprint },
          cells: [
            { label: '', text: fw.functionalDetails.kernelIsolation },
            { label: '', text: fw.functionalDetails.crossPlatformAndGpu },
            { label: '', text: `${fw.scores.isolation}/5`, isScore: true },
            { label: '', text: `${fw.scores.ecosystem}/5`, isScore: true },
          ],
        },
        snapshot: {
          primaryCol: { title: fw.shortName, sub: fw.runtimeProfile.coldStartLatency },
          cells: [
            { label: '', text: fw.functionalDetails.coldStartAndSnapshot },
            { label: '', text: fw.functionalDetails.filesystemAndPersistence },
            { label: '', text: `${fw.scores.coldStart}/5`, isScore: true },
            { label: '', text: `${fw.scores.filesystem}/5`, isScore: true },
          ],
        },
        network: {
          primaryCol: { title: fw.shortName },
          cells: [
            { label: '', text: fw.functionalDetails.networkEgressAndVault },
            { label: '', text: fw.functionalDetails.guestDaemonAndProtocol },
            { label: '', text: fw.functionalDetails.orchestrationAndPool },
            { label: '', text: `${fw.scores.networkEgress}/5`, isScore: true },
          ],
        },
        ecosystem: {
          primaryCol: { title: fw.shortName, sub: fw.license },
          cells: [
            { label: '', text: fw.starTier },
            { label: '', text: fw.maturityAndDx.extensibility },
            { label: '', text: fw.maturityAndDx.dxHighlights[0] ?? '' },
            { label: '', text: fw.maturityAndDx.knownFrictions[0] ?? '' },
            { label: '', text: `${fw.scores.ecosystem}/5`, isScore: true },
            { label: '', text: `${fw.scores.dx}/5`, isScore: true },
          ],
        },
      },
      functionalDetailCards: [
        {
          title: '1. 内核隔离边界与逃逸防护',
          level: fw.capabilities.isolationModel.level,
          text: fw.functionalDetails.kernelIsolation,
          highlight: true,
        },
        {
          title: '2. 亚秒冷启动、UFFD 与快照恢复',
          level: fw.capabilities.snapshotAndBoot.level,
          text: fw.functionalDetails.coldStartAndSnapshot,
        },
        {
          title: '3. 文件系统 CoW 与持久化',
          level: fw.capabilities.filesystemAndIo.level,
          text: fw.functionalDetails.filesystemAndPersistence,
        },
        {
          title: '4. 出站网络隔离与凭据保险库',
          level: fw.capabilities.networkAndVault.level,
          text: fw.functionalDetails.networkEgressAndVault,
        },
        {
          title: '5. Guest 守护进程与终端流协议',
          level: fw.capabilities.execAndControlPlane.level,
          text: fw.functionalDetails.guestDaemonAndProtocol,
        },
        {
          title: '6. 控制面池化与自动休眠扩缩',
          level: 'Pool / IdleSweeper / CRD',
          text: fw.functionalDetails.orchestrationAndPool,
        },
        {
          title: '7. 观测指标限流、跨平台与 GPU 直通',
          level: 'Telemetry · HVF · VFIO / TDX',
          text: `${fw.functionalDetails.observabilityAndLimits}；${fw.functionalDetails.crossPlatformAndGpu}`,
        },
      ],
      sideBySideValues: {
        paradigm: { text: `${fw.paradigm}（${fw.language}）` },
        kernelIsolation: { text: fw.functionalDetails.kernelIsolation, score: fw.scores.isolation },
        coldStartAndSnapshot: { text: fw.functionalDetails.coldStartAndSnapshot, score: fw.scores.coldStart },
        filesystemAndPersistence: { text: fw.functionalDetails.filesystemAndPersistence, score: fw.scores.filesystem },
        networkEgressAndVault: { text: fw.functionalDetails.networkEgressAndVault, score: fw.scores.networkEgress },
        guestDaemonAndProtocol: { text: fw.functionalDetails.guestDaemonAndProtocol, score: fw.scores.execProtocol },
        orchestrationAndPool: { text: fw.functionalDetails.orchestrationAndPool },
        crossPlatformAndGpu: { text: fw.functionalDetails.crossPlatformAndGpu },
        deploymentFootprint: { text: fw.runtimeProfile.deploymentFootprint },
        ecosystem: { text: `${fw.starTier} · ${fw.license} — ${fw.maturityAndDx.ecosystemSummary}`, score: fw.scores.ecosystem },
        dx: { text: fw.maturityAndDx.dxHighlights[0] ?? '', score: fw.scores.dx },
      },
      codeImplementations: normalizedCode,
      ecosystemSummary: fw.maturityAndDx.ecosystemSummary,
      extensibility: fw.maturityAndDx.extensibility,
      dxHighlights: fw.maturityAndDx.dxHighlights,
      knownFrictions: fw.maturityAndDx.knownFrictions,
      productionRisk: fw.maturityAndDx.productionRisk,
      bestFor: fw.bestFor,
      avoidWhen: fw.avoidWhen,
      searchCorpus,
    };
  });

  const normalizedTopics: NormalizedTopic[] = functionalTopics.map((topic) => ({
    id: topic.id,
    shortTitle: topic.shortTitle,
    title: topic.title,
    subtitle: topic.subtitle,
    engineeringTakeaway: topic.engineeringTakeaway,
    mappedImplKey: topic.id,
    diagramSvg: SANDBOX_SUBSYSTEM_DIAGRAMS[topic.id]
      ? renderDiagramToSvgString(SANDBOX_SUBSYSTEM_DIAGRAMS[topic.id])
      : '',
    columns: topic.columns,
    rows: topic.rows.map((r) => ({
      frameworkId: r.frameworkId,
      frameworkName: r.frameworkName,
      repoUrl: getSandboxLinks(r.frameworkId)?.repoUrl ?? '',
      cells: r.cells,
    })),
  }));

  const normalizedImplTabs: NormalizedImplTab[] = SANDBOX_SUBSYSTEM_IMPLEMENTATION_TABS.map(
    (tab) => {
      const spec = SANDBOX_SUBSYSTEM_DIAGRAMS[tab.key];
      return {
        key: tab.key,
        label: tab.label,
        shortDesc: tab.shortDesc,
        diagramSvg: spec ? renderDiagramToSvgString(spec) : '',
      };
    }
  );

  return {
    id: 'sandbox',
    label: '业界沙箱调研',
    shortLabel: '业界沙箱',
    documentTitle: '业界 AI Agent 沙箱隔离架构、安全内核与源码实现深度调研报告 (2026)',
    headerSubsystemLabel: '内核与快照',
    sidebarHeading: '直达 8 大沙箱引擎剖析',
    dateLabel: '2026 年 12 月',
    heroBadgeCategory: '业界先进 AI Agent 沙箱深度调研专刊',
    heroBadgeItems: 'Firecracker / gVisor / Kata / libkrun / E2B / OpenSandbox / microsandbox / K8s Agent Sandbox',
    heroTitle: 'AI Agent 沙箱隔离架构、安全内核与源码实现深度调研报告',
    heroIntroHtml:
      '2025 至 2026 年间，共享内核的裸 Docker 容器已无法阻挡自主执行不可信代码的 AI Agent 越权逃逸与凭据窃密风险，业界沙箱演进为两大互补层级：以 <strong>Firecracker、gVisor、Kata Containers、libkrun</strong> 为核心的硬件虚拟化微虚机与用户态安全内核底座，以及以 <strong>E2B、OpenSandbox、microsandbox、K8s Agent Sandbox</strong> 为核心的 UFFD 懒加载、Active Credential Vault 与云原生 WarmPool 编排平台。',
    camps: [
      {
        title: '阵营一：虚拟化与内核隔离底座',
        desc: '涵盖 Rust KVM MicroVM 黄金标杆 Firecracker、无需 KVM 的 Go 用户态内核 gVisor、支持 GPU/TDX 的 Kata Containers 以及跨 Linux KVM 与 macOS HVF 的嵌入式微内核 libkrun。',
      },
      {
        title: '阵营二：AI Agent 沙箱编排平台',
        desc: '聚焦 UFFD 按需缺页与 NBD 差分快照（E2B）、MITM Credential Vault 零秘钥出站（OpenSandbox）、32MB 分片自托管微虚机（microsandbox）与 Kubernetes SIG WarmPool CRD 规范。',
      },
    ],
    quadrantTitle: '沙箱引擎架构定位坐标图（交互点击下钻）',
    quadrantSubtitle: '横轴：底层隔离底座 → 全栈 Agent 编排控制面 · 纵轴：单机轻量嵌入 → 多租户强快照云集群',
    quadrantCornerTopLeft: '高隔离 VMM / 用户态内核',
    quadrantCornerTopRight: 'UFFD / Vault / WarmPool 集群',
    quadrantCornerBottomLeft: '嵌入式库 / 跨平台微 VM',
    quadrantCornerBottomRight: '本地自托管一体化编排',
    quadrantAxisX: '底层 VMM / 用户态内核 ←——————————→ 全栈 Agent 编排控制面',
    quadrantAxisY: '多租户密度、快照与云原生编排复杂度',
    quadrantCampOneKey: 'isolation-kernel',
    quadrantLegendOne: '内核 / 隔离底座：陶土棕标记',
    quadrantLegendTwo: '编排 / 平台派：深林绿标记',
    kpis: [
      { label: '深度剖析沙箱项目', value: '8 款', sub: '4 内核隔离底座 + 4 编排控制面平台' },
      { label: '对比底层隔离技术', value: '6 类', sub: 'Firecracker · gVisor · Kata · libkrun · bwrap · Wasm' },
      { label: '核心机制与源码专题', value: '6 大维度', sub: '隔离 · 快照 · 文件 CoW · 凭据代理 · 守护 · 池化' },
      { label: '2026 关键安全演进', value: 'MicroVM + Vault', sub: 'UFFD 懒加载 · WarmPool · MITM 秘钥代填' },
    ],
    chapters: [
      { id: 'overview', number: '00', title: '调研总览与定位坐标', subtitle: '内核隔离底座 vs 编排控制面' },
      { id: 'matrix', number: '01', title: '全景对比矩阵', subtitle: 'KVM/Sentry · UFFD · Vault · 协议' },
      { id: 'functional-subsystems', number: '02', title: '隔离底座与快照源码', subtitle: '6 类隔离技术基准 · 6 大专题图' },
      { id: 'deep-dive', number: '03', title: '沙箱单体深度剖析', subtitle: '8 大沙箱流程图 · Envd/Egress 源码' },
      { id: 'side-by-side', title: '多沙箱并排对比台', subtitle: '2~4 沙箱 Granular 逐项对比', isSubItem: true },
      { id: 'scenarios', number: '04', title: '场景选型与架构决策', subtitle: 'SaaS · 私有云 · K8s · GPU 决策' },
      { id: 'trends', number: '05', title: '技术演进趋势共识', subtitle: '2026 沙箱与防窃密演进共识' },
      { id: 'ecosystem-supplements', title: '周边生态参考坐标', subtitle: 'Daytona · Cloudflare · Modal 等', isSubItem: true },
    ],
    section1Title: '01. 八大业界 AI 沙箱与隔离引擎全景对比矩阵',
    section1Subtitle:
      '按层次阵营筛选或切换五大专题视角，系统对比八大开源沙箱项目在内核隔离、UFFD/WarmPool 快照、NBD/Virtio-fs 持久化、Credential Vault 出站代理与守护协议上的差异。',
    campFilters: [
      { key: 'all', label: '全部沙箱' },
      { key: 'isolation-kernel', label: '虚拟化与内核底座' },
      { key: 'agent-platform', label: 'Agent 编排平台' },
    ],
    searchPlaceholder: '搜索 UFFD、Credential Vault、WarmPool、libkrun...',
    emptyRecordNoun: '沙箱引擎',
    emptySearchHint: '请尝试更换关键词（如 UFFD、Credential Vault、WarmPool、gVisor、libkrun、NBD）或清空筛选条件。',
    sortRetrievalLabel: '按隔离与冷启能力',
    matrixViews: [
      {
        key: 'overview',
        label: '核心机制总览',
        firstColTitle: '沙箱项目与仓库',
        firstColWidth: '16%',
        hasDetailButton: true,
        columns: [
          { title: '内核与硬件隔离', width: '16%' },
          { title: '冷启动与快照克隆', width: '15%' },
          { title: '文件系统与 CoW', width: '15%' },
          { title: '出站网络与凭据代理', width: '15%' },
          { title: '守护进程与控制面', width: '14%' },
        ],
      },
      {
        key: 'isolation',
        label: '隔离边界与权限',
        firstColTitle: '沙箱项目',
        firstColWidth: '14%',
        columns: [
          { title: '内核隔离深度、攻击面收敛与 Seccomp/Jailer', width: '41%' },
          { title: '跨平台 (macOS HVF)、GPU 直通与机密计算', width: '33%' },
          { title: '隔离', width: '6%', align: 'right' },
          { title: '生态', width: '6%', align: 'right' },
        ],
      },
      {
        key: 'snapshot',
        label: '冷启快照与文件',
        firstColTitle: '沙箱项目',
        firstColWidth: '14%',
        columns: [
          { title: '冷启动延迟、UFFD / WarmPool 与内存快照', width: '37%' },
          { title: '文件系统 CoW (NBD / Gofer / Virtio-fs) 与持久卷', width: '37%' },
          { title: '快启', width: '6%', align: 'right' },
          { title: '文件', width: '6%', align: 'right' },
        ],
      },
      {
        key: 'network',
        label: '网络凭据与执行',
        firstColTitle: '沙箱项目',
        firstColWidth: '14%',
        columns: [
          { title: '出站策略、MITM 凭据保险库与私网防线', width: '29%' },
          { title: 'Guest 守护 (envd/execd/agentd) 与协议', width: '26%' },
          { title: '控制面调度池与自动休眠回收', width: '23%' },
          { title: '出站安全', width: '8%', align: 'right' },
        ],
      },
      {
        key: 'ecosystem',
        label: '生态与 DX',
        firstColTitle: '沙箱 / 开源协议',
        firstColWidth: '15%',
        columns: [
          { title: '社区热度 (2026)', width: '11%' },
          { title: '可扩展机制', width: '21%' },
          { title: '核心 DX 亮点', width: '21%' },
          { title: '已知痛点与工程摩擦', width: '20%' },
          { title: '生态', width: '6%', align: 'right' },
          { title: 'DX', width: '6%', align: 'right' },
        ],
      },
    ],
    compatSubtitle: '勾选沙箱安全边界与环境约束，实时计算契合度并高亮左侧矩阵。',
    compatPresets: [
      { label: '强隔离 + <150ms 快启', taskIds: ['untrusted-code', 'sub150ms-coldstart'] },
      { label: '凭据防漏 + K8s 多租户', taskIds: ['egress-credential-vault', 'k8s-multitenant'] },
    ],
    section2Title: '02. 安全内核机制、隔离技术基准与源码实现深挖',
    section2Subtitle:
      '支持在“内核与快照对比”与“源码实现对照”之间自由切换：横向评测 MicroVM/gVisor/Kata/libkrun/bwrap/Wasm 六大隔离底座，深入拆解 UFFD 懒加载、NBD/Virtio-fs、Active Credential Vault 与 WarmPool 在真实仓中的代码实现。',
    section2FunctionalTabLabel: '内核与快照对比',
    section2ImplEntityLabel: '沙箱',
    section3Title: '03. 单体架构、安全内核与源码实现深度剖析',
    section3Subtitle:
      '点选下方任意沙箱与隔离引擎，查看其架构控制流图、内核边界与快照机制剖析、7 项核心子系统拆解、核心模块源码路径与代码片段，以及工程落地风险评估。',
    section3SubsystemsHeading: '核心沙箱子系统精细拆解',
    section3ScoreTitle: '沙箱安全与运行能力刻度（1–5）',
    sideBySideTitle: '多沙箱横向并排对比台',
    sideBySideSubtitle:
      '自由勾选 2 至 4 个沙箱/隔离内核项目，直接对比其隔离边界、冷启动/UFFD 快照、文件 CoW、凭据防泄露与 DX 差异。',
    section4Title: '04. 适用场景与沙箱基础设施选型决策指南',
    section4Subtitle:
      '沙箱选型的核心往往在于宿主机硬件条件与威胁模型（裸金属 KVM + UFFD 毫秒冷启 vs 无 KVM 公有云 gVisor vs 零秘钥泄露 Credential Vault vs 独立 MicroVM 自托管）。选择下方场景查看推荐组合。',
    scenarioRecommendedLabel: '推荐沙箱栈与隔离底座：',
    scenarioPrimaryLabel: '首选沙箱方案',
    scenarioTableCols: { primary: '首选方案', storage: '推荐技术栈组合' },
    section5Title: '05. 2026 AI 沙箱技术演进趋势与周边生态坐标',
    section5Subtitle:
      '提炼自八大开源沙箱与隔离内核演进背后的工程共识，并补充对照 Daytona、Cloudflare Sandbox SDK、Bubblewrap、Modal Sandbox 与 Wasmtime 的生态坐标差异。',
    supplementsEntityLabel: '项目 / 平台',
    supplementsDiffLabel: '与八大开源调研项目的关键差异',
    footerText:
      '业界先进 AI Agent 沙箱与隔离内核调研报告 · 2026 年 12 月 · 涵盖 Firecracker / gVisor / Kata / libkrun / E2B / OpenSandbox / microsandbox / K8s Agent Sandbox',
    defaultState: {
      frameworkId: normalizedFrameworks.some((f) => f.id === 'e2b')
        ? 'e2b'
        : normalizedFrameworks[0]?.id ?? 'firecracker',
      topicId: 'isolation',
      implKey: 'isolation',
      deepDiveImplKey: 'isolation',
      taskIds: ['untrusted-code'],
      compareIds: ['e2b', 'opensandbox', 'microsandbox'].filter((id) =>
        normalizedFrameworks.some((f) => f.id === id)
      ),
      scenarioId: scenarios[0]?.id ?? '',
    },
    frameworks: normalizedFrameworks,
    tasks: tasks.map((t) => ({
      id: t.id,
      label: t.label,
      shortDesc: t.shortDesc,
      keyRequirements: t.keyRequirements,
      evaluations: t.evaluations,
    })),
    topics: normalizedTopics,
    benchmarkTable: {
      title: '主流沙箱隔离技术底座横向基准（MicroVM / 用户态内核 / OS 原生 / Wasm）',
      badge: '6 大隔离底座能力矩阵',
      topicId: 'isolation',
      columns: ['隔离边界与攻击面', '冷启延迟与内存底噪', '快照与写时复制 (CoW)', '系统调用与设备透传'],
      rows: substrateBenchmarks.map((b) => ({
        id: b.id,
        name: b.name,
        category: b.category,
        cells: [b.isolationBoundary, b.coldStartAndMem, b.snapshotAndCow, b.syscallAndDevice],
        representativeLabel: '代表：',
        representativeText: b.representativeSystems,
        idealScenario: b.idealScenario,
        limitations: b.limitations,
      })),
    },
    implTabs: normalizedImplTabs,
    sideBySideSchema: [
      { key: 'paradigm', dimension: '核心架构范式' },
      { key: 'kernelIsolation', dimension: '内核与硬件隔离边界' },
      { key: 'coldStartAndSnapshot', dimension: '冷启动与 UFFD/WarmPool 快照' },
      { key: 'filesystemAndPersistence', dimension: '文件系统 CoW 与卷持久' },
      { key: 'networkEgressAndVault', dimension: '出站控制与凭据保险库' },
      { key: 'guestDaemonAndProtocol', dimension: 'Guest 守护与执行协议' },
      { key: 'orchestrationAndPool', dimension: '编排池化与自动休眠' },
      { key: 'crossPlatformAndGpu', dimension: '跨平台 (macOS) 与 GPU 支持' },
      { key: 'deploymentFootprint', dimension: '部署与基础设施代价' },
      { key: 'ecosystem', dimension: '生态成熟度' },
      { key: 'dx', dimension: '开发体验 (DX)' },
    ],
    scenarios,
    trends,
    supplements: supplements.map((s) => ({
      ...s,
      links: getSandboxSupplementLinks(s.name),
    })),
  };
}

function renderSsrTrackBody(bundle: OfflineTrackBundle): string {
  const st = bundle.defaultState;
  const activeFw = bundle.frameworks.find((f) => f.id === st.frameworkId) ?? bundle.frameworks[0];
  const activeTopic = bundle.topics.find((t) => t.id === st.topicId) ?? bundle.topics[0];
  const activeScenario = bundle.scenarios.find((s) => s.id === st.scenarioId) ?? bundle.scenarios[0];

  const quadrantNodesHtml = bundle.frameworks
    .map((fw) => {
      const cx = (56 + (fw.paradigmAxisX / 100) * 368).toFixed(1);
      const cy = (246 - (fw.paradigmAxisY / 100) * 212).toFixed(1);
      const isSelected = fw.id === activeFw.id;
      const isCampOne = fw.category === bundle.quadrantCampOneKey;
      const fill = isSelected ? '#1E3A8A' : isCampOne ? '#9A3412' : '#14532D';
      const labelAlignRight = fw.id === 'openviking' || fw.paradigmAxisX > 72;
      const textX = labelAlignRight ? Number(cx) - 10 : Number(cx) + 10;
      const anchor = labelAlignRight ? 'end' : 'start';
      return `
        <g class="quadrant-node" data-fw-id="${escapeHtml(fw.id)}">
          ${isSelected ? `<circle cx="${cx}" cy="${cy}" r="13" fill="none" stroke="#1E3A8A" stroke-width="1.5" opacity="0.45" />` : ''}
          <circle cx="${cx}" cy="${cy}" r="${isSelected ? '7.5' : '6'}" fill="${fill}" stroke="#FFFFFF" stroke-width="1.5" />
          <text x="${textX}" y="${Number(cy) + 4}" text-anchor="${anchor}" font-size="11" font-weight="${isSelected ? '700' : '500'}" fill="${isSelected ? '#1E3A8A' : '#1C1917'}">${escapeHtml(fw.shortName)}</text>
        </g>`;
    })
    .join('');

  const overviewMatrixCols = bundle.matrixViews[0];
  const matrixRowsHtml = bundle.frameworks
    .map((fw) => {
      const v = fw.matrixViews[overviewMatrixCols.key];
      return `
        <tr>
          <td>
            <div class="fw-link-row">
              <a class="ext-link fw-name" href="${escapeHtml(fw.repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(fw.shortName)} ↗</a>
            </div>
            <div class="sub-meta">${escapeHtml(v.primaryCol?.sub ?? '')}</div>
            <div class="sub-link"><a class="ext-link" href="${escapeHtml(fw.docsUrl)}" target="_blank" rel="noopener noreferrer">官方文档 ↗</a></div>
          </td>
          ${v.cells
            .map(
              (c) => `
            <td>
              ${c.label ? `<div class="cell-level">${escapeHtml(c.label)}</div>` : ''}
              <div>${escapeHtml(c.text)}</div>
            </td>`
            )
            .join('')}
          <td class="num">
            <button type="button" class="btn-outline btn-xs" data-action="inspect-fw" data-fw-id="${escapeHtml(fw.id)}">剖析 ↗</button>
          </td>
        </tr>`;
    })
    .join('');

  const benchmarkHtml = `
    <div class="benchmark-box">
      <div class="benchmark-head">
        <h4>${escapeHtml(bundle.benchmarkTable.title)}</h4>
        <span class="muted">${escapeHtml(bundle.benchmarkTable.badge)}</span>
      </div>
      <div class="table-wrap">
        <table class="min-w-lg">
          <thead>
            <tr>
              <th style="width:176px">底座方案</th>
              ${bundle.benchmarkTable.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}
              <th>代表项目与适用边界</th>
            </tr>
          </thead>
          <tbody>
            ${bundle.benchmarkTable.rows
              .map(
                (r) => `
              <tr>
                <td class="cell-tint">
                  <strong>${escapeHtml(r.name)}</strong>
                  <div class="sub-lapis">${escapeHtml(r.category)}</div>
                </td>
                ${r.cells.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}
                <td>
                  <div><strong class="text-forest">${escapeHtml(r.representativeLabel)}</strong>${escapeHtml(r.representativeText)}</div>
                  <div class="mt-4px"><strong>定位：</strong>${escapeHtml(r.idealScenario)}</div>
                  <div class="mt-4px text-terracotta">局限：${escapeHtml(r.limitations)}</div>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>`;

  const deepDiveCardsHtml = bundle.frameworks
    .map((fw) => {
      const isSelected = fw.id === activeFw.id;
      const activeImpl = fw.codeImplementations.find((c) => c.subsystem === st.deepDiveImplKey) ?? fw.codeImplementations[0];
      return `
        <article class="card deep-dive-card" id="fw-${escapeHtml(fw.id)}" data-fw-id="${escapeHtml(fw.id)}" ${isSelected ? 'data-active="true"' : 'hidden'}>
          <div class="card-top">
            <div class="card-top-main">
              <div class="meta-line">
                <span>${escapeHtml(fw.categoryLabel)}</span>
                <span class="sep">·</span>
                <a class="ext-link mono" href="${escapeHtml(fw.repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(fw.repo)} ↗</a>
                ${fw.secondaryRepoUrl ? `<span class="sep">·</span><a class="ext-link mono" href="${escapeHtml(fw.secondaryRepoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(fw.secondaryRepoLabel ?? 'Archive')} ↗</a>` : ''}
                <span class="sep">·</span>
                <a class="ext-link forest-link" href="${escapeHtml(fw.docsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(fw.docsLabel)} ↗</a>
                <span class="sep">·</span>
                <span>${escapeHtml(fw.maintainer)}</span>
                <span class="sep">·</span>
                <span>${escapeHtml(fw.license)}</span>
                <span class="sep">·</span>
                <span class="mono">${escapeHtml(fw.starTier)}</span>
              </div>
              <h3 class="card-title">${escapeHtml(fw.name)}</h3>
              <p class="tagline">${escapeHtml(fw.tagline)}</p>
              <p class="arch-summary">${escapeHtml(fw.architectureSummary)}</p>
              <div class="profile-grid">
                ${fw.profileItems
                  .map(
                    (p) => `
                  <div>
                    <strong class="${p.accent === 'lapis' ? 'text-lapis' : p.accent === 'forest' ? 'text-forest' : ''}">${escapeHtml(p.label)}：</strong>
                    <span>${escapeHtml(p.value)}</span>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>
            <div class="score-panel">
              <div class="score-panel-title">${escapeHtml(bundle.section3ScoreTitle)}</div>
              <div class="score-list">
                ${fw.scoreItems
                  .map(
                    (s) => `
                  <div class="score-row">
                    <span class="score-label">${escapeHtml(s.label)}</span>
                    <div class="score-bar-track"><div class="score-bar-fill" style="width:${(s.value / 5) * 100}%"></div></div>
                    <span class="score-val mono">${s.value}/5</span>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>
          </div>

          ${fw.diagramSvg}

          <div class="deep-dive-grid">
            <div class="deep-dive-left">
              <h4>系统运行时分层架构</h4>
              <ol class="layer-list">
                ${fw.architectureLayers
                  .map(
                    (layer, i) => `
                  <li><span class="layer-idx mono">0${i + 1}.</span><span>${escapeHtml(layer)}</span></li>`
                  )
                  .join('')}
              </ol>
              <div class="snippet-block">
                <div class="snippet-title">${escapeHtml(fw.codeSnippetTitle)}</div>
                <pre><code>${escapeHtml(fw.codeSnippet)}</code></pre>
              </div>
            </div>
            <div class="deep-dive-right">
              <h4>${escapeHtml(bundle.section3SubsystemsHeading)}</h4>
              <div class="detail-stack">
                ${fw.functionalDetailCards
                  .map(
                    (d) => `
                  <div class="detail-item">
                    <div class="detail-item-head">
                      <strong>${escapeHtml(d.title)}</strong>
                      <span class="${d.highlight ? 'text-lapis' : 'muted'}">${escapeHtml(d.level)}</span>
                    </div>
                    <p>${escapeHtml(d.text)}</p>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <div class="code-sub-section">
            <div class="code-sub-head">
              <h4>对应子系统源码级实现剖析（${escapeHtml(fw.shortName)}）</h4>
              <p class="muted">切换下方六大子系统，查看真实 GitHub 仓库文件路径、关键类/函数符号及底层代码摘录。</p>
            </div>
            <div class="tab-pills">
              ${fw.codeImplementations
                .map(
                  (c) => `
                <button type="button" class="tab-btn ${c.subsystem === activeImpl?.subsystem ? 'active' : ''}" data-action="set-dd-impl" data-sub="${escapeHtml(c.subsystem)}">${escapeHtml(c.subsystemLabel)}</button>`
                )
                .join('')}
            </div>
            ${activeImpl ? `<div class="impl-detail-card">
              <div class="impl-meta">
                <div>
                  <div class="impl-meta-label">核心源码模块路径（点击直达仓库源码）</div>
                  <div class="impl-links">${renderLinksInlineHtml(activeImpl.sourceLinks)}</div>
                </div>
                <div class="impl-meta-row">
                  <div class="impl-meta-label">关键类 / 函数 / 类型符号</div>
                  <div class="mono impl-symbols">${escapeHtml(activeImpl.coreSymbols)}</div>
                </div>
                <div class="impl-meta-row">
                  <div class="impl-meta-label">底层实现机理拆解</div>
                  <p>${escapeHtml(activeImpl.mechanism)}</p>
                </div>
              </div>
              <div class="impl-code-col">
                <div class="impl-meta-label">${escapeHtml(activeImpl.subsystemLabel)} · 核心控制流代码片段</div>
                <pre><code>${escapeHtml(activeImpl.codeExcerpt)}</code></pre>
              </div>
            </div>` : ''}
          </div>

          <div class="dx-grid">
            <div>
              <h4 class="text-forest">开发体验亮点与核心优势</h4>
              <ul class="dx-list">
                ${fw.dxHighlights.map((item) => `<li><span class="mono text-forest">+</span><span>${escapeHtml(item)}</span></li>`).join('')}
              </ul>
              <h5>最佳适用场景</h5>
              <ul class="plain-list">
                ${fw.bestFor.map((item) => `<li>· ${escapeHtml(item)}</li>`).join('')}
              </ul>
            </div>
            <div>
              <h4 class="text-terracotta">已知工程痛点与选型慎用场景</h4>
              <ul class="dx-list">
                ${fw.knownFrictions.map((item) => `<li><span class="mono text-terracotta">-</span><span>${escapeHtml(item)}</span></li>`).join('')}
              </ul>
              <div class="risk-note"><strong>生产落地风险提示：</strong>${escapeHtml(fw.productionRisk)}</div>
              <h5>不建议选用的情况</h5>
              <ul class="plain-list">
                ${fw.avoidWhen.map((item) => `<li>· ${escapeHtml(item)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </article>`;
    })
    .join('');

  const sbsChosen = st.compareIds
    .map((id) => bundle.frameworks.find((f) => f.id === id))
    .filter((f): f is NormalizedFramework => Boolean(f));

  const sbsTableHtml = `
    <div class="table-wrap card-table">
      <table class="min-w-md">
        <thead>
          <tr>
            <th style="width:176px">对比维度</th>
            ${sbsChosen.map((f) => `<th>${escapeHtml(f.shortName)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${bundle.sideBySideSchema
            .map(
              (row) => `
            <tr>
              <td class="cell-tint"><strong>${escapeHtml(row.dimension)}</strong></td>
              ${sbsChosen
                .map((fw) => {
                  const cell = fw.sideBySideValues[row.key] ?? { text: '' };
                  return `<td><div>${escapeHtml(cell.text)}</div>${typeof cell.score === 'number' ? `<div class="sbs-score mono">评估刻度：${cell.score} / 5</div>` : ''}</td>`;
                })
                .join('')}
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>`;

  const primaryScFw = bundle.frameworks.find((f) => f.id === activeScenario?.primaryId);
  const runnerScFw = bundle.frameworks.find((f) => f.id === activeScenario?.runnerUpId);

  return `
    <section id="overview" class="section-block border-b">
      <div class="container-main">
        <div class="hero-grid">
          <div class="hero-left">
            <div>
              <div class="hero-meta">
                <span>${escapeHtml(bundle.dateLabel)}</span>
                <span class="sep">·</span>
                <span>${escapeHtml(bundle.heroBadgeCategory)}</span>
                <span class="sep">·</span>
                <span>${escapeHtml(bundle.heroBadgeItems)}</span>
              </div>
              <h1 class="hero-title">${escapeHtml(bundle.heroTitle)}</h1>
              <p class="hero-intro">${bundle.heroIntroHtml}</p>
            </div>
            <div class="camps-grid">
              ${bundle.camps
                .map(
                  (c) => `
                <div>
                  <h2 class="camp-title">${escapeHtml(c.title)}</h2>
                  <p class="camp-desc">${escapeHtml(c.desc)}</p>
                </div>`
                )
                .join('')}
            </div>
          </div>
          <div class="quadrant-card">
            <div class="quadrant-head">
              <h2>${escapeHtml(bundle.quadrantTitle)}</h2>
              <p>${escapeHtml(bundle.quadrantSubtitle)}</p>
            </div>
            <div class="quadrant-svg-wrap">
              <svg viewBox="0 0 460 300" class="quadrant-svg" role="img" aria-label="${escapeHtml(bundle.quadrantTitle)}">
                <rect x="44" y="16" width="396" height="244" fill="#FBF9F5" stroke="#E5DFD3" stroke-width="1" />
                <line x1="242" y1="16" x2="242" y2="260" stroke="#D6CEBE" stroke-dasharray="3 3" />
                <line x1="44" y1="138" x2="440" y2="138" stroke="#D6CEBE" stroke-dasharray="3 3" />
                <text x="54" y="30" font-size="10" fill="#78716C">${escapeHtml(bundle.quadrantCornerTopLeft)}</text>
                <text x="430" y="30" text-anchor="end" font-size="10" fill="#78716C">${escapeHtml(bundle.quadrantCornerTopRight)}</text>
                <text x="54" y="252" font-size="10" fill="#78716C">${escapeHtml(bundle.quadrantCornerBottomLeft)}</text>
                <text x="430" y="252" text-anchor="end" font-size="10" fill="#78716C">${escapeHtml(bundle.quadrantCornerBottomRight)}</text>
                <text x="242" y="284" text-anchor="middle" font-size="11" fill="#57534E">${escapeHtml(bundle.quadrantAxisX)}</text>
                <text x="16" y="138" text-anchor="middle" font-size="11" fill="#57534E" transform="rotate(-90 16 138)">${escapeHtml(bundle.quadrantAxisY)}</text>
                ${quadrantNodesHtml}
              </svg>
            </div>
            <div class="quadrant-foot">
              <span>${escapeHtml(bundle.quadrantLegendOne)}</span>
              <span>${escapeHtml(bundle.quadrantLegendTwo)}</span>
              <span>点击节点跳转至深度剖析</span>
            </div>
          </div>
        </div>
        <div class="kpi-grid">
          ${bundle.kpis
            .map(
              (k) => `
            <div class="kpi-card">
              <div class="kpi-label">${escapeHtml(k.label)}</div>
              <div class="kpi-value mono">${escapeHtml(k.value)}</div>
              <div class="kpi-sub">${escapeHtml(k.sub)}</div>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section id="matrix" class="section-block border-b">
      <div class="container-wide">
        <div class="section-head-row">
          <div>
            <h2>${escapeHtml(bundle.section1Title)}</h2>
            <p class="section-sub">${escapeHtml(bundle.section1Subtitle)}</p>
          </div>
          <div class="segmented-bar" role="tablist" aria-label="对比表格视图切换">
            ${bundle.matrixViews
              .map(
                (v, idx) => `
              <button type="button" class="seg-btn ${idx === 0 ? 'active' : ''}" data-action="set-view" data-view="${escapeHtml(v.key)}">${escapeHtml(v.label)}</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="matrix-layout">
          <div class="matrix-main">
            <div class="toolbar-card">
              <div class="segmented-bar-muted">
                ${bundle.campFilters
                  .map(
                    (c, idx) => `
                  <button type="button" class="seg-btn ${idx === 0 ? 'active' : ''}" data-action="set-camp" data-camp="${escapeHtml(c.key)}">${escapeHtml(c.label)}</button>`
                  )
                  .join('')}
              </div>
              <div class="toolbar-right">
                <div class="search-wrap">
                  <span class="search-icon" aria-hidden="true">⌕</span>
                  <input id="offline-search" type="search" value="" placeholder="${escapeHtml(bundle.searchPlaceholder)}" aria-label="${escapeHtml(bundle.searchPlaceholder)}" />
                </div>
                <div class="sort-wrap">
                  <label for="offline-sort">排序：</label>
                  <select id="offline-sort">
                    <option value="default">调研默认顺序</option>
                    <option value="taskFit">按工作负载契合度</option>
                    <option value="stars">按 GitHub 社区热度</option>
                    <option value="retrieval">${escapeHtml(bundle.sortRetrievalLabel)}</option>
                    <option value="dx">按开发体验 (DX)</option>
                  </select>
                </div>
              </div>
            </div>

            <div id="compat-banner"></div>
            <div id="matrix-table-host">
              <div class="table-wrap card-table">
                <table class="min-w-md table-fixed">
                  <thead>
                    <tr>
                      <th style="width:${escapeHtml(overviewMatrixCols.firstColWidth)}">${escapeHtml(overviewMatrixCols.firstColTitle)}</th>
                      ${overviewMatrixCols.columns.map((col) => `<th style="width:${escapeHtml(col.width)}">${escapeHtml(col.title)}</th>`).join('')}
                      <th style="width:9%;text-align:right">详情</th>
                    </tr>
                  </thead>
                  <tbody>${matrixRowsHtml}</tbody>
                </table>
              </div>
            </div>
          </div>

          <aside id="compat-dashboard" class="compat-aside" aria-label="负载兼容性仪表盘">
            <div class="compat-head">
              <div>
                <h3>负载兼容性仪表盘</h3>
                <p>${escapeHtml(bundle.compatSubtitle)}</p>
              </div>
            </div>
            <div class="compat-tasks">
              ${bundle.tasks
                .map(
                  (t) => `
                <label class="task-check ${st.taskIds.includes(t.id) ? 'checked' : ''}" title="${escapeHtml(t.shortDesc)}">
                  <input type="checkbox" data-action="toggle-task" data-task-id="${escapeHtml(t.id)}" ${st.taskIds.includes(t.id) ? 'checked' : ''} />
                  <span class="task-text">
                    <span class="task-title">${escapeHtml(t.label)}</span>
                    <span class="task-req">${escapeHtml(t.keyRequirements)}</span>
                  </span>
                </label>`
                )
                .join('')}
            </div>
            <div id="compat-results" class="compat-results-wrap"></div>
          </aside>
        </div>
      </div>
    </section>

    <section id="functional-subsystems" class="section-block section-tinted border-b">
      <div class="container-main">
        <div class="section-head-row">
          <div>
            <h2>${escapeHtml(bundle.section2Title)}</h2>
            <p class="section-sub">${escapeHtml(bundle.section2Subtitle)}</p>
          </div>
          <div class="section2-controls">
            <div class="segmented-bar" role="tablist">
              <button type="button" class="seg-btn-lapis active" data-action="set-s2-mode" data-mode="functional">${escapeHtml(bundle.section2FunctionalTabLabel)}</button>
              <button type="button" class="seg-btn-lapis" data-action="set-s2-mode" data-mode="code">源码实现对照</button>
            </div>
            <button type="button" class="btn-outline" data-action="toggle-expand-s2">展开全部专题</button>
          </div>
        </div>

        <div id="s2-subtabs" class="tab-pills mt-20">
          ${bundle.topics
            .map(
              (t) => `
            <button type="button" class="tab-btn ${t.id === activeTopic.id ? 'active' : ''}" data-action="set-topic" data-topic-id="${escapeHtml(t.id)}">${escapeHtml(t.shortTitle)}</button>`
            )
            .join('')}
        </div>

        <div id="s2-content-host">
          <div class="panel-card mt-16">
            <div class="panel-head">
              <h3>${escapeHtml(activeTopic.title)}</h3>
              <p class="muted">${escapeHtml(activeTopic.subtitle)}</p>
              <div class="takeaway-box"><strong class="text-lapis">核心工程结论：</strong>${escapeHtml(activeTopic.engineeringTakeaway)}</div>
            </div>
            ${activeTopic.diagramSvg}
            ${activeTopic.id === bundle.benchmarkTable.topicId ? benchmarkHtml : ''}
            <div class="table-wrap mt-16">
              <table class="min-w-lg">
                <thead>
                  <tr>
                    <th style="width:130px">${escapeHtml(bundle.section2ImplEntityLabel)}</th>
                    ${activeTopic.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}
                    <th style="width:76px;text-align:right">详情</th>
                  </tr>
                </thead>
                <tbody>
                  ${activeTopic.rows
                    .map(
                      (r) => `
                    <tr>
                      <td class="cell-tint"><a class="ext-link" href="${escapeHtml(r.repoUrl)}" target="_blank" rel="noopener noreferrer"><strong>${escapeHtml(r.frameworkName)} ↗</strong></a></td>
                      ${r.cells.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}
                      <td class="num"><button type="button" class="btn-outline btn-xs" data-action="inspect-fw-sub" data-fw-id="${escapeHtml(r.frameworkId)}" data-sub="${escapeHtml(activeTopic.mappedImplKey)}">源码 ↗</button></td>
                    </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="deep-dive" class="section-block border-b">
      <div class="container-main">
        <div class="section-head-row">
          <div>
            <h2>${escapeHtml(bundle.section3Title)}</h2>
            <p class="section-sub">${escapeHtml(bundle.section3Subtitle)}</p>
          </div>
          <button type="button" class="btn-outline" data-action="toggle-expand-s3">展开全部 8 款剖析</button>
        </div>

        <div id="s3-fw-tabs" class="tab-pills border-b-tabs mt-20">
          ${bundle.frameworks
            .map(
              (fw) => `
            <button type="button" class="tab-btn ${fw.id === activeFw.id ? 'active' : ''}" data-action="set-fw" data-fw-id="${escapeHtml(fw.id)}">${escapeHtml(fw.shortName)}</button>`
            )
            .join('')}
        </div>

        <div id="s3-cards-host">${deepDiveCardsHtml}</div>

        <div id="side-by-side" class="mt-40">
          <div class="section-head-row">
            <div>
              <h3 class="sbs-title">${escapeHtml(bundle.sideBySideTitle)}</h3>
              <p class="section-sub-xs">${escapeHtml(bundle.sideBySideSubtitle)}</p>
            </div>
            <div id="sbs-selector-group" class="sbs-chips">
              ${bundle.frameworks
                .map(
                  (fw) => `
                <button type="button" class="chip-btn ${st.compareIds.includes(fw.id) ? 'active' : ''}" data-action="toggle-compare" data-fw-id="${escapeHtml(fw.id)}">${escapeHtml(fw.shortName)}</button>`
                )
                .join('')}
            </div>
          </div>
          <div id="sbs-table-host" class="mt-16">${sbsTableHtml}</div>
        </div>
      </div>
    </section>

    <section id="scenarios" class="section-block border-b">
      <div class="container-main">
        <div>
          <h2>${escapeHtml(bundle.section4Title)}</h2>
          <p class="section-sub">${escapeHtml(bundle.section4Subtitle)}</p>
        </div>
        <div id="scenarios-interactive" class="scenario-grid mt-20">
          <div class="scenario-list" role="listbox">
            ${bundle.scenarios
              .map(
                (sc) => `
              <button type="button" class="scenario-opt ${sc.id === activeScenario?.id ? 'active' : ''}" data-action="set-scenario" data-scenario-id="${escapeHtml(sc.id)}">
                <div class="scenario-opt-title">${escapeHtml(sc.title)}</div>
                <div class="scenario-opt-ctx">${escapeHtml(sc.context)}</div>
              </button>`
              )
              .join('')}
          </div>
          ${activeScenario ? `<div id="scenario-detail-card" class="panel-card">
            <div class="muted">当前场景选型结论</div>
            <h3 class="scenario-detail-title">${escapeHtml(activeScenario.title)}</h3>
            <p class="scenario-detail-ctx">${escapeHtml(activeScenario.context)}</p>
            <div class="recommended-banner"><strong class="text-forest">${escapeHtml(bundle.scenarioRecommendedLabel)}</strong><span>${escapeHtml(activeScenario.recommendedStorage)}</span></div>
            <div class="rec-pair-grid">
              <div class="rec-card rec-primary">
                <div class="muted">${escapeHtml(bundle.scenarioPrimaryLabel)}</div>
                <div class="rec-card-head">
                  <strong class="text-lapis rec-name">${escapeHtml(primaryScFw?.name ?? activeScenario.primaryId)}</strong>
                  <div class="rec-actions">
                    ${primaryScFw ? `<a class="ext-link" href="${escapeHtml(primaryScFw.repoUrl)}" target="_blank" rel="noopener noreferrer">仓库 ↗</a>` : ''}
                    <button type="button" class="link-btn text-lapis" data-action="inspect-fw" data-fw-id="${escapeHtml(activeScenario.primaryId)}">查看剖析</button>
                  </div>
                </div>
                <div class="muted mt-4px">${escapeHtml(primaryScFw?.paradigm ?? '')}</div>
              </div>
              <div class="rec-card">
                <div class="muted">备选替代方案</div>
                <div class="rec-card-head">
                  <strong class="rec-name">${escapeHtml(runnerScFw?.name ?? activeScenario.runnerUpId)}</strong>
                  <div class="rec-actions">
                    ${runnerScFw ? `<a class="ext-link" href="${escapeHtml(runnerScFw.repoUrl)}" target="_blank" rel="noopener noreferrer">仓库 ↗</a>` : ''}
                    <button type="button" class="link-btn" data-action="inspect-fw" data-fw-id="${escapeHtml(activeScenario.runnerUpId)}">查看剖析</button>
                  </div>
                </div>
                <div class="muted mt-4px">${escapeHtml(runnerScFw?.paradigm ?? '')}</div>
              </div>
            </div>
            <div class="scenario-rationale">
              <div><strong>架构决策依据</strong><p>${escapeHtml(activeScenario.rationale)}</p></div>
              <div><strong>核心约束要素</strong><p class="muted">${escapeHtml(activeScenario.keyConstraints.join(' · '))}</p></div>
              <div class="pitfall-box"><strong class="text-terracotta">落地避坑提示</strong><p>${escapeHtml(activeScenario.pitfallToAvoid)}</p></div>
            </div>
          </div>` : ''}
        </div>

        <div class="table-wrap card-table mt-32">
          <table class="min-w-lg">
            <thead>
              <tr>
                <th style="min-width:170px">业务与技术约束场景</th>
                <th style="min-width:105px;white-space:nowrap">${escapeHtml(bundle.scenarioTableCols.primary)}</th>
                <th style="min-width:105px;white-space:nowrap">备选方案</th>
                <th style="min-width:160px">${escapeHtml(bundle.scenarioTableCols.storage)}</th>
                <th>核心选型理由</th>
                <th>生产落地避坑防线</th>
              </tr>
            </thead>
            <tbody>
              ${bundle.scenarios
                .map((sc) => {
                  const p = bundle.frameworks.find((f) => f.id === sc.primaryId);
                  const r = bundle.frameworks.find((f) => f.id === sc.runnerUpId);
                  return `
                    <tr>
                      <td><strong>${escapeHtml(sc.title)}</strong></td>
                      <td class="text-lapis" style="white-space:nowrap"><strong>${escapeHtml(p?.shortName ?? sc.primaryId)}</strong></td>
                      <td style="white-space:nowrap">${escapeHtml(r?.shortName ?? sc.runnerUpId)}</td>
                      <td class="text-forest">${escapeHtml(sc.recommendedStorage)}</td>
                      <td>${escapeHtml(sc.rationale)}</td>
                      <td class="text-terracotta">${escapeHtml(sc.pitfallToAvoid)}</td>
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section id="trends" class="section-block">
      <div class="container-main">
        <div>
          <h2>${escapeHtml(bundle.section5Title)}</h2>
          <p class="section-sub">${escapeHtml(bundle.section5Subtitle)}</p>
        </div>
        <div class="trends-grid mt-20">
          ${bundle.trends
            .map(
              (tr) => `
            <article class="trend-card">
              <div class="trend-idx mono">${escapeHtml(tr.index)}. 架构演进共识</div>
              <h3>${escapeHtml(tr.title)}</h3>
              <p>${escapeHtml(tr.summary)}</p>
              <div class="trend-evidence">工程佐证：${escapeHtml(tr.evidence)}</div>
            </article>`
            )
            .join('')}
        </div>

        <div id="ecosystem-supplements" class="mt-32">
          <h3 class="sbs-title">周边关联生态与核心组件参考坐标</h3>
          <div class="table-wrap card-table mt-16">
            <table class="min-w-md">
              <thead>
                <tr>
                  <th>${escapeHtml(bundle.supplementsEntityLabel)}</th>
                  <th>所属生态</th>
                  <th>核心定位</th>
                  <th>${escapeHtml(bundle.supplementsDiffLabel)}</th>
                </tr>
              </thead>
              <tbody>
                ${bundle.supplements
                  .map(
                    (s) => `
                  <tr>
                    <td>
                      <strong>${escapeHtml(s.name)}</strong>
                      ${s.links.length > 0 ? `<div class="mt-4px">${renderLinksInlineHtml(s.links)}</div>` : ''}
                    </td>
                    <td class="muted">${escapeHtml(s.owner)}</td>
                    <td>${escapeHtml(s.positioning)}</td>
                    <td>${escapeHtml(s.keyDifference)}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderSidebarNavHtml(bundle: OfflineTrackBundle): string {
  const activeFw = bundle.defaultState.frameworkId;
  return `
    <div class="sidebar-top">
      <div class="sidebar-title">${escapeHtml(bundle.label)} · 章节索引</div>
      <p class="sidebar-sub">跟随阅读进度自动高亮，点击快速跳转对应章节</p>
    </div>
    <nav aria-label="章节目录" class="sidebar-nav">
      ${bundle.chapters
        .map(
          (c, idx) => `
        <a href="#${escapeHtml(c.id)}" class="chap-link ${c.isSubItem ? 'is-sub' : ''} ${idx === 0 ? 'active' : ''}" data-chap-id="${escapeHtml(c.id)}">
          <div class="chap-row">
            <span class="chap-num mono">${c.number ? escapeHtml(c.number) : '↳'}</span>
            <span class="chap-title">${escapeHtml(c.title)}</span>
          </div>
          <div class="chap-sub">${escapeHtml(c.subtitle)}</div>
        </a>`
        )
        .join('')}
    </nav>
    <div class="sidebar-quick">
      <div class="quick-heading">${escapeHtml(bundle.sidebarHeading)}</div>
      <div class="quick-grid">
        ${bundle.frameworks
          .map(
            (fw) => `
          <button type="button" class="quick-btn ${fw.id === activeFw ? 'active' : ''}" data-action="inspect-fw" data-fw-id="${escapeHtml(fw.id)}" title="跳转剖析 ${escapeHtml(fw.shortName)}">${escapeHtml(fw.shortName)}</button>`
          )
          .join('')}
      </div>
    </div>`;
}

const OFFLINE_CSS = `
:root {
  --bg-paper: #FBF9F5;
  --bg-rail: #F6F2EA;
  --bg-muted: #F3EFE7;
  --bg-card: #FFFFFF;
  --border: #E5DFD3;
  --border-strong: #D6CEBE;
  --ink: #1C1917;
  --ink-2: #44403C;
  --ink-muted: #57534E;
  --ink-faint: #78716C;
  --lapis: #1E3A8A;
  --lapis-hover: #172554;
  --terracotta: #9A3412;
  --forest: #14532D;
  --font-serif: Georgia, 'Songti SC', 'Noto Serif SC', serif;
  --font-sans: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', system-ui, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; background: var(--bg-paper); color: var(--ink); font-family: var(--font-sans); }
body { margin: 0; line-height: 1.65; background: var(--bg-paper); color: var(--ink); -webkit-font-smoothing: antialiased; }
h1, h2, h3, .serif { font-family: var(--font-serif); margin: 0; color: var(--ink); }
.mono { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
.sep { color: #A8A29E; }
.muted { color: var(--ink-muted); font-size: 12px; }
.text-lapis { color: var(--lapis); }
.text-forest { color: var(--forest); }
.text-terracotta { color: var(--terracotta); }
.mt-4px { margin-top: 4px; }
.mt-16 { margin-top: 16px; }
.mt-20 { margin-top: 20px; }
.mt-32 { margin-top: 32px; }
.mt-40 { margin-top: 40px; }
a { color: inherit; }
.ext-link { color: var(--lapis); text-decoration: none; }
.ext-link:hover { text-decoration: underline; text-underline-offset: 3px; }
.forest-link { color: var(--forest); font-weight: 500; }
.link-btn { background: none; border: none; padding: 0; font-size: 12px; font-weight: 500; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; color: var(--ink-2); }
.link-btn.text-lapis { color: var(--lapis); }

/* Header */
.site-header { position: sticky; top: 0; z-index: 30; background: rgba(251, 249, 245, 0.96); border-bottom: 1px solid var(--border); backdrop-filter: blur(6px); }
.header-inner { max-width: 1640px; margin: 0 auto; padding: 10px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.header-left { display: flex; align-items: center; gap: 16px; min-width: 0; }
.brand { font-family: var(--font-serif); font-size: 18px; font-weight: 600; text-decoration: none; white-space: nowrap; color: var(--ink); }
.track-tabs { display: inline-flex; align-items: center; background: var(--bg-muted); border: 1px solid var(--border-strong); border-radius: 6px; padding: 2px; }
.track-tab { border: none; background: transparent; color: var(--ink-muted); font-size: 12px; font-weight: 600; padding: 6px 11px; border-radius: 4px; cursor: pointer; white-space: nowrap; }
.track-tab:hover { color: var(--ink); }
.track-tab.active { background: var(--lapis); color: var(--bg-paper); }
.top-nav { display: flex; align-items: center; gap: 20px; font-size: 14px; font-weight: 500; color: var(--ink-muted); }
.top-nav a { text-decoration: none; white-space: nowrap; }
.top-nav a:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 4px; }
.header-actions { display: flex; align-items: center; gap: 10px; }
.offline-note { font-size: 11px; color: var(--ink-muted); background: var(--bg-muted); border: 1px solid var(--border); border-radius: 4px; padding: 4px 8px; white-space: nowrap; }
.btn-primary { display: inline-flex; align-items: center; gap: 6px; border: none; background: var(--lapis); color: var(--bg-paper); font-size: 12px; font-weight: 600; padding: 8px 14px; border-radius: 6px; cursor: pointer; white-space: nowrap; }
.btn-primary:hover { background: var(--lapis-hover); }
.btn-outline { display: inline-flex; align-items: center; gap: 4px; border: 1px solid var(--border-strong); background: var(--bg-card); color: var(--ink); font-size: 12px; font-weight: 500; padding: 6px 12px; border-radius: 6px; cursor: pointer; white-space: nowrap; }
.btn-outline:hover { background: var(--bg-paper); border-color: var(--lapis); color: var(--lapis); }
.btn-outline.active { background: var(--lapis); border-color: var(--lapis); color: var(--bg-paper); }
.btn-xs { padding: 4px 8px; font-size: 11px; border-color: var(--border); color: var(--lapis); }
.btn-xs:hover { background: var(--lapis); color: #FFFFFF; }
.mobile-track-tabs { display: none; width: 100%; background: var(--bg-muted); border: 1px solid var(--border-strong); border-radius: 6px; padding: 2px; }
.mobile-track-tabs .track-tab { flex: 1; text-align: center; padding: 6px 4px; font-size: 11.5px; }

/* Mobile Chapter Bar */
.mobile-chap-bar { display: none; border-top: 1px solid var(--border); background: rgba(246, 242, 234, 0.92); padding: 6px 16px; }
.mobile-chap-toggle { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px; border: none; background: transparent; padding: 4px 6px; font-size: 12px; cursor: pointer; color: var(--ink); }
.mobile-chap-drawer { margin-top: 8px; max-height: 60vh; overflow-y: auto; background: var(--bg-card); border: 1px solid var(--border); border-radius: 6px; padding: 10px; }
.mobile-chap-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.mobile-chap-grid a { display: block; padding: 6px 8px; border-radius: 4px; font-size: 12px; text-decoration: none; color: var(--ink-2); }
.mobile-chap-grid a.active { background: rgba(30, 58, 138, 0.1); color: var(--lapis); font-weight: 600; }

/* Shell Layout */
.app-shell { max-width: 1640px; margin: 0 auto; display: flex; align-items: flex-start; }
.sidebar-rail { width: 244px; flex-shrink: 0; position: sticky; top: 56px; max-height: calc(100vh - 56px); overflow-y: auto; border-right: 1px solid var(--border); background: rgba(246, 242, 234, 0.78); padding: 20px 14px; }
.sidebar-top { border-bottom: 1px solid var(--border); padding-bottom: 12px; }
.sidebar-title { font-size: 11.5px; font-weight: 600; color: var(--lapis); }
.sidebar-sub { margin: 4px 0 0; font-size: 11px; line-height: 1.4; color: var(--ink-faint); }
.sidebar-nav { margin-top: 12px; display: flex; flex-direction: column; gap: 4px; }
.chap-link { display: block; text-decoration: none; border-left: 2px solid transparent; border-radius: 6px; padding: 8px 8px 8px 10px; color: var(--ink-2); }
.chap-link.is-sub { margin-left: 12px; padding: 6px 8px 6px 10px; }
.chap-link:hover { background: rgba(255, 255, 255, 0.75); border-left-color: var(--border-strong); color: var(--ink); }
.chap-link.active { background: var(--bg-card); border-left-color: var(--lapis); color: var(--lapis); }
.chap-row { display: flex; align-items: baseline; gap: 6px; }
.chap-num { font-size: 11px; font-weight: 600; color: var(--ink-faint); flex-shrink: 0; }
.chap-link.active .chap-num { color: var(--lapis); }
.chap-title { font-size: 12.5px; font-weight: 600; line-height: 1.35; }
.chap-link.is-sub .chap-title { font-size: 12px; font-weight: 500; }
.chap-sub { margin-top: 2px; padding-left: 20px; font-size: 10.5px; color: var(--ink-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.chap-link.is-sub .chap-sub { padding-left: 14px; }
.sidebar-quick { margin-top: 16px; border-top: 1px solid var(--border); padding-top: 14px; }
.quick-heading { font-size: 11px; font-weight: 600; color: var(--ink-muted); margin-bottom: 8px; }
.quick-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.quick-btn { border: 1px solid var(--border); background: var(--bg-card); color: var(--ink-2); font-size: 11px; font-weight: 500; padding: 6px 8px; border-radius: 4px; text-align: left; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.quick-btn:hover { border-color: var(--lapis); color: var(--ink); }
.quick-btn.active { background: var(--lapis); border-color: var(--lapis); color: var(--bg-paper); }

.main-col { flex: 1; min-width: 0; max-width: 100%; }
.section-block { padding: 48px 0; }
.border-b { border-bottom: 1px solid var(--border); }
.section-tinted { background: rgba(243, 239, 231, 0.45); }
.container-main { max-width: 1240px; margin: 0 auto; padding: 0 24px; min-width: 0; }
.container-wide { max-width: 1400px; margin: 0 auto; padding: 0 24px; min-width: 0; }
h2 { font-size: 28px; font-weight: 600; line-height: 1.25; }
.section-sub { margin: 8px 0 0; max-width: 74ch; font-size: 14px; color: var(--ink-muted); line-height: 1.6; }
.section-sub-xs { margin: 4px 0 0; font-size: 12px; color: var(--ink-muted); }
.section-head-row { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; min-width: 0; }
.section-head-row > * { min-width: 0; max-width: 100%; }
.section2-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; max-width: 100%; }

/* Hero */
.hero-grid { display: grid; grid-template-columns: 7fr 5fr; gap: 36px; align-items: stretch; }
.hero-grid > * { min-width: 0; }
.hero-left { display: flex; flex-direction: column; justify-content: space-between; min-width: 0; }
.hero-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12px; font-weight: 500; color: var(--ink-muted); margin-bottom: 14px; }
.hero-title { font-size: 40px; font-weight: 600; line-height: 1.18; letter-spacing: -0.01em; overflow-wrap: anywhere; }
.hero-intro { margin: 18px 0 0; max-width: 68ch; font-size: 15.5px; line-height: 1.7; color: var(--ink-2); }
.camps-grid { margin-top: 28px; padding-top: 22px; border-top: 1px solid var(--border); display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.camps-grid > * { min-width: 0; }
.camp-title { font-family: var(--font-sans); font-size: 14px; font-weight: 600; }
.camp-desc { margin: 6px 0 0; font-size: 13.5px; line-height: 1.6; color: var(--ink-muted); }
.quadrant-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 8px; padding: 18px 20px; display: flex; flex-direction: column; justify-content: space-between; min-width: 0; }
.quadrant-head { border-bottom: 1px solid var(--border); padding-bottom: 10px; }
.quadrant-head h2 { font-family: var(--font-sans); font-size: 14px; font-weight: 600; }
.quadrant-head p { margin: 3px 0 0; font-size: 12px; color: var(--ink-muted); }
.quadrant-svg-wrap { margin-top: 14px; flex: 1; min-width: 0; }
.quadrant-svg { width: 100%; height: auto; min-height: 240px; display: block; }
.quadrant-node { cursor: pointer; }
.quadrant-foot { margin-top: 8px; padding-top: 10px; border-top: 1px solid var(--border); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; font-size: 11.5px; color: var(--ink-muted); }
.kpi-grid { margin-top: 36px; padding-top: 24px; border-top: 1px solid var(--border); display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.kpi-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 6px; padding: 14px 16px; min-width: 0; }
.kpi-label { font-size: 12px; color: var(--ink-muted); }
.kpi-value { margin-top: 4px; font-size: 23px; font-weight: 600; color: var(--ink); line-height: 1.2; }
.kpi-sub { margin-top: 4px; font-size: 12px; color: var(--ink-faint); word-break: break-word; }

/* Segmented & Tab Pills */
.segmented-bar, .segmented-bar-muted { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 2px; border: 1px solid var(--border); background: var(--bg-muted); border-radius: 6px; padding: 4px; max-width: 100%; }
.segmented-bar-muted { border-color: transparent; }
.seg-btn { border: none; background: transparent; color: var(--ink-muted); font-size: 12px; font-weight: 500; padding: 6px 12px; border-radius: 4px; cursor: pointer; white-space: nowrap; }
.seg-btn:hover { color: var(--ink); }
.seg-btn.active { background: var(--bg-card); color: var(--ink); box-shadow: 0 1px 2px rgba(28, 25, 23, 0.06); }
.seg-btn-lapis { border: none; background: transparent; color: var(--ink-muted); font-size: 12px; font-weight: 500; padding: 6px 14px; border-radius: 4px; cursor: pointer; white-space: nowrap; }
.seg-btn-lapis.active { background: var(--lapis); color: var(--bg-paper); }
.tab-pills { display: flex; flex-wrap: wrap; gap: 8px; max-width: 100%; }
.border-b-tabs { border-bottom: 1px solid var(--border); padding-bottom: 16px; }
.tab-btn { border: 1px solid var(--border); background: var(--bg-card); color: var(--ink-2); font-size: 12px; font-weight: 500; padding: 8px 14px; border-radius: 6px; cursor: pointer; white-space: nowrap; max-width: 100%; }
.tab-btn:hover { border-color: var(--border-strong); color: var(--ink); }
.tab-btn.active { background: var(--lapis); border-color: var(--lapis); color: var(--bg-paper); }
.chip-btn { border: 1px solid var(--border); background: var(--bg-card); color: var(--ink-muted); font-size: 12px; font-weight: 500; padding: 5px 10px; border-radius: 4px; cursor: pointer; white-space: nowrap; }
.chip-btn.active { border-color: var(--lapis); background: rgba(30, 58, 138, 0.1); color: var(--lapis); }

/* Matrix + Compatibility Layout */
.matrix-layout { margin-top: 24px; display: grid; grid-template-columns: minmax(0, 1fr) 336px; gap: 20px; align-items: start; }
.matrix-layout > * { min-width: 0; }
.matrix-main { min-width: 0; max-width: 100%; }
.toolbar-card { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; background: var(--bg-card); border: 1px solid var(--border); border-radius: 8px; padding: 12px 14px; }
.toolbar-right { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; flex: 1 1 280px; justify-content: flex-end; min-width: 0; }
.search-wrap { position: relative; min-width: 180px; max-width: 260px; flex: 1; }
.search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--ink-faint); font-size: 13px; pointer-events: none; }
.search-wrap input { width: 100%; border: 1px solid var(--border); background: var(--bg-paper); border-radius: 6px; padding: 6px 10px 6px 28px; font-size: 12px; color: var(--ink); }
.search-wrap input:focus { outline: none; border-color: var(--lapis); }
.sort-wrap { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--ink-muted); max-width: 100%; }
.sort-wrap select { border: 1px solid var(--border); background: var(--bg-paper); border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 500; color: var(--ink); max-width: 100%; }

.compat-banner { margin-top: 12px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; border: 1px solid #BFDBFE; background: rgba(239, 246, 255, 0.65); border-radius: 6px; padding: 8px 14px; font-size: 12px; color: var(--lapis); }
.table-wrap { overflow-x: auto; margin-top: 16px; max-width: 100%; -webkit-overflow-scrolling: touch; }
.card-table { background: var(--bg-card); border: 1px solid var(--border); border-radius: 8px; }
table { width: 100%; border-collapse: collapse; text-align: left; font-size: 12px; background: var(--bg-card); }
.table-fixed { table-layout: fixed; }
.min-w-md { min-width: 780px; }
.min-w-lg { min-width: 920px; }
th, td { border-bottom: 1px solid var(--border); padding: 11px 12px; vertical-align: top; word-break: break-word; line-height: 1.55; }
th { background: var(--bg-muted); font-weight: 600; color: var(--ink); }
tbody tr:last-child td { border-bottom: none; }
tbody tr:hover { background: var(--bg-paper); }
tr.tier-best { background: rgba(239, 246, 255, 0.8); }
tr.tier-best:hover { background: rgba(219, 234, 254, 0.7); }
tr.tier-fair { opacity: 0.62; }
tr.tier-fair:hover { opacity: 0.96; }
.num { text-align: right; white-space: nowrap; }
.cell-tint { background: rgba(251, 249, 245, 0.65); }
.sub-meta { margin-top: 2px; font-size: 11px; color: var(--ink-muted); }
.sub-lapis { margin-top: 2px; font-size: 11px; color: var(--lapis); }
.sub-link { margin-top: 2px; font-size: 10.5px; }
.cell-level { font-weight: 600; color: var(--ink); margin-bottom: 2px; }
.fit-note { margin-top: 4px; font-size: 11px; font-weight: 600; }
.fit-note.best { color: var(--lapis); }
.fit-note.good { color: var(--forest); font-weight: 500; }
.fit-note.fair { color: var(--ink-faint); font-weight: 500; }

/* Compatibility Aside */
.compat-aside { background: var(--bg-card); border: 1px solid var(--border); border-radius: 8px; padding: 16px; position: sticky; top: 76px; min-width: 0; max-width: 100%; }
.compat-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; border-bottom: 1px solid var(--border); padding-bottom: 12px; }
.compat-head h3 { font-size: 18px; font-weight: 600; }
.compat-head p { margin: 3px 0 0; font-size: 11.5px; line-height: 1.4; color: var(--ink-muted); }
.compat-tasks { margin-top: 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.task-check { display: flex; align-items: flex-start; gap: 7px; min-height: 44px; min-width: 0; border: 1px solid var(--border); background: var(--bg-paper); border-radius: 6px; padding: 7px 9px; cursor: pointer; }
.task-check.checked { border-color: var(--lapis); background: rgba(239, 246, 255, 0.7); }
.task-check input { margin-top: 2px; accent-color: var(--lapis); cursor: pointer; flex-shrink: 0; }
.task-text { min-width: 0; flex: 1; }
.task-title { display: block; font-size: 11.5px; font-weight: 600; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.task-req { display: block; margin-top: 2px; font-size: 10px; color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.compat-results-wrap { margin-top: 14px; border-top: 1px solid var(--border); padding-top: 12px; }
.preset-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.preset-btn { border: 1px solid var(--border-strong); background: var(--bg-paper); color: var(--ink); font-size: 11px; font-weight: 500; padding: 6px 10px; border-radius: 4px; cursor: pointer; }
.preset-btn:hover { background: var(--bg-muted); }
.compat-score-row { padding: 8px 0; border-bottom: 1px solid var(--border); }
.compat-score-row:last-child { border-bottom: none; }
.compat-score-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; }
.compat-bar-track { margin-top: 4px; height: 6px; border-radius: 999px; background: var(--bg-muted); overflow: hidden; }
.compat-bar-fill { height: 100%; border-radius: 999px; }
.compat-reason { margin: 4px 0 0; font-size: 11px; line-height: 1.4; color: var(--ink-muted); }

/* Section 2 & Diagrams */
.panel-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 8px; padding: 24px; min-width: 0; max-width: 100%; }
.panel-head { border-bottom: 1px solid var(--border); padding-bottom: 16px; }
.panel-head h3 { font-size: 20px; font-weight: 600; }
.takeaway-box { margin-top: 12px; border: 1px solid var(--border); background: var(--bg-paper); border-radius: 6px; padding: 11px 14px; font-size: 12.5px; line-height: 1.6; }
.benchmark-box { margin-top: 20px; border: 1px solid var(--border); background: rgba(251, 249, 245, 0.7); border-radius: 6px; padding: 16px; min-width: 0; max-width: 100%; }
.benchmark-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px; }
.benchmark-head h4 { font-family: var(--font-serif); font-size: 16px; font-weight: 600; margin: 0; }
.diagram-figure { margin: 16px 0 0; border: 1px solid var(--border); background: var(--bg-paper); border-radius: 8px; padding: 14px 16px; overflow-x: auto; max-width: 100%; -webkit-overflow-scrolling: touch; }
.diagram-title { font-size: 13px; font-weight: 600; color: var(--ink); margin-bottom: 10px; }
.diagram-caption { font-size: 11.5px; color: var(--ink-muted); margin-top: 8px; line-height: 1.5; }
.diagram-figure svg { width: 100%; min-width: 640px; height: auto; display: block; }

/* Section 3 Deep Dive */
.card.deep-dive-card { margin-top: 22px; background: var(--bg-card); border: 1px solid var(--border); border-radius: 8px; padding: 28px; min-width: 0; max-width: 100%; }
.card-top { display: flex; gap: 24px; border-bottom: 1px solid var(--border); padding-bottom: 24px; justify-content: space-between; align-items: flex-start; }
.card-top-main { flex: 1; min-width: 0; }
.meta-line { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 12px; color: var(--ink-muted); }
.card-title { margin-top: 8px; font-size: 24px; font-weight: 600; }
.tagline { margin: 6px 0 0; font-size: 14px; font-weight: 500; color: var(--lapis); }
.arch-summary { margin: 12px 0 0; font-size: 14px; line-height: 1.65; color: var(--ink-2); }
.profile-grid { margin-top: 16px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; border: 1px solid var(--border); background: var(--bg-paper); border-radius: 6px; padding: 14px; font-size: 12px; }
.profile-grid > * { min-width: 0; }
.score-panel { width: 310px; flex-shrink: 0; border: 1px solid var(--border); background: var(--bg-paper); border-radius: 6px; padding: 16px; max-width: 100%; }
.score-panel-title { font-size: 12px; font-weight: 600; }
.score-list { margin-top: 12px; display: flex; flex-direction: column; gap: 10px; }
.score-row { display: flex; align-items: center; gap: 10px; font-size: 12px; }
.score-label { width: 76px; flex-shrink: 0; color: var(--ink-muted); }
.score-bar-track { flex: 1; height: 6px; border-radius: 999px; background: var(--border); overflow: hidden; }
.score-bar-fill { height: 100%; border-radius: 999px; background: var(--lapis); }
.score-val { width: 32px; text-align: right; font-weight: 600; }

.deep-dive-grid { margin-top: 24px; display: grid; grid-template-columns: 5fr 7fr; gap: 28px; }
.deep-dive-grid > * { min-width: 0; }
.deep-dive-left h4, .deep-dive-right h4, .code-sub-head h4, .dx-grid h4 { font-family: var(--font-sans); font-size: 14px; font-weight: 600; margin: 0; }
.layer-list { margin: 12px 0 0; padding: 0; list-style: none; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
.layer-list li { display: flex; gap: 10px; padding: 11px 0; border-bottom: 1px solid var(--border); font-size: 12px; line-height: 1.55; color: var(--ink-2); }
.layer-list li:last-child { border-bottom: none; }
.layer-idx { font-weight: 600; color: var(--lapis); flex-shrink: 0; }
.snippet-block { margin-top: 22px; min-width: 0; max-width: 100%; }
.snippet-title { font-size: 12px; font-weight: 500; color: var(--ink-muted); margin-bottom: 8px; }
pre { margin: 0; background: #1C1917; color: #FBF9F5; padding: 14px 16px; border-radius: 6px; overflow-x: auto; max-width: 100%; font-family: var(--font-mono); font-size: 12px; line-height: 1.55; }
.detail-stack { margin-top: 12px; border: 1px solid var(--border); background: var(--bg-paper); border-radius: 6px; }
.detail-item { padding: 14px 16px; border-bottom: 1px solid var(--border); }
.detail-item:last-child { border-bottom: none; }
.detail-item-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap; font-size: 12px; }
.detail-item p { margin: 6px 0 0; font-size: 12px; line-height: 1.6; color: var(--ink-2); }

.code-sub-section { margin-top: 28px; padding-top: 24px; border-top: 1px solid var(--border); min-width: 0; }
.code-sub-section .tab-pills { margin-top: 12px; }
.impl-detail-card { margin-top: 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; border: 1px solid var(--border); background: var(--bg-paper); border-radius: 6px; padding: 18px; }
.impl-detail-card > * { min-width: 0; }
.impl-meta { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.impl-meta-label { font-size: 11px; font-weight: 500; color: var(--ink-muted); margin-bottom: 4px; }
.impl-meta-row { border-top: 1px solid var(--border); padding-top: 10px; }
.impl-meta-row p { margin: 0; font-size: 12px; line-height: 1.6; color: var(--ink-2); }
.impl-links, .impl-symbols { font-size: 12px; word-break: break-word; overflow-wrap: anywhere; }
.impl-code-col { min-width: 0; max-width: 100%; }
.impl-code-col pre { max-height: 280px; }

.dx-grid { margin-top: 28px; padding-top: 24px; border-top: 1px solid var(--border); display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.dx-grid > * { min-width: 0; }
.dx-list { margin: 10px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; font-size: 12px; color: var(--ink-2); }
.dx-list li { display: flex; gap: 8px; line-height: 1.55; }
.dx-grid h5 { font-family: var(--font-sans); font-size: 12px; font-weight: 600; margin: 16px 0 6px; }
.plain-list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: var(--ink-muted); }
.risk-note { margin-top: 12px; border: 1px solid var(--border); background: var(--bg-paper); border-radius: 6px; padding: 10px 12px; font-size: 12px; color: var(--ink-2); }

.sbs-title { font-size: 20px; font-weight: 600; }
.sbs-chips { display: flex; flex-wrap: wrap; gap: 6px; max-width: 100%; }
.sbs-score { margin-top: 6px; font-size: 11px; font-weight: 600; color: var(--lapis); }

/* Section 4 & 5 */
.scenario-grid { display: grid; grid-template-columns: 5fr 7fr; gap: 24px; }
.scenario-grid > * { min-width: 0; }
.scenario-list { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.scenario-opt { border: 1px solid var(--border); background: rgba(243, 239, 231, 0.65); border-radius: 6px; padding: 12px 16px; text-align: left; cursor: pointer; max-width: 100%; }
.scenario-opt:hover { background: var(--bg-card); }
.scenario-opt.active { border-color: var(--lapis); background: var(--bg-card); }
.scenario-opt-title { font-size: 14px; font-weight: 600; color: var(--ink); }
.scenario-opt.active .scenario-opt-title { color: var(--lapis); }
.scenario-opt-ctx { margin-top: 4px; font-size: 12px; color: var(--ink-muted); line-height: 1.45; }
.scenario-detail-title { margin-top: 4px; font-size: 20px; font-weight: 600; }
.scenario-detail-ctx { margin: 8px 0 0; font-size: 14px; color: var(--ink-2); }
.recommended-banner { margin-top: 16px; border: 1px solid rgba(20, 83, 45, 0.25); background: rgba(240, 253, 244, 0.55); border-radius: 6px; padding: 10px 14px; font-size: 12px; }
.rec-pair-grid { margin-top: 16px; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.rec-pair-grid > * { min-width: 0; }
.rec-card { border: 1px solid var(--border); background: var(--bg-paper); border-radius: 6px; padding: 14px; min-width: 0; }
.rec-primary { border-color: rgba(30, 58, 138, 0.3); }
.rec-card-head { margin-top: 4px; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
.rec-name { font-family: var(--font-serif); font-size: 16px; }
.rec-actions { display: flex; align-items: center; gap: 10px; font-size: 12px; }
.scenario-rationale { margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--border); display: flex; flex-direction: column; gap: 14px; font-size: 12.5px; }
.scenario-rationale p { margin: 4px 0 0; line-height: 1.6; color: var(--ink-2); }
.pitfall-box { border: 1px solid var(--border); background: var(--bg-paper); border-radius: 6px; padding: 12px 14px; }
.trends-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.trends-grid > * { min-width: 0; }
.trend-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 8px; padding: 22px; min-width: 0; }
.trend-idx { font-size: 12px; font-weight: 600; color: var(--lapis); }
.trend-card h3 { margin-top: 6px; font-size: 18px; font-weight: 600; }
.trend-card p { margin: 10px 0 0; font-size: 12.5px; line-height: 1.6; color: var(--ink-2); }
.trend-evidence { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border); font-size: 12px; color: var(--ink-muted); }

/* Footer */
.site-footer { border-top: 1px solid var(--border); background: rgba(243, 239, 231, 0.65); padding: 28px 0; }
.footer-inner { max-width: 1240px; margin: 0 auto; padding: 0 24px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; }

/* Responsive */
@media (max-width: 1279px) {
  .hero-grid { grid-template-columns: 1fr; }
  .matrix-layout { grid-template-columns: 1fr; }
  .compat-aside { position: static; }
}
@media (max-width: 1023px) {
  .sidebar-rail, .top-nav, .offline-note { display: none; }
  .mobile-chap-bar { display: block; }
  .card-top { flex-direction: column; }
  .score-panel { width: 100%; }
  .deep-dive-grid, .impl-detail-card, .scenario-grid, .trends-grid, .dx-grid { grid-template-columns: 1fr; }
  .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 639px) {
  .header-inner { padding: 10px 16px; }
  .container-main, .container-wide, .footer-inner { padding: 0 16px; }
  .panel-card, .card.deep-dive-card { padding: 16px; }
  .track-tabs { display: none; }
  .mobile-track-tabs { display: flex; }
  .hero-title { font-size: 28px; }
  .camps-grid, .profile-grid, .rec-pair-grid, .mobile-chap-grid { grid-template-columns: 1fr; }
  .compat-tasks { grid-template-columns: 1fr; }
  .toolbar-card { padding: 10px 12px; flex-direction: column; align-items: stretch; }
  .toolbar-right { width: 100%; justify-content: flex-start; flex-direction: column; align-items: stretch; gap: 8px; flex: none; }
  .search-wrap { width: 100%; min-width: 0; max-width: 100%; flex: none; }
  .sort-wrap { width: 100%; }
  .sort-wrap label { flex-shrink: 0; }
  .sort-wrap select { flex: 1; min-width: 0; }
  .tab-btn, .seg-btn, .seg-btn-lapis { white-space: normal; text-align: left; }
}
@media print {
  .no-print, .site-header, .sidebar-rail, .mobile-chap-bar { display: none !important; }
  body, .section-tinted { background: #FFFFFF !important; }
  .deep-dive-card[hidden] { display: block !important; }
}
`;

const OFFLINE_RUNTIME_SCRIPT = `
(function() {
  var rawEl = document.getElementById('offline-report-data');
  if (!rawEl) return;
  var DATA = JSON.parse(rawEl.textContent || '{}');
  if (!DATA || !DATA.tracks) return;

  var state = {
    track: DATA.initialTrack || 'memory',
    byTrack: {}
  };

  Object.keys(DATA.tracks).forEach(function(key) {
    var d = DATA.tracks[key].defaultState;
    state.byTrack[key] = {
      camp: 'all',
      viewMode: 'overview',
      search: '',
      sortBy: 'default',
      taskIds: (d.taskIds || []).slice(),
      s2Mode: 'functional',
      topicId: d.topicId,
      implKey: d.implKey,
      expandS2: false,
      frameworkId: d.frameworkId,
      deepDiveImplKey: d.deepDiveImplKey,
      expandS3: false,
      compareIds: (d.compareIds || []).slice(),
      scenarioId: d.scenarioId,
      activeSectionId: 'overview',
      mobileChapOpen: false
    };
  });

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderLinks(links) {
    return (links || []).map(function(l) {
      return '<a class="ext-link mono" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' + esc(l.label) + ' ↗</a>';
    }).join(' <span class="sep">·</span> ');
  }

  function currentTrackBundle() {
    return DATA.tracks[state.track];
  }

  function currentTrackState() {
    return state.byTrack[state.track];
  }

  function evaluateCompatibility(bundle, selectedIds) {
    var activeTasks = (bundle.tasks || []).filter(function(t) { return selectedIds.indexOf(t.id) !== -1; });
    if (activeTasks.length === 0) return { list: [], map: {} };
    var list = bundle.frameworks.map(function(fw) {
      var reasons = activeTasks.map(function(task) {
        var ev = task.evaluations && task.evaluations[fw.id];
        return {
          taskLabel: task.label,
          reason: (ev && ev.reason) || fw.tagline,
          score: ev && typeof ev.score === 'number' ? ev.score : 50
        };
      }).sort(function(a, b) { return b.score - a.score; });
      var sum = reasons.reduce(function(acc, r) { return acc + r.score; }, 0);
      var avg = Math.round(sum / reasons.length);
      var tier = avg >= 85 ? 'best' : avg >= 72 ? 'good' : 'fair';
      var tierLabel = tier === 'best' ? '高度契合' : tier === 'good' ? '较好适配' : '补充适配';
      return { fw: fw, score: avg, tier: tier, tierLabel: tierLabel, reasons: reasons };
    }).sort(function(a, b) { return b.score - a.score; });
    var map = {};
    list.forEach(function(item) { map[item.fw.id] = item; });
    return { list: list, map: map };
  }

  function filterAndSortFrameworks(bundle, st, compatMap) {
    var q = (st.search || '').trim().toLowerCase();
    var filtered = bundle.frameworks.filter(function(fw) {
      if (st.camp !== 'all' && fw.category !== st.camp) return false;
      if (!q) return true;
      return fw.searchCorpus.indexOf(q) !== -1;
    });
    if (st.sortBy === 'default') return filtered;
    return filtered.slice().sort(function(a, b) {
      if (st.sortBy === 'taskFit') return ((compatMap[b.id] && compatMap[b.id].score) || 0) - ((compatMap[a.id] && compatMap[a.id].score) || 0);
      if (st.sortBy === 'stars') return b.starCountNumeric - a.starCountNumeric;
      if (st.sortBy === 'retrieval') return b.retrievalSortScore - a.retrievalSortScore;
      if (st.sortBy === 'dx') return (b.dxScore - a.dxScore) || (b.ecosystemScore - a.ecosystemScore);
      return 0;
    });
  }

  function renderHeaderState() {
    var bundle = currentTrackBundle();
    document.title = bundle.documentTitle;
    var subNav = document.getElementById('top-nav-subsystem');
    if (subNav) subNav.textContent = bundle.headerSubsystemLabel;
    document.querySelectorAll('[data-action="set-track"]').forEach(function(btn) {
      var active = btn.getAttribute('data-track') === state.track;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    var footerEl = document.getElementById('offline-footer-text');
    if (footerEl) footerEl.textContent = bundle.footerText;
  }

  function renderSidebar() {
    var bundle = currentTrackBundle();
    var st = currentTrackState();
    var rail = document.getElementById('offline-sidebar');
    if (rail) {
      rail.innerHTML =
        '<div class="sidebar-top">' +
          '<div class="sidebar-title">' + esc(bundle.label) + ' · 章节索引</div>' +
          '<p class="sidebar-sub">跟随阅读进度自动高亮，点击快速跳转对应章节</p>' +
        '</div>' +
        '<nav aria-label="章节目录" class="sidebar-nav">' +
          bundle.chapters.map(function(c) {
            var active = st.activeSectionId === c.id;
            return '<a href="#' + esc(c.id) + '" class="chap-link ' + (c.isSubItem ? 'is-sub ' : '') + (active ? 'active' : '') + '" data-action="goto-sec" data-sec-id="' + esc(c.id) + '">' +
              '<div class="chap-row"><span class="chap-num mono">' + (c.number ? esc(c.number) : '↳') + '</span><span class="chap-title">' + esc(c.title) + '</span></div>' +
              '<div class="chap-sub">' + esc(c.subtitle) + '</div>' +
            '</a>';
          }).join('') +
        '</nav>' +
        '<div class="sidebar-quick">' +
          '<div class="quick-heading">' + esc(bundle.sidebarHeading) + '</div>' +
          '<div class="quick-grid">' +
            bundle.frameworks.map(function(fw) {
              return '<button type="button" class="quick-btn ' + (fw.id === st.frameworkId ? 'active' : '') + '" data-action="inspect-fw" data-fw-id="' + esc(fw.id) + '" title="跳转剖析 ' + esc(fw.shortName) + '">' + esc(fw.shortName) + '</button>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    var mCur = bundle.chapters.filter(function(c) { return c.id === st.activeSectionId; })[0] || bundle.chapters[0];
    var mLabel = document.getElementById('mobile-chap-current');
    if (mLabel) mLabel.textContent = (mCur.number ? mCur.number + '. ' : '') + mCur.title;
    var mDrawer = document.getElementById('mobile-chap-drawer');
    if (mDrawer) {
      mDrawer.hidden = !st.mobileChapOpen;
      if (st.mobileChapOpen) {
        mDrawer.innerHTML =
          '<div class="mobile-chap-grid">' +
            bundle.chapters.map(function(c) {
              return '<a href="#' + esc(c.id) + '" class="' + (st.activeSectionId === c.id ? 'active' : '') + '" data-action="goto-sec" data-sec-id="' + esc(c.id) + '">' + (c.number ? esc(c.number) + '. ' : '↳ ') + esc(c.title) + '</a>';
            }).join('') +
          '</div>' +
          '<div class="sidebar-quick" style="margin-top:10px;padding-top:10px">' +
            '<div class="quick-heading">' + esc(bundle.sidebarHeading) + '</div>' +
            '<div class="quick-grid" style="grid-template-columns:repeat(auto-fill,minmax(92px,1fr))">' +
              bundle.frameworks.map(function(fw) {
                return '<button type="button" class="quick-btn ' + (fw.id === st.frameworkId ? 'active' : '') + '" data-action="inspect-fw" data-fw-id="' + esc(fw.id) + '">' + esc(fw.shortName) + '</button>';
              }).join('') +
            '</div>' +
          '</div>';
      }
    }
  }

  function renderMatrixAndCompat() {
    var bundle = currentTrackBundle();
    var st = currentTrackState();
    var compat = evaluateCompatibility(bundle, st.taskIds);
    var visible = filterAndSortFrameworks(bundle, st, compat.map);

    document.querySelectorAll('[data-action="set-view"]').forEach(function(btn) {
      btn.classList.toggle('active', btn.getAttribute('data-view') === st.viewMode);
    });
    document.querySelectorAll('[data-action="set-camp"]').forEach(function(btn) {
      btn.classList.toggle('active', btn.getAttribute('data-camp') === st.camp);
    });
    var sortEl = document.getElementById('offline-sort');
    if (sortEl) {
      sortEl.value = st.sortBy;
      var fitOpt = sortEl.querySelector('option[value="taskFit"]');
      if (fitOpt) fitOpt.disabled = st.taskIds.length === 0;
    }

    var bannerHost = document.getElementById('compat-banner');
    if (bannerHost) {
      if (st.taskIds.length > 0) {
        var names = bundle.tasks.filter(function(t) { return st.taskIds.indexOf(t.id) !== -1; }).map(function(t) { return t.label; });
        var bestNames = compat.list.filter(function(i) { return i.tier === 'best'; }).map(function(i) { return i.fw.shortName; });
        bannerHost.innerHTML =
          '<div class="compat-banner">' +
            '<div><strong>负载高亮已激活：</strong>' + esc(names.join(' + ')) + ' <span class="sep">·</span> 最适合：' + esc(bestNames.join('、') || '暂无 >=85 分项') + '</div>' +
            (st.sortBy !== 'taskFit' ? '<button type="button" class="link-btn text-lapis" data-action="sort-taskfit">按契合度置顶</button>' : '') +
          '</div>';
      } else {
        bannerHost.innerHTML = '';
      }
    }

    var tableHost = document.getElementById('matrix-table-host');
    if (tableHost) {
      if (visible.length === 0) {
        tableHost.innerHTML =
          '<div class="panel-card mt-16" style="text-align:center;padding:44px 20px">' +
            '<p style="font-weight:600;margin:0">未找到匹配 “' + esc(st.search) + '” 的' + esc(bundle.emptyRecordNoun) + '记录</p>' +
            '<p class="muted" style="margin-top:6px">' + esc(bundle.emptySearchHint) + '</p>' +
            '<button type="button" class="btn-outline" style="margin-top:14px" data-action="reset-filters">重置筛选条件</button>' +
          '</div>';
      } else {
        var viewDef = bundle.matrixViews.filter(function(v) { return v.key === st.viewMode; })[0] || bundle.matrixViews[0];
        var rowsHtml = visible.map(function(fw) {
          var fit = st.taskIds.length > 0 ? compat.map[fw.id] : null;
          var trClass = fit ? 'tier-' + fit.tier : '';
          var vData = fw.matrixViews[viewDef.key] || fw.matrixViews.overview;
          var firstCol =
            '<td>' +
              '<div><a class="ext-link" href="' + esc(fw.repoUrl) + '" target="_blank" rel="noopener noreferrer"><strong>' + esc(vData.primaryCol ? vData.primaryCol.title : fw.shortName) + ' ↗</strong></a></div>' +
              (vData.primaryCol && vData.primaryCol.sub ? '<div class="sub-meta">' + esc(vData.primaryCol.sub) + '</div>' : '') +
              (viewDef.key === 'overview' || viewDef.key === 'ecosystem' ? '<div class="sub-link"><a class="ext-link" href="' + esc(fw.docsUrl) + '" target="_blank" rel="noopener noreferrer">官方文档 ↗</a></div>' : '') +
              (fit ? '<div class="fit-note ' + fit.tier + ' mono">' + esc(fit.tierLabel) + ' · ' + fit.score + '%</div>' : '') +
            '</td>';
          var cellsHtml = vData.cells.map(function(c) {
            if (c.isScore) return '<td class="num mono"><strong>' + esc(c.text) + '</strong></td>';
            return '<td>' + (c.label ? '<div class="cell-level">' + esc(c.label) + '</div>' : '') + '<div>' + esc(c.text) + '</div></td>';
          }).join('');
          var detailCell = viewDef.hasDetailButton
            ? '<td class="num"><button type="button" class="btn-outline btn-xs" data-action="inspect-fw" data-fw-id="' + esc(fw.id) + '">剖析 ↗</button></td>'
            : '';
          return '<tr class="' + trClass + '">' + firstCol + cellsHtml + detailCell + '</tr>';
        }).join('');

        tableHost.innerHTML =
          '<div class="table-wrap card-table"><table class="min-w-md table-fixed"><thead><tr>' +
            '<th style="width:' + esc(viewDef.firstColWidth) + '">' + esc(viewDef.firstColTitle) + '</th>' +
            viewDef.columns.map(function(c) {
              return '<th style="width:' + esc(c.width) + (c.align === 'right' ? ';text-align:right' : '') + '">' + esc(c.title) + '</th>';
            }).join('') +
            (viewDef.hasDetailButton ? '<th style="width:9%;text-align:right">详情</th>' : '') +
          '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>';
      }
    }

    document.querySelectorAll('#compat-dashboard .task-check').forEach(function(lbl) {
      var inp = lbl.querySelector('input');
      if (!inp) return;
      var checked = st.taskIds.indexOf(inp.getAttribute('data-task-id')) !== -1;
      inp.checked = checked;
      lbl.classList.toggle('checked', checked);
    });

    var compatHead = document.querySelector('#compat-dashboard .compat-head');
    if (compatHead) {
      var existingClear = compatHead.querySelector('[data-action="clear-tasks"]');
      if (st.taskIds.length > 0 && !existingClear) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-outline btn-xs';
        btn.setAttribute('data-action', 'clear-tasks');
        btn.textContent = '清空';
        compatHead.appendChild(btn);
      } else if (st.taskIds.length === 0 && existingClear) {
        existingClear.remove();
      }
    }

    var resultsHost = document.getElementById('compat-results');
    if (resultsHost) {
      if (st.taskIds.length === 0) {
        resultsHost.innerHTML =
          '<p class="muted" style="margin:0">当前未勾选任何负载条件。请勾选上方复选框，或直接选用常见工程组合：</p>' +
          '<div class="preset-bar">' +
            bundle.compatPresets.map(function(p, i) {
              return '<button type="button" class="preset-btn" data-action="apply-preset" data-preset-idx="' + i + '">' + esc(p.label) + '</button>';
            }).join('') +
          '</div>';
      } else {
        var bestCount = compat.list.filter(function(i) { return i.tier === 'best'; }).length;
        resultsHost.innerHTML =
          '<div class="compat-score-top" style="margin-bottom:8px">' +
            '<strong>兼容性评估排行 <span class="mono muted">· ' + bestCount + ' 款高度契合</span></strong>' +
            (st.sortBy !== 'taskFit' ? '<button type="button" class="link-btn text-lapis" data-action="sort-taskfit">按契合度排序</button>' : '') +
          '</div>' +
          compat.list.map(function(item) {
            var color = item.tier === 'best' ? '#1E3A8A' : item.tier === 'good' ? '#14532D' : '#D6CEBE';
            var cls = item.tier === 'best' ? 'text-lapis' : item.tier === 'good' ? 'text-forest' : 'muted';
            var topReason = item.reasons[0];
            var reasonTxt = st.taskIds.length > 1 && topReason ? (topReason.taskLabel + '：' + topReason.reason) : (topReason ? topReason.reason : '');
            return '<div class="compat-score-row" style="opacity:' + (item.tier === 'best' ? '1' : item.tier === 'good' ? '0.92' : '0.68') + '">' +
              '<div class="compat-score-top">' +
                '<button type="button" class="link-btn" style="font-weight:600;text-decoration:none" data-action="inspect-fw" data-fw-id="' + esc(item.fw.id) + '">' + esc(item.fw.shortName) + ' ↗</button>' +
                '<span class="mono ' + cls + '">' + esc(item.tierLabel) + ' · <strong>' + item.score + '%</strong></span>' +
              '</div>' +
              '<div class="compat-bar-track"><div class="compat-bar-fill" style="width:' + item.score + '%;background:' + color + '"></div></div>' +
              (reasonTxt ? '<p class="compat-reason">' + esc(reasonTxt) + '</p>' : '') +
            '</div>';
          }).join('');
      }
    }
  }

  function renderBenchmarkBlock(bundle) {
    var b = bundle.benchmarkTable;
    return '<div class="benchmark-box">' +
      '<div class="benchmark-head"><h4>' + esc(b.title) + '</h4><span class="muted">' + esc(b.badge) + '</span></div>' +
      '<div class="table-wrap"><table class="min-w-lg"><thead><tr><th style="width:176px">底座方案</th>' +
      b.columns.map(function(c) { return '<th>' + esc(c) + '</th>'; }).join('') +
      '<th>代表项目与适用边界</th></tr></thead><tbody>' +
      b.rows.map(function(r) {
        return '<tr><td class="cell-tint"><strong>' + esc(r.name) + '</strong><div class="sub-lapis">' + esc(r.category) + '</div></td>' +
          r.cells.map(function(c) { return '<td>' + esc(c) + '</td>'; }).join('') +
          '<td><div><strong class="text-forest">' + esc(r.representativeLabel) + '</strong>' + esc(r.representativeText) + '</div>' +
          '<div class="mt-4px"><strong>定位：</strong>' + esc(r.idealScenario) + '</div>' +
          '<div class="mt-4px text-terracotta">局限：' + esc(r.limitations) + '</div></td></tr>';
      }).join('') +
      '</tbody></table></div></div>';
  }

  function renderSection2() {
    var bundle = currentTrackBundle();
    var st = currentTrackState();

    document.querySelectorAll('[data-action="set-s2-mode"]').forEach(function(btn) {
      btn.classList.toggle('active', btn.getAttribute('data-mode') === st.s2Mode);
    });
    var expandBtn = document.querySelector('[data-action="toggle-expand-s2"]');
    if (expandBtn) {
      expandBtn.classList.toggle('active', st.expandS2);
      expandBtn.textContent = st.expandS2 ? '收起为单专题标签视图' : '展开全部专题';
    }

    var subtabs = document.getElementById('s2-subtabs');
    if (subtabs) {
      subtabs.hidden = st.expandS2;
      if (st.s2Mode === 'functional') {
        subtabs.innerHTML = bundle.topics.map(function(t) {
          return '<button type="button" class="tab-btn ' + (t.id === st.topicId ? 'active' : '') + '" data-action="set-topic" data-topic-id="' + esc(t.id) + '">' + esc(t.shortTitle) + '</button>';
        }).join('');
      } else {
        subtabs.innerHTML = bundle.implTabs.map(function(t) {
          return '<button type="button" class="tab-btn ' + (t.key === st.implKey ? 'active' : '') + '" data-action="set-impl-tab" data-impl-key="' + esc(t.key) + '">' + esc(t.label) + '</button>';
        }).join('');
      }
    }

    var host = document.getElementById('s2-content-host');
    if (!host) return;
    if (st.s2Mode === 'functional') {
      var list = st.expandS2 ? bundle.topics : bundle.topics.filter(function(t) { return t.id === st.topicId; });
      if (list.length === 0) list = [bundle.topics[0]];
      host.innerHTML = list.map(function(topic) {
        return '<div class="panel-card mt-16">' +
          '<div class="panel-head">' +
            '<h3>' + esc(topic.title) + '</h3>' +
            '<p class="muted">' + esc(topic.subtitle) + '</p>' +
            '<div class="takeaway-box"><strong class="text-lapis">核心工程结论：</strong>' + esc(topic.engineeringTakeaway) + '</div>' +
          '</div>' +
          topic.diagramSvg +
          (topic.id === bundle.benchmarkTable.topicId ? renderBenchmarkBlock(bundle) : '') +
          '<div class="table-wrap mt-16"><table class="min-w-lg"><thead><tr><th style="width:130px">' + esc(bundle.section2ImplEntityLabel) + '</th>' +
          topic.columns.map(function(c) { return '<th>' + esc(c) + '</th>'; }).join('') +
          '<th style="width:76px;text-align:right">详情</th></tr></thead><tbody>' +
          topic.rows.map(function(r) {
            return '<tr><td class="cell-tint"><a class="ext-link" href="' + esc(r.repoUrl) + '" target="_blank" rel="noopener noreferrer"><strong>' + esc(r.frameworkName) + ' ↗</strong></a></td>' +
              r.cells.map(function(cell) { return '<td>' + esc(cell) + '</td>'; }).join('') +
              '<td class="num"><button type="button" class="btn-outline btn-xs" data-action="inspect-fw-sub" data-fw-id="' + esc(r.frameworkId) + '" data-sub="' + esc(topic.mappedImplKey) + '">源码 ↗</button></td></tr>';
          }).join('') +
          '</tbody></table></div></div>';
      }).join('');
    } else {
      var tabs = st.expandS2 ? bundle.implTabs : bundle.implTabs.filter(function(t) { return t.key === st.implKey; });
      if (tabs.length === 0) tabs = [bundle.implTabs[0]];
      host.innerHTML = tabs.map(function(tab) {
        return '<div class="panel-card mt-16">' +
          '<div class="panel-head">' +
            '<h3>' + esc(tab.label) + ' · 仓库源码路径与实现机制对照</h3>' +
            '<p class="muted">聚焦维度：' + esc(tab.shortDesc) + '。点击任意源码路径直达 GitHub 仓库对应文件，点击右侧“代码”跳转到单体剖析区查看代码摘录。</p>' +
          '</div>' +
          tab.diagramSvg +
          '<div class="table-wrap mt-16"><table class="min-w-lg table-fixed"><thead><tr>' +
            '<th style="width:11%">' + esc(bundle.section2ImplEntityLabel) + '</th>' +
            '<th style="width:24%">核心源码模块路径（点击直达）</th>' +
            '<th style="width:20%">关键类 / 函数 / 类型符号</th>' +
            '<th style="width:38%">底层代码实现机制</th>' +
            '<th style="width:7%;text-align:right">片段</th>' +
          '</tr></thead><tbody>' +
          bundle.frameworks.map(function(fw) {
            var d = fw.codeImplementations.filter(function(c) { return c.subsystem === tab.key; })[0];
            if (!d) return '';
            return '<tr>' +
              '<td class="cell-tint"><a class="ext-link" href="' + esc(fw.repoUrl) + '" target="_blank" rel="noopener noreferrer"><strong>' + esc(fw.shortName) + ' ↗</strong></a></td>' +
              '<td>' + renderLinks(d.sourceLinks) + '</td>' +
              '<td class="mono" style="font-size:11px">' + esc(d.coreSymbols) + '</td>' +
              '<td>' + esc(d.mechanism) + '</td>' +
              '<td class="num"><button type="button" class="btn-outline btn-xs" data-action="inspect-fw-sub" data-fw-id="' + esc(fw.id) + '" data-sub="' + esc(tab.key) + '">代码 ↗</button></td>' +
            '</tr>';
          }).join('') +
          '</tbody></table></div></div>';
      }).join('');
    }
  }

  function renderSection3CardsState() {
    var bundle = currentTrackBundle();
    var st = currentTrackState();

    document.querySelectorAll('#s3-fw-tabs .tab-btn').forEach(function(btn) {
      btn.classList.toggle('active', btn.getAttribute('data-fw-id') === st.frameworkId);
    });
    var fwTabsEl = document.getElementById('s3-fw-tabs');
    if (fwTabsEl) fwTabsEl.hidden = st.expandS3;

    var expandBtn = document.querySelector('[data-action="toggle-expand-s3"]');
    if (expandBtn) {
      expandBtn.classList.toggle('active', st.expandS3);
      expandBtn.textContent = st.expandS3 ? '收起为单款切换视图' : '展开全部 8 款剖析';
    }

    document.querySelectorAll('#s3-cards-host .deep-dive-card').forEach(function(card) {
      var fwId = card.getAttribute('data-fw-id');
      var show = st.expandS3 || fwId === st.frameworkId;
      card.hidden = !show;
      if (fwId === st.frameworkId) {
        var fw = bundle.frameworks.filter(function(f) { return f.id === fwId; })[0];
        if (fw) {
          var activeImpl = fw.codeImplementations.filter(function(c) { return c.subsystem === st.deepDiveImplKey; })[0] || fw.codeImplementations[0];
          card.querySelectorAll('[data-action="set-dd-impl"]').forEach(function(b) {
            b.classList.toggle('active', activeImpl && b.getAttribute('data-sub') === activeImpl.subsystem);
          });
          var implBox = card.querySelector('.impl-detail-card');
          if (implBox && activeImpl) {
            implBox.innerHTML =
              '<div class="impl-meta">' +
                '<div><div class="impl-meta-label">核心源码模块路径（点击直达仓库源码）</div><div class="impl-links">' + renderLinks(activeImpl.sourceLinks) + '</div></div>' +
                '<div class="impl-meta-row"><div class="impl-meta-label">关键类 / 函数 / 类型符号</div><div class="mono impl-symbols">' + esc(activeImpl.coreSymbols) + '</div></div>' +
                '<div class="impl-meta-row"><div class="impl-meta-label">底层实现机理拆解</div><p>' + esc(activeImpl.mechanism) + '</p></div>' +
              '</div>' +
              '<div class="impl-code-col"><div class="impl-meta-label">' + esc(activeImpl.subsystemLabel) + ' · 核心控制流代码片段</div><pre><code>' + esc(activeImpl.codeExcerpt) + '</code></pre></div>';
          }
        }
      }
    });

    document.querySelectorAll('.quadrant-node').forEach(function(node) {
      var fwId = node.getAttribute('data-fw-id');
      var fw = bundle.frameworks.filter(function(f) { return f.id === fwId; })[0];
      if (!fw) return;
      var selected = fw.id === st.frameworkId;
      var isCampOne = fw.category === bundle.quadrantCampOneKey;
      var fill = selected ? '#1E3A8A' : isCampOne ? '#9A3412' : '#14532D';
      var circles = node.querySelectorAll('circle');
      var mainCircle = circles[circles.length - 1];
      if (mainCircle) {
        mainCircle.setAttribute('fill', fill);
        mainCircle.setAttribute('r', selected ? '7.5' : '6');
      }
      var txt = node.querySelector('text');
      if (txt) {
        txt.setAttribute('fill', selected ? '#1E3A8A' : '#1C1917');
        txt.setAttribute('font-weight', selected ? '700' : '500');
      }
    });
  }

  function renderSideBySide() {
    var bundle = currentTrackBundle();
    var st = currentTrackState();
    document.querySelectorAll('#sbs-selector-group .chip-btn').forEach(function(btn) {
      btn.classList.toggle('active', st.compareIds.indexOf(btn.getAttribute('data-fw-id')) !== -1);
    });
    var chosen = st.compareIds.map(function(id) {
      return bundle.frameworks.filter(function(f) { return f.id === id; })[0];
    }).filter(Boolean);
    var host = document.getElementById('sbs-table-host');
    if (!host) return;
    host.innerHTML =
      '<div class="table-wrap card-table"><table class="min-w-md"><thead><tr><th style="width:176px">对比维度</th>' +
      chosen.map(function(f) { return '<th>' + esc(f.shortName) + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      bundle.sideBySideSchema.map(function(row) {
        return '<tr><td class="cell-tint"><strong>' + esc(row.dimension) + '</strong></td>' +
          chosen.map(function(fw) {
            var c = fw.sideBySideValues[row.key] || { text: '' };
            return '<td><div>' + esc(c.text) + '</div>' + (typeof c.score === 'number' ? '<div class="sbs-score mono">评估刻度：' + c.score + ' / 5</div>' : '') + '</td>';
          }).join('') +
        '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  function renderScenario() {
    var bundle = currentTrackBundle();
    var st = currentTrackState();
    var sc = bundle.scenarios.filter(function(s) { return s.id === st.scenarioId; })[0] || bundle.scenarios[0];
    document.querySelectorAll('[data-action="set-scenario"]').forEach(function(btn) {
      btn.classList.toggle('active', sc && btn.getAttribute('data-scenario-id') === sc.id);
    });
    var card = document.getElementById('scenario-detail-card');
    if (!card || !sc) return;
    var p = bundle.frameworks.filter(function(f) { return f.id === sc.primaryId; })[0];
    var r = bundle.frameworks.filter(function(f) { return f.id === sc.runnerUpId; })[0];
    card.innerHTML =
      '<div class="muted">当前场景选型结论</div>' +
      '<h3 class="scenario-detail-title">' + esc(sc.title) + '</h3>' +
      '<p class="scenario-detail-ctx">' + esc(sc.context) + '</p>' +
      '<div class="recommended-banner"><strong class="text-forest">' + esc(bundle.scenarioRecommendedLabel) + '</strong><span>' + esc(sc.recommendedStorage) + '</span></div>' +
      '<div class="rec-pair-grid">' +
        '<div class="rec-card rec-primary"><div class="muted">' + esc(bundle.scenarioPrimaryLabel) + '</div>' +
          '<div class="rec-card-head"><strong class="text-lapis rec-name">' + esc(p ? p.name : sc.primaryId) + '</strong>' +
          '<div class="rec-actions">' + (p ? '<a class="ext-link" href="' + esc(p.repoUrl) + '" target="_blank" rel="noopener noreferrer">仓库 ↗</a>' : '') + '<button type="button" class="link-btn text-lapis" data-action="inspect-fw" data-fw-id="' + esc(sc.primaryId) + '">查看剖析</button></div></div>' +
          '<div class="muted mt-4px">' + esc(p ? p.paradigm : '') + '</div></div>' +
        '<div class="rec-card"><div class="muted">备选替代方案</div>' +
          '<div class="rec-card-head"><strong class="rec-name">' + esc(r ? r.name : sc.runnerUpId) + '</strong>' +
          '<div class="rec-actions">' + (r ? '<a class="ext-link" href="' + esc(r.repoUrl) + '" target="_blank" rel="noopener noreferrer">仓库 ↗</a>' : '') + '<button type="button" class="link-btn" data-action="inspect-fw" data-fw-id="' + esc(sc.runnerUpId) + '">查看剖析</button></div></div>' +
          '<div class="muted mt-4px">' + esc(r ? r.paradigm : '') + '</div></div>' +
      '</div>' +
      '<div class="scenario-rationale">' +
        '<div><strong>架构决策依据</strong><p>' + esc(sc.rationale) + '</p></div>' +
        '<div><strong>核心约束要素</strong><p class="muted">' + esc(sc.keyConstraints.join(' · ')) + '</p></div>' +
        '<div class="pitfall-box"><strong class="text-terracotta">落地避坑提示</strong><p>' + esc(sc.pitfallToAvoid) + '</p></div>' +
      '</div>';
  }

  function renderFullTrackSwitch() {
    var mainEl = document.getElementById('offline-main');
    var tpl = document.getElementById('tpl-track-' + state.track);
    if (mainEl && tpl) {
      mainEl.innerHTML = tpl.innerHTML;
    }
    bindTrackLocalInputs();
    renderHeaderState();
    renderSidebar();
    renderMatrixAndCompat();
    renderSection2();
    renderSection3CardsState();
    renderSideBySide();
    renderScenario();
  }

  function bindTrackLocalInputs() {
    var searchEl = document.getElementById('offline-search');
    if (searchEl) {
      searchEl.value = currentTrackState().search || '';
      searchEl.addEventListener('input', function(e) {
        currentTrackState().search = e.target.value;
        renderMatrixAndCompat();
      });
    }
    var sortEl = document.getElementById('offline-sort');
    if (sortEl) {
      sortEl.addEventListener('change', function(e) {
        currentTrackState().sortBy = e.target.value;
        renderMatrixAndCompat();
      });
    }
    document.querySelectorAll('.quadrant-node').forEach(function(node) {
      node.addEventListener('click', function() {
        var fwId = node.getAttribute('data-fw-id');
        if (!fwId) return;
        currentTrackState().frameworkId = fwId;
        renderSidebar();
        renderSection3CardsState();
        var el = document.getElementById('deep-dive');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  document.addEventListener('click', function(e) {
    var target = e.target.closest('[data-action]');
    if (!target) return;
    var action = target.getAttribute('data-action');
    var st = currentTrackState();

    if (action === 'set-track') {
      var nextTrack = target.getAttribute('data-track');
      if (nextTrack && DATA.tracks[nextTrack] && nextTrack !== state.track) {
        state.track = nextTrack;
        renderFullTrackSwitch();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (action === 'toggle-mobile-chap') {
      st.mobileChapOpen = !st.mobileChapOpen;
      renderSidebar();
      return;
    }

    if (action === 'goto-sec') {
      e.preventDefault();
      var secId = target.getAttribute('data-sec-id');
      st.activeSectionId = secId;
      st.mobileChapOpen = false;
      renderSidebar();
      var secEl = document.getElementById(secId);
      if (secEl) secEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (action === 'set-view') {
      st.viewMode = target.getAttribute('data-view');
      renderMatrixAndCompat();
      return;
    }

    if (action === 'set-camp') {
      st.camp = target.getAttribute('data-camp');
      renderMatrixAndCompat();
      return;
    }

    if (action === 'reset-filters') {
      st.camp = 'all';
      st.search = '';
      st.sortBy = 'default';
      var s = document.getElementById('offline-search');
      if (s) s.value = '';
      renderMatrixAndCompat();
      return;
    }

    if (action === 'sort-taskfit') {
      st.sortBy = 'taskFit';
      renderMatrixAndCompat();
      return;
    }

    if (action === 'clear-tasks') {
      st.taskIds = [];
      if (st.sortBy === 'taskFit') st.sortBy = 'default';
      renderMatrixAndCompat();
      return;
    }

    if (action === 'apply-preset') {
      var idx = Number(target.getAttribute('data-preset-idx'));
      var preset = currentTrackBundle().compatPresets[idx];
      if (preset) {
        st.taskIds = preset.taskIds.slice();
        renderMatrixAndCompat();
      }
      return;
    }

    if (action === 'set-s2-mode') {
      st.s2Mode = target.getAttribute('data-mode');
      renderSection2();
      return;
    }

    if (action === 'toggle-expand-s2') {
      st.expandS2 = !st.expandS2;
      renderSection2();
      return;
    }

    if (action === 'set-topic') {
      st.topicId = target.getAttribute('data-topic-id');
      renderSection2();
      return;
    }

    if (action === 'set-impl-tab') {
      st.implKey = target.getAttribute('data-impl-key');
      renderSection2();
      return;
    }

    if (action === 'toggle-expand-s3') {
      st.expandS3 = !st.expandS3;
      renderSection3CardsState();
      return;
    }

    if (action === 'set-fw') {
      st.frameworkId = target.getAttribute('data-fw-id');
      renderSidebar();
      renderSection3CardsState();
      return;
    }

    if (action === 'inspect-fw') {
      st.frameworkId = target.getAttribute('data-fw-id');
      st.mobileChapOpen = false;
      renderSidebar();
      renderSection3CardsState();
      var ddEl = document.getElementById('deep-dive');
      if (ddEl) ddEl.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (action === 'inspect-fw-sub') {
      st.frameworkId = target.getAttribute('data-fw-id');
      st.deepDiveImplKey = target.getAttribute('data-sub') || st.deepDiveImplKey;
      renderSidebar();
      renderSection3CardsState();
      var ddEl2 = document.getElementById('deep-dive');
      if (ddEl2) ddEl2.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (action === 'set-dd-impl') {
      st.deepDiveImplKey = target.getAttribute('data-sub');
      renderSection3CardsState();
      return;
    }

    if (action === 'toggle-compare') {
      var id = target.getAttribute('data-fw-id');
      var pos = st.compareIds.indexOf(id);
      if (pos !== -1) {
        if (st.compareIds.length > 2) st.compareIds.splice(pos, 1);
      } else {
        if (st.compareIds.length >= 4) st.compareIds.shift();
        st.compareIds.push(id);
      }
      renderSideBySide();
      return;
    }

    if (action === 'set-scenario') {
      st.scenarioId = target.getAttribute('data-scenario-id');
      renderScenario();
      return;
    }

    if (action === 'print-report') {
      window.print();
      return;
    }
  });

  document.addEventListener('change', function(e) {
    var target = e.target;
    if (target && target.getAttribute('data-action') === 'toggle-task') {
      var st = currentTrackState();
      var taskId = target.getAttribute('data-task-id');
      var idx = st.taskIds.indexOf(taskId);
      if (idx !== -1) st.taskIds.splice(idx, 1);
      else st.taskIds.push(taskId);
      if (st.taskIds.length === 0 && st.sortBy === 'taskFit') st.sortBy = 'default';
      renderMatrixAndCompat();
    }
  });

  var scrollTick = false;
  window.addEventListener('scroll', function() {
    if (scrollTick) return;
    scrollTick = true;
    window.requestAnimationFrame(function() {
      scrollTick = false;
      var bundle = currentTrackBundle();
      var st = currentTrackState();
      var current = bundle.chapters[0].id;
      bundle.chapters.forEach(function(c) {
        var el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top <= 136) current = c.id;
      });
      if (current !== st.activeSectionId) {
        st.activeSectionId = current;
        renderSidebar();
      }
    });
  }, { passive: true });

  bindTrackLocalInputs();
  renderHeaderState();
  renderSidebar();
  renderMatrixAndCompat();
  renderSection2();
  renderSection3CardsState();
  renderSideBySide();
  renderScenario();
})();
`;

export function buildInteractiveStandaloneHtmlReport(
  initialTrack: OfflineReportTrack,
  options?: {
    memory?: MemoryTrackOverrides;
    agent?: AgentTrackOverrides;
    sandbox?: SandboxTrackOverrides;
  }
): string {
  const bundles: Record<OfflineReportTrack, OfflineTrackBundle> = {
    memory: buildMemoryBundle(options?.memory),
    agent: buildAgentBundle(options?.agent),
    sandbox: buildSandboxBundle(options?.sandbox),
  };

  const activeBundle = bundles[initialTrack];
  const initialMainHtml = renderSsrTrackBody(activeBundle);
  const trackOrder: OfflineReportTrack[] = ['memory', 'agent', 'sandbox'];

  const templatesHtml = trackOrder
    .map((key) => {
      const body = key === initialTrack ? initialMainHtml : renderSsrTrackBody(bundles[key]);
      return `<template id="tpl-track-${key}">${body}</template>`;
    })
    .join('\n');

  const payload = {
    initialTrack,
    tracks: bundles,
  };

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(activeBundle.documentTitle)}</title>
  <style>${OFFLINE_CSS}</style>
</head>
<body>
  <header class="site-header no-print">
    <div class="header-inner">
      <div class="header-left">
        <a href="#overview" class="brand">AI 系统深度调研</a>
        <div role="tablist" aria-label="研究报告领域切换" class="track-tabs">
          <button type="button" role="tab" aria-selected="${initialTrack === 'memory'}" class="track-tab ${initialTrack === 'memory' ? 'active' : ''}" data-action="set-track" data-track="memory">记忆系统调研</button>
          <button type="button" role="tab" aria-selected="${initialTrack === 'agent'}" class="track-tab ${initialTrack === 'agent' ? 'active' : ''}" data-action="set-track" data-track="agent">Agent 框架调研</button>
          <button type="button" role="tab" aria-selected="${initialTrack === 'sandbox'}" class="track-tab ${initialTrack === 'sandbox' ? 'active' : ''}" data-action="set-track" data-track="sandbox">业界沙箱调研</button>
        </div>
      </div>

      <nav aria-label="报告章节导航" class="top-nav">
        <a href="#overview">总览</a>
        <a href="#matrix">对比矩阵</a>
        <a id="top-nav-subsystem" href="#functional-subsystems">${escapeHtml(activeBundle.headerSubsystemLabel)}</a>
        <a href="#deep-dive">单体剖析</a>
        <a href="#scenarios">场景选型</a>
      </nav>

      <div class="header-actions">
        <span class="offline-note">离线完整交互版 · 3 专题全量</span>
        <button type="button" class="btn-primary" data-action="print-report">打印 / 存为 PDF</button>
      </div>

      <div role="tablist" aria-label="移动端领域切换" class="mobile-track-tabs">
        <button type="button" role="tab" aria-selected="${initialTrack === 'memory'}" class="track-tab ${initialTrack === 'memory' ? 'active' : ''}" data-action="set-track" data-track="memory">记忆系统</button>
        <button type="button" role="tab" aria-selected="${initialTrack === 'agent'}" class="track-tab ${initialTrack === 'agent' ? 'active' : ''}" data-action="set-track" data-track="agent">Agent 框架</button>
        <button type="button" role="tab" aria-selected="${initialTrack === 'sandbox'}" class="track-tab ${initialTrack === 'sandbox' ? 'active' : ''}" data-action="set-track" data-track="sandbox">业界沙箱</button>
      </div>
    </div>

    <div class="mobile-chap-bar">
      <button type="button" class="mobile-chap-toggle" data-action="toggle-mobile-chap">
        <span><strong>章节索引：</strong><span id="mobile-chap-current" class="text-lapis">00. ${escapeHtml(activeBundle.chapters[0].title)}</span></span>
        <span class="muted">目录 ▾</span>
      </button>
      <div id="mobile-chap-drawer" class="mobile-chap-drawer" hidden></div>
    </div>
  </header>

  <div class="app-shell">
    <aside id="offline-sidebar" aria-label="左侧章节导航索引" class="sidebar-rail no-print">
      ${renderSidebarNavHtml(activeBundle)}
    </aside>

    <div class="main-col">
      <main id="offline-main">
        ${initialMainHtml}
      </main>
      <footer class="site-footer no-print">
        <div class="footer-inner">
          <div id="offline-footer-text" class="muted">${escapeHtml(activeBundle.footerText)}</div>
          <div class="header-actions">
            <button type="button" class="btn-outline" data-action="print-report">打印 / 存为 PDF</button>
            <a href="#overview" class="btn-primary" style="text-decoration:none">回到顶部</a>
          </div>
        </div>
      </footer>
    </div>
  </div>

  ${templatesHtml}
  <script id="offline-report-data" type="application/json">${safeJsonForHtmlScript(payload)}</script>
  <script>${OFFLINE_RUNTIME_SCRIPT}</script>
</body>
</html>`;
}
