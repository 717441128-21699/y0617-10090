import { Router, type Request, type Response } from 'express'
import { liveSessions, viewerLogs, questions, comments, courses, enrollments, reviews, quizzes, quizAnswers, findById } from '../db.js'

const router = Router()

router.get('/:sessionId', (req: Request, res: Response): void => {
  const session = findById(liveSessions, req.params.sessionId)
  if (!session) {
    res.status(404).json({ success: false, error: '直播会话不存在' })
    return
  }

  const sessionViewers = viewerLogs.filter(v => v.sessionId === session.id)
  const peakViewers = session.peakViewers

  const durationBuckets = [
    { range: '0-15分钟', count: 0 },
    { range: '15-30分钟', count: 0 },
    { range: '30-60分钟', count: 0 },
    { range: '60-90分钟', count: 0 },
    { range: '90分钟+', count: 0 },
  ]

  sessionViewers.forEach(v => {
    const join = new Date(v.joinTime).getTime()
    const leave = v.leaveTime ? new Date(v.leaveTime).getTime() : Date.now()
    const minutes = (leave - join) / 60000

    if (minutes < 15) durationBuckets[0].count++
    else if (minutes < 30) durationBuckets[1].count++
    else if (minutes < 60) durationBuckets[2].count++
    else if (minutes < 90) durationBuckets[3].count++
    else durationBuckets[4].count++
  })

  const sessionQuestions = questions.filter(q => q.sessionId === session.id)
  const questionCount = sessionQuestions.length
  const answeredCount = sessionQuestions.filter(q => q.answered).length

  const timeline = []
  if (session.startTime) {
    const startMs = new Date(session.startTime).getTime()
    const endMs = session.endTime ? new Date(session.endTime).getTime() : Date.now()
    const interval = 5 * 60 * 1000

    for (let t = startMs; t <= endMs; t += interval) {
      const timeStr = new Date(t).toISOString()
      const viewersAtTime = sessionViewers.filter(v => {
        const j = new Date(v.joinTime).getTime()
        const l = v.leaveTime ? new Date(v.leaveTime).getTime() : Date.now()
        return j <= t && l >= t
      }).length
      timeline.push({ time: timeStr, viewers: viewersAtTime })
    }
  }

  res.json({
    success: true,
    data: {
      sessionId: session.id,
      peakViewers,
      totalViewers: sessionViewers.length,
      durationDistribution: durationBuckets,
      questionCount,
      answeredCount,
      timeline,
    },
  })
})

router.get('/:courseId/overview', (req: Request, res: Response): void => {
  const course = findById(courses, req.params.courseId)
  if (!course) {
    res.status(404).json({ success: false, error: '课程不存在' })
    return
  }

  const courseSessions = liveSessions.filter(s => s.courseId === course.id)
  const totalSessions = courseSessions.length
  const totalPeakViewers = courseSessions.reduce((sum, s) => sum + s.peakViewers, 0)

  const courseEnrollments = enrollments.filter(e => e.courseId === course.id)
  const courseReviews = reviews.filter(r => r.courseId === course.id)
  const averageRating = courseReviews.length > 0
    ? Number((courseReviews.reduce((sum, r) => sum + r.rating, 0) / courseReviews.length).toFixed(1))
    : 0

  const courseQuestions = questions.filter(q => q.courseId === course.id)
  const courseQuizzes = quizzes.filter(q => q.courseId === course.id)
  const totalQuizSubmissions = courseQuizzes.reduce((sum, q) => {
    return sum + quizAnswers.filter(a => a.quizId === q.id).length
  }, 0)

  res.json({
    success: true,
    data: {
      courseId: course.id,
      courseStatus: course.status,
      totalSessions,
      totalPeakViewers,
      enrollmentCount: courseEnrollments.length,
      reviewCount: courseReviews.length,
      averageRating,
      questionCount: courseQuestions.length,
      answeredQuestionCount: courseQuestions.filter(q => q.answered).length,
      quizCount: courseQuizzes.length,
      totalQuizSubmissions,
    },
  })
})

export default router
