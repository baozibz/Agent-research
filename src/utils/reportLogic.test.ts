import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FRAMEWORKS,
  FUNCTIONAL_SUBSYSTEM_TOPICS,
  SCENARIO_RECOMMENDATIONS,
  TREND_INSIGHTS,
} from '../data/frameworks';
import {
  buildSideBySideMatrix,
  filterFrameworks,
  findFunctionalTopicById,
  findScenarioById,
  generateStandaloneHtmlReport,
  sortFrameworks,
} from './reportLogic';

test('filterFrameworks filters by category and deep functional keywords accurately', () => {
  const harnesses = filterFrameworks(FRAMEWORKS, 'harness', '');
  assert.equal(harnesses.length, 5);

  const landlockMatch = filterFrameworks(FRAMEWORKS, 'all', 'Landlock');
  assert.equal(landlockMatch.length, 1);
  assert.equal(landlockMatch[0].id, 'dsh');

  const doomLoopMatch = filterFrameworks(FRAMEWORKS, 'all', 'doom_loop');
  assert.equal(doomLoopMatch.length, 1);
  assert.equal(doomLoopMatch[0].id, 'opencode');
});

test('sortFrameworks orders by stars, sandbox, and dx correctly', () => {
  const byStars = sortFrameworks(FRAMEWORKS, 'stars');
  assert.equal(byStars[0].id, 'dsh');
  assert.equal(byStars[1].id, 'opencode');

  const bySandbox = sortFrameworks(FRAMEWORKS, 'sandbox');
  assert.equal(bySandbox[0].id, 'openhands');

  const byDx = sortFrameworks(FRAMEWORKS, 'dx');
  assert.equal(byDx[0].scores.dx, 5);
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

test('findScenarioById returns requested scenario or falls back cleanly', () => {
  const target = findScenarioById(SCENARIO_RECOMMENDATIONS, 'custom-agent-kernel');
  assert.ok(target);
  assert.equal(target.primaryId, 'dsh');
  assert.equal(target.runnerUpId, 'pi');

  const fallback = findScenarioById(SCENARIO_RECOMMENDATIONS, 'non-existent');
  assert.equal(fallback?.id, SCENARIO_RECOMMENDATIONS[0].id);
});

test('generateStandaloneHtmlReport includes deep functional subsystem tables and all frameworks', () => {
  const html = generateStandaloneHtmlReport(
    FRAMEWORKS,
    SCENARIO_RECOMMENDATIONS,
    TREND_INSIGHTS,
    FUNCTIONAL_SUBSYSTEM_TOPICS
  );
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('五大功能子系统专题深度对比'));
  assert.ok(html.includes('Landlock'));
  assert.ok(html.includes('Shadow-Git'));
  assert.ok(html.includes('DAG JSONL'));
  assert.ok(html.includes('LLMSummarizingCondenser'));
  assert.ok(html.includes('</html>'));
});
