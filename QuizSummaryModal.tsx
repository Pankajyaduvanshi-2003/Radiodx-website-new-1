import { useEffect, useRef } from 'react';
import { X, CheckCircle2, Circle, Bookmark, Clock, Send, ArrowLeft } from 'lucide-react';
import type { QuestionState } from '@/types';

interface QuizSummaryModalProps {
  isOpen: boolean;
  totalQuestions: number;
  questionStates: QuestionState[];
  remainingSec: number;
  isTimed: boolean;
  onJumpTo: (index: number) => void;
  onConfirmSubmit: () => void;
  onClose: () => void;
}

export function QuizSummaryModal({
  isOpen,
  totalQuestions,
  questionStates,
  remainingSec,
  isTimed,
  onJumpTo,
  onConfirmSubmit,
  onClose,
}: QuizSummaryModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      closeRef.current?.focus();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const answered = questionStates.filter(
    (s) => s.selectedOptionIds.length > 0 || (s.numericalInput && s.numericalInput !== ''),
  ).length;
  const unanswered = totalQuestions - answered;
  const marked = questionStates.filter((s) => s.markedForReview).length;
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div
        className="rdx-card relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto p-5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="summary-title"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="summary-title" className="text-lg font-bold text-slate-800 dark:text-white">Quiz Summary</h2>
          <button ref={closeRef} onClick={onClose} className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close">
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3">
          <SummaryStat icon={<CheckCircle2 className="h-5 w-5 text-green-500" />} label="Answered" value={answered} />
          <SummaryStat icon={<Circle className="h-5 w-5 text-slate-400" />} label="Unanswered" value={unanswered} />
          <SummaryStat icon={<Bookmark className="h-5 w-5 text-amber-500" />} label="Marked" value={marked} />
          {isTimed && (
            <SummaryStat icon={<Clock className="h-5 w-5 text-cyan-500" />} label="Remaining" value={`${mins}:${secs.toString().padStart(2, '0')}`} />
          )}
        </div>

        {unanswered > 0 && (
          <div className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
            You have {unanswered} unanswered question{unanswered !== 1 ? 's' : ''}. You can submit anyway, but unanswered questions score zero.
          </div>
        )}

        <div className="mb-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Jump to question</div>
          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10">
            {questionStates.map((state, idx) => {
              const isAnswered = state.selectedOptionIds.length > 0 || (state.numericalInput && state.numericalInput !== '');
              const isMarked = state.markedForReview;
              let cls = 'border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-300';
              if (isAnswered && isMarked) cls = 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400';
              else if (isAnswered) cls = 'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400';
              else if (isMarked) cls = 'border-amber-400 bg-amber-50/50 text-amber-600 dark:bg-amber-900/10 dark:text-amber-500';
              return (
                <button
                  key={idx}
                  onClick={() => { onJumpTo(idx); onClose(); }}
                  className={`rdx-qnav-btn ${cls}`}
                  aria-label={`Go to question ${idx + 1}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button onClick={onClose} className="rdx-btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            Back to test
          </button>
          <button onClick={onConfirmSubmit} className="rdx-btn-primary">
            <Send className="h-4 w-4" />
            Submit Now
          </button>
        </div>
      </div>
    </div>
  );
}

function SummaryStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">{icon} {label}</div>
      <div className="mt-1 text-xl font-bold text-slate-800 dark:text-white">{value}</div>
    </div>
  );
}
