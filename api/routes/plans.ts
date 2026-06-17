import { Router, type Request, type Response } from 'express'
import { studyPlans, reminders, courses, findById, generateId } from '../db.js'

const router = Router()

router.get('/plans/my', (req: Request, res: Response): void => {
  const { studentId } = req.query

  if (!studentId || typeof studentId !== 'string') {
    res.status(400).json({ success: false, error: 'studentId 为必填项' })
    return
  }

  const myPlans = studyPlans.filter(p => p.studentId === studentId)
  const data = myPlans.map(plan => {
    const course = findById(courses, plan.courseId)
    return {
      ...plan,
      courseTitle: course?.title ?? '',
    }
  })

  res.json({ success: true, data })
})

router.post('/plans', (req: Request, res: Response): void => {
  const { studentId, courseId, scheduledDate, plannedDuration } = req.body

  if (!studentId || !courseId || !scheduledDate) {
    res.status(400).json({ success: false, error: 'studentId, courseId, scheduledDate 为必填项' })
    return
  }

  const plan = {
    id: generateId(),
    studentId,
    courseId,
    scheduledDate,
    plannedDuration: plannedDuration ?? 60,
    completed: false,
    createdAt: new Date().toISOString(),
  }

  studyPlans.push(plan)
  res.status(201).json({ success: true, data: plan })
})

router.put('/plans/:id', (req: Request, res: Response): void => {
  const plan = findById(studyPlans, req.params.id)
  if (!plan) {
    res.status(404).json({ success: false, error: '学习计划不存在' })
    return
  }

  const { scheduledDate, plannedDuration, completed } = req.body
  if (scheduledDate !== undefined) plan.scheduledDate = scheduledDate
  if (plannedDuration !== undefined) plan.plannedDuration = plannedDuration
  if (completed !== undefined) plan.completed = completed

  res.json({ success: true, data: plan })
})

router.delete('/plans/:id', (req: Request, res: Response): void => {
  const idx = studyPlans.findIndex(p => p.id === req.params.id)
  if (idx === -1) {
    res.status(404).json({ success: false, error: '学习计划不存在' })
    return
  }

  const deleted = studyPlans.splice(idx, 1)[0]
  res.json({ success: true, data: deleted })
})

router.get('/reminders/my', (req: Request, res: Response): void => {
  const { studentId } = req.query

  if (!studentId || typeof studentId !== 'string') {
    res.status(400).json({ success: false, error: 'studentId 为必填项' })
    return
  }

  const myReminders = reminders.filter(r => r.studentId === studentId)
  const data = myReminders.map(reminder => {
    const course = findById(courses, reminder.courseId)
    return {
      ...reminder,
      courseTitle: course?.title ?? '',
    }
  })

  res.json({ success: true, data })
})

router.post('/reminders', (req: Request, res: Response): void => {
  const { studentId, courseId, remindAt, type } = req.body

  if (!studentId || !courseId || !remindAt || !type) {
    res.status(400).json({ success: false, error: 'studentId, courseId, remindAt, type 为必填项' })
    return
  }

  const reminder = {
    id: generateId(),
    studentId,
    courseId,
    remindAt,
    type,
    enabled: true,
    createdAt: new Date().toISOString(),
  }

  reminders.push(reminder)
  res.status(201).json({ success: true, data: reminder })
})

router.put('/reminders/:id', (req: Request, res: Response): void => {
  const reminder = findById(reminders, req.params.id)
  if (!reminder) {
    res.status(404).json({ success: false, error: '提醒不存在' })
    return
  }

  const { enabled, remindAt, type } = req.body
  if (enabled !== undefined) reminder.enabled = enabled
  if (remindAt !== undefined) reminder.remindAt = remindAt
  if (type !== undefined) reminder.type = type

  res.json({ success: true, data: reminder })
})

router.delete('/reminders/:id', (req: Request, res: Response): void => {
  const idx = reminders.findIndex(r => r.id === req.params.id)
  if (idx === -1) {
    res.status(404).json({ success: false, error: '提醒不存在' })
    return
  }

  const deleted = reminders.splice(idx, 1)[0]
  res.json({ success: true, data: deleted })
})

export default router
