import readline from 'node:readline'
import bcrypt from 'bcryptjs'
import { pool } from '../src/database/pool'

function question(prompt: string, hidden = false): Promise<string> {
  if (hidden && process.stdin.isTTY) {
    return new Promise((resolve, reject) => {
      process.stdout.write(prompt)
      if (!process.stdin.setRawMode) {
        reject(new Error('Impossible de masquer le mot de passe'))
        return
      }

      process.stdin.setRawMode(true)
      process.stdin.resume()
      process.stdin.setEncoding('utf8')

      let value = ''
      const onData = (chunk: string) => {
        for (const character of chunk) {
          if (character === '\r' || character === '\n') {
            process.stdin.setRawMode(false)
            process.stdin.pause()
            process.stdin.removeListener('data', onData)
            process.stdout.write('\n')
            resolve(value)
            return
          }

          if (character === '\u0003') {
            process.stdin.setRawMode(false)
            reject(new Error('Création annulée'))
            return
          }

          if (character === '\u007f' || character === '\b') {
            value = value.slice(0, -1)
            continue
          }

          value += character
        }
      }

      process.stdin.on('data', onData)
    })
  }

  return new Promise((resolve, reject) => {
    const input = process.stdin
    const output = process.stdout
    const rl = readline.createInterface({ input, output, terminal: true })

    rl.question(prompt, (answer) => {
      rl.close()
      resolve(answer.trim())
    })

    if (hidden && input.isTTY) {
      const originalListeners = input.listeners('keypress')
      input.on('keypress', () => {
        output.write('\b')
      })
      rl.once('close', () => {
        for (const listener of originalListeners) input.off('keypress', listener)
      })
    }

    input.on('error', reject)
  })
}

async function main() {
  const username = await question('Nom d’utilisateur : ')
  const email = (await question('Email : ')).toLowerCase()
  const password = await question('Mot de passe (minimum 8 caractères) : ', true)
  const roleAnswer = (await question('Rôle (chatter/admin) [chatter] : ')).toLowerCase()
  const role = roleAnswer === 'admin' ? 'admin' : 'chatter'

  if (!username || !email.includes('@') || password.length < 8) {
    throw new Error('Informations invalides')
  }

  const passwordHash = await bcrypt.hash(password, 12)
  await pool.query(
    `INSERT INTO users (username, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO NOTHING`,
    [username, email, passwordHash, role],
  )

  console.log(`Compte créé ou déjà existant : ${email}`)
}

main()
  .then(() => pool.end())
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    void pool.end().finally(() => process.exit(1))
  })
