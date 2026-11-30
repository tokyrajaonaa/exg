import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().trim().email('Email invalide').max(255),
  password: z.string().min(8, 'Mot de passe invalide').max(128),
})
