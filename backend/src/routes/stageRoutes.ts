import { Router } from 'express'
import { requireAuth } from '../middleware/auth'
import {
  getStages, createStage, updateStage, deleteStage, reorderStages,
  createPhrase, updatePhrase, deletePhrase, reorderPhrases,
} from '../controllers/stageController'

export const stageRoutes = Router()
stageRoutes.use(requireAuth)

stageRoutes.get('/', getStages)
stageRoutes.post('/', createStage)
stageRoutes.put('/:id', updateStage)
stageRoutes.delete('/:id', deleteStage)
stageRoutes.patch('/reorder', reorderStages)

stageRoutes.post('/:id/phrases', createPhrase)
stageRoutes.put('/phrases/:id', updatePhrase)
stageRoutes.delete('/phrases/:id', deletePhrase)
stageRoutes.patch('/:id/phrases/reorder', reorderPhrases)
