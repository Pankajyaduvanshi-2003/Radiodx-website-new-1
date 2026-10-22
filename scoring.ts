import type {
  Question,
  QuestionState,
  AttemptResult,
  ScoringConfig,
  TopicPerformance,
  DifficultyPerformance,
  Difficulty,
} from '@/types';

export const defaultScoringConfig: ScoringConfig = {
  correctMarks: 1,
  incorrectMarks: 0,
  unansweredMarks: 0,
  negativeMarkingEnabled: false,
  negativeMarkingValue: 0.25,
  multipleResponsePolicy: 'all-or-nothing',
};

export function isAnswerCorrect(
  question: Question,
  state: QuestionState,
): 'correct' | 'incorrect' | 'unanswered' {
  if (question.type === 'numerical') {
    if (state.numericalInput === undefined || state.numericalInput === '') {
      return 'unanswered';
    }
    const userVal = parseFloat(state.numericalInput);
    if (isNaN(userVal)) return 'unanswered';
    const target = question.numericalAnswer;
    const tol = question.numericalTolerance ?? 0;
    return Math.abs(userVal - target) <= tol ? 'correct' : 'incorrect';
  }

  if (question.type === 'multiple-response') {
    if (state.selectedOptionIds.length === 0) return 'unanswered';
    const correctSet = new Set(question.correctOptionIds);
    const userSet = new Set(state.selectedOptionIds);
    if (correctSet.size === userSet.size && [...userSet].every((id) => correctSet.has(id))) {
      return 'correct';
    }
    if (question.marks > 0 && state.selectedOptionIds.some((id) => correctSet.has(id))) {
      // partial credit handled by caller
    }
    return 'incorrect';
  }

  if (question.type === 'match-following') {
    if (!state.matchSelections || Object.keys(state.matchSelections).length === 0) {
      return 'unanswered';
    }
    const pairs = question.matchPairs ?? [];
    const allMatched = pairs.every(
      (p) => state.matchSelections?.[p.left] === p.right,
    );
    return allMatched ? 'correct' : 'incorrect';
  }

  // single-best, true-false, and other single-answer types
  if (state.selectedOptionIds.length === 0) return 'unanswered';
  return question.correctOptionIds.includes(state.selectedOptionIds[0])
    ? 'correct'
    : 'incorrect';
}

export function calculateResult(
  questions: Question[],
  states: QuestionState[],
  scoring: ScoringConfig,
  timeUsedSec: number,
): AttemptResult {
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  let marksObtained = 0;
  let totalMarks = 0;

  const topicMap = new Map<string, { correct: number; incorrect: number; unanswered: number; total: number }>();
  const difficultyMap = new Map<Difficulty, { correct: number; incorrect: number; unanswered: number; total: number }>();

  const getOrCreateTopic = (topic: string) => {
    if (!topicMap.has(topic)) {
      topicMap.set(topic, { correct: 0, incorrect: 0, unanswered: 0, total: 0 });
    }
    return topicMap.get(topic)!;
  };

  const getOrCreateDifficulty = (diff: Difficulty) => {
    if (!difficultyMap.has(diff)) {
      difficultyMap.set(diff, { correct: 0, incorrect: 0, unanswered: 0, total: 0 });
    }
    return difficultyMap.get(diff)!;
  };

  questions.forEach((question, idx) => {
    const state = states[idx];
    totalMarks += question.marks;
    const result = isAnswerCorrect(question, state);
    const tStat = getOrCreateTopic(question.topic);
    const dStat = getOrCreateDifficulty(question.difficulty);
    tStat.total++;
    dStat.total++;

    if (result === 'correct') {
      correctCount++;
      marksObtained += question.marks;
      tStat.correct++;
      dStat.correct++;
    } else if (result === 'incorrect') {
      incorrectCount++;
      if (scoring.negativeMarkingEnabled) {
        marksObtained -= question.negativeMarks;
      }
      tStat.incorrect++;
      dStat.incorrect++;
    } else {
      unansweredCount++;
      tStat.unanswered++;
      dStat.unanswered++;
    }
  });

  const attemptedCount = correctCount + incorrectCount;
  const accuracy = attemptedCount > 0 ? (correctCount / attemptedCount) * 100 : null;
  const percentage = totalMarks > 0 ? (marksObtained / totalMarks) * 100 : 0;
  const completionRate = questions.length > 0 ? (attemptedCount / questions.length) * 100 : 0;
  const avgTimePerQuestionSec = questions.length > 0 ? Math.round(timeUsedSec / questions.length) : 0;

  const topicPerformance: TopicPerformance[] = Array.from(topicMap.entries())
    .map(([topic, stat]) => ({
      topic,
      total: stat.total,
      correct: stat.correct,
      incorrect: stat.incorrect,
      unanswered: stat.unanswered,
      percentage: stat.total > 0 ? (stat.correct / stat.total) * 100 : 0,
    }))
    .sort((a, b) => b.percentage - a.percentage);

  const difficultyPerformance: DifficultyPerformance[] = Array.from(difficultyMap.entries())
    .map(([difficulty, stat]) => ({
      difficulty,
      total: stat.total,
      correct: stat.correct,
      incorrect: stat.incorrect,
      unanswered: stat.unanswered,
      percentage: stat.total > 0 ? (stat.correct / stat.total) * 100 : 0,
    }))
    .sort((a, b) => {
      const order: Difficulty[] = ['Basic', 'Intermediate', 'Advanced', 'Expert'];
      return order.indexOf(a.difficulty) - order.indexOf(b.difficulty);
    });

  return {
    totalMarks,
    marksObtained: Math.round(marksObtained * 100) / 100,
    percentage: Math.round(percentage * 100) / 100,
    correctCount,
    incorrectCount,
    unansweredCount,
    attemptedCount,
    accuracy: accuracy !== null ? Math.round(accuracy * 100) / 100 : null,
    completionRate: Math.round(completionRate * 100) / 100,
    timeUsedSec,
    avgTimePerQuestionSec,
    topicPerformance,
    difficultyPerformance,
  };
}
