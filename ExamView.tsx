import { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Play, Clock } from 'lucide-react';
import type { Question, QuestionState, ExamMode, ScoringConfig, AttemptResult, SavedAttempt } from '@/types';
import { QuestionCard } from './QuestionCard';
import { ProgressPanel } from './ProgressPanel';
import { QuizSummaryModal } from './QuizSummaryModal';
import { calculateResult, defaultScoringConfig } from '@/utils/scoring';
import { saveAttempt, getAttemptsByPaper } from '@/utils/storage';

interface ExamViewProps {
  questions: Question[];
  paperId: string;
  paperTitle: string;
  collectionTitle: string;
  mode: ExamMode;
  scoring: ScoringConfig;
  durationMin: number;
  onExit: () => void;
  onComplete: (result: AttemptResult, questions: Question[], states: QuestionState[], previousAttempts: SavedAttempt[]) => void;
}

function createInitialState(questions: Question[]): QuestionState[] {
  return questions.map((q) => ({
    questionId: q.id,
    selectedOptionIds: [],
    markedForReview: false,
    visited: false,
    timeSpentSec: 0,
  }));
}

export function ExamView({ questions, paperId, paperTitle, collectionTitle, mode, scoring, durationMin, onExit, onComplete }: ExamViewProps) {
  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [states, setStates] = useState<QuestionState[]>(() => createInitialState(questions));
  const [remainingSec, setRemainingSec] = useState(durationMin * 60);
  const [showSummary, setShowSummary] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const startTimeRef = useRef<number>(0);
  const isTimed = mode === 'mock' || durationMin > 0;

  // Mark first question as visited when started
  useEffect(() => {
    if (started) {
      setStates((prev) => {
        if (prev[0]?.visited) return prev;
        const next = [...prev];
        if (next[0]) next[0] = { ...next[0], visited: true };
        return next;
      });
      startTimeRef.current = Date.now();
    }
  }, [started]);

  // Timer
  useEffect(() => {
    if (!started || !isTimed || submitted) return;
    const interval = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [started, isTimed, submitted]);

  // Keyboard navigation
  useEffect(() => {
    if (!started || submitted) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [started, submitted, currentIndex, questions.length]);

  // Mark visited
  useEffect(() => {
    if (!started) return;
    setStates((prev) => {
      if (prev[currentIndex]?.visited) return prev;
      const next = [...prev];
      next[currentIndex] = { ...next[currentIndex], visited: true };
      return next;
    });
  }, [currentIndex, started]);

  const showFeedback = mode === 'practice' && (states[currentIndex]?.selectedOptionIds.length > 0 || !!states[currentIndex]?.numericalInput);

  const handleAnswer = useCallback((optionIds: string[]) => {
    setStates((prev) => {
      const next = [...prev];
      next[currentIndex] = { ...next[currentIndex], selectedOptionIds: optionIds };
      return next;
    });
  }, [currentIndex]);

  const handleNumericalAnswer = useCallback((value: string) => {
    setStates((prev) => {
      const next = [...prev];
      next[currentIndex] = { ...next[currentIndex], numericalInput: value };
      return next;
    });
  }, [currentIndex]);

  const handleToggleReview = useCallback(() => {
    setStates((prev) => {
      const next = [...prev];
      next[currentIndex] = { ...next[currentIndex], markedForReview: !next[currentIndex].markedForReview };
      return next;
    });
  }, [currentIndex]);

  const handleClear = useCallback(() => {
    setStates((prev) => {
      const next = [...prev];
      next[currentIndex] = { ...next[currentIndex], selectedOptionIds: [], numericalInput: undefined };
      return next;
    });
  }, [currentIndex]);

  const handleJumpTo = useCallback((idx: number) => {
    setCurrentIndex(idx);
  }, []);

  const handleSubmit = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    const timeUsedSec = Math.round((Date.now() - startTimeRef.current) / 1000);
    const result = calculateResult(questions, states, scoring, timeUsedSec);
    const attempt: SavedAttempt = {
      id: `att-${Date.now()}`,
      paperId,
      mode,
      startedAt: new Date(startTimeRef.current).toISOString(),
      submittedAt: new Date().toISOString(),
      result,
      questionStates: states,
    };
    saveAttempt(attempt);
    const previousAttempts = getAttemptsByPaper(paperId);
    onComplete(result, questions, states, previousAttempts);
  }, [submitted, questions, states, scoring, paperId, mode, onComplete]);

  const currentScore = mode === 'practice' ? calculateResult(questions, states, scoring, 0) : null;

  if (!started) {
    const mins = Math.floor((durationMin * 60) / 60);
    return (
      <div className="mx-auto max-w-2xl p-4">
        <button onClick={onExit} className="rdx-btn-secondary mb-4 text-xs">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <div className="rdx-card p-8 text-center">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{paperTitle}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{collectionTitle}</p>
          <div className="my-6 flex justify-center gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">{questions.length}</div>
              <div className="text-xs text-slate-400">Questions</div>
            </div>
            {isTimed && (
              <div className="text-center">
                <div className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">{mins}</div>
                <div className="text-xs text-slate-400">Minutes</div>
              </div>
            )}
            <div className="text-center">
              <div className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">{mode === 'mock' ? 'Mock' : 'Practice'}</div>
              <div className="text-xs text-slate-400">Mode</div>
            </div>
          </div>
          {mode === 'mock' && (
            <div className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
              This is a mock examination. Answers and explanations will be hidden until you submit. The timer starts when you click "Start Exam" and auto-submits at zero.
            </div>
          )}
          {mode === 'practice' && (
            <div className="mb-4 rounded-lg bg-cyan-50 p-3 text-sm text-cyan-700 dark:bg-cyan-900/20 dark:text-cyan-400">
              Practice mode gives instant feedback with explanations after each answer. You can change your answers anytime before submitting.
            </div>
          )}
          <button onClick={() => setStarted(true)} className="rdx-btn-primary mx-auto">
            <Play className="h-4 w-4" /> {mode === 'mock' ? 'Start Exam' : 'Start Practice'}
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  if (!currentQuestion) {
    return <div className="p-8 text-center text-slate-500">No questions available.</div>;
  }

  return (
    <div className="flex">
      {/* Main exam area */}
      <div className="min-w-0 flex-1 p-3 md:p-4">
        {/* Progress bar */}
        <div className="mb-3 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-teal-500 transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
          <span className="text-xs font-medium text-slate-500">
            {currentIndex + 1} / {questions.length}
          </span>
        </div>

        {/* Timer bar for mock mode */}
        {isTimed && (
          <div className="mb-3 flex items-center gap-2 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            <span className={remainingSec <= 300 ? 'text-red-500 font-bold' : ''}>
              {Math.floor(remainingSec / 60)}:{(remainingSec % 60).toString().padStart(2, '0')} remaining
            </span>
          </div>
        )}

        <QuestionCard
          question={currentQuestion}
          state={states[currentIndex]}
          index={currentIndex}
          total={questions.length}
          mode={mode}
          showFeedback={showFeedback}
          onAnswer={handleAnswer}
          onNumericalAnswer={handleNumericalAnswer}
          onToggleReview={handleToggleReview}
          onClear={handleClear}
          onPrev={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          onNext={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
          onSubmit={handleSubmit}
          onShowSummary={() => setShowSummary(true)}
          isLast={currentIndex === questions.length - 1}
        />
      </div>

      {/* Right panel - desktop */}
      <div className="sticky top-14 hidden w-72 shrink-0 self-start p-3 xl:block">
        <ProgressPanel
          totalQuestions={questions.length}
          questionStates={states}
          currentIndex={currentIndex}
          remainingSec={remainingSec}
          isTimed={isTimed}
          showScore={mode === 'practice' && currentScore !== null}
          score={currentScore?.marksObtained ?? 0}
          maxScore={currentScore?.totalMarks ?? 0}
          onJumpTo={handleJumpTo}
        />
      </div>

      {/* Right panel - mobile drawer */}
      <MobileProgressDrawer
        totalQuestions={questions.length}
        questionStates={states}
        currentIndex={currentIndex}
        remainingSec={remainingSec}
        isTimed={isTimed}
        onJumpTo={handleJumpTo}
        onSubmit={handleSubmit}
      />

      <QuizSummaryModal
        isOpen={showSummary}
        totalQuestions={questions.length}
        questionStates={states}
        remainingSec={remainingSec}
        isTimed={isTimed}
        onJumpTo={handleJumpTo}
        onConfirmSubmit={handleSubmit}
        onClose={() => setShowSummary(false)}
      />
    </div>
  );
}

function MobileProgressDrawer({
  totalQuestions,
  questionStates,
  currentIndex,
  remainingSec,
  isTimed,
  onJumpTo,
  onSubmit,
}: {
  totalQuestions: number;
  questionStates: QuestionState[];
  currentIndex: number;
  remainingSec: number;
  isTimed: boolean;
  onJumpTo: (idx: number) => void;
  onSubmit: () => void;
}) {
  const [open, setOpen] = useState(false);
  const answered = questionStates.filter((s) => s.selectedOptionIds.length > 0 || s.numericalInput).length;
  const marked = questionStates.filter((s) => s.markedForReview).length;

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-white p-2 xl:hidden dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2 px-2 text-xs">
          <span className="text-slate-500">{answered}/{totalQuestions} answered</span>
          {isTimed && (
            <span className={remainingSec <= 300 ? 'text-red-500 font-bold' : 'text-slate-500'}>
              {Math.floor(remainingSec / 60)}:{(remainingSec % 60).toString().padStart(2, '0')}
            </span>
          )}
          {marked > 0 && <span className="text-amber-500">{marked} marked</span>}
          <button onClick={() => setOpen(true)} className="rdx-btn-secondary !px-2 !py-1 text-xs">
            Navigator
          </button>
          <button onClick={onSubmit} className="rdx-btn-primary !px-2 !py-1 text-xs">
            Submit
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 xl:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[70vh] overflow-y-auto rounded-t-xl bg-white p-4 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Question Navigator</span>
              <button onClick={() => setOpen(false)} className="text-xs text-slate-400">Close</button>
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {questionStates.map((state, idx) => {
                const isAnswered = state.selectedOptionIds.length > 0 || state.numericalInput;
                const isMarked = state.markedForReview;
                const isCurrent = idx === currentIndex;
                let cls = 'border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-300';
                if (isAnswered && isMarked) cls = 'border-amber-400 bg-amber-50 text-amber-700';
                else if (isAnswered) cls = 'border-green-500 bg-green-50 text-green-700';
                else if (isMarked) cls = 'border-amber-400 bg-amber-50/50 text-amber-600';
                if (isCurrent) cls += ' ring-2 ring-cyan-400';
                return (
                  <button
                    key={idx}
                    onClick={() => { onJumpTo(idx); setOpen(false); }}
                    className={`rdx-qnav-btn ${cls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
