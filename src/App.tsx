import { useEffect, useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import {
  ECOSYSTEM_SUPPLEMENTS,
  FUNCTIONAL_SUBSYSTEM_TOPICS,
  MEMORY_FRAMEWORKS,
  SCENARIO_RECOMMENDATIONS,
  STORAGE_ENGINE_BENCHMARKS,
  TASK_PROFILES,
  TREND_INSIGHTS,
  type FunctionalSubsystemTopic,
  type TaskId,
} from './data/frameworks';
import {
  AGENT_ECOSYSTEM_SUPPLEMENTS,
  AGENT_FRAMEWORKS,
  AGENT_FUNCTIONAL_TOPICS,
  AGENT_SANDBOX_BENCHMARKS,
  AGENT_SCENARIO_RECOMMENDATIONS,
  AGENT_TASK_PROFILES,
  AGENT_TREND_INSIGHTS,
  type AgentFunctionalTopic,
  type AgentTaskId,
} from './data/agent/agentFrameworks';
import {
  SANDBOX_ECOSYSTEM_SUPPLEMENTS,
  SANDBOX_FRAMEWORKS,
  SANDBOX_FUNCTIONAL_TOPICS,
  SANDBOX_SCENARIO_RECOMMENDATIONS,
  SANDBOX_SUBSTRATE_BENCHMARKS,
  SANDBOX_TASK_PROFILES,
  SANDBOX_TREND_INSIGHTS,
  type SandboxFunctionalTopic,
  type SandboxTaskId,
} from './data/sandbox/sandboxFrameworks';
import type { SubsystemImplementationKey } from './data/codeImplementations';
import type { AgentSubsystemImplementationKey } from './data/agent/agentCodeImplementations';
import type { SandboxSubsystemImplementationKey } from './data/sandbox/sandboxCodeImplementations';
import {
  REPORT_TRACK_META,
  evaluateAgentTaskCompatibility,
  evaluateSandboxTaskCompatibility,
  evaluateTaskCompatibility,
  filterAgentFrameworks,
  filterFrameworks,
  filterSandboxFrameworks,
  generateAgentStandaloneHtmlReport,
  generateSandboxStandaloneHtmlReport,
  generateStandaloneHtmlReport,
  getTrackChapterIndex,
  sortAgentFrameworks,
  sortFrameworks,
  sortSandboxFrameworks,
  type AgentCategoryFilter,
  type AgentCompatibilityResult,
  type AgentMatrixViewMode,
  type CategoryFilter,
  type FrameworkCompatibilityResult,
  type MatrixViewMode,
  type ReportTrack,
  type SandboxCategoryFilter,
  type SandboxCompatibilityResult,
  type SandboxMatrixViewMode,
  type SortField,
} from './utils/reportLogic';
import { ReportHeader } from './components/ReportHeader';
import { ChapterSidebarNav, MobileChapterIndexBar } from './components/ChapterSidebarNav';
import { HeroOverview } from './components/HeroOverview';
import { ComparisonMatrix } from './components/ComparisonMatrix';
import { FunctionalDeepDive } from './components/FunctionalDeepDive';
import { FrameworkDeepDive } from './components/FrameworkDeepDive';
import { ScenarioAndTrends } from './components/ScenarioAndTrends';

function getInitialTrackFromUrl(): ReportTrack {
  if (typeof window === 'undefined') return 'memory';
  const param = new URLSearchParams(window.location.search).get('track');
  if (param === 'agent' || param === 'sandbox') return param;
  return 'memory';
}

export default function App() {
  const [track, setTrack] = useState<ReportTrack>(getInitialTrackFromUrl);

  // Memory track state
  const [memCategoryFilter, setMemCategoryFilter] = useState<CategoryFilter>('all');
  const [memViewMode, setMemViewMode] = useState<MatrixViewMode>('overview');
  const [memSearchQuery, setMemSearchQuery] = useState('');
  const [memSortBy, setMemSortBy] = useState<SortField>('default');
  const [memSelectedTaskIds, setMemSelectedTaskIds] = useState<TaskId[]>(['chat-personalization']);
  const [memFunctionalTopic, setMemFunctionalTopic] =
    useState<FunctionalSubsystemTopic['id']>('storage_pg_neo4j');
  const [memSelectedFrameworkId, setMemSelectedFrameworkId] = useState<string>('hindsight');
  const [memImplSubsystem, setMemImplSubsystem] =
    useState<SubsystemImplementationKey>('storage_engine');
  const [memCompareIds, setMemCompareIds] = useState<string[]>(['mem0', 'hindsight', 'graphiti']);
  const [memScenarioId, setMemScenarioId] = useState<string>(SCENARIO_RECOMMENDATIONS[0].id);

  // Agent frameworks track state
  const [agentCategoryFilter, setAgentCategoryFilter] = useState<AgentCategoryFilter>('all');
  const [agentViewMode, setAgentViewMode] = useState<AgentMatrixViewMode>('overview');
  const [agentSearchQuery, setAgentSearchQuery] = useState('');
  const [agentSortBy, setAgentSortBy] = useState<SortField>('default');
  const [agentSelectedTaskIds, setAgentSelectedTaskIds] = useState<AgentTaskId[]>(['sandbox-isolation']);
  const [agentFunctionalTopic, setAgentFunctionalTopic] =
    useState<AgentFunctionalTopic['id']>('sandbox');
  const [agentSelectedFrameworkId, setAgentSelectedFrameworkId] = useState<string>('dsh');
  const [agentImplSubsystem, setAgentImplSubsystem] =
    useState<AgentSubsystemImplementationKey>('sandbox');
  const [agentCompareIds, setAgentCompareIds] = useState<string[]>(['opencode', 'dsh', 'codex']);
  const [agentScenarioId, setAgentScenarioId] = useState<string>(
    AGENT_SCENARIO_RECOMMENDATIONS[0].id
  );

  // Sandbox track state
  const [sbxCategoryFilter, setSbxCategoryFilter] = useState<SandboxCategoryFilter>('all');
  const [sbxViewMode, setSbxViewMode] = useState<SandboxMatrixViewMode>('overview');
  const [sbxSearchQuery, setSbxSearchQuery] = useState('');
  const [sbxSortBy, setSbxSortBy] = useState<SortField>('default');
  const [sbxSelectedTaskIds, setSbxSelectedTaskIds] = useState<SandboxTaskId[]>(['untrusted-code']);
  const [sbxFunctionalTopic, setSbxFunctionalTopic] =
    useState<SandboxFunctionalTopic['id']>('isolation');
  const [sbxSelectedFrameworkId, setSbxSelectedFrameworkId] = useState<string>('e2b');
  const [sbxImplSubsystem, setSbxImplSubsystem] =
    useState<SandboxSubsystemImplementationKey>('isolation');
  const [sbxCompareIds, setSbxCompareIds] = useState<string[]>(['e2b', 'opensandbox', 'microsandbox']);
  const [sbxScenarioId, setSbxScenarioId] = useState<string>(
    SANDBOX_SCENARIO_RECOMMENDATIONS[0].id
  );

  const [exportSuccess, setExportSuccess] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('overview');

  const isMemory = track === 'memory';
  const isAgent = track === 'agent';

  useEffect(() => {
    document.title = REPORT_TRACK_META[track].documentTitle;
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('track', track);
      window.history.replaceState({}, '', url.toString());
    }
    setActiveSectionId('overview');
  }, [track]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sectionIds = getTrackChapterIndex(track).map((item) => item.id);

    const computeActiveByScroll = () => {
      const threshold = 132;
      let current = sectionIds[0] ?? 'overview';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          current = id;
        }
      }
      setActiveSectionId((prev) => (prev === current ? prev : current));
    };

    computeActiveByScroll();
    window.addEventListener('scroll', computeActiveByScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', computeActiveByScroll);
    };
  }, [track]);

  const handleSelectTrack = (nextTrack: ReportTrack) => {
    if (nextTrack === track) return;
    setTrack(nextTrack);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSection = (sectionId: string) => {
    setActiveSectionId(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Memory memos
  const memCompatibilityResults = useMemo(
    () => evaluateTaskCompatibility(MEMORY_FRAMEWORKS, TASK_PROFILES, memSelectedTaskIds),
    [memSelectedTaskIds]
  );

  const memCompatibilityMap = useMemo(() => {
    const map: Record<string, FrameworkCompatibilityResult> = {};
    for (const item of memCompatibilityResults) {
      map[item.framework.id] = item;
    }
    return map;
  }, [memCompatibilityResults]);

  const visibleMemoryFrameworks = useMemo(() => {
    const filtered = filterFrameworks(MEMORY_FRAMEWORKS, memCategoryFilter, memSearchQuery);
    return sortFrameworks(filtered, memSortBy, memCompatibilityMap);
  }, [memCategoryFilter, memSearchQuery, memSortBy, memCompatibilityMap]);

  // Agent memos
  const agentCompatibilityResults = useMemo(
    () => evaluateAgentTaskCompatibility(AGENT_FRAMEWORKS, AGENT_TASK_PROFILES, agentSelectedTaskIds),
    [agentSelectedTaskIds]
  );

  const agentCompatibilityMap = useMemo(() => {
    const map: Record<string, AgentCompatibilityResult> = {};
    for (const item of agentCompatibilityResults) {
      map[item.framework.id] = item;
    }
    return map;
  }, [agentCompatibilityResults]);

  const visibleAgentFrameworks = useMemo(() => {
    const filtered = filterAgentFrameworks(AGENT_FRAMEWORKS, agentCategoryFilter, agentSearchQuery);
    return sortAgentFrameworks(filtered, agentSortBy, agentCompatibilityMap);
  }, [agentCategoryFilter, agentSearchQuery, agentSortBy, agentCompatibilityMap]);

  // Sandbox memos
  const sbxCompatibilityResults = useMemo(
    () =>
      evaluateSandboxTaskCompatibility(SANDBOX_FRAMEWORKS, SANDBOX_TASK_PROFILES, sbxSelectedTaskIds),
    [sbxSelectedTaskIds]
  );

  const sbxCompatibilityMap = useMemo(() => {
    const map: Record<string, SandboxCompatibilityResult> = {};
    for (const item of sbxCompatibilityResults) {
      map[item.framework.id] = item;
    }
    return map;
  }, [sbxCompatibilityResults]);

  const visibleSandboxFrameworks = useMemo(() => {
    const filtered = filterSandboxFrameworks(SANDBOX_FRAMEWORKS, sbxCategoryFilter, sbxSearchQuery);
    return sortSandboxFrameworks(filtered, sbxSortBy, sbxCompatibilityMap);
  }, [sbxCategoryFilter, sbxSearchQuery, sbxSortBy, sbxCompatibilityMap]);

  const handleSelectFrameworkAndSubsystem = (frameworkId: string, subsystem?: string) => {
    if (isMemory) {
      setMemSelectedFrameworkId(frameworkId);
      if (subsystem) setMemImplSubsystem(subsystem as SubsystemImplementationKey);
    } else if (isAgent) {
      setAgentSelectedFrameworkId(frameworkId);
      if (subsystem) setAgentImplSubsystem(subsystem as AgentSubsystemImplementationKey);
    } else {
      setSbxSelectedFrameworkId(frameworkId);
      if (subsystem) setSbxImplSubsystem(subsystem as SandboxSubsystemImplementationKey);
    }
  };

  const handleToggleTask = (taskId: string) => {
    if (isMemory) {
      const typedId = taskId as TaskId;
      setMemSelectedTaskIds((prev) => {
        const next = prev.includes(typedId)
          ? prev.filter((id) => id !== typedId)
          : [...prev, typedId];
        if (next.length === 0 && memSortBy === 'taskFit') setMemSortBy('default');
        return next;
      });
    } else if (isAgent) {
      const typedId = taskId as AgentTaskId;
      setAgentSelectedTaskIds((prev) => {
        const next = prev.includes(typedId)
          ? prev.filter((id) => id !== typedId)
          : [...prev, typedId];
        if (next.length === 0 && agentSortBy === 'taskFit') setAgentSortBy('default');
        return next;
      });
    } else {
      const typedId = taskId as SandboxTaskId;
      setSbxSelectedTaskIds((prev) => {
        const next = prev.includes(typedId)
          ? prev.filter((id) => id !== typedId)
          : [...prev, typedId];
        if (next.length === 0 && sbxSortBy === 'taskFit') setSbxSortBy('default');
        return next;
      });
    }
  };

  const handleSetTasks = (taskIds: string[]) => {
    if (isMemory) {
      setMemSelectedTaskIds(taskIds as TaskId[]);
    } else if (isAgent) {
      setAgentSelectedTaskIds(taskIds as AgentTaskId[]);
    } else {
      setSbxSelectedTaskIds(taskIds as SandboxTaskId[]);
    }
  };

  const handleClearTasks = () => {
    if (isMemory) {
      setMemSelectedTaskIds([]);
      if (memSortBy === 'taskFit') setMemSortBy('default');
    } else if (isAgent) {
      setAgentSelectedTaskIds([]);
      if (agentSortBy === 'taskFit') setAgentSortBy('default');
    } else {
      setSbxSelectedTaskIds([]);
      if (sbxSortBy === 'taskFit') setSbxSortBy('default');
    }
  };

  const handleToggleCompareId = (id: string) => {
    const setter = isMemory
      ? setMemCompareIds
      : isAgent
        ? setAgentCompareIds
        : setSbxCompareIds;
    setter((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleResetFilters = () => {
    if (isMemory) {
      setMemCategoryFilter('all');
      setMemSearchQuery('');
      setMemSortBy('default');
    } else if (isAgent) {
      setAgentCategoryFilter('all');
      setAgentSearchQuery('');
      setAgentSortBy('default');
    } else {
      setSbxCategoryFilter('all');
      setSbxSearchQuery('');
      setSbxSortBy('default');
    }
  };

  const handleExportHtml = () => {
    const htmlContent = isMemory
      ? generateStandaloneHtmlReport(
          MEMORY_FRAMEWORKS,
          SCENARIO_RECOMMENDATIONS,
          TREND_INSIGHTS,
          FUNCTIONAL_SUBSYSTEM_TOPICS,
          ECOSYSTEM_SUPPLEMENTS,
          STORAGE_ENGINE_BENCHMARKS
        )
      : isAgent
        ? generateAgentStandaloneHtmlReport(
            AGENT_FRAMEWORKS,
            AGENT_SCENARIO_RECOMMENDATIONS,
            AGENT_TREND_INSIGHTS,
            AGENT_FUNCTIONAL_TOPICS,
            AGENT_ECOSYSTEM_SUPPLEMENTS,
            AGENT_SANDBOX_BENCHMARKS
          )
        : generateSandboxStandaloneHtmlReport(
            SANDBOX_FRAMEWORKS,
            SANDBOX_SCENARIO_RECOMMENDATIONS,
            SANDBOX_TREND_INSIGHTS,
            SANDBOX_FUNCTIONAL_TOPICS,
            SANDBOX_ECOSYSTEM_SUPPLEMENTS,
            SANDBOX_SUBSTRATE_BENCHMARKS
          );

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = REPORT_TRACK_META[track].exportFilename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);

    setExportSuccess(true);
    window.setTimeout(() => setExportSuccess(false), 2600);
  };

  const activeFrameworks = isMemory
    ? MEMORY_FRAMEWORKS
    : isAgent
      ? AGENT_FRAMEWORKS
      : SANDBOX_FRAMEWORKS;
  const activeSelectedId = isMemory
    ? memSelectedFrameworkId
    : isAgent
      ? agentSelectedFrameworkId
      : sbxSelectedFrameworkId;
  const setActiveSelectedId = isMemory
    ? setMemSelectedFrameworkId
    : isAgent
      ? setAgentSelectedFrameworkId
      : setSbxSelectedFrameworkId;

  const handleJumpToFrameworkFromSidebar = (frameworkId: string) => {
    setActiveSelectedId(frameworkId);
    handleSelectSection('deep-dive');
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1C1917]" data-active-track={track}>
      <ReportHeader
        track={track}
        onSelectTrack={handleSelectTrack}
        onExportHtml={handleExportHtml}
        exportSuccess={exportSuccess}
        mobileSubBar={
          <MobileChapterIndexBar
            track={track}
            activeSectionId={activeSectionId}
            onSelectSection={handleSelectSection}
            frameworks={activeFrameworks}
            selectedFrameworkId={activeSelectedId}
            onJumpToFramework={handleJumpToFrameworkFromSidebar}
          />
        }
      />

      <div className="mx-auto flex w-full max-w-[1640px] items-start">
        <ChapterSidebarNav
          track={track}
          activeSectionId={activeSectionId}
          onSelectSection={handleSelectSection}
          frameworks={activeFrameworks}
          selectedFrameworkId={activeSelectedId}
          onJumpToFramework={handleJumpToFrameworkFromSidebar}
        />

        <div className="min-w-0 flex-1">
          <main>
        <HeroOverview
          track={track}
          frameworks={activeFrameworks}
          selectedFrameworkId={activeSelectedId}
          onSelectFramework={setActiveSelectedId}
        />

        <ComparisonMatrix
          track={track}
          frameworks={
            isMemory
              ? visibleMemoryFrameworks
              : isAgent
                ? visibleAgentFrameworks
                : visibleSandboxFrameworks
          }
          categoryFilter={
            isMemory
              ? memCategoryFilter
              : isAgent
                ? agentCategoryFilter
                : sbxCategoryFilter
          }
          onCategoryChange={(cat) =>
            isMemory
              ? setMemCategoryFilter(cat as CategoryFilter)
              : isAgent
                ? setAgentCategoryFilter(cat as AgentCategoryFilter)
                : setSbxCategoryFilter(cat as SandboxCategoryFilter)
          }
          viewMode={isMemory ? memViewMode : isAgent ? agentViewMode : sbxViewMode}
          onViewModeChange={(mode) =>
            isMemory
              ? setMemViewMode(mode as MatrixViewMode)
              : isAgent
                ? setAgentViewMode(mode as AgentMatrixViewMode)
                : setSbxViewMode(mode as SandboxMatrixViewMode)
          }
          searchQuery={isMemory ? memSearchQuery : isAgent ? agentSearchQuery : sbxSearchQuery}
          onSearchChange={isMemory ? setMemSearchQuery : isAgent ? setAgentSearchQuery : setSbxSearchQuery}
          sortBy={isMemory ? memSortBy : isAgent ? agentSortBy : sbxSortBy}
          onSortChange={isMemory ? setMemSortBy : isAgent ? setAgentSortBy : setSbxSortBy}
          onSelectFramework={setActiveSelectedId}
          onResetFilters={handleResetFilters}
          tasks={isMemory ? TASK_PROFILES : isAgent ? AGENT_TASK_PROFILES : SANDBOX_TASK_PROFILES}
          selectedTaskIds={
            isMemory
              ? memSelectedTaskIds
              : isAgent
                ? agentSelectedTaskIds
                : sbxSelectedTaskIds
          }
          onToggleTask={handleToggleTask}
          onSetTasks={handleSetTasks}
          onClearTasks={handleClearTasks}
          compatibilityResults={
            isMemory
              ? memCompatibilityResults
              : isAgent
                ? agentCompatibilityResults
                : sbxCompatibilityResults
          }
          compatibilityMap={
            isMemory
              ? memCompatibilityMap
              : isAgent
                ? agentCompatibilityMap
                : sbxCompatibilityMap
          }
        />

        <FunctionalDeepDive
          track={track}
          frameworks={activeFrameworks}
          topics={
            isMemory
              ? FUNCTIONAL_SUBSYSTEM_TOPICS
              : isAgent
                ? AGENT_FUNCTIONAL_TOPICS
                : SANDBOX_FUNCTIONAL_TOPICS
          }
          storageBenchmarks={STORAGE_ENGINE_BENCHMARKS}
          sandboxBenchmarks={AGENT_SANDBOX_BENCHMARKS}
          substrateBenchmarks={SANDBOX_SUBSTRATE_BENCHMARKS}
          activeTopicId={
            isMemory
              ? memFunctionalTopic
              : isAgent
                ? agentFunctionalTopic
                : sbxFunctionalTopic
          }
          onSelectTopic={(id) =>
            isMemory
              ? setMemFunctionalTopic(id as FunctionalSubsystemTopic['id'])
              : isAgent
                ? setAgentFunctionalTopic(id as AgentFunctionalTopic['id'])
                : setSbxFunctionalTopic(id as SandboxFunctionalTopic['id'])
          }
          onSelectFrameworkAndSubsystem={handleSelectFrameworkAndSubsystem}
        />

        <FrameworkDeepDive
          track={track}
          frameworks={activeFrameworks}
          selectedId={activeSelectedId}
          onSelectFramework={setActiveSelectedId}
          selectedSubsystem={
            isMemory
              ? memImplSubsystem
              : isAgent
                ? agentImplSubsystem
                : sbxImplSubsystem
          }
          onSelectSubsystem={(sub) =>
            isMemory
              ? setMemImplSubsystem(sub as SubsystemImplementationKey)
              : isAgent
                ? setAgentImplSubsystem(sub as AgentSubsystemImplementationKey)
                : setSbxImplSubsystem(sub as SandboxSubsystemImplementationKey)
          }
          compareIds={isMemory ? memCompareIds : isAgent ? agentCompareIds : sbxCompareIds}
          onToggleCompareId={handleToggleCompareId}
        />

        <ScenarioAndTrends
          track={track}
          frameworks={activeFrameworks}
          scenarios={
            isMemory
              ? SCENARIO_RECOMMENDATIONS
              : isAgent
                ? AGENT_SCENARIO_RECOMMENDATIONS
                : SANDBOX_SCENARIO_RECOMMENDATIONS
          }
          selectedScenarioId={
            isMemory ? memScenarioId : isAgent ? agentScenarioId : sbxScenarioId
          }
          onSelectScenario={
            isMemory ? setMemScenarioId : isAgent ? setAgentScenarioId : setSbxScenarioId
          }
          trends={
            isMemory
              ? TREND_INSIGHTS
              : isAgent
                ? AGENT_TREND_INSIGHTS
                : SANDBOX_TREND_INSIGHTS
          }
          supplements={
            isMemory
              ? ECOSYSTEM_SUPPLEMENTS
              : isAgent
                ? AGENT_ECOSYSTEM_SUPPLEMENTS
                : SANDBOX_ECOSYSTEM_SUPPLEMENTS
          }
          onJumpToFramework={setActiveSelectedId}
        />
      </main>

      <footer className="border-t border-[#E5DFD3] bg-[#F3EFE7]/60 py-8 no-print">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center">
          <div className="text-xs text-[#57534E]">
            {isMemory
              ? 'AI Agent 记忆系统架构与存储调研报告 · 2026 年 11 月 · 涵盖 Mem0 / Hindsight / OpenViking / LightRAG / Cognee / Graphiti / Letta / MemOS'
              : isAgent
                ? 'AI Agent 开源框架架构与源码调研报告 · 2026 年 11 月 · 涵盖 OpenCode / DSH / Pi / Codex CLI / Goose / Cline / OpenHands SDK / LangGraph'
                : '业界先进 AI Agent 沙箱与隔离内核调研报告 · 2026 年 12 月 · 涵盖 Firecracker / gVisor / Kata / libkrun / E2B / OpenSandbox / microsandbox / K8s Agent Sandbox'}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#FBF9F5] cursor-pointer whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>打印 / 存为 PDF</span>
            </button>
            <button
              type="button"
              onClick={handleExportHtml}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#1E3A8A] px-3.5 py-1.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#172554] cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>下载独立 HTML 文件</span>
            </button>
          </div>
        </div>
      </footer>
        </div>
      </div>
    </div>
  );
}
