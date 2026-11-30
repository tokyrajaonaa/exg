import fs from 'node:fs'
import path from 'node:path'
import { pool } from '../src/database/pool'

async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `)

  const migrationsDirectory = path.join(__dirname, '..', 'migrations')
  const migrations = fs.readdirSync(migrationsDirectory)
    .filter((name) => name.endsWith('.sql'))
    .sort()

  for (const name of migrations) {
    const existing = await pool.query(
      'SELECT 1 FROM schema_migrations WHERE name = $1',
      [name],
    )

    if (existing.rowCount) {
      console.log(`Already applied: ${name}`)
      continue
    }

    const sql = fs.readFileSync(path.join(migrationsDirectory, name), 'utf8')
    const client = await pool.connect()

    try {
      await client.query('BEGIN')
      await client.query(sql)
      await client.query(
        'INSERT INTO schema_migrations (name) VALUES ($1)',
        [name],
      )
      await client.query('COMMIT')
      console.log(`Applied: ${name}`)
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  }
}

migrate()
  .then(() => pool.end())
  .catch((error) => {
    console.error(error)
    void pool.end().finally(() => process.exit(1))
  })
