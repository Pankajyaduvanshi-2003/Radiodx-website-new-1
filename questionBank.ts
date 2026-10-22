import type { Question } from '@/types';
import { atomicStructureQuestions } from './questions/atomicStructure';
import { xrayProductionQuestions } from './questions/xrayProduction';
import { radiationProtectionQuestions } from './questions/radiationProtection';
import { computedTomographyQuestions } from './questions/computedTomography';
import { mriQuestions } from './questions/mri';
import { ultrasoundQuestions } from './questions/ultrasound';
import { nuclearMedicineQuestions } from './questions/nuclearMedicine';
import { digitalImagingQuestions } from './questions/digitalImaging';
import { dosimetryQuestions } from './questions/dosimetry';
import { clinicalImagingQuestions } from './questions/clinicalImaging';

export const allQuestions: Question[] = [
  ...atomicStructureQuestions,
  ...xrayProductionQuestions,
  ...radiationProtectionQuestions,
  ...computedTomographyQuestions,
  ...mriQuestions,
  ...ultrasoundQuestions,
  ...nuclearMedicineQuestions,
  ...digitalImagingQuestions,
  ...dosimetryQuestions,
  ...clinicalImagingQuestions,
];

export const questionMap: Record<string, Question> = Object.fromEntries(
  allQuestions.map((q) => [q.id, q]),
);

export const allTopics: string[] = Array.from(
  new Set(allQuestions.map((q) => q.topic)),
).sort();

export const allSubtopics: string[] = Array.from(
  new Set(allQuestions.map((q) => q.subtopic)),
).sort();

export function getQuestionsByTopic(topic: string): Question[] {
  return allQuestions.filter((q) => q.topic === topic);
}

export function getQuestionsByIds(ids: string[]): Question[] {
  return ids.map((id) => questionMap[id]).filter(Boolean);
}
