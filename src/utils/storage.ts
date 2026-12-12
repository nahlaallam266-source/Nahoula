import { AppState } from '../types';
import { createInitialAppState, getLocalDateKey } from '../data/defaults';

const STORAGE_KEY = 'yawmi_personal_app_v1';

export function loadAppState(): AppState {
  const fallback = createInitialAppState();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const today = getLocalDateKey();

    const merged: AppState = {
      ...fallback,
      ...parsed,
      userName: !parsed.userName || parsed.userName === 'أميرتي' ? 'نهلة' : parsed.userName,
      prayer: { ...fallback.prayer, ...(parsed.prayer ?? {}) },
      wird: { ...fallback.wird, ...(parsed.wird ?? {}) },
      alarm: { ...fallback.alarm, ...(parsed.alarm ?? {}) },
      course: { ...fallback.course, ...(parsed.course ?? {}) },
      skincare: { ...fallback.skincare, ...(parsed.skincare ?? {}) },
      wellness: { ...fallback.wellness, ...(parsed.wellness ?? {}) },
      adhkarItems: Array.isArray(parsed.adhkarItems) && parsed.adhkarItems.length > 0
        ? parsed.adhkarItems
        : fallback.adhkarItems,
      clients: Array.isArray(parsed.clients) && parsed.clients.length > 0
        ? parsed.clients
        : fallback.clients,
      todayTasks: Array.isArray(parsed.todayTasks) ? parsed.todayTasks : fallback.todayTasks,
    };

    if (merged.adhkarProgressDate !== today) {
      merged.adhkarProgressDate = today;
      merged.adhkarProgress = {};
      merged.wird.morningDone = false;
      merged.wird.eveningDone = false;
      merged.wird.sleepDone = false;
      merged.wird.quranPagesRead = 0;
    }

    if (merged.todayTasksDate !== today) {
      merged.todayTasksDate = today;
      merged.todayTasks = merged.todayTasks.map((t) => ({ ...t, done: false }));
    }

    if (merged.wellness.waterDate !== today) {
      merged.wellness.waterDate = today;
      merged.wellness.waterGlasses = 0;
    }

    return merged;
  } catch {
    return fallback;
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function exportBackupJson(state: AppState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nahoula-backup-${getLocalDateKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
