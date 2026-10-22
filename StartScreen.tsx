import { BookOpen, Clock, FileText, Award, Play, FlaskConical, GraduationCap, Layers } from 'lucide-react';
import type { Paper, ExamMode, SavedAttempt } from '@/types';
import { getQuestionsForPaper } from '@/utils/examHelper';
import { getAttemptsByPaper } from '@/utils/storage';

interface StartScreenProps {
  paper: Paper;
  collectionTitle: string;
  onStart: (mode: ExamMode) => void;
  onBack: () => void;
}

export function StartScreen({ paper, collectionTitle, onStart, onBack }: StartScreenProps) {
  const questions = getQuestionsForPaper(paper.id);
  const attempts = getAttemptsByPaper(paper.id);
  const bestScore = attempts.length > 0 ? Math.max(...attempts.map((a) => a.result.percentage)) : null;

  const topics = Array.from(new Set(questions.map((q) => q.topic)));
  const difficulties = Array.from(new Set(questions.map((q) => q.difficulty)));

  return (
    <div className="mx-auto max-w-3xl p-4">
      <button onClick={onBack} className="rdx-btn-secondary mb-4 text-xs">
        ← Back to exams
      </button>

      <div className="rdx-card overflow-hidden">
        <div className="bg-gradient-to-r from-rdx-navy to-cyan-700 p-6 text-white">
          <div className="mb-2 text-xs font-medium text-cyan-200">{collectionTitle}</div>
          <h1 className="text-2xl font-bold">{paper.title}</h1>
          <p className="mt-2 text-sm text-cyan-100">{paper.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 p-5 md:grid-cols-4">
          <InfoCard icon={<FileText className="h-5 w-5 text-cyan-600" />} label="Questions" value={String(questions.length)} />
          <InfoCard icon={<Clock className="h-5 w-5 text-cyan-600" />} label="Duration" value={`${paper.durationMin} min`} />
          <InfoCard icon={<Layers className="h-5 w-5 text-cyan-600" />} label="Topics" value={String(topics.length)} />
          {bestScore !== null ? (
            <InfoCard icon={<Award className="h-5 w-5 text-amber-500" />} label="Best Score" value={`${bestScore.toFixed(0)}%`} />
          ) : (
            <InfoCard icon={<GraduationCap className="h-5 w-5 text-cyan-600" />} label="Attempts" value={String(attempts.length)} />
          )}
        </div>

        <div className="border-t border-slate-100 p-5 dark:border-slate-800">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <BookOpen className="h-4 w-4 text-cyan-500" /> Topics covered
          </h2>
          <div className="flex flex-wrap gap-2">
            {topics.map((t) => (
              <span key={t} className="rounded-md bg-cyan-50 px-2.5 py-1 text-xs font-medium text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400">
                {t}
              </span>
            ))}
          </div>

          <h2 className="mb-2 mt-4 flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <Layers className="h-4 w-4 text-cyan-500" /> Difficulty levels
          </h2>
          <div className="flex flex-wrap gap-2">
            {difficulties.map((d) => (
              <span key={d} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {d}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-100 p-5 dark:border-slate-800">
          <h2 className="mb-3 text-sm font-semibold text-slate-600 dark:text-slate-300">Choose a mode</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <ModeCard
              icon={<FlaskConical className="h-5 w-5" />}
              title="Practice Mode"
              description="Instant feedback with explanations after each answer. Optional timer. Change answers anytime."
              onClick={() => onStart('practice')}
              accent="cyan"
            />
            <ModeCard
              icon={<GraduationCap className="h-5 w-5" />}
              title="Mock Examination"
              description="Simulates a real exam. No answers shown until submission. Timer starts when you begin. Auto-submits at zero."
              onClick={() => onStart('mock')}
              accent="teal"
            />
          </div>
        </div>

        {attempts.length > 0 && (
          <div className="border-t border-slate-100 p-5 dark:border-slate-800">
            <h2 className="mb-2 text-sm font-semibold text-slate-600 dark:text-slate-300">Previous attempts</h2>
            <div className="space-y-1.5">
              {attempts.slice(0, 5).map((att) => (
                <AttemptRow key={att.id} attempt={att} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800">{icon}</div>
      <div>
        <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
        <div className="text-lg font-bold text-slate-800 dark:text-white">{value}</div>
      </div>
    </div>
  );
}

function ModeCard({ icon, title, description, onClick, accent }: { icon: React.ReactNode; title: string; description: string; onClick: () => void; accent: string }) {
  return (
    <button
      onClick={onClick}
      className={`rdx-card group p-4 text-left transition-all hover:shadow-md hover:border-${accent}-300`}
    >
      <div className={`mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-${accent}-50 text-${accent}-600 dark:bg-${accent}-900/30 dark:text-${accent}-400`}>
        {icon}
      </div>
      <div className="text-sm font-bold text-slate-800 dark:text-white">{title}</div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{description}</p>
      <div className="mt-2 flex items-center gap-1 text-xs font-medium text-cyan-600 dark:text-cyan-400">
        <Play className="h-3 w-3" /> Start
      </div>
    </button>
  );
}

function AttemptRow({ attempt }: { attempt: SavedAttempt }) {
  const date = new Date(attempt.submittedAt);
  return (
    <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/50">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${attempt.result.percentage >= 50 ? 'bg-green-500' : 'bg-amber-500'}`} />
        <span className="text-slate-600 dark:text-slate-300">{attempt.mode === 'mock' ? 'Mock' : 'Practice'} • {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      <span className="font-bold text-slate-800 dark:text-white">{attempt.result.percentage.toFixed(0)}%</span>
    </div>
  );
}
