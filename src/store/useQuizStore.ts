import { create } from 'zustand';
import type { Quiz, QuizAnswer } from '@/types';

interface QuizState {
  activeQuiz: Quiz | null;
  quizResults: QuizAnswer | null;
  quizzes: Quiz[];
  fetchQuizzes: (courseId: string) => Promise<Quiz[]>;
  createQuiz: (data: Partial<Quiz>) => Promise<void>;
  submitQuiz: (quizId: string, studentId: string, answers: number[]) => Promise<void>;
  fetchQuizResults: (quizId: string) => Promise<void>;
  setActiveQuiz: (quiz: Quiz | null) => void;
  clearActiveQuiz: () => void;
}

export const useQuizStore = create<QuizState>((set) => ({
  activeQuiz: null,
  quizResults: null,
  quizzes: [],

  fetchQuizzes: async (courseId) => {
    const res = await fetch(`/api/quizzes/${courseId}`);
    if (!res.ok) throw new Error('获取测验列表失败');
    const json = await res.json();
    set({ quizzes: json.data });
    return json.data;
  },

  createQuiz: async (data) => {
    const res = await fetch('/api/quizzes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('创建测验失败');
  },

  submitQuiz: async (quizId, studentId, answers) => {
    const res = await fetch(`/api/quizzes/${quizId}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, answers }),
    });
    if (!res.ok) throw new Error('提交测验失败');
    const json = await res.json();
    set({ quizResults: json.data });
  },

  fetchQuizResults: async (quizId) => {
    const res = await fetch(`/api/quizzes/${quizId}/results`);
    if (!res.ok) throw new Error('获取测验结果失败');
    const json = await res.json();
    set({ quizResults: json.data });
  },

  setActiveQuiz: (quiz) => set({ activeQuiz: quiz }),

  clearActiveQuiz: () => set({ activeQuiz: null, quizResults: null }),
}));
