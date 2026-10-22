import { useState } from 'react';
import { Bookmark, BookmarkCheck, Eraser, ChevronLeft, ChevronRight, Send, ListChecks, Info, Calculator } from 'lucide-react';
import type { Question, QuestionState, ExamMode } from '@/types';
import { isAnswerCorrect } from '@/utils/scoring';

interface QuestionCardProps {
  question: Question;
  state: QuestionState;
  index: number;
  total: number;
  mode: ExamMode;
  showFeedback: boolean;
  onAnswer: (optionIds: string[]) => void;
  onNumericalAnswer: (value: string) => void;
  onToggleReview: () => void;
  onClear: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSubmit: () => void;
  onShowSummary: () => void;
  isLast: boolean;
}

export function QuestionCard({
  question,
  state,
  index,
  total,
  mode,
  showFeedback,
  onAnswer,
  onNumericalAnswer,
  onToggleReview,
  onClear,
  onPrev,
  onNext,
  onSubmit,
  onShowSummary,
  isLast,
}: QuestionCardProps) {
  const isMultiple = question.type === 'multiple-response';
  const isNumerical = question.type === 'numerical';
  const answerResult = showFeedback ? isAnswerCorrect(question, state) : null;

  const handleOptionClick = (optionId: string) => {
    if (isMultiple) {
      const current = state.selectedOptionIds;
      if (current.includes(optionId)) {
        onAnswer(current.filter((id) => id !== optionId));
      } else {
        onAnswer([...current, optionId]);
      }
    } else {
      onAnswer([optionId]);
    }
  };

  return (
    <div className="rdx-card p-5 md:p-6">
      {/* Question header */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-cyan-50 px-2 py-0.5 text-xs font-semibold text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400">
              Q{index + 1} / {total}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              {question.topic}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              {question.difficulty}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              {question.marks} mark{question.marks !== 1 ? 's' : ''}
              {question.negativeMarks > 0 && ` / −${question.negativeMarks}`}
            </span>
            {isMultiple && (
              <span className="rounded-md bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700 dark:bg-teal-900/30 dark:text-teal-400">
                Multiple response
              </span>
            )}
          </div>
          <p className="whitespace-pre-line text-[15px] font-medium leading-relaxed text-slate-800 dark:text-slate-100">
            {question.text}
          </p>
        </div>
        <button
          onClick={onToggleReview}
          className={`rdx-btn-secondary shrink-0 !px-2.5 !py-1.5 text-xs ${
            state.markedForReview ? '!border-amber-400 !bg-amber-50 !text-amber-700 dark:!bg-amber-900/20 dark:!text-amber-400' : ''
          }`}
          aria-pressed={state.markedForReview}
          title="Mark for review"
        >
          {state.markedForReview ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          <span className="hidden sm:inline">Review</span>
        </button>
      </div>

      {/* Image */}
      {question.imageUrl && (
        <div className="mb-4 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
          <img
            src={question.imageUrl}
            alt={question.imageAlt ?? 'Question image'}
            className="max-h-80 w-full object-contain bg-slate-50 dark:bg-slate-800"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          {question.imageCaption && (
            <div className="p-2 text-center text-xs text-slate-500 dark:text-slate-400">{question.imageCaption}</div>
          )}
        </div>
      )}

      {/* Options */}
      {isNumerical ? (
        <div className="mb-4">
          <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">
            Enter your numerical answer:
          </label>
          <input
            type="number"
            value={state.numericalInput ?? ''}
            onChange={(e) => onNumericalAnswer(e.target.value)}
            disabled={showFeedback}
            className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-200 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            placeholder="e.g. 58.0"
          />
        </div>
      ) : (
        <div className="mb-4 space-y-2">
          {question.options.map((opt) => {
            const isSelected = state.selectedOptionIds.includes(opt.id);
            const isCorrect = question.correctOptionIds.includes(opt.id);
            const showCorrect = showFeedback && isCorrect;
            const showIncorrect = showFeedback && isSelected && !isCorrect;

            let cls = 'border-slate-200 hover:border-cyan-300 hover:bg-cyan-50/50 dark:border-slate-700 dark:hover:bg-slate-800';
            if (isSelected && !showFeedback) {
              cls = 'border-cyan-500 bg-cyan-50 dark:bg-cyan-900/20 dark:border-cyan-600';
            }
            if (showCorrect) {
              cls = 'border-green-500 bg-green-50 dark:bg-green-900/20 dark:border-green-600';
            }
            if (showIncorrect) {
              cls = 'border-red-500 bg-red-50 dark:bg-red-900/20 dark:border-red-600';
            }
            if (showFeedback && !isCorrect && !isSelected) {
              cls = 'border-slate-200 opacity-60 dark:border-slate-700';
            }

            return (
              <button
                key={opt.id}
                onClick={() => handleOptionClick(opt.id)}
                disabled={showFeedback}
                className={`flex w-full items-start gap-3 rounded-lg border-2 p-3 text-left transition-all duration-150 ${cls}`}
              >
                <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                  isMultiple ? 'rounded-md' : 'rounded-full'
                } ${
                  isSelected || showCorrect ? 'border-current' : 'border-slate-300 dark:border-slate-600'
                }`}>
                  {opt.id.toUpperCase()}
                </span>
                <div className="flex-1">
                  <span className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{opt.text}</span>
                  {showFeedback && opt.explanation && (
                    <p className={`mt-1.5 text-xs ${isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                      {opt.explanation}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Feedback */}
      {showFeedback && answerResult && (
        <div className={`mb-4 rounded-lg p-4 ${
          answerResult === 'correct' ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'
        }`}>
          <div className={`mb-2 flex items-center gap-2 text-sm font-semibold ${
            answerResult === 'correct' ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'
          }`}>
            {answerResult === 'correct' ? '✓ Correct!' : '✗ Incorrect'}
            {answerResult === 'unanswered' && ' (Not answered)'}
          </div>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <span className="font-semibold">Explanation: </span>{question.explanation}
          </p>
          {question.formula && (
            <div className="mt-2 flex items-start gap-2 rounded-md bg-white/60 p-2 text-xs dark:bg-slate-800/60">
              <Calculator className="h-3.5 w-3.5 mt-0.5 shrink-0 text-cyan-600" />
              <span className="font-mono text-slate-600 dark:text-slate-300">{question.formula}</span>
            </div>
          )}
          {question.learningObjective && (
            <div className="mt-2 flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              <span><span className="font-medium">Learning objective:</span> {question.learningObjective}</span>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <button
            onClick={onPrev}
            disabled={index === 0}
            className="rdx-btn-secondary"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Previous</span>
          </button>
          <button
            onClick={onClear}
            disabled={state.selectedOptionIds.length === 0 && !state.numericalInput}
            className="rdx-btn-secondary"
          >
            <Eraser className="h-4 w-4" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onShowSummary}
            className="rdx-btn-secondary"
          >
            <ListChecks className="h-4 w-4" />
            <span className="hidden sm:inline">Summary</span>
          </button>
          {isLast ? (
            <button onClick={onSubmit} className="rdx-btn-primary">
              <Send className="h-4 w-4" />
              Submit Test
            </button>
          ) : (
            <button onClick={onNext} className="rdx-btn-primary">
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
