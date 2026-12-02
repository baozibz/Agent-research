import type { ReactNode } from 'react';
import { Download, Check, Layers, Cpu, Shield } from 'lucide-react';
import type { ReportTrack } from '../utils/reportLogic';

interface ReportHeaderProps {
  track: ReportTrack;
  onSelectTrack: (track: ReportTrack) => void;
  onExportHtml: () => void;
  exportSuccess: boolean;
  mobileSubBar?: ReactNode;
}

export function ReportHeader({
  track,
  onSelectTrack,
  onExportHtml,
  exportSuccess,
  mobileSubBar,
}: ReportHeaderProps) {
  const isMemory = track === 'memory';
  const isAgent = track === 'agent';
  const isSandbox = track === 'sandbox';

  const subsystemNavLabel = isMemory
    ? '机制与存储'
    : isAgent
      ? '沙箱与机制'
      : '内核与快照';

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DFD3] bg-[#FBF9F5]/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex max-w-[1640px] flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-4 py-3 sm:flex-nowrap sm:px-6">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <a
            href="#overview"
            className="font-editorial text-base sm:text-lg font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]"
          >
            AI 系统深度调研
          </a>

          <div
            role="tablist"
            aria-label="研究报告领域切换"
            className="hidden sm:inline-flex items-center rounded-md border border-[#D6CEBE] bg-[#F3EFE7] p-0.5 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isMemory}
              onClick={() => onSelectTrack('memory')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isMemory
                  ? 'bg-[#1E3A8A] text-[#FBF9F5] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>记忆系统调研</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isAgent}
              onClick={() => onSelectTrack('agent')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isAgent
                  ? 'bg-[#1E3A8A] text-[#FBF9F5] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Cpu className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Agent 框架调研</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSandbox}
              onClick={() => onSelectTrack('sandbox')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSandbox
                  ? 'bg-[#1E3A8A] text-[#FBF9F5] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>业界沙箱调研</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="报告章节导航"
          className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#57534E]"
        >
          <a
            href="#overview"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            总览
          </a>
          <a
            href="#matrix"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            对比矩阵
          </a>
          <a
            href="#functional-subsystems"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {subsystemNavLabel}
          </a>
          <a
            href="#deep-dive"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            单体剖析
          </a>
          <a
            href="#scenarios"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            场景选型
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportHtml}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#1E3A8A] px-3.5 py-2 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#172554] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {exportSuccess ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>已生成 HTML</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>导出 HTML 报告</span>
              </>
            )}
          </button>
        </div>

        <div
          role="tablist"
          aria-label="移动端研究报告领域切换"
          className="flex w-full sm:hidden items-center gap-0.5 rounded-md border border-[#D6CEBE] bg-[#F3EFE7] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isMemory}
            onClick={() => onSelectTrack('memory')}
            className={`flex flex-1 items-center justify-center gap-1 rounded px-2 py-1.5 text-[11.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              isMemory
                ? 'bg-[#1E3A8A] text-[#FBF9F5] shadow-xs'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>记忆系统</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isAgent}
            onClick={() => onSelectTrack('agent')}
            className={`flex flex-1 items-center justify-center gap-1 rounded px-2 py-1.5 text-[11.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              isAgent
                ? 'bg-[#1E3A8A] text-[#FBF9F5] shadow-xs'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Cpu className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Agent 框架</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSandbox}
            onClick={() => onSelectTrack('sandbox')}
            className={`flex flex-1 items-center justify-center gap-1 rounded px-2 py-1.5 text-[11.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              isSandbox
                ? 'bg-[#1E3A8A] text-[#FBF9F5] shadow-xs'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>业界沙箱</span>
          </button>
        </div>
      </div>
      {mobileSubBar}
    </header>
  );
}
