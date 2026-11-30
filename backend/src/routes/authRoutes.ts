import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { login, logout, me } from '../controllers/authController'
import { requireAuth } from '../middleware/auth'

export const authRoutes = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Trop de tentatives. Réessayez dans 15 minutes.' },
})

authRoutes.post('/login', loginLimiter, login)
authRoutes.post('/logout', requireAuth, logout)
authRoutes.get('/me', requireAuth, me)
