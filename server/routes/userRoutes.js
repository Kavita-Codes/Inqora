import { Router } from 'express'
import { addSaved, deleteHistory, deleteSaved, getHistory, getSaved } from '../controllers/userController.js'
import { requireAuth } from '../middleware/authMiddleware.js'

const router = Router()

router.use(requireAuth)

router.get('/history', getHistory)
router.delete('/history/:id', deleteHistory)

router.get('/saved', getSaved)
router.post('/saved', addSaved)
router.delete('/saved/:id', deleteSaved)

export default router
