import { create } from 'zustand';
import type { Enrollment, StudyPlan, StudyReminder, Review } from '@/types';

interface ProfileState {
  enrollments: Enrollment[];
  studyPlans: StudyPlan[];
  reminders: StudyReminder[];
  reviews: Review[];
  fetchEnrollments: (studentId: string) => Promise<void>;
  enroll: (courseId: string, studentId: string) => Promise<void>;
  unenroll: (id: string) => Promise<void>;
  fetchPlans: (studentId: string) => Promise<void>;
  createPlan: (data: Partial<StudyPlan>) => Promise<void>;
  updatePlan: (id: string, data: Partial<StudyPlan>) => Promise<void>;
  deletePlan: (id: string) => Promise<void>;
  fetchReminders: (studentId: string) => Promise<void>;
  createReminder: (data: Partial<StudyReminder>) => Promise<void>;
  toggleReminder: (id: string) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  fetchReviews: (courseId: string) => Promise<void>;
  createReview: (data: Partial<Review>) => Promise<void>;
}

export const useProfileStore = create<ProfileState>((set) => ({
  enrollments: [],
  studyPlans: [],
  reminders: [],
  reviews: [],

  fetchEnrollments: async (studentId) => {
    const res = await fetch(`/api/enrollments/my?studentId=${studentId}`);
    if (!res.ok) throw new Error('获取选课列表失败');
    const json = await res.json();
    set({ enrollments: json.data });
  },

  enroll: async (courseId, studentId) => {
    const res = await fetch('/api/enrollments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, studentId }),
    });
    if (!res.ok) throw new Error('选课失败');
    const json = await res.json();
    set((state) => ({ enrollments: [...state.enrollments, json.data] }));
  },

  unenroll: async (id) => {
    const res = await fetch(`/api/enrollments/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('退课失败');
    set((state) => ({ enrollments: state.enrollments.filter((e) => e.id !== id) }));
  },

  fetchPlans: async (studentId) => {
    const res = await fetch(`/api/plans/my?studentId=${studentId}`);
    if (!res.ok) throw new Error('获取学习计划失败');
    const json = await res.json();
    set({ studyPlans: json.data });
  },

  createPlan: async (data) => {
    const res = await fetch('/api/plans/plans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('创建学习计划失败');
    const json = await res.json();
    set((state) => ({ studyPlans: [...state.studyPlans, json.data] }));
  },

  updatePlan: async (id, data) => {
    const res = await fetch(`/api/plans/plans/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('更新学习计划失败');
    const json = await res.json();
    set((state) => ({
      studyPlans: state.studyPlans.map((p) => (p.id === id ? json.data : p)),
    }));
  },

  deletePlan: async (id) => {
    const res = await fetch(`/api/plans/plans/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('删除学习计划失败');
    set((state) => ({ studyPlans: state.studyPlans.filter((p) => p.id !== id) }));
  },

  fetchReminders: async (studentId) => {
    const res = await fetch(`/api/plans/reminders/my?studentId=${studentId}`);
    if (!res.ok) throw new Error('获取提醒列表失败');
    const json = await res.json();
    set({ reminders: json.data });
  },

  createReminder: async (data) => {
    const res = await fetch('/api/plans/reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('创建提醒失败');
    const json = await res.json();
    set((state) => ({ reminders: [...state.reminders, json.data] }));
  },

  toggleReminder: async (id) => {
    const reminder = useProfileStore.getState().reminders.find((r) => r.id === id);
    if (!reminder) return;
    const res = await fetch(`/api/plans/reminders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: !reminder.enabled }),
    });
    if (!res.ok) throw new Error('切换提醒失败');
    const json = await res.json();
    set((state) => ({
      reminders: state.reminders.map((r) => (r.id === id ? json.data : r)),
    }));
  },

  deleteReminder: async (id) => {
    const res = await fetch(`/api/plans/reminders/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('删除提醒失败');
    set((state) => ({ reminders: state.reminders.filter((r) => r.id !== id) }));
  },

  fetchReviews: async (courseId) => {
    const res = await fetch(`/api/reviews/${courseId}`);
    if (!res.ok) throw new Error('获取评价列表失败');
    const json = await res.json();
    set({ reviews: json.data });
  },

  createReview: async (data) => {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('创建评价失败');
    const json = await res.json();
    set((state) => ({ reviews: [...state.reviews, json.data] }));
  },
}));
