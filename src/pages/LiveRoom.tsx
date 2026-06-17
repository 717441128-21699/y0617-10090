import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import {
  Eye,
  Maximize,
  Send,
  Radio,
  MessageSquare,
  HelpCircle,
  Users,
  Clock,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useLiveStore } from '@/store/useLiveStore';
import { useQuizStore } from '@/store/useQuizStore';
import { useCourseStore } from '@/store/useCourseStore';
import QuizModal from '@/components/QuizModal';
import QuestionItem from '@/components/QuestionItem';

const MOCK_VIEWERS = [
  '张小明',
  '李思远',
  '王雨晴',
  '陈浩然',
  '赵梦琪',
];

type TabType = 'chat' | 'question' | 'viewers';

export default function LiveRoom() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuthStore();
  const { currentSession, viewerCount, questions, comments, fetchLiveStatus, addComment, addQuestion } = useLiveStore();
  const { activeQuiz, clearActiveQuiz, fetchQuizzes } = useQuizStore();
  const { currentCourse, fetchCourseById } = useCourseStore();

  const [activeTab, setActiveTab] = useState<TabType>('chat');
  const [chatInput, setChatInput] = useState('');
  const [questionInput, setQuestionInput] = useState('');
  const [countdown, setCountdown] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const isLive = currentSession?.status === 'live';
  const isWaiting = !currentSession || currentSession.status === 'waiting';

  useEffect(() => {
    if (id) {
      fetchCourseById(id);
      fetchLiveStatus(id);
      fetchQuizzes(id);
    }
  }, [id]);

  useEffect(() => {
    if (!isWaiting || !currentCourse?.scheduledAt) return;
    const interval = setInterval(() => {
      const target = new Date(currentCourse.scheduledAt).getTime();
      const diff = target - Date.now();
      if (diff <= 0) {
        setCountdown('即将开始');
        clearInterval(interval);
        return;
      }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown(`${h}时${m}分${s}秒`);
    }, 1000);
    return () => clearInterval(interval);
  }, [isWaiting, currentCourse?.scheduledAt]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  const handleSendChat = () => {
    if (!chatInput.trim() || !currentUser || !currentSession) return;
    addComment({
      id: crypto.randomUUID(),
      sessionId: currentSession.id,
      userId: currentUser.id,
      userName: currentUser.name,
      content: chatInput.trim(),
      timestamp: Date.now(),
      createdAt: new Date().toISOString(),
    });
    setChatInput('');
  };

  const handleSubmitQuestion = () => {
    if (!questionInput.trim() || !currentUser || !currentSession) return;
    addQuestion({
      id: crypto.randomUUID(),
      courseId: id!,
      sessionId: currentSession.id,
      studentId: currentUser.id,
      studentName: currentUser.name,
      content: questionInput.trim(),
      timestamp: Date.now(),
      answered: false,
      highlighted: false,
      createdAt: new Date().toISOString(),
    });
    setQuestionInput('');
  };

  const myQuestionHighlighted = questions.some(
    (q) => q.studentId === currentUser?.id && q.highlighted
  );

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    { key: 'chat', label: '互动', icon: <MessageSquare className="h-4 w-4" /> },
    { key: 'question', label: '提问', icon: <HelpCircle className="h-4 w-4" /> },
    { key: 'viewers', label: '学员', icon: <Users className="h-4 w-4" /> },
  ];

  return (
    <div className="flex h-screen bg-slate-900">
      <div className="flex flex-1 flex-col">
        <div className="relative flex-1 bg-black">
          <div className="absolute inset-0 flex items-center justify-center">
            {isLive ? (
              <div className="text-center">
                <Radio className="mx-auto mb-4 h-16 w-16 text-rose-400" />
                <p className="text-2xl font-bold text-white">直播画面</p>
              </div>
            ) : (
              <div className="text-center">
                <Clock className="mx-auto mb-4 h-16 w-16 text-gray-500" />
                <p className="text-xl font-bold text-gray-400">直播尚未开始</p>
                {countdown && (
                  <p className="mt-2 text-sm text-gray-500">
                    预计 {countdown} 后开始
                  </p>
                )}
                {currentCourse?.scheduledAt && (
                  <p className="mt-1 text-xs text-gray-600">
                    计划时间：{new Date(currentCourse.scheduledAt).toLocaleString('zh-CN')}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="absolute left-4 top-4 flex items-center gap-2">
            <span className="pulse-live h-2.5 w-2.5 rounded-full bg-rose-500" />
            <span className="rounded-md bg-rose-500/90 px-2 py-0.5 text-xs font-bold text-white">
              直播中
            </span>
          </div>

          <div className="absolute left-4 bottom-4">
            <h2 className="text-lg font-bold text-white drop-shadow-lg">
              {currentCourse?.title ?? '课程直播'}
            </h2>
          </div>

          <div className="absolute right-4 bottom-4 flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-md bg-black/60 px-2.5 py-1 text-sm text-white">
              <Eye className="h-4 w-4" />
              <span>{viewerCount}</span>
            </div>
            <button className="rounded-md bg-black/60 p-1.5 text-white transition-colors hover:bg-black/80">
              <Maximize className="h-4 w-4" />
            </button>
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

        <div className="flex-1 overflow-y-auto p-3">
          {activeTab === 'chat' && (
            <div className="flex flex-col gap-2">
              {comments.length === 0 && (
                <p className="py-8 text-center text-sm text-gray-500">
                  暂无消息，快来互动吧
                </p>
              )}
              {comments.map((c) => (
                <div key={c.id} className="flex items-start gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-400">
                    {c.userName[0]}
                  </div>
                  <div>
                    <span className="text-xs font-medium text-gray-400">{c.userName}</span>
                    <p className="text-sm text-gray-200">{c.content}</p>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          )}

          {activeTab === 'question' && (
            <div className="flex flex-col gap-3">
              {myQuestionHighlighted && (
                <div className="animate-fade-in rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-center text-sm font-bold text-amber-400">
                  讲师正在回答你的问题！
                </div>
              )}
              {questions.length === 0 && (
                <p className="py-8 text-center text-sm text-gray-500">
                  暂无提问
                </p>
              )}
              {questions.map((q) => (
                <QuestionItem key={q.id} question={q} />
              ))}
            </div>
          )}

          {activeTab === 'viewers' && (
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm text-gray-400">
                <Eye className="h-4 w-4" />
                <span>当前在线 {viewerCount} 人</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {MOCK_VIEWERS.map((name) => (
                  <div
                    key={name}
                    className={`flex items-center gap-2.5 rounded-md px-3 py-2 ${
                      name === currentUser?.name
                        ? 'bg-blue-500/10 text-blue-400'
                        : 'text-gray-300'
                    }`}
                  >
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                        name === currentUser?.name
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'bg-slate-700 text-gray-400'
                      }`}
                    >
                      {name[0]}
                    </div>
                    <span className="text-sm font-medium">{name}</span>
                    {name === currentUser?.name && (
                      <span className="ml-auto text-xs text-blue-500">你</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-white/10 p-3">
          {activeTab === 'chat' && (
            <div className="flex items-center gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder="输入消息..."
                className="flex-1 rounded-lg border border-white/10 bg-slate-700/50 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500/50"
              />
              <button
                onClick={handleSendChat}
                disabled={!chatInput.trim()}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500 text-white transition-colors hover:bg-blue-600 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          )}

          {activeTab === 'question' && (
            <div className="flex items-center gap-2">
              <input
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmitQuestion()}
                placeholder="输入你的问题..."
                className="flex-1 rounded-lg border border-white/10 bg-slate-700/50 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500/50"
              />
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
          }}
        />
      )}
    </div>
  );
}
