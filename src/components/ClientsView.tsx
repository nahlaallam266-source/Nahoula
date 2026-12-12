import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Link as LinkIcon,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  Client,
  ClientTask,
  ContentPlanItem,
  ContentType,
  WorkStatus,
} from '../types';
import { getLocalDateKey } from '../data/defaults';

interface ClientsViewProps {
  clients: Client[];
  onUpdateClient: (clientId: string, updater: (prev: Client) => Client) => void;
  onAddClient: (name: string, industry: string, color: string) => void;
  onDeleteClient: (clientId: string) => void;
}

const STATUS_META: Record<WorkStatus, { label: string; cls: string }> = {
  todo: { label: 'لسه', cls: 'bg-[#F7EFEA] text-[#7A6368] dark:bg-[#2A1F23] dark:text-[#BEA9AE]' },
  in_progress: { label: 'شغال', cls: 'bg-[#F4D99A]/35 text-[#8A6118] dark:bg-[#C69C53]/25 dark:text-[#F4D99A]' },
  done: { label: 'خلص', cls: 'bg-[#5D735E]/15 text-[#3E523F] dark:bg-[#8AA68B]/20 dark:text-[#D5E7D6]' },
};

const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  post: 'بوست',
  reel: 'ريل',
  story: 'ستوري',
  carousel: 'كاروسيل',
};

const CLIENT_COLORS = ['#C75B6B', '#D48C46', '#638064', '#5B92A6', '#8B7394', '#B57B5A'];

function nextStatus(s: WorkStatus): WorkStatus {
  if (s === 'todo') return 'in_progress';
  if (s === 'in_progress') return 'done';
  return 'todo';
}

export const ClientsView: React.FC<ClientsViewProps> = ({
  clients,
  onUpdateClient,
  onAddClient,
  onDeleteClient,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [clientTab, setClientTab] = useState<'content' | 'tasks' | 'notes'>('content');

  // Add new client form
  const [showAddClient, setShowAddClient] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIndustry, setNewIndustry] = useState('');
  const [newColor, setNewColor] = useState(CLIENT_COLORS[0]);

  // Add content item form
  const [contentTitle, setContentTitle] = useState('');
  const [contentType, setContentType] = useState<ContentType>('reel');
  const [contentDate, setContentDate] = useState(getLocalDateKey());
  const [contentCaption, setContentCaption] = useState('');

  // Add task form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDeadline, setTaskDeadline] = useState(getLocalDateKey());

  // Add link & file forms
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileNote, setFileNote] = useState('');

  // Calendar month navigation
  const [calCursor, setCalCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDayKey, setSelectedDayKey] = useState<string>(getLocalDateKey());

  const selectedClient = clients.find((c) => c.id === selectedClientId) ?? null;

  // Upcoming deadlines within next 3 days across all clients
  const urgentDeadlines = useMemo(() => {
    const today = getLocalDateKey();
    const limitDate = new Date();
    limitDate.setDate(limitDate.getDate() + 3);
    const limitKey = getLocalDateKey(limitDate);

    const list: { clientName: string; color: string; title: string; date: string; kind: string }[] = [];
    clients.forEach((c) => {
      c.tasks.forEach((t) => {
        if (t.status !== 'done' && t.deadline >= today && t.deadline <= limitKey) {
          list.push({ clientName: c.name, color: c.color, title: t.title, date: t.deadline, kind: 'تسليم' });
        }
      });
      c.contentPlan.forEach((p) => {
        if (p.status !== 'done' && p.date >= today && p.date <= limitKey) {
          list.push({ clientName: c.name, color: c.color, title: p.title, date: p.date, kind: 'نشر' });
        }
      });
    });
    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [clients]);

  // Calendar events map
  const calendarMap = useMemo(() => {
    const map: Record<string, { clientName: string; color: string; title: string; kind: string }[]> = {};
    clients.forEach((c) => {
      c.contentPlan.forEach((p) => {
        if (!map[p.date]) map[p.date] = [];
        map[p.date].push({
          clientName: c.name,
          color: c.color,
          title: `${CONTENT_TYPE_LABELS[p.type]}: ${p.title}`,
          kind: 'نشر',
        });
      });
      c.tasks.forEach((t) => {
        if (!map[t.deadline]) map[t.deadline] = [];
        map[t.deadline].push({
          clientName: c.name,
          color: c.color,
          title: t.title,
          kind: 'ديدلاين',
        });
      });
    });
    return map;
  }, [clients]);

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddClient(newName.trim(), newIndustry.trim() || 'تسويق ومحتوى', newColor);
    setNewName('');
    setNewIndustry('');
    setShowAddClient(false);
  };

  if (selectedClient) {
    const handleAddContent = (e: React.FormEvent) => {
      e.preventDefault();
      if (!contentTitle.trim()) return;
      const item: ContentPlanItem = {
        id: `c-${Date.now()}`,
        date: contentDate,
        type: contentType,
        title: contentTitle.trim(),
        caption: contentCaption.trim(),
        status: 'todo',
      };
      onUpdateClient(selectedClient.id, (prev) => ({
        ...prev,
        contentPlan: [item, ...prev.contentPlan],
      }));
      setContentTitle('');
      setContentCaption('');
    };

    const handleAddTask = (e: React.FormEvent) => {
      e.preventDefault();
      if (!taskTitle.trim()) return;
      const task: ClientTask = {
        id: `t-${Date.now()}`,
        title: taskTitle.trim(),
        status: 'todo',
        deadline: taskDeadline,
      };
      onUpdateClient(selectedClient.id, (prev) => ({
        ...prev,
        tasks: [task, ...prev.tasks],
      }));
      setTaskTitle('');
    };

    const handleAddLink = (e: React.FormEvent) => {
      e.preventDefault();
      if (!linkLabel.trim() || !linkUrl.trim()) return;
      onUpdateClient(selectedClient.id, (prev) => ({
        ...prev,
        links: [
          ...prev.links,
          {
            id: `l-${Date.now()}`,
            label: linkLabel.trim(),
            url: linkUrl.startsWith('http') ? linkUrl.trim() : `https://${linkUrl.trim()}`,
          },
        ],
      }));
      setLinkLabel('');
      setLinkUrl('');
    };

    const handleAddFile = (e: React.FormEvent) => {
      e.preventDefault();
      if (!fileName.trim()) return;
      onUpdateClient(selectedClient.id, (prev) => ({
        ...prev,
        files: [
          ...prev.files,
          { id: `f-${Date.now()}`, name: fileName.trim(), note: fileNote.trim() },
        ],
      }));
      setFileName('');
      setFileNote('');
    };

    return (
      <div className="space-y-5">
        {/* Client Header */}
        <div className="flex items-center justify-between gap-3 rounded-3xl border border-[#B76E79]/15 bg-white p-4 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedClientId(null)}
              aria-label="الرجوع لقائمة العملاء"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl bg-[#F7EFEA] text-[#2B1E21] hover:bg-[#EFE1DC] dark:bg-[#2A1F23] dark:text-[#FAF2F0]"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: selectedClient.color }}
                />
                <h2 className="font-display text-xl font-bold">{selectedClient.name}</h2>
              </div>
              <div className="text-xs text-[#7A6368] dark:text-[#BEA9AE]">
                {selectedClient.industry} · {selectedClient.tasks.filter((t) => t.status !== 'done').length} مهام نشطة
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              onDeleteClient(selectedClient.id);
              setSelectedClientId(null);
            }}
            aria-label="حذف العميل"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl text-[#B94A5A] hover:bg-[#B94A5A]/10"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#F7EFEA] p-1.5 dark:bg-[#21181B]">
          {[
            { id: 'content' as const, label: 'بلان الكونتنت' },
            { id: 'tasks' as const, label: 'التاسكات' },
            { id: 'notes' as const, label: 'ملاحظات وملفات' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setClientTab(tab.id)}
              className={`min-h-[42px] rounded-xl text-xs font-bold transition ${
                clientTab === tab.id
                  ? 'bg-white text-[#9E5561] shadow-sm dark:bg-[#2E2226] dark:text-[#E9B0B9]'
                  : 'text-[#7A6368] dark:text-[#BEA9AE]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {clientTab === 'content' && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddContent}
              className="space-y-3 rounded-3xl border border-[#B76E79]/15 bg-white p-4 dark:border-[#E09AA5]/15 dark:bg-[#21181B]"
            >
              <div className="text-sm font-bold">إضافة منشور / ريل للبلان</div>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={contentTitle}
                  onChange={(e) => setContentTitle(e.target.value)}
                  placeholder="عنوان الفكرة أو الريل..."
                  className="min-h-[44px] rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3.5 text-sm outline-none sm:col-span-2 dark:border-[#E09AA5]/20 dark:bg-[#161012]"
                />
                <div className="flex gap-2">
                  <select
                    value={contentType}
                    onChange={(e) => setContentType(e.target.value as ContentType)}
                    className="min-h-[44px] flex-1 rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3 text-xs font-semibold outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
                  >
                    <option value="reel">ريل</option>
                    <option value="post">بوست</option>
                    <option value="story">ستوري</option>
                    <option value="carousel">كاروسيل</option>
                  </select>
                  <input
                    type="date"
                    value={contentDate}
                    onChange={(e) => setContentDate(e.target.value)}
                    className="min-h-[44px] rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-2.5 text-xs outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
                  />
                </div>
              </div>
              <textarea
                rows={2}
                value={contentCaption}
                onChange={(e) => setContentCaption(e.target.value)}
                placeholder="الكابشن المقترح..."
                className="w-full rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] p-3 text-sm outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
              />
              <button
                type="submit"
                className="flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#9E5561] px-5 text-xs font-bold text-white hover:bg-[#884450]"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة للبلان</span>
              </button>
            </form>

            <div className="space-y-3">
              {selectedClient.contentPlan.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl border border-[#B76E79]/15 bg-white p-4 dark:border-[#E09AA5]/15 dark:bg-[#21181B]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="text-xs text-[#7A6368] dark:text-[#BEA9AE]">
                        {CONTENT_TYPE_LABELS[item.type]} · <span className="tabular-nums">{item.date}</span>
                      </div>
                      <h4 className="font-display mt-0.5 text-base font-bold">{item.title}</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          onUpdateClient(selectedClient.id, (prev) => ({
                            ...prev,
                            contentPlan: prev.contentPlan.map((c) =>
                              c.id === item.id ? { ...c, status: nextStatus(c.status) } : c
                            ),
                          }))
                        }
                        className={`min-h-[36px] rounded-xl px-3 text-xs font-bold ${STATUS_META[item.status].cls}`}
                      >
                        {STATUS_META[item.status].label}
                      </button>
                      <button
                        onClick={() =>
                          onUpdateClient(selectedClient.id, (prev) => ({
                            ...prev,
                            contentPlan: prev.contentPlan.filter((c) => c.id !== item.id),
                          }))
                        }
                        aria-label="حذف"
                        className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#B94A5A] hover:bg-[#B94A5A]/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {item.caption && (
                    <p className="mt-2.5 rounded-2xl bg-[#FDF9F7] p-3 text-sm leading-relaxed text-[#5C4A4F] dark:bg-[#161012] dark:text-[#D5C3C7]">
                      {item.caption}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {clientTab === 'tasks' && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddTask}
              className="flex flex-col gap-3 rounded-3xl border border-[#B76E79]/15 bg-white p-4 sm:flex-row dark:border-[#E09AA5]/15 dark:bg-[#21181B]"
            >
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="مهمة جديدة للعميل..."
                className="min-h-[44px] flex-1 rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3.5 text-sm outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
              />
              <input
                type="date"
                value={taskDeadline}
                onChange={(e) => setTaskDeadline(e.target.value)}
                className="min-h-[44px] rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3 text-xs outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
              />
              <button
                type="submit"
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-[#9E5561] px-5 text-xs font-bold text-white hover:bg-[#884450]"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة</span>
              </button>
            </form>

            <div className="space-y-2.5">
              {selectedClient.tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-3xl border border-[#B76E79]/15 bg-white p-4 dark:border-[#E09AA5]/15 dark:bg-[#21181B]"
                >
                  <div>
                    <div className={`text-sm font-bold ${task.status === 'done' ? 'line-through opacity-60' : ''}`}>
                      {task.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[#7A6368] tabular-nums dark:text-[#BEA9AE]">
                      الديدلاين: {task.deadline}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        onUpdateClient(selectedClient.id, (prev) => ({
                          ...prev,
                          tasks: prev.tasks.map((t) =>
                            t.id === task.id ? { ...t, status: nextStatus(t.status) } : t
                          ),
                        }))
                      }
                      className={`min-h-[38px] rounded-xl px-3.5 text-xs font-bold ${STATUS_META[task.status].cls}`}
                    >
                      {STATUS_META[task.status].label}
                    </button>
                    <button
                      onClick={() =>
                        onUpdateClient(selectedClient.id, (prev) => ({
                          ...prev,
                          tasks: prev.tasks.filter((t) => t.id !== task.id),
                        }))
                      }
                      aria-label="حذف المهمة"
                      className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#B94A5A] hover:bg-[#B94A5A]/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {clientTab === 'notes' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-3xl border border-[#B76E79]/15 bg-white p-4 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
              <div className="mb-2 text-sm font-bold">ملاحظات العميل وتوجيهات البراند</div>
              <textarea
                rows={5}
                value={selectedClient.notes}
                onChange={(e) =>
                  onUpdateClient(selectedClient.id, (prev) => ({ ...prev, notes: e.target.value }))
                }
                placeholder="اكتبي ملاحظات الأسلوب والألوان والجمهور..."
                className="w-full rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] p-3 text-sm leading-relaxed outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
              />
            </div>

            <div className="space-y-4">
              {/* Links */}
              <div className="rounded-3xl border border-[#B76E79]/15 bg-white p-4 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
                <div className="mb-2.5 flex items-center gap-1.5 text-sm font-bold">
                  <LinkIcon className="h-4 w-4 text-[#9E5561]" />
                  <span>روابط مهمة (Drive / Figma / Social)</span>
                </div>
                <form onSubmit={handleAddLink} className="mb-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={linkLabel}
                    onChange={(e) => setLinkLabel(e.target.value)}
                    placeholder="اسم الرابط"
                    className="min-h-[40px] flex-1 rounded-xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3 text-xs outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
                  />
                  <input
                    type="text"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://..."
                    className="min-h-[40px] flex-1 rounded-xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3 text-xs outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-xl bg-[#9E5561] px-4 text-xs font-bold text-white"
                  >
                    حفظ
                  </button>
                </form>
                <div className="space-y-2">
                  {selectedClient.links.map((l) => (
                    <div key={l.id} className="flex items-center justify-between rounded-xl bg-[#FDF9F7] px-3 py-2 text-xs dark:bg-[#161012]">
                      <a
                        href={l.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 font-semibold text-[#9E5561] hover:underline dark:text-[#E09AA5]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{l.label}</span>
                      </a>
                      <button
                        onClick={() =>
                          onUpdateClient(selectedClient.id, (prev) => ({
                            ...prev,
                            links: prev.links.filter((x) => x.id !== l.id),
                          }))
                        }
                        className="text-[#B94A5A]"
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Files */}
              <div className="rounded-3xl border border-[#B76E79]/15 bg-white p-4 dark:border-[#E09AA5]/15 dark:bg-[#21181B]">
                <div className="mb-2.5 flex items-center gap-1.5 text-sm font-bold">
                  <FileText className="h-4 w-4 text-[#9E5561]" />
                  <span>ملفات ومرفقات العمل</span>
                </div>
                <form onSubmit={handleAddFile} className="mb-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    placeholder="اسم الملف"
                    className="min-h-[40px] flex-1 rounded-xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3 text-xs outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
                  />
                  <input
                    type="text"
                    value={fileNote}
                    onChange={(e) => setFileNote(e.target.value)}
                    placeholder="وصف مختصر"
                    className="min-h-[40px] flex-1 rounded-xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3 text-xs outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-xl bg-[#4A5F4B] px-4 text-xs font-bold text-white"
                  >
                    إضافة
                  </button>
                </form>
                <div className="space-y-2">
                  {selectedClient.files.map((f) => (
                    <div key={f.id} className="flex items-center justify-between rounded-xl bg-[#FDF9F7] px-3 py-2 text-xs dark:bg-[#161012]">
                      <div>
                        <span className="font-semibold">{f.name}</span>
                        {f.note && <span className="mr-2 text-[#7A6368]">· {f.note}</span>}
                      </div>
                      <button
                        onClick={() =>
                          onUpdateClient(selectedClient.id, (prev) => ({
                            ...prev,
                            files: prev.files.filter((x) => x.id !== f.id),
                          }))
                        }
                        className="text-[#B94A5A]"
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Monthly calendar days calculation
  const year = calCursor.getFullYear();
  const month = calCursor.getMonth();
  const firstDayWeek = new Date(year, month, 1).getDay(); // 0 Sun .. 6 Sat
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthTitle = calCursor.toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' });
  const selectedEvents = calendarMap[selectedDayKey] ?? [];

  return (
    <div className="space-y-5">
      {/* Header + Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold">العملاء والشغل</h2>
          <p className="text-xs text-[#7A6368] dark:text-[#BEA9AE]">
            {clients.length} عملاء نشطين · إدارة البلان والتاسكات والتقويم الموحد
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-2xl bg-[#F7EFEA] p-1 dark:bg-[#21181B]">
            <button
              onClick={() => setViewMode('list')}
              className={`min-h-[40px] rounded-xl px-3.5 text-xs font-bold transition ${
                viewMode === 'list'
                  ? 'bg-white text-[#9E5561] shadow-sm dark:bg-[#2E2226] dark:text-[#E9B0B9]'
                  : 'text-[#7A6368] dark:text-[#BEA9AE]'
              }`}
            >
              العملاء
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition ${
                viewMode === 'calendar'
                  ? 'bg-white text-[#9E5561] shadow-sm dark:bg-[#2E2226] dark:text-[#E9B0B9]'
                  : 'text-[#7A6368] dark:text-[#BEA9AE]'
              }`}
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              <span>التقويم الشهري</span>
            </button>
          </div>

          <button
            onClick={() => setShowAddClient((v) => !v)}
            className="flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#9E5561] px-4 text-xs font-bold text-white hover:bg-[#884450]"
          >
            <Plus className="h-4 w-4" />
            <span>عميل جديد</span>
          </button>
        </div>
      </div>

      {/* Urgent Deadlines Banner */}
      {urgentDeadlines.length > 0 && (
        <section className="rounded-3xl border border-[#C69C53]/30 bg-[#F4D99A]/20 p-4 dark:border-[#DFB976]/25 dark:bg-[#C69C53]/10">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#8A6118] dark:text-[#F4D99A]">
            <AlertCircle className="h-4 w-4" />
            <span>تنبيهات الديدلاين القريبة (خلال 3 أيام)</span>
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            {urgentDeadlines.slice(0, 4).map((d, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="font-bold">{d.clientName}:</span>
                <span>{d.title}</span>
                <span className="text-[#7A6368] tabular-nums dark:text-[#BEA9AE]">({d.date})</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Add Client Form */}
      {showAddClient && (
        <form
          onSubmit={handleCreateClient}
          className="space-y-3 rounded-3xl border border-[#B76E79]/20 bg-white p-4 dark:border-[#E09AA5]/20 dark:bg-[#21181B]"
        >
          <div className="text-sm font-bold">إضافة عميل جديد</div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم العميل أو البراند"
              className="min-h-[44px] rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3.5 text-sm outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
            />
            <input
              type="text"
              value={newIndustry}
              onChange={(e) => setNewIndustry(e.target.value)}
              placeholder="المجال (مثال: ملابس، مطعم، عيادة...)"
              className="min-h-[44px] rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3.5 text-sm outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#7A6368]">لون العميل في التقويم:</span>
              {CLIENT_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setNewColor(c)}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    newColor === c ? 'scale-110 border-[#2B1E21] dark:border-white' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <button
              type="submit"
              className="min-h-[44px] rounded-2xl bg-[#9E5561] px-6 text-xs font-bold text-white"
            >
              حفظ العميل
            </button>
          </div>
        </form>
      )}

      {viewMode === 'list' ? (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((c) => {
            const pendingTasks = c.tasks.filter((t) => t.status !== 'done').length;
            const contentCount = c.contentPlan.length;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedClientId(c.id)}
                className="group flex flex-col justify-between rounded-3xl border border-[#B76E79]/15 bg-white p-5 text-right transition hover:border-[#9E5561]/45 dark:border-[#E09AA5]/15 dark:bg-[#21181B]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: c.color }}
                      />
                      <h3 className="font-display text-lg font-bold">{c.name}</h3>
                    </div>
                    <div className="mt-1 text-xs text-[#7A6368] dark:text-[#BEA9AE]">{c.industry}</div>
                  </div>
                  <ChevronLeft className="h-5 w-5 text-[#B76E79] transition group-hover:-translate-x-1" />
                </div>

                <div className="mt-4 flex items-center gap-3 border-t border-[#B76E79]/10 pt-3 text-xs text-[#7A6368] tabular-nums dark:border-[#E09AA5]/10 dark:text-[#BEA9AE]">
                  <span>{contentCount} منشورات</span>
                  <span aria-hidden="true">·</span>
                  <span>{pendingTasks} مهام قيد التنفيذ</span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Monthly Grid */}
          <section className="rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B] lg:col-span-8">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{monthTitle}</h3>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCalCursor(new Date(year, month - 1, 1))}
                  aria-label="الشهر السابق"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-[#F7EFEA] dark:bg-[#2A1F23]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setCalCursor(new Date(year, month + 1, 1))}
                  aria-label="الشهر التالي"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-[#F7EFEA] dark:bg-[#2A1F23]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[#7A6368] dark:text-[#BEA9AE]">
              {['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'].map((d) => (
                <div key={d} className="py-1.5">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: firstDayWeek }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const events = calendarMap[key] ?? [];
                const isSelected = selectedDayKey === key;
                const isToday = key === getLocalDateKey();

                return (
                  <button
                    key={key}
                    onClick={() => setSelectedDayKey(key)}
                    className={`flex min-h-[54px] flex-col items-center justify-between rounded-2xl border p-1.5 transition ${
                      isSelected
                        ? 'border-[#9E5561] bg-[#F7E3E6]/70 dark:border-[#E09AA5] dark:bg-[#3A252B]'
                        : isToday
                        ? 'border-[#C69C53] bg-[#FDF9F7] dark:bg-[#161012]'
                        : 'border-transparent bg-[#FDF9F7] hover:bg-[#F7EFEA] dark:bg-[#191214] dark:hover:bg-[#2A1F23]'
                    }`}
                  >
                    <span className="font-display text-xs font-bold tabular-nums">{day}</span>
                    <div className="flex flex-wrap justify-center gap-0.5">
                      {events.slice(0, 4).map((ev, i) => (
                        <span
                          key={i}
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: ev.color }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Selected Day Details */}
          <section className="rounded-3xl border border-[#B76E79]/15 bg-white p-5 dark:border-[#E09AA5]/15 dark:bg-[#21181B] lg:col-span-4">
            <h3 className="font-display text-base font-bold tabular-nums">
              مواعيد يوم {selectedDayKey}
            </h3>
            <div className="mt-3 space-y-2.5">
              {selectedEvents.length === 0 ? (
                <p className="text-sm text-[#7A6368] dark:text-[#BEA9AE]">
                  لا توجد مواعيد نشر أو تسليم مسجلة في هذا اليوم.
                </p>
              ) : (
                selectedEvents.map((ev, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#FDF9F7] p-3 dark:bg-[#161012]"
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: ev.color }}
                      />
                      <span className="font-bold">{ev.clientName}</span>
                      <span className="text-[#7A6368] dark:text-[#BEA9AE]">· {ev.kind}</span>
                    </div>
                    <div className="mt-1 text-sm font-medium">{ev.title}</div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-5 border-t border-[#B76E79]/10 pt-3 dark:border-[#E09AA5]/10">
              <div className="mb-2 text-xs font-bold text-[#7A6368] dark:text-[#BEA9AE]">دليل ألوان العملاء</div>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                {clients.map((c) => (
                  <div key={c.id} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                    <span>{c.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
