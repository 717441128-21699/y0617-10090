import { create } from 'zustand';
import type { LiveSession, Question, Comment } from '@/types';

interface LiveState {
  currentSession: LiveSession | null;
  viewerCount: number;
  questions: Question[];
  comments: Comment[];
  startLive: (courseId: string) => Promise<void>;
  endLive: (sessionId: string) => Promise<void>;
  fetchLiveStatus: (courseId: string) => Promise<void>;
  setViewerCount: (n: number) => void;
  addQuestion: (q: Question) => void;
  addComment: (c: Comment) => void;
}

export const useLiveStore = create<LiveState>((set) => ({
  currentSession: null,
  viewerCount: 0,
  questions: [],
  comments: [],

  startLive: async (courseId) => {
    const res = await fetch(`/api/live/start/${courseId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error('开播失败');
    const json = await res.json();
    set({ currentSession: json.data, viewerCount: 0 });
  },

  endLive: async (sessionId) => {
    const res = await fetch(`/api/live/end/${sessionId}`, { method: 'POST' });
    if (!res.ok) throw new Error('结束直播失败');
    const json = await res.json();
    set((state) => ({
      currentSession: state.currentSession?.id === sessionId ? json.data : state.currentSession,
    }));
  },

  fetchLiveStatus: async (courseId) => {
    const res = await fetch(`/api/live/status/${courseId}`);
    if (!res.ok) throw new Error('获取直播状态失败');
    const json = await res.json();
    set({
      currentSession: json.data.currentSession,
      viewerCount: json.data.activeViewers ?? 0,
    });
  },

  setViewerCount: (n) => set({ viewerCount: n }),

  addQuestion: (q) => set((state) => ({ questions: [...state.questions, q] })),

  addComment: (c) => set((state) => ({ comments: [...state.comments, c] })),
}));
