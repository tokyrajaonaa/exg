import { z } from 'zod'

export const stageSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).nullable().optional(),
  position: z.number().int().nonnegative().optional(),
  is_active: z.boolean().optional(),
})

export const phraseSchema = z.object({
  content: z.string().trim().min(1).max(5000),
  position: z.number().int().nonnegative().optional(),
})

export const reorderSchema = z.object({
  ids: z.array(z.string().uuid()).min(1),
})
