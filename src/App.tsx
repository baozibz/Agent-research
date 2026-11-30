import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import {
  ECOSYSTEM_SUPPLEMENTS,
  FRAMEWORKS,
  FUNCTIONAL_SUBSYSTEM_TOPICS,
  SCENARIO_RECOMMENDATIONS,
  TREND_INSIGHTS,
  type FunctionalSubsystemTopic,
} from './data/frameworks';
import {
  filterFrameworks,
  generateStandaloneHtmlReport,
  sortFrameworks,
  type CategoryFilter,
  type MatrixViewMode,
  type SortField,
} from './utils/reportLogic';
import { ReportHeader } from './components/ReportHeader';
import { HeroOverview } from './components/HeroOverview';
import { ComparisonMatrix } from './components/ComparisonMatrix';
import { FunctionalDeepDive } from './components/FunctionalDeepDive';
import { FrameworkDeepDive } from './components/FrameworkDeepDive';
import { ScenarioAndTrends } from './components/ScenarioAndTrends';

export default function App() {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [viewMode, setViewMode] = useState<MatrixViewMode>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortField>('default');
  const [activeFunctionalTopic, setActiveFunctionalTopic] =
    useState<FunctionalSubsystemTopic['id']>('sandbox');
  const [selectedFrameworkId, setSelectedFrameworkId] = useState<string>('opencode');
  const [compareIds, setCompareIds] = useState<string[]>(['opencode', 'dsh', 'pi']);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    SCENARIO_RECOMMENDATIONS[0].id
  );
  const [exportSuccess, setExportSuccess] = useState(false);

  const visibleFrameworks = useMemo(() => {
    const filtered = filterFrameworks(FRAMEWORKS, categoryFilter, searchQuery);
    return sortFrameworks(filtered, sortBy);
  }, [categoryFilter, searchQuery, sortBy]);

  const handleToggleCompareId = (id: string) => {
    setCompareIds((prev) => {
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
    setCategoryFilter('all');
    setSearchQuery('');
    setSortBy('default');
  };

  const handleExportHtml = () => {
    const htmlContent = generateStandaloneHtmlReport(
      FRAMEWORKS,
      SCENARIO_RECOMMENDATIONS,
      TREND_INSIGHTS,
      FUNCTIONAL_SUBSYSTEM_TOPICS
    );
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'open-source-agent-frameworks-report-2026.html';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);

    setExportSuccess(true);
    window.setTimeout(() => setExportSuccess(false), 2600);
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1C1917]">
      <ReportHeader onExportHtml={handleExportHtml} exportSuccess={exportSuccess} />

      <main>
        <HeroOverview
          frameworks={FRAMEWORKS}
          selectedFrameworkId={selectedFrameworkId}
          onSelectFramework={setSelectedFrameworkId}
        />

        <ComparisonMatrix
          frameworks={visibleFrameworks}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onSelectFramework={setSelectedFrameworkId}
          onResetFilters={handleResetFilters}
        />

        <FunctionalDeepDive
          topics={FUNCTIONAL_SUBSYSTEM_TOPICS}
          activeTopicId={activeFunctionalTopic}
          onSelectTopic={setActiveFunctionalTopic}
          onSelectFramework={setSelectedFrameworkId}
        />

        <FrameworkDeepDive
          frameworks={FRAMEWORKS}
          selectedId={selectedFrameworkId}
          onSelectFramework={setSelectedFrameworkId}
          compareIds={compareIds}
          onToggleCompareId={handleToggleCompareId}
        />

        <ScenarioAndTrends
          frameworks={FRAMEWORKS}
          scenarios={SCENARIO_RECOMMENDATIONS}
          selectedScenarioId={selectedScenarioId}
          onSelectScenario={setSelectedScenarioId}
          trends={TREND_INSIGHTS}
          supplements={ECOSYSTEM_SUPPLEMENTS}
          onJumpToFramework={setSelectedFrameworkId}
        />
      </main>

      <footer className="border-t border-[#E5DFD3] bg-[#F3EFE7]/60 py-8 no-print">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center">
          <div className="text-xs text-[#57534E]">
            开源 AI Agent 框架架构调研报告 · 2026 年 11 月 · 涵盖 OpenCode / dsh / Pi / OpenHands / Goose / LangGraph / CrewAI / AutoGen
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
  );
}
