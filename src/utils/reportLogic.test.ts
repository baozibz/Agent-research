import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ECOSYSTEM_SUPPLEMENTS,
  FUNCTIONAL_SUBSYSTEM_TOPICS,
  MEMORY_FRAMEWORKS,
  SCENARIO_RECOMMENDATIONS,
  STORAGE_ENGINE_BENCHMARKS,
  TASK_PROFILES,
  TREND_INSIGHTS,
} from '../data/frameworks';
import {
  CODE_IMPLEMENTATIONS,
  SUBSYSTEM_IMPLEMENTATION_TABS,
} from '../data/codeImplementations';
import { FRAMEWORK_FLOW_DIAGRAMS, SUBSYSTEM_DIAGRAMS } from '../data/diagrams';
import {
  FRAMEWORK_LINKS,
  getSupplementLinks,
  parseSourceFileLinks,
} from '../data/frameworkLinks';
import { renderDiagramToSvgString, validateDiagramSpec } from './diagramRenderer';
import {
  buildSideBySideMatrix,
  evaluateTaskCompatibility,
  filterFrameworks,
  findCodeImplementation,
  findFunctionalTopicById,
  findScenarioById,
  generateStandaloneHtmlReport,
  getDiagramForImplSubsystem,
  mapTopicToImplSubsystem,
  sortFrameworks,
  buildAgentSideBySideMatrix,
  evaluateAgentTaskCompatibility,
  filterAgentFrameworks,
  findAgentCodeImplementation,
  generateAgentStandaloneHtmlReport,
  getAgentDiagramForImplSubsystem,
  mapAgentTopicToImplSubsystem,
  sortAgentFrameworks,
  buildSandboxSideBySideMatrix,
  evaluateSandboxTaskCompatibility,
  filterSandboxFrameworks,
  findSandboxCodeImplementation,
  generateSandboxStandaloneHtmlReport,
  getSandboxDiagramForImplSubsystem,
  getTrackChapterIndex,
  mapSandboxTopicToImplSubsystem,
  sortSandboxFrameworks,
  generateUnifiedStandaloneHtmlReport,
} from './reportLogic';
import {
  AGENT_ECOSYSTEM_SUPPLEMENTS,
  AGENT_FRAMEWORKS,
  AGENT_FUNCTIONAL_TOPICS,
  AGENT_SANDBOX_BENCHMARKS,
  AGENT_SCENARIO_RECOMMENDATIONS,
  AGENT_TASK_PROFILES,
  AGENT_TREND_INSIGHTS,
} from '../data/agent/agentFrameworks';
import {
  AGENT_CODE_IMPLEMENTATIONS,
  AGENT_SUBSYSTEM_IMPLEMENTATION_TABS,
} from '../data/agent/agentCodeImplementations';
import { AGENT_FLOW_DIAGRAMS, AGENT_SUBSYSTEM_DIAGRAMS } from '../data/agent/agentDiagrams';
import {
  AGENT_LINKS,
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
} from '../data/sandbox/sandboxFrameworks';
import {
  SANDBOX_CODE_IMPLEMENTATIONS,
  SANDBOX_SUBSYSTEM_IMPLEMENTATION_TABS,
} from '../data/sandbox/sandboxCodeImplementations';
import { SANDBOX_FLOW_DIAGRAMS, SANDBOX_SUBSYSTEM_DIAGRAMS } from '../data/sandbox/sandboxDiagrams';
import {
  SANDBOX_LINKS,
  getSandboxSupplementLinks,
  parseSandboxSourceFileLinks,
} from '../data/sandbox/sandboxLinks';

test('filterFrameworks filters by memory category and deep technical keywords accurately', () => {
  const pgVectorFs = filterFrameworks(MEMORY_FRAMEWORKS, 'pg-vector-fs', '');
  assert.equal(pgVectorFs.length, 4);

  const graphOs = filterFrameworks(MEMORY_FRAMEWORKS, 'graph-temporal-os', '');
  assert.equal(graphOs.length, 4);

  const ageMatch = filterFrameworks(MEMORY_FRAMEWORKS, 'all', 'Apache AGE');
  assert.ok(ageMatch.some((fw) => fw.id === 'lightrag'));

  const tempreMatch = filterFrameworks(MEMORY_FRAMEWORKS, 'all', 'UNION ALL');
  assert.equal(tempreMatch.length, 1);
  assert.equal(tempreMatch[0].id, 'hindsight');

  const biTemporalMatch = filterFrameworks(MEMORY_FRAMEWORKS, 'all', '_apply_temporal_invalidation');
  assert.equal(biTemporalMatch.length, 1);
  assert.equal(biTemporalMatch[0].id, 'graphiti');

  const vikingMatch = filterFrameworks(MEMORY_FRAMEWORKS, 'all', 'HierarchicalRetriever');
  assert.equal(vikingMatch.length, 1);
  assert.equal(vikingMatch[0].id, 'openviking');

  const kvMatch = filterFrameworks(MEMORY_FRAMEWORKS, 'all', 'from_textual_memory');
  assert.equal(kvMatch.length, 1);
  assert.equal(kvMatch[0].id, 'memos');
});

test('sortFrameworks orders by stars, retrieval, dx, and taskFit correctly', () => {
  const byStars = sortFrameworks(MEMORY_FRAMEWORKS, 'stars');
  assert.equal(byStars[0].id, 'mem0');
  assert.equal(byStars[1].id, 'hindsight');

  const byRetrieval = sortFrameworks(MEMORY_FRAMEWORKS, 'retrieval');
  assert.ok(byRetrieval[0].scores.retrieval >= 4);

  const byDx = sortFrameworks(MEMORY_FRAMEWORKS, 'dx');
  assert.equal(byDx[0].scores.dx, 5);

  const compat = evaluateTaskCompatibility(MEMORY_FRAMEWORKS, TASK_PROFILES, ['pg-single-stack']);
  assert.equal(compat[0].framework.id, 'hindsight');
  const compatMap = Object.fromEntries(compat.map((item) => [item.framework.id, item]));
  const byTaskFit = sortFrameworks(MEMORY_FRAMEWORKS, 'taskFit', compatMap);
  assert.equal(byTaskFit[0].id, 'hindsight');
});

test('buildSideBySideMatrix constructs 12 granular memory and storage comparison rows', () => {
  const rows = buildSideBySideMatrix(MEMORY_FRAMEWORKS, ['mem0', 'hindsight', 'graphiti']);
  assert.equal(rows.length, 12);
  assert.equal(rows[0].values.length, 3);
  assert.ok(rows.some((r) => r.key === 'primaryEngine'));
  assert.ok(rows.some((r) => r.key === 'pgSupport'));
  assert.ok(rows.some((r) => r.key === 'neo4jSupport'));
  assert.ok(rows.some((r) => r.key === 'conflictAndTemporal'));
});

test('functional subsystem topics cover all 6 topics, all 8 frameworks, and 6 storage benchmarks', () => {
  assert.equal(FUNCTIONAL_SUBSYSTEM_TOPICS.length, 6);
  for (const topic of FUNCTIONAL_SUBSYSTEM_TOPICS) {
    assert.equal(topic.rows.length, 8);
    assert.ok(mapTopicToImplSubsystem(topic.id));
  }
  const storageTopic = findFunctionalTopicById(FUNCTIONAL_SUBSYSTEM_TOPICS, 'storage_pg_neo4j');
  assert.equal(storageTopic.id, 'storage_pg_neo4j');
  assert.equal(STORAGE_ENGINE_BENCHMARKS.length, 6);
});

test('code implementations cover all 8 frameworks across all 6 subsystems cleanly', () => {
  assert.equal(SUBSYSTEM_IMPLEMENTATION_TABS.length, 6);
  const expectedKeys = SUBSYSTEM_IMPLEMENTATION_TABS.map((t) => t.key);

  for (const fw of MEMORY_FRAMEWORKS) {
    const entries = CODE_IMPLEMENTATIONS[fw.id];
    assert.ok(entries, `missing code implementations for ${fw.id}`);
    assert.equal(entries.length, 6, `expected 6 subsystems for ${fw.id}`);

    for (const key of expectedKeys) {
      const detail = entries.find((item) => item.subsystem === key);
      assert.ok(detail, `missing subsystem ${key} for ${fw.id}`);
      assert.ok(detail.sourceFiles.trim().length > 0);
      assert.ok(detail.coreSymbols.trim().length > 0);
      assert.ok(detail.mechanism.trim().length > 0);
      assert.ok(detail.codeExcerpt.trim().length > 0);

      for (const prose of [detail.sourceFiles, detail.coreSymbols, detail.mechanism]) {
        assert.ok(!prose.includes('**'), `unexpected ** in ${fw.id}.${key}`);
        assert.ok(!prose.includes('`'), `unexpected backtick in ${fw.id}.${key}`);
      }
    }
  }

  for (const tab of SUBSYSTEM_IMPLEMENTATION_TABS) {
    assert.ok(getDiagramForImplSubsystem(tab.key), `missing diagram mapping for ${tab.key}`);
  }

  const hindsightStorage = findCodeImplementation('hindsight', 'storage_engine');
  assert.ok(hindsightStorage);
  assert.ok(hindsightStorage.sourceFiles.includes('postgres.py'));

  const hindsightRetrieval = findCodeImplementation('hindsight', 'retrieval');
  assert.ok(hindsightRetrieval);
  assert.ok(hindsightRetrieval.sourceFiles.includes('recall.py'));
});

test('all 6 subsystem diagrams and all 8 framework flow diagrams pass geometric validation', () => {
  for (const topic of FUNCTIONAL_SUBSYSTEM_TOPICS) {
    const spec = SUBSYSTEM_DIAGRAMS[topic.id];
    assert.ok(spec, `missing subsystem diagram for ${topic.id}`);
    const errors = validateDiagramSpec(spec);
    assert.deepEqual(errors, [], `diagram errors for ${topic.id}: ${errors.join('; ')}`);
    const svg = renderDiagramToSvgString(spec);
    assert.ok(svg.includes('<svg'));
    assert.ok(svg.includes(spec.title));
  }

  for (const fw of MEMORY_FRAMEWORKS) {
    const spec = FRAMEWORK_FLOW_DIAGRAMS[fw.id];
    assert.ok(spec, `missing framework flow diagram for ${fw.id}`);
    const errors = validateDiagramSpec(spec);
    assert.deepEqual(errors, [], `diagram errors for ${fw.id}: ${errors.join('; ')}`);
    const svg = renderDiagramToSvgString(spec);
    assert.ok(svg.includes('<svg'));
    assert.ok(svg.includes(spec.title));
  }
});

test('all framework, supplement, and source file links resolve cleanly (including Letta archive routing)', () => {
  for (const fw of MEMORY_FRAMEWORKS) {
    const info = FRAMEWORK_LINKS[fw.id];
    assert.ok(info, `missing FRAMEWORK_LINKS entry for ${fw.id}`);
    assert.ok(info.repoUrl.startsWith('https://github.com/'));
    assert.ok(info.docsUrl.startsWith('https://'));

    for (const impl of CODE_IMPLEMENTATIONS[fw.id] ?? []) {
      const parsed = parseSourceFileLinks(fw.id, impl.sourceFiles);
      assert.ok(parsed.length > 0, `expected parsed links for ${fw.id}.${impl.subsystem}`);
      for (const link of parsed) {
        assert.ok(link.url.startsWith('https://github.com/'), `unexpected url ${link.url}`);
        assert.ok(!link.url.includes('（'), `parenthetical note leaked into ${link.url}`);
      }
    }
  }

  const lettaLinks = parseSourceFileLinks(
    'letta',
    'src/agent/memory-filesystem.ts · letta/orm/passage.py'
  );
  assert.equal(
    lettaLinks[0].url,
    'https://github.com/letta-ai/letta-code/blob/HEAD/src/agent/memory-filesystem.ts'
  );
  assert.equal(
    lettaLinks[1].url,
    'https://github.com/letta-ai/letta/blob/archive/letta/orm/passage.py'
  );

  for (const sup of ECOSYSTEM_SUPPLEMENTS) {
    const links = getSupplementLinks(sup.name);
    assert.ok(links.length > 0, `missing supplement links for ${sup.name}`);
    for (const l of links) {
      assert.ok(l.url.startsWith('https://'));
    }
  }
});

test('findScenarioById returns requested scenario or falls back cleanly', () => {
  const target = findScenarioById(SCENARIO_RECOMMENDATIONS, 'dynamic-temporal-crm');
  assert.ok(target);
  assert.equal(target.primaryId, 'graphiti');
  assert.equal(target.runnerUpId, 'hindsight');

  const fallback = findScenarioById(SCENARIO_RECOMMENDATIONS, 'non-existent');
  assert.equal(fallback?.id, SCENARIO_RECOMMENDATIONS[0].id);
});

test('generateStandaloneHtmlReport includes SVG diagrams, PG vs Neo4j benchmarks, clickable links, and all 8 systems', () => {
  const html = generateStandaloneHtmlReport(
    MEMORY_FRAMEWORKS,
    SCENARIO_RECOMMENDATIONS,
    TREND_INSIGHTS,
    FUNCTIONAL_SUBSYSTEM_TOPICS,
    ECOSYSTEM_SUPPLEMENTS,
    STORAGE_ENGINE_BENCHMARKS
  );
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('六大功能子系统深度对比、PG vs Neo4j 存储基准与流程图'));
  assert.ok(html.includes('业界主流存储引擎底座架构横向基准对照'));
  assert.ok(html.includes('<svg'));
  assert.ok(html.includes('PostgreSQL + pgvector + tsvector + CTE'));
  assert.ok(html.includes('Neo4j (5.26+ Aura / Community)'));
  assert.ok(html.includes('Hindsight 运行时流：PostgreSQL 单库 Retain / Recall (TEMPR) / Reflect'));
  assert.ok(html.includes('https://github.com/vectorize-io/hindsight'));
  assert.ok(html.includes('https://github.com/getzep/graphiti'));
  assert.ok(html.includes('https://github.com/letta-ai/letta/blob/archive/letta/orm/passage.py'));
  assert.ok(html.includes('Apache AGE'));
  assert.ok(html.includes('KVCacheMemory'));
  assert.ok(html.includes('</html>'));
});

test('Agent track: filtering, sorting, compatibility, and side-by-side matrix work across all 8 frameworks', () => {
  const cliHarness = filterAgentFrameworks(AGENT_FRAMEWORKS, 'cli-harness', '');
  assert.equal(cliHarness.length, 4);

  const busGraph = filterAgentFrameworks(AGENT_FRAMEWORKS, 'bus-container-graph', '');
  assert.equal(busGraph.length, 4);

  const bwrapMatch = filterAgentFrameworks(AGENT_FRAMEWORKS, 'all', 'bwrapProfileArgs');
  assert.equal(bwrapMatch.length, 1);
  assert.equal(bwrapMatch[0].id, 'dsh');

  const shadowGitMatch = filterAgentFrameworks(AGENT_FRAMEWORKS, 'all', 'ClineIgnoreController');
  assert.equal(shadowGitMatch.length, 1);
  assert.equal(shadowGitMatch[0].id, 'cline');

  const byStars = sortAgentFrameworks(AGENT_FRAMEWORKS, 'stars');
  assert.equal(byStars[0].id, 'dsh');
  assert.equal(byStars[1].id, 'opencode');

  const compat = evaluateAgentTaskCompatibility(AGENT_FRAMEWORKS, AGENT_TASK_PROFILES, ['sandbox-isolation']);
  assert.equal(compat[0].framework.id, 'openhands');
  const compatMap = Object.fromEntries(compat.map((c) => [c.framework.id, c]));
  const byFit = sortAgentFrameworks(AGENT_FRAMEWORKS, 'taskFit', compatMap);
  assert.equal(byFit[0].id, 'openhands');

  const rows = buildAgentSideBySideMatrix(AGENT_FRAMEWORKS, ['opencode', 'dsh', 'codex']);
  assert.equal(rows.length, 11);
  assert.equal(rows[0].values.length, 3);
});

test('Agent track: all 6 subsystem topics, 6 sandbox benchmarks, 8x6 code implementations, and 14 diagrams validate cleanly', () => {
  assert.equal(AGENT_FUNCTIONAL_TOPICS.length, 6);
  assert.equal(AGENT_SANDBOX_BENCHMARKS.length, 6);
  assert.equal(AGENT_SUBSYSTEM_IMPLEMENTATION_TABS.length, 6);

  for (const topic of AGENT_FUNCTIONAL_TOPICS) {
    assert.equal(topic.rows.length, 8);
    assert.ok(mapAgentTopicToImplSubsystem(topic.id));
    const spec = AGENT_SUBSYSTEM_DIAGRAMS[topic.id];
    assert.ok(spec, `missing agent subsystem diagram for ${topic.id}`);
    const errors = validateDiagramSpec(spec);
    assert.deepEqual(errors, [], `agent subsystem diagram errors for ${topic.id}: ${errors.join('; ')}`);
    assert.ok(renderDiagramToSvgString(spec).includes('<svg'));
  }

  const expectedKeys = AGENT_SUBSYSTEM_IMPLEMENTATION_TABS.map((t) => t.key);
  for (const fw of AGENT_FRAMEWORKS) {
    const flowSpec = AGENT_FLOW_DIAGRAMS[fw.id];
    assert.ok(flowSpec, `missing agent flow diagram for ${fw.id}`);
    const flowErrors = validateDiagramSpec(flowSpec);
    assert.deepEqual(flowErrors, [], `agent flow diagram errors for ${fw.id}: ${flowErrors.join('; ')}`);

    const entries = AGENT_CODE_IMPLEMENTATIONS[fw.id];
    assert.ok(entries, `missing agent code implementations for ${fw.id}`);
    assert.equal(entries.length, 6);
    for (const key of expectedKeys) {
      const detail = entries.find((item) => item.subsystem === key);
      assert.ok(detail, `missing agent subsystem ${key} for ${fw.id}`);
      for (const prose of [detail.sourceFiles, detail.coreSymbols, detail.mechanism]) {
        assert.ok(!prose.includes('**'), `unexpected ** in agent ${fw.id}.${key}`);
        assert.ok(!prose.includes('`'), `unexpected backtick in agent ${fw.id}.${key}`);
      }
      const parsed = parseAgentSourceFileLinks(fw.id, detail.sourceFiles);
      assert.ok(parsed.length > 0);
      for (const link of parsed) {
        assert.ok(link.url.startsWith('https://github.com/'));
      }
    }
    const info = AGENT_LINKS[fw.id];
    assert.ok(info && info.repoUrl.startsWith('https://github.com/'));
  }

  for (const tab of AGENT_SUBSYSTEM_IMPLEMENTATION_TABS) {
    assert.ok(getAgentDiagramForImplSubsystem(tab.key));
  }

  const dshSandbox = findAgentCodeImplementation('dsh', 'sandbox');
  assert.ok(dshSandbox && dshSandbox.sourceFiles.includes('profiles.ts'));

  for (const sup of AGENT_ECOSYSTEM_SUPPLEMENTS) {
    const links = getAgentSupplementLinks(sup.name);
    assert.ok(links.length > 0, `missing agent supplement links for ${sup.name}`);
  }
});

test('Agent track: generateAgentStandaloneHtmlReport includes SVG diagrams, sandbox benchmarks, links, and all 8 frameworks', () => {
  const html = generateAgentStandaloneHtmlReport(
    AGENT_FRAMEWORKS,
    AGENT_SCENARIO_RECOMMENDATIONS,
    AGENT_TREND_INSIGHTS,
    AGENT_FUNCTIONAL_TOPICS,
    AGENT_ECOSYSTEM_SUPPLEMENTS,
    AGENT_SANDBOX_BENCHMARKS
  );
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('主流执行沙箱与运行时隔离技术横向基准'));
  assert.ok(html.includes('<svg'));
  assert.ok(html.includes('https://github.com/anomalyco/opencode'));
  assert.ok(html.includes('https://github.com/deepseek-ai/deepseek-harness'));
  assert.ok(html.includes('https://github.com/earendil-works/pi'));
  assert.ok(html.includes('https://github.com/openai/codex'));
  assert.ok(html.includes('</html>'));
});

test('Sandbox track: filtering, sorting, compatibility, and side-by-side matrix work across all 8 sandboxes', () => {
  const kernels = filterSandboxFrameworks(SANDBOX_FRAMEWORKS, 'isolation-kernel', '');
  assert.equal(kernels.length, 4);

  const platforms = filterSandboxFrameworks(SANDBOX_FRAMEWORKS, 'agent-platform', '');
  assert.equal(platforms.length, 4);

  const uffdMatch = filterSandboxFrameworks(SANDBOX_FRAMEWORKS, 'all', 'BeginCoWExport');
  assert.equal(uffdMatch.length, 1);
  assert.equal(uffdMatch[0].id, 'e2b');

  const vaultMatch = filterSandboxFrameworks(SANDBOX_FRAMEWORKS, 'all', 'credential_vault_active');
  assert.equal(vaultMatch.length, 1);
  assert.equal(vaultMatch[0].id, 'opensandbox');

  const warmPoolMatch = filterSandboxFrameworks(SANDBOX_FRAMEWORKS, 'all', 'SandboxClaimReconciler');
  assert.equal(warmPoolMatch.length, 1);
  assert.equal(warmPoolMatch[0].id, 'k8s-agent-sandbox');

  const byStars = sortSandboxFrameworks(SANDBOX_FRAMEWORKS, 'stars');
  assert.equal(byStars[0].id, 'firecracker');
  assert.equal(byStars[1].id, 'gvisor');

  const compat = evaluateSandboxTaskCompatibility(
    SANDBOX_FRAMEWORKS,
    SANDBOX_TASK_PROFILES,
    ['egress-credential-vault']
  );
  assert.equal(compat[0].framework.id, 'opensandbox');
  const compatMap = Object.fromEntries(compat.map((c) => [c.framework.id, c]));
  const byFit = sortSandboxFrameworks(SANDBOX_FRAMEWORKS, 'taskFit', compatMap);
  assert.equal(byFit[0].id, 'opensandbox');

  const rows = buildSandboxSideBySideMatrix(SANDBOX_FRAMEWORKS, ['e2b', 'opensandbox', 'microsandbox']);
  assert.equal(rows.length, 11);
  assert.equal(rows[0].values.length, 3);
  assert.ok(rows.some((r) => r.key === 'kernelIsolation'));
  assert.ok(rows.some((r) => r.key === 'networkEgressAndVault'));
});

test('Sandbox track: all 6 subsystem topics, 6 substrate benchmarks, 8x6 code entries, e2b-sdk routing, and 14 diagrams validate cleanly', () => {
  assert.equal(SANDBOX_FUNCTIONAL_TOPICS.length, 6);
  assert.equal(SANDBOX_SUBSTRATE_BENCHMARKS.length, 6);
  assert.equal(SANDBOX_SUBSYSTEM_IMPLEMENTATION_TABS.length, 6);

  for (const topic of SANDBOX_FUNCTIONAL_TOPICS) {
    assert.equal(topic.rows.length, 8);
    assert.ok(mapSandboxTopicToImplSubsystem(topic.id));
    const spec = SANDBOX_SUBSYSTEM_DIAGRAMS[topic.id];
    assert.ok(spec, `missing sandbox subsystem diagram for ${topic.id}`);
    const errors = validateDiagramSpec(spec);
    assert.deepEqual(errors, [], `sandbox subsystem diagram errors for ${topic.id}: ${errors.join('; ')}`);
    assert.ok(renderDiagramToSvgString(spec).includes('<svg'));
  }

  const expectedKeys = SANDBOX_SUBSYSTEM_IMPLEMENTATION_TABS.map((t) => t.key);
  for (const fw of SANDBOX_FRAMEWORKS) {
    const flowSpec = SANDBOX_FLOW_DIAGRAMS[fw.id];
    assert.ok(flowSpec, `missing sandbox flow diagram for ${fw.id}`);
    const flowErrors = validateDiagramSpec(flowSpec);
    assert.deepEqual(flowErrors, [], `sandbox flow diagram errors for ${fw.id}: ${flowErrors.join('; ')}`);

    const entries = SANDBOX_CODE_IMPLEMENTATIONS[fw.id];
    assert.ok(entries, `missing sandbox code implementations for ${fw.id}`);
    assert.equal(entries.length, 6);
    for (const key of expectedKeys) {
      const detail = entries.find((item) => item.subsystem === key);
      assert.ok(detail, `missing sandbox subsystem ${key} for ${fw.id}`);
      for (const prose of [detail.sourceFiles, detail.coreSymbols, detail.mechanism]) {
        assert.ok(!prose.includes('**'), `unexpected ** in sandbox ${fw.id}.${key}`);
        assert.ok(!prose.includes('`'), `unexpected backtick in sandbox ${fw.id}.${key}`);
      }
      const parsed = parseSandboxSourceFileLinks(fw.id, detail.sourceFiles);
      assert.ok(parsed.length > 0);
      for (const link of parsed) {
        assert.ok(link.url.startsWith('https://github.com/'), `unexpected url ${link.url}`);
      }
    }
    const info = SANDBOX_LINKS[fw.id];
    assert.ok(info && info.repoUrl.startsWith('https://github.com/'));
  }

  for (const tab of SANDBOX_SUBSYSTEM_IMPLEMENTATION_TABS) {
    assert.ok(getSandboxDiagramForImplSubsystem(tab.key));
  }

  const e2bExec = findSandboxCodeImplementation('e2b', 'exec_protocol');
  assert.ok(e2bExec);
  const e2bLinks = parseSandboxSourceFileLinks('e2b', e2bExec.sourceFiles);
  assert.ok(e2bLinks.some((l) => l.url.startsWith('https://github.com/e2b-dev/e2b/blob/HEAD/')));

  for (const sup of SANDBOX_ECOSYSTEM_SUPPLEMENTS) {
    const links = getSandboxSupplementLinks(sup.name);
    assert.ok(links.length > 0, `missing sandbox supplement links for ${sup.name}`);
  }

  const scanProse = (val: unknown, path: string): void => {
    if (typeof val === 'string') {
      if (path.endsWith('.codeSnippet')) return;
      assert.ok(!val.includes('`') && !val.includes('**'), `raw markdown token in ${path}`);
    } else if (Array.isArray(val)) {
      val.forEach((v, i) => scanProse(v, `${path}[${i}]`));
    } else if (val && typeof val === 'object') {
      for (const [k, v] of Object.entries(val)) scanProse(v, `${path}.${k}`);
    }
  };
  scanProse(
    {
      SANDBOX_FRAMEWORKS,
      SANDBOX_SUBSTRATE_BENCHMARKS,
      SANDBOX_FUNCTIONAL_TOPICS,
      SANDBOX_TASK_PROFILES,
      SANDBOX_SCENARIO_RECOMMENDATIONS,
      SANDBOX_TREND_INSIGHTS,
      SANDBOX_ECOSYSTEM_SUPPLEMENTS,
    },
    'sandboxData'
  );
});

test('Sandbox track: generateSandboxStandaloneHtmlReport includes SVG diagrams, substrate benchmarks, links, and all 8 sandboxes', () => {
  const html = generateSandboxStandaloneHtmlReport(
    SANDBOX_FRAMEWORKS,
    SANDBOX_SCENARIO_RECOMMENDATIONS,
    SANDBOX_TREND_INSIGHTS,
    SANDBOX_FUNCTIONAL_TOPICS,
    SANDBOX_ECOSYSTEM_SUPPLEMENTS,
    SANDBOX_SUBSTRATE_BENCHMARKS
  );
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('主流沙箱隔离技术底座横向基准'));
  assert.ok(html.includes('<svg'));
  assert.ok(html.includes('https://github.com/firecracker-microvm/firecracker'));
  assert.ok(html.includes('https://github.com/e2b-dev/e2b'));
  assert.ok(html.includes('https://github.com/opensandbox-group/OpenSandbox'));
  assert.ok(html.includes('https://github.com/superradcompany/microsandbox'));
  assert.ok(html.includes('https://github.com/kubernetes-sigs/agent-sandbox'));
  assert.ok(html.includes('</html>'));
});

test('getTrackChapterIndex returns tailored non-empty chapter indices for memory, agent, and sandbox tracks', () => {
  const requiredIds = [
    'overview',
    'matrix',
    'functional-subsystems',
    'deep-dive',
    'side-by-side',
    'scenarios',
    'trends',
    'ecosystem-supplements',
  ];
  const mem = getTrackChapterIndex('memory');
  const agent = getTrackChapterIndex('agent');
  const sandbox = getTrackChapterIndex('sandbox');

  for (const list of [mem, agent, sandbox]) {
    assert.deepEqual(
      list.map((c) => c.id),
      requiredIds
    );
    for (const item of list) {
      assert.ok(item.title.length > 0 && item.subtitle.length > 0);
      assert.ok(!item.title.includes('`') && !item.subtitle.includes('`'));
    }
  }
  // Ensure track-specific chapter wording differs cleanly across tracks
  assert.notEqual(mem[2].title, agent[2].title);
  assert.notEqual(agent[2].title, sandbox[2].title);
  assert.notEqual(mem[3].title, sandbox[3].title);
});

test('Offline HTML export embeds all 3 tracks, full interactive sections, valid JSON payload, and valid runtime JS', () => {
  for (const track of ['memory', 'agent', 'sandbox'] as const) {
    const html = generateUnifiedStandaloneHtmlReport(track);

    // Zero external CDN script/style links
    assert.ok(!/<script[^>]+src=["']https?:/i.test(html), 'must not include external script CDNs');
    assert.ok(!/<link[^>]+href=["']https?:/i.test(html), 'must not include external stylesheet CDNs');

    // All 3 track templates & header switcher buttons
    assert.ok(html.includes('id="tpl-track-memory"'));
    assert.ok(html.includes('id="tpl-track-agent"'));
    assert.ok(html.includes('id="tpl-track-sandbox"'));
    assert.ok(html.includes('记忆系统调研'));
    assert.ok(html.includes('Agent 框架调研'));
    assert.ok(html.includes('业界沙箱调研'));

    // Chapter sidebar + Mobile header drawer + Hero Quadrant & KPIs
    assert.ok(html.includes('左侧章节导航索引'));
    assert.ok(html.includes('data-action="toggle-mobile-chap"'));
    assert.ok(html.includes('class="quadrant-svg'));
    assert.ok(html.includes('class="quadrant-node'));
    assert.ok(html.includes('kpi-grid'));

    // Matrix 5 views + Workload Compatibility Dashboard
    assert.ok(html.includes('id="compat-dashboard"'));
    assert.ok(html.includes('data-task-id="'));
    assert.ok(html.includes('id="offline-search"'));
    assert.ok(html.includes('id="offline-sort"'));

    // Deep-dive score bars, profiles, DX/risks, Side-by-Side Console, Interactive Scenarios
    assert.ok(html.includes('score-bar-track'));
    assert.ok(html.includes('profile-grid'));
    assert.ok(html.includes('class="dx-grid"'));
    assert.ok(html.includes('class="risk-note"'));
    assert.ok(html.includes('id="side-by-side"'));
    assert.ok(html.includes('id="scenario-detail-card"'));

    // Extract & parse embedded JSON payload cleanly
    const jsonMatch = html.match(
      /<script id="offline-report-data" type="application\/json">([\s\S]*?)<\/script>/
    );
    assert.ok(jsonMatch, `missing embedded JSON payload for ${track}`);
    const decodedJson = jsonMatch[1]
      .replace(/\\u003c/gi, '<')
      .replace(/\\u003e/gi, '>')
      .replace(/\\u0026/gi, '&');
    const payload = JSON.parse(decodedJson) as {
      initialTrack: string;
      tracks: Record<
        string,
        {
          frameworks: unknown[];
          matrixViews: unknown[];
          scenarios: unknown[];
          tasks: unknown[];
          compatPresets: unknown[];
          sideBySideSchema: unknown[];
        }
      >;
    };
    assert.equal(payload.initialTrack, track);
    assert.equal(payload.tracks.memory.frameworks.length, 8);
    assert.equal(payload.tracks.agent.frameworks.length, 8);
    assert.equal(payload.tracks.sandbox.frameworks.length, 8);
    assert.equal(payload.tracks.memory.matrixViews.length, 5);
    assert.equal(payload.tracks.agent.matrixViews.length, 5);
    assert.equal(payload.tracks.sandbox.matrixViews.length, 5);
    assert.ok(payload.tracks.memory.scenarios.length >= 5);
    assert.ok(payload.tracks.memory.tasks.length >= 6);
    assert.ok(payload.tracks.memory.compatPresets.length >= 2);
    assert.ok(payload.tracks.memory.sideBySideSchema.length >= 11);

    // Extract inline runtime script & validate syntax with new Function
    const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.equal(scriptMatches.length, 1, 'expected exactly one inline runtime script block');
    const runtimeJs = scriptMatches[0][1];
    assert.doesNotThrow(() => {
      new Function(runtimeJs);
    }, `runtime script for ${track} must parse cleanly`);
  }
});

