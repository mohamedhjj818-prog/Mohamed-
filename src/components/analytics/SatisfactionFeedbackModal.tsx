import React, { useState } from 'react';
import { CheckCircle2, Heart, Loader2, Star, X } from 'lucide-react';
import {
  submitSatisfactionFeedback,
  type SentimentType,
} from '../../utils/analytics';
import { playPop, playSuccess } from '../../utils/interactiveAudio';

interface SatisfactionFeedbackModalProps {
  open: boolean;
  soundEnabled: boolean;
  onClose: () => void;
  onSubmitted?: () => void;
}

const MOODS: { id: SentimentType; emoji: string; label: string; defaultRating: number }[] = [
  { id: 'happy', emoji: '😍', label: 'ممتاز ومفيد جداً', defaultRating: 5 },
  { id: 'neutral', emoji: '🙂', label: 'جيد ومقبول', defaultRating: 3 },
  { id: 'sad', emoji: '🙁', label: 'يحتاج تحسين', defaultRating: 2 },
];

export const SatisfactionFeedbackModal: React.FC<SatisfactionFeedbackModalProps> = ({
  open,
  soundEnabled,
  onClose,
  onSubmitted,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [sentiment, setSentiment] = useState<SentimentType>('happy');
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setErrorMsg(null);
    try {
      await submitSatisfactionFeedback({
        rating,
        sentiment,
        comment,
      });
      playSuccess(soundEnabled);
      setSent(true);
      onSubmitted?.();
      window.setTimeout(() => {
        setSent(false);
        setComment('');
        onClose();
      }, 1500);
    } catch {
      setErrorMsg('تعذّر إرسال التقييم حالياً، تأكد من الاتصال بالإنترنت وحاول مرة أخرى.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      dir="rtl"
      onClick={onClose}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
      >
        {sent ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-10 w-10" />
            </span>
            <h3 className="text-xl font-extrabold text-emerald-900">
              شكراً جداً لتقييمك!
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              رأيك يساعدنا نطوّر الكتاب والألعاب باستمرار لخدمة الأطفال.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  <Heart className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    ما رأيك في الكتاب التفاعلي؟
                  </h3>
                  <p className="text-[11px] font-semibold text-slate-500">
                    تقييمك يصل مباشرة للمعلّمة لتحسين التجربة
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mood Buttons */}
            <div className="grid grid-cols-3 gap-2">
              {MOODS.map((m) => {
                const active = sentiment === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      playPop(soundEnabled);
                      setSentiment(m.id);
                      setRating(m.defaultRating);
                    }}
                    className={`flex flex-col items-center gap-1 rounded-2xl border-2 px-2 py-3 text-center transition-all cursor-pointer ${
                      active
                        ? 'border-amber-400 bg-amber-50 scale-[1.03] shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-2xl">{m.emoji}</span>
                    <span className="text-[10.5px] font-extrabold text-slate-700 leading-tight">
                      {m.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 5-Star Picker */}
            <div className="flex items-center justify-center gap-2 py-1" dir="ltr">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    playPop(soundEnabled);
                    setRating(n);
                    setSentiment(n >= 4 ? 'happy' : n === 3 ? 'neutral' : 'sad');
                  }}
                  aria-label={`${n} من 5 نجوم`}
                  className="transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                >
                  <Star
                    className={`h-9 w-9 ${
                      n <= rating
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-200'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Optional Comment */}
            <div>
              <label className="mb-1 block text-xs font-extrabold text-slate-700">
                ملاحظة أو اقتراح (اختياري):
              </label>
              <textarea
                rows={3}
                maxLength={400}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="مثال: ابني أحب الألعاب جداً وتعلّم الحروف بسهولة!"
                className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-400 focus:bg-white select-text"
              />
            </div>

            {errorMsg && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-center text-xs font-bold text-rose-700">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Star className="h-4 w-4 fill-yellow-300 text-yellow-200" />}
              <span>{sending ? 'جاري الإرسال...' : 'إرسال التقييم'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
