import Razorpay from 'razorpay'

let instance = null

export const getRazorpay = () => {
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keyId || !keySecret) {
    throw Object.assign(
      new Error('Razorpay credentials are not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to server/.env.'),
      { status: 503 }
    )
  }
  if (!instance) instance = new Razorpay({ key_id: keyId, key_secret: keySecret })
  return instance
}

export const getPublicKeyId = () => process.env.RAZORPAY_KEY_ID
