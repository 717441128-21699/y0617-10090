import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Monitor,
  Radio,
  Users,
  MessageSquare,
  HelpCircle,
  Send,
  ScreenShare,
  ClipboardCheck,
  Square,
  Loader2,
  X,
} from 'lucide-react';
import { useLiveStore } from '@/store/useLiveStore';
import { useCourseStore } from '@/store/useCourseStore';
import { useQuizStore } from '@/store/useQuizStore';
import { useAuthStore } from '@/store/useAuthStore';
import QuestionItem from '@/components/QuestionItem';
import type { Question, Quiz } from '@/types';

type TabType = 'questions' | 'chat' | 'students';

interface OnlineStudent {
  id: string;
  name: string;
  joinedAt: string;
}

export default function LiveControl() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { currentCourse, fetchCourseById } = useCourseStore();
  const {
    currentSession,
    viewerCount,
    questions,
    comments,
    startLive,
    endLive,
    fetchLiveStatus,
    addComment,
  } = useLiveStore();
  const { fetchQuizzes, setActiveQuiz } = useQuizStore();

  const [activeTab, setActiveTab] = useState<TabType>('questions');
  const [chatInput, setChatInput] = useState('');
  const [isSharingScreen, setIsSharingScreen] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showEndDialog, setShowEndDialog] = useState(false);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [onlineStudents, setOnlineStudents] = useState<OnlineStudent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetchCourseById(id).finally(() => setLoading(false));
    fetchLiveStatus(id);
    fetchQuizzes(id).then(setQuizzes).catch(() => setQuizzes([]));
  }, [id, fetchCourseById, fetchLiveStatus, fetchQuizzes]);

  useEffect(() => {
    if (!currentSession) return;
    const interval = setInterval(() => {
      fetch(`/api/live/${currentSession.id}/students`)
        .then((r) => (r.ok ? r.json() : []))
        .then(setOnlineStudents)
        .catch(() => {});
    }, 5000);
    return () => clearInterval(interval);
  }, [currentSession]);

  const handleStartLive = async () => {
    if (!id) return;
    await startLive(id);
  };

  const handleEndLive = async () => {
    if (!currentSession) return;
    await endLive(currentSession.id);
    setShowEndDialog(false);
    navigate(`/instructor/course/${id}/stats`);
  };

  const handleMarkAnswered = async (qId: string) => {
    await fetch(`/api/questions/${qId}/answer`, { method: 'PATCH' });
  };

  const handleHighlight = async (qId: string) => {
    await fetch(`/api/questions/${qId}/highlight`, { method: 'PATCH' });
  };

  const handleSendChat = () => {
    if (!chatInput.trim() || !currentSession) return;
    addComment({
      id: `c-${Date.now()}`,
      sessionId: currentSession.id,
      userId: currentUser?.id ?? '',
      userName: currentUser?.name ?? '讲师',
      content: chatInput.trim(),
      timestamp: Date.now(),
      createdAt: new Date().toISOString(),
    });
    setChatInput('');
  };

  const handlePopQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setShowQuizModal(false);
  };

  const isLive = currentSession?.status === 'live';
  const isWaiting = !currentSession || currentSession.status === 'waiting';

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
      </div>
    );
  }

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    { key: 'questions', label: '提问', icon: <HelpCircle className="h-4 w-4" /> },
    { key: 'chat', label: '聊天', icon: <MessageSquare className="h-4 w-4" /> },
    { key: 'students', label: '学员', icon: <Users className="h-4 w-4" /> },
  ];

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 items-center justify-center bg-black/50 p-8">
          <div className="flex flex-col items-center gap-4">
            {isSharingScreen ? (
              <div className="flex h-full w-full items-center justify-center rounded-xl border border-white/10 bg-slate-900">
                <div className="text-center">
                  <Monitor className="mx-auto mb-3 h-16 w-16 text-gray-600" />
                  <p className="text-lg text-gray-400">屏幕共享区域</p>
                </div>
              </div>
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-xl border border-white/10 bg-slate-900">
                <div className="text-center">
                  <Monitor className="mx-auto mb-3 h-16 w-16 text-gray-600" />
                  <p className="text-lg text-gray-400">屏幕共享区域</p>
                  <p className="mt-1 text-sm text-gray-500">点击下方"共享屏幕"按钮开始</p>
                </div>
              </div>
            )}
            {currentCourse && (
              <div className="absolute left-12 top-20 rounded-lg bg-black/60 px-3 py-1.5">
                <p className="text-sm font-medium text-white">{currentCourse.title}</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex w-80 flex-shrink-0 flex-col border-l border-white/10 bg-slate-900/80">
          <div className="flex border-b border-white/10">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-3 text-xs font-medium transition-colors ${
                  activeTab === tab.key
                    ? 'border-b-2 border-blue-500 text-blue-400'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {activeTab === 'questions' && (
              <div className="flex flex-col gap-2">
                {questions.length > 0 ? (
                  questions.map((q) => (
                    <QuestionItem
                      key={q.id}
                      question={q}
                      onMarkAnswered={handleMarkAnswered}
                      onHighlight={handleHighlight}
                    />
                  ))
                ) : (
                  <p className="py-8 text-center text-sm text-gray-500">暂无提问</p>
                )}
              </div>
            )}

            {activeTab === 'chat' && (
              <div className="flex h-full flex-col">
                <div className="flex-1 space-y-2 overflow-y-auto">
                  {comments.map((c) => (
                    <div key={c.id} className="rounded-lg bg-slate-800/50 p-2.5">
                      <div className="mb-1 flex items-center gap-2">
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500/20 text-[10px] font-bold text-blue-400">
                          {c.userName[0]}
                        </div>
                        <span className="text-xs font-medium text-gray-300">{c.userName}</span>
                        <span className="text-[10px] text-gray-500">
                          {new Date(c.createdAt).toLocaleTimeString('zh-CN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-gray-200">{c.content}</p>
                    </div>
                  ))}
                  {comments.length === 0 && (
                    <p className="py-8 text-center text-sm text-gray-500">暂无消息</p>
                  )}
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                    className="flex-1 rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-xs text-white placeholder-gray-500 outline-none focus:border-blue-500"
                    placeholder="输入消息..."
                  />
                  <button
                    onClick={handleSendChat}
                    className="flex items-center justify-center rounded-lg bg-blue-500 px-3 py-2 text-white transition-colors hover:bg-blue-600"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'students' && (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs text-gray-400">在线学员</span>
                  <span className="flex items-center gap-1 text-xs font-medium text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {viewerCount} 人在线
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {onlineStudents.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center gap-2 rounded-lg bg-slate-800/50 px-3 py-2"
                    >
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-400">
                        {s.name[0]}
                      </div>
                      <span className="text-sm text-gray-200">{s.name}</span>
                    </div>
                  ))}
                  {onlineStudents.length === 0 && (
                    <p className="py-4 text-center text-xs text-gray-500">暂无在线学员</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 bg-slate-900/90 px-4 py-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {isLive ? (
              <>
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-rose-500" />
                </span>
                <span className="text-sm font-medium text-rose-400">直播中</span>
              </>
            ) : (
              <>
                <span className="h-3 w-3 rounded-full bg-gray-500" />
                <span className="text-sm font-medium text-gray-400">准备中</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-400">
            <Users className="h-4 w-4" />
            <span>{viewerCount}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSharingScreen(!isSharingScreen)}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              isSharingScreen
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            <ScreenShare className="h-3.5 w-3.5" />
            共享屏幕
          </button>

          <button
            onClick={() => setShowQuizModal(true)}
            disabled={!isLive || quizzes.length === 0}
            className="flex items-center gap-2 rounded-lg bg-orange-500/10 px-3 py-1.5 text-xs font-medium text-orange-400 transition-colors hover:bg-orange-500/20 disabled:opacity-40"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            弹出测验
          </button>

          {isWaiting ? (
            <button
              onClick={handleStartLive}
              className="flex items-center gap-2 rounded-lg bg-rose-500 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-rose-600"
            >
              <Radio className="h-3.5 w-3.5" />
              开始直播
            </button>
          ) : (
            <button
              onClick={() => setShowEndDialog(true)}
              className="flex items-center gap-2 rounded-lg bg-rose-500/10 px-4 py-1.5 text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/20"
            >
              <Square className="h-3.5 w-3.5" />
              结束直播
            </button>
          )}
        </div>
      </div>

      {showQuizModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-96 rounded-xl border border-white/10 bg-slate-800 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">选择测验</h3>
              <button
                onClick={() => setShowQuizModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {quizzes.map((quiz) => (
                <button
                  key={quiz.id}
                  onClick={() => handlePopQuiz(quiz)}
                  className="rounded-lg border border-white/5 bg-slate-900/50 p-3 text-left transition-colors hover:border-orange-500/30 hover:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-white">{quiz.title}</span>
                    <span className="text-xs text-gray-500">
                      {Math.floor(quiz.triggerTimestamp / 60)}:
                      {String(quiz.triggerTimestamp % 60).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-400">{quiz.questions.length} 道题目</p>
                </button>
              ))}
              {quizzes.length === 0 && (
                <p className="py-4 text-center text-sm text-gray-500">暂无可用的测验</p>
              )}
            </div>
          </div>
        </div>
      )}

      {showEndDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-96 rounded-xl border border-white/10 bg-slate-800 p-6">
            <h3 className="mb-2 text-lg font-semibold text-white">确认结束直播？</h3>
            <p className="mb-5 text-sm text-gray-400">
              结束后直播将停止，观众将无法继续观看。此操作不可撤销。
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowEndDialog(false)}
                className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition-colors hover:bg-white/5"
              >
                取消
              </button>
              <button
                onClick={handleEndLive}
                className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600"
              >
                确认结束
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
