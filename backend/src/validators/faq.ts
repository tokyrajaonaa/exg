import { z } from 'zod'

export const categorySchema = z.object({
  name: z.string().trim().min(1).max(150),
  position: z.number().int().nonnegative().optional(),
})

export const questionSchema = z.object({
  category_id: z.string().uuid().nullable().optional(),
  question: z.string().trim().min(1).max(2000),
  position: z.number().int().nonnegative().optional(),
})

export const answerSchema = z.object({
  answer: z.string().trim().min(1).max(5000),
  position: z.number().int().nonnegative().optional(),
})
