import { useState, useEffect, useCallback } from 'react';
import { X, Clock, CheckCircle, XCircle } from 'lucide-react';
import type { Quiz } from '@/types';
import { useQuizStore } from '@/store/useQuizStore';
import { useAuthStore } from '@/store/useAuthStore';

interface QuizModalProps {
  quiz: Quiz;
  onClose: () => void;
}

export default function QuizModal({ quiz, onClose }: QuizModalProps) {
  const { submitQuiz, quizResults, clearActiveQuiz } = useQuizStore();
  const { currentUser } = useAuthStore();
  const [answers, setAnswers] = useState<number[]>(new Array(quiz.questions.length).fill(-1));
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120);

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted]);

  const handleSubmit = useCallback(async () => {
    if (submitted) return;
    setSubmitted(true);
    if (currentUser) {
      await submitQuiz(quiz.id, currentUser.id, answers);
    }
  }, [submitted, currentUser, quiz.id, answers, submitQuiz]);

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const progress = timeLeft / 120;
  const dashOffset = circumference * (1 - progress);

  const score = submitted
    ? quiz.questions.reduce((acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0), 0)
    : 0;
  const total = quiz.questions.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="mx-4 w-full max-w-lg rounded-xl border border-white/10 bg-slate-800/95 shadow-2xl backdrop-blur-xl animate-slide-up">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h2 className="text-lg font-bold text-white">{quiz.title}</h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <svg width="28" height="28" className="rotate-[-90deg]">
                <circle
                  cx="14" cy="14" r={radius * 0.6}
                  fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3"
                />
                <circle
                  cx="14" cy="14" r={radius * 0.6}
                  fill="none"
                  stroke={timeLeft > 30 ? '#3B82F6' : '#F43F5E'}
                  strokeWidth="3"
                  strokeDasharray={circumference * 0.6}
                  strokeDashoffset={dashOffset * 0.6}
                  strokeLinecap="round"
                />
              </svg>
              <span className={`text-sm font-mono font-bold ${timeLeft > 30 ? 'text-blue-400' : 'text-rose-400'}`}>
                {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
              </span>
              <Clock className="h-4 w-4 text-gray-400" />
            </div>
            <button onClick={() => { clearActiveQuiz(); onClose(); }} className="text-gray-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-6 py-4">
          {quiz.questions.map((q, qi) => (
            <div key={q.id} className="mb-6">
              <p className="mb-3 text-sm font-medium text-white">
                {qi + 1}. {q.content}
              </p>
              <div className="flex flex-col gap-2">
                {q.options.map((opt, oi) => {
                  const selected = answers[qi] === oi;
                  const isCorrect = submitted && oi === q.correctIndex;
                  const isWrong = submitted && selected && oi !== q.correctIndex;

                  let borderClass = 'border-white/10 hover:border-white/30';
                  if (isCorrect) borderClass = 'border-emerald-500 bg-emerald-500/10';
                  else if (isWrong) borderClass = 'border-rose-500 bg-rose-500/10';
                  else if (selected && !submitted) borderClass = 'border-blue-500 bg-blue-500/10';

                  return (
                    <button
                      key={oi}
                      disabled={submitted}
                      onClick={() => {
                        if (!submitted) {
                          const next = [...answers];
                          next[qi] = oi;
                          setAnswers(next);
                        }
                      }}
                      className={`flex items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm text-gray-300 transition-colors ${borderClass}`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/20 text-xs font-bold">
                        {String.fromCharCode(65 + oi)}
                      </span>
                      {opt}
                      {isCorrect && <CheckCircle className="ml-auto h-4 w-4 text-emerald-400" />}
                      {isWrong && <XCircle className="ml-auto h-4 w-4 text-rose-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 px-6 py-4">
          {submitted ? (
            <div className="text-center">
              <p className="mb-1 text-2xl font-bold text-white">
                {score}/{total}
              </p>
              <p className="text-sm text-gray-400">
                正确率 {Math.round((score / total) * 100)}%
              </p>
              <button
                onClick={() => { clearActiveQuiz(); onClose(); }}
                className="mt-3 rounded-lg bg-blue-500 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
              >
                完成
              </button>
            </div>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={answers.some((a) => a === -1)}
              className="w-full rounded-lg bg-blue-500 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              提交答案
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
