import { useState, useCallback } from 'react';
import { Menu } from 'lucide-react';
import type { View, ExamMode, ThemeMode, Question, QuestionState, AttemptResult, SavedAttempt, ScoringConfig, CustomTestConfig } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { StartScreen } from '@/components/StartScreen';
import { ExamView } from '@/components/ExamView';
import { ResultsDashboard } from '@/components/ResultsDashboard';
import { CustomTestBuilder } from '@/components/CustomTestBuilder';
import { getCollections, getPaperById, getQuestionsForPaper, buildCustomTest } from '@/utils/examHelper';
import { defaultScoringConfig } from '@/utils/scoring';

type Screen = 'start' | 'exam' | 'results' | 'custom';

function App() {
  const { theme, toggleTheme } = useTheme();
  const [screen, setScreen] = useState<Screen>('start');
  const [selectedPaperId, setSelectedPaperId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Exam state
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [examPaperId, setExamPaperId] = useState('');
  const [examPaperTitle, setExamPaperTitle] = useState('');
  const [examCollectionTitle, setExamCollectionTitle] = useState('');
  const [examMode, setExamMode] = useState<ExamMode>('practice');
  const [examScoring, setExamScoring] = useState<ScoringConfig>(defaultScoringConfig);
  const [examDurationMin, setExamDurationMin] = useState(30);

  // Results state
  const [resultData, setResultData] = useState<{
    result: AttemptResult;
    questions: Question[];
    states: QuestionState[];
    mode: string;
    previousAttempts: SavedAttempt[];
  } | null>(null);

  const collections = getCollections();

  const findCollectionOfPaper = (paperId: string): string => {
    for (const col of collections) {
      if (col.papers.some((p) => p.id === paperId)) return col.title;
    }
    return '';
  };

  const handleSelectPaper = useCallback((paperId: string, mode: ExamMode) => {
    setSelectedPaperId(paperId);
    setScreen('start');
    setSidebarOpen(false);
  }, []);

  const handleStartExam = useCallback((paperId: string, mode: ExamMode) => {
    const paper = getPaperById(paperId);
    if (!paper) return;
    const questions = getQuestionsForPaper(paperId);
    if (questions.length === 0) return;

    setExamQuestions(questions);
    setExamPaperId(paperId);
    setExamPaperTitle(paper.title);
    setExamCollectionTitle(findCollectionOfPaper(paperId));
    setExamMode(mode);
    setExamScoring({
      ...defaultScoringConfig,
      negativeMarkingEnabled: mode === 'mock',
    });
    setExamDurationMin(paper.durationMin);
    setScreen('exam');
  }, [collections]);

  const handleStartCustomTest = useCallback((config: CustomTestConfig) => {
    const { questions } = buildCustomTest(config);
    if (questions.length === 0) return;

    setExamQuestions(questions);
    setExamPaperId('custom');
    setExamPaperTitle('Custom Test');
    setExamCollectionTitle('Custom Test Builder');
    setExamMode(config.mode);
    setExamScoring({
      ...defaultScoringConfig,
      negativeMarkingEnabled: config.mode === 'mock',
    });
    setExamDurationMin(config.timed ? config.durationMin : 0);
    setScreen('exam');
  }, []);

  const handleExamComplete = useCallback((
    result: AttemptResult,
    questions: Question[],
    states: QuestionState[],
    previousAttempts: SavedAttempt[],
  ) => {
    setResultData({ result, questions, states, mode: examMode, previousAttempts });
    setScreen('results');
  }, [examMode]);

  const handleRetry = useCallback(() => {
    if (examPaperId === 'custom') {
      setScreen('custom');
    } else {
      setScreen('start');
    }
  }, [examPaperId]);

  const handleNewTest = useCallback(() => {
    setSelectedPaperId(null);
    setScreen('start');
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  const paper = selectedPaperId ? getPaperById(selectedPaperId) : null;
  const examStatus = screen === 'exam' ? 'In Progress' : screen === 'results' ? 'Completed' : 'Not Started';

  // Navigation: prev/next paper within current collection
  const allPapers = collections.flatMap((c) => c.papers.map((p) => ({ paper: p, collectionTitle: c.title })));
  const currentPaperIdx = allPapers.findIndex((p) => p.paper.id === selectedPaperId);

  const handlePrevLesson = useCallback(() => {
    if (currentPaperIdx > 0) {
      const prev = allPapers[currentPaperIdx - 1];
      setSelectedPaperId(prev.paper.id);
      setScreen('start');
    }
  }, [currentPaperIdx, allPapers]);

  const handleNextLesson = useCallback(() => {
    if (currentPaperIdx >= 0 && currentPaperIdx < allPapers.length - 1) {
      const next = allPapers[currentPaperIdx + 1];
      setSelectedPaperId(next.paper.id);
      setScreen('start');
    }
  }, [currentPaperIdx, allPapers]);

  const handleHome = useCallback(() => {
    setSelectedPaperId(null);
    setScreen('start');
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        view={screen === 'exam' ? 'exam' : screen === 'results' ? 'results' : 'start'}
        paperTitle={screen === 'exam' ? examPaperTitle : paper?.title ?? ''}
        collectionTitle={screen === 'exam' ? examCollectionTitle : paper ? findCollectionOfPaper(paper.id) : ''}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        examStatus={examStatus}
        onPrevLesson={handlePrevLesson}
        onNextLesson={handleNextLesson}
        onHome={handleHome}
      />

      <div className="flex">
        {screen !== 'exam' && screen !== 'results' && (
          <>
            <button
              onClick={() => setSidebarOpen(true)}
              className="fixed left-2 top-16 z-30 rounded-lg border border-slate-200 bg-white p-2 shadow-sm lg:hidden dark:border-slate-700 dark:bg-slate-900"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <Sidebar
              selectedPaperId={selectedPaperId}
              onSelectPaper={handleSelectPaper}
              onOpenCustomBuilder={() => setScreen('custom')}
              isOpen={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
            />
          </>
        )}

        <main className={`min-h-[calc(100vh-3.5rem)] flex-1 ${screen !== 'exam' && screen !== 'results' ? 'lg:ml-72' : ''} pb-16 xl:pb-0`}>
          {screen === 'start' && paper && (
            <StartScreen
              paper={paper}
              collectionTitle={findCollectionOfPaper(paper.id)}
              onStart={(mode) => handleStartExam(paper.id, mode)}
              onBack={handleHome}
            />
          )}

          {screen === 'start' && !paper && (
            <WelcomeScreen onOpenCustomBuilder={() => setScreen('custom')} />
          )}

          {screen === 'custom' && (
            <CustomTestBuilder
              onStart={handleStartCustomTest}
              onCancel={() => setScreen('start')}
            />
          )}

          {screen === 'exam' && (
            <ExamView
              questions={examQuestions}
              paperId={examPaperId}
              paperTitle={examPaperTitle}
              collectionTitle={examCollectionTitle}
              mode={examMode}
              scoring={examScoring}
              durationMin={examDurationMin}
              onExit={() => { setScreen('start'); setSelectedPaperId(examPaperId === 'custom' ? null : examPaperId); }}
              onComplete={handleExamComplete}
            />
          )}

          {screen === 'results' && resultData && (
            <ResultsDashboard
              result={resultData.result}
              questions={resultData.questions}
              states={resultData.states}
              mode={resultData.mode}
              previousAttempts={resultData.previousAttempts}
              onRetry={handleRetry}
              onNewTest={handleNewTest}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function WelcomeScreen({ onOpenCustomBuilder }: { onOpenCustomBuilder: () => void }) {
  return (
    <div className="mx-auto max-w-3xl p-4 md:p-8">
      <div className="rdx-card overflow-hidden">
        <div className="bg-gradient-to-br from-rdx-navy via-cyan-700 to-teal-600 p-8 text-white">
          <h1 className="text-3xl font-bold">Welcome to RadioDx</h1>
          <p className="mt-2 text-cyan-100">Radiodiagnosis Learning Platform — Practice and mock exams for radiology physics, imaging technology, and clinical practice.</p>
        </div>
        <div className="p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <FeatureCard
              title="Practice Mode"
              description="Instant feedback with detailed explanations, formulas, and learning objectives after each answer."
            />
            <FeatureCard
              title="Mock Examination"
              description="Real exam simulation with timer, hidden answers, auto-submission, and comprehensive results."
            />
            <FeatureCard
              title="Custom Test Builder"
              description="Configure your own test by topic, difficulty, number of questions, and timing."
              onClick={onOpenCustomBuilder}
              highlighted
            />
          </div>
          <div className="mt-6 rounded-lg bg-cyan-50 p-4 dark:bg-slate-800/50">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Select an exam collection from the left sidebar to begin. Each paper covers specific radiology topics
              with original, validated questions sourced from standard medical physics references.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ title, description, onClick, highlighted }: { title: string; description: string; onClick?: () => void; highlighted?: boolean }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      onClick={onClick}
      className={`rdx-card p-4 text-left ${highlighted ? 'border-cyan-300 ring-2 ring-cyan-200' : ''} ${onClick ? 'cursor-pointer hover:shadow-md' : ''}`}
    >
      <h3 className="text-sm font-bold text-slate-800 dark:text-white">{title}</h3>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{description}</p>
      {highlighted && <span className="mt-2 inline-block text-xs font-medium text-cyan-600">Get started →</span>}
    </Tag>
  );
}

export default App;
