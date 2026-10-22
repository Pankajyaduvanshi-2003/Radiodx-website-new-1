import { RefreshCw, FilePlus, Printer, Download, Clock, Target, TrendingUp, Award, BookOpen } from 'lucide-react';
import { ProgressRing } from './ProgressRing';
import type { AttemptResult, Question, QuestionState, SavedAttempt } from '@/types';

interface ResultsDashboardProps {
  result: AttemptResult;
  questions: Question[];
  states: QuestionState[];
  mode: string;
  previousAttempts: SavedAttempt[];
  onRetry: () => void;
  onNewTest: () => void;
}

export function ResultsDashboard({
  result,
  questions,
  states,
  mode,
  previousAttempts,
  onRetry,
  onNewTest,
}: ResultsDashboardProps) {
  const mins = Math.floor(result.timeUsedSec / 60);
  const secs = result.timeUsedSec % 60;

  const exportJSON = () => {
    const data = { result, questions: questions.map(q => ({ id: q.id, topic: q.topic, text: q.text })), states, mode, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    downloadBlob(blob, 'radiodx-results.json');
  };

  const exportCSV = () => {
    const rows = [['Question', 'Topic', 'Your Answer', 'Correct', 'Result']];
    questions.forEach((q, i) => {
      const state = states[i];
      const userAns = state.selectedOptionIds.map(id => q.options.find(o => o.id === id)?.text ?? id).join('; ') || state.numericalInput || 'Unanswered';
      const correctAns = q.correctOptionIds.map(id => q.options.find(o => o.id === id)?.text ?? id).join('; ') || String(q.numericalAnswer ?? '');
      const result = state.selectedOptionIds.length > 0 || state.numericalInput ? (isCorrect(q, state) ? 'Correct' : 'Incorrect') : 'Unanswered';
      rows.push([q.text.replace(/"/g, '""'), q.topic, userAns.replace(/"/g, '""'), correctAns.replace(/"/g, '""'), result]);
    });
    const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    downloadBlob(new Blob([csv], { type: 'text/csv' }), 'radiodx-results.csv');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4">
      {/* Score card */}
      <div className="rdx-card overflow-hidden">
        <div className="bg-gradient-to-r from-cyan-600 to-teal-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Test Results</h1>
              <p className="mt-1 text-sm text-cyan-100">{mode === 'mock' ? 'Mock Examination' : 'Practice Mode'} • {questions.length} questions</p>
            </div>
            <ProgressRing
              percentage={result.percentage}
              size={90}
              strokeWidth={6}
              label={`${result.percentage.toFixed(0)}%`}
              sublabel="Score"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 p-5 md:grid-cols-4">
          <MetricCard icon={<Award className="h-5 w-5 text-cyan-600" />} label="Marks" value={`${result.marksObtained}`} sub={`of ${result.totalMarks}`} />
          <MetricCard icon={<Target className="h-5 w-5 text-green-500" />} label="Correct" value={String(result.correctCount)} sub={`of ${questions.length}`} />
          <MetricCard icon={<Target className="h-5 w-5 text-red-500" />} label="Incorrect" value={String(result.incorrectCount)} />
          <MetricCard icon={<Clock className="h-5 w-5 text-slate-400" />} label="Time" value={`${mins}m ${secs}s`} sub={`Avg ${result.avgTimePerQuestionSec}s/q`} />
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-slate-100 p-5 dark:border-slate-800">
          <MiniStat label="Unanswered" value={String(result.unansweredCount)} />
          <MiniStat label="Accuracy" value={result.accuracy !== null ? `${result.accuracy.toFixed(1)}%` : 'N/A'} />
          <MiniStat label="Completion" value={`${result.completionRate.toFixed(0)}%`} />
        </div>

        {previousAttempts.length > 1 && (
          <div className="border-t border-slate-100 p-5 dark:border-slate-800">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
              <TrendingUp className="h-4 w-4 text-cyan-500" /> Previous attempts
            </div>
            <div className="flex flex-wrap gap-2">
              {previousAttempts.slice(0, 5).map((att, i) => (
                <div key={att.id} className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  i === 0 ? 'bg-cyan-50 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}>
                  Attempt {previousAttempts.length - i}: {att.result.percentage.toFixed(0)}%
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <button onClick={onRetry} className="rdx-btn-primary">
          <RefreshCw className="h-4 w-4" /> Retry Test
        </button>
        <button onClick={onNewTest} className="rdx-btn-secondary">
          <FilePlus className="h-4 w-4" /> New Test
        </button>
        <button onClick={() => window.print()} className="rdx-btn-secondary">
          <Printer className="h-4 w-4" /> Print
        </button>
        <button onClick={exportJSON} className="rdx-btn-secondary">
          <Download className="h-4 w-4" /> JSON
        </button>
        <button onClick={exportCSV} className="rdx-btn-secondary">
          <Download className="h-4 w-4" /> CSV
        </button>
      </div>

      {/* Topic performance */}
      <div className="rdx-card p-5">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
          <BookOpen className="h-4 w-4 text-cyan-500" /> Topic-wise Performance
        </h2>
        <div className="space-y-3">
          {result.topicPerformance.map((tp) => (
            <div key={tp.topic}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">{tp.topic}</span>
                <span className="text-slate-400">{tp.correct}/{tp.total} ({tp.percentage.toFixed(0)}%)</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${tp.percentage}%`,
                    backgroundColor: tp.percentage >= 75 ? '#10b981' : tp.percentage >= 50 ? '#0891b2' : tp.percentage >= 25 ? '#f59e0b' : '#ef4444',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Difficulty performance */}
      <div className="rdx-card p-5">
        <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Difficulty-wise Performance</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {result.difficultyPerformance.map((dp) => (
            <div key={dp.difficulty} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
              <div className="text-xs text-slate-500 dark:text-slate-400">{dp.difficulty}</div>
              <div className="mt-1 text-lg font-bold text-slate-800 dark:text-white">{dp.percentage.toFixed(0)}%</div>
              <div className="text-xs text-slate-400">{dp.correct}/{dp.total} correct</div>
            </div>
          ))}
        </div>
      </div>

      {/* Question review */}
      <div className="rdx-card p-5">
        <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Question Review</h2>
        <div className="space-y-4">
          {questions.map((q, i) => {
            const state = states[i];
            const correct = isCorrect(q, state);
            const answered = state.selectedOptionIds.length > 0 || state.numericalInput;
            return (
              <div key={q.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <div className="mb-1 flex items-center gap-2">
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                    correct ? 'bg-green-500' : answered ? 'bg-red-500' : 'bg-slate-400'
                  }`}>{i + 1}</span>
                  <span className="text-xs text-slate-400">{q.topic}</span>
                </div>
                <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">{q.text}</p>
                <div className="ml-4 space-y-1 text-xs">
                  <div className="text-slate-500 dark:text-slate-400">
                    <span className="font-medium">Your answer:</span> {' '}
                    {answered ? (
                      <span className={correct ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}>
                        {state.selectedOptionIds.map(id => q.options.find(o => o.id === id)?.text ?? id).join(', ') || state.numericalInput}
                      </span>
                    ) : <span className="text-slate-400 italic">Unanswered</span>}
                  </div>
                  {!correct && (
                    <div className="text-green-600 dark:text-green-400">
                      <span className="font-medium">Correct answer:</span>{' '}
                      {q.correctOptionIds.map(id => q.options.find(o => o.id === id)?.text ?? id).join(', ') || q.numericalAnswer}
                    </div>
                  )}
                  <p className="mt-1 text-slate-500 dark:text-slate-400"><span className="font-medium">Explanation:</span> {q.explanation}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function isCorrect(q: Question, state: QuestionState): boolean {
  if (q.type === 'numerical') {
    if (!state.numericalInput) return false;
    const val = parseFloat(state.numericalInput);
    if (isNaN(val)) return false;
    return Math.abs(val - (q.numericalAnswer ?? 0)) <= (q.numericalTolerance ?? 0);
  }
  if (q.type === 'multiple-response') {
    const correct = new Set(q.correctOptionIds);
    const user = new Set(state.selectedOptionIds);
    return correct.size === user.size && [...user].every(id => correct.has(id));
  }
  return state.selectedOptionIds.length > 0 && q.correctOptionIds.includes(state.selectedOptionIds[0]);
}

function MetricCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800">{icon}</div>
      <div>
        <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
        <div className="text-lg font-bold text-slate-800 dark:text-white">{value}</div>
        {sub && <div className="text-[10px] text-slate-400">{sub}</div>}
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <div className="text-xl font-bold text-slate-800 dark:text-white">{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
