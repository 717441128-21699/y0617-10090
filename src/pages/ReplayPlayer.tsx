import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Play,
  Pause,
  Volume2,
  Maximize,
  MessageSquare,
  HelpCircle,
  Send,
  CheckCircle,
  Circle,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useCourseStore } from '@/store/useCourseStore';
import { useQuizStore } from '@/store/useQuizStore';
import QuizModal from '@/components/QuizModal';
import type { Question, Comment, Quiz } from '@/types';

const MOCK_COMMENTS: Comment[] = [
  { id: 'c1', sessionId: 's1', userId: 'u1', userName: '张小明', content: '这个概念讲得很清楚', timestamp: 30, createdAt: '' },
  { id: 'c2', sessionId: 's1', userId: 'u2', userName: '李思远', content: '老师能再解释一下吗？', timestamp: 120, createdAt: '' },
  { id: 'c3', sessionId: 's1', userId: 'u3', userName: '王雨晴', content: '理解了，谢谢！', timestamp: 250, createdAt: '' },
  { id: 'c4', sessionId: 's1', userId: 'u4', userName: '陈浩然', content: '这个例子很棒', timestamp: 400, createdAt: '' },
  { id: 'c5', sessionId: 's1', userId: 'u1', userName: '张小明', content: '和我想的一样', timestamp: 580, createdAt: '' },
];

const MOCK_QUESTIONS: Question[] = [
  { id: 'q1', courseId: '1', sessionId: 's1', studentId: 'u2', studentName: '李思远', content: '如何区分这两种设计模式？', timestamp: 90, answered: true, highlighted: false, createdAt: '' },
  { id: 'q2', courseId: '1', sessionId: 's1', studentId: 'u3', studentName: '王雨晴', content: '这个算法的时间复杂度是多少？', timestamp: 300, answered: false, highlighted: false, createdAt: '' },
  { id: 'q3', courseId: '1', sessionId: 's1', studentId: 'u1', studentName: '张小明', content: '什么时候应该用单例模式？', timestamp: 500, answered: false, highlighted: false, createdAt: '' },
];

const MOCK_QUIZZES: Quiz[] = [
  {
    id: 'quiz1',
    courseId: '1',
    triggerTimestamp: 200,
    title: '知识检测',
    questions: [
      { id: 'qq1', content: '以下哪个是创建型设计模式？', options: ['观察者模式', '单例模式', '适配器模式', '策略模式'], correctIndex: 1 },
    ],
  },
];

const TOTAL_DURATION = 720;

type TabType = 'comments' | 'questions';
type SpeedType = 0.5 | 1 | 1.5 | 2;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function ReplayPlayer() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuthStore();
  const { currentCourse, fetchCourseById } = useCourseStore();
  const { activeQuiz, setActiveQuiz, clearActiveQuiz } = useQuizStore();

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState<SpeedType>(1);
  const [activeTab, setActiveTab] = useState<TabType>('comments');
  const [comments, setComments] = useState<Comment[]>(MOCK_COMMENTS);
  const [questions, setQuestions] = useState<Question[]>(MOCK_QUESTIONS);
  const [commentInput, setCommentInput] = useState('');
  const [questionInput, setQuestionInput] = useState('');
  const [hoveredDot, setHoveredDot] = useState<{ type: string; index: number } | null>(null);
  const [triggeredQuizzes, setTriggeredQuizzes] = useState<Set<string>>(new Set());

  const progressRef = useRef<HTMLDivElement>(null);
  const commentListRef = useRef<HTMLDivElement>(null);
  const activeCommentRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (id) {
      fetchCourseById(id);
    }
  }, [id]);

  useEffect(() => {
    if (playing) {
      timerRef.current = window.setInterval(() => {
        setCurrentTime((prev) => {
          const next = prev + speed;
          if (next >= TOTAL_DURATION) {
            setPlaying(false);
            return TOTAL_DURATION;
          }
          return next;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [playing, speed]);

  useEffect(() => {
    if (activeCommentRef.current) {
      activeCommentRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [currentTime]);

  useEffect(() => {
    for (const quiz of MOCK_QUIZZES) {
      if (
        !triggeredQuizzes.has(quiz.id) &&
        currentTime >= quiz.triggerTimestamp &&
        currentTime < quiz.triggerTimestamp + speed + 1 &&
        !activeQuiz
      ) {
        setTriggeredQuizzes((prev) => new Set(prev).add(quiz.id));
        setPlaying(false);
        setActiveQuiz(quiz);
        break;
      }
    }
  }, [currentTime, triggeredQuizzes, activeQuiz]);

  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, x / rect.width));
    setCurrentTime(ratio * TOTAL_DURATION);
  }, []);

  const handleSendComment = () => {
    if (!commentInput.trim() || !currentUser) return;
    setComments((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        sessionId: 's1',
        userId: currentUser.id,
        userName: currentUser.name,
        content: commentInput.trim(),
        timestamp: Math.floor(currentTime),
        createdAt: new Date().toISOString(),
      },
    ]);
    setCommentInput('');
  };

  const handleSubmitQuestion = () => {
    if (!questionInput.trim() || !currentUser) return;
    setQuestions((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        courseId: id!,
        sessionId: 's1',
        studentId: currentUser.id,
        studentName: currentUser.name,
        content: questionInput.trim(),
        timestamp: Math.floor(currentTime),
        answered: false,
        highlighted: false,
        createdAt: new Date().toISOString(),
      },
    ]);
    setQuestionInput('');
  };

  const jumpTo = (time: number) => {
    setCurrentTime(Math.max(0, Math.min(time, TOTAL_DURATION)));
  };

  const progress = currentTime / TOTAL_DURATION;
  const sortedComments = [...comments].sort((a, b) => a.timestamp - b.timestamp);

  const timelineDots = [
    ...questions.map((q, i) => ({ type: 'question', time: q.timestamp, index: i, preview: q.content })),
    ...comments.map((c, i) => ({ type: 'comment', time: c.timestamp, index: i, preview: `${c.userName}: ${c.content}` })),
  ];

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    { key: 'comments', label: '评论流', icon: <MessageSquare className="h-4 w-4" /> },
    { key: 'questions', label: '提问', icon: <HelpCircle className="h-4 w-4" /> },
  ];

  return (
    <div className="flex h-screen bg-slate-900">
      <div className="flex flex-1 flex-col">
        <div className="relative flex-1 bg-black">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <Play className="mx-auto mb-4 h-16 w-16 text-blue-400" />
              <p className="text-2xl font-bold text-white">回放视频</p>
              <p className="mt-2 text-sm text-gray-500">{currentCourse?.title ?? '课程回放'}</p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 bg-slate-800/90 px-4 py-3">
          <div
            ref={progressRef}
            onClick={handleProgressClick}
            className="group relative mb-3 h-2 cursor-pointer rounded-full bg-slate-700"
          >
            <div
              className="h-full rounded-full bg-blue-500 transition-all"
              style={{ width: `${progress * 100}%` }}
            />
            <div
              className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-blue-400 bg-slate-900 opacity-0 transition-opacity group-hover:opacity-100"
              style={{ left: `calc(${progress * 100}% - 8px)` }}
            />

            {timelineDots.map((dot, i) => {
              const left = (dot.time / TOTAL_DURATION) * 100;
              if (left < 0 || left > 100) return null;
              const isQuestion = dot.type === 'question';
              return (
                <div
                  key={`${dot.type}-${i}`}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
                  style={{ left: `${left}%` }}
                  onMouseEnter={() => setHoveredDot({ type: dot.type, index: i })}
                  onMouseLeave={() => setHoveredDot(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    jumpTo(dot.time);
                  }}
                >
                  <div
                    className={`h-3 w-3 rounded-full border-2 ${
                      isQuestion
                        ? 'border-orange-400 bg-orange-500'
                        : 'border-blue-300 bg-blue-400'
                    } cursor-pointer transition-transform hover:scale-150`}
                  />
                  {hoveredDot?.type === dot.type && hoveredDot?.index === i && (
                    <div className="absolute bottom-5 left-1/2 z-10 w-48 -translate-x-1/2 rounded-lg border border-white/10 bg-slate-700 px-2.5 py-1.5 text-xs text-gray-200 shadow-xl">
                      <div className="flex items-center gap-1 text-[10px] text-gray-400">
                        {formatTime(dot.time)}
                        {isQuestion && <span className="text-orange-400">提问</span>}
                      </div>
                      <p className="mt-0.5 line-clamp-2">{dot.preview}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setPlaying(!playing)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
            >
              {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </button>

            <span className="min-w-[100px] text-xs font-mono text-gray-400">
              {formatTime(currentTime)} / {formatTime(TOTAL_DURATION)}
            </span>

            <div className="flex items-center gap-1">
              {([0.5, 1, 1.5, 2] as SpeedType[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={`rounded px-1.5 py-0.5 text-xs font-medium transition-colors ${
                    speed === s
                      ? 'bg-blue-500/20 text-blue-400'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-gray-400" />
              <button className="rounded p-1 text-gray-400 transition-colors hover:text-white">
                <Maximize className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex w-[30%] min-w-[320px] flex-col glass">
        <div className="flex border-b border-white/10">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'border-b-2 border-blue-500 text-blue-400'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <div ref={commentListRef} className="flex-1 overflow-y-auto p-3">
          {activeTab === 'comments' && (
            <div className="flex flex-col gap-2">
              {sortedComments.map((c) => {
                const isActive = Math.abs(c.timestamp - currentTime) < 15;
                return (
                  <div
                    key={c.id}
                    ref={isActive ? activeCommentRef : undefined}
                    className={`flex items-start gap-2 rounded-lg px-2.5 py-2 transition-colors ${
                      isActive ? 'bg-slate-700' : ''
                    }`}
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-400">
                      {c.userName[0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-gray-400">{c.userName}</span>
                        <span className="rounded bg-slate-600/50 px-1.5 py-0.5 text-[10px] text-gray-400">
                          {formatTime(c.timestamp)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm text-gray-200">{c.content}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'questions' && (
            <div className="flex flex-col gap-3">
              {questions.map((q) => (
                <div
                  key={q.id}
                  onClick={() => jumpTo(q.timestamp)}
                  className="cursor-pointer rounded-lg border border-white/5 bg-slate-800/50 p-3 transition-colors hover:border-white/10 hover:bg-slate-700/50"
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-400">
                        {q.studentName[0]}
                      </div>
                      <span className="text-sm font-medium text-gray-300">{q.studentName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-600/50 px-1.5 py-0.5 text-[10px] text-gray-400">
                        {formatTime(q.timestamp)}
                      </span>
                      {q.answered ? (
                        <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-400">
                          <CheckCircle className="h-3 w-3" />
                          已解答
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 rounded-full bg-orange-500/20 px-2 py-0.5 text-xs font-medium text-orange-400">
                          <Circle className="h-3 w-3" />
                          待解答
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-200">{q.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-white/10 p-3">
          {activeTab === 'comments' && (
            <div className="flex items-center gap-2">
              <input
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendComment()}
                placeholder="添加评论..."
                className="flex-1 rounded-lg border border-white/10 bg-slate-700/50 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500/50"
              />
              <span className="shrink-0 rounded bg-slate-600/50 px-2 py-1 text-[10px] text-gray-400">
                {formatTime(Math.floor(currentTime))}
              </span>
              <button
                onClick={handleSendComment}
                disabled={!commentInput.trim()}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500 text-white transition-colors hover:bg-blue-600 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          )}

          {activeTab === 'questions' && (
            <div className="flex items-center gap-2">
              <input
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmitQuestion()}
                placeholder="输入问题..."
                className="flex-1 rounded-lg border border-white/10 bg-slate-700/50 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500/50"
              />
              <span className="shrink-0 rounded bg-slate-600/50 px-2 py-1 text-[10px] text-gray-400">
                {formatTime(Math.floor(currentTime))}
              </span>
              <button
                onClick={handleSubmitQuestion}
                disabled={!questionInput.trim()}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500 text-white transition-colors hover:bg-blue-600 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {activeQuiz && (
        <QuizModal
          quiz={activeQuiz}
          onClose={() => {
            clearActiveQuiz();
            setPlaying(true);
          }}
        />
      )}
    </div>
  );
}
