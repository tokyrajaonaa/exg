import type { NextFunction, Request, Response } from 'express'
import { pool } from '../database/pool'
import { answerSchema, categorySchema, questionSchema } from '../validators/faq'

const idParam = (request: Request) => request.params.id
const userId = (request: Request) => request.auth!.sub

export async function getCategories(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await pool.query(
      'SELECT id, name, position, created_at, updated_at FROM faq_categories WHERE user_id=$1 ORDER BY position, name',
      [userId(request)],
    )
    response.json({ categories: result.rows })
  } catch (error) { next(error) }
}

export async function createCategory(request: Request, response: Response, next: NextFunction) {
  const parsed = categorySchema.safeParse(request.body)
  if (!parsed.success) { response.status(400).json({ error: 'Données invalides', details: parsed.error.flatten() }); return }
  try {
    const result = await pool.query(
      `INSERT INTO faq_categories(user_id,name,position)
       VALUES($1,$2,$3)
       RETURNING id,name,position,created_at,updated_at`,
      [userId(request), parsed.data.name, parsed.data.position ?? 0],
    )
    response.status(201).json({ category: result.rows[0] })
  } catch (error) { next(error) }
}

export async function updateCategory(request: Request, response: Response, next: NextFunction) {
  const parsed = categorySchema.safeParse(request.body)
  if (!parsed.success) { response.status(400).json({ error: 'Données invalides', details: parsed.error.flatten() }); return }
  try {
    const result = await pool.query(
      `UPDATE faq_categories SET name=$1, position=$2, updated_at=NOW()
       WHERE id=$3 AND user_id=$4
       RETURNING id,name,position,created_at,updated_at`,
      [parsed.data.name, parsed.data.position ?? 0, idParam(request), userId(request)],
    )
    if (!result.rowCount) { response.status(404).json({ error: 'Catégorie introuvable' }); return }
    response.json({ category: result.rows[0] })
  } catch (error) { next(error) }
}

export async function deleteCategory(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await pool.query(
      'DELETE FROM faq_categories WHERE id=$1 AND user_id=$2',
      [idParam(request), userId(request)],
    )
    if (!result.rowCount) { response.status(404).json({ error: 'Catégorie introuvable' }); return }
    response.status(204).send()
  } catch (error) { next(error) }
}

export async function getQuestions(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await pool.query(
      `SELECT q.id,q.category_id,q.question,q.position,q.created_at,q.updated_at,
              c.name AS category_name,
              COALESCE(json_agg(json_build_object(
                'id',a.id,'answer',a.answer,'position',a.position,
                'created_at',a.created_at,'updated_at',a.updated_at
              ) ORDER BY a.position,a.created_at) FILTER (WHERE a.id IS NOT NULL),'[]') AS answers
       FROM faq_questions q
       LEFT JOIN faq_categories c ON c.id=q.category_id AND c.user_id=q.user_id
       LEFT JOIN faq_answers a ON a.question_id=q.id AND a.user_id=q.user_id
       WHERE q.user_id=$1
       GROUP BY q.id,c.name
       ORDER BY q.position,q.created_at`,
      [userId(request)],
    )
    response.json({ questions: result.rows })
  } catch (error) { next(error) }
}

export async function createQuestion(request: Request, response: Response, next: NextFunction) {
  const parsed = questionSchema.safeParse(request.body)
  if (!parsed.success) { response.status(400).json({ error: 'Données invalides', details: parsed.error.flatten() }); return }
  try {
    if (parsed.data.category_id) {
      const category = await pool.query(
        'SELECT 1 FROM faq_categories WHERE id=$1 AND user_id=$2',
        [parsed.data.category_id, userId(request)],
      )
      if (!category.rowCount) { response.status(400).json({ error: 'Catégorie invalide' }); return }
    }
    const result = await pool.query(
      `INSERT INTO faq_questions(user_id,category_id,question,position)
       VALUES($1,$2,$3,$4)
       RETURNING id,category_id,question,position,created_at,updated_at`,
      [userId(request), parsed.data.category_id ?? null, parsed.data.question, parsed.data.position ?? 0],
    )
    response.status(201).json({ question: { ...result.rows[0], answers: [], category_name: null } })
  } catch (error) { next(error) }
}

export async function updateQuestion(request: Request, response: Response, next: NextFunction) {
  const parsed = questionSchema.safeParse(request.body)
  if (!parsed.success) { response.status(400).json({ error: 'Données invalides', details: parsed.error.flatten() }); return }
  try {
    if (parsed.data.category_id) {
      const category = await pool.query('SELECT 1 FROM faq_categories WHERE id=$1 AND user_id=$2',
        [parsed.data.category_id, userId(request)])
      if (!category.rowCount) { response.status(400).json({ error: 'Catégorie invalide' }); return }
    }
    const result = await pool.query(
      `UPDATE faq_questions SET category_id=$1,question=$2,position=$3,updated_at=NOW()
       WHERE id=$4 AND user_id=$5
       RETURNING id,category_id,question,position,created_at,updated_at`,
      [parsed.data.category_id ?? null, parsed.data.question, parsed.data.position ?? 0, idParam(request), userId(request)],
    )
    if (!result.rowCount) { response.status(404).json({ error: 'Question introuvable' }); return }
    response.json({ question: result.rows[0] })
  } catch (error) { next(error) }
}

export async function deleteQuestion(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await pool.query('DELETE FROM faq_questions WHERE id=$1 AND user_id=$2',
      [idParam(request), userId(request)])
    if (!result.rowCount) { response.status(404).json({ error: 'Question introuvable' }); return }
    response.status(204).send()
  } catch (error) { next(error) }
}

export async function createAnswer(request: Request, response: Response, next: NextFunction) {
  const parsed = answerSchema.safeParse(request.body)
  if (!parsed.success) { response.status(400).json({ error: 'Données invalides', details: parsed.error.flatten() }); return }
  try {
    const question = await pool.query('SELECT 1 FROM faq_questions WHERE id=$1 AND user_id=$2',
      [idParam(request), userId(request)])
    if (!question.rowCount) { response.status(404).json({ error: 'Question introuvable' }); return }
    const result = await pool.query(
      `INSERT INTO faq_answers(user_id,question_id,answer,position)
       VALUES($1,$2,$3,$4)
       RETURNING id,answer,position,created_at,updated_at`,
      [userId(request), idParam(request), parsed.data.answer, parsed.data.position ?? 0],
    )
    response.status(201).json({ answer: result.rows[0] })
  } catch (error) { next(error) }
}

export async function updateAnswer(request: Request, response: Response, next: NextFunction) {
  const parsed = answerSchema.safeParse(request.body)
  if (!parsed.success) { response.status(400).json({ error: 'Données invalides', details: parsed.error.flatten() }); return }
  try {
    const result = await pool.query(
      `UPDATE faq_answers SET answer=$1,position=$2,updated_at=NOW()
       WHERE id=$3 AND user_id=$4
       RETURNING id,answer,position,created_at,updated_at`,
      [parsed.data.answer, parsed.data.position ?? 0, idParam(request), userId(request)],
    )
    if (!result.rowCount) { response.status(404).json({ error: 'Réponse introuvable' }); return }
    response.json({ answer: result.rows[0] })
  } catch (error) { next(error) }
}

export async function deleteAnswer(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await pool.query('DELETE FROM faq_answers WHERE id=$1 AND user_id=$2',
      [idParam(request), userId(request)])
    if (!result.rowCount) { response.status(404).json({ error: 'Réponse introuvable' }); return }
    response.status(204).send()
  } catch (error) { next(error) }
}
