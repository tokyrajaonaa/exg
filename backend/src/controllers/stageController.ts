import type { NextFunction, Request, Response } from 'express'
import { pool } from '../database/pool'
import { phraseSchema, reorderSchema, stageSchema } from '../validators/stage'

const userId = (request: Request) => request.auth!.sub
const idParam = (request: Request) => request.params.id

export async function getStages(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await pool.query(
      `SELECT s.id,s.title,s.description,s.position,s.is_active,s.created_at,s.updated_at,
              COALESCE(json_agg(json_build_object(
                'id',p.id,'content',p.content,'position',p.position,
                'created_at',p.created_at,'updated_at',p.updated_at
              ) ORDER BY p.position,p.created_at) FILTER (WHERE p.id IS NOT NULL),'[]') AS phrases
       FROM conversation_stages s
       LEFT JOIN stage_phrases p ON p.stage_id=s.id AND p.user_id=s.user_id
       WHERE s.user_id=$1
       GROUP BY s.id
       ORDER BY s.position,s.created_at`,
      [userId(request)],
    )
    response.json({ stages: result.rows })
  } catch (error) { next(error) }
}

export async function createStage(request: Request, response: Response, next: NextFunction) {
  const parsed = stageSchema.safeParse(request.body)
  if (!parsed.success) { response.status(400).json({ error: 'Données invalides', details: parsed.error.flatten() }); return }
  try {
    const result = await pool.query(
      `INSERT INTO conversation_stages(user_id,title,description,position,is_active)
       VALUES($1,$2,$3,$4,$5)
       RETURNING id,title,description,position,is_active,created_at,updated_at`,
      [userId(request), parsed.data.title, parsed.data.description ?? null,
       parsed.data.position ?? 0, parsed.data.is_active ?? true],
    )
    response.status(201).json({ stage: { ...result.rows[0], phrases: [] } })
  } catch (error) { next(error) }
}

export async function updateStage(request: Request, response: Response, next: NextFunction) {
  const parsed = stageSchema.safeParse(request.body)
  if (!parsed.success) { response.status(400).json({ error: 'Données invalides', details: parsed.error.flatten() }); return }
  try {
    const result = await pool.query(
      `UPDATE conversation_stages
       SET title=$1,description=$2,position=$3,is_active=$4,updated_at=NOW()
       WHERE id=$5 AND user_id=$6
       RETURNING id,title,description,position,is_active,created_at,updated_at`,
      [parsed.data.title, parsed.data.description ?? null, parsed.data.position ?? 0,
       parsed.data.is_active ?? true, idParam(request), userId(request)],
    )
    if (!result.rowCount) { response.status(404).json({ error: 'Étape introuvable' }); return }
    response.json({ stage: result.rows[0] })
  } catch (error) { next(error) }
}

export async function deleteStage(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await pool.query(
      'DELETE FROM conversation_stages WHERE id=$1 AND user_id=$2',
      [idParam(request), userId(request)],
    )
    if (!result.rowCount) { response.status(404).json({ error: 'Étape introuvable' }); return }
    response.status(204).send()
  } catch (error) { next(error) }
}

export async function reorderStages(request: Request, response: Response, next: NextFunction) {
  const parsed = reorderSchema.safeParse(request.body)
  if (!parsed.success) { response.status(400).json({ error: 'Ordre invalide', details: parsed.error.flatten() }); return }
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    for (let position = 0; position < parsed.data.ids.length; position++) {
      await client.query(
        'UPDATE conversation_stages SET position=$1,updated_at=NOW() WHERE id=$2 AND user_id=$3',
        [position, parsed.data.ids[position], userId(request)],
      )
    }
    await client.query('COMMIT')
    response.json({ reordered: true })
  } catch (error) {
    await client.query('ROLLBACK')
    next(error)
  } finally {
    client.release()
  }
}

export async function createPhrase(request: Request, response: Response, next: NextFunction) {
  const parsed = phraseSchema.safeParse(request.body)
  if (!parsed.success) { response.status(400).json({ error: 'Données invalides', details: parsed.error.flatten() }); return }
  try {
    const stage = await pool.query('SELECT 1 FROM conversation_stages WHERE id=$1 AND user_id=$2',
      [idParam(request), userId(request)])
    if (!stage.rowCount) { response.status(404).json({ error: 'Étape introuvable' }); return }
    const result = await pool.query(
      `INSERT INTO stage_phrases(user_id,stage_id,content,position)
       VALUES($1,$2,$3,$4)
       RETURNING id,content,position,created_at,updated_at`,
      [userId(request), idParam(request), parsed.data.content, parsed.data.position ?? 0],
    )
    response.status(201).json({ phrase: result.rows[0] })
  } catch (error) { next(error) }
}

export async function updatePhrase(request: Request, response: Response, next: NextFunction) {
  const parsed = phraseSchema.safeParse(request.body)
  if (!parsed.success) { response.status(400).json({ error: 'Données invalides', details: parsed.error.flatten() }); return }
  try {
    const result = await pool.query(
      `UPDATE stage_phrases SET content=$1,position=$2,updated_at=NOW()
       WHERE id=$3 AND user_id=$4
       RETURNING id,content,position,created_at,updated_at`,
      [parsed.data.content, parsed.data.position ?? 0, idParam(request), userId(request)],
    )
    if (!result.rowCount) { response.status(404).json({ error: 'Phrase introuvable' }); return }
    response.json({ phrase: result.rows[0] })
  } catch (error) { next(error) }
}

export async function deletePhrase(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await pool.query(
      'DELETE FROM stage_phrases WHERE id=$1 AND user_id=$2',
      [idParam(request), userId(request)],
    )
    if (!result.rowCount) { response.status(404).json({ error: 'Phrase introuvable' }); return }
    response.status(204).send()
  } catch (error) { next(error) }
}

export async function reorderPhrases(request: Request, response: Response, next: NextFunction) {
  const parsed = reorderSchema.safeParse(request.body)
  if (!parsed.success) { response.status(400).json({ error: 'Ordre invalide', details: parsed.error.flatten() }); return }
  const client = await pool.connect()
  try {
    const stage = await client.query('SELECT 1 FROM conversation_stages WHERE id=$1 AND user_id=$2',
      [idParam(request), userId(request)])
    if (!stage.rowCount) { await client.query('ROLLBACK'); response.status(404).json({ error: 'Étape introuvable' }); return }
    await client.query('BEGIN')
    for (let position = 0; position < parsed.data.ids.length; position++) {
      await client.query(
        'UPDATE stage_phrases SET position=$1,updated_at=NOW() WHERE id=$2 AND stage_id=$3 AND user_id=$4',
        [position, parsed.data.ids[position], idParam(request), userId(request)],
      )
    }
    await client.query('COMMIT')
    response.json({ reordered: true })
  } catch (error) {
    await client.query('ROLLBACK')
    next(error)
  } finally {
    client.release()
  }
}
