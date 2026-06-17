import { useState, useEffect, useMemo } from 'react';
import { Search, BookOpen, Users, GraduationCap } from 'lucide-react';
import { useCourseStore } from '@/store/useCourseStore';
import CourseCard from '@/components/CourseCard';

const categories = ['全部', '前端开发', '后端开发', 'AI技术', '数据科学', '产品设计', '移动开发'];
const statuses = [
  { label: '全部', value: '' },
  { label: '即将开播', value: 'upcoming' },
  { label: '直播中', value: 'live' },
  { label: '有回放', value: 'replay' },
];

function useCountUp(target: number, duration = 1500) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

function StatCard({ icon: Icon, label, value, color }: { icon: typeof BookOpen; label: string; value: number; color: string }) {
  const count = useCountUp(value);
  return (
    <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
      <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${color}`}>
        <Icon className="h-5 w-5 text-white" />
      </div>
      <div>
        <div className="text-2xl font-bold text-white">{count.toLocaleString()}</div>
        <div className="text-sm text-gray-400">{label}</div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-lg border border-white/5 bg-slate-800">
      <div className="h-40 animate-pulse bg-slate-700" />
      <div className="p-4 space-y-3">
        <div className="h-4 w-3/4 animate-pulse rounded bg-slate-700" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-slate-700" />
        <div className="flex gap-4">
          <div className="h-3 w-1/3 animate-pulse rounded bg-slate-700" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-slate-700" />
        </div>
      </div>
    </div>
  );
}

export default function CourseHall() {
  const { courses, fetchCourses } = useCourseStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('全部');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchCourses().finally(() => setLoading(false));
  }, [fetchCourses]);

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      if (search && !c.title.toLowerCase().includes(search.toLowerCase()) && !c.instructorName.toLowerCase().includes(search.toLowerCase())) return false;
      if (category !== '全部' && c.category !== category) return false;
      if (status && c.status !== status) return false;
      return true;
    });
  }, [courses, search, category, status]);

  const totalCourses = courses.length;
  const activeStudents = courses.reduce((sum, c) => sum + c.enrollmentCount, 0);
  const instructorSet = new Set(courses.map((c) => c.instructorId));

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-slate-900 to-slate-950">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-16">
          <h1 className="mb-3 text-4xl font-extrabold tracking-tight text-white md:text-5xl">
            在线课程直播与回放平台
          </h1>
          <p className="mb-8 text-lg text-blue-200/70">随时随地，高效学习</p>

          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <StatCard icon={BookOpen} label="课程总数" value={totalCourses} color="bg-blue-500" />
            <StatCard icon={Users} label="活跃学员" value={activeStudents} color="bg-emerald-500" />
            <StatCard icon={GraduationCap} label="优质讲师" value={instructorSet.size} color="bg-purple-500" />
          </div>

          <div className="relative max-w-xl">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索课程名称或讲师..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-12 pr-4 text-white placeholder-gray-500 outline-none backdrop-blur-sm transition focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  category === cat
                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {statuses.map((s) => (
              <button
                key={s.label}
                onClick={() => setStatus(s.value)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  status === s.value
                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <BookOpen className="mb-4 h-12 w-12" />
            <p className="text-lg">没有找到匹配的课程</p>
            <p className="mt-1 text-sm">尝试调整筛选条件或搜索关键词</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
