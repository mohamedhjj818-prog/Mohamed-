import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eraser,
  List,
  Maximize2,
  PenTool,
  Trash2,
  Volume2,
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

export const InteractiveBookFlipbook: React.FC<InteractiveBookFlipbookProps> = ({
  settings,
  soundEnabled,
  calmMode,
  initialPageId = 'cover',
}) => {
  const allPages = useMemo(() => buildBookPages(), []);
  const totalPages = allPages.length; // 162 full pages!

  const [section, setSection] = useState<SectionFilter>('all');
  const [currentPageId, setCurrentPageId] = useState<string>(initialPageId);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const [turnHint, setTurnHint] = useState<boolean>(true);
  const [showIndexDrawer, setShowIndexDrawer] = useState<boolean>(false);

  useEffect(() => {
    setCurrentPageId(initialPageId);
  }, [initialPageId]);
  const computeFitZoom = () => {
    if (typeof window === 'undefined') return 0.72;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Leave comfortable horizontal padding (and arrow buttons on sm+)
    const sideAllowance = vw >= 640 ? 156 : 24;
    const maxW = Math.max(260, Math.min(vw - sideAllowance, 880));
    const widthScale = maxW / 794;
    // Also keep the page comfortably viewable vertically on landscape/desktop
    const heightScale = vw >= 1024 ? Math.max(0.45, (vh - 210) / 1123) : 1;
    const fit = Math.min(1, widthScale, heightScale);
    return Number(Math.max(0.32, Math.min(1, fit)).toFixed(2));
  };

  const [zoom, setZoom] = useState<number>(computeFitZoom);
  const userZoomedRef = useRef<boolean>(false);

  useEffect(() => {
    const onResize = () => {
      if (!userZoomedRef.current) {
        setZoom(computeFitZoom());
      }
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  const [tracingEnabled, setTracingEnabled] = useState(true);
  const [penColor, setPenColor] = useState('#2563EB');
  const [eraser, setEraser] = useState(false);
  const [clearSignal, setClearSignal] = useState(0);

  const filteredPages = useMemo(() => {
    return allPages.filter((p) => {
      if (section === 'all') return true;
      if (section === 'intro') return p.category === 'intro' && !p.groupTag;
      return p.groupTag === section;
    });
  }, [allPages, section]);

  const currentIdx = Math.max(0, allPages.findIndex((p) => p.id === currentPageId));
  const currentPage = allPages[currentIdx] || allPages[0];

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

  const isDrawable =
    currentPage.kind === 'letter-trace' ||
    currentPage.kind === 'letter-color' ||
    currentPage.kind === 'drawing';

  const renderPage = (page: BookPageMeta) => {
    switch (page.kind) {
      case 'cover':
        return <CoverPage settings={settings} isPrint={false} totalPages={totalPages} />;
      case 'guide':
        return <GuidePage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'guide-eg':
        return <EgyptianGuidePage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'chart':
        return (
          <AlphabetChartPage
            pageNumber={page.pageNumber}
            totalPages={totalPages}
            settings={settings}
            isPrint={false}
            soundEnabled={soundEnabled}
            calmMode={calmMode}
          />
        );
      case 'progress':
        return <ProgressMapPage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'letter-color':
        return (
          <LetterLearnColorPage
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
        return <GroupActivityPage groupId={page.groupId!} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'extra-activity':
        return <ExtraActivityPage groupId={page.groupId!} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'group-review':
        return <GroupReviewTestPage groupId={page.groupId!} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'color-poster':
        return <AlphabetColoringPosterPage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'drawing':
        return (
          <CreativeDrawingPage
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
        return <FinalMatchingAZPage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} />;
      case 'final-maze':
        return <FinalGrandMazeAZPage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'final-neighbors':
        return <FinalNeighborsPicturesPage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'test-train':
        return <FullTrainTestPage settings={settings} pageNumber={page.pageNumber} totalPages={totalPages} isPrint={false} />;
      case 'test-quiz':
        return <FinalQuizPage settings={settings} pageNumber={page.pageNumber} totalPages={totalPages} isPrint={false} />;
      case 'certificate':
        return <CertificatePage settings={settings} isPrint={false} />;
      case 'memory':
        return <MemoryNotesPage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'part2':
        return <Part2AnnouncementPage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'part2-eg':
        return <EgyptianPart2Page pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={false} />;
      case 'back-cover':
        return <BackCoverPage settings={settings} totalPages={totalPages} />;
    }
  };

  const sheetW = Math.round(794 * zoom);
  const sheetH = Math.round(1123 * zoom);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-3 py-4 sm:px-6" dir="rtl">
      {/* Section Tabs covering EVERY SINGLE section of the 162-page book */}
      <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-2.5">
        <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {[
            { id: 'all', label: `الكتاب الكامل (${totalPages})` },
            { id: 'intro', label: 'المقدمة والإرشادات (5)' },
            { id: 1, label: 'A–E + مراجعة (28)' },
            { id: 2, label: 'F–J + مراجعة (28)' },
            { id: 3, label: 'K–O + مراجعة (28)' },
            { id: 4, label: 'P–T + مراجعة (28)' },
            { id: 5, label: 'U–Z + مراجعة (33)' },
            { id: 'final', label: 'الاختبارات والختام (12)' },
          ].map((sec) => (
            <button
              key={String(sec.id)}
              type="button"
              onClick={() => handleSectionSelect(sec.id as SectionFilter)}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-[11px] font-extrabold cursor-pointer transition-colors ${
                section === sec.id
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {sec.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowIndexDrawer((v) => !v)}
          className={`flex shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
            showIndexDrawer
              ? 'border-slate-900 bg-slate-900 text-white'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <List className="h-4 w-4" />
          <span>فهرس الصفحات ({filteredPages.length})</span>
        </button>
      </div>

      {/* Expandable Full Page Index Drawer */}
      {showIndexDrawer && (
        <div className="grid max-h-60 grid-cols-2 gap-1.5 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-3 md:grid-cols-4">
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
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-right text-[11px] cursor-pointer ${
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
      )}

      {/* Flipbook Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentPageId(allPages[currentIdx - 1].id)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            aria-label="الصفحة السابقة"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="text-xs font-extrabold text-slate-800 whitespace-nowrap tabular-nums">
            صفحة {currentPage.pageNumber} من {totalPages}
            <span className="mx-1.5 hidden text-slate-300 sm:inline">·</span>
            <span className="hidden text-sky-700 sm:inline">{currentPage.title}</span>
          </div>

          <button
            type="button"
            disabled={currentIdx === allPages.length - 1}
            onClick={() => setCurrentPageId(allPages[currentIdx + 1].id)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            aria-label="الصفحة التالية"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Speak Letter Buttons on any Letter Page (respects global mode + quick Letter-Only button!) */}
          {currentPage.letter && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  speakEnglish(
                    formatLetterSpeech(currentPage.letter!.upper, currentPage.letter!.word),
                    soundEnabled,
                    calmMode
                  )
                }
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>نطق {currentPage.letter.upper}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  speakEnglish(currentPage.letter!.upper, soundEnabled, calmMode)
                }
                className="rounded-xl border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                title="نطق الحرف لوحده بدون الكلمة"
              >
                الحرف فقط
              </button>
            </div>
          )}

          {/* Live Pen Toolbar on Drawable Pages */}
          {isDrawable && (
            <div className="flex items-center gap-1.5 border-x border-slate-200 px-2.5">
              <button
                type="button"
                onClick={() => {
                  setTracingEnabled((v) => !v);
                  setEraser(false);
                }}
                className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold cursor-pointer ${
                  tracingEnabled && !eraser ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <PenTool className="h-3.5 w-3.5" />
                <span>قلم</span>
              </button>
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
                  className={`h-5 w-5 rounded-full border-2 cursor-pointer ${
                    penColor === c.hex && !eraser ? 'border-slate-900 scale-110' : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
              <button
                type="button"
                onClick={() => {
                  setTracingEnabled(true);
                  setEraser((v) => !v);
                }}
                className={`rounded-lg p-1.5 cursor-pointer ${
                  eraser ? 'bg-amber-200 text-amber-900' : 'bg-slate-100 text-slate-600'
                }`}
                title="ممحاة"
              >
                <Eraser className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setClearSignal((s) => s + 1)}
                className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 cursor-pointer"
                title="مسح رسومات الصفحة"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Zoom & Auto-Fit Controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                userZoomedRef.current = true;
                setZoom((z) => Math.max(0.32, +(z - 0.1).toFixed(2)));
              }}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
              aria-label="تصغير"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="w-10 text-center text-[11px] font-bold tabular-nums text-slate-600">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => {
                userZoomedRef.current = true;
                setZoom((z) => Math.min(1.15, +(z + 0.1).toFixed(2)));
              }}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
              aria-label="تكبير"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                userZoomedRef.current = false;
                setZoom(computeFitZoom());
              }}
              className="flex h-8 items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2 text-[10.5px] font-extrabold text-sky-800 hover:bg-sky-100 cursor-pointer"
              title="ملاءمة حجم الصفحة للشاشة"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">ملاءمة</span>
            </button>
          </div>
        </div>
      </div>

      {/* Swipe Hint Strip */}
      {turnHint && (
        <div className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-[11px] font-extrabold text-sky-900">
          <span className="flex items-center gap-2">
            <ChevronRight className="h-4 w-4 animate-bounce text-sky-600" />
            <span>
              {isDrawable
                ? 'ارسم ولوّن داخل الصفحة، واستخدم الأسهم الجانبية للانتقال للصفحة التالية!'
                : 'اسحب الصفحة لليمين أو لليسار (أو اضغط الأسهم الجانبية) لتقليب صفحات الكتاب!'}
            </span>
            <ChevronLeft className="h-4 w-4 animate-bounce text-sky-600" />
          </span>
          <button
            type="button"
            onClick={() => setTurnHint(false)}
            className="rounded-lg bg-white px-2 py-0.5 text-[10px] font-bold text-slate-500 border border-slate-200 cursor-pointer"
          >
            فهمت
          </button>
        </div>
      )}

      {/* Rendered Full A4 Interactive Page with Edge Arrows & Swipe Turning */}
      <div className="relative flex items-center justify-center gap-3 overflow-x-auto pb-4">
        <button
          type="button"
          disabled={currentIdx === 0}
          onClick={() => {
            setTurnHint(false);
            setCurrentPageId(allPages[currentIdx - 1].id);
          }}
          aria-label="الصفحة السابقة"
          className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-sky-200 bg-white text-sky-700 shadow-md transition-transform hover:scale-105 hover:bg-sky-50 disabled:opacity-30 cursor-pointer"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        <div
          key={currentPage.id}
          onPointerDown={(e) => {
            if (isDrawable && tracingEnabled) return;
            swipeStartRef.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => {
            if (!swipeStartRef.current) return;
            const dx = e.clientX - swipeStartRef.current.x;
            const dy = e.clientY - swipeStartRef.current.y;
            swipeStartRef.current = null;
            if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.2) {
              setTurnHint(false);
              if (dx > 0 && currentIdx < allPages.length - 1) {
                setCurrentPageId(allPages[currentIdx + 1].id);
              } else if (dx < 0 && currentIdx > 0) {
                setCurrentPageId(allPages[currentIdx - 1].id);
              }
            }
          }}
          onPointerCancel={() => {
            swipeStartRef.current = null;
          }}
          className={`animate-pop-in relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_18px_46px_-14px_rgba(15,23,42,0.22)] ${
            isDrawable && tracingEnabled ? '' : 'touch-pan-y select-none'
          }`}
          style={{ width: `${sheetW}px`, height: `${sheetH}px`, flexShrink: 0 }}
        >
          <div
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top right',
              width: '210mm',
              height: '297mm',
            }}
          >
            {renderPage(currentPage)}
          </div>
        </div>

        <button
          type="button"
          disabled={currentIdx === allPages.length - 1}
          onClick={() => {
            setTurnHint(false);
            setCurrentPageId(allPages[currentIdx + 1].id);
          }}
          aria-label="الصفحة التالية"
          className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-sky-200 bg-white text-sky-700 shadow-md transition-transform hover:scale-105 hover:bg-sky-50 disabled:opacity-30 cursor-pointer"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
};
