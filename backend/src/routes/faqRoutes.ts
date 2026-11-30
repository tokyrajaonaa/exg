import { Router } from 'express'
import { requireAuth } from '../middleware/auth'
import {
  getCategories, createCategory, updateCategory, deleteCategory,
  getQuestions, createQuestion, updateQuestion, deleteQuestion,
  createAnswer, updateAnswer, deleteAnswer,
} from '../controllers/faqController'

export const faqRoutes = Router()
faqRoutes.use(requireAuth)

faqRoutes.get('/categories', getCategories)
faqRoutes.post('/categories', createCategory)
faqRoutes.put('/categories/:id', updateCategory)
faqRoutes.delete('/categories/:id', deleteCategory)

faqRoutes.get('/questions', getQuestions)
faqRoutes.post('/questions', createQuestion)
faqRoutes.put('/questions/:id', updateQuestion)
faqRoutes.delete('/questions/:id', deleteQuestion)
faqRoutes.post('/questions/:id/answers', createAnswer)

faqRoutes.put('/answers/:id', updateAnswer)
faqRoutes.delete('/answers/:id', deleteAnswer)
