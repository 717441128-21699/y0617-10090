import { Router, type Request, type Response } from 'express'
import { users, generateId } from '../db.js'

const router = Router()

router.post('/register', (req: Request, res: Response): void => {
  const { email, name, role, password } = req.body

  if (!email || !name || !password) {
    res.status(400).json({ success: false, error: 'email, name, password 为必填项' })
    return
  }

  const existing = users.find(u => u.email === email)
  if (existing) {
    res.status(400).json({ success: false, error: '该邮箱已注册' })
    return
  }

  const user = {
    id: generateId(),
    email,
    name,
    role: role === 'instructor' ? 'instructor' as const : 'student' as const,
    password,
    avatar: '',
    createdAt: new Date().toISOString(),
  }

  users.push(user)
  res.status(201).json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
    },
  })
})

router.post('/login', (req: Request, res: Response): void => {
  const { email, password } = req.body

  if (!email || !password) {
    res.status(400).json({ success: false, error: 'email 和 password 为必填项' })
    return
  }

  const user = users.find(u => u.email === email && u.password === password)
  if (!user) {
    res.status(401).json({ success: false, error: '邮箱或密码错误' })
    return
  }

  res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
    },
  })
})

router.get('/users', (_req: Request, res: Response): void => {
  const data = users.map(u => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    createdAt: u.createdAt,
  }))

  res.json({ success: true, data })
})

export default router
