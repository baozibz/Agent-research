import { useState } from 'react';
import { ChevronDown, ChevronUp, ListTree } from 'lucide-react';
import {
  REPORT_TRACK_META,
  getTrackChapterIndex,
  type ChapterNavItem,
  type ReportTrack,
} from '../utils/reportLogic';

interface ChapterSidebarNavProps {
  track: ReportTrack;
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
  frameworks: { id: string; shortName: string }[];
  selectedFrameworkId: string;
  onJumpToFramework: (frameworkId: string) => void;
}

function getQuickJumpHeading(track: ReportTrack): string {
  if (track === 'memory') return '直达 8 大记忆系统剖析';
  if (track === 'agent') return '直达 8 大 Agent 框架剖析';
  return '直达 8 大沙箱引擎剖析';
}

export function ChapterSidebarNav({
  track,
  activeSectionId,
  onSelectSection,
  frameworks,
  selectedFrameworkId,
  onJumpToFramework,
}: ChapterSidebarNavProps) {
  const chapters = getTrackChapterIndex(track);
  const trackMeta = REPORT_TRACK_META[track];

  return (
    <aside
      aria-label="左侧章节导航索引"
      className="no-print hidden lg:block w-[228px] xl:w-[244px] shrink-0 sticky top-[59px] max-h-[calc(100vh-59px)] overflow-y-auto border-r border-[#E5DFD3] bg-[#F6F2EA]/75 px-3.5 py-5"
    >
      <div className="border-b border-[#E5DFD3] pb-3">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#1E3A8A]">
          <ListTree className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{trackMeta.label} · 章节索引</span>
        </div>
        <p className="mt-1 text-[11px] leading-snug text-[#78716C]">
          跟随阅读进度自动高亮，点击快速跳转对应章节
        </p>
      </div>

      <nav aria-label="章节目录" className="mt-3 space-y-1">
        {chapters.map((item: ChapterNavItem) => {
          const isActive = activeSectionId === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={isActive ? 'location' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onSelectSection(item.id);
              }}
              className={`group block rounded-md border-l-2 transition-colors ${
                item.isSubItem ? 'ml-3 py-1.5 pl-2.5 pr-2' : 'py-2 pl-2.5 pr-2'
              } ${
                isActive
                  ? 'border-[#1E3A8A] bg-[#FFFFFF] text-[#1E3A8A] shadow-2xs'
                  : 'border-transparent text-[#44403C] hover:border-[#D6CEBE] hover:bg-[#FFFFFF]/70 hover:text-[#1C1917]'
              }`}
            >
              <div className="flex items-baseline gap-1.5">
                {item.number ? (
                  <span
                    className={`font-mono-tabular text-[11px] font-semibold shrink-0 ${
                      isActive ? 'text-[#1E3A8A]' : 'text-[#78716C] group-hover:text-[#44403C]'
                    }`}
                  >
                    {item.number}
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className={`text-[10px] shrink-0 ${
                      isActive ? 'text-[#1E3A8A]' : 'text-[#A8A29E]'
                    }`}
                  >
                    ↳
                  </span>
                )}
                <span
                  className={`leading-snug ${
                    item.isSubItem ? 'text-[12px]' : 'text-[12.5px] font-semibold'
                  }`}
                >
                  {item.title}
                </span>
              </div>
              <div
                className={`mt-0.5 truncate text-[10.5px] ${
                  item.isSubItem ? 'pl-3.5' : 'pl-5'
                } ${isActive ? 'text-[#44403C]' : 'text-[#78716C]'}`}
              >
                {item.subtitle}
              </div>
            </a>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-[#E5DFD3] pt-3.5">
        <div className="mb-2 text-[11px] font-semibold text-[#57534E]">
          {getQuickJumpHeading(track)}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {frameworks.map((fw) => {
            const isSelected = fw.id === selectedFrameworkId;
            return (
              <button
                key={fw.id}
                type="button"
                onClick={() => onJumpToFramework(fw.id)}
                className={`truncate rounded border px-2 py-1.5 text-left text-[11px] font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FBF9F5]'
                    : 'border-[#E5DFD3] bg-[#FFFFFF] text-[#44403C] hover:border-[#1E3A8A]/50 hover:text-[#1C1917]'
                }`}
                title={`跳转剖析 ${fw.shortName}`}
              >
                {fw.shortName}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

export function MobileChapterIndexBar({
  track,
  activeSectionId,
  onSelectSection,
  frameworks,
  selectedFrameworkId,
  onJumpToFramework,
}: ChapterSidebarNavProps) {
  const [open, setOpen] = useState(false);
  const chapters = getTrackChapterIndex(track);
  const currentChapter =
    chapters.find((c) => c.id === activeSectionId) ?? chapters[0];

  return (
    <div className="lg:hidden border-t border-[#E5DFD3] bg-[#F6F2EA]/90 px-4 py-1.5 no-print">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-chapter-drawer"
          onClick={() => setOpen((prev) => !prev)}
          className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded px-1.5 py-1 text-left text-xs text-[#1C1917] cursor-pointer"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <ListTree className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A]" aria-hidden="true" />
            <span className="font-semibold text-[#57534E] shrink-0">章节索引：</span>
            <span className="truncate font-semibold text-[#1E3A8A]">
              {currentChapter.number ? `${currentChapter.number}. ` : ''}
              {currentChapter.title}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#57534E] shrink-0">
            <span>{open ? '收起' : '目录'}</span>
            {open ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </span>
        </button>
      </div>

      {open && (
        <div
          id="mobile-chapter-drawer"
          className="mt-2 max-h-[60vh] overflow-y-auto rounded-md border border-[#E5DFD3] bg-[#FFFFFF] p-2.5 shadow-sm"
        >
          <nav aria-label="移动端章节目录" className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {chapters.map((item) => {
              const isActive = activeSectionId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    setOpen(false);
                    onSelectSection(item.id);
                  }}
                  className={`flex items-center justify-between rounded px-2.5 py-1.5 text-xs ${
                    isActive
                      ? 'bg-[#1E3A8A]/10 font-semibold text-[#1E3A8A]'
                      : 'text-[#44403C] hover:bg-[#F3EFE7]'
                  }`}
                >
                  <span className="truncate">
                    {item.number ? `${item.number}. ` : '↳ '}
                    {item.title}
                  </span>
                </a>
              );
            })}
          </nav>

          <div className="mt-2.5 border-t border-[#E5DFD3] pt-2">
            <div className="mb-1.5 text-[11px] font-semibold text-[#57534E]">
              {getQuickJumpHeading(track)}
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {frameworks.map((fw) => (
                <button
                  key={fw.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onJumpToFramework(fw.id);
                  }}
                  className={`truncate rounded border px-2 py-1 text-left text-[11px] font-medium cursor-pointer ${
                    fw.id === selectedFrameworkId
                      ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FBF9F5]'
                      : 'border-[#E5DFD3] bg-[#FBF9F5] text-[#44403C]'
                  }`}
                >
                  {fw.shortName}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
