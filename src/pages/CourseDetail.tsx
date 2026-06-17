import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, Timer, Users, Star, Edit, Radio, MonitorPlay, Loader2, ArrowLeft } from 'lucide-react';
import { useCourseStore } from '@/store/useCourseStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useProfileStore } from '@/store/useProfileStore';
import StarRating from '@/components/StarRating';

const statusConfig: Record<string, { label: string; className: string }> = {
  upcoming: { label: '即将开播', className: 'bg-blue-500/90 text-white' },
  live: { label: '直播中', className: 'bg-rose-500/90 text-white' },
  ended: { label: '已结束', className: 'bg-gray-500/90 text-white' },
  replay: { label: '有回放', className: 'bg-emerald-500/90 text-white' },
};

const mockOutline = [
  '课程介绍与环境搭建',
  '核心概念与基础语法',
  '实战项目一：基础功能开发',
  '进阶技巧与最佳实践',
  '实战项目二：完整应用构建',
  '性能优化与部署',
];

const mockStudents = [
  '李同学', '王同学', '张同学', '赵同学', '刘同学', '陈同学', '杨同学', '黄同学',
];

const avatarColors = [
  'bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-rose-500',
  'bg-amber-500', 'bg-cyan-500', 'bg-indigo-500', 'bg-teal-500',
];

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentCourse, fetchCourseById } = useCourseStore();
  const { currentUser } = useAuthStore();
  const { enrollments, reviews, fetchEnrollments, enroll, fetchReviews, createReview } = useProfileStore();

  const [loading, setLoading] = useState(true);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewContent, setReviewContent] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      await fetchCourseById(id);
      await fetchReviews(id);
      if (currentUser?.role === 'student') {
        await fetchEnrollments(currentUser.id);
      }
    } finally {
      setLoading(false);
    }
  }, [id, currentUser?.id, currentUser?.role, fetchCourseById, fetchReviews, fetchEnrollments]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isEnrolled = currentUser?.role === 'student' && enrollments.some((e) => e.courseId === id);
  const isInstructor = currentUser?.role === 'instructor' && currentCourse?.instructorId === currentUser.id;

  const ratingDist = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => Math.floor(r.rating) === star).length;
    const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
    return { star, count, pct };
  });

  const handleEnroll = async () => {
    if (!currentUser || currentUser.role !== 'student' || !id) return;
    await enroll(id, currentUser.id);
  };

  const handleSubmitReview = async () => {
    if (!currentUser || !id || !reviewContent.trim()) return;
    setSubmittingReview(true);
    try {
      await createReview({
        courseId: id,
        studentId: currentUser.id,
        studentName: currentUser.name,
        rating: reviewRating,
        content: reviewContent.trim(),
      });
      setReviewContent('');
      setReviewRating(5);
      setShowReviewForm(false);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
      </div>
    );
  }

  if (!currentCourse) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-gray-400">
        <p className="mb-4 text-lg">课程不存在或已下架</p>
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm text-white transition hover:bg-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          返回课程大厅
        </button>
      </div>
    );
  }

  const statusInfo = statusConfig[currentCourse.status] || statusConfig.ended;
  const scheduledDate = new Date(currentCourse.scheduledAt);
  const timeStr = scheduledDate.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <button
        onClick={() => navigate('/')}
        className="mb-6 flex items-center gap-1.5 text-sm text-gray-400 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        返回课程大厅
      </button>

      <div className="mb-8 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="relative overflow-hidden rounded-xl">
            <img
              src={currentCourse.coverImage || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=abstract%20technology%20course%20cover%20dark%20blue%20gradient&image_size=landscape_16_9'}
              alt={currentCourse.title}
              className="w-full object-cover"
            />
            <span className={`absolute left-4 top-4 rounded-md px-3 py-1 text-xs font-bold ${statusInfo.className}`}>
              {statusInfo.label}
            </span>
          </div>
        </div>

        <div className="lg:col-span-3">
          <h1 className="mb-3 text-2xl font-bold text-white">{currentCourse.title}</h1>

          <span className="mb-4 inline-block rounded-md bg-blue-500/20 px-3 py-1 text-xs font-medium text-blue-400">
            {currentCourse.category}
          </span>

          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-500 text-sm font-bold text-white">
              {currentCourse.instructorName[0]}
            </div>
            <span className="text-gray-300">{currentCourse.instructorName}</span>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Clock className="h-4 w-4 text-blue-400" />
              <span>{timeStr}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Timer className="h-4 w-4 text-emerald-400" />
              <span>{currentCourse.duration}分钟</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Users className="h-4 w-4 text-amber-400" />
              <span>{currentCourse.enrollmentCount}人已报名</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Star className="h-4 w-4 text-amber-400" />
              <span>{currentCourse.averageRating > 0 ? currentCourse.averageRating.toFixed(1) : '暂无评分'}</span>
              <span className="text-gray-500">({currentCourse.ratingCount})</span>
            </div>
          </div>

          <div className="mb-4 flex items-center gap-2">
            <StarRating value={currentCourse.averageRating} size="md" />
          </div>

          <div className="flex flex-wrap gap-3">
            {currentUser?.role === 'student' && !isEnrolled && (
              <button
                onClick={handleEnroll}
                className="rounded-lg bg-blue-500 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-600"
              >
                报名课程
              </button>
            )}
            {currentUser?.role === 'student' && isEnrolled && (
              <>
                <span className="inline-flex items-center rounded-lg bg-emerald-500/20 px-4 py-2.5 text-sm font-medium text-emerald-400">
                  已报名
                </span>
                {currentCourse.status === 'live' && (
                  <button
                    onClick={() => navigate(`/live/${id}`)}
                    className="rounded-lg bg-blue-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-600"
                  >
                    进入直播间
                  </button>
                )}
                {currentCourse.status === 'replay' && (
                  <button
                    onClick={() => navigate(`/replay/${id}`)}
                    className="rounded-lg bg-blue-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-600"
                  >
                    观看回放
                  </button>
                )}
              </>
            )}
            {isInstructor && (
              <>
                <button
                  onClick={() => navigate(`/instructor/course/${id}/edit`)}
                  className="flex items-center gap-2 rounded-lg bg-slate-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-600"
                >
                  <Edit className="h-4 w-4" />
                  编辑课程
                </button>
                {currentCourse.status === 'upcoming' && (
                  <button
                    onClick={() => navigate(`/instructor/live/${id}/control`)}
                    className="flex items-center gap-2 rounded-lg bg-blue-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-600"
                  >
                    <Radio className="h-4 w-4" />
                    开始直播
                  </button>
                )}
                {(currentCourse.status === 'live' || currentCourse.status === 'replay') && (
                  <button
                    onClick={() => navigate(`/instructor/live/${id}/control`)}
                    className="flex items-center gap-2 rounded-lg bg-blue-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-600"
                  >
                    <MonitorPlay className="h-4 w-4" />
                    直播控制台
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="mb-8 rounded-xl border border-white/5 bg-slate-800 p-6">
        <h2 className="mb-4 text-lg font-bold text-white">课程简介</h2>
        <p className="leading-relaxed text-gray-300">{currentCourse.description}</p>
      </div>

      <div className="mb-8 rounded-xl border border-white/5 bg-slate-800 p-6">
        <h2 className="mb-6 text-lg font-bold text-white">课程大纲</h2>
        <div className="relative pl-8">
          <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-blue-500/20" />
          {mockOutline.map((item, idx) => (
            <div key={idx} className="relative mb-6 last:mb-0">
              <div className="absolute -left-5 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 text-xs font-bold text-white">
                {idx + 1}
              </div>
              <p className="pt-0.5 text-gray-300">{item}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-8 rounded-xl border border-white/5 bg-slate-800 p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">学员评价</h2>
          <div className="flex items-center gap-2">
            <StarRating value={currentCourse.averageRating} size="md" />
            <span className="text-sm text-gray-400">
              {currentCourse.averageRating > 0 ? currentCourse.averageRating.toFixed(1) : '暂无评分'}
            </span>
          </div>
        </div>

        <div className="mb-6 grid gap-2 lg:grid-cols-2">
          <div className="space-y-2">
            {ratingDist.map(({ star, count, pct }) => (
              <div key={star} className="flex items-center gap-3 text-sm">
                <span className="w-12 text-right text-gray-400">{star}星</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-700">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-10 text-gray-500">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {reviews.length > 0 ? (
          <div className="space-y-5 border-t border-white/5 pt-5">
            {reviews.map((review) => (
              <div key={review.id} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-bold text-white">
                  {review.studentName[0]}
                </div>
                <div className="flex-1">
                  <div className="mb-1 flex items-center gap-3">
                    <span className="font-medium text-white">{review.studentName}</span>
                    <StarRating value={review.rating} size="sm" />
                    <span className="text-xs text-gray-500">
                      {new Date(review.createdAt).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-gray-400">{review.content}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">暂无评价</p>
        )}

        {currentUser?.role === 'student' && isEnrolled && (
          <div className="mt-6 border-t border-white/5 pt-5">
            {!showReviewForm ? (
              <button
                onClick={() => setShowReviewForm(true)}
                className="rounded-lg bg-blue-500/20 px-4 py-2 text-sm font-medium text-blue-400 transition hover:bg-blue-500/30"
              >
                撰写评价
              </button>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-400">评分：</span>
                  <StarRating value={reviewRating} size="md" interactive onChange={setReviewRating} />
                </div>
                <textarea
                  value={reviewContent}
                  onChange={(e) => setReviewContent(e.target.value)}
                  placeholder="写下你对课程的评价..."
                  rows={3}
                  className="w-full rounded-lg border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition focus:border-blue-500/50"
                />
                <div className="flex gap-3">
                  <button
                    onClick={handleSubmitReview}
                    disabled={submittingReview || !reviewContent.trim()}
                    className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-600 disabled:opacity-50"
                  >
                    {submittingReview ? '提交中...' : '提交评价'}
                  </button>
                  <button
                    onClick={() => setShowReviewForm(false)}
                    className="rounded-lg bg-slate-700 px-5 py-2 text-sm text-gray-300 transition hover:bg-slate-600"
                  >
                    取消
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-white/5 bg-slate-800 p-6">
        <h2 className="mb-4 text-lg font-bold text-white">已报名学员</h2>
        <div className="flex items-center">
          <div className="flex -space-x-2">
            {mockStudents.slice(0, 8).map((name, idx) => (
              <div
                key={idx}
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-slate-800 text-sm font-bold text-white ${avatarColors[idx % avatarColors.length]}`}
                title={name}
              >
                {name[0]}
              </div>
            ))}
          </div>
          <span className="ml-3 text-sm text-gray-400">
            +{Math.max(0, currentCourse.enrollmentCount - 8)} 更多
          </span>
        </div>
      </div>
    </div>
  );
}
