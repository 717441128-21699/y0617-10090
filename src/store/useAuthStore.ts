import { create } from 'zustand';
import type { User } from '@/types';

interface AuthState {
  currentUser: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; name: string; role: 'instructor' | 'student' }) => Promise<void>;
  logout: () => void;
  setCurrentUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  currentUser: null,

  login: async (email, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error('登录失败');
    const json = await res.json();
    set({ currentUser: json.data });
  },

  register: async (data) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('注册失败');
    const json = await res.json();
    set({ currentUser: json.data });
  },

  logout: () => {
    set({ currentUser: null });
  },

  setCurrentUser: (user) => {
    set({ currentUser: user });
  },
}));
