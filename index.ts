export type Difficulty = 'Basic' | 'Intermediate' | 'Advanced' | 'Expert';

export type QuestionType =
  | 'single-best'
  | 'true-false'
  | 'multiple-response'
  | 'numerical'
  | 'assertion-reason'
  | 'clinical-scenario'
  | 'image-based'
  | 'anatomy-id'
  | 'ct-window'
  | 'calculation'
  | 'troubleshooting'
  | 'match-following';

export interface QuestionOption {
  id: string;
  text: string;
  explanation?: string;
}

export interface MatchPair {
  left: string;
  right: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options: QuestionOption[];
  correctOptionIds: string[];
  numericalAnswer?: number;
  numericalTolerance?: number;
  matchPairs?: MatchPair[];
  explanation: string;
  topic: string;
  subtopic: string;
  difficulty: Difficulty;
  marks: number;
  negativeMarks: number;
  estimatedTimeSec: number;
  formula?: string;
  imageUrl?: string;
  imageAlt?: string;
  imageCaption?: string;
  source?: string;
  learningObjective?: string;
  tags: string[];
  published: boolean;
}

export interface Paper {
  id: string;
  title: string;
  description: string;
  questionIds: string[];
  durationMin: number;
  defaultNumQuestions?: number;
}

export interface ExamCollection {
  id: string;
  title: string;
  papers: Paper[];
}

export type ExamMode = 'practice' | 'mock';

export interface ScoringConfig {
  correctMarks: number;
  incorrectMarks: number;
  unansweredMarks: number;
  negativeMarkingEnabled: boolean;
  negativeMarkingValue: number;
  multipleResponsePolicy: 'all-or-nothing' | 'partial-credit';
}

export interface QuestionState {
  questionId: string;
  selectedOptionIds: string[];
  numericalInput?: string;
  matchSelections?: Record<string, string>;
  markedForReview: boolean;
  visited: boolean;
  timeSpentSec: number;
}

export interface AttemptResult {
  totalMarks: number;
  marksObtained: number;
  percentage: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  attemptedCount: number;
  accuracy: number | null;
  completionRate: number;
  timeUsedSec: number;
  avgTimePerQuestionSec: number;
  topicPerformance: TopicPerformance[];
  difficultyPerformance: DifficultyPerformance[];
}

export interface TopicPerformance {
  topic: string;
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  percentage: number;
}

export interface DifficultyPerformance {
  difficulty: Difficulty;
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  percentage: number;
}

export interface SavedAttempt {
  id: string;
  paperId: string;
  mode: ExamMode;
  startedAt: string;
  submittedAt: string;
  result: AttemptResult;
  questionStates: QuestionState[];
}

export type ThemeMode = 'light' | 'dark';

export type View = 'start' | 'exam' | 'results';

export interface CustomTestConfig {
  numQuestions: number | 'all';
  difficulty: Difficulty | 'any';
  topics: string[];
  subtopics: string[];
  timed: boolean;
  durationMin: number;
  randomize: boolean;
  mode: ExamMode;
  excludePrevious: boolean;
}
