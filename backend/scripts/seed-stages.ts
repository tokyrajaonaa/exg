import { pool } from '../src/database/pool'

const stages = [
  ['Premier contact et accueil', 'Commencer une conversation de manière naturelle et respectueuse.'],
  ['Création du rapport et mise en confiance', 'Installer une ambiance détendue sans promettre ni forcer.'],
  ['Découverte des intérêts et préférences', 'Poser des questions ouvertes pour mieux comprendre la personne.'],
  ['Personnalisation de la conversation', 'Adapter les échanges aux envies exprimées par l’abonné.'],
  ['Transition vers une proposition', 'Passer à une proposition uniquement lorsque le contexte est approprié.'],
  ['Présentation d’une offre', 'Présenter clairement une option, ses limites et son contenu.'],
  ['Gestion des objections', 'Répondre calmement et laisser toujours le choix à l’abonné.'],
  ['Suivi et fidélisation', 'Entretenir une relation authentique et durable.'],
  ['Réactivation des conversations', 'Relancer avec légèreté sans insister ni être intrusif.'],
]

async function main() {
  const email = process.argv[2]
  if (!email) throw new Error('Usage: npm run seed-stages -- email@example.com')

  const user = await pool.query('SELECT id FROM users WHERE email=$1', [email.toLowerCase()])
  if (!user.rowCount) throw new Error('Utilisateur introuvable')

  const existing = await pool.query(
    'SELECT 1 FROM conversation_stages WHERE user_id=$1',
    [user.rows[0].id],
  )
  if (existing.rowCount) {
    console.log('Les étapes existent déjà pour cet utilisateur')
    return
  }

  for (let index = 0; index < stages.length; index++) {
    await pool.query(
      `INSERT INTO conversation_stages(user_id,title,description,position,is_active)
       VALUES($1,$2,$3,$4,true)`,
      [user.rows[0].id, stages[index][0], stages[index][1], index],
    )
  }
  console.log('9 étapes initiales créées')
}

main().then(() => pool.end()).catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  void pool.end().finally(() => process.exit(1))
})
