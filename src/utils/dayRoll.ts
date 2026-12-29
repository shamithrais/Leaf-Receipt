import type { DayRollEntry } from '../types/receipt';

const STORAGE_KEY = 'leaf-receipt-day-roll-v1';

export function loadDayRoll(): DayRollEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 20);
  } catch {
    return [];
  }
}

export function saveDayRoll(entries: DayRollEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, 20)));
  } catch {
    // Ignore storage quota or private browsing restrictions gracefully
  }
}
