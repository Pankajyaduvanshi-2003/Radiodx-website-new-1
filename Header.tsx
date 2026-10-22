import { Radio, Moon, Sun, Maximize2, Minimize2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ThemeMode, View } from '@/types';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  view: View;
  paperTitle: string;
  collectionTitle: string;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  examStatus: string;
  onPrevLesson?: () => void;
  onNextLesson?: () => void;
  onHome: () => void;
}

export function Header({
  theme,
  onToggleTheme,
  view,
  paperTitle,
  collectionTitle,
  isFullscreen,
  onToggleFullscreen,
  examStatus,
  onPrevLesson,
  onNextLesson,
  onHome,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <button
          onClick={onHome}
          className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded-lg"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-teal-600">
            <Radio className="h-5 w-5 text-white" />
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-sm font-bold leading-tight text-slate-800 dark:text-white">RadioDx</div>
            <div className="text-[10px] leading-tight text-slate-500 dark:text-slate-400">Radiodiagnosis Learning Platform</div>
          </div>
        </button>

        {view !== 'start' && collectionTitle && (
          <nav className="ml-2 hidden items-center gap-1 text-xs text-slate-500 md:flex dark:text-slate-400">
            <span className="text-slate-400">/</span>
            <span>{collectionTitle}</span>
            <span className="text-slate-400">/</span>
            <span className="font-medium text-slate-700 dark:text-slate-200">{paperTitle}</span>
          </nav>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        {view !== 'start' && (
          <>
            <button
              onClick={onPrevLesson}
              className="rdx-btn-secondary !px-2 !py-1.5"
              title="Previous lesson"
              aria-label="Previous lesson"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={onNextLesson}
              className="rdx-btn-secondary !px-2 !py-1.5"
              title="Next lesson"
              aria-label="Next lesson"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="mx-1 hidden items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 sm:flex dark:bg-slate-800 dark:text-slate-300">
              <span className={`h-2 w-2 rounded-full ${examStatus === 'In Progress' ? 'bg-amber-500' : examStatus === 'Completed' ? 'bg-green-500' : 'bg-slate-400'}`} />
              {examStatus}
            </div>
          </>
        )}
        <button
          onClick={onToggleFullscreen}
          className="rdx-btn-secondary !px-2 !py-1.5"
          title="Toggle fullscreen"
          aria-label="Toggle fullscreen"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
        <button
          onClick={onToggleTheme}
          className="rdx-btn-secondary !px-2 !py-1.5"
          title="Toggle theme"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
