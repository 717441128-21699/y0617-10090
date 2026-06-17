import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, BookOpen, Bell, Calendar, Activity, Clock } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useProfileStore } from '@/store/useProfileStore';
import { useCourseStore } from '@/store/useCourseStore';

const navCards = [
  { to: '/profile/courses', icon: BookOpen, label: '我的课程', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  { to: '/profile/reminders', icon: Bell, label: '学习提醒', color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
  { to: '/profile/plan', icon: Calendar, label: '观看计划', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
];

const mockActivities = [
  { id: '1', text: '报名了课程「React 高级实战」', time: '10 分钟前' },
  { id: '2', text: '完成了回放「TypeScript 入门」', time: '2 小时前' },
  { id: '3', text: '提交了课程评价「Node.js 后端开发」', time: '昨天 18:30' },
  { id: '4', text: '创建了学习计划「每日一练」', time: '昨天 14:00' },
  { id: '5', text: '报名了课程「Vue3 全栈开发」', time: '3 天前' },
];

export default function Profile() {
  const { currentUser } = useAuthStore();
  const { enrollments, studyPlans, reminders, fetchEnrollments, fetchPlans, fetchReminders } = useProfileStore();
  const { fetchCourses } = useCourseStore();

  useEffect(() => {
    if (currentUser) {
      fetchEnrollments(currentUser.id);
      fetchPlans(currentUser.id);
      fetchReminders(currentUser.id);
      fetchCourses();
    }
  }, [currentUser, fetchEnrollments, fetchPlans, fetchReminders, fetchCourses]);

  if (!currentUser) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-400">请先登录</p>
      </div>
    );
  }

  const avatarLetter = currentUser.name.charAt(0).toUpperCase();
  const roleLabel = currentUser.role === 'instructor' ? '讲师' : '学员';
  const roleBadgeColor = currentUser.role === 'instructor' ? 'bg-purple-500/20 text-purple-300' : 'bg-blue-500/20 text-blue-300';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <User className="h-7 w-7 text-blue-400" />
        <h1 className="text-2xl font-bold text-white">个人中心</h1>
      </div>

      <div className="mb-8 rounded-xl border border-white/5 bg-slate-800 p-6">
        <div className="flex items-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-2xl font-bold text-white shadow-lg shadow-blue-500/20">
            {avatarLetter}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-white">{currentUser.name}</h2>
              <span className={`rounded-full px-3 py-0.5 text-xs font-medium ${roleBadgeColor}`}>
                {roleLabel}
              </span>
            </div>
            <p className="mt-1 text-sm text-gray-400">{currentUser.email}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="rounded-lg bg-slate-700/50 p-4 text-center">
            <p className="text-2xl font-bold text-white">{enrollments.length}</p>
            <p className="mt-1 text-sm text-gray-400">已报课程</p>
          </div>
          <div className="rounded-lg bg-slate-700/50 p-4 text-center">
            <p className="text-2xl font-bold text-white">{studyPlans.length}</p>
            <p className="mt-1 text-sm text-gray-400">学习计划</p>
          </div>
          <div className="rounded-lg bg-slate-700/50 p-4 text-center">
            <p className="text-2xl font-bold text-white">{reminders.length}</p>
            <p className="mt-1 text-sm text-gray-400">提醒数</p>
          </div>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {navCards.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className={`group flex items-center gap-4 rounded-xl border ${card.border} ${card.bg} p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}
          >
            <div className={`rounded-lg ${card.bg} p-3`}>
              <card.icon className={`h-6 w-6 ${card.color}`} />
            </div>
            <span className="text-lg font-semibold text-white group-hover:text-blue-300">
              {card.label}
            </span>
          </Link>
        ))}
      </div>

      <div className="rounded-xl border border-white/5 bg-slate-800 p-6">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="h-5 w-5 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">最近动态</h3>
        </div>
        <div className="space-y-0">
          {mockActivities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3 border-b border-white/5 py-3 last:border-0">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gray-500" />
              <div className="flex-1">
                <p className="text-sm text-gray-300">{activity.text}</p>
                <p className="mt-0.5 text-xs text-gray-500">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
