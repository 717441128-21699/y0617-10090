import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Monitor,
  PlusCircle,
  BookOpen,
  Users,
  Radio,
  Edit3,
  BarChart3,
  Play,
  Clock,
  Filter,
  HelpCircle,
  ClipboardList,
} from 'lucide-react';
import { useCourseStore } from '@/store/useCourseStore';
import { useQuizStore } from '@/store/useQuizStore';
import { useAuthStore } from '@/store/useAuthStore';
import QuestionItem from '@/components/QuestionItem';
import type { Question, Quiz } from '@/types';

export default function InstructorDashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { courses, fetchCourses } = useCourseStore();
  const { fetchQuizzes, createQuiz } = useQuizStore();
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [questionFilter, setQuestionFilter] = useState<'all' | 'answered' | 'unanswered'>('all');
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [quizForm, setQuizForm] = useState({ title: '', triggerTimestamp: '' });
  const [quizQuestions, setQuizQuestions] = useState<
    { content: string; options: string[]; correctIndex: number }[]
  >([{ content: '', options: ['', '', '', ''], correctIndex: 0 }]);

  useEffect(() => {
    fetchCourses({ instructorId: currentUser?.id ?? '' });
  }, [currentUser, fetchCourses]);

  useEffect(() => {
    if (!selectedCourseId) return;
    fetch(`/api/questions?courseId=${selectedCourseId}`)
      .then((r) => (r.ok ? r.json() : []))
      .then(setQuestions)
      .catch(() => setQuestions([]));
    fetchQuizzes(selectedCourseId).then(setQuizzes).catch(() => setQuizzes([]));
  }, [selectedCourseId, fetchQuizzes]);

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);

  const totalStudents = courses.reduce((sum, c) => sum + c.enrollmentCount, 0);
  const upcomingLives = courses.filter((c) => c.status === 'upcoming').length;

  const filteredQuestions = questions.filter((q) => {
    if (questionFilter === 'answered') return q.answered;
    if (questionFilter === 'unanswered') return !q.answered;
    return true;
  });

  const handleMarkAnswered = async (id: string) => {
    await fetch(`/api/questions/${id}/answer`, { method: 'PUT' });
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, answered: true } : q)));
  };

  const handleHighlight = async (id: string) => {
    await fetch(`/api/questions/${id}/highlight`, { method: 'PUT' });
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, highlighted: !q.highlighted } : q)));
  };

  const handleAddQuiz = async () => {
    if (!selectedCourseId || !quizForm.title) return;
    const parts = quizForm.triggerTimestamp.split(':');
    const triggerSeconds =
      parts.length === 2 ? parseInt(parts[0]) * 60 + parseInt(parts[1]) : 0;
    await createQuiz({
      courseId: selectedCourseId,
      title: quizForm.title,
      triggerTimestamp: triggerSeconds,
      questions: quizQuestions.map((q, i) => ({
        id: `q-${Date.now()}-${i}`,
        content: q.content,
        options: q.options,
        correctIndex: q.correctIndex,
      })),
    });
    setShowQuizForm(false);
    setQuizForm({ title: '', triggerTimestamp: '' });
    setQuizQuestions([{ content: '', options: ['', '', '', ''], correctIndex: 0 }]);
    fetchQuizzes(selectedCourseId).then(setQuizzes).catch(() => setQuizzes([]));
  };

  const statusLabel: Record<string, string> = {
    upcoming: '即将开始',
    live: '直播中',
    ended: '已结束',
    replay: '回放',
  };
  const statusColor: Record<string, string> = {
    upcoming: 'text-blue-400',
    live: 'text-rose-400',
    ended: 'text-gray-400',
    replay: 'text-emerald-400',
  };

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <aside className="w-72 flex-shrink-0 border-r border-white/10 bg-slate-900/50 p-4 overflow-y-auto">
        <button
          onClick={() => navigate('/instructor/course/create')}
          className="mb-4 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          <PlusCircle className="h-4 w-4" />
          创建新课程
        </button>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
          我的课程
        </h3>
        <div className="flex flex-col gap-2">
          {courses.map((course) => (
            <button
              key={course.id}
              onClick={() => setSelectedCourseId(course.id)}
              className={`rounded-lg border p-3 text-left transition-all ${
                selectedCourseId === course.id
                  ? 'border-blue-500/50 bg-blue-500/10'
                  : 'border-white/5 bg-slate-800/50 hover:border-white/10 hover:bg-slate-800'
              }`}
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-medium text-white line-clamp-1">
                  {course.title}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs ${statusColor[course.status]}`}>
                  {statusLabel[course.status]}
                </span>
                <span className="text-xs text-gray-500">
                  <Users className="inline h-3 w-3" /> {course.enrollmentCount}
                </span>
              </div>
            </button>
          ))}
          {courses.length === 0 && (
            <p className="py-4 text-center text-sm text-gray-500">暂无课程</p>
          )}
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6">
        {!selectedCourse ? (
          <div>
            <div className="mb-8 flex items-center gap-3">
              <Monitor className="h-7 w-7 text-orange-400" />
              <h1 className="text-2xl font-bold text-white">讲师工作台</h1>
            </div>
            <p className="mb-8 text-gray-400">
              欢迎回来，{currentUser?.name ?? '讲师'}！选择左侧课程查看详情，或创建新课程。
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-white/5 bg-slate-800 p-5">
                <div className="mb-2 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-400" />
                  <span className="text-sm text-gray-400">课程总数</span>
                </div>
                <p className="text-3xl font-bold text-white">{courses.length}</p>
              </div>
              <div className="rounded-xl border border-white/5 bg-slate-800 p-5">
                <div className="mb-2 flex items-center gap-2">
                  <Users className="h-5 w-5 text-emerald-400" />
                  <span className="text-sm text-gray-400">学员总数</span>
                </div>
                <p className="text-3xl font-bold text-white">{totalStudents}</p>
              </div>
              <div className="rounded-xl border border-white/5 bg-slate-800 p-5">
                <div className="mb-2 flex items-center gap-2">
                  <Radio className="h-5 w-5 text-orange-400" />
                  <span className="text-sm text-gray-400">即将直播</span>
                </div>
                <p className="text-3xl font-bold text-white">{upcomingLives}</p>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-6 rounded-xl border border-white/5 bg-slate-800 p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="mb-1 text-xl font-bold text-white">{selectedCourse.title}</h2>
                  <p className="mb-3 text-sm text-gray-400">{selectedCourse.description}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span className={`font-medium ${statusColor[selectedCourse.status]}`}>
                      {statusLabel[selectedCourse.status]}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {selectedCourse.enrollmentCount} 学员
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {selectedCourse.duration} 分钟
                    </span>
                  </div>
                </div>
                {selectedCourse.coverImage && (
                  <img
                    src={selectedCourse.coverImage}
                    alt={selectedCourse.title}
                    className="h-20 w-32 rounded-lg object-cover"
                  />
                )}
              </div>
            </div>

            <div className="mb-6 flex flex-wrap gap-3">
              <button
                onClick={() => navigate(`/instructor/course/${selectedCourse.id}/edit`)}
                className="flex items-center gap-2 rounded-lg bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-500/20"
              >
                <Edit3 className="h-4 w-4" />
                编辑课程
              </button>
              {selectedCourse.status === 'upcoming' && (
                <button
                  onClick={async () => {
                    await fetch('/api/live/start', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ courseId: selectedCourse.id }),
                    });
                    navigate(`/instructor/live/${selectedCourse.id}/control`);
                  }}
                  className="flex items-center gap-2 rounded-lg bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-400 transition-colors hover:bg-rose-500/20"
                >
                  <Play className="h-4 w-4" />
                  开始直播
                </button>
              )}
              {selectedCourse.status === 'live' && (
                <button
                  onClick={() => navigate(`/instructor/live/${selectedCourse.id}/control`)}
                  className="flex items-center gap-2 rounded-lg bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-400 transition-colors hover:bg-rose-500/20"
                >
                  <Radio className="h-4 w-4" />
                  进入直播
                </button>
              )}
              {(selectedCourse.status === 'ended' || selectedCourse.status === 'replay') && (
                <button
                  onClick={() => navigate(`/instructor/course/${selectedCourse.id}/stats`)}
                  className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-400 transition-colors hover:bg-emerald-500/20"
                >
                  <BarChart3 className="h-4 w-4" />
                  查看统计
                </button>
              )}
            </div>

            <div className="mb-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
                  <HelpCircle className="h-5 w-5 text-amber-400" />
                  提问汇总
                </h3>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-gray-500" />
                  {(['all', 'unanswered', 'answered'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setQuestionFilter(f)}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                        questionFilter === f
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'text-gray-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {f === 'all' ? '全部' : f === 'answered' ? '已解答' : '待解答'}
                    </button>
                  ))}
                </div>
              </div>
              {filteredQuestions.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {filteredQuestions.map((q) => (
                    <QuestionItem
                      key={q.id}
                      question={q}
                      onMarkAnswered={handleMarkAnswered}
                      onHighlight={handleHighlight}
                    />
                  ))}
                </div>
              ) : (
                <p className="rounded-lg border border-white/5 bg-slate-800/50 p-4 text-center text-sm text-gray-500">
                  暂无提问
                </p>
              )}
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
                  <ClipboardList className="h-5 w-5 text-purple-400" />
                  测验配置
                </h3>
                <button
                  onClick={() => setShowQuizForm(!showQuizForm)}
                  className="flex items-center gap-1 rounded-md bg-purple-500/10 px-3 py-1.5 text-xs font-medium text-purple-400 transition-colors hover:bg-purple-500/20"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  添加小测
                </button>
              </div>

              {quizzes.length > 0 && (
                <div className="mb-4 flex flex-col gap-2">
                  {quizzes.map((quiz) => (
                    <div
                      key={quiz.id}
                      className="rounded-lg border border-white/5 bg-slate-800/50 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-white">{quiz.title}</span>
                        <span className="text-xs text-gray-500">
                          触发时间: {Math.floor(quiz.triggerTimestamp / 60)}:
                          {String(quiz.triggerTimestamp % 60).padStart(2, '0')}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-400">
                        {quiz.questions.length} 道题目
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {showQuizForm && (
                <div className="rounded-lg border border-purple-500/20 bg-slate-800/50 p-4">
                  <div className="mb-3 grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs text-gray-400">测验标题</label>
                      <input
                        value={quizForm.title}
                        onChange={(e) =>
                          setQuizForm((p) => ({ ...p, title: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-purple-500"
                        placeholder="输入测验标题"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-gray-400">触发时间 (mm:ss)</label>
                      <input
                        value={quizForm.triggerTimestamp}
                        onChange={(e) =>
                          setQuizForm((p) => ({ ...p, triggerTimestamp: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-purple-500"
                        placeholder="05:00"
                      />
                    </div>
                  </div>
                  {quizQuestions.map((qq, qi) => (
                    <div
                      key={qi}
                      className="mb-4 rounded-lg border border-white/5 bg-slate-900/50 p-3"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-300">
                          题目 {qi + 1}
                        </span>
                        {quizQuestions.length > 1 && (
                          <button
                            onClick={() =>
                              setQuizQuestions((prev) => prev.filter((_, i) => i !== qi))
                            }
                            className="text-xs text-rose-400 hover:text-rose-300"
                          >
                            删除
                          </button>
                        )}
                      </div>
                      <input
                        value={qq.content}
                        onChange={(e) =>
                          setQuizQuestions((prev) =>
                            prev.map((item, i) =>
                              i === qi ? { ...item, content: e.target.value } : item
                            )
                          )
                        }
                        className="mb-2 w-full rounded-md border border-white/10 bg-slate-800 px-3 py-1.5 text-sm text-white placeholder-gray-500 outline-none focus:border-purple-500"
                        placeholder="题目内容"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        {qq.options.map((opt, oi) => (
                          <div key={oi} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`correct-${qi}`}
                              checked={qq.correctIndex === oi}
                              onChange={() =>
                                setQuizQuestions((prev) =>
                                  prev.map((item, i) =>
                                    i === qi ? { ...item, correctIndex: oi } : item
                                  )
                                )
                              }
                              className="accent-purple-500"
                            />
                            <input
                              value={opt}
                              onChange={(e) =>
                                setQuizQuestions((prev) =>
                                  prev.map((item, i) =>
                                    i === qi
                                      ? {
                                          ...item,
                                          options: item.options.map((o, j) =>
                                            j === oi ? e.target.value : o
                                          ),
                                        }
                                      : item
                                  )
                                )
                              }
                              className="w-full rounded-md border border-white/10 bg-slate-800 px-2 py-1 text-xs text-white placeholder-gray-500 outline-none focus:border-purple-500"
                              placeholder={`选项 ${oi + 1}`}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setQuizQuestions((prev) => [
                          ...prev,
                          { content: '', options: ['', '', '', ''], correctIndex: 0 },
                        ])
                      }
                      className="rounded-md border border-white/10 bg-slate-900 px-3 py-1.5 text-xs text-gray-300 transition-colors hover:bg-slate-800"
                    >
                      添加题目
                    </button>
                    <button
                      onClick={handleAddQuiz}
                      className="rounded-md bg-purple-500 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-purple-600"
                    >
                      保存测验
                    </button>
                    <button
                      onClick={() => setShowQuizForm(false)}
                      className="rounded-md border border-white/10 px-3 py-1.5 text-xs text-gray-400 transition-colors hover:bg-white/5"
                    >
                      取消
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
