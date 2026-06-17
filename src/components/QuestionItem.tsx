import { CheckCircle, Circle, User, Highlighter } from 'lucide-react';
import type { Question } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';

interface QuestionItemProps {
  question: Question;
  onMarkAnswered?: (id: string) => void;
  onHighlight?: (id: string) => void;
}

export default function QuestionItem({ question, onMarkAnswered, onHighlight }: QuestionItemProps) {
  const { currentUser } = useAuthStore();
  const isInstructor = currentUser?.role === 'instructor';

  const timeStr = new Date(question.createdAt).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className={`rounded-lg border p-3 transition-colors ${
        question.highlighted
          ? 'border-amber-500/50 bg-amber-500/5'
          : 'border-white/5 bg-slate-800/50'
      }`}
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-400">
            {question.studentName[0]}
          </div>
          <span className="text-sm font-medium text-gray-300">{question.studentName}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">{timeStr}</span>
          {question.answered ? (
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

      <p className="mb-2 text-sm text-gray-200">{question.content}</p>

      {isInstructor && !question.answered && (
        <div className="flex items-center gap-2">
          {onMarkAnswered && (
            <button
              onClick={() => onMarkAnswered(question.id)}
              className="flex items-center gap-1 rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400 transition-colors hover:bg-emerald-500/20"
            >
              <CheckCircle className="h-3 w-3" />
              标记已解答
            </button>
          )}
          {onHighlight && (
            <button
              onClick={() => onHighlight(question.id)}
              className="flex items-center gap-1 rounded-md bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-400 transition-colors hover:bg-amber-500/20"
            >
              <Highlighter className="h-3 w-3" />
              点名
            </button>
          )}
        </div>
      )}
    </div>
  );
}
