import { useEffect, useState, useMemo } from 'react';
import { CalendarCheck, Plus, Trash2, Pencil, X, CheckCircle, Circle } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useProfileStore } from '@/store/useProfileStore';
import { useCourseStore } from '@/store/useCourseStore';

interface PlanFormData {
  courseId: string;
  scheduledDate: string;
  plannedDuration: number;
}

function getWeekKey(dateStr: string) {
  const d = new Date(dateStr);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d);
  monday.setDate(diff);
  return monday.toISOString().slice(0, 10);
}

function getWeekLabel(weekKey: string) {
  const monday = new Date(weekKey);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = (d: Date) => `${d.getMonth() + 1}月${d.getDate()}日`;
  return `${fmt(monday)} - ${fmt(sunday)}`;
}

function getDayLabel(dateStr: string) {
  const d = new Date(dateStr);
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${d.getMonth() + 1}月${d.getDate()}日 ${days[d.getDay()]}`;
}

export default function StudyPlanPage() {
  const { currentUser } = useAuthStore();
  const { studyPlans, enrollments, fetchPlans, fetchEnrollments, createPlan, updatePlan, deletePlan } = useProfileStore();
  const { courses, fetchCourses } = useCourseStore();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<PlanFormData>({
    courseId: '',
    scheduledDate: '',
    plannedDuration: 60,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser) {
      fetchPlans(currentUser.id);
      fetchEnrollments(currentUser.id);
      fetchCourses();
    }
  }, [currentUser, fetchPlans, fetchEnrollments, fetchCourses]);

  if (!currentUser) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-400">请先登录</p>
      </div>
    );
  }

  const replayCourses = enrollments
    .map((e) => courses.find((c) => c.id === e.courseId && (c.status === 'replay' || c.status === 'ended')))
    .filter(Boolean);

  const getCourseName = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    return course?.title ?? '未知课程';
  };

  const getCourseCover = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    return course?.coverImage ?? '';
  };

  const now = new Date();
  const currentWeekKey = getWeekKey(now.toISOString());

  const thisWeekPlans = studyPlans.filter((p) => getWeekKey(p.scheduledDate) === currentWeekKey);
  const thisWeekCompleted = thisWeekPlans.filter((p) => p.completed).length;
  const thisWeekTotal = thisWeekPlans.length;
  const progressPercent = thisWeekTotal > 0 ? Math.round((thisWeekCompleted / thisWeekTotal) * 100) : 0;

  const groupedByWeek = useMemo(() => {
    const map = new Map<string, Map<string, typeof studyPlans>>();
    const sorted = [...studyPlans].sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
    for (const plan of sorted) {
      const wk = getWeekKey(plan.scheduledDate);
      if (!map.has(wk)) map.set(wk, new Map());
      const weekMap = map.get(wk)!;
      if (!weekMap.has(plan.scheduledDate)) weekMap.set(plan.scheduledDate, []);
      weekMap.get(plan.scheduledDate)!.push(plan);
    }
    return map;
  }, [studyPlans]);

  const resetForm = () => {
    setFormData({ courseId: '', scheduledDate: '', plannedDuration: 60 });
    setShowForm(false);
    setEditingId(null);
  };

  const handleCreate = async () => {
    if (!formData.courseId || !formData.scheduledDate || formData.plannedDuration <= 0) return;
    setSubmitting(true);
    try {
      await createPlan({
        studentId: currentUser.id,
        courseId: formData.courseId,
        scheduledDate: formData.scheduledDate,
        plannedDuration: formData.plannedDuration,
        completed: false,
      });
      resetForm();
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (plan: typeof studyPlans[0]) => {
    setEditingId(plan.id);
    setFormData({
      courseId: plan.courseId,
      scheduledDate: plan.scheduledDate,
      plannedDuration: plan.plannedDuration,
    });
    setShowForm(true);
  };

  const handleUpdate = async () => {
    if (!editingId || !formData.courseId || !formData.scheduledDate || formData.plannedDuration <= 0) return;
    setSubmitting(true);
    try {
      await updatePlan(editingId, {
        courseId: formData.courseId,
        scheduledDate: formData.scheduledDate,
        plannedDuration: formData.plannedDuration,
      });
      resetForm();
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleComplete = async (plan: typeof studyPlans[0]) => {
    await updatePlan(plan.id, { completed: !plan.completed });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CalendarCheck className="h-7 w-7 text-emerald-400" />
          <h1 className="text-2xl font-bold text-white">观看计划</h1>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          添加计划
        </button>
      </div>

      {thisWeekTotal > 0 && (
        <div className="mb-6 rounded-xl border border-white/5 bg-slate-800 p-6">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-gray-400">本周进度</span>
            <span className="text-sm font-medium text-white">
              {thisWeekCompleted}/{thisWeekTotal} 已完成
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="mt-2 text-right text-xs text-gray-500">{progressPercent}%</p>
        </div>
      )}

      {showForm && (
        <div className="mb-6 rounded-xl border border-emerald-500/20 bg-slate-800 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">
              {editingId ? '编辑计划' : '添加计划'}
            </h3>
            <button onClick={resetForm} className="text-gray-400 hover:text-white">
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
                {replayCourses.map((c) => c && (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm text-gray-400">计划日期</label>
              <input
                type="date"
                value={formData.scheduledDate}
                onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-slate-700 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm text-gray-400">计划时长（分钟）</label>
              <input
                type="number"
                min={1}
                value={formData.plannedDuration}
                onChange={(e) => setFormData({ ...formData, plannedDuration: Number(e.target.value) })}
                className="w-full rounded-lg border border-white/10 bg-slate-700 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <button
              onClick={editingId ? handleUpdate : handleCreate}
              disabled={submitting || !formData.courseId || !formData.scheduledDate || formData.plannedDuration <= 0}
              className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? '提交中...' : '提交'}
            </button>
            <button
              onClick={resetForm}
              className="rounded-lg bg-slate-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-500"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {studyPlans.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-white/5 bg-slate-800 py-16">
          <CalendarCheck className="mb-4 h-12 w-12 text-gray-600" />
          <p className="text-gray-400">暂无学习计划</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Array.from(groupedByWeek.entries()).map(([weekKey, weekMap]) => (
            <div key={weekKey}>
              <h3 className="mb-3 text-sm font-medium text-gray-400">{getWeekLabel(weekKey)}</h3>
              <div className="space-y-2">
                {Array.from(weekMap.entries()).map(([dateStr, plans]) => (
                  <div key={dateStr}>
                    <p className="mb-2 text-xs font-medium text-gray-500">{getDayLabel(dateStr)}</p>
                    <div className="space-y-2">
                      {plans.map((plan) => {
                        const cover = getCourseCover(plan.courseId);
                        return (
                          <div
                            key={plan.id}
                            className="flex items-center gap-4 rounded-xl border border-white/5 bg-slate-800 p-4 transition-colors hover:border-white/10"
                          >
                            <button
                              onClick={() => handleToggleComplete(plan)}
                              className="shrink-0"
                            >
                              {plan.completed ? (
                                <CheckCircle className="h-6 w-6 text-emerald-400" />
                              ) : (
                                <Circle className="h-6 w-6 text-gray-500 hover:text-gray-300" />
                              )}
                            </button>

                            {cover && (
                              <img
                                src={cover}
                                alt=""
                                className="h-10 w-16 shrink-0 rounded object-cover"
                              />
                            )}

                            <div className="flex-1">
                              <p className={`font-medium ${plan.completed ? 'text-gray-500 line-through' : 'text-white'}`}>
                                {getCourseName(plan.courseId)}
                              </p>
                              <p className="mt-0.5 text-xs text-gray-500">
                                {plan.plannedDuration} 分钟
                              </p>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleEdit(plan)}
                                className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-blue-500/10 hover:text-blue-400"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => deletePlan(plan.id)}
                                className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
