import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eraser,
  List,
  Maximize2,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  Trash2,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { buildBookPages, type BookPageMeta } from '../../data/bookPages';
import { formatLetterSpeech, speakEnglish } from '../../utils/interactiveAudio';
import { CoverPage, type BookSettings } from '../pages/CoverPage';
import {
  BackCoverPage,
  GuidePage,
  MemoryNotesPage,
  Part2AnnouncementPage,
  ProgressMapPage,
} from '../pages/BookFrontBackPages';
import { EgyptianGuidePage, EgyptianPart2Page } from '../pages/EgyptianComicPages';
import { AlphabetChartPage } from '../pages/AlphabetChartPage';
import { LetterLearnColorPage } from '../pages/LetterLearnColorPage';
import { LetterFullTracingPage } from '../pages/LetterFullTracingPage';
import {
  LetterColorMatchPage,
  LetterMazeHuntPage,
} from '../pages/LetterExtraActivitiesPages';
import { LetterShapeColorPage } from '../pages/LetterShapeColorPage';
import { GroupActivityPage } from '../pages/GroupActivityPages';
import {
  AlphabetColoringPosterPage,
  ExtraActivityPage,
} from '../pages/ExtraActivityPages';
import {
  FinalGrandMazeAZPage,
  FinalMatchingAZPage,
  FinalNeighborsPicturesPage,
  GroupReviewTestPage,
} from '../pages/GroupReviewAndFinalPages';
import {
  CertificatePage,
  CreativeDrawingPage,
  FinalQuizPage,
  FullTrainTestPage,
} from '../pages/DrawingAndTestsPages';

interface InteractiveBookFlipbookProps {
  settings: BookSettings;
  soundEnabled: boolean;
  calmMode: boolean;
  /** Initial page ID to open (optional) */
  initialPageId?: string;
}

const PEN_COLORS = [
  { hex: '#2563EB', label: 'أزرق' },
  { hex: '#E11D48', label: 'أحمر' },
  { hex: '#059669', label: 'أخضر' },
  { hex: '#7C3AED', label: 'بنفسجي' },
  { hex: '#F59E0B', label: 'ذهبي' },
];

type SectionFilter = 'all' | 'intro' | 1 | 2 | 3 | 4 | 5 | 'final';

const SECTION_ITEMS: { id: SectionFilter; label: string; shortLabel: string }[] = [
  { id: 'all', label: 'الكتاب الكامل', shortLabel: 'الكل' },
  { id: 'intro', label: 'المقدمة والإرشادات', shortLabel: 'مقدمة' },
  { id: 1, label: 'المجموعة A–E', shortLabel: 'A–E' },
  { id: 2, label: 'المجموعة F–J', shortLabel: 'F–J' },
  { id: 3, label: 'المجموعة K–O', shortLabel: 'K–O' },
  { id: 4, label: 'المجموعة P–T', shortLabel: 'P–T' },
  { id: 5, label: 'المجموعة U–Z', shortLabel: 'U–Z' },
  { id: 'final', label: 'الاختبارات والختام', shortLabel: 'الختام' },
];

const A4_PX_W = 794;
const A4_PX_H = 1123;

export const InteractiveBookFlipbook: React.FC<InteractiveBookFlipbookProps> = ({
  settings,
  soundEnabled,
  calmMode,
  initialPageId = 'cover',
}) => {
  const allPages = useMemo(() => buildBookPages(), []);
  const totalPages = allPages.length; // 162 full pages

  const [section, setSection] = useState<SectionFilter>('all');
  const [currentPageId, setCurrentPageId] = useState<string>(initialPageId);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [showIndexDrawer, setShowIndexDrawer] = useState<boolean>(false);
  const [railsCollapsed, setRailsCollapsed] = useState<boolean>(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState<boolean>(false);
  const [pageJumpInput, setPageJumpInput] = useState<string>('');

  const [tracingEnabled, setTracingEnabled] = useState(true);
  const [penColor, setPenColor] = useState('#2563EB');
  const [eraser, setEraser] = useState(false);
  const [clearSignal, setClearSignal] = useState(0);

  const [zoom, setZoom] = useState<number>(0.68);
  const userZoomedRef = useRef<boolean>(false);

  useEffect(() => {
    setCurrentPageId(initialPageId);
  }, [initialPageId]);

  // Exact pixel-accurate ResizeObserver auto-fit so 100% of the A4 page fills the stage cleanly
  const recalcFitZoom = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width < 120 || rect.height < 120) return;

    const isWide = window.innerWidth >= 1024;
    const padX = isWide ? 112 : 20;
    const padY = isWide ? 24 : 16;
    const availW = Math.max(200, rect.width - padX);
    const availH = Math.max(200, rect.height - padY);
    const fit = Math.min(availW / A4_PX_W, availH / A4_PX_H, 1.35);
    setZoom(Number(Math.max(0.24, fit).toFixed(3)));
  }, []);

  useEffect(() => {
    if (!userZoomedRef.current) {
      recalcFitZoom();
    }
    const el = stageRef.current;
    if (!el) return;

    const onResize = () => {
      if (!userZoomedRef.current) recalcFitZoom();
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(onResize);
      ro.observe(el);
    }
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [recalcFitZoom, railsCollapsed]);

  const applyZoom = useCallback((next: number) => {
    userZoomedRef.current = true;
    const clamped = Math.max(0.3, Math.min(1.8, Number(next.toFixed(2))));
    setZoom(clamped);
  }, []);

  const stepZoom = useCallback((delta: number) => {
    userZoomedRef.current = true;
    setZoom((z) => Math.max(0.3, Math.min(1.8, Number((z + delta).toFixed(2)))));
  }, []);

  // Support smooth Ctrl/Meta + mouse wheel zoom without browser passive warnings
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        stepZoom(e.deltaY < 0 ? 0.08 : -0.08);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [stepZoom]);

  const filteredPages = useMemo(() => {
    return allPages.filter((p) => {
      if (section === 'all') return true;
      if (section === 'intro') return p.category === 'intro' && !p.groupTag;
      return p.groupTag === section;
    });
  }, [allPages, section]);

  const currentIdx = Math.max(0, allPages.findIndex((p) => p.id === currentPageId));
  const currentPage = allPages[currentIdx] || allPages[0];

  const goPrev = useCallback(() => {
    if (currentIdx > 0) setCurrentPageId(allPages[currentIdx - 1].id);
  }, [allPages, currentIdx]);

  const goNext = useCallback(() => {
    if (currentIdx < allPages.length - 1) setCurrentPageId(allPages[currentIdx + 1].id);
  }, [allPages, currentIdx]);

  // Keyboard arrows for desktop / smartboard presenters
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') goPrev();
      if (e.key === 'ArrowLeft') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goPrev, goNext]);

  const handleSectionSelect = (sec: SectionFilter) => {
    setSection(sec);
    const list = allPages.filter((p) => {
      if (sec === 'all') return true;
      if (sec === 'intro') return p.category === 'intro' && !p.groupTag;
      return p.groupTag === sec;
    });
    if (list.length > 0 && !list.some((p) => p.id === currentPageId)) {
      setCurrentPageId(list[0].id);
    }
  };

  const handlePageJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(pageJumpInput.trim());
    if (!Number.isFinite(num) || num < 1 || num > totalPages) return;
    const target = allPages[Math.round(num) - 1];
    if (target) {
      setCurrentPageId(target.id);
      setPageJumpInput('');
    }
  };

  const handleAutoFit = () => {
    userZoomedRef.current = false;
    recalcFitZoom();
  };

  const isDrawable =
    currentPage.kind === 'letter-trace' ||
    currentPage.kind === 'letter-color' ||
    currentPage.kind === 'drawing';

  const renderPage = (page: BookPageMeta) => {
    switch (page.kind) {
      case 'cover':
        return <CoverPage key={page.id} settings={settings} isPrint={false} totalPages={totalPages} />;
      case 'guide':
        return <GuidePage key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'guide-eg':
        return <EgyptianGuidePage key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'chart':
        return (
          <AlphabetChartPage
            key={page.id}
            pageNumber={page.pageNumber}
            totalPages={totalPages}
            settings={settings}
            isPrint={false}
            soundEnabled={soundEnabled}
            calmMode={calmMode}
          />
        );
      case 'progress':
        return <ProgressMapPage key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'letter-color':
        return (
          <LetterLearnColorPage
            key={page.id}
            letter={page.letter!}
            pageNumber={page.pageNumber}
            totalPages={totalPages}
            settings={settings}
            isPrint={false}
            tracingEnabled={tracingEnabled}
            penColor={penColor}
            penWidth={6}
            eraser={eraser}
            clearSignal={clearSignal}
          />
        );
      case 'letter-trace':
        return (
          <LetterFullTracingPage
            key={page.id}
            letter={page.letter!}
            pageNumber={page.pageNumber}
            totalPages={totalPages}
            settings={settings}
            isPrint={false}
            tracingEnabled={tracingEnabled}
            penColor={penColor}
            penWidth={5}
            eraser={eraser}
            clearSignal={clearSignal}
          />
        );
      case 'letter-maze':
        return (
          <LetterMazeHuntPage
            key={page.id}
            letter={page.letter!}
            pageNumber={page.pageNumber}
            totalPages={totalPages}
            settings={settings}
            isPrint={false}
          />
        );
      case 'letter-match':
        return (
          <LetterColorMatchPage
            key={page.id}
            letter={page.letter!}
            pageNumber={page.pageNumber}
            totalPages={totalPages}
            settings={settings}
            isPrint={false}
          />
        );
      case 'letter-quiz':
        return (
          <LetterShapeColorPage
            key={page.id}
            letter={page.letter!}
            pageNumber={page.pageNumber}
            totalPages={totalPages}
            settings={settings}
            isPrint={false}
          />
        );
      case 'group-activity':
        return <GroupActivityPage key={page.id} groupId={page.groupId!} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'extra-activity':
        return <ExtraActivityPage key={page.id} groupId={page.groupId!} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'group-review':
        return <GroupReviewTestPage key={page.id} groupId={page.groupId!} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'color-poster':
        return <AlphabetColoringPosterPage key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'drawing':
        return (
          <CreativeDrawingPage
            key={page.id}
            settings={settings}
            pageNumber={page.pageNumber}
            totalPages={totalPages}
            isPrint={false}
            tracingEnabled={tracingEnabled}
            penColor={penColor}
            penWidth={5}
            eraser={eraser}
            clearSignal={clearSignal}
          />
        );
      case 'final-match':
        return <FinalMatchingAZPage key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'final-maze':
        return <FinalGrandMazeAZPage key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'final-neighbors':
        return <FinalNeighborsPicturesPage key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'test-train':
        return <FullTrainTestPage key={page.id} settings={settings} pageNumber={page.pageNumber} totalPages={totalPages} isPrint={false} />;
      case 'test-quiz':
        return <FinalQuizPage key={page.id} settings={settings} pageNumber={page.pageNumber} totalPages={totalPages} isPrint={false} />;
      case 'certificate':
        return <CertificatePage key={page.id} settings={settings} isPrint={false} />;
      case 'memory':
        return <MemoryNotesPage key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'part2':
        return <Part2AnnouncementPage key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'part2-eg':
        return <EgyptianPart2Page key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'back-cover':
        return <BackCoverPage key={page.id} settings={settings} totalPages={totalPages} showQr={false} />;
    }
  };

  const sheetW = Math.round(A4_PX_W * zoom);
  const sheetH = Math.round(A4_PX_H * zoom);

  return (
    <div
      dir="rtl"
      className="relative flex h-full w-full flex-1 flex-col overflow-hidden lg:flex-row"
    >
      {/* ========== MOBILE/TABLET PORTRAIT TOP MINI STRIP (< lg) ========== */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-2.5 py-1.5 lg:hidden">
        <button
          type="button"
          onClick={() => setShowIndexDrawer(true)}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-800 cursor-pointer"
        >
          <List className="h-3.5 w-3.5 text-sky-600" />
          <span>الفهرس</span>
        </button>

        <div className="min-w-0 truncate text-center text-[11px] font-extrabold text-slate-800 tabular-nums">
          <span>
            {currentPage.pageNumber} / {totalPages}
          </span>
          <span className="mx-1 text-slate-300">·</span>
          <span className="text-sky-700">{currentPage.title}</span>
        </div>

        <button
          type="button"
          onClick={handleAutoFit}
          className="flex shrink-0 items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2 py-1.5 text-[10.5px] font-extrabold text-sky-800 cursor-pointer"
          title="ملاءمة الصفحة بالكامل"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>{Math.round(zoom * 100)}%</span>
        </button>
      </div>

      {/* ========== RIGHT SIDE RAIL (DESKTOP / SMARTBOARD / LANDSCAPE — Navigation & Sections) ========== */}
      {!railsCollapsed && (
        <aside className="hidden lg:flex lg:w-[168px] xl:w-[184px] shrink-0 flex-col gap-2.5 overflow-y-auto border-l border-slate-200 bg-white p-3">
          {/* Page Indicator & Jump */}
          <div className="space-y-1.5 border-b border-slate-100 pb-2.5">
            <p className="text-center font-en-display text-xl font-bold leading-none text-slate-900 tabular-nums">
              {currentPage.pageNumber}
              <span className="text-xs font-semibold text-slate-400"> / {totalPages}</span>
            </p>
            <p className="line-clamp-2 text-center text-[10.5px] font-bold leading-snug text-sky-700">
              {currentPage.title}
            </p>

            <form onSubmit={handlePageJumpSubmit} className="flex items-center gap-1 pt-1">
              <input
                type="number"
                min={1}
                max={totalPages}
                value={pageJumpInput}
                onChange={(e) => setPageJumpInput(e.target.value)}
                placeholder="رقم صفحة..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-center text-[11px] font-bold text-slate-800 outline-none focus:border-sky-400 focus:bg-white"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-slate-900 px-2 py-1 text-[10.5px] font-extrabold text-white hover:bg-slate-800 cursor-pointer"
              >
                اذهب
              </button>
            </form>
          </div>

          {/* Open Full Page Index Drawer */}
          <button
            type="button"
            onClick={() => setShowIndexDrawer(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-[11px] font-extrabold text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            <List className="h-3.5 w-3.5 text-sky-600" />
            <span>فهرس الصفحات</span>
          </button>

          {/* Vertical Sections Navigation */}
          <div className="flex flex-1 flex-col gap-1 overflow-y-auto">
            <p className="px-1 text-[10px] font-extrabold text-slate-400">أقسام الكتاب</p>
            {SECTION_ITEMS.map((sec) => {
              const active = section === sec.id;
              return (
                <button
                  key={String(sec.id)}
                  type="button"
                  onClick={() => handleSectionSelect(sec.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-right text-[11px] font-extrabold transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{sec.label}</span>
                </button>
              );
            })}
          </div>

          <p className="pt-1 text-center text-[10px] font-semibold text-slate-400">
            أسهم ← → للتقليب السريع
          </p>
        </aside>
      )}

      {/* ========== CENTER FULL-HEIGHT INTERACTIVE BOOK STAGE ========== */}
      <div className="relative flex min-h-0 min-w-0 flex-1 overflow-hidden bg-[#EAF1F8]">
        {/* Subtle Focus Toggle pinned above scrollable area */}
        <button
          type="button"
          onClick={() => setRailsCollapsed((v) => !v)}
          className="hidden lg:flex items-center gap-1 absolute top-2.5 left-2.5 z-30 rounded-lg border border-slate-200 bg-white/95 px-2.5 py-1.5 text-[10.5px] font-extrabold text-slate-700 shadow-xs hover:bg-white cursor-pointer"
          title={railsCollapsed ? 'إظهار الأدوات الجانبية' : 'إخفاء الأدوات لملء العرض بالكامل'}
        >
          {railsCollapsed ? (
            <>
              <PanelLeftOpen className="h-3.5 w-3.5 text-sky-600" />
              <span>إظهار الأدوات</span>
            </>
          ) : (
            <>
              <PanelLeftClose className="h-3.5 w-3.5 text-slate-500" />
              <span>تركيز</span>
            </>
          )}
        </button>

        {/* Right Floating Edge Arrow (Previous Page — pinned) */}
        <button
          type="button"
          disabled={currentIdx === 0}
          onClick={goPrev}
          aria-label="الصفحة السابقة"
          className="hidden sm:flex absolute right-2.5 top-1/2 z-30 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-sky-200 bg-white/95 text-sky-700 shadow-md transition-transform hover:scale-105 hover:bg-sky-50 disabled:opacity-25 cursor-pointer"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* Scrollable Stage (uses m-auto child instead of flex-center so zoomed sheets never clip top/edges!) */}
        <div
          ref={stageRef}
          className="relative flex h-full w-full flex-1 overflow-auto p-2 sm:p-4"
        >
          {/* Exact-size Scaled A4 Interactive Book Sheet */}
          <div
            onPointerDown={(e) => {
              if (isDrawable && tracingEnabled) return;
              const target = e.target as HTMLElement | null;
              if (target?.closest('button, input, textarea, select, canvas, [data-interactive-match], [data-no-flip]')) {
                swipeStartRef.current = null;
                return;
              }
              swipeStartRef.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              if (!swipeStartRef.current) return;
              const dx = e.clientX - swipeStartRef.current.x;
              const dy = e.clientY - swipeStartRef.current.y;
              swipeStartRef.current = null;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                if (dx > 0) goNext();
                else goPrev();
              }
            }}
            onPointerCancel={() => {
              swipeStartRef.current = null;
            }}
            className={`relative m-auto shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_18px_46px_-14px_rgba(15,23,42,0.28)] ${
              isDrawable && tracingEnabled ? '' : 'touch-pan-y'
            }`}
            style={{ width: `${sheetW}px`, height: `${sheetH}px` }}
          >
            <div
              key={currentPage.id}
              dir="rtl"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: `${A4_PX_W}px`,
                height: `${A4_PX_H}px`,
                transform: `scale(${zoom})`,
                transformOrigin: 'top left',
              }}
            >
              {renderPage(currentPage)}
            </div>
          </div>
        </div>

        {/* Left Floating Edge Arrow (Next Page — pinned) */}
        <button
          type="button"
          disabled={currentIdx === allPages.length - 1}
          onClick={goNext}
          aria-label="الصفحة التالية"
          className="hidden sm:flex absolute left-2.5 top-1/2 z-30 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-sky-200 bg-white/95 text-sky-700 shadow-md transition-transform hover:scale-105 hover:bg-sky-50 disabled:opacity-25 cursor-pointer"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      </div>

      {/* ========== LEFT SIDE RAIL (DESKTOP / SMARTBOARD / LANDSCAPE — Helper Tools) ========== */}
      {!railsCollapsed && (
        <aside className="hidden lg:flex lg:w-[144px] xl:w-[158px] shrink-0 flex-col items-stretch gap-3 overflow-y-auto border-r border-slate-200 bg-white p-3">
          {/* Speech Tools */}
          {currentPage.letter && (
            <div className="space-y-1.5 border-b border-slate-100 pb-3">
              <p className="text-center text-[10px] font-extrabold text-slate-400">النطق الصوتي</p>
              <button
                type="button"
                onClick={() =>
                  speakEnglish(
                    formatLetterSpeech(currentPage.letter!.upper, currentPage.letter!.word),
                    soundEnabled,
                    calmMode
                  )
                }
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700 cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>نطق {currentPage.letter.upper}</span>
              </button>
              <button
                type="button"
                onClick={() => speakEnglish(currentPage.letter!.upper, soundEnabled, calmMode)}
                className="w-full rounded-xl border border-emerald-200 bg-emerald-50 py-1.5 text-[11px] font-extrabold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
              >
                الحرف فقط
              </button>
            </div>
          )}

          {/* Drawing & Tracing Helper Tools */}
          {isDrawable && (
            <div className="space-y-2 border-b border-slate-100 pb-3">
              <p className="text-center text-[10px] font-extrabold text-slate-400">أدوات الكتابة</p>
              <button
                type="button"
                onClick={() => {
                  setTracingEnabled((v) => !v);
                  setEraser(false);
                }}
                className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold cursor-pointer ${
                  tracingEnabled && !eraser
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <PenTool className="h-4 w-4" />
                <span>قلم الكتابة</span>
              </button>

              <div className="grid grid-cols-5 justify-items-center gap-1 py-1">
                {PEN_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => {
                      setPenColor(c.hex);
                      setTracingEnabled(true);
                      setEraser(false);
                    }}
                    aria-label={c.label}
                    className={`h-6 w-6 rounded-full border-2 cursor-pointer transition-transform ${
                      penColor === c.hex && tracingEnabled && !eraser
                        ? 'scale-110 border-slate-900'
                        : 'border-white shadow-xs'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setTracingEnabled(true);
                    setEraser((v) => !v);
                  }}
                  className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-extrabold cursor-pointer ${
                    eraser ? 'bg-amber-200 text-amber-950' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                  title="ممحاة"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  <span>ممحاة</span>
                </button>
                <button
                  type="button"
                  onClick={() => setClearSignal((s) => s + 1)}
                  className="flex items-center justify-center gap-1 rounded-xl bg-rose-50 py-2 text-[11px] font-extrabold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  title="مسح رسومات الصفحة"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>مسح</span>
                </button>
              </div>
            </div>
          )}

          {/* Zoom & Auto-Fit Tools */}
          <div className="space-y-2 border-b border-slate-100 pb-3">
            <p className="text-center text-[10px] font-extrabold text-slate-400">التكبير والملاءمة</p>
            <div dir="ltr" className="flex items-center justify-between gap-1">
              <button
                type="button"
                disabled={zoom <= 0.3}
                onClick={() => stepZoom(-0.1)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 active:scale-95 disabled:opacity-35 cursor-pointer"
                aria-label="تصغير"
                title="تصغير الصفحة"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="text-xs font-extrabold tabular-nums text-slate-800">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                disabled={zoom >= 1.8}
                onClick={() => stepZoom(0.1)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 active:scale-95 disabled:opacity-35 cursor-pointer"
                aria-label="تكبير"
                title="تكبير الصفحة"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>
            <input
              type="range"
              min={30}
              max={180}
              step={5}
              value={Math.round(zoom * 100)}
              onChange={(e) => applyZoom(Number(e.target.value) / 100)}
              aria-label="نسبة التكبير"
              className="w-full accent-sky-600 cursor-pointer"
            />
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => applyZoom(1)}
                className="rounded-xl border border-slate-200 bg-slate-50 py-1.5 text-[10.5px] font-extrabold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                100%
              </button>
              <button
                type="button"
                onClick={handleAutoFit}
                className="flex items-center justify-center gap-1 rounded-xl border border-sky-200 bg-sky-50 py-1.5 text-[10.5px] font-extrabold text-sky-900 hover:bg-sky-100 cursor-pointer"
              >
                <Maximize2 className="h-3 w-3" />
                <span>ملاءمة</span>
              </button>
            </div>
          </div>

          {/* Quick Side Flip Buttons */}
          <div className="mt-auto space-y-1.5 pt-1">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={goPrev}
              className="flex w-full items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-2 text-[11px] font-extrabold text-slate-800 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
              <span>السابقة</span>
            </button>
            <button
              type="button"
              disabled={currentIdx === allPages.length - 1}
              onClick={goNext}
              className="flex w-full items-center justify-center gap-1 rounded-xl bg-sky-600 py-2 text-[11px] font-extrabold text-white hover:bg-sky-700 disabled:opacity-35 cursor-pointer"
            >
              <span>التالية</span>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </aside>
      )}

      {/* ========== MOBILE / PORTRAIT TABLET BOTTOM THUMB DOCK (< lg) ========== */}
      <div className="pb-safe shrink-0 border-t border-slate-200 bg-white px-2.5 pt-1.5 lg:hidden">
        {mobileToolsOpen && isDrawable && (
          <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2">
            <div className="flex items-center gap-1.5">
              {PEN_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => {
                    setPenColor(c.hex);
                    setTracingEnabled(true);
                    setEraser(false);
                  }}
                  aria-label={c.label}
                  className={`h-7 w-7 rounded-full border-2 cursor-pointer ${
                    penColor === c.hex && tracingEnabled && !eraser
                      ? 'scale-110 border-slate-900'
                      : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setTracingEnabled(true);
                  setEraser((v) => !v);
                }}
                className={`rounded-lg p-2 cursor-pointer ${
                  eraser ? 'bg-amber-200 text-amber-950' : 'bg-white border border-slate-200 text-slate-700'
                }`}
                aria-label="ممحاة"
              >
                <Eraser className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setClearSignal((s) => s + 1)}
                className="rounded-lg bg-rose-50 border border-rose-200 p-2 text-rose-700 cursor-pointer"
                aria-label="مسح رسومات الصفحة"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={goPrev}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800 disabled:opacity-30 cursor-pointer"
            aria-label="الصفحة السابقة"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="flex flex-1 items-center justify-center gap-1.5 overflow-x-auto no-scrollbar">
            {currentPage.letter && (
              <button
                type="button"
                onClick={() =>
                  speakEnglish(
                    formatLetterSpeech(currentPage.letter!.upper, currentPage.letter!.word),
                    soundEnabled,
                    calmMode
                  )
                }
                className="flex shrink-0 items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-[11px] font-extrabold text-white cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>نطق {currentPage.letter.upper}</span>
              </button>
            )}

            {isDrawable && (
              <button
                type="button"
                onClick={() => setMobileToolsOpen((v) => !v)}
                className={`flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-extrabold cursor-pointer ${
                  mobileToolsOpen || tracingEnabled
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <PenTool className="h-4 w-4" />
                <span>الأقلام</span>
              </button>
            )}

            <button
              type="button"
              disabled={zoom <= 0.3}
              onClick={() => stepZoom(-0.1)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 disabled:opacity-35 cursor-pointer"
              aria-label="تصغير"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={zoom >= 1.8}
              onClick={() => stepZoom(0.1)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 disabled:opacity-35 cursor-pointer"
              aria-label="تكبير"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={currentIdx === allPages.length - 1}
            onClick={goNext}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white disabled:opacity-30 cursor-pointer"
            aria-label="الصفحة التالية"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* ========== SLIDE-OVER FULL PAGE INDEX DRAWER (Never shrinks the book!) ========== */}
      {showIndexDrawer && (
        <div
          dir="rtl"
          onClick={() => setShowIndexDrawer(false)}
          className="fixed inset-0 z-50 flex justify-start bg-slate-900/45"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xs flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <List className="h-4 w-4 text-sky-600" />
                <span>فهرس الكتاب ({filteredPages.length} صفحة)</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowIndexDrawer(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="إغلاق الفهرس"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-slate-100 px-3 py-2">
              {SECTION_ITEMS.map((sec) => (
                <button
                  key={String(sec.id)}
                  type="button"
                  onClick={() => handleSectionSelect(sec.id)}
                  className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[10.5px] font-extrabold cursor-pointer ${
                    section === sec.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {sec.shortLabel}
                </button>
              ))}
            </div>

            <div className="flex-1 space-y-1 overflow-y-auto p-3">
              {filteredPages.map((pg) => {
                const active = pg.id === currentPage.id;
                return (
                  <button
                    key={pg.id}
                    type="button"
                    onClick={() => {
                      setCurrentPageId(pg.id);
                      setShowIndexDrawer(false);
                    }}
                    className={`flex w-full items-center gap-2 rounded-xl border px-2.5 py-2 text-right text-[11px] cursor-pointer ${
                      active
                        ? 'border-sky-500 bg-sky-50 font-extrabold text-sky-900'
                        : 'border-slate-100 bg-slate-50/70 font-semibold text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-slate-500 tabular-nums border border-slate-200">
                      {pg.pageNumber}
                    </span>
                    <span className="truncate">{pg.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
