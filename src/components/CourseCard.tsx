import { Link } from 'react-router-dom';
import { Clock, Users, Star } from 'lucide-react';
import type { Course } from '@/types';
import StarRating from './StarRating';

const statusConfig: Record<Course['status'], { label: string; className: string }> = {
  upcoming: { label: '即将开播', className: 'bg-blue-500/90 text-white' },
  live: { label: '直播中', className: 'bg-rose-500/90 text-white pulse-live' },
  ended: { label: '已结束', className: 'bg-gray-500/90 text-white' },
  replay: { label: '有回放', className: 'bg-emerald-500/90 text-white' },
};

interface CourseCardProps {
  course: Course;
}

export default function CourseCard({ course }: CourseCardProps) {
  const status = statusConfig[course.status];
  const scheduledDate = new Date(course.scheduledAt);
  const timeStr = scheduledDate.toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Link
      to={`/course/${course.id}`}
      className="group block overflow-hidden rounded-lg border border-white/5 bg-slate-800 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/10"
    >
      <div className="relative h-40 overflow-hidden">
        <img
          src={course.coverImage || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=abstract%20technology%20course%20cover%20dark%20blue%20gradient&image_size=landscape_16_9'}
          alt={course.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span
          className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-xs font-bold ${status.className}`}
        >
          {status.label}
        </span>
        <span className="absolute right-3 top-3 rounded-md bg-black/60 px-2 py-1 text-xs text-gray-200 backdrop-blur-sm">
          {course.category}
        </span>
      </div>

      <div className="p-4">
        <h3 className="mb-2 line-clamp-1 text-base font-bold text-white group-hover:text-blue-400">
          {course.title}
        </h3>

        <p className="mb-3 text-sm text-gray-400">{course.instructorName}</p>

        <div className="mb-3 flex items-center gap-4 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {timeStr}
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {course.enrollmentCount}人已报名
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <StarRating value={course.averageRating} size="sm" />
            <span className="text-xs text-gray-400">
              {course.averageRating > 0 ? course.averageRating.toFixed(1) : '暂无评分'}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Star className="h-3 w-3" />
            {course.ratingCount}
          </div>
        </div>
      </div>
    </Link>
  );
}
