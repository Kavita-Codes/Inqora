import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'
import { toPublicUser } from '../utils/serializers.js'
import { computeUsage, syncMembershipExpiry } from '../utils/membership.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8

const signToken = (user) =>
  jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d'
  })

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {}

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Full name is required.' })
    }
    if (!email || !EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ message: 'A valid email address is required.' })
    }
    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({ message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const existing = await User.findOne({ email: normalizedEmail })
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      membership: { plan: 'free', status: 'active', startDate: null, endDate: null }
    })

    res.status(201).json({ token: signToken(user), user: toPublicUser(user) })
  } catch (error) {
    next(error)
  }
}

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {}
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() })
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash)
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    await syncMembershipExpiry(user)
    res.json({ token: signToken(user), user: toPublicUser(user) })
  } catch (error) {
    next(error)
  }
}

export const me = async (req, res, next) => {
  try {
    const user = await syncMembershipExpiry(req.user)
    res.json({ user: toPublicUser(user), usage: computeUsage(user) })
  } catch (error) {
    next(error)
  }
}
