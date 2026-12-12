import React, { useEffect, useState } from 'react';
import { Check, Volume2 } from 'lucide-react';
import { MandatoryDhikrMode } from '../types';
import { audioEngine } from '../utils/audio';

interface MandatoryAlarmOverlayProps {
  open: boolean;
  mode: MandatoryDhikrMode;
  targetTaps: number;
  sessionIndex: number;
  onComplete: () => void;
}

export const MandatoryAlarmOverlay: React.FC<MandatoryAlarmOverlayProps> = ({
  open,
  mode,
  targetTaps,
  sessionIndex,
  onComplete,
}) => {
  const [taps, setTaps] = useState(0);

  useEffect(() => {
    if (open) {
      setTaps(0);
      audioEngine.startMandatoryRingtone();
    } else {
      audioEngine.stopMandatoryRingtone();
    }
    return () => {
      audioEngine.stopMandatoryRingtone();
    };
  }, [open]);

  if (!open) return null;

  const isSalawat =
    mode === 'salawat' || (mode === 'both' && sessionIndex % 2 === 0);

  const dhikrTitle = isSalawat ? 'الصلاة على النبي ﷺ' : 'الاستغفار';
  const dhikrText = isSalawat
    ? 'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ'
    : 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لاَ إِلَهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ';

  const completedRequirement = taps >= targetTaps;
  const pct = Math.min(100, Math.round((taps / targetTaps) * 100));

  const handleTap = () => {
    if (completedRequirement) return;
    const next = taps + 1;
    setTaps(next);
    audioEngine.playTapFeedback();
    if (next >= targetTaps) {
      audioEngine.stopMandatoryRingtone();
      audioEngine.playSuccessChime();
    }
  };

  const handleFinish = () => {
    if (!completedRequirement) return;
    audioEngine.stopMandatoryRingtone();
    onComplete();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mandatory-dhikr-title"
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-gradient-to-b from-[#2B1E21] via-[#3C262C] to-[#1E1416] p-6 text-white"
    >
      <div className="flex w-full max-w-md items-center justify-between pt-4">
        <div className="flex items-center gap-2 text-xs text-[#E9B0B9]">
          <Volume2 className="h-4 w-4" />
          <span>تذكير إلزامي · لا يُغلق قبل التنفيذ</span>
        </div>
        <span className="font-display text-xs font-bold tabular-nums text-[#F4D99A]">
          {taps} / {targetTaps}
        </span>
      </div>

      <div className="flex w-full max-w-md flex-col items-center text-center">
        <div className="mb-3 text-xs font-semibold text-[#F4D99A]">{dhikrTitle}</div>
        <h2
          id="mandatory-dhikr-title"
          className="font-display text-2xl leading-relaxed font-bold sm:text-3xl"
        >
          {dhikrText}
        </h2>

        {/* Progress Ring / Tap Button */}
        <button
          onClick={handleTap}
          className={`mt-8 flex h-44 w-44 flex-col items-center justify-center rounded-full border-4 transition active:scale-95 ${
            completedRequirement
              ? 'border-[#8AA68B] bg-[#4A5F4B]/40 text-[#D5E7D6]'
              : 'border-[#E09AA5] bg-[#B76E79]/25 text-white hover:bg-[#B76E79]/35'
          }`}
        >
          <span className="font-display text-5xl font-bold tabular-nums">
            {completedRequirement ? '✓' : targetTaps - taps}
          </span>
          <span className="mt-1 text-xs text-[#FCE7EA]">
            {completedRequirement ? 'اكتمل العدد بحمد الله' : 'اضغطي للذكر'}
          </span>
        </button>

        <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-[#E09AA5] transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="w-full max-w-md pb-4">
        <button
          onClick={handleFinish}
          disabled={!completedRequirement}
          className={`flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl text-base font-bold transition ${
            completedRequirement
              ? 'bg-[#8AA68B] text-[#161012] shadow-lg hover:bg-[#9BB89C]'
              : 'cursor-not-allowed bg-white/10 text-white/40'
          }`}
        >
          <Check className="h-5 w-5" />
          <span>{completedRequirement ? 'تم — إغلاق التذكير' : `أكملي ${targetTaps - taps} متبقية`}</span>
        </button>
      </div>
    </div>
  );
};
