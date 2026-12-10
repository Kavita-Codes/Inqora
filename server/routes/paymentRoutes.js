import { Router } from 'express'
import { createOrder, history, verifyPayment } from '../controllers/paymentController.js'
import { requireAuth } from '../middleware/authMiddleware.js'

const router = Router()

router.use(requireAuth)

router.get('/history', history)
router.post('/create-order', createOrder)
router.post('/verify', verifyPayment)

export default router
