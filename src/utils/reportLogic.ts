import {
  ECOSYSTEM_SUPPLEMENTS,
  FUNCTIONAL_SUBSYSTEM_TOPICS,
  STORAGE_ENGINE_BENCHMARKS,
  type EcosystemSupplement,
  type FunctionalSubsystemTopic,
  type MemoryCategory,
  type MemoryFramework,
  type ScenarioRecommendation,
  type StorageEngineBenchmark,
  type TaskId,
  type TaskProfile,
  type TrendInsight,
} from '../data/frameworks';
import {
  getCodeImplementations,
  type CodeImplementationDetail,
  type SubsystemImplementationKey,
} from '../data/codeImplementations';
import { SUBSYSTEM_DIAGRAMS, type DiagramSpec } from '../data/diagrams';
import {
  AGENT_ECOSYSTEM_SUPPLEMENTS,
  AGENT_FUNCTIONAL_TOPICS,
  AGENT_SANDBOX_BENCHMARKS,
  type AgentCategory,
  type AgentFramework,
  type AgentFunctionalTopic,
  type AgentSandboxBenchmark,
  type AgentTaskId,
  type AgentTaskProfile,
} from '../data/agent/agentFrameworks';
import {
  getAgentCodeImplementations,
  type AgentCodeImplementationDetail,
  type AgentSubsystemImplementationKey,
} from '../data/agent/agentCodeImplementations';
import { AGENT_SUBSYSTEM_DIAGRAMS } from '../data/agent/agentDiagrams';
import {
  SANDBOX_ECOSYSTEM_SUPPLEMENTS,
  SANDBOX_FUNCTIONAL_TOPICS,
  SANDBOX_SUBSTRATE_BENCHMARKS,
  type SandboxCategory,
  type SandboxFramework,
  type SandboxFunctionalTopic,
  type SandboxSubstrateBenchmark,
  type SandboxTaskId,
  type SandboxTaskProfile,
} from '../data/sandbox/sandboxFrameworks';
import {
  getSandboxCodeImplementations,
  type SandboxCodeImplementationDetail,
  type SandboxSubsystemImplementationKey,
} from '../data/sandbox/sandboxCodeImplementations';
import { SANDBOX_SUBSYSTEM_DIAGRAMS } from '../data/sandbox/sandboxDiagrams';
import { buildInteractiveStandaloneHtmlReport } from './offlineReportBuilder';

export type ReportTrack = 'memory' | 'agent' | 'sandbox';

export type CategoryFilter = 'all' | MemoryCategory;
export type AgentCategoryFilter = 'all' | AgentCategory;
export type SandboxCategoryFilter = 'all' | SandboxCategory;
export type MatrixViewMode = 'overview' | 'storage' | 'ingestion' | 'retrieval' | 'ecosystem';
export type AgentMatrixViewMode = 'overview' | 'sandbox' | 'scheduling' | 'multi_agent' | 'ecosystem';
export type SandboxMatrixViewMode = 'overview' | 'isolation' | 'snapshot' | 'network' | 'ecosystem';
export type SortField = 'default' | 'taskFit' | 'stars' | 'retrieval' | 'dx';

export const REPORT_TRACK_META: Record<
  ReportTrack,
  {
    id: ReportTrack;
    label: string;
    shortLabel: string;
    documentTitle: string;
    exportFilename: string;
  }
> = {
  memory: {
    id: 'memory',
    label: '记忆系统调研',
    shortLabel: '记忆系统',
    documentTitle: 'AI Agent 记忆系统架构、存储选型与代码实现深度调研报告 (2026)',
    exportFilename: 'agent-memory-systems-report-2026.html',
  },
  agent: {
    id: 'agent',
    label: 'Agent 框架调研',
    shortLabel: 'Agent 框架',
    documentTitle: 'AI Agent 开源框架架构设计、沙箱权限与代码实现深度调研报告 (2026)',
    exportFilename: 'agent-frameworks-report-2026.html',
  },
  sandbox: {
    id: 'sandbox',
    label: '业界沙箱调研',
    shortLabel: '业界沙箱',
    documentTitle: '业界 AI Agent 沙箱隔离架构、安全内核与源码实现深度调研报告 (2026)',
    exportFilename: 'ai-agent-sandboxes-report-2026.html',
  },
};

export interface ChapterNavItem {
  id: string;
  number?: string;
  title: string;
  subtitle: string;
  isSubItem?: boolean;
}

export function getTrackChapterIndex(track: ReportTrack): ChapterNavItem[] {
  if (track === 'memory') {
    return [
      {
        id: 'overview',
        number: '00',
        title: '调研总览与范式坐标',
        subtitle: '双阵营定位 · 8 大记忆系统',
      },
      {
        id: 'matrix',
        number: '01',
        title: '全景对比矩阵',
        subtitle: '分层模型 · PG/Neo4j · 负载评分',
      },
      {
        id: 'functional-subsystems',
        number: '02',
        title: '存储引擎与机制剖析',
        subtitle: 'PG vs Neo4j 基准 · 6 大专题图',
      },
      {
        id: 'deep-dive',
        number: '03',
        title: '单体架构与源码拆解',
        subtitle: '8 大系统流程图 · 源码直链',
      },
      {
        id: 'side-by-side',
        title: '多系统并排对比台',
        subtitle: '2~4 系统 Granular 逐项对比',
        isSubItem: true,
      },
      {
        id: 'scenarios',
        number: '04',
        title: '场景选型与避坑指南',
        subtitle: '5 类业务场景推荐方案',
      },
      {
        id: 'trends',
        number: '05',
        title: '技术演进趋势共识',
        subtitle: '2026 四大工程演进洞察',
      },
      {
        id: 'ecosystem-supplements',
        title: '周边生态参考坐标',
        subtitle: 'MemGPT · Zep · Supermemory 等',
        isSubItem: true,
      },
    ];
  }

  if (track === 'agent') {
    return [
      {
        id: 'overview',
        number: '00',
        title: '调研总览与架构坐标',
        subtitle: 'CLI 原语派 vs 状态机沙箱派',
      },
      {
        id: 'matrix',
        number: '01',
        title: '全景对比矩阵',
        subtitle: '沙箱 · 权限 · 调度 · 协同 · DX',
      },
      {
        id: 'functional-subsystems',
        number: '02',
        title: '沙箱底座与机制专题',
        subtitle: '6 大隔离底座 · 6 大专题图',
      },
      {
        id: 'deep-dive',
        number: '03',
        title: '框架单体深度剖析',
        subtitle: '8 大框架流程图 · GitHub 源码',
      },
      {
        id: 'side-by-side',
        title: '多框架并排对比台',
        subtitle: '2~4 框架 Granular 逐项对比',
        isSubItem: true,
      },
      {
        id: 'scenarios',
        number: '04',
        title: '场景选型与落地决策',
        subtitle: '5 类研发场景选型建议',
      },
      {
        id: 'trends',
        number: '05',
        title: '技术演进趋势共识',
        subtitle: '2026 四大架构工程洞察',
      },
      {
        id: 'ecosystem-supplements',
        title: '周边生态参考坐标',
        subtitle: 'Claude SDK · ADK · AutoGen 等',
        isSubItem: true,
      },
    ];
  }

  return [
    {
      id: 'overview',
      number: '00',
      title: '调研总览与定位坐标',
      subtitle: '内核隔离底座 vs 编排控制面',
    },
    {
      id: 'matrix',
      number: '01',
      title: '全景对比矩阵',
      subtitle: 'KVM/Sentry · UFFD · Vault · 协议',
    },
    {
      id: 'functional-subsystems',
      number: '02',
      title: '隔离底座与快照源码',
      subtitle: '6 类隔离技术基准 · 6 大专题图',
    },
    {
      id: 'deep-dive',
      number: '03',
      title: '沙箱单体深度剖析',
      subtitle: '8 大沙箱流程图 · Envd/Egress 源码',
    },
    {
      id: 'side-by-side',
      title: '多沙箱并排对比台',
      subtitle: '2~4 沙箱 Granular 逐项对比',
      isSubItem: true,
    },
    {
      id: 'scenarios',
      number: '04',
      title: '场景选型与架构决策',
      subtitle: 'SaaS · 私有云 · K8s · GPU 决策',
    },
    {
      id: 'trends',
      number: '05',
      title: '技术演进趋势共识',
      subtitle: '2026 沙箱与防窃密演进共识',
    },
    {
      id: 'ecosystem-supplements',
      title: '周边生态参考坐标',
      subtitle: 'Daytona · Cloudflare · Modal 等',
      isSubItem: true,
    },
  ];
}

export type CompatibilityTier = 'best' | 'good' | 'fair';

export interface FrameworkCompatibilityResult {
  framework: MemoryFramework;
  score: number;
  tier: CompatibilityTier;
  tierLabel: string;
  matchedReasons: {
    taskId: TaskId;
    taskLabel: string;
    reason: string;
    score: number;
  }[];
}

const TOPIC_TO_IMPL_MAP: Record<FunctionalSubsystemTopic['id'], SubsystemImplementationKey> = {
  layering: 'sdk_api',
  extraction_conflict: 'extraction',
  storage_pg_neo4j: 'storage_engine',
  retrieval_fusion: 'retrieval',
  consolidation_decay: 'consolidation',
  multi_agent_isolation: 'sdk_api',
};

const IMPL_TO_DIAGRAM_MAP: Record<SubsystemImplementationKey, FunctionalSubsystemTopic['id']> = {
  extraction: 'extraction_conflict',
  storage_engine: 'storage_pg_neo4j',
  retrieval: 'retrieval_fusion',
  temporal_conflict: 'extraction_conflict',
  consolidation: 'consolidation_decay',
  sdk_api: 'multi_agent_isolation',
};

export function mapTopicToImplSubsystem(
  topicId: FunctionalSubsystemTopic['id']
): SubsystemImplementationKey {
  return TOPIC_TO_IMPL_MAP[topicId];
}

export function getDiagramForImplSubsystem(
  subsystem: SubsystemImplementationKey
): DiagramSpec | undefined {
  const diagramKey = IMPL_TO_DIAGRAM_MAP[subsystem];
  return SUBSYSTEM_DIAGRAMS[diagramKey];
}

export function evaluateTaskCompatibility(
  frameworks: MemoryFramework[],
  tasks: TaskProfile[],
  selectedTaskIds: TaskId[]
): FrameworkCompatibilityResult[] {
  const activeTasks = tasks.filter((t) => selectedTaskIds.includes(t.id));
  if (activeTasks.length === 0) return [];

  const results: FrameworkCompatibilityResult[] = frameworks.map((fw) => {
    const matchedReasons = activeTasks
      .map((task) => {
        const evalItem = task.evaluations[fw.id];
        return {
          taskId: task.id,
          taskLabel: task.label,
          reason: evalItem?.reason ?? fw.tagline,
          score: evalItem?.score ?? 50,
        };
      })
      .sort((a, b) => b.score - a.score);

    const avgScore = Math.round(
      matchedReasons.reduce((sum, item) => sum + item.score, 0) / matchedReasons.length
    );

    const tier: CompatibilityTier =
      avgScore >= 85 ? 'best' : avgScore >= 72 ? 'good' : 'fair';
    const tierLabel =
      tier === 'best' ? '高度契合' : tier === 'good' ? '较好适配' : '补充适配';

    return {
      framework: fw,
      score: avgScore,
      tier,
      tierLabel,
      matchedReasons,
    };
  });

  return results.sort((a, b) => b.score - a.score);
}

export function filterFrameworks(
  frameworks: MemoryFramework[],
  category: CategoryFilter,
  query: string
): MemoryFramework[] {
  const normalizedQuery = query.trim().toLowerCase();

  return frameworks.filter((fw) => {
    const matchesCategory = category === 'all' || fw.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const implText = getCodeImplementations(fw.id)
      .map((impl) => `${impl.sourceFiles} ${impl.coreSymbols} ${impl.mechanism}`)
      .join(' ');

    const searchableText = [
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
      implText,
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

export function sortFrameworks(
  frameworks: MemoryFramework[],
  sortBy: SortField,
  compatibilityMap?: Record<string, FrameworkCompatibilityResult>
): MemoryFramework[] {
  if (sortBy === 'default') return [...frameworks];

  return [...frameworks].sort((a, b) => {
    if (sortBy === 'taskFit' && compatibilityMap) {
      return (compatibilityMap[b.id]?.score ?? 0) - (compatibilityMap[a.id]?.score ?? 0);
    }
    if (sortBy === 'stars') {
      return b.starCountNumeric - a.starCountNumeric;
    }
    if (sortBy === 'retrieval') {
      return (
        b.scores.retrieval +
        b.scores.temporal -
        (a.scores.retrieval + a.scores.temporal) ||
        b.scores.retrieval - a.scores.retrieval
      );
    }
    if (sortBy === 'dx') {
      return b.scores.dx - a.scores.dx || b.scores.ecosystem - a.scores.ecosystem;
    }
    return 0;
  });
}

export interface ComparisonRow {
  dimension: string;
  key: string;
  values: { frameworkId: string; frameworkName: string; text: string; score?: number }[];
}

export function buildSideBySideMatrix(
  frameworks: MemoryFramework[],
  selectedIds: string[]
): ComparisonRow[] {
  const chosen = selectedIds
    .map((id) => frameworks.find((fw) => fw.id === id))
    .filter((fw): fw is MemoryFramework => Boolean(fw));

  if (chosen.length === 0) return [];

  return [
    {
      dimension: '核心架构范式',
      key: 'paradigm',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: `${fw.paradigm}（${fw.language}）`,
      })),
    },
    {
      dimension: '默认与主推存储底座',
      key: 'primaryEngine',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.storageProfile.primaryEngine,
        score: fw.scores.storageFlex,
      })),
    },
    {
      dimension: 'PostgreSQL (pgvector/AGE) 支持',
      key: 'pgSupport',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.storageProfile.pgSupport,
      })),
    },
    {
      dimension: 'Neo4j / 图引擎支持',
      key: 'neo4jSupport',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.storageProfile.neo4jSupport,
      })),
    },
    {
      dimension: '记忆分层与数据建模',
      key: 'memoryHierarchy',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.memoryHierarchy,
        score: fw.scores.contextEfficiency,
      })),
    },
    {
      dimension: '写入抽取与去重管线',
      key: 'extractionPipeline',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.extractionPipeline,
        score: fw.scores.extraction,
      })),
    },
    {
      dimension: '冲突消解与双时态演化',
      key: 'conflictAndTemporal',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.conflictAndTemporal,
        score: fw.scores.temporal,
      })),
    },
    {
      dimension: '多路召回与重排融合',
      key: 'retrievalAndReranking',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.retrievalAndReranking,
        score: fw.scores.retrieval,
      })),
    },
    {
      dimension: '异步巩固与衰减遗忘',
      key: 'consolidationAndDecay',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.consolidationAndDecay,
      })),
    },
    {
      dimension: '多租户与多智能体隔离',
      key: 'isolationAndMultiAgent',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.isolationAndMultiAgent,
      })),
    },
    {
      dimension: '生态成熟度',
      key: 'ecosystem',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: `${fw.starTier} · ${fw.license} — ${fw.maturityAndDx.ecosystemSummary}`,
        score: fw.scores.ecosystem,
      })),
    },
    {
      dimension: '开发体验 (DX)',
      key: 'dx',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.maturityAndDx.dxHighlights[0] ?? '',
        score: fw.scores.dx,
      })),
    },
  ];
}

export function findScenarioById(
  scenarios: ScenarioRecommendation[],
  id: string
): ScenarioRecommendation | undefined {
  return scenarios.find((item) => item.id === id) ?? scenarios[0];
}

export function findFunctionalTopicById(
  topics: FunctionalSubsystemTopic[],
  id: FunctionalSubsystemTopic['id']
): FunctionalSubsystemTopic {
  return topics.find((t) => t.id === id) ?? topics[0];
}

export function findCodeImplementation(
  frameworkId: string,
  subsystem: SubsystemImplementationKey
): CodeImplementationDetail | undefined {
  const list = getCodeImplementations(frameworkId);
  return list.find((item) => item.subsystem === subsystem) ?? list[0];
}

export function generateUnifiedStandaloneHtmlReport(initialTrack: ReportTrack): string {
  return buildInteractiveStandaloneHtmlReport(initialTrack);
}

export function generateStandaloneHtmlReport(
  frameworks: MemoryFramework[],
  scenarios: ScenarioRecommendation[],
  trends: TrendInsight[],
  functionalTopics: FunctionalSubsystemTopic[] = FUNCTIONAL_SUBSYSTEM_TOPICS,
  supplements: EcosystemSupplement[] = ECOSYSTEM_SUPPLEMENTS,
  storageBenchmarks: StorageEngineBenchmark[] = STORAGE_ENGINE_BENCHMARKS
): string {
  return buildInteractiveStandaloneHtmlReport('memory', {
    memory: {
      frameworks,
      scenarios,
      trends,
      functionalTopics,
      supplements,
      storageBenchmarks,
    },
  });
}

export interface AgentCompatibilityResult {
  framework: AgentFramework;
  score: number;
  tier: CompatibilityTier;
  tierLabel: string;
  matchedReasons: {
    taskId: AgentTaskId;
    taskLabel: string;
    reason: string;
    score: number;
  }[];
}

export function mapAgentTopicToImplSubsystem(
  topicId: AgentFunctionalTopic['id']
): AgentSubsystemImplementationKey {
  return topicId;
}

export function getAgentDiagramForImplSubsystem(
  subsystem: AgentSubsystemImplementationKey
): DiagramSpec | undefined {
  return AGENT_SUBSYSTEM_DIAGRAMS[subsystem];
}

export function evaluateAgentTaskCompatibility(
  frameworks: AgentFramework[],
  tasks: AgentTaskProfile[],
  selectedTaskIds: AgentTaskId[]
): AgentCompatibilityResult[] {
  const activeTasks = tasks.filter((t) => selectedTaskIds.includes(t.id));
  if (activeTasks.length === 0) return [];

  const results: AgentCompatibilityResult[] = frameworks.map((fw) => {
    const matchedReasons = activeTasks
      .map((task) => {
        const evalItem = task.evaluations[fw.id];
        return {
          taskId: task.id,
          taskLabel: task.label,
          reason: evalItem?.reason ?? fw.tagline,
          score: evalItem?.score ?? 50,
        };
      })
      .sort((a, b) => b.score - a.score);

    const avgScore = Math.round(
      matchedReasons.reduce((sum, item) => sum + item.score, 0) / matchedReasons.length
    );

    const tier: CompatibilityTier =
      avgScore >= 85 ? 'best' : avgScore >= 72 ? 'good' : 'fair';
    const tierLabel =
      tier === 'best' ? '高度契合' : tier === 'good' ? '较好适配' : '补充适配';

    return {
      framework: fw,
      score: avgScore,
      tier,
      tierLabel,
      matchedReasons,
    };
  });

  return results.sort((a, b) => b.score - a.score);
}

export function filterAgentFrameworks(
  frameworks: AgentFramework[],
  category: AgentCategoryFilter,
  query: string
): AgentFramework[] {
  const normalizedQuery = query.trim().toLowerCase();

  return frameworks.filter((fw) => {
    const matchesCategory = category === 'all' || fw.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const implText = getAgentCodeImplementations(fw.id)
      .map((impl) => `${impl.sourceFiles} ${impl.coreSymbols} ${impl.mechanism}`)
      .join(' ');

    const searchableText = [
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
      implText,
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

export function sortAgentFrameworks(
  frameworks: AgentFramework[],
  sortBy: SortField,
  compatibilityMap?: Record<string, AgentCompatibilityResult>
): AgentFramework[] {
  if (sortBy === 'default') return [...frameworks];

  return [...frameworks].sort((a, b) => {
    if (sortBy === 'taskFit' && compatibilityMap) {
      return (compatibilityMap[b.id]?.score ?? 0) - (compatibilityMap[a.id]?.score ?? 0);
    }
    if (sortBy === 'stars') {
      return b.starCountNumeric - a.starCountNumeric;
    }
    if (sortBy === 'retrieval') {
      // Sorted by sandbox & scheduling engineering capability
      return (
        b.scores.sandbox +
        b.scores.permission -
        (a.scores.sandbox + a.scores.permission) ||
        b.scores.scheduling - a.scores.scheduling
      );
    }
    if (sortBy === 'dx') {
      return b.scores.dx - a.scores.dx || b.scores.ecosystem - a.scores.ecosystem;
    }
    return 0;
  });
}

export function buildAgentSideBySideMatrix(
  frameworks: AgentFramework[],
  selectedIds: string[]
): ComparisonRow[] {
  const chosen = selectedIds
    .map((id) => frameworks.find((fw) => fw.id === id))
    .filter((fw): fw is AgentFramework => Boolean(fw));

  if (chosen.length === 0) return [];

  return [
    {
      dimension: '核心架构范式',
      key: 'paradigm',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: `${fw.paradigm}（${fw.language}）`,
      })),
    },
    {
      dimension: '执行沙箱与隔离模型',
      key: 'isolationModel',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.sandboxArchitecture,
        score: fw.scores.sandbox,
      })),
    },
    {
      dimension: '权限门控与防注入',
      key: 'permissionPipeline',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.permissionPipeline,
        score: fw.scores.permission,
      })),
    },
    {
      dimension: '主循环与定时调度',
      key: 'taskScheduling',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.taskScheduling,
        score: fw.scores.scheduling,
      })),
    },
    {
      dimension: '上下文压缩与记忆治理',
      key: 'contextAndMemory',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.contextAndMemory,
        score: fw.scores.memory,
      })),
    },
    {
      dimension: '多智能体协同拓扑',
      key: 'multiAgentTopology',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.multiAgentTopology,
        score: fw.scores.multiAgent,
      })),
    },
    {
      dimension: '扩展总线与标准协议',
      key: 'extensibilityAndProtocol',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.extensibilityAndProtocol,
      })),
    },
    {
      dimension: '状态恢复与可观测性',
      key: 'observabilityAndRecovery',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.observabilityAndRecovery,
      })),
    },
    {
      dimension: '运行时部署开销',
      key: 'deploymentFootprint',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.runtimeProfile.deploymentFootprint,
      })),
    },
    {
      dimension: '生态成熟度',
      key: 'ecosystem',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: `${fw.starTier} · ${fw.license} — ${fw.maturityAndDx.ecosystemSummary}`,
        score: fw.scores.ecosystem,
      })),
    },
    {
      dimension: '开发体验 (DX)',
      key: 'dx',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.maturityAndDx.dxHighlights[0] ?? '',
        score: fw.scores.dx,
      })),
    },
  ];
}

export function findAgentCodeImplementation(
  frameworkId: string,
  subsystem: AgentSubsystemImplementationKey
): AgentCodeImplementationDetail | undefined {
  const list = getAgentCodeImplementations(frameworkId);
  return list.find((item) => item.subsystem === subsystem) ?? list[0];
}

export function generateAgentStandaloneHtmlReport(
  frameworks: AgentFramework[],
  scenarios: ScenarioRecommendation[],
  trends: TrendInsight[],
  functionalTopics: AgentFunctionalTopic[] = AGENT_FUNCTIONAL_TOPICS,
  supplements: EcosystemSupplement[] = AGENT_ECOSYSTEM_SUPPLEMENTS,
  sandboxBenchmarks: AgentSandboxBenchmark[] = AGENT_SANDBOX_BENCHMARKS
): string {
  return buildInteractiveStandaloneHtmlReport('agent', {
    agent: {
      frameworks,
      scenarios,
      trends,
      functionalTopics,
      supplements,
      sandboxBenchmarks,
    },
  });
}

export interface SandboxCompatibilityResult {
  framework: SandboxFramework;
  score: number;
  tier: CompatibilityTier;
  tierLabel: string;
  matchedReasons: {
    taskId: SandboxTaskId;
    taskLabel: string;
    reason: string;
    score: number;
  }[];
}

export function mapSandboxTopicToImplSubsystem(
  topicId: SandboxFunctionalTopic['id']
): SandboxSubsystemImplementationKey {
  return topicId;
}

export function getSandboxDiagramForImplSubsystem(
  subsystem: SandboxSubsystemImplementationKey
): DiagramSpec | undefined {
  return SANDBOX_SUBSYSTEM_DIAGRAMS[subsystem];
}

export function evaluateSandboxTaskCompatibility(
  frameworks: SandboxFramework[],
  tasks: SandboxTaskProfile[],
  selectedTaskIds: SandboxTaskId[]
): SandboxCompatibilityResult[] {
  const activeTasks = tasks.filter((t) => selectedTaskIds.includes(t.id));
  if (activeTasks.length === 0) return [];

  const results: SandboxCompatibilityResult[] = frameworks.map((fw) => {
    const matchedReasons = activeTasks
      .map((task) => {
        const evalItem = task.evaluations[fw.id];
        return {
          taskId: task.id,
          taskLabel: task.label,
          reason: evalItem?.reason ?? fw.tagline,
          score: evalItem?.score ?? 50,
        };
      })
      .sort((a, b) => b.score - a.score);

    const avgScore = Math.round(
      matchedReasons.reduce((sum, item) => sum + item.score, 0) / matchedReasons.length
    );

    const tier: CompatibilityTier =
      avgScore >= 85 ? 'best' : avgScore >= 72 ? 'good' : 'fair';
    const tierLabel =
      tier === 'best' ? '高度契合' : tier === 'good' ? '较好适配' : '补充适配';

    return {
      framework: fw,
      score: avgScore,
      tier,
      tierLabel,
      matchedReasons,
    };
  });

  return results.sort((a, b) => b.score - a.score);
}

export function filterSandboxFrameworks(
  frameworks: SandboxFramework[],
  category: SandboxCategoryFilter,
  query: string
): SandboxFramework[] {
  const normalizedQuery = query.trim().toLowerCase();

  return frameworks.filter((fw) => {
    const matchesCategory = category === 'all' || fw.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const implText = getSandboxCodeImplementations(fw.id)
      .map((impl) => `${impl.sourceFiles} ${impl.coreSymbols} ${impl.mechanism}`)
      .join(' ');

    const searchableText = [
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
      implText,
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

export function sortSandboxFrameworks(
  frameworks: SandboxFramework[],
  sortBy: SortField,
  compatibilityMap?: Record<string, SandboxCompatibilityResult>
): SandboxFramework[] {
  if (sortBy === 'default') return [...frameworks];

  return [...frameworks].sort((a, b) => {
    if (sortBy === 'taskFit' && compatibilityMap) {
      return (compatibilityMap[b.id]?.score ?? 0) - (compatibilityMap[a.id]?.score ?? 0);
    }
    if (sortBy === 'stars') {
      return b.starCountNumeric - a.starCountNumeric;
    }
    if (sortBy === 'retrieval') {
      return (
        b.scores.isolation +
        b.scores.coldStart -
        (a.scores.isolation + a.scores.coldStart) ||
        b.scores.networkEgress - a.scores.networkEgress
      );
    }
    if (sortBy === 'dx') {
      return b.scores.dx - a.scores.dx || b.scores.ecosystem - a.scores.ecosystem;
    }
    return 0;
  });
}

export function buildSandboxSideBySideMatrix(
  frameworks: SandboxFramework[],
  selectedIds: string[]
): ComparisonRow[] {
  const chosen = selectedIds
    .map((id) => frameworks.find((fw) => fw.id === id))
    .filter((fw): fw is SandboxFramework => Boolean(fw));

  if (chosen.length === 0) return [];

  return [
    {
      dimension: '核心架构范式',
      key: 'paradigm',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: `${fw.paradigm}（${fw.language}）`,
      })),
    },
    {
      dimension: '内核与硬件隔离边界',
      key: 'kernelIsolation',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.kernelIsolation,
        score: fw.scores.isolation,
      })),
    },
    {
      dimension: '冷启动与 UFFD/WarmPool 快照',
      key: 'coldStartAndSnapshot',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.coldStartAndSnapshot,
        score: fw.scores.coldStart,
      })),
    },
    {
      dimension: '文件系统 CoW 与卷持久',
      key: 'filesystemAndPersistence',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.filesystemAndPersistence,
        score: fw.scores.filesystem,
      })),
    },
    {
      dimension: '出站控制与凭据保险库',
      key: 'networkEgressAndVault',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.networkEgressAndVault,
        score: fw.scores.networkEgress,
      })),
    },
    {
      dimension: 'Guest 守护与执行协议',
      key: 'guestDaemonAndProtocol',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.guestDaemonAndProtocol,
        score: fw.scores.execProtocol,
      })),
    },
    {
      dimension: '编排池化与自动休眠',
      key: 'orchestrationAndPool',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.orchestrationAndPool,
      })),
    },
    {
      dimension: '跨平台 (macOS) 与 GPU 支持',
      key: 'crossPlatformAndGpu',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.crossPlatformAndGpu,
      })),
    },
    {
      dimension: '部署与基础设施代价',
      key: 'deploymentFootprint',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.runtimeProfile.deploymentFootprint,
      })),
    },
    {
      dimension: '生态成熟度',
      key: 'ecosystem',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: `${fw.starTier} · ${fw.license} — ${fw.maturityAndDx.ecosystemSummary}`,
        score: fw.scores.ecosystem,
      })),
    },
    {
      dimension: '开发体验 (DX)',
      key: 'dx',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.maturityAndDx.dxHighlights[0] ?? '',
        score: fw.scores.dx,
      })),
    },
  ];
}

export function findSandboxCodeImplementation(
  frameworkId: string,
  subsystem: SandboxSubsystemImplementationKey
): SandboxCodeImplementationDetail | undefined {
  const list = getSandboxCodeImplementations(frameworkId);
  return list.find((item) => item.subsystem === subsystem) ?? list[0];
}

export function generateSandboxStandaloneHtmlReport(
  frameworks: SandboxFramework[],
  scenarios: ScenarioRecommendation[],
  trends: TrendInsight[],
  functionalTopics: SandboxFunctionalTopic[] = SANDBOX_FUNCTIONAL_TOPICS,
  supplements: EcosystemSupplement[] = SANDBOX_ECOSYSTEM_SUPPLEMENTS,
  substrateBenchmarks: SandboxSubstrateBenchmark[] = SANDBOX_SUBSTRATE_BENCHMARKS
): string {
  return buildInteractiveStandaloneHtmlReport('sandbox', {
    sandbox: {
      frameworks,
      scenarios,
      trends,
      functionalTopics,
      supplements,
      substrateBenchmarks,
    },
  });
}

