/// <reference path="./types/express.d.ts" />

import express, { NextFunction, Request, Response } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { env } from './config/env'
import { pool } from './database/pool'
import { authRoutes } from './routes/authRoutes'
import { faqRoutes } from './routes/faqRoutes'
import { stageRoutes } from './routes/stageRoutes'

export const app = express()

app.disable('x-powered-by')
app.use(helmet())
app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  }),
)
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

app.use('/api/auth', authRoutes)
app.use('/api/faq', faqRoutes)
app.use('/api/stages', stageRoutes)

app.get('/api/health', (_request: Request, response: Response) => {
  response.json({ status: 'ok' })
})

app.get('/api/health/database', async (_request: Request, response: Response, next: NextFunction) => {
  try {
    const result = await pool.query('SELECT current_database() AS database, current_user AS user')
    response.json({
      status: 'ok',
      database: result.rows[0].database,
      user: result.rows[0].user,
    })
  } catch (error) {
    next(error)
  }
})

app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
  console.error(error)
  response.status(500).json({
    error: env.nodeEnv === 'production' ? 'Internal server error' : String(error),
  })
})
