import React, { useRef, useState } from 'react';
import { Bell, Download, Send, Upload, X } from 'lucide-react';
import { AppState, WellnessState } from '../types';
import { exportBackupJson } from '../utils/storage';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  state: AppState;
  onUpdateUserName: (name: string) => void;
  onUpdateWellness: (patch: Partial<WellnessState>) => void;
  onImportState: (imported: AppState) => void;
  notificationPermission: NotificationPermission;
  onRequestNotifications: () => Promise<NotificationPermission>;
  onSendTestNotification: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  state,
  onUpdateUserName,
  onUpdateWellness,
  onImportState,
  notificationPermission,
  onRequestNotifications,
  onSendTestNotification,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!open) return null;

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (parsed && Array.isArray(parsed.clients) && parsed.prayer) {
          onImportState(parsed);
          setStatusMessage('تمت استعادة النسخة الاحتياطية بنجاح.');
        } else {
          setStatusMessage('الملف غير صالح للنسخة الاحتياطية.');
        }
      } catch {
        setStatusMessage('تعذّر قراءة ملف النسخة الاحتياطية.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#B76E79]/20 bg-white p-6 text-right shadow-xl dark:border-[#E09AA5]/20 dark:bg-[#21181B]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">إعدادات نهولة والنسخ الاحتياطي</h2>
          <button
            onClick={onClose}
            aria-label="إغلاق"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl hover:bg-[#F7EFEA] dark:hover:bg-[#2A1F23]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#7A6368] dark:text-[#BEA9AE]">
              الاسم في التحية والتشجيع
            </label>
            <input
              type="text"
              value={state.userName}
              onChange={(e) => onUpdateUserName(e.target.value)}
              className="min-h-[44px] w-full rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3.5 text-sm outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
            />
          </div>

          <div className="space-y-2.5 rounded-2xl bg-[#FDF9F7] p-3.5 dark:bg-[#161012]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold">
                <Bell className="h-4 w-4 text-[#9E5561]" />
                <span>حالة الإشعارات المحلية</span>
              </div>
              <span className="text-xs text-[#7A6368] dark:text-[#BEA9AE]">
                {notificationPermission === 'granted'
                  ? 'مفعّلة'
                  : notificationPermission === 'denied'
                    ? 'مرفوضة من المتصفح'
                    : 'غير مفعّلة'}
              </span>
            </div>

            {notificationPermission !== 'granted' ? (
              <div className="space-y-2">
                <button
                  onClick={onRequestNotifications}
                  className="min-h-[40px] w-full rounded-xl bg-[#9E5561] text-xs font-bold text-white"
                >
                  تفعيل إشعارات التذكير والمواعظ
                </button>
                {typeof window !== 'undefined' && window.self !== window.top && (
                  <p className="text-[11px] leading-relaxed text-[#8A6118] dark:text-[#F4D99A]">
                    ملاحظة: المتصفح يمنع طلب الإشعارات أثناء المعاينة داخل AI Studio. عند فتح التطبيق من الرابط المنشور مباشرة في Chrome أو Safari ستعمل الإشعارات فوراً.
                  </p>
                )}
              </div>
            ) : (
              <button
                onClick={onSendTestNotification}
                className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#4A5F4B] text-xs font-bold text-white"
              >
                <Send className="h-3.5 w-3.5" />
                <span>إرسال إشعار تشجيعي تجريبي الآن</span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <button
                onClick={() =>
                  onUpdateWellness({
                    sermonReminderHours: state.wellness.sermonReminderHours === 0 ? 3 : 0,
                  })
                }
                className={`min-h-[38px] rounded-xl px-2 font-semibold ${
                  state.wellness.sermonReminderHours > 0
                    ? 'bg-[#5D735E]/15 text-[#3E523F] dark:text-[#D5E7D6]'
                    : 'bg-white text-[#7A6368] dark:bg-[#21181B]'
                }`}
              >
                المواعظ: {state.wellness.sermonReminderHours > 0 ? 'كل 3 ساعات' : 'مغلق'}
              </button>

              <button
                onClick={() =>
                  onUpdateWellness({
                    waterReminderMinutes: state.wellness.waterReminderMinutes === 0 ? 90 : 0,
                  })
                }
                className={`min-h-[38px] rounded-xl px-2 font-semibold ${
                  state.wellness.waterReminderMinutes > 0
                    ? 'bg-[#5B92A6]/15 text-[#366475] dark:text-[#A9D5E6]'
                    : 'bg-white text-[#7A6368] dark:bg-[#21181B]'
                }`}
              >
                المياه: {state.wellness.waterReminderMinutes > 0 ? 'كل 90 د' : 'مغلق'}
              </button>
            </div>
          </div>

          <div className="space-y-2 border-t border-[#B76E79]/15 pt-4 dark:border-[#E09AA5]/15">
            <div className="text-xs font-bold text-[#7A6368] dark:text-[#BEA9AE]">
              بياناتكِ محفوظة محلياً على جهازكِ
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => exportBackupJson(state)}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-[#4A5F4B] px-3 text-xs font-bold text-white hover:bg-[#3E523F]"
              >
                <Download className="h-4 w-4" />
                <span>تنزيل نسخة احتياطية</span>
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-[#B76E79]/30 px-3 text-xs font-bold text-[#9E5561] hover:bg-[#F7E3E6] dark:border-[#E09AA5]/30 dark:text-[#E9B0B9]"
              >
                <Upload className="h-4 w-4" />
                <span>استعادة نسخة</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
            {statusMessage && (
              <p className="text-xs font-semibold text-[#4A5F4B] dark:text-[#9FC0A0]">
                {statusMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
