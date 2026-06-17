## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        FE["React 前端<br/>Vite + Tailwind + Zustand"]
    end
    subgraph "后端层"
        API["Express API 服务"]
        WS["WebSocket 服务<br/>直播实时通信"]
    end
    subgraph "数据层"
        DB["SQLite 数据库"]
        FS["文件存储<br/>回放视频/封面"]
    end
    FE --> API
    FE --> WS
    API --> DB
    API --> FS
    WS --> DB
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + Tailwind CSS@3 + Vite
- **初始化工具**：vite-init（react-express-ts 模板）
- **后端**：Express@4 + TypeScript（ESM 格式）
- **数据库**：SQLite（better-sqlite3），Mock 数据辅助演示
- **实时通信**：ws（WebSocket），用于直播互动消息推送
- **状态管理**：Zustand
- **路由**：react-router-dom
- **图表**：recharts
- **图标**：lucide-react

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 课程大厅首页 |
| `/course/:id` | 课程详情页 |
| `/live/:id` | 直播教室（讲师/学员共用，根据角色显示不同UI） |
| `/replay/:id` | 回放播放器页 |
| `/instructor` | 讲师工作台首页 |
| `/instructor/course/create` | 创建课程 |
| `/instructor/course/:id/edit` | 编辑课程 |
| `/instructor/course/:id/stats` | 课程数据统计 |
| `/instructor/live/:id/control` | 讲师直播控制台 |
| `/profile` | 个人中心 |
| `/profile/reminders` | 学习提醒管理 |
| `/profile/plan` | 观看计划 |
| `/profile/courses` | 我的课程 |
| `/quiz/:id` | 随堂小测答题页 |

## 4. API 定义

### 4.1 课程相关

```typescript
interface Course {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  category: string;
  instructorId: string;
  instructorName: string;
  scheduledAt: string;
  duration: number;
  status: "upcoming" | "live" | "ended" | "replay";
  enrollmentCount: number;
  averageRating: number;
  ratingCount: number;
  createdAt: string;
}

// GET /api/courses - 获取课程列表（支持分页、筛选）
// GET /api/courses/:id - 获取课程详情
// POST /api/courses - 创建课程（讲师）
// PUT /api/courses/:id - 更新课程（讲师）
// DELETE /api/courses/:id - 删除课程（讲师）
```

### 4.2 报名相关

```typescript
interface Enrollment {
  id: string;
  courseId: string;
  studentId: string;
  enrolledAt: string;
  reminderEnabled: boolean;
  reminderMinutesBefore: number;
}

// POST /api/enrollments - 报名课程
// GET /api/enrollments/my - 获取我的报名列表
// DELETE /api/enrollments/:id - 取消报名
```

### 4.3 直播相关

```typescript
interface LiveSession {
  id: string;
  courseId: string;
  startedAt: string;
  endedAt: string | null;
  peakViewers: number;
  recordingUrl: string | null;
  status: "waiting" | "live" | "ended";
}

// POST /api/live/start/:courseId - 开始直播
// POST /api/live/end/:sessionId - 结束直播
// GET /api/live/status/:courseId - 获取直播状态
// GET /api/live/sessions/:courseId - 获取课程直播历史
```

### 4.4 提问与评论

```typescript
interface Question {
  id: string;
  courseId: string;
  sessionId: string | null;
  studentId: string;
  studentName: string;
  content: string;
  timestamp: number;
  isAnswered: boolean;
  isHighlighted: boolean;
  createdAt: string;
}

interface Comment {
  id: string;
  courseId: string;
  sessionId: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: number;
  createdAt: string;
}

// GET /api/questions/:courseId - 获取课程提问列表
// POST /api/questions - 提交提问
// PUT /api/questions/:id/answer - 标记为已解答
// PUT /api/questions/:id/highlight - 点名高亮
// GET /api/comments/:sessionId - 获取评论列表
// POST /api/comments - 提交评论
```

### 4.5 随堂小测

```typescript
interface Quiz {
  id: string;
  courseId: string;
  triggerTimestamp: number;
  title: string;
  questions: QuizQuestion[];
}

interface QuizQuestion {
  id: string;
  content: string;
  options: string[];
  correctIndex: number;
}

interface QuizAnswer {
  id: string;
  quizId: string;
  studentId: string;
  answers: number[];
  submittedAt: string;
}

// GET /api/quizzes/:courseId - 获取课程小测列表
// POST /api/quizzes - 创建小测（讲师）
// POST /api/quizzes/:id/submit - 提交答案
// GET /api/quizzes/:id/results - 获取答题结果统计
```

### 4.6 评价

```typescript
interface Review {
  id: string;
  courseId: string;
  studentId: string;
  studentName: string;
  rating: number;
  content: string;
  createdAt: string;
}

// GET /api/reviews/:courseId - 获取课程评价列表
// POST /api/reviews - 提交评价
// PUT /api/reviews/:id - 修改评价
```

### 4.7 统计数据

```typescript
interface LiveStats {
  sessionId: string;
  peakViewers: number;
  averageViewers: number;
  viewerDurationDistribution: { range: string; count: number }[];
  questionCount: number;
  answeredCount: number;
  quizAccuracy: number;
  timelineData: { time: string; viewers: number }[];
}

// GET /api/stats/:sessionId - 获取直播统计数据
// GET /api/stats/:courseId/overview - 获取课程整体统计
```

### 4.8 学习计划与提醒

```typescript
interface StudyPlan {
  id: string;
  studentId: string;
  courseId: string;
  scheduledDate: string;
  plannedDuration: number;
  completed: boolean;
}

interface StudyReminder {
  id: string;
  studentId: string;
  courseId: string;
  remindAt: string;
  type: "live_start" | "study_plan" | "new_replay";
  enabled: boolean;
}

// GET /api/plans/my - 获取我的学习计划
// POST /api/plans - 创建学习计划
// PUT /api/plans/:id - 更新学习计划
// DELETE /api/plans/:id - 删除学习计划
// GET /api/reminders/my - 获取我的提醒
// POST /api/reminders - 创建提醒
// PUT /api/reminders/:id - 更新提醒
// DELETE /api/reminders/:id - 删除提醒
```

### 4.9 WebSocket 消息协议

```typescript
type WSMessage =
  | { type: "join_live"; sessionId: string; userId: string; role: "instructor" | "student" }
  | { type: "viewer_count"; sessionId: string; count: number }
  | { type: "new_question"; question: Question }
  | { type: "highlight_question"; questionId: string }
  | { type: "answer_question"; questionId: string }
  | { type: "new_comment"; comment: Comment }
  | { type: "quiz_trigger"; quizId: string }
  | { type: "live_ended"; sessionId: string }
```

## 5. 服务端架构图

```mermaid
graph LR
    Controller["控制器层<br/>路由处理与验证"] --> Service["服务层<br/>业务逻辑处理"]
    Service --> Repository["数据层<br/>数据库操作"]
    Repository --> Database["SQLite 数据库"]
    WSHandler["WebSocket处理器"] --> Service
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "User" {
        string id PK
        string email
        string name
        string avatar
        string role
        string password
    }
    "Course" {
        string id PK
        string title
        string description
        string coverImage
        string category
        string instructorId FK
        string scheduledAt
        number duration
        string status
    }
    "LiveSession" {
        string id PK
        string courseId FK
        string startedAt
        string endedAt
        number peakViewers
        string recordingUrl
        string status
    }
    "Enrollment" {
        string id PK
        string courseId FK
        string studentId FK
        string enrolledAt
        boolean reminderEnabled
        number reminderMinutesBefore
    }
    "Question" {
        string id PK
        string courseId FK
        string sessionId FK
        string studentId FK
        string content
        number timestamp
        boolean isAnswered
        boolean isHighlighted
    }
    "Comment" {
        string id PK
        string sessionId FK
        string userId FK
        string content
        number timestamp
    }
    "Quiz" {
        string id PK
        string courseId FK
        number triggerTimestamp
        string title
    }
    "QuizQuestion" {
        string id PK
        string quizId FK
        string content
        string options
        number correctIndex
    }
    "QuizAnswer" {
        string id PK
        string quizId FK
        string studentId FK
        string answers
        string submittedAt
    }
    "Review" {
        string id PK
        string courseId FK
        string studentId FK
        number rating
        string content
    }
    "StudyPlan" {
        string id PK
        string studentId FK
        string courseId FK
        string scheduledDate
        number plannedDuration
        boolean completed
    }
    "StudyReminder" {
        string id PK
        string studentId FK
        string courseId FK
        string remindAt
        string type
        boolean enabled
    }
    "ViewerLog" {
        string id PK
        string sessionId FK
        string studentId FK
        number joinAt
        number leaveAt
        number duration
    }
    "User" ||--o{ "Course" : "instructs"
    "Course" ||--o{ "LiveSession" : "has"
    "Course" ||--o{ "Enrollment" : "has"
    "Course" ||--o{ "Question" : "has"
    "Course" ||--o{ "Quiz" : "has"
    "Course" ||--o{ "Review" : "has"
    "LiveSession" ||--o{ "Comment" : "has"
    "LiveSession" ||--o{ "ViewerLog" : "has"
    "Quiz" ||--o{ "QuizQuestion" : "has"
    "Quiz" ||--o{ "QuizAnswer" : "has"
    "User" ||--o{ "Enrollment" : "enrolls"
    "User" ||--o{ "StudyPlan" : "has"
    "User" ||--o{ "StudyReminder" : "has"
```

### 6.2 数据定义语言

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  avatar TEXT,
  role TEXT NOT NULL CHECK(role IN ('instructor', 'student')),
  password TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE courses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  cover_image TEXT,
  category TEXT,
  instructor_id TEXT NOT NULL REFERENCES users(id),
  scheduled_at TEXT NOT NULL,
  duration INTEGER DEFAULT 60,
  status TEXT DEFAULT 'upcoming' CHECK(status IN ('upcoming', 'live', 'ended', 'replay')),
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE live_sessions (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id),
  started_at TEXT NOT NULL,
  ended_at TEXT,
  peak_viewers INTEGER DEFAULT 0,
  recording_url TEXT,
  status TEXT DEFAULT 'waiting' CHECK(status IN ('waiting', 'live', 'ended'))
);

CREATE TABLE enrollments (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id),
  student_id TEXT NOT NULL REFERENCES users(id),
  enrolled_at TEXT DEFAULT (datetime('now')),
  reminder_enabled INTEGER DEFAULT 0,
  reminder_minutes_before INTEGER DEFAULT 15,
  UNIQUE(course_id, student_id)
);

CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id),
  session_id TEXT REFERENCES live_sessions(id),
  student_id TEXT NOT NULL REFERENCES users(id),
  student_name TEXT NOT NULL,
  content TEXT NOT NULL,
  timestamp INTEGER DEFAULT 0,
  is_answered INTEGER DEFAULT 0,
  is_highlighted INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE comments (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES live_sessions(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  user_name TEXT NOT NULL,
  content TEXT NOT NULL,
  timestamp INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE quizzes (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id),
  trigger_timestamp INTEGER NOT NULL,
  title TEXT NOT NULL
);

CREATE TABLE quiz_questions (
  id TEXT PRIMARY KEY,
  quiz_id TEXT NOT NULL REFERENCES quizzes(id),
  content TEXT NOT NULL,
  options TEXT NOT NULL,
  correct_index INTEGER NOT NULL
);

CREATE TABLE quiz_answers (
  id TEXT PRIMARY KEY,
  quiz_id TEXT NOT NULL REFERENCES quizzes(id),
  student_id TEXT NOT NULL REFERENCES users(id),
  answers TEXT NOT NULL,
  submitted_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE reviews (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id),
  student_id TEXT NOT NULL REFERENCES users(id),
  student_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
  content TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(course_id, student_id)
);

CREATE TABLE study_plans (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id),
  course_id TEXT NOT NULL REFERENCES courses(id),
  scheduled_date TEXT NOT NULL,
  planned_duration INTEGER DEFAULT 60,
  completed INTEGER DEFAULT 0
);

CREATE TABLE study_reminders (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id),
  course_id TEXT NOT NULL REFERENCES courses(id),
  remind_at TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('live_start', 'study_plan', 'new_replay')),
  enabled INTEGER DEFAULT 1
);

CREATE TABLE viewer_logs (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES live_sessions(id),
  student_id TEXT NOT NULL REFERENCES users(id),
  join_at INTEGER NOT NULL,
  leave_at INTEGER,
  duration INTEGER DEFAULT 0
);

CREATE INDEX idx_courses_instructor ON courses(instructor_id);
CREATE INDEX idx_courses_status ON courses(status);
CREATE INDEX idx_enrollments_student ON enrollments(student_id);
CREATE INDEX idx_questions_course ON questions(course_id);
CREATE INDEX idx_questions_session ON questions(session_id);
CREATE INDEX idx_comments_session ON comments(session_id);
CREATE INDEX idx_reviews_course ON reviews(course_id);
CREATE INDEX idx_viewer_logs_session ON viewer_logs(session_id);
```
