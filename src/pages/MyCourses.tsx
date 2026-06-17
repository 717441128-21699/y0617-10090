import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Clock, Video, Eye, ExternalLink, XCircle } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useProfileStore } from '@/store/useProfileStore';
import { useCourseStore } from '@/store/useCourseStore';
import type { Course } from '@/types';

type FilterTab = 'all' | 'upcoming' | 'live' | 'replay';

const tabs: { key: FilterTab; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'upcoming', label: '即将开播' },
  { key: 'live', label: '直播中' },
  { key: 'replay', label: '有回放' },
];

const statusConfig: Record<Course['status'], { label: string; className: string }> = {
  upcoming: { label: '即将开播', className: 'bg-blue-500/20 text-blue-300' },
  live: { label: '直播中', className: 'bg-rose-500/20 text-rose-300' },
  ended: { label: '已结束', className: 'bg-gray-500/20 text-gray-300' },
  replay: { label: '有回放', className: 'bg-emerald-500/20 text-emerald-300' },
};

function getActionButton(course: Course) {
  switch (course.status) {
    case 'live':
      return { label: '进入直播间', to: `/live/${course.id}`, color: 'bg-rose-600 hover:bg-rose-500 text-white' };
    case 'replay':
      return { label: '观看回放', to: `/replay/${course.id}`, color: 'bg-emerald-600 hover:bg-emerald-500 text-white' };
    default:
      return { label: '课程详情', to: `/course/${course.id}`, color: 'bg-blue-600 hover:bg-blue-500 text-white' };
  }
}

export default function MyCourses() {
  const { currentUser } = useAuthStore();
  const { enrollments, fetchEnrollments, unenroll } = useProfileStore();
  const { courses, fetchCourses } = useCourseStore();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [confirmUnenroll, setConfirmUnenroll] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      fetchEnrollments(currentUser.id);
      fetchCourses();
    }
  }, [currentUser, fetchEnrollments, fetchCourses]);

  if (!currentUser) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-400">请先登录</p>
      </div>
    );
  }

  const enrolledCourses = enrollments
    .map((e) => {
      const course = courses.find((c) => c.id === e.courseId);
      return course ? { ...course, enrollmentId: e.id } : null;
    })
    .filter(Boolean) as (Course & { enrollmentId: string })[];

  const filtered = activeTab === 'all'
    ? enrolledCourses
    : enrolledCourses.filter((c) => c.status === activeTab);

  const handleUnenroll = async (enrollmentId: string) => {
    await unenroll(enrollmentId);
    setConfirmUnenroll(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <GraduationCap className="h-7 w-7 text-blue-400" />
        <h1 className="text-2xl font-bold text-white">我的课程</h1>
      </div>

      <div className="mb-6 flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-white/5 bg-slate-800 py-16">
          <GraduationCap className="mb-4 h-12 w-12 text-gray-600" />
          <p className="text-gray-400">暂无课程</p>
          <Link to="/" className="mt-4 text-sm text-blue-400 hover:underline">去课程大厅看看</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((course) => {
            const status = statusConfig[course.status];
            const action = getActionButton(course);
            const scheduledDate = new Date(course.scheduledAt);
            const timeStr = scheduledDate.toLocaleString('zh-CN', {
              month: 'numeric',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={course.id}
                className="flex gap-4 rounded-xl border border-white/5 bg-slate-800 p-4 transition-colors hover:border-white/10"
              >
                <Link to={`/course/${course.id}`} className="shrink-0">
                  <img
                    src={course.coverImage || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=abstract%20technology%20course%20thumbnail%20dark&image_size=landscape_16_9'}
                    alt={course.title}
                    className="h-28 w-40 rounded-lg object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <Link to={`/course/${course.id}`} className="text-lg font-semibold text-white hover:text-blue-400 transition-colors">
                        {course.title}
                      </Link>
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${status.className}`}>
                        {status.label}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-400">{course.instructorName}</p>
                    <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{timeStr}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Link
                      to={action.to}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${action.color}`}
                    >
                      {course.status === 'live' && <Video className="h-4 w-4" />}
                      {course.status === 'replay' && <Eye className="h-4 w-4" />}
                      {(course.status === 'upcoming' || course.status === 'ended') && <ExternalLink className="h-4 w-4" />}
                      {action.label}
                    </Link>

                    {confirmUnenroll === course.enrollmentId ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">确认取消？</span>
                        <button
                          onClick={() => handleUnenroll(course.enrollmentId)}
                          className="rounded bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-500"
                        >
                          确认
                        </button>
                        <button
                          onClick={() => setConfirmUnenroll(null)}
                          className="rounded bg-slate-600 px-3 py-1 text-xs font-medium text-white hover:bg-slate-500"
                        >
                          取消
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmUnenroll(course.enrollmentId)}
                        className="inline-flex items-center gap-1 text-sm text-red-400 hover:text-red-300 transition-colors"
                      >
                        <XCircle className="h-4 w-4" />
                        取消报名
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
