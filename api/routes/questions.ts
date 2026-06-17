import { Router, type Request, type Response } from 'express'
import { questions, comments, findById, generateId } from '../db.js'

const router = Router()

router.get('/questions/:courseId', (req: Request, res: Response): void => {
  const { sessionId } = req.query
  let result = questions.filter(q => q.courseId === req.params.courseId)

  if (sessionId && typeof sessionId === 'string') {
    result = result.filter(q => q.sessionId === sessionId)
  }

  result.sort((a, b) => b.timestamp - a.timestamp)
  res.json({ success: true, data: result })
})

router.post('/questions', (req: Request, res: Response): void => {
  const { courseId, sessionId, studentId, studentName, content, timestamp } = req.body

  if (!courseId || !studentId || !content) {
    res.status(400).json({ success: false, error: 'courseId, studentId, content 为必填项' })
    return
  }

  const question = {
    id: generateId(),
    courseId,
    sessionId: sessionId ?? null,
    studentId,
    studentName: studentName ?? '',
    content,
    answered: false,
    highlighted: false,
    timestamp: timestamp ?? Date.now(),
    createdAt: new Date().toISOString(),
  }

  questions.push(question)
  res.status(201).json({ success: true, data: question })
})

router.put('/questions/:id/answer', (req: Request, res: Response): void => {
  const question = findById(questions, req.params.id)
  if (!question) {
    res.status(404).json({ success: false, error: '问题不存在' })
    return
  }

  question.answered = true
  res.json({ success: true, data: question })
})

router.put('/questions/:id/highlight', (req: Request, res: Response): void => {
  const question = findById(questions, req.params.id)
  if (!question) {
    res.status(404).json({ success: false, error: '问题不存在' })
    return
  }

  question.highlighted = !question.highlighted
  res.json({ success: true, data: question })
})

router.get('/comments/:sessionId', (req: Request, res: Response): void => {
  const result = comments
    .filter(c => c.sessionId === req.params.sessionId)
    .sort((a, b) => a.timestamp - b.timestamp)

  res.json({ success: true, data: result })
})

router.post('/comments', (req: Request, res: Response): void => {
  const { sessionId, userId, userName, content, timestamp } = req.body

  if (!sessionId || !userId || !content) {
    res.status(400).json({ success: false, error: 'sessionId, userId, content 为必填项' })
    return
  }

  const comment = {
    id: generateId(),
    sessionId,
    userId,
    userName: userName ?? '',
    content,
    timestamp: timestamp ?? Date.now(),
    createdAt: new Date().toISOString(),
  }

  comments.push(comment)
  res.status(201).json({ success: true, data: comment })
})

export default router
