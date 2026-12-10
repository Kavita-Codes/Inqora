import crypto from 'crypto'
import { getRazorpay, getPublicKeyId } from '../config/razorpay.js'
import { getPlan } from '../config/plans.js'
import { Payment } from '../models/Payment.js'
import { activateMembership } from '../utils/membership.js'
import { serializePayment, toPublicUser } from '../utils/serializers.js'

export const createOrder = async (req, res, next) => {
  try {
    const { plan } = req.body || {}
    const planConfig = getPlan(plan)
    if (!planConfig) {
      return res.status(400).json({ message: 'Invalid plan selected.' })
    }

    const razorpay = getRazorpay()
    const order = await razorpay.orders.create({
      amount: planConfig.amount,
      currency: planConfig.currency,
      receipt: `inqora_${plan}_${Date.now()}`,
      notes: { plan, userId: req.user._id.toString() }
    })

    await Payment.create({
      userId: req.user._id,
      plan,
      amount: planConfig.amount,
      currency: planConfig.currency,
      razorpayOrderId: order.id,
      status: 'created'
    })

    res.status(201).json({
      orderId: order.id,
      amount: planConfig.amount,
      currency: planConfig.currency,
      plan,
      keyId: getPublicKeyId()
    })
  } catch (error) {
    next(error)
  }
}

export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {}
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Incomplete payment verification payload.' })
    }

    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id, userId: req.user._id })
    if (!payment) {
      return res.status(404).json({ message: 'Order not found.' })
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex')

    if (expectedSignature !== razorpay_signature) {
      payment.status = 'failed'
      await payment.save()
      return res.status(400).json({ message: 'Payment signature verification failed.' })
    }

    payment.status = 'paid'
    payment.razorpayPaymentId = razorpay_payment_id
    payment.razorpaySignature = razorpay_signature
    await payment.save()

    const user = await activateMembership(req.user, payment.plan)

    res.json({ success: true, user: toPublicUser(user) })
  } catch (error) {
    next(error)
  }
}

export const history = async (req, res, next) => {
  try {
    const payments = await Payment.find({ userId: req.user._id }).sort({ createdAt: -1 })
    res.json({ payments: payments.map(serializePayment) })
  } catch (error) {
    next(error)
  }
}
