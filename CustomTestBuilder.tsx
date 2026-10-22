import { useState } from 'react';
import { Sliders, Clock, Shuffle, AlertTriangle } from 'lucide-react';
import type { CustomTestConfig, Difficulty, ExamMode } from '@/types';
import { buildCustomTest } from '@/utils/examHelper';
import { allTopics } from '@/data/questionBank';

interface CustomTestBuilderProps {
  onStart: (config: CustomTestConfig) => void;
  onCancel: () => void;
}

export function CustomTestBuilder({ onStart, onCancel }: CustomTestBuilderProps) {
  const [config, setConfig] = useState<CustomTestConfig>({
    numQuestions: 20,
    difficulty: 'any',
    topics: [],
    subtopics: [],
    timed: true,
    durationMin: 30,
    randomize: true,
    mode: 'practice',
    excludePrevious: false,
  });

  const preview = buildCustomTest(config);

  const toggleTopic = (topic: string) => {
    setConfig((prev) => ({
      ...prev,
      topics: prev.topics.includes(topic)
        ? prev.topics.filter((t) => t !== topic)
        : [...prev.topics, topic],
    }));
  };

  const numOptions: (number | 'all')[] = [10, 20, 50, 100, 'all'];
  const difficulties: (Difficulty | 'any')[] = ['any', 'Basic', 'Intermediate', 'Advanced', 'Expert'];

  return (
    <div className="mx-auto max-w-2xl p-4">
      <div className="rdx-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-50 dark:bg-cyan-900/30">
            <Sliders className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800 dark:text-white">Custom Test Builder</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Configure your own practice or mock test</p>
          </div>
        </div>

        {/* Mode */}
        <Section label="Mode">
          <div className="flex gap-2">
            {(['practice', 'mock'] as ExamMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setConfig({ ...config, mode: m })}
                className={`rdx-btn ${config.mode === m ? 'bg-cyan-600 text-white' : 'rdx-btn-secondary'}`}
              >
                {m === 'practice' ? 'Practice (instant feedback)' : 'Mock Exam (exam simulation)'}
              </button>
            ))}
          </div>
        </Section>

        {/* Number of questions */}
        <Section label="Number of questions">
          <div className="flex flex-wrap gap-2">
            {numOptions.map((n) => (
              <button
                key={n}
                onClick={() => setConfig({ ...config, numQuestions: n })}
                className={`rdx-btn ${config.numQuestions === n ? 'bg-cyan-600 text-white' : 'rdx-btn-secondary'}`}
              >
                {n === 'all' ? 'All' : n}
              </button>
            ))}
          </div>
        </Section>

        {/* Difficulty */}
        <Section label="Difficulty">
          <div className="flex flex-wrap gap-2">
            {difficulties.map((d) => (
              <button
                key={d}
                onClick={() => setConfig({ ...config, difficulty: d })}
                className={`rdx-btn ${config.difficulty === d ? 'bg-cyan-600 text-white' : 'rdx-btn-secondary'}`}
              >
                {d === 'any' ? 'Any' : d}
              </button>
            ))}
          </div>
        </Section>

        {/* Topics */}
        <Section label="Topics (leave empty for all)">
          <div className="flex flex-wrap gap-2">
            {allTopics.map((t) => (
              <button
                key={t}
                onClick={() => toggleTopic(t)}
                className={`rdx-btn text-xs ${config.topics.includes(t) ? 'bg-cyan-600 text-white' : 'rdx-btn-secondary'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </Section>

        {/* Timer */}
        <Section label="Timer">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setConfig({ ...config, timed: !config.timed })}
              className={`rdx-btn ${config.timed ? 'bg-cyan-600 text-white' : 'rdx-btn-secondary'}`}
            >
              <Clock className="h-4 w-4" />
              {config.timed ? 'Timed' : 'Untimed'}
            </button>
            {config.timed && (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={config.durationMin}
                  onChange={(e) => setConfig({ ...config, durationMin: parseInt(e.target.value) || 30 })}
                  className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                  min={5}
                  max={300}
                />
                <span className="text-sm text-slate-500">minutes</span>
              </div>
            )}
          </div>
        </Section>

        {/* Options */}
        <Section label="Options">
          <div className="space-y-2">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={config.randomize}
                onChange={(e) => setConfig({ ...config, randomize: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-400"
              />
              <Shuffle className="h-4 w-4 text-slate-400" />
              Randomise question order
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={config.excludePrevious}
                onChange={(e) => setConfig({ ...config, excludePrevious: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-400"
              />
              Exclude previously answered questions
            </label>
          </div>
        </Section>

        {/* Preview */}
        <div className="mt-4 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold">Available:</span> {preview.available} questions match your filters
          </div>
          {preview.questions.length < (config.numQuestions === 'all' ? preview.available : config.numQuestions) && (
            <div className="mt-1 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-3.5 w-3.5" />
              The question bank has fewer questions than requested. Your test will contain {preview.questions.length} questions.
            </div>
          )}
          {preview.available === 0 && (
            <div className="mt-1 text-xs text-red-500">
              No questions match your filters. Please adjust your selection.
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onCancel} className="rdx-btn-secondary">Cancel</button>
          <button
            onClick={() => onStart(config)}
            disabled={preview.available === 0}
            className="rdx-btn-primary"
          >
            Start Test ({preview.questions.length} questions)
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</div>
      {children}
    </div>
  );
}
