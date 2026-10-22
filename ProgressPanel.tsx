import { Clock, CheckCircle2, Circle, Bookmark, AlertCircle } from 'lucide-react';
import { ProgressRing } from './ProgressRing';
import type { QuestionState } from '@/types';

interface ProgressPanelProps {
  totalQuestions: number;
  questionStates: QuestionState[];
  currentIndex: number;
  remainingSec: number;
  isTimed: boolean;
  showScore: boolean;
  score: number;
  maxScore: number;
  onJumpTo: (index: number) => void;
}

export function ProgressPanel({
  totalQuestions,
  questionStates,
  currentIndex,
  remainingSec,
  isTimed,
  showScore,
  score,
  maxScore,
  onJumpTo,
}: ProgressPanelProps) {
  const answered = questionStates.filter(
    (s) => s.selectedOptionIds.length > 0 || (s.numericalInput && s.numericalInput !== ''),
  ).length;
  const unanswered = totalQuestions - answered;
  const marked = questionStates.filter((s) => s.markedForReview).length;
  const completionPct = totalQuestions > 0 ? (answered / totalQuestions) * 100 : 0;
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  const timeLow = isTimed && remainingSec <= 300;

  return (
    <div className="rdx-card flex flex-col gap-4 p-4">
      <div className="flex flex-col items-center">
        <ProgressRing
          percentage={completionPct}
          size={100}
          strokeWidth={7}
          sublabel="Complete"
        />
      </div>

      <div className="space-y-2">
        <StatRow icon={<CheckCircle2 className="h-4 w-4 text-green-500" />} label="Answered" value={`${answered} / ${totalQuestions}`} />
        <StatRow icon={<Circle className="h-4 w-4 text-slate-400" />} label="Unanswered" value={String(unanswered)} />
        <StatRow icon={<Bookmark className="h-4 w-4 text-amber-500" />} label="Marked for review" value={String(marked)} />
        {isTimed && (
          <StatRow
            icon={<Clock className={`h-4 w-4 ${timeLow ? 'text-red-500' : 'text-cyan-500'}`} />}
            label="Time remaining"
            value={timeLow ? `${mins}:${secs.toString().padStart(2, '0')}` : `${mins}m ${secs}s`}
            valueClass={timeLow ? 'text-red-500 font-bold' : ''}
          />
        )}
        {showScore && maxScore > 0 && (
          <StatRow
            icon={<span className="text-sm font-bold text-cyan-600">★</span>}
            label="Current score"
            value={`${score.toFixed(1)} / ${maxScore}`}
          />
        )}
      </div>

      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Question Navigator
        </div>
        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8">
          {questionStates.map((state, idx) => {
            const isAnswered = state.selectedOptionIds.length > 0 || (state.numericalInput && state.numericalInput !== '');
            const isMarked = state.markedForReview;
            const isCurrent = idx === currentIndex;

            let cls = 'border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-300';
            if (isAnswered && isMarked) {
              cls = 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400';
            } else if (isAnswered) {
              cls = 'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400';
            } else if (isMarked) {
              cls = 'border-amber-400 bg-amber-50/50 text-amber-600 dark:bg-amber-900/10 dark:text-amber-500';
            } else if (isCurrent) {
              cls = 'border-cyan-500 bg-cyan-50 text-cyan-700 dark:bg-cyan-900/20 dark:text-cyan-400';
            }

            return (
              <button
                key={idx}
                onClick={() => onJumpTo(idx)}
                className={`rdx-qnav-btn ${cls} ${isCurrent ? 'ring-2 ring-cyan-400' : ''}`}
                aria-label={`Go to question ${idx + 1}`}
                aria-current={isCurrent ? 'true' : undefined}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
        <div className="mb-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">Legend</div>
        <div className="space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
          <LegendItem color="border-green-500 bg-green-50" label="Answered" />
          <LegendItem color="border-amber-400 bg-amber-50/50" label="Marked for review" />
          <LegendItem color="border-amber-400 bg-amber-50" label="Answered + marked" />
          <LegendItem color="border-slate-300 bg-white" label="Not visited" darkColor="border-slate-600 bg-slate-900" />
        </div>
      </div>

      {timeLow && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 p-2 text-xs font-medium text-red-600 dark:bg-red-900/20 dark:text-red-400">
          <AlertCircle className="h-4 w-4" />
          Less than 5 minutes remaining!
        </div>
      )}
    </div>
  );
}

function StatRow({ icon, label, value, valueClass }: { icon: React.ReactNode; label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
        {icon}
        {label}
      </span>
      <span className={`font-semibold text-slate-800 dark:text-white ${valueClass ?? ''}`}>{value}</span>
    </div>
  );
}

function LegendItem({ color, label, darkColor }: { color: string; label: string; darkColor?: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`h-4 w-4 rounded border ${color} dark:${darkColor ?? color}`} />
      <span>{label}</span>
    </div>
  );
}
