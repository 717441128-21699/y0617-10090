import { create } from 'zustand';
import type { Course } from '@/types';

interface CourseState {
  courses: Course[];
  currentCourse: Course | null;
  fetchCourses: (filters?: Record<string, string>) => Promise<void>;
  fetchCourseById: (id: string) => Promise<void>;
  createCourse: (data: Partial<Course>) => Promise<Course>;
  updateCourse: (id: string, data: Partial<Course>) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
}

export const useCourseStore = create<CourseState>((set) => ({
  courses: [],
  currentCourse: null,

  fetchCourses: async (filters) => {
    const params = filters ? '?' + new URLSearchParams(filters).toString() : '';
    const res = await fetch(`/api/courses${params}`);
    if (!res.ok) throw new Error('获取课程列表失败');
    const json = await res.json();
    set({ courses: json.data });
  },

  fetchCourseById: async (id) => {
    const res = await fetch(`/api/courses/${id}`);
    if (!res.ok) throw new Error('获取课程详情失败');
    const json = await res.json();
    set({ currentCourse: json.data });
  },

  createCourse: async (data) => {
    const res = await fetch('/api/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('创建课程失败');
    const json = await res.json();
    const course = json.data;
    set((state) => ({ courses: [...state.courses, course] }));
    return course;
  },

  updateCourse: async (id, data) => {
    const res = await fetch(`/api/courses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('更新课程失败');
    const json = await res.json();
    const updated = json.data;
    set((state) => ({
      courses: state.courses.map((c) => (c.id === id ? updated : c)),
      currentCourse: state.currentCourse?.id === id ? updated : state.currentCourse,
    }));
  },

  deleteCourse: async (id) => {
    const res = await fetch(`/api/courses/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('删除课程失败');
    set((state) => ({
      courses: state.courses.filter((c) => c.id !== id),
      currentCourse: state.currentCourse?.id === id ? null : state.currentCourse,
    }));
  },
}));
