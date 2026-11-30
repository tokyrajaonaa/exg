import { describe, expect, it } from 'vitest'
import { answerSchema, categorySchema, questionSchema } from '../validators/faq'
import { phraseSchema, reorderSchema, stageSchema } from '../validators/stage'

describe('FAQ validators', () => {
  it('accepts a valid FAQ question', () => {
    expect(questionSchema.safeParse({
      question: 'Comment vas-tu ?',
      category_id: '41dc45b8-89ed-49f3-b150-67787ffbe850',
    }).success).toBe(true)
  })

  it('rejects empty category names', () => {
    expect(categorySchema.safeParse({ name: '  ' }).success).toBe(false)
  })

  it('accepts a valid FAQ answer', () => {
    expect(answerSchema.safeParse({ answer: 'Je vais bien, merci.' }).success).toBe(true)
  })
})

describe('Stage validators', () => {
  it('accepts a valid stage', () => {
    expect(stageSchema.safeParse({
      title: 'Premier contact',
      description: null,
      is_active: true,
    }).success).toBe(true)
  })

  it('rejects an empty phrase', () => {
    expect(phraseSchema.safeParse({ content: '' }).success).toBe(false)
  })

  it('accepts a UUID reorder list', () => {
    expect(reorderSchema.safeParse({
      ids: ['41dc45b8-89ed-49f3-b150-67787ffbe850'],
    }).success).toBe(true)
  })
})
