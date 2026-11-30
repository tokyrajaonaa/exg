import type { NextFunction, Request, Response } from 'express'
import jwt, { type JwtPayload } from 'jsonwebtoken'
import { env } from '../config/env'

type AuthPayload = JwtPayload & {
  sub: string
  role: 'admin' | 'chatter'
}

export function requireAuth(request: Request, response: Response, next: NextFunction) {
  const token = request.cookies?.chatterspace_token
  if (!token) {
    response.status(401).json({ error: 'Authentification requise' })
    return
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret) as AuthPayload
    if (!payload.sub || !payload.role) {
      throw new Error('Invalid token payload')
    }
    request.auth = payload
    next()
  } catch {
    response.clearCookie('chatterspace_token')
    response.status(401).json({ error: 'Session invalide ou expirée' })
  }
}

export function requireAdmin(request: Request, response: Response, next: NextFunction) {
  if (request.auth?.role !== 'admin') {
    response.status(403).json({ error: 'Accès administrateur requis' })
    return
  }
  next()
}
