import React from 'react';
import { AlarmClock, Bell, CheckCircle2, Play, Sparkles } from 'lucide-react';
import { MandatoryAlarmSettings, MandatoryDhikrMode } from '../types';
import { getLocalDateKey } from '../data/defaults';
import { formatCountdown } from '../utils/prayer';

interface AlarmViewProps {
  alarm: MandatoryAlarmSettings;
  nowMs: number;
  onUpdate: (patch: Partial<MandatoryAlarmSettings>) => void;
  onTriggerTestNow: () => void;
  notificationPermission: NotificationPermission;
  onRequestNotifications: () => Promise<NotificationPermission>;
}

const INTERVAL_CHOICES = [15, 30, 45, 60, 90];
const TAP_CHOICES = [5, 10, 15, 33];
const MODE_CHOICES: { id: MandatoryDhikrMode; label: string; sample: string }[] = [
  { id: 'salawat', label: 'الصلاة على النبي ﷺ', sample: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ' },
  { id: 'istighfar', label: 'الاستغفار', sample: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ' },
  { id: 'both', label: 'تناوب (صلاة + استغفار)', sample: 'تنويع تلقائي في كل منبه' },
];

export const AlarmView: React.FC<AlarmViewProps> = ({
  alarm,
  nowMs,
  onUpdate,
  onTriggerTestNow,
  notificationPermission,
  onRequestNotifications,
}) => {
  const todayKey = getLocalDateKey();
  const todayCount = alarm.dailyCompletions[todayKey] ?? 0;
  const remainingMs = Math.max(0, alarm.nextTriggerAt - nowMs);

  const handleToggle = () => {
    const nextEnabled = !alarm.enabled;
    const now = Date.now();
    onUpdate({
      enabled: nextEnabled,
      lastTriggeredAt: now,
      nextTriggerAt: now + alarm.intervalMinutes * 60 * 1000,
    });
  };

  const handleIntervalChange = (mins: number) => {
    const now = Date.now();
    onUpdate({
      intervalMinutes: mins,
      nextTriggerAt: now + mins * 60 * 1000,
    });
  };

  return (
    <div className="space-y-5">
      {/* Main Alarm Status Hero */}
      <section className="rounded-3xl bg-gradient-to-bl from-[#9E5561] via-[#B76E79] to-[#8C4552] p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-[#FCE7EA]">
              <AlarmClock className="h-4 w-4" />
              <span>التذكير الإلزامي بالصلاة على النبي ﷺ والاستغفار</span>
            </div>
            <h2 className="font-display text-2xl font-bold">
              {alarm.enabled ? 'المنبه الإلزامي قيد التشغيل' : 'المنبه متوقف مؤقتاً'}
            </h2>
            <p className="text-sm text-[#FCE7EA]">
              {alarm.enabled
                ? `يرن كل ${alarm.intervalMinutes} دقيقة — ولا يُغلق إلا بعد تنفيذ ${alarm.targetTaps} مرات`
                : 'فعّلي المنبه ليذكّركِ بنغمة رنين وشاشة كاملة'}
            </p>
          </div>

          <button
            onClick={handleToggle}
            className={`min-h-[48px] rounded-2xl px-6 text-sm font-bold transition ${
              alarm.enabled
                ? 'bg-white text-[#8C4552] hover:bg-[#FAF2F0]'
                : 'bg-[#2B1E21] text-white hover:bg-[#1E1416]'
            }`}
          >
            {alarm.enabled ? 'إيقاف المنبه' : 'تفعيل المنبه'}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white/15 p-3.5 text-center backdrop-blur-sm">
            <div className="text-[11px] text-[#FCE7EA]">الرنّة القادمة خلال</div>
            <div className="font-display mt-1 text-xl font-bold tabular-nums">
              {alarm.enabled ? formatCountdown(remainingMs) : '--:--:--'}
            </div>
          </div>
          <div className="rounded-2xl bg-white/15 p-3.5 text-center backdrop-blur-sm">
            <div className="text-[11px] text-[#FCE7EA]">إنجاز النهارده</div>
            <div className="font-display mt-1 text-xl font-bold tabular-nums">
              {todayCount} مرات
            </div>
          </div>
          <div className="rounded-2xl bg-white/15 p-3.5 text-center backdrop-blur-sm">
            <div className="text-[11px] text-[#FCE7EA]">الإجمالي التراكمي</div>
            <div className="font-display mt-1 text-xl font-bold tabular-nums">
              {alarm.totalCompletedCount}
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Settings Panel */}
        <section className="space-y-5 rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B] lg:col-span-7">
          <div>
            <h3 className="font-display mb-2.5 text-base font-bold">الفاصل الزمني للتنبيه</h3>
            <div className="grid grid-cols-5 gap-2">
              {INTERVAL_CHOICES.map((mins) => {
                const active = alarm.intervalMinutes === mins;
                return (
                  <button
                    key={mins}
                    onClick={() => handleIntervalChange(mins)}
                    className={`min-h-[44px] rounded-2xl text-xs font-bold tabular-nums transition ${
                      active
                        ? 'bg-[#9E5561] text-white'
                        : 'bg-[#F7EFEA] text-[#5C4A4F] hover:bg-[#EFE1DC] dark:bg-[#2A1F23] dark:text-[#D5C3C7]'
                    }`}
                  >
                    {mins} د
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="font-display mb-2.5 text-base font-bold">عدد المرات المطلوب قبل الإغلاق</h3>
            <div className="grid grid-cols-4 gap-2">
              {TAP_CHOICES.map((taps) => {
                const active = alarm.targetTaps === taps;
                return (
                  <button
                    key={taps}
                    onClick={() => onUpdate({ targetTaps: taps })}
                    className={`min-h-[44px] rounded-2xl text-xs font-bold tabular-nums transition ${
                      active
                        ? 'bg-[#4A5F4B] text-white dark:bg-[#8AA68B] dark:text-[#161012]'
                        : 'bg-[#F7EFEA] text-[#5C4A4F] hover:bg-[#EFE1DC] dark:bg-[#2A1F23] dark:text-[#D5C3C7]'
                    }`}
                  >
                    {taps} مرات
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="font-display mb-2.5 text-base font-bold">نوع الذكر في المنبه</h3>
            <div className="space-y-2">
              {MODE_CHOICES.map((m) => {
                const active = alarm.mode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => onUpdate({ mode: m.id })}
                    className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-right transition ${
                      active
                        ? 'border-[#9E5561] bg-[#9E5561]/10 dark:border-[#E09AA5] dark:bg-[#E09AA5]/10'
                        : 'border-[#B76E79]/15 dark:border-[#E09AA5]/15'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold">{m.label}</div>
                      <div className="text-xs text-[#7A6368] dark:text-[#BEA9AE]">{m.sample}</div>
                    </div>
                    {active && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#9E5561] dark:text-[#E09AA5]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Test & Background Reliability */}
        <section className="flex flex-col justify-between space-y-4 rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B] lg:col-span-5">
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold">تشغيل تجريبي وصلاحيات الخلفية</h3>
            <p className="text-sm leading-relaxed text-[#7A6368] dark:text-[#BEA9AE]">
              عند موعد الرنين، يعمل جرس المنبه وتظهر شاشة كاملة لا يمكن إغلاقها إلا بعد إتمام الذكر والضغط على «تم». وإذا كان الهاتف في وضع السكون أو التطبيق مغلقاً، يتم احتساب الوقت الفائت تلقائياً مع إرسال إشعار منبثق فور حلول الموعد.
            </p>

            {notificationPermission !== 'granted' && (
              <button
                onClick={onRequestNotifications}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[#9E5561]/30 bg-[#F7E3E6]/60 px-4 text-xs font-bold text-[#9E5561] transition hover:bg-[#F7E3E6] dark:bg-[#3A252B] dark:text-[#E9B0B9]"
              >
                <Bell className="h-4 w-4" />
                <span>منح صلاحية الإشعارات والتنبيهات الدقيقة</span>
              </button>
            )}
          </div>

          <button
            onClick={onTriggerTestNow}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#9E5561] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#884450] active:scale-[0.98]"
          >
            <Play className="h-4 w-4" />
            <span>جرّبي شاشة المنبه الإلزامي الآن</span>
          </button>

          <div className="rounded-2xl bg-[#FDF9F7] p-3.5 text-xs text-[#7A6368] dark:bg-[#161012] dark:text-[#BEA9AE]">
            <div className="flex items-center gap-1.5 font-semibold text-[#5D735E] dark:text-[#9FC0A0]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>سجل آخر 7 أيام</span>
            </div>
            <div className="mt-2 grid grid-cols-7 gap-1.5 text-center">
              {Array.from({ length: 7 }).map((_, idx) => {
                const d = new Date();
                d.setDate(d.getDate() - (6 - idx));
                const key = getLocalDateKey(d);
                const val = alarm.dailyCompletions[key] ?? 0;
                const dayLabel = d.toLocaleDateString('ar-EG', { weekday: 'narrow' });
                return (
                  <div
                    key={key}
                    className={`rounded-xl py-2 ${
                      val > 0
                        ? 'bg-[#5D735E]/15 text-[#3E523F] dark:bg-[#8AA68B]/20 dark:text-[#D5E7D6]'
                        : 'bg-white dark:bg-[#21181B]'
                    }`}
                  >
                    <div className="text-[10px]">{dayLabel}</div>
                    <div className="font-display text-xs font-bold tabular-nums">{val}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
