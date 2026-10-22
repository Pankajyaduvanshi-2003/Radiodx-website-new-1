import type { Question, ExamCollection, CustomTestConfig } from '@/types';
import { allQuestions, questionMap, allTopics } from '@/data/questionBank';
import { examCollections as rawCollections } from '@/data/examStructure';
import { getAnsweredQuestionIds } from '@/utils/storage';

const topicToPaperMap: Record<string, string[]> = {
  'p1-paper1': ['Atomic Structure'],
  'p1-paper2': ['X-ray Production'],
  'p1-paper3': ['Radiation Protection'],
  'p1-paper4': ['Computed Tomography'],
  'p1-paper5': ['MRI'],
  'p1-paper6': ['Ultrasound'],
  'p1-paper7': ['Nuclear Medicine'],
  'p2-paper1': ['Atomic Structure', 'Radiation Dosimetry'],
  'p2-paper2': ['X-ray Production'],
  'p2-paper3': ['Digital Imaging'],
  'p2-paper4': ['Computed Tomography'],
  'p2-paper5': ['MRI'],
  'p2-paper6': ['Nuclear Medicine'],
  'p2-paper7': ['Radiation Dosimetry', 'Radiation Protection'],
  'p3-paper1': ['Clinical Imaging'],
  'p3-paper2': ['Clinical Imaging'],
  'p3-paper3': ['Clinical Imaging', 'Computed Tomography', 'MRI', 'Ultrasound'],
  'p3-paper4': ['Clinical Imaging', 'Digital Imaging'],
  'p3-paper5': ['Clinical Imaging'],
};

function getQuestionIdsForPaper(paperId: string): string[] {
  const topics = topicToPaperMap[paperId];
  if (!topics) return [];
  return allQuestions
    .filter((q) => topics.includes(q.topic) && q.published)
    .map((q) => q.id);
}

let _collections: ExamCollection[] | null = null;

export function getCollections(): ExamCollection[] {
  if (_collections) return _collections;
  _collections = rawCollections.map((col) => ({
    ...col,
    papers: col.papers.map((paper) => ({
      ...paper,
      questionIds: getQuestionIdsForPaper(paper.id),
    })),
  }));
  return _collections;
}

export function getPaperById(paperId: string) {
  for (const col of getCollections()) {
    const paper = col.papers.find((p) => p.id === paperId);
    if (paper) return paper;
  }
  return null;
}

export function getQuestionsForPaper(paperId: string): Question[] {
  const paper = getPaperById(paperId);
  if (!paper) return [];
  return paper.questionIds.map((id) => questionMap[id]).filter(Boolean);
}

export function buildCustomTest(config: CustomTestConfig): { questions: Question[]; requested: number; available: number } {
  let pool = allQuestions.filter((q) => q.published);

  if (config.difficulty !== 'any') {
    pool = pool.filter((q) => q.difficulty === config.difficulty);
  }

  if (config.topics.length > 0) {
    pool = pool.filter((q) => config.topics.includes(q.topic));
  }

  if (config.subtopics.length > 0) {
    pool = pool.filter((q) => config.subtopics.includes(q.subtopic));
  }

  if (config.excludePrevious) {
    const answered = getAnsweredQuestionIds();
    pool = pool.filter((q) => !answered.has(q.id));
  }

  const available = pool.length;

  if (config.randomize) {
    pool = [...pool].sort(() => Math.random() - 0.5);
  }

  let questions: Question[];
  if (config.numQuestions === 'all') {
    questions = pool;
  } else {
    questions = pool.slice(0, config.numQuestions);
  }

  return { questions, requested: config.numQuestions === 'all' ? available : config.numQuestions, available };
}

export function getTopicList(): string[] {
  return allTopics;
}
