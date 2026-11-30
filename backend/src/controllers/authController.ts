import type { NextFunction, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from '../database/pool'
import { env } from '../config/env'
import { loginSchema } from '../validators/auth'

const sessionCookieName = 'chatterspace_token'

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? ('none' as const) : ('lax' as const),
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  }
}

export async function login(request: Request, response: Response, next: NextFunction) {
  const parsed = loginSchema.safeParse(request.body)
  if (!parsed.success) {
    response.status(400).json({
      error: 'Données de connexion invalides',
      details: parsed.error.flatten().fieldErrors,
    })
    return
  }

  try {
    const result = await pool.query(
      `SELECT id, username, email, password_hash, role, is_active
       FROM users WHERE email = $1`,
      [parsed.data.email.toLowerCase()],
    )

    const user = result.rows[0]
    if (!user || !user.is_active) {
      response.status(401).json({ error: 'Email ou mot de passe incorrect' })
      return
    }

    const passwordMatches = await bcrypt.compare(parsed.data.password, user.password_hash)
    if (!passwordMatches) {
      response.status(401).json({ error: 'Email ou mot de passe incorrect' })
      return
    }

    const token = jwt.sign(
      { role: user.role, username: user.username },
      env.jwtSecret,
      { subject: user.id, expiresIn: '8h', issuer: 'chatterspace' },
    )

    response.cookie(sessionCookieName, token, cookieOptions())
    response.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    next(error)
  }
}

export async function me(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await pool.query(
      `SELECT id, username, email, role, is_active
       FROM users WHERE id = $1`,
      [request.auth!.sub],
    )

    const user = result.rows[0]
    if (!user || !user.is_active) {
      response.clearCookie(sessionCookieName)
      response.status(401).json({ error: 'Compte désactivé ou introuvable' })
      return
    }

    response.json({ user })
  } catch (error) {
    next(error)
  }
}

export function logout(_request: Request, response: Response) {
  response.clearCookie(sessionCookieName, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    path: '/',
  })
  response.status(204).send()
}
