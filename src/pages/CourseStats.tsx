import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  BarChart3,
  Radio,
  Eye,
  HelpCircle,
  Target,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { CourseStatsOverview, LiveStats } from '@/types';

const COLORS = {
  blue: '#3b82f6',
  emerald: '#10b981',
  orange: '#f97316',
  rose: '#f43f5e',
};

export default function CourseStats() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [overview, setOverview] = useState<CourseStatsOverview | null>(null);
  const [sessionStats, setSessionStats] = useState<LiveStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetch(`/api/stats/${id}/overview`).then((r) => (r.ok ? r.json() : null)),
      fetch(`/api/live/sessions/${id}`).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(async ([overviewData, sessionsData]) => {
        if (overviewData) setOverview(overviewData.data);
        if (sessionsData?.data?.length > 0) {
          const latestSessionId = sessionsData.data[sessionsData.data.length - 1].id;
          const statsRes = await fetch(`/api/stats/${latestSessionId}`);
          if (statsRes.ok) {
            const statsJson = await statsRes.json();
            setSessionStats(statsJson.data);
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
      </div>
    );
  }

  if (!overview && !sessionStats) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex items-center gap-3">
          <button
            onClick={() => navigate('/instructor')}
            className="rounded-lg border border-white/10 p-2 text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <BarChart3 className="h-7 w-7 text-blue-400" />
          <h1 className="text-2xl font-bold text-white">课程统计</h1>
        </div>
        <p className="text-gray-400">暂无统计数据</p>
      </div>
    );
  }

  const quizAccuracy = sessionStats
    ? sessionStats.questionCount > 0
      ? Math.round((sessionStats.answeredCount / sessionStats.questionCount) * 100)
      : 0
    : 0;

  const questionChartData = sessionStats
    ? [
        { name: '已解答', value: sessionStats.answeredCount, fill: COLORS.emerald },
        { name: '未解答', value: sessionStats.questionCount - sessionStats.answeredCount, fill: COLORS.orange },
      ]
    : [];

  const quizChartData = [
    { name: '正确', value: quizAccuracy, fill: COLORS.emerald },
    { name: '错误', value: 100 - quizAccuracy, fill: COLORS.rose },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <button
          onClick={() => navigate('/instructor')}
          className="rounded-lg border border-white/10 p-2 text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <BarChart3 className="h-7 w-7 text-blue-400" />
        <h1 className="text-2xl font-bold text-white">课程统计</h1>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/5 bg-slate-800 p-5">
          <div className="mb-2 flex items-center gap-2">
            <Radio className="h-5 w-5 text-blue-400" />
            <span className="text-sm text-gray-400">直播总场次</span>
          </div>
          <p className="text-3xl font-bold text-white">{overview?.totalSessions ?? 0}</p>
        </div>
        <div className="rounded-xl border border-white/5 bg-slate-800 p-5">
          <div className="mb-2 flex items-center gap-2">
            <Eye className="h-5 w-5 text-emerald-400" />
            <span className="text-sm text-gray-400">总峰值观众</span>
          </div>
          <p className="text-3xl font-bold text-white">{overview?.totalPeakViewers ?? sessionStats?.peakViewers ?? 0}</p>
        </div>
        <div className="rounded-xl border border-white/5 bg-slate-800 p-5">
          <div className="mb-2 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-orange-400" />
            <span className="text-sm text-gray-400">提问总数</span>
          </div>
          <p className="text-3xl font-bold text-white">{overview?.questionCount ?? sessionStats?.questionCount ?? 0}</p>
        </div>
        <div className="rounded-xl border border-white/5 bg-slate-800 p-5">
          <div className="mb-2 flex items-center gap-2">
            <Target className="h-5 w-5 text-rose-400" />
            <span className="text-sm text-gray-400">已解答问题</span>
          </div>
          <p className="text-3xl font-bold text-white">{overview?.answeredQuestionCount ?? sessionStats?.answeredCount ?? 0}</p>
        </div>
      </div>

      {sessionStats && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {sessionStats.timeline.length > 0 && (
            <div className="rounded-xl border border-white/5 bg-slate-800 p-5">
              <h3 className="mb-4 text-sm font-medium text-gray-300">观众时间线</h3>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={sessionStats.timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis
                    dataKey="time"
                    stroke="#64748b"
                    tick={{ fontSize: 10 }}
                    tickFormatter={(v: string) => {
                      const d = new Date(v);
                      return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
                    }}
                  />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="viewers"
                    stroke={COLORS.blue}
                    fill={COLORS.blue}
                    fillOpacity={0.15}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {sessionStats.durationDistribution.length > 0 && (
            <div className="rounded-xl border border-white/5 bg-slate-800 p-5">
              <h3 className="mb-4 text-sm font-medium text-gray-300">观看时长分布</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={sessionStats.durationDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="range" stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="count" fill={COLORS.blue} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {questionChartData.length > 0 && (
            <div className="rounded-xl border border-white/5 bg-slate-800 p-5">
              <h3 className="mb-4 text-sm font-medium text-gray-300">提问统计</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={questionChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis type="number" stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" stroke="#64748b" tick={{ fontSize: 12 }} width={60} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {questionChartData.map((entry, index) => (
                      <Cell key={index} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="rounded-xl border border-white/5 bg-slate-800 p-5">
            <h3 className="mb-4 text-sm font-medium text-gray-300">解答率</h3>
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={quizChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    dataKey="value"
                    startAngle={90}
                    endAngle={450}
                    stroke="none"
                  >
                    {quizChartData.map((entry, index) => (
                      <Cell key={index} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                    formatter={(value: number) => `${value}%`}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-6">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-emerald-500" />
                <span className="text-xs text-gray-400">已解答 {quizAccuracy}%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-rose-500" />
                <span className="text-xs text-gray-400">未解答 {100 - quizAccuracy}%</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
