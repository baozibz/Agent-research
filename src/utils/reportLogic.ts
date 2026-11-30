import {
  FUNCTIONAL_SUBSYSTEM_TOPICS,
  type AgentFramework,
  type FrameworkCategory,
  type FunctionalSubsystemTopic,
  type ScenarioRecommendation,
  type TrendInsight,
} from '../data/frameworks';

export type CategoryFilter = 'all' | FrameworkCategory;
export type MatrixViewMode = 'overview' | 'tools' | 'security' | 'memory' | 'ecosystem';
export type SortField = 'default' | 'stars' | 'sandbox' | 'dx';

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
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

export function sortFrameworks(
  frameworks: AgentFramework[],
  sortBy: SortField
): AgentFramework[] {
  if (sortBy === 'default') return [...frameworks];

  return [...frameworks].sort((a, b) => {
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

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function generateStandaloneHtmlReport(
  frameworks: AgentFramework[],
  scenarios: ScenarioRecommendation[],
  trends: TrendInsight[],
  functionalTopics: FunctionalSubsystemTopic[] = FUNCTIONAL_SUBSYSTEM_TOPICS
): string {
  const overviewRows = frameworks
    .map(
      (fw) => `
      <tr>
        <td><strong>${escapeHtml(fw.name)}</strong><br/><span class="muted">${escapeHtml(fw.repo)}</span></td>
        <td>${escapeHtml(fw.categoryLabel)}<br/><span class="muted">${escapeHtml(fw.language)}</span></td>
        <td>${escapeHtml(fw.functionalDetails.builtInTools)}</td>
        <td>${escapeHtml(fw.functionalDetails.sandboxBackend)}</td>
        <td>${escapeHtml(fw.functionalDetails.guardrailsAndLoops)}</td>
        <td>${escapeHtml(fw.functionalDetails.schedulingAndSteering)}</td>
        <td>${escapeHtml(fw.functionalDetails.longTermMemoryGovernance)}</td>
        <td>${escapeHtml(fw.capabilities.multiAgent.summary)}</td>
      </tr>`
    )
    .join('\n');

  const subsystemTables = functionalTopics
    .map(
      (topic) => `
      <h3>${escapeHtml(topic.title)}</h3>
      <p class="muted">${escapeHtml(topic.subtitle)}</p>
      <p><strong>工程结论：</strong>${escapeHtml(topic.engineeringTakeaway)}</p>
      <table>
        <thead>
          <tr>
            <th>框架</th>
            ${topic.columns.map((col) => `<th>${escapeHtml(col)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${topic.rows
            .map(
              (row) => `
            <tr>
              <td><strong>${escapeHtml(row.frameworkName)}</strong></td>
              ${row.cells.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}
            </tr>`
            )
            .join('\n')}
        </tbody>
      </table>`
    )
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

  const deepDives = frameworks
    .map(
      (fw) => `
      <article class="card">
        <div class="card-head">
          <div>
            <h3>${escapeHtml(fw.name)} <span class="muted">(${escapeHtml(fw.repo)})</span></h3>
            <p class="tagline">${escapeHtml(fw.tagline)}</p>
          </div>
          <div class="meta-line">${escapeHtml(fw.categoryLabel)} · ${escapeHtml(fw.language)} · ${escapeHtml(fw.license)} · ${escapeHtml(fw.starTier)}</div>
        </div>
        <p><strong>架构总述：</strong>${escapeHtml(fw.architectureSummary)}</p>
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
        <pre><code>${escapeHtml(fw.codeSnippet)}</code></pre>
      </article>`
    )
    .join('\n');

  const scenarioRows = scenarios
    .map((sc) => {
      const primary = frameworks.find((f) => f.id === sc.primaryId);
      const runnerUp = frameworks.find((f) => f.id === sc.runnerUpId);
      return `
      <tr>
        <td><strong>${escapeHtml(sc.title)}</strong><br/><span class="muted">${escapeHtml(sc.context)}</span></td>
        <td><strong>${escapeHtml(primary?.name ?? sc.primaryId)}</strong></td>
        <td>${escapeHtml(runnerUp?.name ?? sc.runnerUpId)}</td>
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
    table { width: 100%; border-collapse: collapse; margin: 16px 0 28px; background: #FFFFFF; border: 1px solid #E5DFD3; font-size: 12.5px; }
    th, td { border: 1px solid #E5DFD3; padding: 9px 11px; text-align: left; vertical-align: top; }
    th { background: #F3EFE7; font-weight: 600; color: #1C1917; }
    .num { font-family: ui-monospace, SFMono-Regular, monospace; text-align: right; white-space: nowrap; }
    .card { background: #FFFFFF; border: 1px solid #E5DFD3; padding: 20px 24px; margin-bottom: 20px; border-radius: 6px; }
    .card-head { border-bottom: 1px solid #E5DFD3; padding-bottom: 10px; margin-bottom: 12px; }
    .tagline { color: #1E3A8A; font-weight: 500; margin: 4px 0 0; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    pre { background: #1C1917; color: #FBF9F5; padding: 14px; border-radius: 6px; overflow-x: auto; font-size: 12px; }
    .trend-item { background: #FFFFFF; border: 1px solid #E5DFD3; padding: 16px 20px; margin-bottom: 12px; border-radius: 6px; }
    @media (max-width: 768px) { .grid-2 { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="meta-line">2026 年 11 月 · 深度架构与功能调研报告 · 涵盖 8 大主流开源 Agent 框架</div>
    <h1>开源 AI Agent 框架架构设计、核心功能机制与生态深度对比报告</h1>
    <p>本报告聚焦 OpenCode、DeepSeek Harness (dsh)、Pi (pi-mono)、OpenHands、Goose、LangGraph、CrewAI 与 AutoGen 八大代表性开源框架，深入拆解其内置工具链、OS 沙箱隔离、权限与防死循环熔断、Shadow-Git/DAG 状态回滚、上下文压缩与 KV Cache 优化、跨会话记忆治理、调度/纠偏机制及服务化接口。</p>

    <h2>01. 核心功能机制全景对比表</h2>
    <table>
      <thead>
        <tr>
          <th>框架与仓库</th>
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

    <h2>02. 五大功能子系统专题深度对比</h2>
    ${subsystemTables}

    <h2>03. 安全态势、状态恢复、无头接口与评分对照表</h2>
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

    <h2>04. 八大框架深度架构与功能剖析</h2>
    ${deepDives}

    <h2>05. 适用场景与选型决策表</h2>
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

    <h2>06. 2026 技术演进趋势与架构共识</h2>
    ${trendBlocks}
  </div>
</body>
</html>`;
}
