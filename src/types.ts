export type TabId =
  | 'home'
  | 'prayer'
  | 'adhkar'
  | 'alarm'
  | 'clients'
  | 'course'
  | 'skincare';

export type AdhanSoundId = 'makkah' | 'madinah' | 'soft_chime';

export interface PrayerSettings {
  cityName: string;
  latitude: number;
  longitude: number;
  adhanSound: AdhanSoundId;
  muted: boolean;
  preReminderMinutes: number; // 0, 5, 10, 15, 20
}

export type AdhkarCategoryId = 'morning' | 'evening' | 'after_prayer' | 'sleep' | 'custom';

export interface DhikrItem {
  id: string;
  category: AdhkarCategoryId;
  text: string;
  targetCount: number;
  virtue?: string;
  isCustom?: boolean;
}

export interface WirdState {
  tasbihCount: number;
  tasbihPhrase: string;
  quranPagesRead: number;
  quranDailyGoal: number;
  morningDone: boolean;
  eveningDone: boolean;
  sleepDone: boolean;
  streak: number;
  lastCompletedDate: string | null;
  historyDates: string[]; // YYYY-MM-DD
}

export type MandatoryDhikrMode = 'salawat' | 'istighfar' | 'both';

export interface MandatoryAlarmSettings {
  enabled: boolean;
  intervalMinutes: number; // e.g., 15, 30, 45, 60
  targetTaps: number; // e.g., 5, 10, 33
  mode: MandatoryDhikrMode;
  lastTriggeredAt: number; // timestamp ms
  nextTriggerAt: number; // timestamp ms
  dailyCompletions: Record<string, number>; // YYYY-MM-DD -> count of sessions completed
  totalCompletedCount: number;
}

export type WorkStatus = 'todo' | 'in_progress' | 'done';
export type ContentType = 'post' | 'reel' | 'story' | 'carousel';

export interface ContentPlanItem {
  id: string;
  date: string; // YYYY-MM-DD
  type: ContentType;
  title: string;
  caption: string;
  status: WorkStatus;
}

export interface ClientTask {
  id: string;
  title: string;
  status: WorkStatus;
  deadline: string; // YYYY-MM-DD
}

export interface ClientLink {
  id: string;
  label: string;
  url: string;
}

export interface ClientFileRef {
  id: string;
  name: string;
  note: string;
}

export interface Client {
  id: string;
  name: string;
  industry: string;
  color: string; // hex color for calendar
  notes: string;
  contentPlan: ContentPlanItem[];
  tasks: ClientTask[];
  links: ClientLink[];
  files: ClientFileRef[];
}

export interface CourseTask {
  id: string;
  title: string;
  done: boolean;
}

export interface CourseLesson {
  id: string;
  module: string;
  title: string;
  durationMinutes: number;
  completed: boolean;
  notes: string;
  tasks: CourseTask[];
}

export interface CourseState {
  lessons: CourseLesson[];
  studyReminderTime: string; // HH:MM
  studyReminderEnabled: boolean;
}

export interface SkincareDayLog {
  morningDone: boolean;
  eveningDone: boolean;
  glycolicDone: boolean;
  sunscreenDone: boolean;
  note: string;
}

export interface SkincareState {
  glycolicWeekdays: number[]; // 0 = Sun, 1 = Mon, ... 6 = Sat (default [1, 4] Mon & Thu)
  morningProducts: string[];
  eveningProducts: string[];
  glycolicLeaveMinutes: number;
  logs: Record<string, SkincareDayLog>; // YYYY-MM-DD
}

export interface DailyQuickTask {
  id: string;
  title: string;
  done: boolean;
}

export type MoodId = 'inspired' | 'need_push' | 'tired';

export interface GratitudeEntry {
  id: string;
  date: string;
  text: string;
}

export interface WellnessState {
  mood: MoodId;
  waterGlasses: number;
  waterGoal: number;
  waterDate: string;
  waterReminderMinutes: number; // 0 = off, else e.g. 90
  lastWaterReminderAt: number;
  sermonReminderHours: number; // 0 = off, else e.g. 3
  lastSermonAt: number;
  sermonIndex: number;
  passionIndex: number;
  gratitudeEntries: GratitudeEntry[];
  focusMinutesTotal: number;
}

export interface AppState {
  userName: string;
  darkMode: boolean;
  prayer: PrayerSettings;
  adhkarItems: DhikrItem[];
  adhkarProgressDate: string;
  adhkarProgress: Record<string, number>; // id -> current taps today
  wird: WirdState;
  alarm: MandatoryAlarmSettings;
  clients: Client[];
  course: CourseState;
  skincare: SkincareState;
  todayTasks: DailyQuickTask[];
  todayTasksDate: string;
  wellness: WellnessState;
}
