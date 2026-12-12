import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlarmClock,
  BookOpen,
  Briefcase,
  GraduationCap,
  Home,
  Moon,
  Settings,
  Sparkles,
  Sun,
  WifiOff,
} from 'lucide-react';
import { AppState, Client, TabId, WellnessState } from './types';
import { getLocalDateKey, PASSION_MESSAGES, RELIGIOUS_SERMONS } from './data/defaults';
import { loadAppState, saveAppState } from './utils/storage';
import { getPrayerSchedule } from './utils/prayer';
import { audioEngine } from './utils/audio';
import { useNotifications } from './hooks/useNotifications';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { HomeView } from './components/HomeView';
import { PrayerView } from './components/PrayerView';
import { AdhkarView } from './components/AdhkarView';
import { AlarmView } from './components/AlarmView';
import { ClientsView } from './components/ClientsView';
import { CourseView } from './components/CourseView';
import { SkincareView } from './components/SkincareView';
import { MandatoryAlarmOverlay } from './components/MandatoryAlarmOverlay';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SettingsModal } from './components/SettingsModal';

const NAV_ITEMS: { id: TabId; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'الرئيسية', shortLabel: 'الرئيسية', icon: Home },
  { id: 'prayer', label: 'مواقيت الصلاة', shortLabel: 'الصلاة', icon: Moon },
  { id: 'adhkar', label: 'الأذكار والورد', shortLabel: 'الأذكار', icon: BookOpen },
  { id: 'alarm', label: 'التذكير الإلزامي', shortLabel: 'المنبه', icon: AlarmClock },
  { id: 'clients', label: 'العملاء والشغل', shortLabel: 'العملاء', icon: Briefcase },
  { id: 'course', label: 'كورس الماركتنج', shortLabel: 'الكورس', icon: GraduationCap },
  { id: 'skincare', label: 'العناية بالبشرة', shortLabel: 'البشرة', icon: Sparkles },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [alarmOverlayOpen, setAlarmOverlayOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const isOnline = useOnlineStatus();
  const { permission, requestPermission, sendNotification } = useNotifications();
  const firedFlagsRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.darkMode ? '#161012' : '#FDF9F7');
    }
  }, [state.darkMode]);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const prayerSchedule = useMemo(
    () => getPrayerSchedule(state.prayer.latitude, state.prayer.longitude, new Date(nowMs)),
    [state.prayer.latitude, state.prayer.longitude, nowMs]
  );

  const handleUpdateWellness = useCallback((patch: Partial<WellnessState>) => {
    setState((prev) => ({
      ...prev,
      wellness: { ...prev.wellness, ...patch },
    }));
  }, []);

  const handleSendTestNotification = useCallback(async () => {
    let perm = permission;
    if (perm !== 'granted') {
      perm = await requestPermission();
    }
    const list = PASSION_MESSAGES[state.wellness.mood];
    const msg = list[state.wellness.passionIndex % list.length];
    audioEngine.playSuccessChime();
    if (perm === 'granted') {
      await sendNotification(
        `رسالة ليكِ يا ${state.userName} ✨`,
        `${msg.title} — ${msg.microWin}`,
        'nahoula-encouragement'
      );
    }
  }, [permission, requestPermission, sendNotification, state.userName, state.wellness.mood, state.wellness.passionIndex]);

  useEffect(() => {
    const checkTimers = (currentMs: number) => {
      const nowDate = new Date(currentMs);
      const todayKey = getLocalDateKey(nowDate);

      // 1. Mandatory Dhikr Alarm
      if (state.alarm.enabled && !alarmOverlayOpen && currentMs >= state.alarm.nextTriggerAt) {
        setAlarmOverlayOpen(true);
        sendNotification(
          'تذكير إلزامي · نهولة',
          `يا ${state.userName}، حان وقت الصلاة على النبي ﷺ والاستغفار.`,
          'mandatory-dhikr',
          true
        );
      }

      // 2. Exact Prayer Time & Pre-Reminder
      const schedule = getPrayerSchedule(state.prayer.latitude, state.prayer.longitude, nowDate);
      schedule.prayers.forEach((p) => {
        if (!p.isFard) return;
        const diffMs = p.time.getTime() - currentMs;

        const adhanKey = `adhan-${todayKey}-${p.id}`;
        if (diffMs <= 0 && diffMs > -30000 && !firedFlagsRef.current[adhanKey]) {
          firedFlagsRef.current[adhanKey] = true;
          audioEngine.playAdhanCall(state.prayer.adhanSound, state.prayer.muted);
          sendNotification(
            `حان الآن موعد أذان ${p.name}`,
            `حسب توقيت ${state.prayer.cityName}`,
            adhanKey
          );
        }

        if (state.prayer.preReminderMinutes > 0) {
          const preMs = state.prayer.preReminderMinutes * 60 * 1000;
          const preKey = `pre-${todayKey}-${p.id}`;
          if (diffMs > 0 && diffMs <= preMs && diffMs > preMs - 30000 && !firedFlagsRef.current[preKey]) {
            firedFlagsRef.current[preKey] = true;
            audioEngine.playSuccessChime();
            sendNotification(
              `اقتربت صلاة ${p.name}`,
              `متبقي ${state.prayer.preReminderMinutes} دقائق على الأذان يا ${state.userName}`,
              preKey
            );
          }
        }
      });

      // 3. Course study reminder
      if (state.course.studyReminderEnabled && state.course.studyReminderTime) {
        const hhmm = `${String(nowDate.getHours()).padStart(2, '0')}:${String(nowDate.getMinutes()).padStart(2, '0')}`;
        const studyKey = `study-${todayKey}-${hhmm}`;
        if (hhmm === state.course.studyReminderTime && nowDate.getSeconds() < 15 && !firedFlagsRef.current[studyKey]) {
          firedFlagsRef.current[studyKey] = true;
          audioEngine.playSuccessChime();
          sendNotification(
            `ميعاد مذاكرة كورس الماركتنج يا ${state.userName}`,
            '30 دقيقة مركزة النهارده بتبني مستقبلكِ وشغفكِ.',
            studyKey
          );
        }
      }

      // 4. Periodic Religious Sermon & Encouragement notification
      if (state.wellness.sermonReminderHours > 0) {
        const sermonIntervalMs = state.wellness.sermonReminderHours * 60 * 60 * 1000;
        if (currentMs - state.wellness.lastSermonAt >= sermonIntervalMs) {
          const nextIdx = (state.wellness.sermonIndex + 1) % RELIGIOUS_SERMONS.length;
          const sermon = RELIGIOUS_SERMONS[nextIdx];
          setState((prev) => ({
            ...prev,
            wellness: {
              ...prev.wellness,
              lastSermonAt: currentMs,
              sermonIndex: nextIdx,
            },
          }));
          sendNotification(`موعظة وتذكرة ليكِ يا ${state.userName}`, `${sermon.title}: ${sermon.body}`, 'nahoula-sermon');
        }
      }

      // 5. Water reminder notification
      if (state.wellness.waterReminderMinutes > 0) {
        const waterIntervalMs = state.wellness.waterReminderMinutes * 60 * 1000;
        if (currentMs - state.wellness.lastWaterReminderAt >= waterIntervalMs) {
          setState((prev) => ({
            ...prev,
            wellness: {
              ...prev.wellness,
              lastWaterReminderAt: currentMs,
            },
          }));
          sendNotification(
            `اشربي كوباية مية يا ${state.userName}`,
            'الترطيب بيجدد نشاطكِ ونضارة بشرتكِ.',
            'nahoula-water'
          );
        }
      }
    };

    const interval = window.setInterval(() => {
      const t = Date.now();
      setNowMs(t);
      checkTimers(t);
    }, 1000);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const t = Date.now();
        setNowMs(t);
        checkTimers(t);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [
    state.alarm.enabled,
    state.alarm.nextTriggerAt,
    state.prayer.latitude,
    state.prayer.longitude,
    state.prayer.adhanSound,
    state.prayer.muted,
    state.prayer.preReminderMinutes,
    state.prayer.cityName,
    state.course.studyReminderEnabled,
    state.course.studyReminderTime,
    state.wellness.sermonReminderHours,
    state.wellness.lastSermonAt,
    state.wellness.sermonIndex,
    state.wellness.waterReminderMinutes,
    state.wellness.lastWaterReminderAt,
    state.userName,
    alarmOverlayOpen,
    sendNotification,
  ]);

  const handleCompleteMandatoryAlarm = () => {
    const now = Date.now();
    const todayKey = getLocalDateKey(new Date(now));
    setAlarmOverlayOpen(false);
    setState((prev) => ({
      ...prev,
      alarm: {
        ...prev.alarm,
        lastTriggeredAt: now,
        nextTriggerAt: now + prev.alarm.intervalMinutes * 60 * 1000,
        totalCompletedCount: prev.alarm.totalCompletedCount + 1,
        dailyCompletions: {
          ...prev.alarm.dailyCompletions,
          [todayKey]: (prev.alarm.dailyCompletions[todayKey] ?? 0) + 1,
        },
      },
    }));
  };

  const handleUpdateClient = (clientId: string, updater: (prev: Client) => Client) => {
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => (c.id === clientId ? updater(c) : c)),
    }));
  };

  const handleAddClient = (name: string, industry: string, color: string) => {
    const newClient: Client = {
      id: `client-${Date.now()}`,
      name,
      industry,
      color,
      notes: '',
      contentPlan: [],
      tasks: [],
      links: [],
      files: [],
    };
    setState((prev) => ({
      ...prev,
      clients: [newClient, ...prev.clients],
    }));
  };

  const handleDeleteClient = (clientId: string) => {
    setState((prev) => ({
      ...prev,
      clients: prev.clients.filter((c) => c.id !== clientId),
    }));
  };

  const handleCompleteTodayWird = () => {
    const todayKey = getLocalDateKey();
    setState((prev) => {
      if (prev.wird.lastCompletedDate === todayKey) return prev;
      audioEngine.playSuccessChime();
      return {
        ...prev,
        wird: {
          ...prev.wird,
          streak: prev.wird.streak + 1,
          lastCompletedDate: todayKey,
          historyDates: [...prev.wird.historyDates, todayKey],
        },
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#FDF9F7] text-[#2B1E21] transition-colors duration-200 dark:bg-[#161012] dark:text-[#FAF2F0]">
      {/* Compact Sticky Mobile & Desktop Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#B76E79]/15 bg-[#FDF9F7]/90 backdrop-blur-md dark:border-[#E09AA5]/15 dark:bg-[#161012]/90">
        <div className="mx-auto flex h-[52px] max-w-7xl items-center justify-between gap-4 px-4">
          <button
            onClick={() => setActiveTab('home')}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          >
            <img
              src="/pwa-192x192.png"
              alt="نهولة"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-full object-cover shadow-sm"
            />
            <span className="font-display text-lg font-bold tracking-tight text-[#9E5561] dark:text-[#E09AA5]">
              نهولة
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-2">
            <PWAInstallButton />

            <button
              onClick={() => setState((prev) => ({ ...prev, darkMode: !prev.darkMode }))}
              aria-label={state.darkMode ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#7A6368] hover:bg-[#F7EFEA] dark:text-[#BEA9AE] dark:hover:bg-[#2A1F23]"
            >
              {state.darkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            <button
              onClick={() => setSettingsOpen(true)}
              aria-label="الإعدادات والنسخ الاحتياطي"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#7A6368] hover:bg-[#F7EFEA] dark:text-[#BEA9AE] dark:hover:bg-[#2A1F23]"
            >
              <Settings className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Layout */}
      <div className="mx-auto flex max-w-7xl gap-6 px-4 pt-4 pb-24 lg:pb-10">
        <aside className="hidden w-60 shrink-0 lg:block">
          <nav className="sticky top-20 space-y-1.5 rounded-3xl border border-[#B76E79]/15 bg-white p-3 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-3.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-[#9E5561] text-white shadow-sm'
                      : 'text-[#5C4A4F] hover:bg-[#F7EFEA] dark:text-[#D5C3C7] dark:hover:bg-[#2A1F23]'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'home' && (
                <HomeView
                  state={state}
                  schedule={prayerSchedule}
                  nowMs={nowMs}
                  notificationPermission={permission}
                  onRequestNotifications={requestPermission}
                  onSendTestNotification={handleSendTestNotification}
                  onNavigate={setActiveTab}
                  onToggleQuickTask={(id) =>
                    setState((prev) => ({
                      ...prev,
                      todayTasks: prev.todayTasks.map((t) =>
                        t.id === id ? { ...t, done: !t.done } : t
                      ),
                    }))
                  }
                  onAddQuickTask={(title) =>
                    setState((prev) => ({
                      ...prev,
                      todayTasks: [
                        ...prev.todayTasks,
                        { id: `qt-${Date.now()}`, title, done: false },
                      ],
                    }))
                  }
                  onDeleteQuickTask={(id) =>
                    setState((prev) => ({
                      ...prev,
                      todayTasks: prev.todayTasks.filter((t) => t.id !== id),
                    }))
                  }
                  onTriggerMandatoryAlarm={() => setAlarmOverlayOpen(true)}
                  onUpdateWellness={handleUpdateWellness}
                  onAddGratitude={(text) =>
                    setState((prev) => ({
                      ...prev,
                      wellness: {
                        ...prev.wellness,
                        gratitudeEntries: [
                          { id: `g-${Date.now()}`, date: getLocalDateKey(), text },
                          ...prev.wellness.gratitudeEntries,
                        ],
                      },
                    }))
                  }
                  onDeleteGratitude={(id) =>
                    setState((prev) => ({
                      ...prev,
                      wellness: {
                        ...prev.wellness,
                        gratitudeEntries: prev.wellness.gratitudeEntries.filter(
                          (g) => g.id !== id
                        ),
                      },
                    }))
                  }
                />
              )}

              {activeTab === 'prayer' && (
                <PrayerView
                  settings={state.prayer}
                  schedule={prayerSchedule}
                  onUpdate={(patch) =>
                    setState((prev) => ({ ...prev, prayer: { ...prev.prayer, ...patch } }))
                  }
                  notificationPermission={permission}
                  onRequestNotifications={requestPermission}
                />
              )}

              {activeTab === 'adhkar' && (
                <AdhkarView
                  items={state.adhkarItems}
                  progress={state.adhkarProgress}
                  wird={state.wird}
                  onTapDhikr={(id, target) =>
                    setState((prev) => {
                      const curr = prev.adhkarProgress[id] ?? 0;
                      const next = Math.min(target, curr + 1);
                      if (next === target) {
                        audioEngine.playSuccessChime();
                      }
                      return {
                        ...prev,
                        adhkarProgress: { ...prev.adhkarProgress, [id]: next },
                      };
                    })
                  }
                  onResetDhikr={(id) =>
                    setState((prev) => ({
                      ...prev,
                      adhkarProgress: { ...prev.adhkarProgress, [id]: 0 },
                    }))
                  }
                  onAddCustomDhikr={(text, targetCount) =>
                    setState((prev) => ({
                      ...prev,
                      adhkarItems: [
                        {
                          id: `custom-${Date.now()}`,
                          category: 'custom',
                          text,
                          targetCount,
                          isCustom: true,
                        },
                        ...prev.adhkarItems,
                      ],
                    }))
                  }
                  onDeleteCustomDhikr={(id) =>
                    setState((prev) => ({
                      ...prev,
                      adhkarItems: prev.adhkarItems.filter((d) => d.id !== id),
                    }))
                  }
                  onUpdateWird={(patch) =>
                    setState((prev) => ({ ...prev, wird: { ...prev.wird, ...patch } }))
                  }
                  onCompleteTodayWird={handleCompleteTodayWird}
                />
              )}

              {activeTab === 'alarm' && (
                <AlarmView
                  alarm={state.alarm}
                  nowMs={nowMs}
                  onUpdate={(patch) =>
                    setState((prev) => ({ ...prev, alarm: { ...prev.alarm, ...patch } }))
                  }
                  onTriggerTestNow={() => setAlarmOverlayOpen(true)}
                  notificationPermission={permission}
                  onRequestNotifications={requestPermission}
                />
              )}

              {activeTab === 'clients' && (
                <ClientsView
                  clients={state.clients}
                  onUpdateClient={handleUpdateClient}
                  onAddClient={handleAddClient}
                  onDeleteClient={handleDeleteClient}
                />
              )}

              {activeTab === 'course' && (
                <CourseView
                  course={state.course}
                  onUpdateCourse={(updater) =>
                    setState((prev) => ({ ...prev, course: updater(prev.course) }))
                  }
                />
              )}

              {activeTab === 'skincare' && (
                <SkincareView
                  skincare={state.skincare}
                  onUpdateSkincare={(updater) =>
                    setState((prev) => ({ ...prev, skincare: updater(prev.skincare) }))
                  }
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Fixed Bottom Tab Bar on Mobile */}
      <nav
        aria-label="التنقل الرئيسي"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#B76E79]/15 bg-white/95 pb-safe backdrop-blur-md dark:border-[#E09AA5]/15 dark:bg-[#1B1316]/95 lg:hidden"
      >
        <div className="mx-auto grid h-[58px] max-w-xl grid-cols-7 items-center px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-[46px] flex-col items-center justify-center rounded-xl transition ${
                  active
                    ? 'text-[#9E5561] dark:text-[#E09AA5]'
                    : 'text-[#7A6368] hover:text-[#2B1E21] dark:text-[#BEA9AE] dark:hover:text-[#FAF2F0]'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
                <span className="mt-0.5 whitespace-nowrap text-[10px] font-bold tracking-tight">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Offline Indicator */}
      {!isOnline && (
        <div className="fixed bottom-20 left-4 z-40 flex items-center gap-2 rounded-xl bg-[#8A6118] px-3 py-1.5 text-xs font-semibold text-white shadow-lg lg:bottom-4">
          <WifiOff className="h-3.5 w-3.5" />
          <span>وضع عدم الاتصال — البيانات محفوظة محلياً</span>
        </div>
      )}

      {/* Full-Screen Mandatory Dhikr Overlay */}
      <MandatoryAlarmOverlay
        open={alarmOverlayOpen}
        mode={state.alarm.mode}
        targetTaps={state.alarm.targetTaps}
        sessionIndex={state.alarm.totalCompletedCount}
        onComplete={handleCompleteMandatoryAlarm}
      />

      {/* Settings & Backup Modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        state={state}
        onUpdateUserName={(name) => setState((prev) => ({ ...prev, userName: name }))}
        onUpdateWellness={handleUpdateWellness}
        onImportState={(imported) => setState(imported)}
        notificationPermission={permission}
        onRequestNotifications={requestPermission}
        onSendTestNotification={handleSendTestNotification}
      />
    </div>
  );
}
