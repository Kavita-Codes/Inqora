import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'

const extractToken = (req) => {
  const header = req.headers.authorization || ''
  if (header.startsWith('Bearer ')) return header.slice(7).trim()
  return null
}

const resolveUser = async (token) => {
  if (!token) return null
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    return await User.findById(payload.sub)
  } catch {
    return null
  }
}

export const requireAuth = async (req, res, next) => {
  const user = await resolveUser(extractToken(req))
  if (!user) {
    return res.status(401).json({ message: 'Not authenticated. Please sign in again.' })
  }
  req.user = user
  next()
}

export const optionalAuth = async (req, res, next) => {
  req.user = await resolveUser(extractToken(req))
  next()
}
