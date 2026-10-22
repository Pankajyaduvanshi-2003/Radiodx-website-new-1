import type { Question } from '@/types';

export interface ValidationError {
  questionId: string;
  field: string;
  message: string;
}

export function validateQuestion(q: Question): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!q.id) errors.push({ questionId: '(no id)', field: 'id', message: 'Question ID is missing.' });

  if (!q.text || q.text.trim().length === 0) {
    errors.push({ questionId: q.id, field: 'text', message: 'Question text is empty.' });
  }

  if (!q.explanation || q.explanation.trim().length === 0) {
    errors.push({ questionId: q.id, field: 'explanation', message: 'Explanation is empty.' });
  }

  if (q.type === 'numerical') {
    if (q.numericalAnswer === undefined || q.numericalAnswer === null) {
      errors.push({ questionId: q.id, field: 'numericalAnswer', message: 'Numerical answer is not set.' });
    }
  } else if (q.type === 'match-following') {
    if (!q.matchPairs || q.matchPairs.length === 0) {
      errors.push({ questionId: q.id, field: 'matchPairs', message: 'Match pairs are missing.' });
    }
  } else {
    if (!q.options || q.options.length < 2) {
      errors.push({ questionId: q.id, field: 'options', message: 'Must have at least 2 options.' });
    }
    if (!q.correctOptionIds || q.correctOptionIds.length === 0) {
      errors.push({ questionId: q.id, field: 'correctOptionIds', message: 'No correct option specified.' });
    }
    if (q.type !== 'multiple-response' && q.correctOptionIds.length > 1) {
      errors.push({ questionId: q.id, field: 'correctOptionIds', message: 'Single-answer question has multiple correct options.' });
    }
    // check correct option references are valid
    if (q.options && q.correctOptionIds) {
      const validIds = new Set(q.options.map((o) => o.id));
      for (const cid of q.correctOptionIds) {
        if (!validIds.has(cid)) {
          errors.push({ questionId: q.id, field: 'correctOptionIds', message: `Correct option "${cid}" does not exist in options.` });
        }
      }
    }
  }

  const validDifficulties = ['Basic', 'Intermediate', 'Advanced', 'Expert'];
  if (!validDifficulties.includes(q.difficulty)) {
    errors.push({ questionId: q.id, field: 'difficulty', message: `Invalid difficulty: ${q.difficulty}.` });
  }

  if (!q.topic || q.topic.trim().length === 0) {
    errors.push({ questionId: q.id, field: 'topic', message: 'Topic is empty.' });
  }

  if (q.marks <= 0) {
    errors.push({ questionId: q.id, field: 'marks', message: 'Marks must be positive.' });
  }

  if (q.negativeMarks < 0) {
    errors.push({ questionId: q.id, field: 'negativeMarks', message: 'Negative marks cannot be less than zero.' });
  }

  return errors;
}

export function validateQuestions(questions: Question[]): ValidationError[] {
  const allErrors: ValidationError[] = [];
  const seenIds = new Set<string>();

  for (const q of questions) {
    if (seenIds.has(q.id)) {
      allErrors.push({ questionId: q.id, field: 'id', message: 'Duplicate question ID.' });
    }
    seenIds.add(q.id);
    allErrors.push(...validateQuestion(q));
  }

  return allErrors;
}
