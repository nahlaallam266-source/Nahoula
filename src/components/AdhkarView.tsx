import React, { useState } from 'react';
import { BookOpen, Check, Flame, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { AdhkarCategoryId, DhikrItem, WirdState } from '../types';
import { audioEngine } from '../utils/audio';

interface AdhkarViewProps {
  items: DhikrItem[];
  progress: Record<string, number>;
  wird: WirdState;
  onTapDhikr: (id: string, target: number) => void;
  onResetDhikr: (id: string) => void;
  onAddCustomDhikr: (text: string, targetCount: number) => void;
  onDeleteCustomDhikr: (id: string) => void;
  onUpdateWird: (patch: Partial<WirdState>) => void;
  onCompleteTodayWird: () => void;
}

const CATEGORIES: { id: AdhkarCategoryId; label: string }[] = [
  { id: 'morning', label: 'الصباح' },
  { id: 'evening', label: 'المساء' },
  { id: 'after_prayer', label: 'بعد الصلاة' },
  { id: 'sleep', label: 'النوم' },
  { id: 'custom', label: 'أذكاري' },
];

const TASBIH_PHRASES = [
  'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
  'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ',
  'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
  'لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ',
];

export const AdhkarView: React.FC<AdhkarViewProps> = ({
  items,
  progress,
  wird,
  onTapDhikr,
  onResetDhikr,
  onAddCustomDhikr,
  onDeleteCustomDhikr,
  onUpdateWird,
  onCompleteTodayWird,
}) => {
  const [activeCat, setActiveCat] = useState<AdhkarCategoryId>('morning');
  const [newDhikrText, setNewDhikrText] = useState('');
  const [newDhikrTarget, setNewDhikrTarget] = useState(33);

  const filteredItems = items.filter((item) => item.category === activeCat);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDhikrText.trim();
    if (!trimmed) return;
    onAddCustomDhikr(trimmed, Math.max(1, newDhikrTarget));
    setNewDhikrText('');
    setNewDhikrTarget(33);
  };

  const quranProgressPct = Math.min(
    100,
    Math.round((wird.quranPagesRead / Math.max(1, wird.quranDailyGoal)) * 100)
  );

  return (
    <div className="space-y-5">
      {/* Daily Wird & Streak Card */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-3xl bg-gradient-to-bl from-[#5D735E] to-[#435644] p-5 text-white lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#E5EADC]">
                <BookOpen className="h-4 w-4" />
                <span>الورد اليومي والقرآن</span>
              </div>
              <h2 className="font-display mt-1 text-xl font-bold">تتبع وردكِ اليومي</h2>
            </div>

            <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-3.5 py-2 text-center">
              <Flame className="h-5 w-5 text-[#F4D99A]" />
              <div>
                <div className="font-display text-lg font-bold leading-none tabular-nums">
                  {wird.streak}
                </div>
                <div className="text-[10px] text-[#E5EADC]">أيام متتالية</div>
              </div>
            </div>
          </div>

          {/* Quran pages tracker */}
          <div className="mt-4 rounded-2xl bg-white/10 p-4">
            <div className="flex items-center justify-between text-xs">
              <span>ورد القرآن اليومي</span>
              <span className="font-semibold tabular-nums">
                {wird.quranPagesRead} / {wird.quranDailyGoal} صفحات
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-[#F4D99A] transition-all duration-300"
                style={{ width: `${quranProgressPct}%` }}
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    onUpdateWird({ quranPagesRead: Math.max(0, wird.quranPagesRead - 1) })
                  }
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-white/15 text-base font-bold hover:bg-white/25"
                >
                  -
                </button>
                <button
                  onClick={() => {
                    audioEngine.playTapFeedback();
                    onUpdateWird({ quranPagesRead: wird.quranPagesRead + 1 });
                  }}
                  className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-bold text-[#3E523F] hover:bg-[#FAF2F0]"
                >
                  <Plus className="h-4 w-4" />
                  <span>صفحة جديدة</span>
                </button>
              </div>

              <button
                onClick={onCompleteTodayWird}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C69C53] px-3.5 text-xs font-bold text-white hover:bg-[#B48A41]"
              >
                <Check className="h-4 w-4" />
                <span>تثبيت إنجاز اليوم</span>
              </button>
            </div>
          </div>

          {/* Quick Wird Checkboxes */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { key: 'morningDone' as const, label: 'ورد الصباح' },
              { key: 'eveningDone' as const, label: 'ورد المساء' },
              { key: 'sleepDone' as const, label: 'ورد النوم' },
            ].map((item) => {
              const checked = wird[item.key];
              return (
                <button
                  key={item.key}
                  onClick={() => {
                    audioEngine.playTapFeedback();
                    onUpdateWird({ [item.key]: !checked });
                  }}
                  className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl text-xs font-semibold transition ${
                    checked
                      ? 'bg-white text-[#3E523F]'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Electronic Tasbih Counter */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B] lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold">المسبحة الإلكترونية</h3>
            <button
              onClick={() => onUpdateWird({ tasbihCount: 0 })}
              className="flex min-h-[38px] items-center gap-1 rounded-xl px-2.5 text-xs text-[#7A6368] hover:bg-[#F7EFEA] dark:text-[#BEA9AE] dark:hover:bg-[#2A1F23]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>تصفير</span>
            </button>
          </div>

          <select
            value={wird.tasbihPhrase}
            onChange={(e) => onUpdateWird({ tasbihPhrase: e.target.value })}
            aria-label="اختيار ذكر التسبيح"
            className="mt-2 w-full rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3 py-2.5 text-sm font-medium text-[#2B1E21] outline-none focus:border-[#9E5561] dark:border-[#E09AA5]/20 dark:bg-[#161012] dark:text-[#FAF2F0]"
          >
            {TASBIH_PHRASES.map((phrase) => (
              <option key={phrase} value={phrase}>
                {phrase}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              audioEngine.playTapFeedback();
              onUpdateWird({ tasbihCount: wird.tasbihCount + 1 });
            }}
            className="mt-4 flex min-h-[124px] w-full flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-[#F7E3E6] to-[#F3EBE1] p-4 transition active:scale-[0.98] dark:from-[#362429] dark:to-[#2D2421]"
          >
            <span className="font-display text-4xl font-bold tabular-nums text-[#9E5561] dark:text-[#E09AA5]">
              {wird.tasbihCount}
            </span>
            <span className="mt-1 text-xs font-medium text-[#7A6368] dark:text-[#BEA9AE]">
              اضغطي للتسبيح
            </span>
          </button>
        </div>
      </section>

      {/* Adhkar Categories */}
      <section className="space-y-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCat(cat.id)}
                className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-2xl px-4 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#4A5F4B] text-white dark:bg-[#8AA68B] dark:text-[#161012]'
                    : 'border border-[#B76E79]/15 bg-white text-[#5C4A4F] dark:border-[#E09AA5]/15 dark:bg-[#21181B] dark:text-[#D5C3C7]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Custom Dhikr Form */}
        {activeCat === 'custom' && (
          <form
            onSubmit={handleAddCustom}
            className="rounded-3xl border border-[#B76E79]/15 bg-white p-4 dark:border-[#E09AA5]/15 dark:bg-[#21181B]"
          >
            <div className="mb-2 text-sm font-bold">إضافة ذكر خاص بكِ</div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={newDhikrText}
                onChange={(e) => setNewDhikrText(e.target.value)}
                placeholder="اكتبي الذكر أو الدعاء المفضل..."
                className="min-h-[44px] flex-1 rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3.5 text-sm outline-none focus:border-[#9E5561] dark:border-[#E09AA5]/20 dark:bg-[#161012]"
              />
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={newDhikrTarget}
                  onChange={(e) => setNewDhikrTarget(Number(e.target.value) || 1)}
                  aria-label="عدد التكرار"
                  className="min-h-[44px] w-20 rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3 text-center text-sm tabular-nums outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
                />
                <button
                  type="submit"
                  className="flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#9E5561] px-4 text-xs font-semibold text-white hover:bg-[#884450]"
                >
                  <Plus className="h-4 w-4" />
                  <span>إضافة</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Dhikr Cards */}
        {filteredItems.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#B76E79]/25 p-8 text-center text-sm text-[#7A6368] dark:text-[#BEA9AE]">
            لم تضيفي أذكاراً خاصة بعد. أضيفي أول ذكر مفضل لكِ من الأعلى.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {filteredItems.map((item) => {
              const count = progress[item.id] ?? 0;
              const remaining = Math.max(0, item.targetCount - count);
              const done = remaining === 0;

              return (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between rounded-3xl border p-5 transition ${
                    done
                      ? 'border-[#5D735E]/35 bg-[#5D735E]/10 dark:border-[#8AA68B]/35 dark:bg-[#8AA68B]/10'
                      : 'border-[#B76E79]/15 bg-white dark:border-[#E09AA5]/15 dark:bg-[#21181B]'
                  }`}
                >
                  <div>
                    <p className="text-base leading-relaxed font-medium text-[#2B1E21] dark:text-[#FAF2F0]">
                      {item.text}
                    </p>
                    {item.virtue && (
                      <p className="mt-2 text-xs text-[#7A6368] dark:text-[#BEA9AE]">
                        {item.virtue}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-[#B76E79]/10 dark:border-[#E09AA5]/10">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onResetDhikr(item.id)}
                        aria-label="إعادة العداد"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#7A6368] hover:bg-[#F7EFEA] dark:text-[#BEA9AE] dark:hover:bg-[#2A1F23]"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      {item.isCustom && (
                        <button
                          onClick={() => onDeleteCustomDhikr(item.id)}
                          aria-label="حذف الذكر"
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#B94A5A] hover:bg-[#B94A5A]/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        if (!done) {
                          audioEngine.playTapFeedback();
                          onTapDhikr(item.id, item.targetCount);
                        }
                      }}
                      disabled={done}
                      className={`flex min-h-[44px] items-center gap-2 rounded-2xl px-5 text-sm font-bold tabular-nums transition active:scale-[0.97] ${
                        done
                          ? 'bg-[#4A5F4B] text-white dark:bg-[#8AA68B] dark:text-[#161012]'
                          : 'bg-[#F7E3E6] text-[#9E5561] hover:bg-[#F0D0D5] dark:bg-[#3A252B] dark:text-[#E9B0B9]'
                      }`}
                    >
                      {done ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>تم ({item.targetCount})</span>
                        </>
                      ) : (
                        <span>
                          متبقي {remaining} / {item.targetCount}
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
