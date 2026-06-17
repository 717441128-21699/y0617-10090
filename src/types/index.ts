export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string;
  role: 'instructor' | 'student';
}

export interface Course {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  category: string;
  instructorId: string;
  instructorName: string;
  scheduledAt: string;
  duration: number;
  status: 'upcoming' | 'live' | 'ended' | 'replay';
  enrollmentCount: number;
  averageRating: number;
  ratingCount: number;
  createdAt: string;
  replayUrl?: string | null;
  instructor?: { id: string; name: string; email: string } | null;
  ratingDistribution?: { rating: number; count: number }[];
  reviewCount?: number;
}

export interface LiveSession {
  id: string;
  courseId: string;
  startTime: string;
  endTime: string | null;
  peakViewers: number;
  replayUrl: string | null;
  status: 'waiting' | 'live' | 'ended';
  streamUrl?: string | null;
}

export interface Enrollment {
  id: string;
  courseId: string;
  studentId: string;
  enrolledAt: string;
  course?: Course | null;
  courseTitle?: string;
}

export interface Question {
  id: string;
  courseId: string;
  sessionId: string | null;
  studentId: string;
  studentName: string;
  content: string;
  timestamp: number;
  answered: boolean;
  highlighted: boolean;
  createdAt: string;
}

export interface Comment {
  id: string;
  sessionId: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: number;
  createdAt: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  triggerTimestamp: number | null;
  title: string;
  questions: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  content: string;
  options: string[];
  correctIndex: number;
}

export interface QuizAnswer {
  id: string;
  quizId: string;
  studentId: string;
  answers: number[];
  score?: number;
  correctCount?: number;
  totalQuestions?: number;
  submittedAt: string;
}

export interface Review {
  id: string;
  courseId: string;
  studentId: string;
  studentName: string;
  rating: number;
  content: string;
  createdAt: string;
}

export interface StudyPlan {
  id: string;
  studentId: string;
  courseId: string;
  scheduledDate: string;
  plannedDuration: number;
  completed: boolean;
  courseTitle?: string;
}

export interface StudyReminder {
  id: string;
  studentId: string;
  courseId: string;
  remindAt: string;
  type: 'live_start' | 'study_plan' | 'course_reminder';
  enabled: boolean;
  courseTitle?: string;
}

export interface LiveStats {
  sessionId: string;
  peakViewers: number;
  totalViewers: number;
  durationDistribution: { range: string; count: number }[];
  questionCount: number;
  answeredCount: number;
  timeline: { time: string; viewers: number }[];
}

export interface CourseStatsOverview {
  courseId: string;
  courseStatus: string;
  totalSessions: number;
  totalPeakViewers: number;
  enrollmentCount: number;
  reviewCount: number;
  averageRating: number;
  questionCount: number;
  answeredQuestionCount: number;
  quizCount: number;
  totalQuizSubmissions: number;
}
