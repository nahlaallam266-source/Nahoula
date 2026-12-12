import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        onClick={handleClick}
        className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#9E5561] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#884450]"
      >
        <Download className="h-3.5 w-3.5" />
        <span>تثبيت نهولة</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#B76E79]/20 bg-white p-6 text-right shadow-xl dark:border-[#E09AA5]/20 dark:bg-[#21181B]">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src="/pwa-192x192.png"
                  alt="نهولة"
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full object-cover shadow-sm"
                />
                <h3 className="font-display text-lg font-bold">تثبيت تطبيق «نهولة» على الموبايل</h3>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl hover:bg-[#F7EFEA] dark:hover:bg-[#2A1F23]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm leading-relaxed text-[#5C4A4F] dark:text-[#D5C3C7]">
              <div className="rounded-2xl bg-[#FDF9F7] p-3.5 dark:bg-[#161012]">
                <div className="mb-1 flex items-center gap-1.5 font-bold text-[#9E5561] dark:text-[#E09AA5]">
                  <Smartphone className="h-4 w-4" />
                  <span>خطوة مهمة أولاً:</span>
                </div>
                <p className="text-xs">
                  لو بتفتحي التطبيق من داخل Google AI Studio، اضغطي أولاً على زر <strong>Share / Deploy</strong> في أعلى AI Studio عشان يطلعلكِ رابط شغال تفتحيه من متصفح الموبايل مباشرة.
                </p>
              </div>

              {isIOS ? (
                <div className="rounded-2xl bg-[#FDF9F7] p-3.5 text-xs dark:bg-[#161012]">
                  <div className="mb-1 font-bold">على الآيفون (Safari):</div>
                  1. افتحي الرابط في متصفح <strong>Safari</strong>.<br />
                  2. اضغطي على زر <strong>المشاركة (Share)</strong> بالأسفل.<br />
                  3. اختاري <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
                </div>
              ) : (
                <div className="rounded-2xl bg-[#FDF9F7] p-3.5 text-xs dark:bg-[#161012]">
                  <div className="mb-1 font-bold">على الأندرويد (Google Chrome):</div>
                  1. افتحي الرابط في متصفح <strong>Chrome</strong>.<br />
                  2. اضغطي على الثلاث نقاط <strong>(⋮)</strong> أعلى المتصفح.<br />
                  3. اختاري <strong>تثبيت التطبيق (Install app)</strong> أو <strong>إضافة إلى الشاشة الرئيسية</strong> ليظهر باسم «نهولة» وأيقونة الوردة.
                </div>
              )}
            </div>

            <button
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-2xl bg-[#9E5561] text-sm font-bold text-white"
            >
              فهمت، شكراً
            </button>
          </div>
        </div>
      )}
    </>
  );
};
