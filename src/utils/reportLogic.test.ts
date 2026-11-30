import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ECOSYSTEM_SUPPLEMENTS,
  FRAMEWORKS,
  FUNCTIONAL_SUBSYSTEM_TOPICS,
  SCENARIO_RECOMMENDATIONS,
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
  sortFrameworks,
} from './reportLogic';

test('filterFrameworks filters by category and deep functional keywords accurately', () => {
  const harnesses = filterFrameworks(FRAMEWORKS, 'harness', '');
  assert.equal(harnesses.length, 5);

  const landlockMatch = filterFrameworks(FRAMEWORKS, 'all', 'Landlock');
  assert.ok(landlockMatch.some((fw) => fw.id === 'dsh'));

  const sandboxFailClosedMatch = filterFrameworks(FRAMEWORKS, 'all', 'SANDBOX_UNAVAILABLE');
  assert.equal(sandboxFailClosedMatch.length, 1);
  assert.equal(sandboxFailClosedMatch[0].id, 'dsh');

  const doomLoopMatch = filterFrameworks(FRAMEWORKS, 'all', 'doom_loop');
  assert.equal(doomLoopMatch.length, 1);
  assert.equal(doomLoopMatch[0].id, 'opencode');

  const pregelMatch = filterFrameworks(FRAMEWORKS, 'all', 'PregelLoop');
  assert.equal(pregelMatch.length, 1);
  assert.equal(pregelMatch[0].id, 'langgraph');

  const snapshotMatch = filterFrameworks(FRAMEWORKS, 'all', 'Snapshot.track');
  assert.equal(snapshotMatch.length, 1);
  assert.equal(snapshotMatch[0].id, 'opencode');

  const inspectorMatch = filterFrameworks(FRAMEWORKS, 'all', 'ToolInspector');
  assert.equal(inspectorMatch.length, 1);
  assert.equal(inspectorMatch[0].id, 'goose');
});

test('sortFrameworks orders by stars, sandbox, dx, and taskFit correctly', () => {
  const byStars = sortFrameworks(FRAMEWORKS, 'stars');
  assert.equal(byStars[0].id, 'dsh');
  assert.equal(byStars[1].id, 'opencode');

  const bySandbox = sortFrameworks(FRAMEWORKS, 'sandbox');
  assert.equal(bySandbox[0].id, 'openhands');

  const byDx = sortFrameworks(FRAMEWORKS, 'dx');
  assert.equal(byDx[0].scores.dx, 5);

  const compat = evaluateTaskCompatibility(FRAMEWORKS, TASK_PROFILES, ['automated-testing']);
  assert.equal(compat[0].framework.id, 'openhands');
  const compatMap = Object.fromEntries(compat.map((item) => [item.framework.id, item]));
  const byTaskFit = sortFrameworks(FRAMEWORKS, 'taskFit', compatMap);
  assert.equal(byTaskFit[0].id, 'openhands');
});

test('buildSideBySideMatrix constructs 12 granular functional & architectural rows', () => {
  const rows = buildSideBySideMatrix(FRAMEWORKS, ['opencode', 'dsh', 'pi']);
  assert.equal(rows.length, 12);
  assert.equal(rows[0].values.length, 3);
  assert.ok(rows.some((r) => r.key === 'builtInTools'));
  assert.ok(rows.some((r) => r.key === 'rollback'));
  assert.ok(rows.some((r) => r.key === 'compaction'));
  assert.ok(rows.some((r) => r.key === 'serverApi'));
});

test('functional subsystem topics cover all 5 topics and all 8 frameworks', () => {
  assert.equal(FUNCTIONAL_SUBSYSTEM_TOPICS.length, 5);
  for (const topic of FUNCTIONAL_SUBSYSTEM_TOPICS) {
    assert.equal(topic.rows.length, 8);
  }
  const memoryTopic = findFunctionalTopicById(FUNCTIONAL_SUBSYSTEM_TOPICS, 'memory');
  assert.equal(memoryTopic.id, 'memory');
});

test('code implementations cover all 8 frameworks across all 6 subsystems without raw markdown tokens in prose', () => {
  assert.equal(SUBSYSTEM_IMPLEMENTATION_TABS.length, 6);
  const expectedKeys = SUBSYSTEM_IMPLEMENTATION_TABS.map((t) => t.key);

  for (const fw of FRAMEWORKS) {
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

  const piSched = findCodeImplementation('pi', 'scheduling');
  assert.ok(piSched);
  assert.ok(piSched.sourceFiles.includes('agent-loop.ts'));
});

test('all subsystem and framework flow diagrams pass geometric non-overlap and bounds validation', () => {
  const subsystemKeys = SUBSYSTEM_IMPLEMENTATION_TABS.map((t) => t.key);
  for (const key of subsystemKeys) {
    const spec = SUBSYSTEM_DIAGRAMS[key];
    assert.ok(spec, `missing subsystem diagram for ${key}`);
    const errors = validateDiagramSpec(spec);
    assert.deepEqual(errors, [], `diagram errors for ${key}: ${errors.join('; ')}`);
    const svg = renderDiagramToSvgString(spec);
    assert.ok(svg.includes('<svg'));
    assert.ok(svg.includes(spec.title));
  }

  for (const fw of FRAMEWORKS) {
    const spec = FRAMEWORK_FLOW_DIAGRAMS[fw.id];
    assert.ok(spec, `missing framework flow diagram for ${fw.id}`);
    const errors = validateDiagramSpec(spec);
    assert.deepEqual(errors, [], `diagram errors for ${fw.id}: ${errors.join('; ')}`);
    const svg = renderDiagramToSvgString(spec);
    assert.ok(svg.includes('<svg'));
    assert.ok(svg.includes(spec.title));
  }
});

test('all framework, supplement, and source file links resolve to valid https URLs', () => {
  for (const fw of FRAMEWORKS) {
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

  const ocPermLinks = parseSourceFileLinks(
    'opencode',
    'packages/core/src/tool/plugin/shell.ts · permission/policy.ts'
  );
  assert.equal(
    ocPermLinks[1].url,
    'https://github.com/anomalyco/opencode/blob/HEAD/packages/core/src/permission/policy.ts'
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
  const target = findScenarioById(SCENARIO_RECOMMENDATIONS, 'custom-agent-kernel');
  assert.ok(target);
  assert.equal(target.primaryId, 'dsh');
  assert.equal(target.runnerUpId, 'pi');

  const fallback = findScenarioById(SCENARIO_RECOMMENDATIONS, 'non-existent');
  assert.equal(fallback?.id, SCENARIO_RECOMMENDATIONS[0].id);
});

test('generateStandaloneHtmlReport includes SVG diagrams, clickable external links, and all frameworks', () => {
  const html = generateStandaloneHtmlReport(
    FRAMEWORKS,
    SCENARIO_RECOMMENDATIONS,
    TREND_INSIGHTS,
    FUNCTIONAL_SUBSYSTEM_TOPICS,
    ECOSYSTEM_SUPPLEMENTS
  );
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('五大功能子系统专题深度对比与流程示意图'));
  assert.ok(html.includes('六大子系统源码实现与核心模块对照'));
  assert.ok(html.includes('<svg'));
  assert.ok(html.includes('图 1：三大沙箱隔离架构执行路径对照图'));
  assert.ok(html.includes('OpenCode 运行时主循环与 Shadow-Git / Bus 协同流程图'));
  assert.ok(html.includes('https://github.com/anomalyco/opencode/blob/HEAD/packages/core/src/snapshot.ts'));
  assert.ok(html.includes('https://github.com/badlogic/pi-mono/blob/HEAD/packages/agent/src/agent-loop.ts'));
  assert.ok(html.includes('https://github.com/deepseek-ai/deepseek-harness'));
  assert.ok(html.includes('https://github.com/openclaw/openclaw'));
  assert.ok(html.includes('PregelLoop'));
  assert.ok(html.includes('ToolInspector'));
  assert.ok(html.includes('Landlock'));
  assert.ok(html.includes('Shadow-Git'));
  assert.ok(html.includes('DAG JSONL'));
  assert.ok(html.includes('LLMSummarizingCondenser'));
  assert.ok(html.includes('</html>'));
});
