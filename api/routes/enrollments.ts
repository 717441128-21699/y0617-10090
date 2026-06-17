import { Router, type Request, type Response } from 'express'
import { enrollments, courses, users, reviews, findById, generateId } from '../db.js'

const router = Router()

router.post('/', (req: Request, res: Response): void => {
  const { courseId, studentId } = req.body

  if (!courseId || !studentId) {
    res.status(400).json({ success: false, error: 'courseId 和 studentId 为必填项' })
    return
  }

  const course = findById(courses, courseId)
  if (!course) {
    res.status(404).json({ success: false, error: '课程不存在' })
    return
  }

  const student = findById(users, studentId)
  if (!student || student.role !== 'student') {
    res.status(400).json({ success: false, error: '学生不存在' })
    return
  }

  const existing = enrollments.find(e => e.courseId === courseId && e.studentId === studentId)
  if (existing) {
    res.status(400).json({ success: false, error: '已选该课程' })
    return
  }

  const enrollment = {
    id: generateId(),
    courseId,
    studentId,
    enrolledAt: new Date().toISOString(),
  }

  enrollments.push(enrollment)
  res.status(201).json({ success: true, data: enrollment })
})

router.get('/my', (req: Request, res: Response): void => {
  const { studentId } = req.query

  if (!studentId || typeof studentId !== 'string') {
    res.status(400).json({ success: false, error: 'studentId 为必填项' })
    return
  }

  const myEnrollments = enrollments.filter(e => e.studentId === studentId)
  const data = myEnrollments.map(enrollment => {
    const course = findById(courses, enrollment.courseId)
    const instructor = course ? findById(users, course.instructorId) : null
    const enrollmentCount = enrollments.filter(e => e.courseId === enrollment.courseId).length
    const courseReviews = reviews.filter(r => r.courseId === enrollment.courseId)
    const averageRating = courseReviews.length > 0
      ? Number((courseReviews.reduce((sum, r) => sum + r.rating, 0) / courseReviews.length).toFixed(1))
      : 0

    return {
      ...enrollment,
      course: course ? {
        ...course,
        instructorName: instructor?.name ?? '',
        enrollmentCount,
        averageRating,
      } : null,
    }
  })

  res.json({ success: true, data })
})

router.delete('/:id', (req: Request, res: Response): void => {
  const idx = enrollments.findIndex(e => e.id === req.params.id)
  if (idx === -1) {
    res.status(404).json({ success: false, error: '选课记录不存在' })
    return
  }

  const deleted = enrollments.splice(idx, 1)[0]
  res.json({ success: true, data: deleted })
})

export default router
