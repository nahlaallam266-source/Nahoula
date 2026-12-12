import React, { useEffect, useState } from 'react';
import {
  AlarmClock,
  Bell,
  BookHeart,
  Check,
  ChevronLeft,
  Droplets,
  Flame,
  Heart,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Timer,
  Trash2,
} from 'lucide-react';
import { AppState, MoodId, TabId, WellnessState } from '../types';
import { formatCountdown, PrayerSchedule } from '../utils/prayer';
import { getLocalDateKey, PASSION_MESSAGES, RELIGIOUS_SERMONS } from '../data/defaults';
import { audioEngine } from '../utils/audio';

interface HomeViewProps {
  state: AppState;
  schedule: PrayerSchedule;
  nowMs: number;
  notificationPermission: NotificationPermission;
  onRequestNotifications: () => Promise<NotificationPermission>;
  onSendTestNotification: () => void;
  onNavigate: (tab: TabId) => void;
  onToggleQuickTask: (id: string) => void;
  onAddQuickTask: (title: string) => void;
  onDeleteQuickTask: (id: string) => void;
  onTriggerMandatoryAlarm: () => void;
  onUpdateWellness: (patch: Partial<WellnessState>) => void;
  onAddGratitude: (text: string) => void;
  onDeleteGratitude: (id: string) => void;
}

function getArabicGreeting(hour: number): { title: string; subtitle: string } {
  if (hour >= 4 && hour < 12) {
    return {
      title: 'صباح الورد والبركة',
      subtitle: 'يوم جديد يا نهلة تكتبي فيه قصة نجاحكِ بهدوء ويقين',
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      title: 'طاب نهاركِ بالخير',
      subtitle: 'خطوة صغيرة دلوقتي بتفرق كتير في باقي يومكِ',
    };
  }
  return {
    title: 'مساء السكينة والجمال',
    subtitle: 'وقت الهدوء والامتنان والاهتمام بنفسكِ يا نهولة',
  };
}

const MOODS: { id: MoodId; label: string }[] = [
  { id: 'inspired', label: 'متحمسة' },
  { id: 'need_push', label: 'محتاجة دفعة' },
  { id: 'tired', label: 'مرهقة شوية' },
];

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  schedule,
  nowMs,
  notificationPermission,
  onRequestNotifications,
  onSendTestNotification,
  onNavigate,
  onToggleQuickTask,
  onAddQuickTask,
  onDeleteQuickTask,
  onTriggerMandatoryAlarm,
  onUpdateWellness,
  onAddGratitude,
  onDeleteGratitude,
}) => {
  const [newTask, setNewTask] = useState('');
  const [gratitudeDraft, setGratitudeDraft] = useState('');

  // Focus Pomodoro timer state
  const [focusDurationMin, setFocusDurationMin] = useState(25);
  const [focusSecondsLeft, setFocusSecondsLeft] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);

  useEffect(() => {
    if (!focusRunning) return;
    const timer = window.setInterval(() => {
      setFocusSecondsLeft((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          audioEngine.playSuccessChime();
          onUpdateWellness({
            focusMinutesTotal: state.wellness.focusMinutesTotal + focusDurationMin,
          });
          return focusDurationMin * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [focusRunning, focusDurationMin, onUpdateWellness, state.wellness.focusMinutesTotal]);

  const now = new Date(nowMs);
  const greeting = getArabicGreeting(now.getHours());
  const todayKey = getLocalDateKey(now);
  const isGlycolicDay = state.skincare.glycolicWeekdays.includes(now.getDay());
  const alarmRemaining = Math.max(0, state.alarm.nextTriggerAt - nowMs);
  const todaySalawatSessions = state.alarm.dailyCompletions[todayKey] ?? 0;

  const moodMessages = PASSION_MESSAGES[state.wellness.mood];
  const currentPassion = moodMessages[state.wellness.passionIndex % moodMessages.length];
  const currentSermon = RELIGIOUS_SERMONS[state.wellness.sermonIndex % RELIGIOUS_SERMONS.length];

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    onAddQuickTask(newTask.trim());
    setNewTask('');
  };

  const handleAddGratitude = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gratitudeDraft.trim()) return;
    onAddGratitude(gratitudeDraft.trim());
    setGratitudeDraft('');
  };

  const focusMinPart = String(Math.floor(focusSecondsLeft / 60)).padStart(2, '0');
  const focusSecPart = String(focusSecondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-5">
      {/* Greeting + Next Prayer Hero */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl border border-[#B76E79]/15 bg-gradient-to-bl from-[#F7E3E6] via-[#FAF0ED] to-white p-6 dark:border-[#E09AA5]/15 dark:from-[#332127] dark:via-[#261B1F] dark:to-[#21181B] lg:col-span-7">
          <div className="flex items-center gap-3.5">
            <img
              src="/pwa-192x192.png"
              alt="شعار نهولة"
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-2xl object-cover shadow-sm"
            />
            <div>
              <h1 className="font-display text-2xl font-bold text-[#2B1E21] dark:text-[#FAF2F0]">
                {greeting.title} يا {state.userName}
              </h1>
              <p className="text-sm text-[#7A6368] dark:text-[#BEA9AE]">{greeting.subtitle}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#B76E79]/15 pt-4 text-xs text-[#7A6368] dark:border-[#E09AA5]/15 dark:text-[#BEA9AE]">
            <span>
              {now.toLocaleDateString('ar-EG', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </span>
            <div className="flex items-center gap-3">
              <span>
                سلسلة الورد: <strong className="text-[#4A5F4B] tabular-nums dark:text-[#9FC0A0]">{state.wird.streak} أيام</strong>
              </span>
              {notificationPermission !== 'granted' ? (
                <button
                  onClick={onRequestNotifications}
                  className="flex items-center gap-1 rounded-xl bg-[#9E5561] px-2.5 py-1 text-[11px] font-bold text-white"
                >
                  <Bell className="h-3 w-3" />
                  <span>تفعيل الإشعارات</span>
                </button>
              ) : (
                <button
                  onClick={onSendTestNotification}
                  className="flex items-center gap-1 rounded-xl bg-[#4A5F4B]/15 px-2.5 py-1 text-[11px] font-bold text-[#3E523F] dark:bg-[#8AA68B]/20 dark:text-[#D5E7D6]"
                >
                  <Bell className="h-3 w-3" />
                  <span>إشعار تشجيعي الآن</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Next Prayer Countdown Card */}
        <button
          onClick={() => onNavigate('prayer')}
          className="flex flex-col justify-between rounded-3xl bg-gradient-to-bl from-[#4A5F4B] to-[#3B4D3C] p-6 text-right text-white transition hover:brightness-105 lg:col-span-5"
        >
          <div className="flex w-full items-center justify-between text-xs text-[#E5EADC]">
            <span>الصلاة القادمة · {state.prayer.cityName.split('،')[0]}</span>
            <ChevronLeft className="h-4 w-4" />
          </div>

          <div className="my-3 flex items-baseline justify-between">
            <span className="font-display text-3xl font-bold">{schedule.nextPrayer.name}</span>
            <span className="font-display text-2xl font-bold tabular-nums text-[#F4D99A]">
              {schedule.formattedCountdown}
            </span>
          </div>

          <div className="text-xs text-[#E5EADC] tabular-nums">
            موعد الأذان: {schedule.nextPrayer.formattedTime}
          </div>
        </button>
      </section>

      {/* Passion Booster + Religious Sermon */}
      <section className="grid gap-4 lg:grid-cols-12">
        {/* Passion & Motivation for Nahla */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#B76E79]/20 bg-gradient-to-bl from-[#9E5561] to-[#7D3E49] p-5 text-white lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#FCE7EA]">
                <Flame className="h-4 w-4 text-[#F4D99A]" />
                <span>تجديد الشغف لنهلة</span>
              </div>
              <div className="flex items-center gap-1 rounded-xl bg-white/15 p-1">
                {MOODS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => onUpdateWellness({ mood: m.id, passionIndex: 0 })}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      state.wellness.mood === m.id
                        ? 'bg-white text-[#7D3E49]'
                        : 'text-[#FCE7EA] hover:bg-white/10'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <h2 className="font-display mt-3 text-lg font-bold">{currentPassion.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#FCE7EA]">{currentPassion.message}</p>

            <div className="mt-3 rounded-2xl bg-black/15 p-3 text-xs leading-relaxed text-[#F4D99A]">
              <strong>خطوة الـ 5 دقايق:</strong> {currentPassion.microWin}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <button
              onClick={() =>
                onUpdateWellness({ passionIndex: state.wellness.passionIndex + 1 })
              }
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-bold text-[#7D3E49] hover:bg-[#FAF2F0]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>رسالة تشجيع تانية</span>
            </button>
            <button
              onClick={() => onNavigate('clients')}
              className="text-xs font-semibold text-[#FCE7EA] underline underline-offset-4"
            >
              افتحي مساحة الشغل
            </button>
          </div>
        </div>

        {/* Daily Religious Sermon */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#5D735E]/25 bg-white p-5 dark:border-[#8AA68B]/20 dark:bg-[#21181B] lg:col-span-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#4A5F4B] dark:text-[#9FC0A0]">
                <BookHeart className="h-4 w-4" />
                <span>موعظة دينية وتذكرة قلبية</span>
              </div>
              <span className="text-[11px] text-[#7A6368] dark:text-[#BEA9AE]">
                {currentSermon.source}
              </span>
            </div>

            <h2 className="font-display mt-3 text-lg font-bold text-[#2B1E21] dark:text-[#FAF2F0]">
              {currentSermon.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5C4A4F] dark:text-[#D5C3C7]">
              {currentSermon.body}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#B76E79]/10 pt-3 dark:border-[#E09AA5]/10">
            <button
              onClick={() =>
                onUpdateWellness({ sermonIndex: state.wellness.sermonIndex + 1 })
              }
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#5D735E]/15 px-3.5 text-xs font-bold text-[#3E523F] hover:bg-[#5D735E]/25 dark:bg-[#8AA68B]/20 dark:text-[#D5E7D6]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>موعظة أخرى</span>
            </button>

            <button
              onClick={() =>
                onUpdateWellness({
                  sermonReminderHours: state.wellness.sermonReminderHours === 0 ? 3 : 0,
                  lastSermonAt: Date.now(),
                })
              }
              className="text-xs font-semibold text-[#7A6368] dark:text-[#BEA9AE]"
            >
              {state.wellness.sermonReminderHours > 0
                ? `إشعار موعظة كل ${state.wellness.sermonReminderHours} ساعات`
                : 'إشعار المواعظ متوقف'}
            </button>
          </div>
        </div>
      </section>

      {/* Salawat Mandatory Reminder + Skincare Alert */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#9E5561] dark:text-[#E09AA5]">
                <AlarmClock className="h-4 w-4" />
                <span>تذكير الصلاة على النبي ﷺ</span>
              </div>
              <h2 className="font-display mt-1 text-lg font-bold">
                اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ
              </h2>
            </div>
            <span className="font-display text-sm font-bold tabular-nums text-[#7A6368] dark:text-[#BEA9AE]">
              {state.alarm.enabled ? formatCountdown(alarmRemaining) : 'متوقف'}
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <span className="text-xs text-[#7A6368] tabular-nums dark:text-[#BEA9AE]">
              نفّذتيه اليوم: {todaySalawatSessions} مرات
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={onTriggerMandatoryAlarm}
                className="min-h-[40px] rounded-xl bg-[#F7E3E6] px-3.5 text-xs font-bold text-[#9E5561] hover:bg-[#F0D0D5] dark:bg-[#3A252B] dark:text-[#E9B0B9]"
              >
                اذكري الآن
              </button>
              <button
                onClick={() => onNavigate('alarm')}
                className="min-h-[40px] rounded-xl px-2.5 text-xs font-semibold text-[#7A6368] hover:bg-[#F7EFEA] dark:text-[#BEA9AE] dark:hover:bg-[#2A1F23]"
              >
                الإعدادات
              </button>
            </div>
          </div>
        </div>

        {/* Skincare Alert */}
        <button
          onClick={() => onNavigate('skincare')}
          className={`flex flex-col justify-between rounded-3xl border p-5 text-right transition ${
            isGlycolicDay
              ? 'border-[#9E5561]/30 bg-gradient-to-bl from-[#F7E3E6] to-white dark:border-[#E09AA5]/30 dark:from-[#3A252B] dark:to-[#21181B]'
              : 'border-[#B76E79]/15 bg-white dark:border-[#E09AA5]/15 dark:bg-[#21181B]'
          }`}
        >
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#9E5561] dark:text-[#E09AA5]">
              <Sparkles className="h-4 w-4" />
              <span>تنبيه العناية بالبشرة</span>
            </div>
            <ChevronLeft className="h-4 w-4 text-[#9E5561]" />
          </div>

          <div className="mt-2">
            <h2 className="font-display text-lg font-bold">
              {isGlycolicDay
                ? 'النهارده يوم الجليكوليك مع اليوريا'
                : 'روتين اليوريا والمرطب + الصنسكرين'}
            </h2>
            <p className="mt-1 text-xs text-[#7A6368] dark:text-[#BEA9AE]">
              {isGlycolicDay
                ? 'اضغطي لعرض ترتيب الخطوات ومدة الترك وتعليمات الحماية'
                : 'اضغطي لتسجيل روتين الصباح والمساء ومتابعة التقويم'}
            </p>
          </div>
        </button>
      </section>

      {/* Life-Changing Daily Habits: Focus Timer + Water Tracker */}
      <section className="grid gap-4 md:grid-cols-2">
        {/* Focus Pomodoro Timer */}
        <div className="rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#9E5561] dark:text-[#E09AA5]">
              <Timer className="h-4 w-4" />
              <span>مؤقت التركيز للشغل والمذاكرة</span>
            </div>
            <span className="text-xs text-[#7A6368] tabular-nums dark:text-[#BEA9AE]">
              إجمالي التركيز: {state.wellness.focusMinutesTotal} د
            </span>
          </div>

          <div className="my-4 flex items-center justify-between gap-4 rounded-2xl bg-[#FDF9F7] px-4 py-3 dark:bg-[#161012]">
            <span className="font-display text-3xl font-bold tabular-nums text-[#2B1E21] dark:text-[#FAF2F0]">
              {focusMinPart}:{focusSecPart}
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setFocusRunning((r) => !r)}
                className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#9E5561] px-4 text-xs font-bold text-white"
              >
                {focusRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{focusRunning ? 'إيقاف' : 'ابدئي'}</span>
              </button>
              <button
                onClick={() => {
                  setFocusRunning(false);
                  setFocusSecondsLeft(focusDurationMin * 60);
                }}
                aria-label="إعادة ضبط المؤقت"
                className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl bg-[#F7EFEA] text-[#5C4A4F] dark:bg-[#2A1F23] dark:text-[#D5C3C7]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[15, 25, 45].map((mins) => (
              <button
                key={mins}
                onClick={() => {
                  setFocusRunning(false);
                  setFocusDurationMin(mins);
                  setFocusSecondsLeft(mins * 60);
                }}
                className={`min-h-[38px] rounded-xl text-xs font-bold tabular-nums ${
                  focusDurationMin === mins
                    ? 'bg-[#4A5F4B] text-white dark:bg-[#8AA68B] dark:text-[#161012]'
                    : 'bg-[#F7EFEA] text-[#5C4A4F] dark:bg-[#2A1F23] dark:text-[#D5C3C7]'
                }`}
              >
                {mins} دقيقة
              </button>
            ))}
          </div>
        </div>

        {/* Daily Water Tracker */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#5B92A6]">
              <Droplets className="h-4 w-4" />
              <span>شرب المياه اليومي لنضارة بشرتكِ</span>
            </div>
            <span className="font-display text-sm font-bold tabular-nums">
              {state.wellness.waterGlasses} / {state.wellness.waterGoal} أكواب
            </span>
          </div>

          <div className="my-4 grid grid-cols-8 gap-1.5">
            {Array.from({ length: state.wellness.waterGoal }).map((_, i) => {
              const filled = i < state.wellness.waterGlasses;
              return (
                <button
                  key={i}
                  onClick={() => {
                    audioEngine.playTapFeedback();
                    onUpdateWellness({
                      waterGlasses: filled ? i : i + 1,
                    });
                  }}
                  aria-label={`كوب مياه ${i + 1}`}
                  className={`flex h-11 items-center justify-center rounded-xl transition ${
                    filled
                      ? 'bg-[#5B92A6] text-white'
                      : 'bg-[#F7EFEA] text-[#7A6368] dark:bg-[#2A1F23] dark:text-[#BEA9AE]'
                  }`}
                >
                  <Droplets className="h-4 w-4" />
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-[#7A6368] dark:text-[#BEA9AE]">
            <span>
              {state.wellness.waterGlasses >= state.wellness.waterGoal
                ? 'برافو يا نهلة! أتممتِ هدف المياه اليوم'
                : 'كل كوب مياه بيجدد طاقتكِ وبشرتكِ'}
            </span>
            <button
              onClick={() =>
                onUpdateWellness({
                  waterReminderMinutes: state.wellness.waterReminderMinutes === 0 ? 90 : 0,
                  lastWaterReminderAt: Date.now(),
                })
              }
              className="font-semibold text-[#5B92A6]"
            >
              {state.wellness.waterReminderMinutes > 0 ? 'تذكير كل 90 د' : 'تذكير متوقف'}
            </button>
          </div>
        </div>
      </section>

      {/* Today's Tasks + Daily Gratitude Journal */}
      <section className="grid gap-4 lg:grid-cols-2">
        {/* Today's Tasks */}
        <div className="rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">مهام النهارده</h2>
            <span className="text-xs text-[#7A6368] tabular-nums dark:text-[#BEA9AE]">
              {state.todayTasks.filter((t) => t.done).length} / {state.todayTasks.length} مكتملة
            </span>
          </div>

          <form onSubmit={handleAddTask} className="mb-4 flex gap-2">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="أضيفي مهمة سريعة لليوم..."
              className="min-h-[44px] flex-1 rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3.5 text-sm outline-none focus:border-[#9E5561] dark:border-[#E09AA5]/20 dark:bg-[#161012]"
            />
            <button
              type="submit"
              className="flex min-h-[44px] items-center gap-1 rounded-2xl bg-[#9E5561] px-4 text-xs font-bold text-white hover:bg-[#884450]"
            >
              <Plus className="h-4 w-4" />
              <span>إضافة</span>
            </button>
          </form>

          <div className="space-y-2">
            {state.todayTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-2 rounded-2xl bg-[#FDF9F7] px-3 py-2.5 dark:bg-[#161012]"
              >
                <button
                  onClick={() => onToggleQuickTask(task.id)}
                  className="flex flex-1 items-center gap-3 text-right"
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                      task.done
                        ? 'border-[#4A5F4B] bg-[#4A5F4B] text-white dark:border-[#8AA68B] dark:bg-[#8AA68B] dark:text-[#161012]'
                        : 'border-[#B76E79]/35'
                    }`}
                  >
                    {task.done && <Check className="h-4 w-4" />}
                  </span>
                  <span className={`text-sm font-medium ${task.done ? 'line-through opacity-55' : ''}`}>
                    {task.title}
                  </span>
                </button>
                <button
                  onClick={() => onDeleteQuickTask(task.id)}
                  aria-label="حذف المهمة"
                  className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#B94A5A] hover:bg-[#B94A5A]/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Gratitude & Reflection Journal */}
        <div className="rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Heart className="h-4 w-4 text-[#9E5561] dark:text-[#E09AA5]" />
              <h2 className="font-display text-lg font-bold">دفتر الامتنان والفضفضة</h2>
            </div>
            <span className="text-xs text-[#7A6368] dark:text-[#BEA9AE]">تغيير المزاج</span>
          </div>

          <form onSubmit={handleAddGratitude} className="mb-4 flex gap-2">
            <input
              type="text"
              value={gratitudeDraft}
              onChange={(e) => setGratitudeDraft(e.target.value)}
              placeholder="اكتبي نعمة أو حاجة حلوة حصلت النهارده يا نهلة..."
              className="min-h-[44px] flex-1 rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3.5 text-sm outline-none focus:border-[#9E5561] dark:border-[#E09AA5]/20 dark:bg-[#161012]"
            />
            <button
              type="submit"
              className="flex min-h-[44px] items-center gap-1 rounded-2xl bg-[#4A5F4B] px-4 text-xs font-bold text-white hover:bg-[#3E523F]"
            >
              <Plus className="h-4 w-4" />
              <span>حفظ</span>
            </button>
          </form>

          <div className="space-y-2">
            {state.wellness.gratitudeEntries.length === 0 ? (
              <p className="rounded-2xl bg-[#FDF9F7] p-4 text-xs leading-relaxed text-[#7A6368] dark:bg-[#161012] dark:text-[#BEA9AE]">
                تدوين نعمة واحدة يومياً يغيّر نظرتكِ للحياة ويعيد الشغف لقلبكِ. ابدئي بأول سطر الآن.
              </p>
            ) : (
              state.wellness.gratitudeEntries.slice(0, 4).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-[#FDF9F7] px-3.5 py-2.5 dark:bg-[#161012]"
                >
                  <div>
                    <div className="text-sm font-medium">{entry.text}</div>
                    <div className="text-[11px] text-[#7A6368] tabular-nums dark:text-[#BEA9AE]">
                      {entry.date}
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteGratitude(entry.id)}
                    aria-label="حذف"
                    className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#B94A5A] hover:bg-[#B94A5A]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
