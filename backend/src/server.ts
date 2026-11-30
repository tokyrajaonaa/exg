import { app } from './app'
import { env } from './config/env'
import { pool } from './database/pool'

const server = app.listen(env.port, () => {
  console.log(`ChatterSpace API listening on http://localhost:${env.port}`)
})

const shutdown = async (signal: string) => {
  console.log(`Received ${signal}; shutting down`)
  server.close(async () => {
    await pool.end()
    process.exit(0)
  })
}

process.on('SIGINT', () => void shutdown('SIGINT'))
process.on('SIGTERM', () => void shutdown('SIGTERM'))
