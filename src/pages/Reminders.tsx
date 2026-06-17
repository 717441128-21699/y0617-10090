import { useEffect, useState } from 'react';
import { Bell, Plus, Trash2, X } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useProfileStore } from '@/store/useProfileStore';
import { useCourseStore } from '@/store/useCourseStore';
import type { StudyReminder } from '@/types';

type ReminderType = StudyReminder['type'];

const typeConfig: Record<ReminderType, { label: string; className: string }> = {
  live_start: { label: '开播提醒', className: 'bg-blue-500/20 text-blue-300' },
  study_plan: { label: '学习计划', className: 'bg-emerald-500/20 text-emerald-300' },
  course_reminder: { label: '新回放', className: 'bg-orange-500/20 text-orange-300' },
};

const reminderTypeOptions: { value: ReminderType; label: string }[] = [
  { value: 'live_start', label: '开播提醒' },
  { value: 'study_plan', label: '学习计划' },
  { value: 'course_reminder', label: '新回放' },
];

interface FormData {
  courseId: string;
  type: ReminderType;
  remindAt: string;
}

export default function Reminders() {
  const { currentUser } = useAuthStore();
  const { reminders, enrollments, fetchReminders, fetchEnrollments, createReminder, toggleReminder, deleteReminder } = useProfileStore();
  const { courses, fetchCourses } = useCourseStore();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    courseId: '',
    type: 'live_start',
    remindAt: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser) {
      fetchReminders(currentUser.id);
      fetchEnrollments(currentUser.id);
      fetchCourses();
    }
  }, [currentUser, fetchReminders, fetchEnrollments, fetchCourses]);

  if (!currentUser) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-400">请先登录</p>
      </div>
    );
  }

  const enrolledCourses = enrollments
    .map((e) => courses.find((c) => c.id === e.courseId))
    .filter(Boolean);

  const getCourseName = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    return course?.title ?? '未知课程';
  };

  const handleSubmit = async () => {
    if (!formData.courseId || !formData.remindAt) return;
    setSubmitting(true);
    try {
      await createReminder({
        studentId: currentUser.id,
        courseId: formData.courseId,
        type: formData.type,
        remindAt: formData.remindAt,
        enabled: true,
      });
      setShowForm(false);
      setFormData({ courseId: '', type: 'live_start', remindAt: '' });
    } finally {
      setSubmitting(false);
    }
  };

  const formatDateTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bell className="h-7 w-7 text-orange-400" />
          <h1 className="text-2xl font-bold text-white">学习提醒</h1>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          添加提醒
        </button>
      </div>

      {showForm && (
        <div className="mb-6 rounded-xl border border-blue-500/20 bg-slate-800 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">添加提醒</h3>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm text-gray-400">课程</label>
              <select
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-slate-700 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              >
                <option value="">选择课程</option>
                {enrolledCourses.map((c) => c && (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm text-gray-400">提醒类型</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as ReminderType })}
                className="w-full rounded-lg border border-white/10 bg-slate-700 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              >
                {reminderTypeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm text-gray-400">提醒时间</label>
              <input
                type="datetime-local"
                value={formData.remindAt}
                onChange={(e) => setFormData({ ...formData, remindAt: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-slate-700 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <button
              onClick={handleSubmit}
              disabled={submitting || !formData.courseId || !formData.remindAt}
              className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? '提交中...' : '提交'}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg bg-slate-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-500"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {reminders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-white/5 bg-slate-800 py-16">
          <Bell className="mb-4 h-12 w-12 text-gray-600" />
          <p className="text-gray-400">暂无提醒，点击上方按钮添加</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reminders.map((reminder) => {
            const config = typeConfig[reminder.type];
            return (
              <div
                key={reminder.id}
                className="flex items-center gap-4 rounded-xl border border-white/5 bg-slate-800 p-4 transition-colors hover:border-white/10"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{getCourseName(reminder.courseId)}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${config.className}`}>
                      {config.label}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-400">{formatDateTime(reminder.remindAt)}</p>
                </div>

                <button
                  onClick={() => toggleReminder(reminder.id)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    reminder.enabled ? 'bg-blue-500' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      reminder.enabled ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>

                <button
                  onClick={() => deleteReminder(reminder.id)}
                  className="shrink-0 rounded-lg p-2 text-gray-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
