import { useState } from 'react';
import { ChevronDown, ChevronRight, FileText, CheckCircle2, Clock, Award, X, Sliders } from 'lucide-react';
import type { ExamCollection, ExamMode } from '@/types';
import { getCollections } from '@/utils/examHelper';
import { getAttemptsByPaper } from '@/utils/storage';

interface SidebarProps {
  selectedPaperId: string | null;
  onSelectPaper: (paperId: string, mode: ExamMode) => void;
  onOpenCustomBuilder: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ selectedPaperId, onSelectPaper, onOpenCustomBuilder, isOpen, onClose }: SidebarProps) {
  const collections = getCollections();
  const [expanded, setExpanded] = useState<Set<string>>(new Set([collections[0]?.id]));

  const toggleCollection = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed left-0 top-14 z-30 h-[calc(100vh-3.5rem)] w-72 overflow-y-auto border-r border-slate-200 bg-white transition-transform duration-300 dark:border-slate-700 dark:bg-slate-900 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-3">
          <button
            onClick={() => {
              onOpenCustomBuilder();
              onClose();
            }}
            className="rdx-btn-primary mb-3 w-full"
          >
            <Sliders className="h-4 w-4" />
            Custom Test Builder
          </button>

          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Exam Collections
          </div>

          {collections.map((col) => (
            <CollectionItem
              key={col.id}
              collection={col}
              isExpanded={expanded.has(col.id)}
              onToggle={() => toggleCollection(col.id)}
              selectedPaperId={selectedPaperId}
              onSelectPaper={onSelectPaper}
            />
          ))}

          <div className="mt-4 rounded-lg bg-cyan-50 p-3 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            <div className="font-semibold text-slate-700 dark:text-slate-300">About RadioDx</div>
            <p className="mt-1">
              Practice and mock exams for radiology physics, imaging technology, and clinical practice.
              Questions cover diagnostic radiology, CT, MRI, ultrasound, nuclear medicine, radiation protection, and dosimetry.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

function CollectionItem({
  collection,
  isExpanded,
  onToggle,
  selectedPaperId,
  onSelectPaper,
}: {
  collection: ExamCollection;
  isExpanded: boolean;
  onToggle: () => void;
  selectedPaperId: string | null;
  onSelectPaper: (paperId: string, mode: ExamMode) => void;
}) {
  return (
    <div className="mb-1">
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
        aria-expanded={isExpanded}
      >
        {isExpanded ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronRight className="h-4 w-4 shrink-0" />}
        <span className="text-left leading-tight">{collection.title}</span>
      </button>

      <div className={`rdx-collapse ${isExpanded ? 'rdx-collapse-open' : ''}`}>
        <div className="ml-3 border-l border-slate-200 pl-2 dark:border-slate-700">
          {collection.papers.map((paper) => {
            const attempts = getAttemptsByPaper(paper.id);
            const bestScore = attempts.length > 0
              ? Math.max(...attempts.map((a) => a.result.percentage))
              : null;
            const completed = attempts.length > 0;
            const isActive = selectedPaperId === paper.id;
            const qCount = paper.questionIds.length;

            return (
              <button
                key={paper.id}
                onClick={() => onSelectPaper(paper.id, 'practice')}
                className={`rdx-nav-item !w-full !justify-start !py-2 ${
                  isActive ? 'rdx-nav-item-active' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <FileText className="h-3.5 w-3.5 shrink-0" />
                <div className="min-w-0 flex-1 text-left">
                  <div className="truncate text-xs font-medium leading-tight">{paper.title}</div>
                  <div className="mt-0.5 flex items-center gap-2 text-[10px] text-slate-400">
                    <span className="flex items-center gap-0.5">
                      <FileText className="h-2.5 w-2.5" />
                      {qCount}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Clock className="h-2.5 w-2.5" />
                      {paper.durationMin}m
                    </span>
                    {completed && (
                      <span className="flex items-center gap-0.5 text-green-500">
                        <CheckCircle2 className="h-2.5 w-2.5" />
                      </span>
                    )}
                    {bestScore !== null && (
                      <span className="flex items-center gap-0.5 text-cyan-600 dark:text-cyan-400">
                        <Award className="h-2.5 w-2.5" />
                        {bestScore.toFixed(0)}%
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SidebarToggleButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="fixed left-2 top-16 z-30 rounded-lg border border-slate-200 bg-white p-2 shadow-sm lg:hidden dark:border-slate-700 dark:bg-slate-900"
      aria-label="Open sidebar"
    >
      <X className="h-4 w-4 rotate-45" />
    </button>
  );
}
