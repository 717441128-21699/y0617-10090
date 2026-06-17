import { Router, type Request, type Response } from 'express'
import { reviews, enrollments, findById, generateId } from '../db.js'

const router = Router()

router.get('/:courseId', (req: Request, res: Response): void => {
  const result = reviews.filter(r => r.courseId === req.params.courseId)
  res.json({ success: true, data: result })
})

router.post('/', (req: Request, res: Response): void => {
  const { courseId, studentId, studentName, rating, content } = req.body

  if (!courseId || !studentId || rating === undefined) {
    res.status(400).json({ success: false, error: 'courseId, studentId, rating 为必填项' })
    return
  }

  if (rating < 1 || rating > 5) {
    res.status(400).json({ success: false, error: '评分必须在1-5之间' })
    return
  }

  const existing = reviews.find(r => r.courseId === courseId && r.studentId === studentId)
  if (existing) {
    res.status(400).json({ success: false, error: '已评价过该课程，请使用更新接口' })
    return
  }

  const review = {
    id: generateId(),
    courseId,
    studentId,
    studentName: studentName ?? '',
    rating,
    content: content ?? '',
    createdAt: new Date().toISOString(),
  }

  reviews.push(review)
  res.status(201).json({ success: true, data: review })
})

router.put('/:id', (req: Request, res: Response): void => {
  const review = findById(reviews, req.params.id)
  if (!review) {
    res.status(404).json({ success: false, error: '评价不存在' })
    return
  }

  const { rating, content } = req.body

  if (rating !== undefined) {
    if (rating < 1 || rating > 5) {
      res.status(400).json({ success: false, error: '评分必须在1-5之间' })
      return
    }
    review.rating = rating
  }

  if (content !== undefined) {
    review.content = content
  }

  res.json({ success: true, data: review })
})

export default router
