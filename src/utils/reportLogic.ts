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
  CODE_IMPLEMENTATIONS,
  SUBSYSTEM_IMPLEMENTATION_TABS,
  getCodeImplementations,
  type CodeImplementationDetail,
  type SubsystemImplementationKey,
} from '../data/codeImplementations';
import {
  FRAMEWORK_FLOW_DIAGRAMS,
  SUBSYSTEM_DIAGRAMS,
  type DiagramSpec,
} from '../data/diagrams';
import {
  getFrameworkLinks,
  getSupplementLinks,
  parseSourceFileLinks,
} from '../data/frameworkLinks';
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
  AGENT_CODE_IMPLEMENTATIONS,
  AGENT_SUBSYSTEM_IMPLEMENTATION_TABS,
  getAgentCodeImplementations,
  type AgentCodeImplementationDetail,
  type AgentSubsystemImplementationKey,
} from '../data/agent/agentCodeImplementations';
import { AGENT_FLOW_DIAGRAMS, AGENT_SUBSYSTEM_DIAGRAMS } from '../data/agent/agentDiagrams';
import {
  getAgentLinks,
  getAgentSupplementLinks,
  parseAgentSourceFileLinks,
} from '../data/agent/agentLinks';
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
  SANDBOX_CODE_IMPLEMENTATIONS,
  SANDBOX_SUBSYSTEM_IMPLEMENTATION_TABS,
  getSandboxCodeImplementations,
  type SandboxCodeImplementationDetail,
  type SandboxSubsystemImplementationKey,
} from '../data/sandbox/sandboxCodeImplementations';
import { SANDBOX_FLOW_DIAGRAMS, SANDBOX_SUBSYSTEM_DIAGRAMS } from '../data/sandbox/sandboxDiagrams';
import {
  getSandboxLinks,
  getSandboxSupplementLinks,
  parseSandboxSourceFileLinks,
} from '../data/sandbox/sandboxLinks';
import { renderDiagramToSvgString } from './diagramRenderer';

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

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderSourceLinksHtml(frameworkId: string, sourceFiles: string): string {
  const links = parseSourceFileLinks(frameworkId, sourceFiles);
  return links
    .map(
      (link) =>
        `<a class="ext-link mono" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)} ↗</a>`
    )
    .join(' <span class="muted">·</span> ');
}

export function generateStandaloneHtmlReport(
  frameworks: MemoryFramework[],
  scenarios: ScenarioRecommendation[],
  trends: TrendInsight[],
  functionalTopics: FunctionalSubsystemTopic[] = FUNCTIONAL_SUBSYSTEM_TOPICS,
  supplements: EcosystemSupplement[] = ECOSYSTEM_SUPPLEMENTS,
  storageBenchmarks: StorageEngineBenchmark[] = STORAGE_ENGINE_BENCHMARKS
): string {
  const overviewRows = frameworks
    .map((fw) => {
      const links = getFrameworkLinks(fw.id);
      const repoHtml = links
        ? `<a class="ext-link" href="${escapeHtml(links.repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(fw.repo)} ↗</a>`
        : escapeHtml(fw.repo);
      const docsHtml = links
        ? `<a class="ext-link" href="${escapeHtml(links.docsUrl)}" target="_blank" rel="noopener noreferrer">文档 ↗</a>`
        : '';

      return `
      <tr>
        <td>
          <strong>${escapeHtml(fw.name)}</strong><br/>
          <span class="muted">${repoHtml}${docsHtml ? ` · ${docsHtml}` : ''}</span>
        </td>
        <td>${escapeHtml(fw.categoryLabel)}<br/><span class="muted">${escapeHtml(fw.language)} · ${escapeHtml(fw.starTier)}</span></td>
        <td>${escapeHtml(fw.storageProfile.primaryEngine)}</td>
        <td>${escapeHtml(fw.capabilities.memoryModel.summary)}</td>
        <td>${escapeHtml(fw.capabilities.ingestion.summary)}</td>
        <td>${escapeHtml(fw.capabilities.temporalAndConflict.summary)}</td>
        <td>${escapeHtml(fw.capabilities.retrieval.summary)}</td>
        <td>${escapeHtml(fw.capabilities.multiAgentAndIsolation.summary)}</td>
      </tr>`;
    })
    .join('\n');

  const storageBenchmarkTableHtml = `
    <h3>业界主流存储引擎底座架构横向基准对照（PostgreSQL vs Neo4j vs 专有向量 vs 文件系统）</h3>
    <table>
      <thead>
        <tr>
          <th>存储方案</th>
          <th>数据模型</th>
          <th>向量与全文检索能力</th>
          <th>多跳图扩展能力</th>
          <th>事务一致性与运维成本</th>
          <th>代表记忆系统</th>
          <th>工程定位与边界限制</th>
        </tr>
      </thead>
      <tbody>
        ${storageBenchmarks
          .map(
            (item) => `
          <tr>
            <td><strong>${escapeHtml(item.name)}</strong><br/><span class="muted">${escapeHtml(item.category)}</span></td>
            <td>${escapeHtml(item.dataModel)}</td>
            <td>${escapeHtml(item.vectorAndFullText)}</td>
            <td>${escapeHtml(item.multiHopGraph)}</td>
            <td>${escapeHtml(item.acidAndOps)}</td>
            <td>${escapeHtml(item.representativeSystems)}</td>
            <td><strong>适用：</strong>${escapeHtml(item.idealScenario)}<br/><span class="muted"><strong>局限：</strong>${escapeHtml(item.limitations)}</span></td>
          </tr>`
          )
          .join('\n')}
      </tbody>
    </table>`;

  const subsystemTables = functionalTopics
    .map((topic) => {
      const diagramHtml = SUBSYSTEM_DIAGRAMS[topic.id]
        ? renderDiagramToSvgString(SUBSYSTEM_DIAGRAMS[topic.id])
        : '';

      return `
      <h3>${escapeHtml(topic.title)}</h3>
      <p class="muted">${escapeHtml(topic.subtitle)}</p>
      <p><strong>核心工程结论：</strong>${escapeHtml(topic.engineeringTakeaway)}</p>
      ${diagramHtml}
      ${topic.id === 'storage_pg_neo4j' ? storageBenchmarkTableHtml : ''}
      <table>
        <thead>
          <tr>
            <th>记忆系统</th>
            ${topic.columns.map((col) => `<th>${escapeHtml(col)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${topic.rows
            .map((row) => {
              const links = getFrameworkLinks(row.frameworkId);
              const nameHtml = links
                ? `<a class="ext-link" href="${escapeHtml(links.repoUrl)}" target="_blank" rel="noopener noreferrer"><strong>${escapeHtml(row.frameworkName)}</strong> ↗</a>`
                : `<strong>${escapeHtml(row.frameworkName)}</strong>`;
              return `
            <tr>
              <td>${nameHtml}</td>
              ${row.cells.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}
            </tr>`;
            })
            .join('\n')}
        </tbody>
      </table>`;
    })
    .join('\n');

  const storageAndScoringRows = frameworks
    .map(
      (fw) => `
      <tr>
        <td><strong>${escapeHtml(fw.shortName)}</strong></td>
        <td>${escapeHtml(fw.license)} · ${escapeHtml(fw.starTier)}</td>
        <td>${escapeHtml(fw.storageProfile.pgSupport)}</td>
        <td>${escapeHtml(fw.storageProfile.neo4jSupport)}</td>
        <td>${escapeHtml(fw.storageProfile.vectorAndFsSupport)}</td>
        <td>${escapeHtml(fw.maturityAndDx.productionRisk)}</td>
        <td class="num">${fw.scores.extraction}/5</td>
        <td class="num">${fw.scores.retrieval}/5</td>
        <td class="num">${fw.scores.temporal}/5</td>
        <td class="num">${fw.scores.storageFlex}/5</td>
        <td class="num">${fw.scores.contextEfficiency}/5</td>
        <td class="num">${fw.scores.dx}/5</td>
      </tr>`
    )
    .join('\n');

  const codeImplTables = SUBSYSTEM_IMPLEMENTATION_TABS.map((tab) => {
    const diagramSpec = getDiagramForImplSubsystem(tab.key);
    const diagramHtml = diagramSpec ? renderDiagramToSvgString(diagramSpec) : '';
    const rows = frameworks
      .map((fw) => {
        const detail = (CODE_IMPLEMENTATIONS[fw.id] ?? []).find((d) => d.subsystem === tab.key);
        if (!detail) return '';
        return `
          <tr>
            <td><strong>${escapeHtml(fw.shortName)}</strong></td>
            <td>${renderSourceLinksHtml(fw.id, detail.sourceFiles)}</td>
            <td class="mono">${escapeHtml(detail.coreSymbols)}</td>
            <td>${escapeHtml(detail.mechanism)}</td>
          </tr>`;
      })
      .join('\n');

    return `
      <h3>${escapeHtml(tab.label)}（${escapeHtml(tab.shortDesc)}）</h3>
      ${tab.key === 'storage_engine' ? diagramHtml : ''}
      <table>
        <thead>
          <tr>
            <th>系统</th>
            <th>核心源码模块路径（点击跳转仓库）</th>
            <th>关键类 / 函数 / SQL 符号</th>
            <th>底层代码实现机制</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>`;
  }).join('\n');

  const deepDives = frameworks
    .map((fw) => {
      const links = getFrameworkLinks(fw.id);
      const flowDiagramHtml = FRAMEWORK_FLOW_DIAGRAMS[fw.id]
        ? renderDiagramToSvgString(FRAMEWORK_FLOW_DIAGRAMS[fw.id])
        : '';

      const repoLinkHtml = links
        ? `<a class="ext-link" href="${escapeHtml(links.repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(fw.repo)} ↗</a>`
        : escapeHtml(fw.repo);
      const secondaryLinkHtml = links?.secondaryRepoUrl
        ? ` · <a class="ext-link" href="${escapeHtml(links.secondaryRepoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(links.secondaryRepoLabel ?? 'Archive')} ↗</a>`
        : '';
      const docsLinkHtml = links
        ? ` · <a class="ext-link" href="${escapeHtml(links.docsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(links.docsLabel)} ↗</a>`
        : '';

      const implBlocks = getCodeImplementations(fw.id)
        .map(
          (impl) => `
          <div class="impl-box">
            <p><strong>${escapeHtml(impl.subsystemLabel)}：</strong>${renderSourceLinksHtml(fw.id, impl.sourceFiles)} <span class="muted">·</span> <span class="mono">${escapeHtml(impl.coreSymbols)}</span></p>
            <p>${escapeHtml(impl.mechanism)}</p>
            <pre><code>${escapeHtml(impl.codeExcerpt)}</code></pre>
          </div>`
        )
        .join('\n');

      return `
      <article class="card" id="fw-${escapeHtml(fw.id)}">
        <div class="card-head">
          <div>
            <h3>${escapeHtml(fw.name)} <span class="muted">(${repoLinkHtml}${secondaryLinkHtml})</span></h3>
            <p class="tagline">${escapeHtml(fw.tagline)}</p>
          </div>
          <div class="meta-line">${escapeHtml(fw.categoryLabel)} · ${escapeHtml(fw.language)} · ${escapeHtml(fw.license)} · ${escapeHtml(fw.starTier)}${docsLinkHtml}</div>
        </div>
        <p><strong>架构总述：</strong>${escapeHtml(fw.architectureSummary)}</p>
        <p><strong>存储底座档案：</strong>主推 ${escapeHtml(fw.storageProfile.primaryEngine)} ｜ PostgreSQL：${escapeHtml(fw.storageProfile.pgSupport)} ｜ Neo4j/图引擎：${escapeHtml(fw.storageProfile.neo4jSupport)} ｜ 部署形态：${escapeHtml(fw.storageProfile.deploymentFootprint)}</p>
        ${flowDiagramHtml}
        <ul>
          ${fw.architectureLayers.map((layer) => `<li>${escapeHtml(layer)}</li>`).join('')}
        </ul>
        <div class="grid-2">
          <div>
            <p><strong>1. 记忆分层建模：</strong>${escapeHtml(fw.functionalDetails.memoryHierarchy)}</p>
            <p><strong>2. 写入抽取管线：</strong>${escapeHtml(fw.functionalDetails.extractionPipeline)}</p>
            <p><strong>3. 冲突与双时态演化：</strong>${escapeHtml(fw.functionalDetails.conflictAndTemporal)}</p>
            <p><strong>4. 多路召回与重排：</strong>${escapeHtml(fw.functionalDetails.retrievalAndReranking)}</p>
          </div>
          <div>
            <p><strong>5. 异步巩固与衰减：</strong>${escapeHtml(fw.functionalDetails.consolidationAndDecay)}</p>
            <p><strong>6. 存储与索引细节：</strong>${escapeHtml(fw.functionalDetails.storageAndIndexing)}</p>
            <p><strong>7. 隔离与多智能体共享：</strong>${escapeHtml(fw.functionalDetails.isolationAndMultiAgent)}</p>
            <p><strong>8. 服务接口与集成协议：</strong>${escapeHtml(fw.functionalDetails.servingAndProtocols)}</p>
          </div>
        </div>
        <h4>核心代码实现与关键模块剖析</h4>
        ${implBlocks}
      </article>`;
    })
    .join('\n');

  const scenarioRows = scenarios
    .map((sc) => {
      const primary = frameworks.find((f) => f.id === sc.primaryId);
      const runnerUp = frameworks.find((f) => f.id === sc.runnerUpId);
      return `
      <tr>
        <td><strong>${escapeHtml(sc.title)}</strong><br/><span class="muted">${escapeHtml(sc.context)}</span></td>
        <td><a class="ext-link" href="#fw-${escapeHtml(sc.primaryId)}"><strong>${escapeHtml(primary?.name ?? sc.primaryId)}</strong></a></td>
        <td><a class="ext-link" href="#fw-${escapeHtml(sc.runnerUpId)}">${escapeHtml(runnerUp?.name ?? sc.runnerUpId)}</a></td>
        <td>${escapeHtml(sc.recommendedStorage)}</td>
        <td>${escapeHtml(sc.rationale)}</td>
        <td>${escapeHtml(sc.pitfallToAvoid)}</td>
      </tr>`;
    })
    .join('\n');

  const trendBlocks = trends
    .map(
      (tr) => `
      <div class="trend-item">
        <h4>${escapeHtml(tr.index)}. ${escapeHtml(tr.title)}</h4>
        <p>${escapeHtml(tr.summary)}</p>
        <p class="muted">工程佐证：${escapeHtml(tr.evidence)}</p>
      </div>`
    )
    .join('\n');

  const supplementRows = supplements
    .map((item) => {
      const links = getSupplementLinks(item.name);
      const linkList = links
        .map(
          (l) =>
            `<a class="ext-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)} ↗</a>`
        )
        .join(' · ');
      return `
      <tr>
        <td><strong>${escapeHtml(item.name)}</strong>${linkList ? `<br/><span class="muted">${linkList}</span>` : ''}</td>
        <td>${escapeHtml(item.owner)}</td>
        <td>${escapeHtml(item.positioning)}</td>
        <td>${escapeHtml(item.keyDifference)}</td>
      </tr>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>业界 AI Agent 记忆系统架构、存储选型与代码实现深度调研报告 (2026)</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; background: #FBF9F5; color: #1C1917; line-height: 1.65; margin: 0; padding: 40px 24px; }
    .container { max-width: 1240px; margin: 0 auto; }
    h1, h2, h3, h4 { font-family: Georgia, "Songti SC", serif; color: #1C1917; margin-top: 0; }
    h1 { font-size: 32px; margin-bottom: 8px; }
    h2 { font-size: 22px; margin-top: 44px; padding-bottom: 8px; border-bottom: 1px solid #E5DFD3; }
    h3 { font-size: 17px; margin-top: 28px; margin-bottom: 6px; }
    .meta-line { font-size: 13px; color: #57534E; margin-bottom: 16px; }
    .muted { color: #57534E; font-size: 12px; }
    .ext-link { color: #1E3A8A; text-decoration: none; border-bottom: 1px dashed rgba(30, 58, 138, 0.35); }
    .ext-link:hover { border-bottom-style: solid; color: #172554; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0 28px; background: #FFFFFF; border: 1px solid #E5DFD3; font-size: 12.5px; }
    th, td { border: 1px solid #E5DFD3; padding: 9px 11px; text-align: left; vertical-align: top; }
    th { background: #F3EFE7; font-weight: 600; color: #1C1917; }
    .num { font-family: ui-monospace, SFMono-Regular, monospace; text-align: right; white-space: nowrap; }
    .mono { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 11.5px; }
    .impl-box { border-top: 1px solid #E5DFD3; padding-top: 12px; margin-top: 12px; }
    .card { background: #FFFFFF; border: 1px solid #E5DFD3; padding: 20px 24px; margin-bottom: 20px; border-radius: 6px; }
    .card-head { border-bottom: 1px solid #E5DFD3; padding-bottom: 10px; margin-bottom: 12px; }
    .tagline { color: #1E3A8A; font-weight: 500; margin: 4px 0 0; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    pre { background: #1C1917; color: #FBF9F5; padding: 14px; border-radius: 6px; overflow-x: auto; font-size: 12px; }
    .trend-item { background: #FFFFFF; border: 1px solid #E5DFD3; padding: 16px 20px; margin-bottom: 12px; border-radius: 6px; }
    .diagram-figure { margin: 16px 0 22px; background: #FBF9F5; border: 1px solid #E5DFD3; border-radius: 6px; padding: 14px 16px; }
    .diagram-title { font-size: 13px; font-weight: 600; color: #1C1917; margin-bottom: 8px; }
    .diagram-caption { font-size: 11.5px; color: #57534E; margin-top: 8px; }
    @media (max-width: 768px) { .grid-2 { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="meta-line">2026 年 11 月 · 业界 AI Agent 记忆系统与存储引擎深度调研报告 · 涵盖 8 大开源框架与 6 类存储底座</div>
    <h1>业界 AI Agent 记忆系统架构设计、存储引擎对比与源码实现深度调研报告</h1>
    <p>本报告深度拆解 Mem0、Hindsight、OpenViking、LightRAG、Cognee、Graphiti (Zep)、Letta (MemGPT) 与 MemOS 八大主流开源记忆系统，系统对比其认知分层建模、写入提炼与冲突演化（ADD/UPDATE/DELETE vs 双时态失效 vs 后台反刍）、PostgreSQL (pgvector/tsvector/CTE/Apache AGE) 与 Neo4j/FalkorDB/Qdrant/VikingFS 存储底座架构取舍、多路召回重排、异步巩固机制及真实仓源码实现。</p>

    <h2>01. 八大开源记忆系统全景对比表</h2>
    <table>
      <thead>
        <tr>
          <th>系统与仓库链接</th>
          <th>流派与语言</th>
          <th>主推存储引擎</th>
          <th>记忆分层抽象</th>
          <th>写入抽取管线</th>
          <th>冲突与时序机制</th>
          <th>检索融合策略</th>
          <th>隔离与多智能体</th>
        </tr>
      </thead>
      <tbody>
        ${overviewRows}
      </tbody>
    </table>

    <h2>02. 六大功能子系统深度对比、PG vs Neo4j 存储基准与流程图</h2>
    ${subsystemTables}

    <h2>03. 六大子系统仓库源码路径与底层实现对照</h2>
    ${codeImplTables}

    <h2>04. PG/Neo4j 适配度、生产风险与七维评分矩阵</h2>
    <table>
      <thead>
        <tr>
          <th>系统</th>
          <th>协议与热度</th>
          <th>PostgreSQL (pgvector/AGE)</th>
          <th>Neo4j / 图引擎</th>
          <th>向量库与文件系统</th>
          <th>生产落地风险</th>
          <th class="num">抽取</th>
          <th class="num">检索</th>
          <th class="num">时序</th>
          <th class="num">存储</th>
          <th class="num">省流</th>
          <th class="num">DX</th>
        </tr>
      </thead>
      <tbody>
        ${storageAndScoringRows}
      </tbody>
    </table>

    <h2>05. 八大记忆系统单体架构、核心流程图与源码实现剖析</h2>
    ${deepDives}

    <h2>06. 适用场景与存储选型决策表</h2>
    <table>
      <thead>
        <tr>
          <th>典型工程场景</th>
          <th>首选记忆系统</th>
          <th>备选方案</th>
          <th>推荐存储底座</th>
          <th>选型核心依据</th>
          <th>落地避坑提示</th>
        </tr>
      </thead>
      <tbody>
        ${scenarioRows}
      </tbody>
    </table>

    <h2>07. 2026 技术演进趋势与周边生态图谱</h2>
    ${trendBlocks}
    <h3>周边关联生态与核心组件坐标</h3>
    <table>
      <thead>
        <tr>
          <th>项目 / 组件</th>
          <th>所属生态</th>
          <th>核心定位</th>
          <th>与八大记忆系统的关键差异</th>
        </tr>
      </thead>
      <tbody>
        ${supplementRows}
      </tbody>
    </table>
  </div>
</body>
</html>`;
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

function renderAgentSourceLinksHtml(frameworkId: string, sourceFiles: string): string {
  const links = parseAgentSourceFileLinks(frameworkId, sourceFiles);
  return links
    .map(
      (link) =>
        `<a class="ext-link mono" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)} ↗</a>`
    )
    .join(' <span class="muted">·</span> ');
}

export function generateAgentStandaloneHtmlReport(
  frameworks: AgentFramework[],
  scenarios: ScenarioRecommendation[],
  trends: TrendInsight[],
  functionalTopics: AgentFunctionalTopic[] = AGENT_FUNCTIONAL_TOPICS,
  supplements: EcosystemSupplement[] = AGENT_ECOSYSTEM_SUPPLEMENTS,
  sandboxBenchmarks: AgentSandboxBenchmark[] = AGENT_SANDBOX_BENCHMARKS
): string {
  const overviewRows = frameworks
    .map((fw) => {
      const links = getAgentLinks(fw.id);
      const repoHtml = links
        ? `<a class="ext-link" href="${escapeHtml(links.repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(fw.repo)} ↗</a>`
        : escapeHtml(fw.repo);
      const docsHtml = links
        ? `<a class="ext-link" href="${escapeHtml(links.docsUrl)}" target="_blank" rel="noopener noreferrer">文档 ↗</a>`
        : '';

      return `
      <tr>
        <td>
          <strong>${escapeHtml(fw.name)}</strong><br/>
          <span class="muted">${repoHtml}${docsHtml ? ` · ${docsHtml}` : ''}</span>
        </td>
        <td>${escapeHtml(fw.categoryLabel)}<br/><span class="muted">${escapeHtml(fw.language)} · ${escapeHtml(fw.starTier)}</span></td>
        <td>${escapeHtml(fw.capabilities.sandbox.summary)}</td>
        <td>${escapeHtml(fw.capabilities.permission.summary)}</td>
        <td>${escapeHtml(fw.capabilities.scheduling.summary)}</td>
        <td>${escapeHtml(fw.capabilities.memory.summary)}</td>
        <td>${escapeHtml(fw.capabilities.multiAgent.summary)}</td>
      </tr>`;
    })
    .join('\n');

  const sandboxBenchmarkTableHtml = `
    <h3>主流执行沙箱与运行时隔离技术横向基准（bwrap / Seatbelt / Landlock / Worktree / Docker / K8s）</h3>
    <table>
      <thead>
        <tr>
          <th>沙箱技术方案</th>
          <th>隔离边界与原理</th>
          <th>拉起启动开销</th>
          <th>网络与路径控制</th>
          <th>跨平台适配</th>
          <th>代表框架</th>
          <th>定位与工程局限</th>
        </tr>
      </thead>
      <tbody>
        ${sandboxBenchmarks
          .map(
            (item) => `
          <tr>
            <td><strong>${escapeHtml(item.name)}</strong><br/><span class="muted">${escapeHtml(item.category)}</span></td>
            <td>${escapeHtml(item.isolationBoundary)}</td>
            <td>${escapeHtml(item.startupOverhead)}</td>
            <td>${escapeHtml(item.networkAndFsControl)}</td>
            <td>${escapeHtml(item.crossPlatformSupport)}</td>
            <td>${escapeHtml(item.representativeFrameworks)}</td>
            <td><strong>适用：</strong>${escapeHtml(item.idealScenario)}<br/><span class="muted"><strong>局限：</strong>${escapeHtml(item.limitations)}</span></td>
          </tr>`
          )
          .join('\n')}
      </tbody>
    </table>`;

  const subsystemTables = functionalTopics
    .map((topic) => {
      const diagramHtml = AGENT_SUBSYSTEM_DIAGRAMS[topic.id]
        ? renderDiagramToSvgString(AGENT_SUBSYSTEM_DIAGRAMS[topic.id])
        : '';

      return `
      <h3>${escapeHtml(topic.title)}</h3>
      <p class="muted">${escapeHtml(topic.subtitle)}</p>
      <p><strong>核心工程结论：</strong>${escapeHtml(topic.engineeringTakeaway)}</p>
      ${diagramHtml}
      ${topic.id === 'sandbox' ? sandboxBenchmarkTableHtml : ''}
      <table>
        <thead>
          <tr>
            <th>Agent 框架</th>
            ${topic.columns.map((col) => `<th>${escapeHtml(col)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${topic.rows
            .map((row) => {
              const links = getAgentLinks(row.frameworkId);
              const nameHtml = links
                ? `<a class="ext-link" href="${escapeHtml(links.repoUrl)}" target="_blank" rel="noopener noreferrer"><strong>${escapeHtml(row.frameworkName)}</strong> ↗</a>`
                : `<strong>${escapeHtml(row.frameworkName)}</strong>`;
              return `
            <tr>
              <td>${nameHtml}</td>
              ${row.cells.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}
            </tr>`;
            })
            .join('\n')}
        </tbody>
      </table>`;
    })
    .join('\n');

  const codeImplTables = AGENT_SUBSYSTEM_IMPLEMENTATION_TABS.map((tab) => {
    const diagramSpec = getAgentDiagramForImplSubsystem(tab.key);
    const diagramHtml = diagramSpec ? renderDiagramToSvgString(diagramSpec) : '';
    const rows = frameworks
      .map((fw) => {
        const detail = (AGENT_CODE_IMPLEMENTATIONS[fw.id] ?? []).find(
          (d) => d.subsystem === tab.key
        );
        if (!detail) return '';
        return `
          <tr>
            <td><strong>${escapeHtml(fw.shortName)}</strong></td>
            <td>${renderAgentSourceLinksHtml(fw.id, detail.sourceFiles)}</td>
            <td class="mono">${escapeHtml(detail.coreSymbols)}</td>
            <td>${escapeHtml(detail.mechanism)}</td>
          </tr>`;
      })
      .join('\n');

    return `
      <h3>${escapeHtml(tab.label)}（${escapeHtml(tab.shortDesc)}）</h3>
      ${tab.key === 'sandbox' ? diagramHtml : ''}
      <table>
        <thead>
          <tr>
            <th>框架</th>
            <th>核心源码模块路径（点击直达仓库）</th>
            <th>关键类 / 函数 / 类型符号</th>
            <th>底层代码实现机制</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>`;
  }).join('\n');

  const deepDives = frameworks
    .map((fw) => {
      const links = getAgentLinks(fw.id);
      const flowDiagramHtml = AGENT_FLOW_DIAGRAMS[fw.id]
        ? renderDiagramToSvgString(AGENT_FLOW_DIAGRAMS[fw.id])
        : '';

      const repoLinkHtml = links
        ? `<a class="ext-link" href="${escapeHtml(links.repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(fw.repo)} ↗</a>`
        : escapeHtml(fw.repo);
      const secondaryLinkHtml = links?.secondaryRepoUrl
        ? ` · <a class="ext-link" href="${escapeHtml(links.secondaryRepoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(links.secondaryRepoLabel ?? 'App')} ↗</a>`
        : '';
      const docsLinkHtml = links
        ? ` · <a class="ext-link" href="${escapeHtml(links.docsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(links.docsLabel)} ↗</a>`
        : '';

      const implBlocks = getAgentCodeImplementations(fw.id)
        .map(
          (impl) => `
          <div class="impl-box">
            <p><strong>${escapeHtml(impl.subsystemLabel)}：</strong>${renderAgentSourceLinksHtml(fw.id, impl.sourceFiles)} <span class="muted">·</span> <span class="mono">${escapeHtml(impl.coreSymbols)}</span></p>
            <p>${escapeHtml(impl.mechanism)}</p>
            <pre><code>${escapeHtml(impl.codeExcerpt)}</code></pre>
          </div>`
        )
        .join('\n');

      return `
      <article class="card" id="fw-${escapeHtml(fw.id)}">
        <div class="card-head">
          <div>
            <h3>${escapeHtml(fw.name)} <span class="muted">(${repoLinkHtml}${secondaryLinkHtml})</span></h3>
            <p class="tagline">${escapeHtml(fw.tagline)}</p>
          </div>
          <div class="meta-line">${escapeHtml(fw.categoryLabel)} · ${escapeHtml(fw.language)} · ${escapeHtml(fw.license)} · ${escapeHtml(fw.starTier)}${docsLinkHtml}</div>
        </div>
        <p><strong>架构总述：</strong>${escapeHtml(fw.architectureSummary)}</p>
        <p><strong>运行时底座档案：</strong>隔离机制：${escapeHtml(fw.runtimeProfile.isolationModel)} ｜ 权限模型：${escapeHtml(fw.runtimeProfile.permissionModel)} ｜ 调度模型：${escapeHtml(fw.runtimeProfile.schedulingModel)}</p>
        ${flowDiagramHtml}
        <ul>
          ${fw.architectureLayers.map((layer) => `<li>${escapeHtml(layer)}</li>`).join('')}
        </ul>
        <div class="grid-2">
          <div>
            <p><strong>1. 执行沙箱隔离：</strong>${escapeHtml(fw.functionalDetails.sandboxArchitecture)}</p>
            <p><strong>2. 权限审批网关：</strong>${escapeHtml(fw.functionalDetails.permissionPipeline)}</p>
            <p><strong>3. 任务调度与循环：</strong>${escapeHtml(fw.functionalDetails.taskScheduling)}</p>
            <p><strong>4. 上下文与记忆管理：</strong>${escapeHtml(fw.functionalDetails.contextAndMemory)}</p>
          </div>
          <div>
            <p><strong>5. 多智能体协同：</strong>${escapeHtml(fw.functionalDetails.multiAgentTopology)}</p>
            <p><strong>6. 扩展协议生态：</strong>${escapeHtml(fw.functionalDetails.extensibilityAndProtocol)}</p>
            <p><strong>7. 恢复与可观测性：</strong>${escapeHtml(fw.functionalDetails.observabilityAndRecovery)}</p>
            <p><strong>8. 部署资源开销：</strong>${escapeHtml(fw.functionalDetails.runtimeFootprint)}</p>
          </div>
        </div>
        <h4>核心代码实现与关键模块剖析</h4>
        ${implBlocks}
      </article>`;
    })
    .join('\n');

  const scenarioRows = scenarios
    .map((sc) => {
      const primary = frameworks.find((f) => f.id === sc.primaryId);
      const runnerUp = frameworks.find((f) => f.id === sc.runnerUpId);
      return `
      <tr>
        <td><strong>${escapeHtml(sc.title)}</strong><br/><span class="muted">${escapeHtml(sc.context)}</span></td>
        <td><a class="ext-link" href="#fw-${escapeHtml(sc.primaryId)}"><strong>${escapeHtml(primary?.name ?? sc.primaryId)}</strong></a></td>
        <td><a class="ext-link" href="#fw-${escapeHtml(sc.runnerUpId)}">${escapeHtml(runnerUp?.name ?? sc.runnerUpId)}</a></td>
        <td>${escapeHtml(sc.recommendedStorage)}</td>
        <td>${escapeHtml(sc.rationale)}</td>
        <td>${escapeHtml(sc.pitfallToAvoid)}</td>
      </tr>`;
    })
    .join('\n');

  const trendBlocks = trends
    .map(
      (tr) => `
      <div class="trend-item">
        <h4>${escapeHtml(tr.index)}. ${escapeHtml(tr.title)}</h4>
        <p>${escapeHtml(tr.summary)}</p>
        <p class="muted">工程佐证：${escapeHtml(tr.evidence)}</p>
      </div>`
    )
    .join('\n');

  const supplementRows = supplements
    .map((item) => {
      const links = getAgentSupplementLinks(item.name);
      const linkList = links
        .map(
          (l) =>
            `<a class="ext-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)} ↗</a>`
        )
        .join(' · ');
      return `
      <tr>
        <td><strong>${escapeHtml(item.name)}</strong>${linkList ? `<br/><span class="muted">${linkList}</span>` : ''}</td>
        <td>${escapeHtml(item.owner)}</td>
        <td>${escapeHtml(item.positioning)}</td>
        <td>${escapeHtml(item.keyDifference)}</td>
      </tr>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>业界 AI Agent 框架架构、沙箱权限、调度协同与源码实现深度调研报告 (2026)</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; background: #FBF9F5; color: #1C1917; line-height: 1.65; margin: 0; padding: 40px 24px; }
    .container { max-width: 1240px; margin: 0 auto; }
    h1, h2, h3, h4 { font-family: Georgia, "Songti SC", serif; color: #1C1917; margin-top: 0; }
    h1 { font-size: 32px; margin-bottom: 8px; }
    h2 { font-size: 22px; margin-top: 44px; padding-bottom: 8px; border-bottom: 1px solid #E5DFD3; }
    h3 { font-size: 17px; margin-top: 28px; margin-bottom: 6px; }
    .meta-line { font-size: 13px; color: #57534E; margin-bottom: 16px; }
    .muted { color: #57534E; font-size: 12px; }
    .ext-link { color: #1E3A8A; text-decoration: none; border-bottom: 1px dashed rgba(30, 58, 138, 0.35); }
    .ext-link:hover { border-bottom-style: solid; color: #172554; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0 28px; background: #FFFFFF; border: 1px solid #E5DFD3; font-size: 12.5px; }
    th, td { border: 1px solid #E5DFD3; padding: 9px 11px; text-align: left; vertical-align: top; }
    th { background: #F3EFE7; font-weight: 600; color: #1C1917; }
    .mono { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 11.5px; }
    .impl-box { border-top: 1px solid #E5DFD3; padding-top: 12px; margin-top: 12px; }
    .card { background: #FFFFFF; border: 1px solid #E5DFD3; padding: 20px 24px; margin-bottom: 20px; border-radius: 6px; }
    .card-head { border-bottom: 1px solid #E5DFD3; padding-bottom: 10px; margin-bottom: 12px; }
    .tagline { color: #1E3A8A; font-weight: 500; margin: 4px 0 0; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    pre { background: #1C1917; color: #FBF9F5; padding: 14px; border-radius: 6px; overflow-x: auto; font-size: 12px; }
    .trend-item { background: #FFFFFF; border: 1px solid #E5DFD3; padding: 16px 20px; margin-bottom: 12px; border-radius: 6px; }
    .diagram-figure { margin: 16px 0 22px; background: #FBF9F5; border: 1px solid #E5DFD3; border-radius: 6px; padding: 14px 16px; }
    .diagram-title { font-size: 13px; font-weight: 600; color: #1C1917; margin-bottom: 8px; }
    .diagram-caption { font-size: 11.5px; color: #57534E; margin-top: 8px; }
    @media (max-width: 768px) { .grid-2 { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="meta-line">2026 年 11 月 · 业界开源 AI Agent 框架深度调研报告 · 涵盖 8 大开源框架与 6 类沙箱隔离技术</div>
    <h1>业界 AI Agent 框架架构设计、核心机制与源码实现深度调研报告</h1>
    <p>本报告深度拆解 OpenCode、DSH (DeepSeek Harness)、Pi、OpenAI Codex CLI、Goose、Cline、OpenHands SDK 与 LangGraph 八大开源智能体框架，系统对比其四级沙箱隔离（bwrap / Seatbelt / Landlock / Worktree / Docker / K8s）、权限与 AST 防注入、定时调度与 Pregel 状态机、上下文压缩（Compaction / Condenser）、多智能体协同、生态成熟度及真实仓库源码实现。</p>

    <h2>01. 八大开源 Agent 框架全景对比表</h2>
    <table>
      <thead>
        <tr>
          <th>框架与仓库链接</th>
          <th>流派与语言</th>
          <th>沙箱与执行隔离</th>
          <th>权限与审批网关</th>
          <th>调度与主循环</th>
          <th>记忆与上下文压缩</th>
          <th>多智能体协同</th>
        </tr>
      </thead>
      <tbody>
        ${overviewRows}
      </tbody>
    </table>

    <h2>02. 六大功能子系统深度对比、沙箱隔离基准与流程图</h2>
    ${subsystemTables}

    <h2>03. 六大子系统仓库源码路径与底层实现对照</h2>
    ${codeImplTables}

    <h2>04. 八大 Agent 框架单体架构、核心流程图与源码实现剖析</h2>
    ${deepDives}

    <h2>05. 适用场景与技术选型决策表</h2>
    <table>
      <thead>
        <tr>
          <th>典型工程场景</th>
          <th>首选框架</th>
          <th>备选方案</th>
          <th>推荐底座与环境</th>
          <th>选型核心依据</th>
          <th>落地避坑提示</th>
        </tr>
      </thead>
      <tbody>
        ${scenarioRows}
      </tbody>
    </table>

    <h2>06. 2026 技术演进趋势与周边生态图谱</h2>
    ${trendBlocks}
    <h3>周边关联框架与生态参考坐标</h3>
    <table>
      <thead>
        <tr>
          <th>框架 / SDK</th>
          <th>所属生态</th>
          <th>核心定位</th>
          <th>与八大深度调研框架的关键差异</th>
        </tr>
      </thead>
      <tbody>
        ${supplementRows}
      </tbody>
    </table>
  </div>
</body>
</html>`;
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

function renderSandboxSourceLinksHtml(frameworkId: string, sourceFiles: string): string {
  const links = parseSandboxSourceFileLinks(frameworkId, sourceFiles);
  return links
    .map(
      (link) =>
        `<a class="ext-link mono" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)} ↗</a>`
    )
    .join(' <span class="muted">·</span> ');
}

export function generateSandboxStandaloneHtmlReport(
  frameworks: SandboxFramework[],
  scenarios: ScenarioRecommendation[],
  trends: TrendInsight[],
  functionalTopics: SandboxFunctionalTopic[] = SANDBOX_FUNCTIONAL_TOPICS,
  supplements: EcosystemSupplement[] = SANDBOX_ECOSYSTEM_SUPPLEMENTS,
  substrateBenchmarks: SandboxSubstrateBenchmark[] = SANDBOX_SUBSTRATE_BENCHMARKS
): string {
  const overviewRows = frameworks
    .map((fw) => {
      const links = getSandboxLinks(fw.id);
      const repoHtml = links
        ? `<a class="ext-link" href="${escapeHtml(links.repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(fw.repo)} ↗</a>`
        : escapeHtml(fw.repo);
      const docsHtml = links
        ? `<a class="ext-link" href="${escapeHtml(links.docsUrl)}" target="_blank" rel="noopener noreferrer">文档 ↗</a>`
        : '';

      return `
      <tr>
        <td>
          <strong>${escapeHtml(fw.name)}</strong><br/>
          <span class="muted">${repoHtml}${docsHtml ? ` · ${docsHtml}` : ''}</span>
        </td>
        <td>${escapeHtml(fw.categoryLabel)}<br/><span class="muted">${escapeHtml(fw.language)} · ${escapeHtml(fw.starTier)}</span></td>
        <td>${escapeHtml(fw.capabilities.isolationModel.summary)}</td>
        <td>${escapeHtml(fw.capabilities.snapshotAndBoot.summary)}</td>
        <td>${escapeHtml(fw.capabilities.filesystemAndIo.summary)}</td>
        <td>${escapeHtml(fw.capabilities.networkAndVault.summary)}</td>
        <td>${escapeHtml(fw.capabilities.execAndControlPlane.summary)}</td>
      </tr>`;
    })
    .join('\n');

  const substrateBenchmarkTableHtml = `
    <h3>主流沙箱隔离技术底座横向基准（MicroVM / 用户态内核 / OS 原生 / Wasm）</h3>
    <table>
      <thead>
        <tr>
          <th>隔离技术底座</th>
          <th>隔离边界与攻击面</th>
          <th>冷启延迟与内存底噪</th>
          <th>快照与写时复制 (CoW)</th>
          <th>系统调用与设备透传</th>
          <th>代表项目</th>
          <th>定位与工程局限</th>
        </tr>
      </thead>
      <tbody>
        ${substrateBenchmarks
          .map(
            (item) => `
          <tr>
            <td><strong>${escapeHtml(item.name)}</strong><br/><span class="muted">${escapeHtml(item.category)}</span></td>
            <td>${escapeHtml(item.isolationBoundary)}</td>
            <td>${escapeHtml(item.coldStartAndMem)}</td>
            <td>${escapeHtml(item.snapshotAndCow)}</td>
            <td>${escapeHtml(item.syscallAndDevice)}</td>
            <td>${escapeHtml(item.representativeSystems)}</td>
            <td><strong>适用：</strong>${escapeHtml(item.idealScenario)}<br/><span class="muted"><strong>局限：</strong>${escapeHtml(item.limitations)}</span></td>
          </tr>`
          )
          .join('\n')}
      </tbody>
    </table>`;

  const subsystemTables = functionalTopics
    .map((topic) => {
      const diagramHtml = SANDBOX_SUBSYSTEM_DIAGRAMS[topic.id]
        ? renderDiagramToSvgString(SANDBOX_SUBSYSTEM_DIAGRAMS[topic.id])
        : '';

      return `
      <h3>${escapeHtml(topic.title)}</h3>
      <p class="muted">${escapeHtml(topic.subtitle)}</p>
      <p><strong>核心工程结论：</strong>${escapeHtml(topic.engineeringTakeaway)}</p>
      ${diagramHtml}
      ${topic.id === 'isolation' ? substrateBenchmarkTableHtml : ''}
      <table>
        <thead>
          <tr>
            <th>沙箱项目</th>
            ${topic.columns.map((col) => `<th>${escapeHtml(col)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${topic.rows
            .map((row) => {
              const links = getSandboxLinks(row.frameworkId);
              const nameHtml = links
                ? `<a class="ext-link" href="${escapeHtml(links.repoUrl)}" target="_blank" rel="noopener noreferrer"><strong>${escapeHtml(row.frameworkName)}</strong> ↗</a>`
                : `<strong>${escapeHtml(row.frameworkName)}</strong>`;
              return `
            <tr>
              <td>${nameHtml}</td>
              ${row.cells.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}
            </tr>`;
            })
            .join('\n')}
        </tbody>
      </table>`;
    })
    .join('\n');

  const codeImplTables = SANDBOX_SUBSYSTEM_IMPLEMENTATION_TABS.map((tab) => {
    const diagramSpec = getSandboxDiagramForImplSubsystem(tab.key);
    const diagramHtml = diagramSpec ? renderDiagramToSvgString(diagramSpec) : '';
    const rows = frameworks
      .map((fw) => {
        const detail = (SANDBOX_CODE_IMPLEMENTATIONS[fw.id] ?? []).find(
          (d) => d.subsystem === tab.key
        );
        if (!detail) return '';
        return `
          <tr>
            <td><strong>${escapeHtml(fw.shortName)}</strong></td>
            <td>${renderSandboxSourceLinksHtml(fw.id, detail.sourceFiles)}</td>
            <td class="mono">${escapeHtml(detail.coreSymbols)}</td>
            <td>${escapeHtml(detail.mechanism)}</td>
          </tr>`;
      })
      .join('\n');

    return `
      <h3>${escapeHtml(tab.label)}（${escapeHtml(tab.shortDesc)}）</h3>
      ${tab.key === 'isolation' ? diagramHtml : ''}
      <table>
        <thead>
          <tr>
            <th>沙箱项目</th>
            <th>核心源码模块路径（点击直达仓库）</th>
            <th>关键类 / 函数 / 类型符号</th>
            <th>底层代码实现机制</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>`;
  }).join('\n');

  const deepDives = frameworks
    .map((fw) => {
      const links = getSandboxLinks(fw.id);
      const flowDiagramHtml = SANDBOX_FLOW_DIAGRAMS[fw.id]
        ? renderDiagramToSvgString(SANDBOX_FLOW_DIAGRAMS[fw.id])
        : '';

      const repoLinkHtml = links
        ? `<a class="ext-link" href="${escapeHtml(links.repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(fw.repo)} ↗</a>`
        : escapeHtml(fw.repo);
      const secondaryLinkHtml = links?.secondaryRepoUrl
        ? ` · <a class="ext-link" href="${escapeHtml(links.secondaryRepoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(links.secondaryRepoLabel ?? 'Runtime')} ↗</a>`
        : '';
      const docsLinkHtml = links
        ? ` · <a class="ext-link" href="${escapeHtml(links.docsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(links.docsLabel)} ↗</a>`
        : '';

      const implBlocks = getSandboxCodeImplementations(fw.id)
        .map(
          (impl) => `
          <div class="impl-box">
            <p><strong>${escapeHtml(impl.subsystemLabel)}：</strong>${renderSandboxSourceLinksHtml(fw.id, impl.sourceFiles)} <span class="muted">·</span> <span class="mono">${escapeHtml(impl.coreSymbols)}</span></p>
            <p>${escapeHtml(impl.mechanism)}</p>
            <pre><code>${escapeHtml(impl.codeExcerpt)}</code></pre>
          </div>`
        )
        .join('\n');

      return `
      <article class="card" id="fw-${escapeHtml(fw.id)}">
        <div class="card-head">
          <div>
            <h3>${escapeHtml(fw.name)} <span class="muted">(${repoLinkHtml}${secondaryLinkHtml})</span></h3>
            <p class="tagline">${escapeHtml(fw.tagline)}</p>
          </div>
          <div class="meta-line">${escapeHtml(fw.categoryLabel)} · ${escapeHtml(fw.language)} · ${escapeHtml(fw.license)} · ${escapeHtml(fw.starTier)}${docsLinkHtml}</div>
        </div>
        <p><strong>架构总述：</strong>${escapeHtml(fw.architectureSummary)}</p>
        <p><strong>沙箱运行时档案：</strong>隔离机制：${escapeHtml(fw.runtimeProfile.isolationLayer)} ｜ 冷启动：${escapeHtml(fw.runtimeProfile.coldStartLatency)} ｜ 快照机制：${escapeHtml(fw.runtimeProfile.snapshotMechanism)}</p>
        ${flowDiagramHtml}
        <ul>
          ${fw.architectureLayers.map((layer) => `<li>${escapeHtml(layer)}</li>`).join('')}
        </ul>
        <div class="grid-2">
          <div>
            <p><strong>1. 内核与硬件隔离：</strong>${escapeHtml(fw.functionalDetails.kernelIsolation)}</p>
            <p><strong>2. 冷启动与快照恢复：</strong>${escapeHtml(fw.functionalDetails.coldStartAndSnapshot)}</p>
            <p><strong>3. 文件系统与 CoW 卷：</strong>${escapeHtml(fw.functionalDetails.filesystemAndPersistence)}</p>
            <p><strong>4. 出站防线与凭据保险库：</strong>${escapeHtml(fw.functionalDetails.networkEgressAndVault)}</p>
          </div>
          <div>
            <p><strong>5. Guest 守护与协议：</strong>${escapeHtml(fw.functionalDetails.guestDaemonAndProtocol)}</p>
            <p><strong>6. 控制面池化与生命周期：</strong>${escapeHtml(fw.functionalDetails.orchestrationAndPool)}</p>
            <p><strong>7. 观测审计与资源限额：</strong>${escapeHtml(fw.functionalDetails.observabilityAndLimits)}</p>
            <p><strong>8. 跨平台与 GPU 支持：</strong>${escapeHtml(fw.functionalDetails.crossPlatformAndGpu)}</p>
          </div>
        </div>
        <h4>核心代码实现与关键模块剖析</h4>
        ${implBlocks}
      </article>`;
    })
    .join('\n');

  const scenarioRows = scenarios
    .map((sc) => {
      const primary = frameworks.find((f) => f.id === sc.primaryId);
      const runnerUp = frameworks.find((f) => f.id === sc.runnerUpId);
      return `
      <tr>
        <td><strong>${escapeHtml(sc.title)}</strong><br/><span class="muted">${escapeHtml(sc.context)}</span></td>
        <td><a class="ext-link" href="#fw-${escapeHtml(sc.primaryId)}"><strong>${escapeHtml(primary?.name ?? sc.primaryId)}</strong></a></td>
        <td><a class="ext-link" href="#fw-${escapeHtml(sc.runnerUpId)}">${escapeHtml(runnerUp?.name ?? sc.runnerUpId)}</a></td>
        <td>${escapeHtml(sc.recommendedStorage)}</td>
        <td>${escapeHtml(sc.rationale)}</td>
        <td>${escapeHtml(sc.pitfallToAvoid)}</td>
      </tr>`;
    })
    .join('\n');

  const trendBlocks = trends
    .map(
      (tr) => `
      <div class="trend-item">
        <h4>${escapeHtml(tr.index)}. ${escapeHtml(tr.title)}</h4>
        <p>${escapeHtml(tr.summary)}</p>
        <p class="muted">工程佐证：${escapeHtml(tr.evidence)}</p>
      </div>`
    )
    .join('\n');

  const supplementRows = supplements
    .map((item) => {
      const links = getSandboxSupplementLinks(item.name);
      const linkList = links
        .map(
          (l) =>
            `<a class="ext-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)} ↗</a>`
        )
        .join(' · ');
      return `
      <tr>
        <td><strong>${escapeHtml(item.name)}</strong>${linkList ? `<br/><span class="muted">${linkList}</span>` : ''}</td>
        <td>${escapeHtml(item.owner)}</td>
        <td>${escapeHtml(item.positioning)}</td>
        <td>${escapeHtml(item.keyDifference)}</td>
      </tr>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>业界 AI Agent 沙箱隔离架构、安全内核与源码实现深度调研报告 (2026)</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; background: #FBF9F5; color: #1C1917; line-height: 1.65; margin: 0; padding: 40px 24px; }
    .container { max-width: 1240px; margin: 0 auto; }
    h1, h2, h3, h4 { font-family: Georgia, "Songti SC", serif; color: #1C1917; margin-top: 0; }
    h1 { font-size: 32px; margin-bottom: 8px; }
    h2 { font-size: 22px; margin-top: 44px; padding-bottom: 8px; border-bottom: 1px solid #E5DFD3; }
    h3 { font-size: 17px; margin-top: 28px; margin-bottom: 6px; }
    .meta-line { font-size: 13px; color: #57534E; margin-bottom: 16px; }
    .muted { color: #57534E; font-size: 12px; }
    .ext-link { color: #1E3A8A; text-decoration: none; border-bottom: 1px dashed rgba(30, 58, 138, 0.35); }
    .ext-link:hover { border-bottom-style: solid; color: #172554; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0 28px; background: #FFFFFF; border: 1px solid #E5DFD3; font-size: 12.5px; }
    th, td { border: 1px solid #E5DFD3; padding: 9px 11px; text-align: left; vertical-align: top; }
    th { background: #F3EFE7; font-weight: 600; color: #1C1917; }
    .mono { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 11.5px; }
    .impl-box { border-top: 1px solid #E5DFD3; padding-top: 12px; margin-top: 12px; }
    .card { background: #FFFFFF; border: 1px solid #E5DFD3; padding: 20px 24px; margin-bottom: 20px; border-radius: 6px; }
    .card-head { border-bottom: 1px solid #E5DFD3; padding-bottom: 10px; margin-bottom: 12px; }
    .tagline { color: #1E3A8A; font-weight: 500; margin: 4px 0 0; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    pre { background: #1C1917; color: #FBF9F5; padding: 14px; border-radius: 6px; overflow-x: auto; font-size: 12px; }
    .trend-item { background: #FFFFFF; border: 1px solid #E5DFD3; padding: 16px 20px; margin-bottom: 12px; border-radius: 6px; }
    .diagram-figure { margin: 16px 0 22px; background: #FBF9F5; border: 1px solid #E5DFD3; border-radius: 6px; padding: 14px 16px; }
    .diagram-title { font-size: 13px; font-weight: 600; color: #1C1917; margin-bottom: 8px; }
    .diagram-caption { font-size: 11.5px; color: #57534E; margin-top: 8px; }
    @media (max-width: 768px) { .grid-2 { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="meta-line">2026 年 12 月 · 业界先进 AI Agent 沙箱深度调研报告 · 涵盖 8 大开源沙箱引擎与 6 类隔离技术底座</div>
    <h1>业界 AI Agent 沙箱隔离架构、安全内核与源码实现深度调研报告</h1>
    <p>本报告系统调研 Firecracker、gVisor (runsc)、Kata Containers、libkrun 四大虚拟化/内核隔离底座与 E2B Sandbox、OpenSandbox、microsandbox、Kubernetes Agent Sandbox 四大云原生 Agent 沙箱编排平台，深入拆解 KVM / 用户态内核、UFFD 按需缺页快照、NBD/Gofer/Virtio-fs 写时复制磁盘、Active Credential Vault 防秘钥泄露代理、envd/execd/agentd 数据面协议及真实仓源码实现。</p>

    <h2>01. 八大开源沙箱与隔离引擎全景对比表</h2>
    <table>
      <thead>
        <tr>
          <th>项目与仓库链接</th>
          <th>阵营与实现语言</th>
          <th>内核与硬件隔离机制</th>
          <th>冷启动与快照克隆</th>
          <th>文件系统与 CoW 持久</th>
          <th>出站网络与凭据安全</th>
          <th>控制面与执行协议</th>
        </tr>
      </thead>
      <tbody>
        ${overviewRows}
      </tbody>
    </table>

    <h2>02. 六大安全与运行时子系统对比、隔离底座基准与流程图</h2>
    ${subsystemTables}

    <h2>03. 六大子系统仓库源码路径与底层实现对照</h2>
    ${codeImplTables}

    <h2>04. 八大沙箱架构、核心流程图与源码实现剖析</h2>
    ${deepDives}

    <h2>05. 适用场景与沙箱基础设施选型决策表</h2>
    <table>
      <thead>
        <tr>
          <th>典型工程场景</th>
          <th>首选沙箱方案</th>
          <th>备选方案</th>
          <th>推荐技术栈组合</th>
          <th>选型核心依据</th>
          <th>落地避坑提示</th>
        </tr>
      </thead>
      <tbody>
        ${scenarioRows}
      </tbody>
    </table>

    <h2>06. 2026 沙箱技术演进趋势与周边生态图谱</h2>
    ${trendBlocks}
    <h3>周边商业云与嵌入式生态参考坐标</h3>
    <table>
      <thead>
        <tr>
          <th>项目 / 平台</th>
          <th>所属生态</th>
          <th>核心定位</th>
          <th>与八大开源调研项目的关键差异</th>
        </tr>
      </thead>
      <tbody>
        ${supplementRows}
      </tbody>
    </table>
  </div>
</body>
</html>`;
}

