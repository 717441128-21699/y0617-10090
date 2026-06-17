import { Router, type Request, type Response } from 'express'
import { courses, users, enrollments, reviews, findById, generateId } from '../db.js'

const router = Router()

router.get('/', (req: Request, res: Response): void => {
  const { status, category } = req.query
  let result = [...courses]

  if (status) {
    result = result.filter(c => c.status === status)
  }
  if (category) {
    result = result.filter(c => c.category === category)
  }

  const data = result.map(course => {
    const instructor = findById(users, course.instructorId)
    const enrollmentCount = enrollments.filter(e => e.courseId === course.id).length
    const courseReviews = reviews.filter(r => r.courseId === course.id)
    const averageRating = courseReviews.length > 0
      ? Number((courseReviews.reduce((sum, r) => sum + r.rating, 0) / courseReviews.length).toFixed(1))
      : 0

    return {
      ...course,
      instructorName: instructor?.name ?? '',
      enrollmentCount,
      averageRating,
      ratingCount: courseReviews.length,
    }
  })

  res.json({ success: true, data })
})

router.get('/:id', (req: Request, res: Response): void => {
  const course = findById(courses, req.params.id)
  if (!course) {
    res.status(404).json({ success: false, error: '课程不存在' })
    return
  }

  const instructor = findById(users, course.instructorId)
  const enrollmentCount = enrollments.filter(e => e.courseId === course.id).length
  const courseReviews = reviews.filter(r => r.courseId === course.id)
  const averageRating = courseReviews.length > 0
    ? Number((courseReviews.reduce((sum, r) => sum + r.rating, 0) / courseReviews.length).toFixed(1))
    : 0
  const ratingDistribution = [1, 2, 3, 4, 5].map(r => ({
    rating: r,
    count: courseReviews.filter(rev => rev.rating === r).length,
  }))

  res.json({
    success: true,
    data: {
      ...course,
      instructor: instructor ? { id: instructor.id, name: instructor.name, email: instructor.email } : null,
      enrollmentCount,
      averageRating,
      ratingDistribution,
      reviewCount: courseReviews.length,
    },
  })
})

router.post('/', (req: Request, res: Response): void => {
  const { title, description, coverImage, category, instructorId, scheduledAt, duration } = req.body

  if (!title || !instructorId) {
    res.status(400).json({ success: false, error: '标题和讲师ID为必填项' })
    return
  }

  const instructor = findById(users, instructorId)
  if (!instructor || instructor.role !== 'instructor') {
    res.status(400).json({ success: false, error: '讲师不存在' })
    return
  }

  const course = {
    id: generateId(),
    title,
    description: description ?? '',
    coverImage: coverImage ?? '',
    category: category ?? '未分类',
    instructorId,
    status: 'upcoming' as const,
    scheduledAt: scheduledAt ?? new Date().toISOString(),
    duration: duration ?? 60,
    replayUrl: null,
    createdAt: new Date().toISOString(),
  }

  courses.push(course)
  res.status(201).json({ success: true, data: course })
})

router.put('/:id', (req: Request, res: Response): void => {
  const idx = courses.findIndex(c => c.id === req.params.id)
  if (idx === -1) {
    res.status(404).json({ success: false, error: '课程不存在' })
    return
  }

  const allowed = ['title', 'description', 'coverImage', 'category', 'status', 'scheduledAt', 'duration', 'replayUrl']
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      (courses[idx] as any)[key] = req.body[key]
    }
  }

  res.json({ success: true, data: courses[idx] })
})

router.delete('/:id', (req: Request, res: Response): void => {
  const idx = courses.findIndex(c => c.id === req.params.id)
  if (idx === -1) {
    res.status(404).json({ success: false, error: '课程不存在' })
    return
  }

  const deleted = courses.splice(idx, 1)[0]
  res.json({ success: true, data: deleted })
})

export default router
