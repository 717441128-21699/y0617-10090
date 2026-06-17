import { v4 as uuidv4 } from 'uuid'

export interface User {
  id: string
  email: string
  name: string
  role: 'instructor' | 'student'
  password: string
  avatar: string
  createdAt: string
}

export interface Course {
  id: string
  title: string
  description: string
  coverImage: string
  category: string
  instructorId: string
  status: 'upcoming' | 'live' | 'ended' | 'replay'
  scheduledAt: string
  duration: number
  replayUrl: string | null
  createdAt: string
}

export interface LiveSession {
  id: string
  courseId: string
  startTime: string
  endTime: string | null
  status: 'waiting' | 'live' | 'ended'
  streamUrl: string | null
  replayUrl: string | null
  peakViewers: number
  createdAt: string
}

export interface Enrollment {
  id: string
  courseId: string
  studentId: string
  enrolledAt: string
}

export interface Question {
  id: string
  courseId: string
  sessionId: string | null
  studentId: string
  studentName: string
  content: string
  answered: boolean
  highlighted: boolean
  timestamp: number
  createdAt: string
}

export interface Comment {
  id: string
  sessionId: string
  userId: string
  userName: string
  content: string
  timestamp: number
  createdAt: string
}

export interface Quiz {
  id: string
  courseId: string
  title: string
  triggerTimestamp: number | null
  questions: QuizQuestion[]
  createdAt: string
}

export interface QuizQuestion {
  id: string
  content: string
  options: string[]
  correctIndex: number
}

export interface QuizAnswer {
  id: string
  quizId: string
  studentId: string
  answers: number[]
  score: number
  submittedAt: string
}

export interface Review {
  id: string
  courseId: string
  studentId: string
  studentName: string
  rating: number
  content: string
  createdAt: string
}

export interface StudyPlan {
  id: string
  studentId: string
  courseId: string
  scheduledDate: string
  plannedDuration: number
  completed: boolean
  createdAt: string
}

export interface Reminder {
  id: string
  studentId: string
  courseId: string
  remindAt: string
  type: 'live_start' | 'course_reminder' | 'study_plan'
  enabled: boolean
  createdAt: string
}

export interface ViewerLog {
  id: string
  sessionId: string
  userId: string
  joinTime: string
  leaveTime: string | null
}

const coverBase = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?image_size=landscape_16_9&prompt='

export const users: User[] = [
  { id: 'inst1', email: 'zhang@example.com', name: '张教授', role: 'instructor', password: '123456', avatar: '', createdAt: '2025-01-01T00:00:00Z' },
  { id: 'inst2', email: 'li@example.com', name: '李老师', role: 'instructor', password: '123456', avatar: '', createdAt: '2025-01-01T00:00:00Z' },
  { id: 'stu1', email: 'wang@example.com', name: '王同学', role: 'student', password: '123456', avatar: '', createdAt: '2025-01-02T00:00:00Z' },
  { id: 'stu2', email: 'zhao@example.com', name: '赵同学', role: 'student', password: '123456', avatar: '', createdAt: '2025-01-02T00:00:00Z' },
  { id: 'stu3', email: 'liu@example.com', name: '刘同学', role: 'student', password: '123456', avatar: '', createdAt: '2025-01-02T00:00:00Z' },
  { id: 'stu4', email: 'chen@example.com', name: '陈同学', role: 'student', password: '123456', avatar: '', createdAt: '2025-01-02T00:00:00Z' },
  { id: 'stu5', email: 'zhou@example.com', name: '周同学', role: 'student', password: '123456', avatar: '', createdAt: '2025-01-02T00:00:00Z' },
]

export const courses: Course[] = [
  {
    id: 'course1', title: 'React 18 深度实战', description: '从零到一掌握 React 18 新特性与最佳实践', coverImage: coverBase + encodeURIComponent('Modern web development workspace with code on screen, blue theme'), category: '前端开发', instructorId: 'inst1', status: 'live', scheduledAt: '2025-06-10T14:00:00Z', duration: 120, replayUrl: null, createdAt: '2025-05-01T00:00:00Z',
  },
  {
    id: 'course2', title: 'Node.js 微服务架构', description: '构建高可用微服务系统，从设计到部署', coverImage: coverBase + encodeURIComponent('Server room with glowing servers, dark blue lighting'), category: '后端开发', instructorId: 'inst2', status: 'replay', scheduledAt: '2025-05-20T10:00:00Z', duration: 90, replayUrl: '/replay/course2-session1.mp4', createdAt: '2025-04-15T00:00:00Z',
  },
  {
    id: 'course3', title: '深度学习与 PyTorch 实战', description: '从神经网络基础到工业级模型部署', coverImage: coverBase + encodeURIComponent('Artificial intelligence neural network visualization, purple blue'), category: 'AI技术', instructorId: 'inst1', status: 'upcoming', scheduledAt: '2025-07-01T09:00:00Z', duration: 150, replayUrl: null, createdAt: '2025-05-10T00:00:00Z',
  },
  {
    id: 'course4', title: 'Python 数据分析全流程', description: '数据采集、清洗、分析到可视化一站式学习', coverImage: coverBase + encodeURIComponent('Data analytics dashboard on multiple screens, green blue'), category: '数据科学', instructorId: 'inst2', status: 'ended', scheduledAt: '2025-04-15T14:00:00Z', duration: 100, replayUrl: null, createdAt: '2025-03-01T00:00:00Z',
  },
  {
    id: 'course5', title: '产品经理核心方法论', description: '需求分析、原型设计、用户增长的全链路实战', coverImage: coverBase + encodeURIComponent('Product design wireframes and prototypes, orange accent'), category: '产品设计', instructorId: 'inst1', status: 'live', scheduledAt: '2025-06-12T16:00:00Z', duration: 80, replayUrl: null, createdAt: '2025-05-05T00:00:00Z',
  },
  {
    id: 'course6', title: 'Flutter 跨端开发入门', description: '一套代码搞定 iOS 与 Android 双端应用', coverImage: coverBase + encodeURIComponent('Mobile app development on phone and laptop, teal theme'), category: '移动开发', instructorId: 'inst2', status: 'upcoming', scheduledAt: '2025-08-01T10:00:00Z', duration: 110, replayUrl: null, createdAt: '2025-06-01T00:00:00Z',
  },
]

export const liveSessions: LiveSession[] = [
  {
    id: 'sess1', courseId: 'course2', startTime: '2025-05-20T10:00:00Z', endTime: '2025-05-20T11:30:00Z', status: 'ended', streamUrl: null, replayUrl: '/replay/course2-session1.mp4', peakViewers: 87, createdAt: '2025-05-20T10:00:00Z',
  },
  {
    id: 'sess2', courseId: 'course4', startTime: '2025-04-15T14:00:00Z', endTime: '2025-04-15T15:40:00Z', status: 'ended', streamUrl: null, replayUrl: null, peakViewers: 62, createdAt: '2025-04-15T14:00:00Z',
  },
  {
    id: 'sess3', courseId: 'course1', startTime: '2025-06-10T14:00:00Z', endTime: null, status: 'live', streamUrl: 'rtmp://live.example.com/course1', replayUrl: null, peakViewers: 120, createdAt: '2025-06-10T14:00:00Z',
  },
  {
    id: 'sess4', courseId: 'course5', startTime: '2025-06-12T16:00:00Z', endTime: null, status: 'waiting', streamUrl: null, replayUrl: null, peakViewers: 0, createdAt: '2025-06-12T15:50:00Z',
  },
]

export const enrollments: Enrollment[] = [
  { id: 'enr1', courseId: 'course1', studentId: 'stu1', enrolledAt: '2025-06-01T00:00:00Z' },
  { id: 'enr2', courseId: 'course1', studentId: 'stu2', enrolledAt: '2025-06-01T00:00:00Z' },
  { id: 'enr3', courseId: 'course1', studentId: 'stu3', enrolledAt: '2025-06-02T00:00:00Z' },
  { id: 'enr4', courseId: 'course2', studentId: 'stu1', enrolledAt: '2025-05-01T00:00:00Z' },
  { id: 'enr5', courseId: 'course2', studentId: 'stu4', enrolledAt: '2025-05-02T00:00:00Z' },
  { id: 'enr6', courseId: 'course3', studentId: 'stu2', enrolledAt: '2025-05-15T00:00:00Z' },
  { id: 'enr7', courseId: 'course3', studentId: 'stu3', enrolledAt: '2025-05-15T00:00:00Z' },
  { id: 'enr8', courseId: 'course3', studentId: 'stu5', enrolledAt: '2025-05-16T00:00:00Z' },
  { id: 'enr9', courseId: 'course4', studentId: 'stu1', enrolledAt: '2025-03-10T00:00:00Z' },
  { id: 'enr10', courseId: 'course4', studentId: 'stu2', enrolledAt: '2025-03-10T00:00:00Z' },
  { id: 'enr11', courseId: 'course5', studentId: 'stu3', enrolledAt: '2025-05-10T00:00:00Z' },
  { id: 'enr12', courseId: 'course5', studentId: 'stu4', enrolledAt: '2025-05-10T00:00:00Z' },
  { id: 'enr13', courseId: 'course5', studentId: 'stu5', enrolledAt: '2025-05-11T00:00:00Z' },
  { id: 'enr14', courseId: 'course6', studentId: 'stu5', enrolledAt: '2025-06-05T00:00:00Z' },
  { id: 'enr15', courseId: 'course6', studentId: 'stu1', enrolledAt: '2025-06-05T00:00:00Z' },
]

export const questions: Question[] = [
  { id: 'q1', courseId: 'course1', sessionId: 'sess3', studentId: 'stu1', studentName: '王同学', content: 'useTransition 和 useDeferredValue 有什么区别？', answered: true, highlighted: false, timestamp: 300, createdAt: '2025-06-10T14:05:00Z' },
  { id: 'q2', courseId: 'course1', sessionId: 'sess3', studentId: 'stu2', studentName: '赵同学', content: 'Suspense 配合 lazy 加载时如何处理错误边界？', answered: true, highlighted: true, timestamp: 600, createdAt: '2025-06-10T14:10:00Z' },
  { id: 'q3', courseId: 'course1', sessionId: 'sess3', studentId: 'stu3', studentName: '刘同学', content: 'React Server Components 和 SSR 的本质区别是什么？', answered: false, highlighted: false, timestamp: 900, createdAt: '2025-06-10T14:15:00Z' },
  { id: 'q4', courseId: 'course2', sessionId: 'sess1', studentId: 'stu4', studentName: '陈同学', content: '微服务之间如何保证数据一致性？', answered: true, highlighted: false, timestamp: 450, createdAt: '2025-05-20T10:07:30Z' },
  { id: 'q5', courseId: 'course2', sessionId: 'sess1', studentId: 'stu1', studentName: '王同学', content: 'gRPC 和 REST 在微服务通信中如何选择？', answered: false, highlighted: true, timestamp: 1200, createdAt: '2025-05-20T10:20:00Z' },
  { id: 'q6', courseId: 'course5', sessionId: 'sess4', studentId: 'stu3', studentName: '刘同学', content: '如何衡量一个功能的需求优先级？', answered: false, highlighted: false, timestamp: 0, createdAt: '2025-06-12T16:01:00Z' },
]

export const comments: Comment[] = [
  { id: 'c1', sessionId: 'sess1', userId: 'stu1', userName: '王同学', content: '这个架构图很清晰！', timestamp: 120, createdAt: '2025-05-20T10:02:00Z' },
  { id: 'c2', sessionId: 'sess1', userId: 'stu4', userName: '陈同学', content: '老师能再讲一下服务发现吗', timestamp: 300, createdAt: '2025-05-20T10:05:00Z' },
  { id: 'c3', sessionId: 'sess2', userId: 'stu2', userName: '赵同学', content: 'pandas 的 merge 操作比 SQL 好理解', timestamp: 500, createdAt: '2025-04-15T14:08:20Z' },
  { id: 'c4', sessionId: 'sess3', userId: 'stu1', userName: '王同学', content: 'Concurrent 模式确实解决了不少性能问题', timestamp: 150, createdAt: '2025-06-10T14:02:30Z' },
  { id: 'c5', sessionId: 'sess3', userId: 'stu2', userName: '赵同学', content: '期待下一节课讲 React Server Components', timestamp: 800, createdAt: '2025-06-10T14:13:20Z' },
]

export const quizzes: Quiz[] = [
  {
    id: 'quiz1', courseId: 'course1', title: 'React 18 基础知识测验', triggerTimestamp: 1800, createdAt: '2025-06-10T14:30:00Z',
    questions: [
      { id: 'qq1', content: 'React 18 引入了哪个新的并发特性？', options: ['useState', 'useTransition', 'useReducer', 'useCallback'], correctIndex: 1 },
      { id: 'qq2', content: 'Suspense 主要用于什么场景？', options: ['状态管理', '异步数据加载', '路由跳转', '表单验证'], correctIndex: 1 },
      { id: 'qq3', content: 'React 18 的批处理更新在什么条件下自动生效？', options: ['仅在 React 事件中', '仅在 setTimeout 中', '所有场景自动生效', '需要手动开启'], correctIndex: 2 },
    ],
  },
  {
    id: 'quiz2', courseId: 'course2', title: '微服务架构知识测验', triggerTimestamp: 2400, createdAt: '2025-05-20T10:40:00Z',
    questions: [
      { id: 'qq4', content: '微服务架构的核心原则是什么？', options: ['共享数据库', '单一职责与独立部署', '单体应用拆分', '统一技术栈'], correctIndex: 1 },
      { id: 'qq5', content: '服务间通信最常用的轻量级协议是？', options: ['SOAP', 'gRPC', 'REST over HTTP', 'WebSocket'], correctIndex: 2 },
    ],
  },
]

export const quizAnswers: QuizAnswer[] = [
  { id: 'qa1', quizId: 'quiz1', studentId: 'stu1', answers: [1, 1, 2], score: 100, submittedAt: '2025-06-10T14:32:00Z' },
  { id: 'qa2', quizId: 'quiz1', studentId: 'stu2', answers: [1, 0, 2], score: 67, submittedAt: '2025-06-10T14:33:00Z' },
  { id: 'qa3', quizId: 'quiz2', studentId: 'stu4', answers: [1, 2], score: 100, submittedAt: '2025-05-20T10:42:00Z' },
  { id: 'qa4', quizId: 'quiz2', studentId: 'stu1', answers: [0, 1], score: 50, submittedAt: '2025-05-20T10:43:00Z' },
]

export const reviews: Review[] = [
  { id: 'rev1', courseId: 'course2', studentId: 'stu1', studentName: '王同学', rating: 5, content: '非常实用的微服务架构课程，案例丰富', createdAt: '2025-05-21T00:00:00Z' },
  { id: 'rev2', courseId: 'course2', studentId: 'stu4', studentName: '陈同学', rating: 4, content: '讲解清晰，希望多加点实战练习', createdAt: '2025-05-22T00:00:00Z' },
  { id: 'rev3', courseId: 'course4', studentId: 'stu1', studentName: '王同学', rating: 4, content: '数据分析全流程讲得很全面，受益匪浅', createdAt: '2025-04-16T00:00:00Z' },
  { id: 'rev4', courseId: 'course4', studentId: 'stu2', studentName: '赵同学', rating: 3, content: '内容不错但节奏偏快，建议增加课后练习', createdAt: '2025-04-17T00:00:00Z' },
  { id: 'rev5', courseId: 'course1', studentId: 'stu1', studentName: '王同学', rating: 5, content: 'React 18 新特性讲解非常透彻', createdAt: '2025-06-11T00:00:00Z' },
  { id: 'rev6', courseId: 'course1', studentId: 'stu2', studentName: '赵同学', rating: 4, content: '实操案例很好，课程节奏合理', createdAt: '2025-06-11T00:00:00Z' },
]

export const studyPlans: StudyPlan[] = [
  { id: 'sp1', studentId: 'stu1', courseId: 'course1', scheduledDate: '2025-06-10', plannedDuration: 120, completed: true, createdAt: '2025-06-08T00:00:00Z' },
  { id: 'sp2', studentId: 'stu1', courseId: 'course3', scheduledDate: '2025-07-01', plannedDuration: 150, completed: false, createdAt: '2025-06-01T00:00:00Z' },
  { id: 'sp3', studentId: 'stu2', courseId: 'course3', scheduledDate: '2025-07-01', plannedDuration: 150, completed: false, createdAt: '2025-06-01T00:00:00Z' },
  { id: 'sp4', studentId: 'stu5', courseId: 'course6', scheduledDate: '2025-08-01', plannedDuration: 110, completed: false, createdAt: '2025-06-10T00:00:00Z' },
]

export const reminders: Reminder[] = [
  { id: 'rem1', studentId: 'stu2', courseId: 'course3', remindAt: '2025-07-01T08:45:00Z', type: 'live_start', enabled: true, createdAt: '2025-05-20T00:00:00Z' },
  { id: 'rem2', studentId: 'stu5', courseId: 'course6', remindAt: '2025-08-01T09:30:00Z', type: 'live_start', enabled: true, createdAt: '2025-06-10T00:00:00Z' },
  { id: 'rem3', studentId: 'stu1', courseId: 'course3', remindAt: '2025-06-28T09:00:00Z', type: 'study_plan', enabled: true, createdAt: '2025-06-01T00:00:00Z' },
  { id: 'rem4', studentId: 'stu3', courseId: 'course5', remindAt: '2025-06-12T15:50:00Z', type: 'course_reminder', enabled: false, createdAt: '2025-06-05T00:00:00Z' },
]

export const viewerLogs: ViewerLog[] = [
  { id: 'vl1', sessionId: 'sess1', userId: 'stu1', joinTime: '2025-05-20T10:00:30Z', leaveTime: '2025-05-20T11:28:00Z' },
  { id: 'vl2', sessionId: 'sess1', userId: 'stu4', joinTime: '2025-05-20T10:01:00Z', leaveTime: '2025-05-20T11:30:00Z' },
  { id: 'vl3', sessionId: 'sess2', userId: 'stu1', joinTime: '2025-04-15T14:00:15Z', leaveTime: '2025-04-15T15:35:00Z' },
  { id: 'vl4', sessionId: 'sess2', userId: 'stu2', joinTime: '2025-04-15T14:02:00Z', leaveTime: '2025-04-15T15:40:00Z' },
  { id: 'vl5', sessionId: 'sess3', userId: 'stu1', joinTime: '2025-06-10T14:00:10Z', leaveTime: null },
  { id: 'vl6', sessionId: 'sess3', userId: 'stu2', joinTime: '2025-06-10T14:01:00Z', leaveTime: null },
  { id: 'vl7', sessionId: 'sess3', userId: 'stu3', joinTime: '2025-06-10T14:05:00Z', leaveTime: null },
]

export function findById<T extends { id: string }>(arr: T[], id: string): T | undefined {
  return arr.find(item => item.id === id)
}

export function filterBy<T>(arr: T[], predicate: (item: T) => boolean): T[] {
  return arr.filter(predicate)
}

export function generateId(): string {
  return uuidv4()
}
