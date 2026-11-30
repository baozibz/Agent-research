import {
  ECOSYSTEM_SUPPLEMENTS,
  FUNCTIONAL_SUBSYSTEM_TOPICS,
  type AgentFramework,
  type EcosystemSupplement,
  type FrameworkCategory,
  type FunctionalSubsystemTopic,
  type ScenarioRecommendation,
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
import { FRAMEWORK_FLOW_DIAGRAMS, SUBSYSTEM_DIAGRAMS } from '../data/diagrams';
import {
  getFrameworkLinks,
  getSupplementLinks,
  parseSourceFileLinks,
} from '../data/frameworkLinks';
import { renderDiagramToSvgString } from './diagramRenderer';

export type CategoryFilter = 'all' | FrameworkCategory;
export type MatrixViewMode = 'overview' | 'tools' | 'security' | 'memory' | 'ecosystem';
export type SortField = 'default' | 'taskFit' | 'stars' | 'sandbox' | 'dx';

export type CompatibilityTier = 'best' | 'good' | 'fair';

export interface FrameworkCompatibilityResult {
  framework: AgentFramework;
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

export function evaluateTaskCompatibility(
  frameworks: AgentFramework[],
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
      avgScore >= 85 ? 'best' : avgScore >= 68 ? 'good' : 'fair';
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
  frameworks: AgentFramework[],
  category: CategoryFilter,
  query: string
): AgentFramework[] {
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
      fw.capabilities.sandbox.summary,
      fw.capabilities.permissions.summary,
      fw.capabilities.scheduling.summary,
      fw.capabilities.memory.summary,
      fw.capabilities.multiAgent.summary,
      fw.functionalDetails.builtInTools,
      fw.functionalDetails.sandboxBackend,
      fw.functionalDetails.guardrailsAndLoops,
      fw.functionalDetails.rollbackAndBranching,
      fw.functionalDetails.contextCompaction,
      fw.functionalDetails.longTermMemoryGovernance,
      fw.functionalDetails.schedulingAndSteering,
      fw.functionalDetails.serverAndHeadlessApi,
      implText,
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

export function sortFrameworks(
  frameworks: AgentFramework[],
  sortBy: SortField,
  compatibilityMap?: Record<string, FrameworkCompatibilityResult>
): AgentFramework[] {
  if (sortBy === 'default') return [...frameworks];

  return [...frameworks].sort((a, b) => {
    if (sortBy === 'taskFit' && compatibilityMap) {
      return (compatibilityMap[b.id]?.score ?? 0) - (compatibilityMap[a.id]?.score ?? 0);
    }
    if (sortBy === 'stars') {
      return b.starCountNumeric - a.starCountNumeric;
    }
    if (sortBy === 'sandbox') {
      return b.scores.sandbox - a.scores.sandbox || b.scores.permissions - a.scores.permissions;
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
      dimension: '内置工具链与协议',
      key: 'builtInTools',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.builtInTools,
      })),
    },
    {
      dimension: '沙箱底层与隔离',
      key: 'sandbox',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.sandboxBackend,
        score: fw.scores.sandbox,
      })),
    },
    {
      dimension: '权限引擎与熔断保护',
      key: 'permissions',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.guardrailsAndLoops,
        score: fw.scores.permissions,
      })),
    },
    {
      dimension: '状态回滚与分支机制',
      key: 'rollback',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.rollbackAndBranching,
      })),
    },
    {
      dimension: '上下文压缩与缓存',
      key: 'compaction',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.contextCompaction,
      })),
    },
    {
      dimension: '长期记忆与治理',
      key: 'memory',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.longTermMemoryGovernance,
        score: fw.scores.memory,
      })),
    },
    {
      dimension: '任务调度与实时纠偏',
      key: 'scheduling',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.schedulingAndSteering,
        score: fw.scores.scheduling,
      })),
    },
    {
      dimension: '无头运行与服务接口',
      key: 'serverApi',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: fw.functionalDetails.serverAndHeadlessApi,
      })),
    },
    {
      dimension: '多智能体协作拓扑',
      key: 'multiAgent',
      values: chosen.map((fw) => ({
        frameworkId: fw.id,
        frameworkName: fw.shortName,
        text: `${fw.capabilities.multiAgent.topology} — ${fw.capabilities.multiAgent.summary}`,
        score: fw.scores.multiAgent,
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
  frameworks: AgentFramework[],
  scenarios: ScenarioRecommendation[],
  trends: TrendInsight[],
  functionalTopics: FunctionalSubsystemTopic[] = FUNCTIONAL_SUBSYSTEM_TOPICS,
  supplements: EcosystemSupplement[] = ECOSYSTEM_SUPPLEMENTS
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
        <td>${escapeHtml(fw.categoryLabel)}<br/><span class="muted">${escapeHtml(fw.language)}</span></td>
        <td>${escapeHtml(fw.functionalDetails.builtInTools)}</td>
        <td>${escapeHtml(fw.functionalDetails.sandboxBackend)}</td>
        <td>${escapeHtml(fw.functionalDetails.guardrailsAndLoops)}</td>
        <td>${escapeHtml(fw.functionalDetails.schedulingAndSteering)}</td>
        <td>${escapeHtml(fw.functionalDetails.longTermMemoryGovernance)}</td>
        <td>${escapeHtml(fw.capabilities.multiAgent.summary)}</td>
      </tr>`;
    })
    .join('\n');

  const subsystemTables = functionalTopics
    .map((topic) => {
      const diagramHtml = SUBSYSTEM_DIAGRAMS[topic.id]
        ? renderDiagramToSvgString(SUBSYSTEM_DIAGRAMS[topic.id])
        : '';

      return `
      <h3>${escapeHtml(topic.title)}</h3>
      <p class="muted">${escapeHtml(topic.subtitle)}</p>
      <p><strong>工程结论：</strong>${escapeHtml(topic.engineeringTakeaway)}</p>
      ${diagramHtml}
      <table>
        <thead>
          <tr>
            <th>框架</th>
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

  const securityAndDxRows = frameworks
    .map(
      (fw) => `
      <tr>
        <td><strong>${escapeHtml(fw.shortName)}</strong></td>
        <td>${escapeHtml(fw.license)} · ${escapeHtml(fw.starTier)}</td>
        <td>${escapeHtml(fw.capabilities.sandbox.defaultPosture)}</td>
        <td>${escapeHtml(fw.functionalDetails.rollbackAndBranching)}</td>
        <td>${escapeHtml(fw.functionalDetails.serverAndHeadlessApi)}</td>
        <td>${escapeHtml(fw.maturityAndDx.productionRisk)}</td>
        <td class="num">${fw.scores.sandbox}/5</td>
        <td class="num">${fw.scores.permissions}/5</td>
        <td class="num">${fw.scores.ecosystem}/5</td>
        <td class="num">${fw.scores.dx}/5</td>
      </tr>`
    )
    .join('\n');

  const codeImplTables = SUBSYSTEM_IMPLEMENTATION_TABS.map((tab) => {
    const diagramHtml = SUBSYSTEM_DIAGRAMS[tab.key]
      ? renderDiagramToSvgString(SUBSYSTEM_DIAGRAMS[tab.key])
      : '';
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
      ${tab.key === 'tools' ? diagramHtml : ''}
      <table>
        <thead>
          <tr>
            <th>框架</th>
            <th>核心源码模块路径（点击跳转仓库）</th>
            <th>关键类 / 函数 / 协议符号</th>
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
      const docsLinkHtml = links
        ? `<a class="ext-link" href="${escapeHtml(links.docsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(links.docsLabel)} ↗</a>`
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
            <h3>${escapeHtml(fw.name)} <span class="muted">(${repoLinkHtml})</span></h3>
            <p class="tagline">${escapeHtml(fw.tagline)}</p>
          </div>
          <div class="meta-line">${escapeHtml(fw.categoryLabel)} · ${escapeHtml(fw.language)} · ${escapeHtml(fw.license)} · ${escapeHtml(fw.starTier)}${docsLinkHtml ? ` · ${docsLinkHtml}` : ''}</div>
        </div>
        <p><strong>架构总述：</strong>${escapeHtml(fw.architectureSummary)}</p>
        ${flowDiagramHtml}
        <ul>
          ${fw.architectureLayers.map((layer) => `<li>${escapeHtml(layer)}</li>`).join('')}
        </ul>
        <div class="grid-2">
          <div>
            <p><strong>内置工具链：</strong>${escapeHtml(fw.functionalDetails.builtInTools)}</p>
            <p><strong>沙箱底层：</strong>${escapeHtml(fw.functionalDetails.sandboxBackend)}</p>
            <p><strong>权限与熔断：</strong>${escapeHtml(fw.functionalDetails.guardrailsAndLoops)}</p>
            <p><strong>回滚与分支：</strong>${escapeHtml(fw.functionalDetails.rollbackAndBranching)}</p>
          </div>
          <div>
            <p><strong>上下文压缩与缓存：</strong>${escapeHtml(fw.functionalDetails.contextCompaction)}</p>
            <p><strong>长期记忆治理：</strong>${escapeHtml(fw.functionalDetails.longTermMemoryGovernance)}</p>
            <p><strong>任务调度与纠偏：</strong>${escapeHtml(fw.functionalDetails.schedulingAndSteering)}</p>
            <p><strong>无头服务接口：</strong>${escapeHtml(fw.functionalDetails.serverAndHeadlessApi)}</p>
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
  <title>开源 AI Agent 框架架构与功能深度调研报告 (2026)</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; background: #FBF9F5; color: #1C1917; line-height: 1.65; margin: 0; padding: 40px 24px; }
    .container { max-width: 1220px; margin: 0 auto; }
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
    <div class="meta-line">2026 年 11 月 · 深度架构与代码实现调研报告 · 涵盖 8 大主流开源 Agent 框架</div>
    <h1>开源 AI Agent 框架架构设计、核心功能机制与代码实现深度对比报告</h1>
    <p>本报告聚焦 OpenCode、DeepSeek Harness (dsh)、Pi (pi-mono)、OpenHands、Goose、LangGraph、CrewAI 与 AutoGen 八大代表性开源框架，深入拆解其内置工具链、OS 沙箱隔离、权限与防死循环熔断、Shadow-Git/DAG 状态回滚、上下文压缩与 KV Cache 优化、跨会话记忆治理、调度/纠偏机制、服务化接口、底层源码实现与各子系统控制流图。</p>

    <h2>01. 核心功能机制全景对比表</h2>
    <table>
      <thead>
        <tr>
          <th>框架与仓库链接</th>
          <th>流派与语言</th>
          <th>内置工具链</th>
          <th>沙箱底层机制</th>
          <th>权限与熔断保护</th>
          <th>任务调度与纠偏</th>
          <th>记忆与治理</th>
          <th>多智能体协作</th>
        </tr>
      </thead>
      <tbody>
        ${overviewRows}
      </tbody>
    </table>

    <h2>02. 五大功能子系统专题深度对比与流程示意图</h2>
    ${subsystemTables}

    <h2>03. 六大子系统源码实现与核心模块对照</h2>
    ${codeImplTables}

    <h2>04. 安全态势、状态恢复、无头接口与评分对照表</h2>
    <table>
      <thead>
        <tr>
          <th>框架</th>
          <th>协议与热度</th>
          <th>默认安全姿态</th>
          <th>状态回滚与分支</th>
          <th>无头与服务接口</th>
          <th>生产风险评估</th>
          <th class="num">沙箱</th>
          <th class="num">权限</th>
          <th class="num">生态</th>
          <th class="num">DX</th>
        </tr>
      </thead>
      <tbody>
        ${securityAndDxRows}
      </tbody>
    </table>

    <h2>05. 八大框架深度架构、流程图与源码实现剖析</h2>
    ${deepDives}

    <h2>06. 适用场景与选型决策表</h2>
    <table>
      <thead>
        <tr>
          <th>典型工程场景</th>
          <th>首选推荐</th>
          <th>备选方案</th>
          <th>选型核心依据</th>
          <th>落地避坑提示</th>
        </tr>
      </thead>
      <tbody>
        ${scenarioRows}
      </tbody>
    </table>

    <h2>07. 2026 技术演进趋势与周边关联生态图谱</h2>
    ${trendBlocks}
    <h3>周边关联生态参考坐标</h3>
    <table>
      <thead>
        <tr>
          <th>项目 / 套件</th>
          <th>所属生态</th>
          <th>核心定位</th>
          <th>与八大框架的关键差异</th>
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
