import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eraser,
  Film,
  Loader2,
  Megaphone,
  PenTool,
  Printer,
  Sparkles,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SupportLinksRow } from './components/SocialQrCodes';

const PromoAdModal = lazy(() =>
  import('./components/PromoAdModal').then((m) => ({ default: m.PromoAdModal }))
);
const InteractiveBookStudio = lazy(() =>
  import('./components/interactive/InteractiveBookStudio').then((m) => ({
    default: m.InteractiveBookStudio,
  }))
);
const OwnerAnalyticsDashboard = lazy(() =>
  import('./components/analytics/OwnerAnalyticsDashboard').then((m) => ({
    default: m.OwnerAnalyticsDashboard,
  }))
);
import { generateBookPdf, type PdfExportResult } from './utils/pdfExporter';
import {
  flushAnalyticsDuration,
  startAnalyticsSession,
} from './utils/analytics';
import { ALPHABET } from './data/alphabet';
import { buildBookPages, type BookPageMeta } from './data/bookPages';
import {
  CoverPage,
  getDuplexGutterStyle,
  type BookSettings,
} from './components/pages/CoverPage';
import {
  BackCoverPage,
  GuidePage,
  MemoryNotesPage,
  Part2AnnouncementPage,
  ProgressMapPage,
} from './components/pages/BookFrontBackPages';
import {
  EgyptianGuidePage,
  EgyptianPart2Page,
} from './components/pages/EgyptianComicPages';
import { AlphabetChartPage } from './components/pages/AlphabetChartPage';
import { LetterLearnColorPage } from './components/pages/LetterLearnColorPage';
import { LetterFullTracingPage } from './components/pages/LetterFullTracingPage';
import {
  LetterColorMatchPage,
  LetterMazeHuntPage,
} from './components/pages/LetterExtraActivitiesPages';
import { LetterShapeColorPage } from './components/pages/LetterShapeColorPage';
import { GroupActivityPage } from './components/pages/GroupActivityPages';
import {
  AlphabetColoringPosterPage,
  ExtraActivityPage,
} from './components/pages/ExtraActivityPages';
import {
  FinalGrandMazeAZPage,
  FinalMatchingAZPage,
  FinalNeighborsPicturesPage,
  GroupReviewTestPage,
} from './components/pages/GroupReviewAndFinalPages';
import {
  CertificatePage,
  CreativeDrawingPage,
  FinalQuizPage,
  FullTrainTestPage,
} from './components/pages/DrawingAndTestsPages';

type PrintScope =
  | 'all'
  | 'g1'
  | 'g2'
  | 'g3'
  | 'g4'
  | 'g5'
  | 'final'
  | 'tracing'
  | 'current';

const PEN_COLORS = [
  { hex: '#2563EB', label: 'أزرق' },
  { hex: '#E11D48', label: 'أحمر' },
  { hex: '#059669', label: 'أخضر' },
  { hex: '#7C3AED', label: 'بنفسجي' },
];

const DEFAULT_SETTINGS: BookSettings = {
  childName: '',
  teacherName: 'Ms. Mai Elshaboury',
  age: '',
  showArabic: true,
  showStrokeNumbers: true,
  includeDrawingsInPrint: true,
  showAnswersInPrint: false,
  duplexMode: true,
  bindingSide: 'left',
  showWatermark: true,
  watermarkText: '',
  contactPhone: '01022504397',
};

export default function App() {
  const allPages = useMemo(() => buildBookPages(), []);
  const totalPages = allPages.length; // 162 exact even pages = 81 double-sided sheets
  const [activeCategory, setActiveCategory] = useState<'all' | 'color' | 'tracing' | 'activity' | 'test'>('all');
  const [groupFilter, setGroupFilter] = useState<'all' | 1 | 2 | 3 | 4 | 5 | 'final'>('all');
  const [currentPageId, setCurrentPageId] = useState<string>('cover');
  const [zoom, setZoom] = useState<number>(() => {
    if (typeof window === 'undefined') return 0.72;
    return window.innerWidth >= 1400 ? 0.76 : window.innerWidth >= 1024 ? 0.64 : 0.44;
  });

  const [tracingEnabled, setTracingEnabled] = useState<boolean>(true);
  const [penColor, setPenColor] = useState<string>('#2563EB');
  const [eraser, setEraser] = useState<boolean>(false);
  const [clearSignal, setClearSignal] = useState<number>(0);

  const [settings, setSettings] = useState<BookSettings>(() => {
    if (typeof window === 'undefined') return DEFAULT_SETTINGS;
    try {
      const raw = window.localStorage.getItem('abc-book-settings');
      if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      // ignore parse errors
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('abc-book-settings', JSON.stringify(settings));
    } catch {
      // ignore quota errors
    }
  }, [settings]);

  const sharedLinkParams = useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        isInteractiveEntry: false,
        isAdminEntry: false,
        isLocked: false,
        brand: '',
        phone: '',
        codeHash: '',
        licenseParam: '',
      };
    }
    const qs = new URLSearchParams(window.location.search);
    const mode = qs.get('mode');
    const isLocked = qs.get('lock') === '1';
    return {
      isInteractiveEntry: mode === 'interactive',
      isAdminEntry: mode === 'admin',
      isLocked,
      brand: qs.get('brand') || '',
      phone: qs.get('phone') || '',
      codeHash: qs.get('code') || '',
      licenseParam: qs.get('license') || '',
    };
  }, []);

  const [showAdmin, setShowAdmin] = useState<boolean>(() => sharedLinkParams.isAdminEntry);
  const calmModeRef = useRef<boolean>(false);
  const activeSecondsRef = useRef<number>(0);

  // Real quota-friendly visitor session & active time tracking (skipped on admin dashboard)
  useEffect(() => {
    if (showAdmin) return;
    const openMode = sharedLinkParams.isLocked
      ? 'locked'
      : sharedLinkParams.isInteractiveEntry
        ? 'interactive'
        : 'creator';

    void startAnalyticsSession(openMode);

    let lastTick = Date.now();
    const accumulateVisibleTime = () => {
      const now = Date.now();
      if (document.visibilityState === 'visible') {
        const deltaSec = Math.min(120, Math.max(0, (now - lastTick) / 1000));
        activeSecondsRef.current += deltaSec;
      }
      lastTick = now;
    };

    const timer = window.setInterval(() => {
      accumulateVisibleTime();
      if (document.visibilityState === 'visible') {
        void flushAnalyticsDuration(activeSecondsRef.current, calmModeRef.current);
      }
    }, 60000);

    const onVisibilityChange = () => {
      accumulateVisibleTime();
      if (document.visibilityState === 'hidden') {
        void flushAnalyticsDuration(activeSecondsRef.current, calmModeRef.current);
      }
    };

    const onPageHide = () => {
      accumulateVisibleTime();
      void flushAnalyticsDuration(activeSecondsRef.current, calmModeRef.current);
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
      accumulateVisibleTime();
      void flushAnalyticsDuration(activeSecondsRef.current, calmModeRef.current);
    };
  }, [showAdmin, sharedLinkParams.isLocked, sharedLinkParams.isInteractiveEntry]);

  const [printDialogOpen, setPrintDialogOpen] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoMode, setPromoMode] = useState<'poster' | 'video'>('poster');
  const [interactiveOpen, setInteractiveOpen] = useState(() => sharedLinkParams.isInteractiveEntry);
  const [printScope, setPrintScope] = useState<PrintScope>('g1');

  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<{ current: number; total: number }>({
    current: 0,
    total: 0,
  });
  const [exportError, setExportError] = useState<string | null>(null);
  const [pdfResult, setPdfResult] = useState<PdfExportResult | null>(null);
  const [capturePage, setCapturePage] = useState<BookPageMeta | null>(null);
  const captureHostRef = useRef<HTMLDivElement | null>(null);
  const captureResolverRef = useRef<((el: HTMLElement | null) => void) | null>(null);
  const cancelExportRef = useRef(false);

  useEffect(() => {
    if (!capturePage || !captureResolverRef.current) return;
    const resolver = captureResolverRef.current;
    captureResolverRef.current = null;
    const raf = requestAnimationFrame(() => {
      resolver(captureHostRef.current?.firstElementChild as HTMLElement | null);
    });
    return () => cancelAnimationFrame(raf);
  }, [capturePage]);

  useEffect(() => {
    return () => {
      if (pdfResult?.blobUrl) {
        URL.revokeObjectURL(pdfResult.blobUrl);
      }
    };
  }, [pdfResult]);

  const filteredPages = useMemo(() => {
    return allPages.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (groupFilter !== 'all' && p.groupTag !== groupFilter) return false;
      return true;
    });
  }, [allPages, activeCategory, groupFilter]);

  const currentPageIndex = useMemo(
    () => Math.max(0, allPages.findIndex((p) => p.id === currentPageId)),
    [allPages, currentPageId]
  );
  const currentPage = allPages[currentPageIndex] || allPages[0];
  const currentSheetNumber = Math.ceil(currentPage.pageNumber / 2);
  const isFrontSide = currentPage.pageNumber % 2 === 1;

  const handleCategorySwitch = (cat: 'all' | 'color' | 'tracing' | 'activity' | 'test') => {
    setActiveCategory(cat);
    const list = allPages.filter((p) => {
      if (cat !== 'all' && p.category !== cat) return false;
      if (groupFilter !== 'all' && p.groupTag !== groupFilter) return false;
      return true;
    });
    if (list.length > 0 && !list.some((p) => p.id === currentPageId)) {
      setCurrentPageId(list[0].id);
    }
  };

  const handleGroupSwitch = (grp: 'all' | 1 | 2 | 3 | 4 | 5 | 'final') => {
    setGroupFilter(grp);
    const list = allPages.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (grp !== 'all' && p.groupTag !== grp) return false;
      return true;
    });
    if (list.length > 0 && !list.some((p) => p.id === currentPageId)) {
      setCurrentPageId(list[0].id);
    }
  };

  const goPrev = () => {
    if (currentPageIndex > 0) setCurrentPageId(allPages[currentPageIndex - 1].id);
  };
  const goNext = () => {
    if (currentPageIndex < allPages.length - 1) setCurrentPageId(allPages[currentPageIndex + 1].id);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') goNext();
      if (e.key === 'ArrowRight') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const pagesToPrint = useMemo(() => {
    switch (printScope) {
      case 'current':
        return [currentPage];
      case 'tracing':
        return allPages.filter((p) => p.category === 'tracing');
      case 'g1':
        return allPages.filter((p) => p.groupTag === 1);
      case 'g2':
        return allPages.filter((p) => p.groupTag === 2);
      case 'g3':
        return allPages.filter((p) => p.groupTag === 3);
      case 'g4':
        return allPages.filter((p) => p.groupTag === 4);
      case 'g5':
        return allPages.filter((p) => p.groupTag === 5);
      case 'final':
        return allPages.filter((p) => p.groupTag === 'final');
      case 'all':
      default:
        return allPages;
    }
  }, [allPages, currentPage, printScope]);

  const handleTriggerPrint = () => {
    setPrintDialogOpen(false);
    window.setTimeout(() => {
      window.print();
    }, 180);
  };

  const getPdfFilename = (scope: PrintScope) => {
    const map: Record<PrintScope, string> = {
      all: `Little-Stars-ABC-Full-${totalPages}-Pages.pdf`,
      g1: 'Little-Stars-ABC-Group1-A-E.pdf',
      g2: 'Little-Stars-ABC-Group2-F-J.pdf',
      g3: 'Little-Stars-ABC-Group3-K-O.pdf',
      g4: 'Little-Stars-ABC-Group4-P-T.pdf',
      g5: 'Little-Stars-ABC-Group5-U-Z.pdf',
      final: 'Little-Stars-ABC-Final-Activities-Exams.pdf',
      tracing: 'Little-Stars-ABC-Full-Tracing-26.pdf',
      current: `Little-Stars-ABC-Page-${currentPage.pageNumber}.pdf`,
    };
    return map[scope];
  };

  const handleDownloadPdf = async () => {
    if (exporting) return;
    if (pdfResult?.blobUrl) {
      URL.revokeObjectURL(pdfResult.blobUrl);
      setPdfResult(null);
    }
    setExportError(null);
    setExporting(true);
    cancelExportRef.current = false;
    setExportProgress({ current: 0, total: pagesToPrint.length });

    try {
      const result = await generateBookPdf({
        pageCount: pagesToPrint.length,
        filename: getPdfFilename(printScope),
        onProgress: (current, total) => setExportProgress({ current, total }),
        isCancelled: () => cancelExportRef.current,
        mountAndGetNode: (index) =>
          new Promise<HTMLElement | null>((resolve) => {
            captureResolverRef.current = resolve;
            setCapturePage(pagesToPrint[index]);
          }),
      });
      if (result) {
        setPdfResult(result);
      }
    } catch {
      setExportError('حدث خطأ أثناء تجهيز ملف PDF. يمكنك المحاولة مرة أخرى أو استخدام زر الطباعة عبر المتصفح.');
    } finally {
      setExporting(false);
      setCapturePage(null);
    }
  };

  const handleCancelExport = () => {
    cancelExportRef.current = true;
    setExporting(false);
    setCapturePage(null);
  };

  const renderPageContent = (page: BookPageMeta, isPrint: boolean) => {
    switch (page.kind) {
      case 'cover':
        return <CoverPage settings={settings} isPrint={isPrint} totalPages={totalPages} />;
      case 'guide':
        return <GuidePage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={isPrint} />;
      case 'guide-eg':
        return <EgyptianGuidePage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={isPrint} />;
      case 'chart':
        return (
          <AlphabetChartPage
            pageNumber={page.pageNumber}
            totalPages={totalPages}
            settings={settings}
            isPrint={isPrint}
          />
        );
      case 'progress':
        return <ProgressMapPage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={isPrint} />;
      case 'letter-color':
        return (
          <LetterLearnColorPage
            key={page.id}
            letter={page.letter!}
            pageNumber={page.pageNumber}
            totalPages={totalPages}
            settings={settings}
            isPrint={isPrint}
            tracingEnabled={!isPrint && tracingEnabled}
            penColor={penColor}
            penWidth={6}
            eraser={eraser}
            clearSignal={isPrint ? 0 : clearSignal}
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
            isPrint={isPrint}
            tracingEnabled={!isPrint && tracingEnabled}
            penColor={penColor}
            penWidth={5}
            eraser={eraser}
            clearSignal={isPrint ? 0 : clearSignal}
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
            isPrint={isPrint}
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
            isPrint={isPrint}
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
            isPrint={isPrint}
          />
        );
      case 'group-activity':
        return <GroupActivityPage key={page.id} groupId={page.groupId!} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={isPrint} />;
      case 'extra-activity':
        return <ExtraActivityPage key={page.id} groupId={page.groupId!} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={isPrint} />;
      case 'group-review':
        return <GroupReviewTestPage key={page.id} groupId={page.groupId!} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={isPrint} />;
      case 'color-poster':
        return <AlphabetColoringPosterPage key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={isPrint} />;
      case 'drawing':
        return (
          <CreativeDrawingPage
            key={page.id}
            settings={settings}
            pageNumber={page.pageNumber}
            totalPages={totalPages}
            isPrint={isPrint}
            tracingEnabled={!isPrint && tracingEnabled}
            penColor={penColor}
            penWidth={5}
            eraser={eraser}
            clearSignal={isPrint ? 0 : clearSignal}
          />
        );
      case 'final-match':
        return <FinalMatchingAZPage key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={isPrint} />;
      case 'final-maze':
        return <FinalGrandMazeAZPage key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={isPrint} />;
      case 'final-neighbors':
        return <FinalNeighborsPicturesPage key={page.id} pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={isPrint} />;
      case 'test-train':
        return <FullTrainTestPage key={page.id} settings={settings} pageNumber={page.pageNumber} totalPages={totalPages} isPrint={isPrint} />;
      case 'test-quiz':
        return <FinalQuizPage key={page.id} settings={settings} pageNumber={page.pageNumber} totalPages={totalPages} isPrint={isPrint} />;
      case 'certificate':
        return <CertificatePage settings={settings} isPrint={isPrint} />;
      case 'memory':
        return <MemoryNotesPage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={isPrint} />;
      case 'part2':
        return <Part2AnnouncementPage pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={isPrint} />;
      case 'part2-eg':
        return <EgyptianPart2Page pageNumber={page.pageNumber} totalPages={totalPages} settings={settings} isPrint={isPrint} />;
      case 'back-cover':
        return <BackCoverPage settings={settings} totalPages={totalPages} />;
    }
  };

  const renderPageNode = (page: BookPageMeta, isPrint: boolean) => {
    if (page.isCover) {
      return renderPageContent(page, isPrint);
    }

    const gutter = settings.duplexMode ? getDuplexGutterStyle(page.pageNumber, settings) : {};
    const watermarkLabel =
      settings.watermarkText.trim() ||
      settings.teacherName.trim() ||
      'Ms. Mai Elshaboury';

    return (
      <div
        className="a4-sheet print-page-break relative flex items-stretch bg-white"
        style={gutter}
      >
        <div className="relative h-full w-full overflow-hidden [&>.a4-sheet]:!h-full [&>.a4-sheet]:!w-full [&>.a4-sheet]:!min-w-0 [&>.a4-sheet]:!min-h-0">
          {renderPageContent(page, isPrint)}

          {settings.showWatermark && (
            <div
              aria-hidden="true"
              dir="ltr"
              className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-around overflow-hidden select-none"
            >
              {[0, 1, 2].map((row) => (
                <div
                  key={row}
                  className="flex w-[140%] -rotate-[24deg] items-center justify-around"
                >
                  <span
                    className="font-en-display whitespace-nowrap text-[30px] font-bold tracking-wider"
                    style={{ color: 'rgba(14, 116, 144, 0.052)' }}
                  >
                    {watermarkLabel}
                  </span>
                  <span
                    className="font-en-display whitespace-nowrap text-[30px] font-bold tracking-wider"
                    style={{ color: 'rgba(14, 116, 144, 0.052)' }}
                  >
                    Little Stars ABC
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const isDrawablePage =
    currentPage.kind === 'letter-trace' ||
    currentPage.kind === 'letter-color' ||
    currentPage.kind === 'drawing';

  const sheetW = Math.round(794 * zoom);
  const sheetH = Math.round(1123 * zoom);

  const interactiveSettings = useMemo<BookSettings>(() => {
    if (!sharedLinkParams.isLocked) return settings;
    return {
      ...settings,
      teacherName: sharedLinkParams.brand || settings.teacherName || 'Ms. Mai Elshaboury',
      contactPhone: sharedLinkParams.phone || settings.contactPhone || '01022504397',
    };
  }, [settings, sharedLinkParams]);

  if (showAdmin) {
    return (
      <Suspense
        fallback={
          <div
            dir="rtl"
            className="flex min-h-[100dvh] items-center justify-center bg-[#F0F9FF] text-sm font-extrabold text-sky-700"
          >
            جارٍ فتح لوحة المتابعة...
          </div>
        }
      >
        <OwnerAnalyticsDashboard
          onExit={() => {
            setShowAdmin(false);
            if (typeof window !== 'undefined' && window.location.search.includes('mode=admin')) {
              const url = new URL(window.location.href);
              url.searchParams.delete('mode');
              window.history.replaceState({}, '', url.pathname + url.search);
            }
          }}
        />
      </Suspense>
    );
  }

  if (sharedLinkParams.isInteractiveEntry && sharedLinkParams.isLocked) {
    return (
      <Suspense
        fallback={
          <div
            dir="rtl"
            className="flex min-h-[100dvh] items-center justify-center bg-[#F0F9FF] text-sm font-extrabold text-sky-700"
          >
            جارٍ فتح الكتاب التفاعلي...
          </div>
        }
      >
        <InteractiveBookStudio
          open
          lockedMode
          requiredCodeHash={sharedLinkParams.codeHash}
          licenseParam={sharedLinkParams.licenseParam}
          settings={interactiveSettings}
          onUpdateChildName={(name) => setSettings((s) => ({ ...s, childName: name }))}
          onCalmModeChange={(calm) => {
            calmModeRef.current = calm;
          }}
          onClose={() => {}}
        />
      </Suspense>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F2F6FA] text-slate-900">
      <div className="no-print flex min-h-screen flex-col">
        {/* Clean 3-Zone Top Bar (mobile-safe single-row scrolling actions) */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 py-3 sm:gap-6 sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setGroupFilter('all');
              setCurrentPageId('cover');
            }}
            className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Little Stars ABC
          </button>

          <nav className="hidden xl:flex items-center gap-5 text-sm font-semibold text-slate-600">
            {[
              { id: 'all', label: 'الكتاب الكامل' },
              { id: 'color', label: 'التلوين' },
              { id: 'tracing', label: 'التتبع الكامل' },
              { id: 'activity', label: 'الأنشطة والألعاب' },
              { id: 'test', label: 'الاختبارات' },
            ].map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleCategorySwitch(tab.id as typeof activeCategory)}
                  className={`border-b-2 pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'border-sky-600 text-sky-700 font-bold' : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto sm:gap-2">
            <button
              type="button"
              onClick={() => setPrintDialogOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0 cursor-pointer sm:gap-2 sm:px-4"
            >
              <Download className="h-4 w-4" />
              <span>تحميل PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setInteractiveOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0 cursor-pointer sm:px-3.5"
            >
              <Sparkles className="h-4 w-4 text-yellow-200" />
              <span>النسخة التفاعلية</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPromoMode('video');
                setPromoOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-700 whitespace-nowrap shrink-0 cursor-pointer sm:px-3.5"
            >
              <Film className="h-4 w-4" />
              <span>فيديو دعائي</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPromoMode('poster');
                setPromoOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-xs font-bold text-amber-800 transition-colors hover:bg-amber-100 whitespace-nowrap shrink-0 cursor-pointer sm:px-3"
            >
              <Megaphone className="h-4 w-4" />
              <span>بوستر إعلاني</span>
            </button>
            <PWAInstallButton />
          </div>
        </header>

        {/* Two-Zone Studio */}
        <div className="flex flex-1 flex-col lg:flex-row">
          <aside className="order-2 w-full border-t border-slate-200 bg-white lg:order-1 lg:w-[310px] lg:shrink-0 lg:border-t-0 lg:border-l">
            <div className="flex flex-col gap-4 p-4 lg:sticky lg:top-[61px] lg:max-h-[calc(100vh-61px)] lg:overflow-y-auto">
              {/* Personalization */}
              <section className="space-y-3 border-b border-slate-100 pb-4">
                <h3 className="text-xs font-extrabold text-slate-800">
                  تخصيص الكتاب وإعدادات الطباعة
                </h3>
                <div className="space-y-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                      اسم الطفل (يظهر على الغلاف والشهادة)
                    </label>
                    <input
                      type="text"
                      value={settings.childName}
                      onChange={(e) => setSettings((s) => ({ ...s, childName: e.target.value }))}
                      placeholder="مثال: أحمد محمد"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-sky-400 focus:bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                        مقدم من (بالإنجليزية)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={settings.teacherName}
                        onChange={(e) => setSettings((s) => ({ ...s, teacherName: e.target.value }))}
                        placeholder="Ms. Mai Elshaboury"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-sky-400 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                        العمر
                      </label>
                      <input
                        type="text"
                        value={settings.age}
                        onChange={(e) => setSettings((s) => ({ ...s, age: e.target.value }))}
                        placeholder="5"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-center text-xs font-semibold text-slate-900 outline-none focus:border-sky-400 focus:bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                      رقم الهاتف والواتس أب
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={settings.contactPhone}
                      onChange={(e) => setSettings((s) => ({ ...s, contactPhone: e.target.value }))}
                      placeholder="01022504397"
                      className="w-full rounded-lg border border-emerald-200 bg-emerald-50/40 px-3 py-1.5 text-left text-xs font-bold tracking-wider text-emerald-900 outline-none focus:border-emerald-400 focus:bg-white"
                    />
                    <div className="mt-2 pt-1">
                      <p className="mb-1.5 text-[10.5px] font-bold text-slate-500">
                        دعم وتواصل مباشر:
                      </p>
                      <SupportLinksRow phone={settings.contactPhone || '01022504397'} compact />
                    </div>
                  </div>

                  {/* Discreet Owner-Only Analytics Dashboard Link */}
                  <button
                    type="button"
                    onClick={() => setShowAdmin(true)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-900 px-3 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-slate-800 cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-emerald-400" />
                      <span>لوحة المتابعة الخاصة (إحصائياتي)</span>
                    </span>
                    <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200">
                      خاص
                    </span>
                  </button>
                </div>

                {/* Duplex Binding Options */}
                <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/50 p-2.5 text-xs">
                  <label className="flex items-center justify-between font-bold text-emerald-950 cursor-pointer">
                    <span>هوامش الطباعة وش وضهر</span>
                    <input
                      type="checkbox"
                      checked={settings.duplexMode}
                      onChange={(e) => setSettings((s) => ({ ...s, duplexMode: e.target.checked }))}
                      className="h-4 w-4 accent-emerald-600"
                    />
                  </label>
                  {settings.duplexMode && (
                    <div className="grid grid-cols-2 gap-1 pt-0.5">
                      <button
                        type="button"
                        onClick={() => setSettings((s) => ({ ...s, bindingSide: 'left' }))}
                        className={`rounded-md py-1 text-[11px] font-bold cursor-pointer ${
                          settings.bindingSide === 'left' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        تجليد يسار (LTR)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettings((s) => ({ ...s, bindingSide: 'right' }))}
                        className={`rounded-md py-1 text-[11px] font-bold cursor-pointer ${
                          settings.bindingSide === 'right' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        تجليد يمين (RTL)
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 pt-1 text-xs font-semibold text-slate-700">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span>إظهار الشرح العربي والنطق</span>
                    <input
                      type="checkbox"
                      checked={settings.showArabic}
                      onChange={(e) => setSettings((s) => ({ ...s, showArabic: e.target.checked }))}
                      className="h-4 w-4 accent-sky-600"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span>إظهار أرقام اتجاه الكتابة</span>
                    <input
                      type="checkbox"
                      checked={settings.showStrokeNumbers}
                      onChange={(e) => setSettings((s) => ({ ...s, showStrokeNumbers: e.target.checked }))}
                      className="h-4 w-4 accent-sky-600"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span>إظهار العلامة المائية الشفافة</span>
                    <input
                      type="checkbox"
                      checked={settings.showWatermark}
                      onChange={(e) => setSettings((s) => ({ ...s, showWatermark: e.target.checked }))}
                      className="h-4 w-4 accent-sky-600"
                    />
                  </label>
                  {settings.showWatermark && (
                    <input
                      type="text"
                      value={settings.watermarkText}
                      onChange={(e) => setSettings((s) => ({ ...s, watermarkText: e.target.value }))}
                      placeholder={settings.teacherName.trim() || 'Ms. Mai Elshaboury'}
                      dir="ltr"
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-center text-[11px] font-semibold text-slate-700 outline-none focus:border-sky-400 focus:bg-white"
                      aria-label="نص العلامة المائية"
                    />
                  )}
                </div>
              </section>

              {/* Group Quick Filter */}
              <section className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <h3 className="font-extrabold text-slate-800">فهرس الصفحات</h3>
                  <span className="tabular-nums text-[11px] font-semibold text-slate-400">
                    {filteredPages.length} / {totalPages}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1" dir="ltr">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 1, label: 'A–E' },
                    { id: 2, label: 'F–J' },
                    { id: 3, label: 'K–O' },
                    { id: 4, label: 'P–T' },
                    { id: 5, label: 'U–Z' },
                    { id: 'final', label: 'Final' },
                  ].map((g) => (
                    <button
                      key={String(g.id)}
                      type="button"
                      onClick={() => handleGroupSwitch(g.id as typeof groupFilter)}
                      className={`rounded-md px-2 py-1 text-[10.5px] font-bold cursor-pointer ${
                        groupFilter === g.id
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>

                <div className="grid max-h-[380px] grid-cols-2 gap-1 overflow-y-auto pl-1 lg:grid-cols-1">
                  {filteredPages.map((pg) => {
                    const isActive = pg.id === currentPage.id;
                    return (
                      <button
                        key={pg.id}
                        type="button"
                        onClick={() => setCurrentPageId(pg.id)}
                        className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-right text-xs transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-sky-50 font-bold text-sky-800'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span className="tabular-nums text-[10.5px] font-bold text-slate-400">
                            {String(pg.pageNumber).padStart(3, '0')}
                          </span>
                          <span className="truncate">{pg.title}</span>
                        </span>
                        <span className="hidden lg:inline text-[10px] font-semibold text-slate-400 shrink-0 mr-1">
                          {pg.pageNumber % 2 === 1 ? 'وجه' : 'ظهر'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          </aside>

          {/* Main Stage */}
          <main className="order-1 flex flex-1 flex-col items-center px-4 py-5 md:px-8 lg:order-2">
            <div className="mb-5 flex w-full max-w-[920px] flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={currentPageIndex === 0}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  aria-label="الصفحة السابقة"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <div className="px-2 text-xs font-bold text-slate-700 whitespace-nowrap tabular-nums">
                  صفحة {currentPage.pageNumber} من {totalPages}
                  <span className="mx-1.5 text-slate-300">·</span>
                  <span className="text-sky-700">
                    ورقة {currentSheetNumber} ({isFrontSide ? 'الوجه' : 'الظهر'})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={currentPageIndex === allPages.length - 1}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  aria-label="الصفحة التالية"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>

              {isDrawablePage && (
                <div className="flex items-center gap-2 border-x border-slate-200 px-3">
                  <button
                    type="button"
                    onClick={() => {
                      setTracingEnabled((v) => !v);
                      setEraser(false);
                    }}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                      tracingEnabled && !eraser ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <PenTool className="h-3.5 w-3.5" />
                    <span>قلم الكتابة</span>
                  </button>

                  <div className="flex items-center gap-1">
                    {PEN_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => {
                          setPenColor(c.hex);
                          setTracingEnabled(true);
                          setEraser(false);
                        }}
                        aria-label={`لون القلم ${c.label}`}
                        className={`h-6 w-6 rounded-full border-2 cursor-pointer transition-transform ${
                          penColor === c.hex && tracingEnabled && !eraser ? 'scale-110 border-slate-900' : 'border-white shadow-sm'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setTracingEnabled(true);
                      setEraser((v) => !v);
                    }}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer ${
                      eraser ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    title="ممحاة"
                  >
                    <Eraser className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setClearSignal((s) => s + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="مسح رسومات هذه الصفحة"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div dir="ltr" className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={zoom <= 0.35}
                  onClick={() => setZoom((z) => Math.max(0.35, +(z - 0.1).toFixed(2)))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                  aria-label="تصغير الصفحة"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="w-12 text-center text-xs font-bold tabular-nums text-slate-600">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  disabled={zoom >= 1.5}
                  onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                  aria-label="تكبير الصفحة"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex w-full max-w-full overflow-x-auto pb-2">
              <div
                className="relative m-auto shrink-0 overflow-hidden rounded-lg shadow-[0_18px_48px_-14px_rgba(15,23,42,0.2)]"
                style={{ width: `${sheetW}px`, height: `${sheetH}px` }}
              >
                <div
                  key={currentPage.id}
                  dir="rtl"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top left',
                    width: '794px',
                    height: '1123px',
                  }}
                >
                  {renderPageNode(currentPage, false)}
                </div>
              </div>
            </div>

            <p className="mt-4 text-center text-xs font-medium text-slate-500">
              {currentPage.title} · {totalPages} صفحة ({totalPages / 2} ورقة وش وضهر) — 5 صفحات لكل حرف + مراجعة واختبار بعد كل مجموعة + أنشطة ختامية لكل الحروف.
            </p>
          </main>
        </div>
      </div>

      {/* PDF Export Modal */}
      {printDialogOpen && (
        <div
          dir="rtl"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  تنزيل ملف PDF (وش وضهر)
                </h2>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  اختر مجموعة سريعة أو الكتاب الكامل ({totalPages} صفحة).
                </p>
              </div>
              <button
                type="button"
                disabled={exporting}
                onClick={() => setPrintDialogOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-1.5 max-h-[260px] overflow-y-auto pl-1">
              {[
                { id: 'all', title: `الكتاب الكامل (${totalPages} صفحة · ${totalPages / 2} ورقة)`, desc: 'يشمل الغلاف والإرشادات و5 صفحات لكل حرف والأنشطة والاختبارات' },
                { id: 'g1', title: 'المجموعة 1 (A–E · 28 صفحة)', desc: '5 صفحات لكل حرف + القطار + التلوين + اختبار المراجعة' },
                { id: 'g2', title: 'المجموعة 2 (F–J · 28 صفحة)', desc: '5 صفحات لكل حرف + الطائرة + المتاهة + اختبار المراجعة' },
                { id: 'g3', title: 'المجموعة 3 (K–O · 28 صفحة)', desc: '5 صفحات لكل حرف + السمكة + البالونات + اختبار المراجعة' },
                { id: 'g4', title: 'المجموعة 4 (P–T · 28 صفحة)', desc: '5 صفحات لكل حرف + الصاروخ + المتاهة + اختبار المراجعة' },
                { id: 'g5', title: 'المجموعة 5 (U–Z · 33 صفحة)', desc: '5 صفحات لكل حرف + سلال المتحرك + اختبار المراجعة' },
                { id: 'final', title: 'الأنشطة الختامية والاختبارات والأغلفة (12 صفحة)', desc: 'بوستر A–Z + التوصيل + طريق الكنز + الاختبارات + الشهادة + الجزء 2' },
                { id: 'tracing', title: 'صفحات التتبع الكاملة فقط (26 صفحة)', desc: '8 سطور تتبع لكل حرف من A إلى Z' },
                { id: 'current', title: `الصفحة الحالية فقط (صفحة ${currentPage.pageNumber})`, desc: currentPage.title },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={exporting}
                  onClick={() => {
                    setPrintScope(opt.id as PrintScope);
                    setPdfResult(null);
                    setExportError(null);
                  }}
                  className={`flex w-full flex-col rounded-xl border p-2.5 text-right transition-colors cursor-pointer disabled:opacity-60 ${
                    printScope === opt.id ? 'border-sky-500 bg-sky-50/80' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-900">{opt.title}</span>
                  <span className="mt-0.5 text-[10.5px] font-medium text-slate-500">{opt.desc}</span>
                </button>
              ))}
            </div>

            <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-700">
              <label className="flex items-center justify-between cursor-pointer">
                <span>تفعيل هوامش التجليد المتقابلة (وش وضهر)</span>
                <input
                  type="checkbox"
                  disabled={exporting}
                  checked={settings.duplexMode}
                  onChange={(e) => setSettings((s) => ({ ...s, duplexMode: e.target.checked }))}
                  className="h-4 w-4 accent-emerald-600"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>نسخة المعلم (مع الإجابات المحلولة)</span>
                <input
                  type="checkbox"
                  disabled={exporting}
                  checked={settings.showAnswersInPrint}
                  onChange={(e) => setSettings((s) => ({ ...s, showAnswersInPrint: e.target.checked }))}
                  className="h-4 w-4 accent-sky-600"
                />
              </label>
            </div>

            {exporting && (
              <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50 p-3">
                <div className="flex items-center justify-between text-xs font-bold text-sky-900">
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
                    جارٍ تجهيز الصفحة {exportProgress.current} من {exportProgress.total}...
                  </span>
                  <span className="tabular-nums">
                    {exportProgress.total ? Math.round((exportProgress.current / exportProgress.total) * 100) : 0}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-sky-100">
                  <div
                    className="h-full rounded-full bg-sky-600 transition-all duration-200"
                    style={{ width: `${exportProgress.total ? (exportProgress.current / exportProgress.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            )}

            {pdfResult && !exporting && (
              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>
                    ملف PDF جاهز! ({pdfResult.pageCount} صفحة · {pdfResult.sizeMb} MB)
                  </span>
                </div>
                <a
                  href={pdfResult.blobUrl}
                  download={pdfResult.filename}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" />
                  <span>اضغط هنا إذا لم يبدأ التنزيل تلقائياً</span>
                </a>
              </div>
            )}

            {exportError && !exporting && (
              <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {exportError}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={exporting}
                onClick={handleTriggerPrint}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>طباعة</span>
              </button>

              <div className="flex items-center gap-2">
                {exporting ? (
                  <button
                    type="button"
                    onClick={handleCancelExport}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    إلغاء
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>تنزيل PDF ({pagesToPrint.length} صفحة)</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {promoOpen && (
        <Suspense
          fallback={
            <div
              dir="rtl"
              className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 text-sm font-extrabold text-white"
            >
              جارٍ تجهيز الاستوديو الإعلاني...
            </div>
          }
        >
          <PromoAdModal
            open={promoOpen}
            onClose={() => setPromoOpen(false)}
            settings={settings}
            totalPages={totalPages}
            initialMode={promoMode}
          />
        </Suspense>
      )}

      {interactiveOpen && (
        <Suspense
          fallback={
            <div
              dir="rtl"
              className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#F0F9FF] text-sm font-extrabold text-sky-700"
            >
              جارٍ فتح النسخة التفاعلية...
            </div>
          }
        >
          <InteractiveBookStudio
            open={interactiveOpen}
            settings={interactiveSettings}
            onUpdateChildName={(name) => setSettings((s) => ({ ...s, childName: name }))}
            onCalmModeChange={(calm) => {
              calmModeRef.current = calm;
            }}
            onClose={() => setInteractiveOpen(false)}
          />
        </Suspense>
      )}

      {/* Off-screen exact A4 capture host */}
      <div
        ref={captureHostRef}
        aria-hidden="true"
        className="no-print"
        style={{
          position: 'fixed',
          left: '-99999px',
          top: 0,
          width: '210mm',
          height: '297mm',
          overflow: 'hidden',
          backgroundColor: '#ffffff',
          pointerEvents: 'none',
          zIndex: -1,
        }}
      >
        {capturePage && renderPageNode(capturePage, true)}
      </div>

      {/* Hidden A4 Print Container (suppressed while Interactive Digital Edition certificate prints) */}
      {!interactiveOpen && (
        <div className="print-only-container hidden">
          {pagesToPrint.map((pg) => (
            <div key={`print-${pg.id}`}>{renderPageNode(pg, true)}</div>
          ))}
        </div>
      )}
    </div>
  );
}
