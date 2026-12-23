import React from 'react';
import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
  {children: React.ReactNode},
  ErrorBoundaryState
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false, message: ''};
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {hasError: true, message: error?.message || 'Unknown error'};
  }

  componentDidCatch(error: Error) {
    console.error('App runtime error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#F0F9FF] p-6 text-center text-slate-900"
        >
          <div className="max-w-md rounded-3xl border border-rose-200 bg-white p-6 shadow-lg">
            <h1 className="text-lg font-extrabold text-rose-700">
              حدث خطأ غير متوقع أثناء فتح الكتاب
            </h1>
            <p className="mt-2 text-xs font-bold leading-relaxed text-slate-600">
              اضغط زر التحديث بالأسفل، وإذا استمرت المشكلة أرسل لي نص الخطأ التالي:
            </p>
            <p
              dir="ltr"
              className="mt-3 rounded-xl bg-slate-100 p-2.5 text-left text-[11px] font-mono text-slate-700 break-words"
            >
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-sky-700 cursor-pointer"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  try {
    let refreshing = false;
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    });
    registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        // Check right away for any newly deployed version on Firebase Hosting
        void registration.update();
      },
    });
  } catch {
    // Ignore service worker registration errors in restricted browsers
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
