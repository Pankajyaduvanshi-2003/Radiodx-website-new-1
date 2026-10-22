import type { ThemeMode, SavedAttempt } from '@/types';

const THEME_KEY = 'radiodx-theme';
const ATTEMPTS_KEY = 'radiodx-attempts';
const DATA_VERSION = '1';

export function loadTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (raw === 'light' || raw === 'dark') return raw;
  } catch {
    // localStorage may be unavailable
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function loadAttempts(): SavedAttempt[] {
  try {
    const raw = localStorage.getItem(`${ATTEMPTS_KEY}-v${DATA_VERSION}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedAttempt[];
  } catch {
    return [];
  }
}

export function saveAttempt(attempt: SavedAttempt): void {
  try {
    const existing = loadAttempts();
    existing.unshift(attempt);
    // keep last 50 attempts
    const trimmed = existing.slice(0, 50);
    localStorage.setItem(`${ATTEMPTS_KEY}-v${DATA_VERSION}`, JSON.stringify(trimmed));
  } catch {
    // ignore
  }
}

export function getAttemptsByPaper(paperId: string): SavedAttempt[] {
  return loadAttempts().filter((a) => a.paperId === paperId);
}

export function clearAllAttempts(): void {
  try {
    localStorage.removeItem(`${ATTEMPTS_KEY}-v${DATA_VERSION}`);
  } catch {
    // ignore
  }
}

export function getAnsweredQuestionIds(): Set<string> {
  const ids = new Set<string>();
  for (const attempt of loadAttempts()) {
    for (const qs of attempt.questionStates) {
      if (qs.selectedOptionIds.length > 0 || qs.numericalInput) {
        ids.add(qs.questionId);
      }
    }
  }
  return ids;
}
