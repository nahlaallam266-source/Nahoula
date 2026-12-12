import React, { useState } from 'react';
import { Bell, BookMarked, Check, ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { CourseLesson, CourseState } from '../types';

interface CourseViewProps {
  course: CourseState;
  onUpdateCourse: (updater: (prev: CourseState) => CourseState) => void;
}

export const CourseView: React.FC<CourseViewProps> = ({ course, onUpdateCourse }) => {
  const [expandedId, setExpandedId] = useState<string | null>(course.lessons[0]?.id ?? null);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonModule, setNewLessonModule] = useState('');
  const [newTaskDrafts, setNewTaskDrafts] = useState<Record<string, string>>({});

  const completedCount = course.lessons.filter((l) => l.completed).length;
  const totalCount = course.lessons.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleAddLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLessonTitle.trim()) return;
    const lesson: CourseLesson = {
      id: `l-${Date.now()}`,
      module: newLessonModule.trim() || 'وحدة إضافية',
      title: newLessonTitle.trim(),
      durationMinutes: 30,
      completed: false,
      notes: '',
      tasks: [],
    };
    onUpdateCourse((prev) => ({
      ...prev,
      lessons: [...prev.lessons, lesson],
    }));
    setNewLessonTitle('');
    setNewLessonModule('');
  };

  const handleAddLessonTask = (lessonId: string) => {
    const draft = (newTaskDrafts[lessonId] ?? '').trim();
    if (!draft) return;
    onUpdateCourse((prev) => ({
      ...prev,
      lessons: prev.lessons.map((l) =>
        l.id === lessonId
          ? { ...l, tasks: [...l.tasks, { id: `lt-${Date.now()}`, title: draft, done: false }] }
          : l
      ),
    }));
    setNewTaskDrafts((prev) => ({ ...prev, [lessonId]: '' }));
  };

  return (
    <div className="space-y-5">
      {/* Progress & Study Reminder Card */}
      <section className="rounded-3xl bg-gradient-to-bl from-[#9E5561] to-[#7D3E49] p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#FCE7EA]">
              <BookMarked className="h-4 w-4" />
              <span>كورس الماركتنج والتسويق الرقمي</span>
            </div>
            <h2 className="font-display mt-1 text-2xl font-bold tabular-nums">
              تقدمكِ: {progressPct}% ({completedCount} من {totalCount} دروس)
            </h2>
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-3.5 py-2 backdrop-blur-sm">
            <Bell className="h-4 w-4 text-[#F4D99A]" />
            <span className="text-xs">تذكير المذاكرة</span>
            <input
              type="time"
              value={course.studyReminderTime}
              onChange={(e) =>
                onUpdateCourse((prev) => ({ ...prev, studyReminderTime: e.target.value }))
              }
              className="rounded-lg bg-white/20 px-2 py-1 text-xs font-bold text-white outline-none"
            />
            <button
              onClick={() =>
                onUpdateCourse((prev) => ({
                  ...prev,
                  studyReminderEnabled: !prev.studyReminderEnabled,
                }))
              }
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                course.studyReminderEnabled ? 'bg-white text-[#7D3E49]' : 'bg-white/20 text-white'
              }`}
            >
              {course.studyReminderEnabled ? 'مفعّل' : 'مغلق'}
            </button>
          </div>
        </div>

        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-[#F4D99A] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Add Lesson Form */}
      <form
        onSubmit={handleAddLesson}
        className="flex flex-col gap-3 rounded-3xl border border-[#B76E79]/15 bg-white p-4 sm:flex-row dark:border-[#E09AA5]/15 dark:bg-[#21181B]"
      >
        <input
          type="text"
          value={newLessonModule}
          onChange={(e) => setNewLessonModule(e.target.value)}
          placeholder="اسم الوحدة (اختياري)"
          className="min-h-[44px] rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3.5 text-sm outline-none sm:w-44 dark:border-[#E09AA5]/20 dark:bg-[#161012]"
        />
        <input
          type="text"
          value={newLessonTitle}
          onChange={(e) => setNewLessonTitle(e.target.value)}
          placeholder="إضافة درس جديد لقائمة المذاكرة..."
          className="min-h-[44px] flex-1 rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3.5 text-sm outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
        />
        <button
          type="submit"
          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-[#9E5561] px-5 text-xs font-bold text-white hover:bg-[#884450]"
        >
          <Plus className="h-4 w-4" />
          <span>إضافة درس</span>
        </button>
      </form>

      {/* Lessons List */}
      <div className="space-y-3">
        {course.lessons.map((lesson, idx) => {
          const isOpen = expandedId === lesson.id;
          return (
            <div
              key={lesson.id}
              className="rounded-3xl border border-[#B76E79]/15 bg-white p-4 transition dark:border-[#E09AA5]/15 dark:bg-[#21181B]"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() =>
                      onUpdateCourse((prev) => ({
                        ...prev,
                        lessons: prev.lessons.map((l) =>
                          l.id === lesson.id ? { ...l, completed: !l.completed } : l
                        ),
                      }))
                    }
                    aria-label={lesson.completed ? 'إلغاء إتمام الدرس' : 'إتمام الدرس'}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition ${
                      lesson.completed
                        ? 'border-[#4A5F4B] bg-[#4A5F4B] text-white dark:border-[#8AA68B] dark:bg-[#8AA68B] dark:text-[#161012]'
                        : 'border-[#B76E79]/30 bg-[#FDF9F7] text-transparent dark:border-[#E09AA5]/30 dark:bg-[#161012]'
                    }`}
                  >
                    <Check className="h-5 w-5" />
                  </button>

                  <button
                    onClick={() => setExpandedId(isOpen ? null : lesson.id)}
                    className="text-right"
                  >
                    <div className="text-xs text-[#7A6368] dark:text-[#BEA9AE]">
                      0{idx + 1}. {lesson.module} · <span className="tabular-nums">{lesson.durationMinutes} دقيقة</span>
                    </div>
                    <h3
                      className={`font-display text-base font-bold ${
                        lesson.completed ? 'line-through opacity-65' : ''
                      }`}
                    >
                      {lesson.title}
                    </h3>
                  </button>
                </div>

                <button
                  onClick={() => setExpandedId(isOpen ? null : lesson.id)}
                  aria-label="عرض التفاصيل"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#7A6368] hover:bg-[#F7EFEA] dark:text-[#BEA9AE] dark:hover:bg-[#2A1F23]"
                >
                  {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </button>
              </div>

              {isOpen && (
                <div className="mt-4 space-y-4 border-t border-[#B76E79]/10 pt-4 dark:border-[#E09AA5]/10">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#7A6368] dark:text-[#BEA9AE]">
                      ملاحظاتي على الدرس
                    </label>
                    <textarea
                      rows={3}
                      value={lesson.notes}
                      onChange={(e) =>
                        onUpdateCourse((prev) => ({
                          ...prev,
                          lessons: prev.lessons.map((l) =>
                            l.id === lesson.id ? { ...l, notes: e.target.value } : l
                          ),
                        }))
                      }
                      placeholder="دوّني أهم النقاط والأفكار العملية..."
                      className="w-full rounded-2xl border border-[#B76E79]/20 bg-[#FDF9F7] p-3 text-sm outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
                    />
                  </div>

                  <div>
                    <div className="mb-2 text-xs font-bold text-[#7A6368] dark:text-[#BEA9AE]">
                      مهام تطبيقية
                    </div>
                    <div className="space-y-2">
                      {lesson.tasks.map((t) => (
                        <button
                          key={t.id}
                          onClick={() =>
                            onUpdateCourse((prev) => ({
                              ...prev,
                              lessons: prev.lessons.map((l) =>
                                l.id === lesson.id
                                  ? {
                                      ...l,
                                      tasks: l.tasks.map((x) =>
                                        x.id === t.id ? { ...x, done: !x.done } : x
                                      ),
                                    }
                                  : l
                              ),
                            }))
                          }
                          className="flex min-h-[42px] w-full items-center gap-2.5 rounded-2xl bg-[#FDF9F7] px-3 py-2 text-right text-sm dark:bg-[#161012]"
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                              t.done
                                ? 'border-[#4A5F4B] bg-[#4A5F4B] text-white'
                                : 'border-[#B76E79]/35'
                            }`}
                          >
                            {t.done && <Check className="h-3.5 w-3.5" />}
                          </span>
                          <span className={t.done ? 'line-through opacity-60' : ''}>{t.title}</span>
                        </button>
                      ))}
                    </div>

                    <div className="mt-2.5 flex gap-2">
                      <input
                        type="text"
                        value={newTaskDrafts[lesson.id] ?? ''}
                        onChange={(e) =>
                          setNewTaskDrafts((prev) => ({ ...prev, [lesson.id]: e.target.value }))
                        }
                        placeholder="أضيفي مهمة تطبيقية..."
                        className="min-h-[40px] flex-1 rounded-xl border border-[#B76E79]/20 bg-[#FDF9F7] px-3 text-xs outline-none dark:border-[#E09AA5]/20 dark:bg-[#161012]"
                      />
                      <button
                        onClick={() => handleAddLessonTask(lesson.id)}
                        className="min-h-[40px] rounded-xl bg-[#9E5561] px-4 text-xs font-bold text-white"
                      >
                        إضافة
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
