import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { SkincareDayLog, SkincareState } from '../types';
import { getLocalDateKey } from '../data/defaults';

interface SkincareViewProps {
  skincare: SkincareState;
  onUpdateSkincare: (updater: (prev: SkincareState) => SkincareState) => void;
}

const WEEKDAYS = [
  { id: 6, label: 'السبت' },
  { id: 0, label: 'الأحد' },
  { id: 1, label: 'الإثنين' },
  { id: 2, label: 'الثلاثاء' },
  { id: 3, label: 'الأربعاء' },
  { id: 4, label: 'الخميس' },
  { id: 5, label: 'الجمعة' },
];

const EMPTY_LOG: SkincareDayLog = {
  morningDone: false,
  eveningDone: false,
  glycolicDone: false,
  sunscreenDone: false,
  note: '',
};

export const SkincareView: React.FC<SkincareViewProps> = ({ skincare, onUpdateSkincare }) => {
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const [selectedDayKey, setSelectedDayKey] = useState(todayKey);

  const selectedDateObj = new Date(`${selectedDayKey}T12:00:00`);
  const isGlycolicDay = skincare.glycolicWeekdays.includes(today.getDay());
  const selectedIsGlycolicDay = skincare.glycolicWeekdays.includes(selectedDateObj.getDay());

  const currentLog = skincare.logs[selectedDayKey] ?? EMPTY_LOG;

  const updateDayLog = (patch: Partial<SkincareDayLog>) => {
    onUpdateSkincare((prev) => ({
      ...prev,
      logs: {
        ...prev.logs,
        [selectedDayKey]: {
          ...(prev.logs[selectedDayKey] ?? EMPTY_LOG),
          ...patch,
        },
      },
    }));
  };

  const toggleGlycolicWeekday = (dayId: number) => {
    onUpdateSkincare((prev) => {
      const exists = prev.glycolicWeekdays.includes(dayId);
      return {
        ...prev,
        glycolicWeekdays: exists
          ? prev.glycolicWeekdays.filter((d) => d !== dayId)
          : [...prev.glycolicWeekdays, dayId],
      };
    });
  };

  // Monthly adherence calendar
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDayWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  return (
    <div className="space-y-5">
      {/* Glycolic Acid Alert Banner */}
      {isGlycolicDay ? (
        <section className="rounded-3xl bg-gradient-to-bl from-[#B76E79] to-[#944D59] p-6 text-white">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-1 h-6 w-6 shrink-0 text-[#F4D99A]" />
            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold">
                النهارده يوم الجليكوليك مع اليوريا ✨
              </h2>
              <p className="text-sm text-[#FCE7EA]">
                اتّبعي الترتيب الصحيح لحماية حاجز البشرة وتجنب التهيج.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {[
              '1. اغسلي بشرتكِ بغسول لطيف وجففيها تماماً بالتربيت (10 دقائق انتظار).',
              `2. ضعي طبقة رقيقة من الجليكوليك أسيد واتركيه ${skincare.glycolicLeaveMinutes} دقيقة ليمتص أو حسب تعليمات تركيزك.`,
              '3. ضعي كريم اليوريا ثم المرطب المهدئ للحفاظ على نعومة البشرة وترطيبها.',
              '4. في الصباح التالي: الصنسكرين ضروري جداً قبل الخروج أو التعرض للضوء.',
            ].map((step, i) => (
              <div key={i} className="rounded-2xl bg-white/15 p-3 text-xs leading-relaxed backdrop-blur-sm">
                {step}
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-2xl bg-black/20 p-3 text-xs text-[#F4D99A]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>تنبيه مهم: تجنبي خلط ريتينول أو فيتامين C أو أي مقشرات أخرى في نفس اليوم.</span>
          </div>
        </section>
      ) : (
        <section className="rounded-3xl border border-[#B76E79]/20 bg-gradient-to-bl from-[#F7E3E6] to-[#FDF9F7] p-5 dark:border-[#E09AA5]/20 dark:from-[#322126] dark:to-[#21181B]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#9E5561] dark:text-[#E09AA5]" />
            <div>
              <h2 className="font-display text-lg font-bold">النهارده يوم ترطيب وتهدئة باليوريا</h2>
              <p className="text-xs text-[#7A6368] dark:text-[#BEA9AE]">
                راحة من الأحماض المقشرة — ركّزي على الترطيب العميق والصنسكرين نهاراً.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Daily Routine Checklists */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Morning Routine */}
        <section className="rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sun className="h-5 w-5 text-[#C69C53]" />
              <h3 className="font-display text-base font-bold">الروتين الصباحي</h3>
            </div>
            <span className="text-xs text-[#7A6368] tabular-nums dark:text-[#BEA9AE]">{selectedDayKey}</span>
          </div>

          <ul className="mb-4 space-y-1.5 text-sm text-[#5C4A4F] dark:text-[#D5C3C7]">
            {skincare.morningProducts.map((p, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C69C53]" />
                <span>{p}</span>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => updateDayLog({ morningDone: !currentLog.morningDone })}
              className={`flex min-h-[46px] items-center justify-center gap-2 rounded-2xl text-xs font-bold transition ${
                currentLog.morningDone
                  ? 'bg-[#4A5F4B] text-white dark:bg-[#8AA68B] dark:text-[#161012]'
                  : 'bg-[#F7EFEA] text-[#5C4A4F] dark:bg-[#2A1F23] dark:text-[#D5C3C7]'
              }`}
            >
              {currentLog.morningDone && <Check className="h-4 w-4" />}
              <span>تم روتين الصباح</span>
            </button>

            <button
              onClick={() => updateDayLog({ sunscreenDone: !currentLog.sunscreenDone })}
              className={`flex min-h-[46px] items-center justify-center gap-2 rounded-2xl text-xs font-bold transition ${
                currentLog.sunscreenDone
                  ? 'bg-[#C69C53] text-white'
                  : 'bg-[#F7EFEA] text-[#5C4A4F] dark:bg-[#2A1F23] dark:text-[#D5C3C7]'
              }`}
            >
              {currentLog.sunscreenDone && <Check className="h-4 w-4" />}
              <span>وضعت الصنسكرين</span>
            </button>
          </div>
        </section>

        {/* Evening Routine */}
        <section className="rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Moon className="h-5 w-5 text-[#9E5561] dark:text-[#E09AA5]" />
              <h3 className="font-display text-base font-bold">الروتين الليلي (اليوريا والمرطب)</h3>
            </div>
          </div>

          <ul className="mb-4 space-y-1.5 text-sm text-[#5C4A4F] dark:text-[#D5C3C7]">
            {skincare.eveningProducts.map((p, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#9E5561]" />
                <span>{p}</span>
              </li>
            ))}
          </ul>

          <div className={`grid gap-2 ${selectedIsGlycolicDay ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <button
              onClick={() => updateDayLog({ eveningDone: !currentLog.eveningDone })}
              className={`flex min-h-[46px] items-center justify-center gap-2 rounded-2xl text-xs font-bold transition ${
                currentLog.eveningDone
                  ? 'bg-[#9E5561] text-white'
                  : 'bg-[#F7EFEA] text-[#5C4A4F] dark:bg-[#2A1F23] dark:text-[#D5C3C7]'
              }`}
            >
              {currentLog.eveningDone && <Check className="h-4 w-4" />}
              <span>تم اليوريا والمرطب</span>
            </button>

            {selectedIsGlycolicDay && (
              <button
                onClick={() => updateDayLog({ glycolicDone: !currentLog.glycolicDone })}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-2xl text-xs font-bold transition ${
                  currentLog.glycolicDone
                    ? 'bg-[#4A5F4B] text-white dark:bg-[#8AA68B] dark:text-[#161012]'
                    : 'bg-[#F7E3E6] text-[#9E5561] dark:bg-[#3A252B] dark:text-[#E9B0B9]'
                }`}
              >
                {currentLog.glycolicDone && <Check className="h-4 w-4" />}
                <span>تم الجليكوليك أسيد</span>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Glycolic Schedule & Adherence Calendar */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B] lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold">تقويم الالتزام بالبشرة</h3>
            <span className="text-xs text-[#7A6368] dark:text-[#BEA9AE]">
              الوردي = التزام · النقطة الذهبية = يوم جليكوليك
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[#7A6368]">
            {['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayWeek }).map((_, i) => (
              <div key={`e-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dObj = new Date(year, month, day);
              const isGlyc = skincare.glycolicWeekdays.includes(dObj.getDay());
              const log = skincare.logs[key];
              const adhered = log && (log.morningDone || log.eveningDone);
              const isSel = selectedDayKey === key;

              return (
                <button
                  key={key}
                  onClick={() => setSelectedDayKey(key)}
                  className={`flex min-h-[46px] flex-col items-center justify-center rounded-2xl border text-xs font-bold transition ${
                    isSel
                      ? 'border-[#9E5561] ring-2 ring-[#9E5561]/25'
                      : 'border-transparent'
                  } ${
                    adhered
                      ? 'bg-[#F7E3E6] text-[#9E5561] dark:bg-[#3A252B] dark:text-[#E9B0B9]'
                      : 'bg-[#FDF9F7] text-[#5C4A4F] dark:bg-[#191214] dark:text-[#D5C3C7]'
                  }`}
                >
                  <span className="tabular-nums">{day}</span>
                  {isGlyc && <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-[#C69C53]" />}
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-4 rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B] lg:col-span-5">
          <div>
            <h3 className="font-display mb-2 text-base font-bold">تحديد أيام الجليكوليك أسيد</h3>
            <div className="flex flex-wrap gap-1.5">
              {WEEKDAYS.map((w) => {
                const active = skincare.glycolicWeekdays.includes(w.id);
                return (
                  <button
                    key={w.id}
                    onClick={() => toggleGlycolicWeekday(w.id)}
                    className={`min-h-[40px] rounded-xl px-3 text-xs font-bold transition ${
                      active
                        ? 'bg-[#9E5561] text-white'
                        : 'bg-[#F7EFEA] text-[#5C4A4F] dark:bg-[#2A1F23] dark:text-[#D5C3C7]'
                    }`}
                  >
                    {w.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#7A6368] dark:text-[#BEA9AE]">
              ملاحظات حالة البشرة ليوم <span className="tabular-nums">{selectedDayKey}</span>
            </label>
            <textarea
              rows={4}
              value={currentLog.note}
              onChange={(e) => updateDayLog({ note: e.target.value })}
              placeholder="مثال: البشرة هادئة ونضرة، أو يوجد جفاف بسيط حول الأنف..."
              className="w-full rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] p-3 text-sm outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
            />
          </div>
        </section>
      </div>
    </div>
  );
};
