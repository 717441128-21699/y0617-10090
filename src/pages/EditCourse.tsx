import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Edit3, ChevronDown, ChevronUp, Trash2, X, Loader2 } from 'lucide-react';
import { useCourseStore } from '@/store/useCourseStore';
import { useQuizStore } from '@/store/useQuizStore';

const categories = ['编程开发', '数据科学', '人工智能', '产品设计', '商业管理', '语言学习', '音乐艺术', '其他'];

interface QuizForm {
  id?: string;
  title: string;
  triggerTimestamp: string;
  questions: {
    id?: string;
    content: string;
    options: string[];
    correctIndex: number;
  }[];
}

export default function EditCourse() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentCourse, fetchCourseById, updateCourse } = useCourseStore();
  const { fetchQuizzes, createQuiz } = useQuizStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [scheduledAt, setScheduledAt] = useState('');
  const [duration, setDuration] = useState(60);
  const [quizExpanded, setQuizExpanded] = useState(false);
  const [quizzes, setQuizzes] = useState<QuizForm[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetchCourseById(id).finally(() => setLoading(false));
    fetchQuizzes(id)
      .then((data) =>
        setQuizzes(
          data.map((q) => ({
            id: q.id,
            title: q.title,
            triggerTimestamp: `${Math.floor(q.triggerTimestamp / 60)}:${String(q.triggerTimestamp % 60).padStart(2, '0')}`,
            questions: q.questions.map((qq) => ({
              id: qq.id,
              content: qq.content,
              options: qq.options,
              correctIndex: qq.correctIndex,
            })),
          }))
        )
      )
      .catch(() => setQuizzes([]));
  }, [id, fetchCourseById, fetchQuizzes]);

  useEffect(() => {
    if (!currentCourse) return;
    setTitle(currentCourse.title);
    setDescription(currentCourse.description);
    setCoverImage(currentCourse.coverImage);
    setCategory(currentCourse.category);
    setDuration(currentCourse.duration);
    if (currentCourse.scheduledAt) {
      const d = new Date(currentCourse.scheduledAt);
      const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
      setScheduledAt(local.toISOString().slice(0, 16));
    }
  }, [currentCourse]);

  const addQuiz = () => {
    setQuizzes([
      ...quizzes,
      { title: '', triggerTimestamp: '', questions: [{ content: '', options: ['', '', '', ''], correctIndex: 0 }] },
    ]);
  };

  const removeQuiz = (index: number) => {
    setQuizzes(quizzes.filter((_, i) => i !== index));
  };

  const updateQuiz = (index: number, field: string, value: string) => {
    setQuizzes(quizzes.map((q, i) => (i === index ? { ...q, [field]: value } : q)));
  };

  const addQuestion = (quizIndex: number) => {
    setQuizzes(
      quizzes.map((q, i) =>
        i === quizIndex
          ? { ...q, questions: [...q.questions, { content: '', options: ['', '', '', ''], correctIndex: 0 }] }
          : q
      )
    );
  };

  const removeQuestion = (quizIndex: number, qIndex: number) => {
    setQuizzes(
      quizzes.map((q, i) =>
        i === quizIndex
          ? { ...q, questions: q.questions.filter((_, qi) => qi !== qIndex) }
          : q
      )
    );
  };

  const updateQuestion = (quizIndex: number, qIndex: number, field: string, value: string) => {
    setQuizzes(
      quizzes.map((q, i) =>
        i === quizIndex
          ? {
              ...q,
              questions: q.questions.map((qq, qi) =>
                qi === qIndex ? { ...qq, [field]: value } : qq
              ),
            }
          : q
      )
    );
  };

  const updateOption = (quizIndex: number, qIndex: number, optIndex: number, value: string) => {
    setQuizzes(
      quizzes.map((q, i) =>
        i === quizIndex
          ? {
              ...q,
              questions: q.questions.map((qq, qi) =>
                qi === qIndex
                  ? { ...qq, options: qq.options.map((o, oi) => (oi === optIndex ? value : o)) }
                  : qq
              ),
            }
          : q
      )
    );
  };

  const updateCorrectIndex = (quizIndex: number, qIndex: number, correctIndex: number) => {
    setQuizzes(
      quizzes.map((q, i) =>
        i === quizIndex
          ? {
              ...q,
              questions: q.questions.map((qq, qi) =>
                qi === qIndex ? { ...qq, correctIndex } : qq
              ),
            }
          : q
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || submitting) return;
    setSubmitting(true);
    try {
      await updateCourse(id, {
        title,
        description,
        coverImage,
        category,
        scheduledAt,
        duration,
      });
      for (const quiz of quizzes) {
        if (quiz.id) continue;
        const parts = quiz.triggerTimestamp.split(':');
        const triggerSeconds = parts.length === 2 ? parseInt(parts[0]) * 60 + parseInt(parts[1]) : 0;
        await createQuiz({
          courseId: id,
          title: quiz.title,
          triggerTimestamp: triggerSeconds,
          questions: quiz.questions.map((q, i) => ({
            id: q.id ?? `q-${Date.now()}-${i}`,
            content: q.content,
            options: q.options,
            correctIndex: q.correctIndex,
          })),
        });
      }
      navigate('/instructor');
    } catch {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <Edit3 className="h-7 w-7 text-blue-400" />
        <h1 className="text-2xl font-bold text-white">编辑课程</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">课程标题</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-lg border border-white/10 bg-slate-800 px-4 py-2.5 text-white placeholder-gray-500 outline-none focus:border-blue-500"
              placeholder="输入课程标题"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">课程描述</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              className="w-full rounded-lg border border-white/10 bg-slate-800 px-4 py-2.5 text-white placeholder-gray-500 outline-none focus:border-blue-500 resize-none"
              placeholder="描述课程内容和学习目标"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">封面图片 URL</label>
            <div className="flex gap-3">
              <input
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                className="flex-1 rounded-lg border border-white/10 bg-slate-800 px-4 py-2.5 text-white placeholder-gray-500 outline-none focus:border-blue-500"
                placeholder="https://example.com/cover.jpg"
              />
              {coverImage && (
                <div className="relative h-10 w-20 flex-shrink-0">
                  <img src={coverImage} alt="预览" className="h-10 w-20 rounded-lg object-cover" />
                  <button
                    type="button"
                    onClick={() => setCoverImage('')}
                    className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-white"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-300">课程分类</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-blue-500"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-300">课程时长（分钟）</label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
                min={1}
                required
                className="w-full rounded-lg border border-white/10 bg-slate-800 px-4 py-2.5 text-white placeholder-gray-500 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">计划开播时间</label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              required
              className="w-full rounded-lg border border-white/10 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-blue-500"
            />
          </div>

          <div className="rounded-xl border border-white/5 bg-slate-800/50">
            <button
              type="button"
              onClick={() => setQuizExpanded(!quizExpanded)}
              className="flex w-full items-center justify-between p-4 text-left"
            >
              <span className="text-sm font-medium text-gray-300">测验配置 ({quizzes.length} 个测验)</span>
              {quizExpanded ? (
                <ChevronUp className="h-4 w-4 text-gray-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-500" />
              )}
            </button>

            {quizExpanded && (
              <div className="border-t border-white/5 p-4">
                {quizzes.map((quiz, qi) => (
                  <div
                    key={qi}
                    className="mb-4 rounded-lg border border-white/5 bg-slate-900/50 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-medium text-white">
                        测验 {qi + 1}
                        {quiz.id && (
                          <span className="ml-2 text-xs text-gray-500">（已保存）</span>
                        )}
                      </span>
                      {!quiz.id && (
                        <button
                          type="button"
                          onClick={() => removeQuiz(qi)}
                          className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
                        >
                          <Trash2 className="h-3 w-3" />
                          删除测验
                        </button>
                      )}
                    </div>
                    <div className="mb-3 grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs text-gray-400">测验标题</label>
                        <input
                          value={quiz.title}
                          onChange={(e) => updateQuiz(qi, 'title', e.target.value)}
                          disabled={!!quiz.id}
                          className="w-full rounded-md border border-white/10 bg-slate-800 px-3 py-1.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 disabled:opacity-50"
                          placeholder="输入测验标题"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-gray-400">触发时间 (mm:ss)</label>
                        <input
                          value={quiz.triggerTimestamp}
                          onChange={(e) => updateQuiz(qi, 'triggerTimestamp', e.target.value)}
                          disabled={!!quiz.id}
                          className="w-full rounded-md border border-white/10 bg-slate-800 px-3 py-1.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 disabled:opacity-50"
                          placeholder="05:00"
                        />
                      </div>
                    </div>
                    {quiz.questions.map((q, qqi) => (
                      <div
                        key={qqi}
                        className="mb-3 rounded-md border border-white/5 bg-slate-800/50 p-3"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs font-medium text-gray-300">题目 {qqi + 1}</span>
                          {!quiz.id && quiz.questions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeQuestion(qi, qqi)}
                              className="text-xs text-rose-400 hover:text-rose-300"
                            >
                              删除题目
                            </button>
                          )}
                        </div>
                        <input
                          value={q.content}
                          onChange={(e) => updateQuestion(qi, qqi, 'content', e.target.value)}
                          disabled={!!quiz.id}
                          className="mb-2 w-full rounded-md border border-white/10 bg-slate-800 px-3 py-1.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 disabled:opacity-50"
                          placeholder="题目内容"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          {q.options.map((opt, oi) => (
                            <div key={oi} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`correct-${qi}-${qqi}`}
                                checked={q.correctIndex === oi}
                                onChange={() => updateCorrectIndex(qi, qqi, oi)}
                                disabled={!!quiz.id}
                                className="accent-blue-500"
                              />
                              <input
                                value={opt}
                                onChange={(e) => updateOption(qi, qqi, oi, e.target.value)}
                                disabled={!!quiz.id}
                                className="w-full rounded-md border border-white/10 bg-slate-900 px-2 py-1 text-xs text-white placeholder-gray-500 outline-none focus:border-blue-500 disabled:opacity-50"
                                placeholder={`选项 ${oi + 1}`}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                    {!quiz.id && (
                      <button
                        type="button"
                        onClick={() => addQuestion(qi)}
                        className="rounded-md border border-white/10 bg-slate-800 px-3 py-1.5 text-xs text-gray-300 transition-colors hover:bg-slate-700"
                      >
                        添加题目
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addQuiz}
                  className="flex items-center gap-1 rounded-lg bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-500/20"
                >
                  <Edit3 className="h-4 w-4" />
                  添加测验
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-500 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
            >
              {submitting ? '保存中...' : '保存修改'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/instructor')}
              className="rounded-lg border border-white/10 px-6 py-2.5 text-sm text-gray-300 transition-colors hover:bg-white/5"
            >
              取消
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
