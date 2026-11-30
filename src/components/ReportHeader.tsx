import { Download, Check } from 'lucide-react';

interface ReportHeaderProps {
  onExportHtml: () => void;
  exportSuccess: boolean;
}

export function ReportHeader({ onExportHtml, exportSuccess }: ReportHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DFD3] bg-[#FBF9F5]/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-8 px-6 py-4">
        <a
          href="#overview"
          className="font-editorial text-lg font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]"
        >
          Agent 架构研究报告
        </a>

        <nav
          aria-label="报告章节导航"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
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
            功能深挖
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
            className="inline-flex items-center gap-2 rounded-md bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#172554] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0 cursor-pointer"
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
      </div>
    </header>
  );
}
