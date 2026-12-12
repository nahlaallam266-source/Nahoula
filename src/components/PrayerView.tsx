import React, { useEffect, useState } from 'react';
import { Bell, Compass, MapPin, Volume2, VolumeX, Play } from 'lucide-react';
import { AdhanSoundId, PrayerSettings } from '../types';
import { PrayerSchedule } from '../utils/prayer';
import { audioEngine } from '../utils/audio';

interface PrayerViewProps {
  settings: PrayerSettings;
  schedule: PrayerSchedule;
  onUpdate: (patch: Partial<PrayerSettings>) => void;
  notificationPermission: NotificationPermission;
  onRequestNotifications: () => Promise<NotificationPermission>;
}

const ADHAN_OPTIONS: { id: AdhanSoundId; label: string; desc: string }[] = [
  { id: 'makkah', label: 'أذان مكي هادئ', desc: 'نغمة مقام حجاز وقورة' },
  { id: 'madinah', label: 'أذان فجر ناعم', desc: 'نغمة صبا دافئة وهادئة' },
  { id: 'soft_chime', label: 'تنبيه لطيف', desc: 'رنة موسيقية ناعمة بدون إطالة' },
];

const PRE_REMINDER_OPTIONS = [0, 5, 10, 15, 20];

export const PrayerView: React.FC<PrayerViewProps> = ({
  settings,
  schedule,
  onUpdate,
  notificationPermission,
  onRequestNotifications,
}) => {
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [compassActive, setCompassActive] = useState(false);

  useEffect(() => {
    if (!compassActive) return;
    const handler = (e: DeviceOrientationEvent) => {
      const webkitHeading = (e as unknown as { webkitCompassHeading?: number }).webkitCompassHeading;
      if (typeof webkitHeading === 'number') {
        setDeviceHeading(webkitHeading);
      } else if (typeof e.alpha === 'number') {
        setDeviceHeading((360 - e.alpha) % 360);
      }
    };
    window.addEventListener('deviceorientation', handler, true);
    return () => window.removeEventListener('deviceorientation', handler, true);
  }, [compassActive]);

  const enableCompass = async () => {
    const DOE = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (DOE && typeof DOE.requestPermission === 'function') {
      try {
        const res = await DOE.requestPermission();
        if (res === 'granted') setCompassActive(true);
      } catch {
        setCompassActive(true);
      }
    } else {
      setCompassActive(true);
    }
  };

  const needleRotation =
    deviceHeading !== null ? schedule.qiblaAngle - deviceHeading : schedule.qiblaAngle;

  return (
    <div className="space-y-5">
      {/* Hero Next Prayer Card - Sage & Gold spiritual palette */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-[#4A5F4B] via-[#576E58] to-[#3B4D3C] p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-[#E8DFC8]">
              <MapPin className="h-3.5 w-3.5" />
              <span>{settings.cityName}</span>
              <span aria-hidden="true">·</span>
              <span>الهيئة المصرية العامة للمساحة</span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight">
              الصلاة القادمة: {schedule.nextPrayer.name}
            </h2>
            <p className="text-sm text-[#E5EADC]">
              موعد الأذان: <span className="font-semibold tabular-nums">{schedule.nextPrayer.formattedTime}</span>
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
            <div className="text-[11px] text-[#E8DFC8]">متبقي على الأذان</div>
            <div className="font-display mt-0.5 text-2xl font-bold tabular-nums text-[#F4D99A]">
              {schedule.formattedCountdown}
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Daily Prayer Times List */}
        <section className="rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B] lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#2B1E21] dark:text-[#FAF2F0]">
              مواقيت اليوم
            </h3>
            <button
              onClick={() => onUpdate({ muted: !settings.muted })}
              className="flex min-h-[40px] items-center gap-2 rounded-xl border border-[#5D735E]/25 px-3 py-1.5 text-xs font-medium text-[#4A5F4B] transition hover:bg-[#5D735E]/10 dark:border-[#8AA68B]/30 dark:text-[#B9D1BA]"
            >
              {settings.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{settings.muted ? 'الأذان مكتوم' : 'الأذان مفعّل'}</span>
            </button>
          </div>

          <div className="divide-y divide-[#B76E79]/10 dark:divide-[#E09AA5]/10">
            {schedule.prayers.map((p) => {
              const isNext = p.id === schedule.nextPrayer.id;
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between py-3.5 transition ${
                    isNext
                      ? 'rounded-2xl bg-[#5D735E]/10 px-3 text-[#3E523F] dark:bg-[#8AA68B]/15 dark:text-[#D5E7D6]'
                      : 'px-1'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        isNext ? 'bg-[#C69C53]' : 'bg-[#5D735E]/30 dark:bg-[#8AA68B]/30'
                      }`}
                    />
                    <span className="font-display text-base font-semibold">{p.name}</span>
                    {isNext && (
                      <span className="text-xs text-[#9E7531] dark:text-[#DFB976]">· القادمة</span>
                    )}
                  </div>
                  <span className="font-display text-base font-bold tabular-nums">
                    {p.formattedTime}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Qibla & Audio Settings Column */}
        <div className="space-y-5 lg:col-span-5">
          {/* Qibla Compass */}
          <section className="rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">اتجاه القبلة</h3>
              <span className="text-xs font-medium text-[#5D735E] tabular-nums dark:text-[#9FC0A0]">
                {schedule.qiblaAngle}° جنوب شرق
              </span>
            </div>

            <div className="flex flex-col items-center py-3">
              <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-2 border-[#C69C53]/35 bg-[#FDF9F7] dark:bg-[#191214]">
                <span className="absolute top-2 text-[11px] font-bold text-[#7A6368] dark:text-[#BEA9AE]">شمال</span>
                <span className="absolute bottom-2 text-[11px] font-bold text-[#7A6368] dark:text-[#BEA9AE]">جنوب</span>
                <span className="absolute right-2.5 text-[11px] font-bold text-[#7A6368] dark:text-[#BEA9AE]">شرق</span>
                <span className="absolute left-2.5 text-[11px] font-bold text-[#7A6368] dark:text-[#BEA9AE]">غرب</span>

                <div
                  className="flex h-32 w-32 items-center justify-center transition-transform duration-300"
                  style={{ transform: `rotate(${needleRotation}deg)` }}
                >
                  <div className="relative flex h-full w-full flex-col items-center">
                    <div className="h-0 w-0 border-x-[9px] border-b-[48px] border-x-transparent border-b-[#4A5F4B] dark:border-b-[#8AA68B]" />
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C69C53] text-[9px] font-bold text-white shadow">
                      ك
                    </div>
                    <div className="h-10 w-1 rounded-b-full bg-[#B76E79]/35" />
                  </div>
                </div>
              </div>

              <p className="mt-3 text-center text-xs text-[#7A6368] dark:text-[#BEA9AE]">
                من مدينة بنها، اتجهي بزاوية <strong className="tabular-nums">{schedule.qiblaAngle}°</strong> نحو الجنوب الشرقي.
              </p>
              <button
                onClick={enableCompass}
                className="mt-3 flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#5D735E]/15 px-4 py-2 text-xs font-semibold text-[#3E523F] transition hover:bg-[#5D735E]/25 dark:bg-[#8AA68B]/20 dark:text-[#D5E7D6]"
              >
                <Compass className="h-4 w-4" />
                <span>{compassActive ? 'البوصلة الحية مفعلة' : 'تفعيل بوصلة الهاتف الحية'}</span>
              </button>
            </div>
          </section>

          {/* Adhan & Pre-Prayer Reminder Settings */}
          <section className="rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
            <h3 className="font-display mb-3 text-base font-bold">إعدادات الأذان والتنبيه</h3>

            <div className="space-y-3">
              <div>
                <div className="mb-2 text-xs font-medium text-[#7A6368] dark:text-[#BEA9AE]">
                  نغمة الأذان
                </div>
                <div className="space-y-2">
                  {ADHAN_OPTIONS.map((opt) => {
                    const active = settings.adhanSound === opt.id;
                    return (
                      <div
                        key={opt.id}
                        className={`flex items-center justify-between rounded-2xl border p-3 transition ${
                          active
                            ? 'border-[#5D735E] bg-[#5D735E]/10 dark:border-[#8AA68B] dark:bg-[#8AA68B]/15'
                            : 'border-[#B76E79]/15 dark:border-[#E09AA5]/15'
                        }`}
                      >
                        <button
                          onClick={() => onUpdate({ adhanSound: opt.id })}
                          className="flex-1 text-right"
                        >
                          <div className="text-sm font-semibold">{opt.label}</div>
                          <div className="text-xs text-[#7A6368] dark:text-[#BEA9AE]">{opt.desc}</div>
                        </button>
                        <button
                          onClick={() => audioEngine.playAdhanCall(opt.id, false)}
                          aria-label={`معاينة ${opt.label}`}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-[#FDF9F7] text-[#4A5F4B] hover:bg-[#5D735E]/15 dark:bg-[#161012] dark:text-[#B9D1BA]"
                        >
                          <Play className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-[#7A6368] dark:text-[#BEA9AE]">
                  التنبيه قبل الصلاة بـ
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {PRE_REMINDER_OPTIONS.map((mins) => {
                    const active = settings.preReminderMinutes === mins;
                    return (
                      <button
                        key={mins}
                        onClick={() => onUpdate({ preReminderMinutes: mins })}
                        className={`min-h-[42px] rounded-xl text-xs font-semibold transition ${
                          active
                            ? 'bg-[#4A5F4B] text-white dark:bg-[#8AA68B] dark:text-[#161012]'
                            : 'bg-[#F7EFEA] text-[#5C4A4F] dark:bg-[#2A1F23] dark:text-[#D5C3C7]'
                        }`}
                      >
                        {mins === 0 ? 'بدون' : `${mins} د`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {notificationPermission !== 'granted' && (
                <button
                  onClick={onRequestNotifications}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[#9E5561] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#884450]"
                >
                  <Bell className="h-4 w-4" />
                  <span>تفعيل إشعارات الأذان والتنبيهات</span>
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
