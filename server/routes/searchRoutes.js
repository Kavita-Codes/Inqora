import { Router } from 'express'
import { search, trending } from '../controllers/searchController.js'
import { optionalAuth } from '../middleware/authMiddleware.js'

const router = Router()

router.get('/trending', trending)
router.get('/', optionalAuth, search)

export default router
