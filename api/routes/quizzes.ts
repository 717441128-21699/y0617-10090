import { Router, type Request, type Response } from 'express'
import { quizzes, quizAnswers, findById, generateId } from '../db.js'

const router = Router()

router.get('/:courseId', (req: Request, res: Response): void => {
  const result = quizzes.filter(q => q.courseId === req.params.courseId)
  res.json({ success: true, data: result })
})

router.post('/', (req: Request, res: Response): void => {
  const { courseId, triggerTimestamp, title, questions: inputQuestions } = req.body

  if (!courseId || !title || !inputQuestions || !Array.isArray(inputQuestions)) {
    res.status(400).json({ success: false, error: 'courseId, title, questions 为必填项' })
    return
  }

  const quiz = {
    id: generateId(),
    courseId,
    title,
    triggerTimestamp: triggerTimestamp ?? null,
    questions: inputQuestions.map((q: { content: string; options: string[]; correctIndex: number }) => ({
      id: generateId(),
      content: q.content,
      options: q.options,
      correctIndex: q.correctIndex,
    })),
    createdAt: new Date().toISOString(),
  }

  quizzes.push(quiz)
  res.status(201).json({ success: true, data: quiz })
})

router.post('/:id/submit', (req: Request, res: Response): void => {
  const quiz = findById(quizzes, req.params.id)
  if (!quiz) {
    res.status(404).json({ success: false, error: '测验不存在' })
    return
  }

  const { studentId, answers } = req.body
  if (!studentId || !answers || !Array.isArray(answers)) {
    res.status(400).json({ success: false, error: 'studentId 和 answers 为必填项' })
    return
  }

  let correctCount = 0
  quiz.questions.forEach((q, i) => {
    if (answers[i] === q.correctIndex) {
      correctCount++
    }
  })

  const score = Math.round((correctCount / quiz.questions.length) * 100)

  const answer = {
    id: generateId(),
    quizId: quiz.id,
    studentId,
    answers,
    score,
    submittedAt: new Date().toISOString(),
  }

  quizAnswers.push(answer)
  res.status(201).json({ success: true, data: { ...answer, correctCount, totalQuestions: quiz.questions.length } })
})

router.get('/:id/results', (req: Request, res: Response): void => {
  const quiz = findById(quizzes, req.params.id)
  if (!quiz) {
    res.status(404).json({ success: false, error: '测验不存在' })
    return
  }

  const answers = quizAnswers.filter(a => a.quizId === quiz.id)
  const totalSubmissions = answers.length
  const averageScore = totalSubmissions > 0
    ? Number((answers.reduce((sum, a) => sum + a.score, 0) / totalSubmissions).toFixed(1))
    : 0

  const questionStats = quiz.questions.map((q, i) => {
    const optionCounts = q.options.map((_, optIdx) =>
      answers.filter(a => a.answers[i] === optIdx).length
    )
    return {
      questionId: q.id,
      content: q.content,
      optionCounts,
      correctCount: answers.filter(a => a.answers[i] === q.correctIndex).length,
    }
  })

  const scoreDistribution = [
    { range: '0-59', count: answers.filter(a => a.score < 60).length },
    { range: '60-79', count: answers.filter(a => a.score >= 60 && a.score < 80).length },
    { range: '80-89', count: answers.filter(a => a.score >= 80 && a.score < 90).length },
    { range: '90-100', count: answers.filter(a => a.score >= 90).length },
  ]

  res.json({
    success: true,
    data: {
      quizId: quiz.id,
      title: quiz.title,
      totalSubmissions,
      averageScore,
      questionStats,
      scoreDistribution,
    },
  })
})

export default router
