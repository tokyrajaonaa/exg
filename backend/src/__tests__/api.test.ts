import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { app } from '../app'

describe('API health and protection', () => {
  it('returns application health', async () => {
    const response = await request(app).get('/api/health')
    expect(response.status).toBe(200)
    expect(response.body).toEqual({ status: 'ok' })
  })

  it('rejects unauthenticated FAQ access', async () => {
    const response = await request(app).get('/api/faq/questions')
    expect(response.status).toBe(401)
  })

  it('rejects unauthenticated stage access', async () => {
    const response = await request(app).get('/api/stages')
    expect(response.status).toBe(401)
  })

  it('validates login payload before database access', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'not-an-email', password: '123' })

    expect(response.status).toBe(400)
    expect(response.body.error).toBe('Données de connexion invalides')
  })
})
