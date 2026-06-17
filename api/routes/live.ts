import { Router, type Request, type Response } from 'express'
import { liveSessions, courses, viewerLogs, findById, generateId } from '../db.js'

const router = Router()

router.post('/start/:courseId', (req: Request, res: Response): void => {
  const course = findById(courses, req.params.courseId)
  if (!course) {
    res.status(404).json({ success: false, error: '课程不存在' })
    return
  }

  const existing = liveSessions.find(s => s.courseId === req.params.courseId && s.status === 'live')
  if (existing) {
    res.status(400).json({ success: false, error: '该课程已有正在进行的直播' })
    return
  }

  const session = {
    id: generateId(),
    courseId: req.params.courseId,
    startTime: new Date().toISOString(),
    endTime: null,
    status: 'live' as const,
    streamUrl: `rtmp://live.example.com/${req.params.courseId}`,
    replayUrl: null,
    peakViewers: 0,
    createdAt: new Date().toISOString(),
  }

  liveSessions.push(session)

  const courseIdx = courses.findIndex(c => c.id === req.params.courseId)
  if (courseIdx !== -1) {
    courses[courseIdx].status = 'live'
  }

  res.status(201).json({ success: true, data: session })
})

router.post('/end/:sessionId', (req: Request, res: Response): void => {
  const session = findById(liveSessions, req.params.sessionId)
  if (!session) {
    res.status(404).json({ success: false, error: '直播会话不存在' })
    return
  }

  if (session.status !== 'live') {
    res.status(400).json({ success: false, error: '该会话不在直播中' })
    return
  }

  session.status = 'ended'
  session.endTime = new Date().toISOString()
  session.replayUrl = `/replay/${session.courseId}-${session.id}.mp4`

  const courseIdx = courses.findIndex(c => c.id === session.courseId)
  if (courseIdx !== -1) {
    courses[courseIdx].status = 'replay'
    courses[courseIdx].replayUrl = session.replayUrl
  }

  res.json({ success: true, data: session })
})

router.get('/status/:courseId', (req: Request, res: Response): void => {
  const course = findById(courses, req.params.courseId)
  if (!course) {
    res.status(404).json({ success: false, error: '课程不存在' })
    return
  }

  const currentSession = liveSessions.find(s => s.courseId === req.params.courseId && s.status === 'live')
  const activeViewers = currentSession
    ? viewerLogs.filter(v => v.sessionId === currentSession.id && v.leaveTime === null).length
    : 0

  res.json({
    success: true,
    data: {
      courseStatus: course.status,
      currentSession: currentSession || null,
      activeViewers,
    },
  })
})

router.get('/sessions/:courseId', (req: Request, res: Response): void => {
  const sessions = liveSessions.filter(s => s.courseId === req.params.courseId)
  const data = sessions.map(session => {
    const sessionViewers = viewerLogs.filter(v => v.sessionId === session.id)
    return {
      ...session,
      viewerCount: sessionViewers.filter(v => v.leaveTime === null).length,
      totalViewers: sessionViewers.length,
    }
  })

  res.json({ success: true, data })
})

export default router
