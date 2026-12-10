import axios from 'axios'
import { FREE_DAILY_LIMIT, getPlan } from '../constants/plans'
import { addDays, isSameDay } from '../lib/format'
import {
  SEED_HISTORY,
  SEED_PAYMENTS,
  SEED_SAVED,
  TRENDING_QUERIES,
  countBySource,
  generateResults
} from './mockData'

const USE_MOCK =
  import.meta.env.VITE_USE_MOCK_API === 'true' ||
  (!import.meta.env.VITE_USE_MOCK_API && !import.meta.env.PROD)

const STORAGE_KEYS = {
  session: 'inqora.session',
  users: 'inqora.users',
  history: 'inqora.history',
  saved: 'inqora.saved',
  payments: 'inqora.payments'
}

const delay = (ms = 420) => new Promise((resolve) => setTimeout(resolve, ms))

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const write = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value))
}

const uid = (prefix = 'id') => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

const ApiError = (message, status = 400) => {
  const error = new Error(message)
  error.status = status
  return error
}

const seedStore = () => {
  if (!localStorage.getItem(STORAGE_KEYS.history)) write(STORAGE_KEYS.history, [])
  if (!localStorage.getItem(STORAGE_KEYS.saved)) write(STORAGE_KEYS.saved, [])
  if (!localStorage.getItem(STORAGE_KEYS.payments)) write(STORAGE_KEYS.payments, [])
  if (!localStorage.getItem(STORAGE_KEYS.users)) write(STORAGE_KEYS.users, {})
}

seedStore()

const buildSeedForUser = (userId) => {
  const history = read(STORAGE_KEYS.history, [])
  if (!history.some((item) => item.userId === userId)) {
    SEED_HISTORY.forEach((item) => {
      history.push({
        id: uid('hist'),
        userId,
        query: item.query,
        sourceFilter: item.sourceFilter,
        resultCount: item.resultCount,
        createdAt: new Date(Date.now() - item.hoursAgo * 3600 * 1000).toISOString()
      })
    })
    write(STORAGE_KEYS.history, history)
  }

  const saved = read(STORAGE_KEYS.saved, [])
  if (!saved.some((item) => item.userId === userId)) {
    SEED_SAVED.forEach((item) => {
      saved.push({
        id: uid('save'),
        userId,
        kind: item.kind,
        title: item.title,
        url: item.url,
        snippet: item.snippet,
        source: item.source,
        query: item.query,
        createdAt: new Date(Date.now() - item.daysAgo * 86400 * 1000).toISOString()
      })
    })
    write(STORAGE_KEYS.saved, saved)
  }

  const payments = read(STORAGE_KEYS.payments, [])
  if (!payments.some((item) => item.userId === userId)) {
    SEED_PAYMENTS.forEach((item) => {
      const created = new Date()
      created.setMonth(created.getMonth() - item.monthsAgo)
      payments.push({
        id: uid('pay'),
        userId,
        plan: item.plan,
        amount: item.amount,
        currency: 'INR',
        razorpayOrderId: item.orderId,
        razorpayPaymentId: item.paymentId,
        razorpaySignature: 'mock_signature',
        status: item.status,
        createdAt: created.toISOString()
      })
    })
    write(STORAGE_KEYS.payments, payments)
  }
}

const normalizeMembership = (user) => {
  const membership = user.membership || { plan: 'free', status: 'active', startDate: null, endDate: null }
  if (membership.plan !== 'free' && membership.endDate && new Date(membership.endDate) < new Date()) {
    return { ...user, membership: { ...membership, status: 'expired' } }
  }
  return user
}

const publicUser = (user) => {
  if (!user) return null
  const normalized = normalizeMembership(user)
  const { password, ...rest } = normalized
  return rest
}

const persistUser = (user) => {
  const users = read(STORAGE_KEYS.users, {})
  users[user.id] = user
  write(STORAGE_KEYS.users, users)
  return user
}

const currentUser = () => {
  const session = read(STORAGE_KEYS.session, null)
  if (!session?.userId) return null
  const users = read(STORAGE_KEYS.users, {})
  return users[session.userId] || null
}

const computeUsage = (user) => {
  const membership = user?.membership || { plan: 'free', status: 'active' }
  const isPro = membership.plan !== 'free' && membership.status === 'active'
  if (isPro) {
    return { plan: membership.plan, unlimited: true, limit: null, used: 0, remaining: null }
  }
  const used = user && user.lastSearchDate && isSameDay(user.lastSearchDate, new Date()) ? user.dailySearchCount || 0 : 0
  return {
    plan: 'free',
    unlimited: false,
    limit: FREE_DAILY_LIMIT,
    used,
    remaining: Math.max(0, FREE_DAILY_LIMIT - used)
  }
}

const ensureQuota = (user) => {
  const usage = computeUsage(user)
  if (!usage.unlimited && usage.remaining <= 0) {
    throw ApiError('Daily free search limit reached. Upgrade to Inqora Pro for unlimited multisearch.', 429)
  }
  return usage
}

const registerSearch = (user) => {
  if (!user) return null
  const today = new Date()
  const isPro = user.membership?.plan !== 'free' && user.membership?.status === 'active'
  const sameDay = user.lastSearchDate && isSameDay(user.lastSearchDate, today)
  const next = {
    ...user,
    dailySearchCount: isPro ? 0 : sameDay ? (user.dailySearchCount || 0) + 1 : 1,
    lastSearchDate: today.toISOString()
  }
  return persistUser(next)
}

// ---------------------------------------------------------------------------
// Mock implementation
// ---------------------------------------------------------------------------

const mockApi = {
  async register({ name, email, password }) {
    await delay()
    const users = read(STORAGE_KEYS.users, {})
    const exists = Object.values(users).some((user) => user.email.toLowerCase() === email.toLowerCase())
    if (exists) throw ApiError('An account with this email already exists.', 409)

    const user = {
      id: uid('usr'),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      membership: { plan: 'free', status: 'active', startDate: null, endDate: null },
      dailySearchCount: 0,
      lastSearchDate: null,
      createdAt: new Date().toISOString()
    }
    persistUser(user)
    buildSeedForUser(user.id)
    write(STORAGE_KEYS.session, { userId: user.id, token: uid('jwt') })
    return { token: uid('jwt'), user: publicUser(user) }
  },

  async login({ email, password }) {
    await delay()
    const users = read(STORAGE_KEYS.users, {})
    const user = Object.values(users).find((item) => item.email.toLowerCase() === email.trim().toLowerCase())
    if (!user || user.password !== password) throw ApiError('Invalid email or password.', 401)
    buildSeedForUser(user.id)
    write(STORAGE_KEYS.session, { userId: user.id, token: uid('jwt') })
    return { token: uid('jwt'), user: publicUser(user) }
  },

  async me() {
    await delay(220)
    const user = currentUser()
    if (!user) throw ApiError('Not authenticated.', 401)
    return { user: publicUser(user), usage: computeUsage(user) }
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.session)
  },

  async search({ q, source = 'All' }) {
    await delay(560)
    const user = currentUser()
    ensureQuota(user)
    const results = generateResults(q, source)
    const counts = countBySource(generateResults(q, 'All'))
    const updated = registerSearch(user)
    return {
      query: q,
      source,
      results,
      counts,
      tookMs: 380 + Math.round(Math.random() * 240),
      usage: computeUsage(updated)
    }
  },

  async trending() {
    await delay(160)
    return { queries: TRENDING_QUERIES }
  },

  async getHistory() {
    await delay()
    const user = currentUser()
    if (!user) return { history: [] }
    const history = read(STORAGE_KEYS.history, [])
      .filter((item) => item.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    return { history }
  },

  async deleteHistory(id) {
    await delay(260)
    const user = currentUser()
    if (!user) throw ApiError('Not authenticated.', 401)
    const history = read(STORAGE_KEYS.history, []).filter((item) => !(item.id === id && item.userId === user.id))
    write(STORAGE_KEYS.history, history)
    return { success: true }
  },

  async getSaved() {
    await delay()
    const user = currentUser()
    if (!user) return { saved: [] }
    const saved = read(STORAGE_KEYS.saved, [])
      .filter((item) => item.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    return { saved }
  },

  async addSaved(payload) {
    await delay(300)
    const user = currentUser()
    if (!user) throw ApiError('Sign in to save searches and results.', 401)
    const saved = read(STORAGE_KEYS.saved, [])
    const existing = saved.find(
      (item) => item.userId === user.id && ((payload.url && item.url === payload.url) || (!payload.url && item.query === payload.query))
    )
    if (existing) return { item: existing, alreadySaved: true }

    const item = {
      id: uid('save'),
      userId: user.id,
      kind: payload.kind || 'result',
      title: payload.title,
      url: payload.url || null,
      snippet: payload.snippet || null,
      source: payload.source || 'All',
      query: payload.query || payload.title,
      createdAt: new Date().toISOString()
    }
    saved.push(item)
    write(STORAGE_KEYS.saved, saved)
    return { item }
  },

  async deleteSaved(id) {
    await delay(260)
    const user = currentUser()
    if (!user) throw ApiError('Not authenticated.', 401)
    const saved = read(STORAGE_KEYS.saved, []).filter((item) => !(item.id === id && item.userId === user.id))
    write(STORAGE_KEYS.saved, saved)
    return { success: true }
  },

  async getPayments() {
    await delay()
    const user = currentUser()
    if (!user) return { payments: [] }
    const payments = read(STORAGE_KEYS.payments, [])
      .filter((item) => item.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    return { payments }
  },

  async createOrder({ plan }) {
    await delay(700)
    const user = currentUser()
    if (!user) throw ApiError('Sign in to purchase a membership.', 401)
    const planConfig = getPlan(plan)
    if (!planConfig) throw ApiError('Invalid plan selected.', 400)
    const orderId = `order_${uid('mock').toUpperCase().slice(0, 14)}`
    const payments = read(STORAGE_KEYS.payments, [])
    payments.push({
      id: uid('pay'),
      userId: user.id,
      plan,
      amount: planConfig.amountPaise,
      currency: 'INR',
      razorpayOrderId: orderId,
      razorpayPaymentId: null,
      razorpaySignature: null,
      status: 'created',
      createdAt: new Date().toISOString()
    })
    write(STORAGE_KEYS.payments, payments)
    return {
      orderId,
      amount: planConfig.amountPaise,
      currency: 'INR',
      plan,
      keyId: 'rzp_test_mock_key',
      mock: true
    }
  },

  async verifyPayment({ razorpay_order_id, razorpay_payment_id }) {
    await delay(900)
    const user = currentUser()
    if (!user) throw ApiError('Not authenticated.', 401)
    const payments = read(STORAGE_KEYS.payments, [])
    const record = payments.find((item) => item.razorpayOrderId === razorpay_order_id && item.userId === user.id)
    if (!record) throw ApiError('Order not found.', 404)

    record.status = 'paid'
    record.razorpayPaymentId = razorpay_payment_id || `pay_${uid('mock').toUpperCase().slice(0, 14)}`
    record.razorpaySignature = 'mock_signature_verified'
    write(STORAGE_KEYS.payments, payments)

    const planConfig = getPlan(record.plan)
    const start = new Date()
    const base = user.membership?.endDate && new Date(user.membership.endDate) > start ? new Date(user.membership.endDate) : start
    const end = addDays(base, planConfig.days)
    const updated = persistUser({
      ...user,
      membership: { plan: record.plan, status: 'active', startDate: start.toISOString(), endDate: end.toISOString() }
    })
    return { success: true, user: publicUser(updated) }
  }
}

// ---------------------------------------------------------------------------
// Live backend implementation (used once MONGO_URI / Razorpay are wired)
// ---------------------------------------------------------------------------

const http = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? 'https://inqora-hao6.onrender.com/api' : '/api')
})

http.interceptors.request.use((config) => {
  const session = read(STORAGE_KEYS.session, null)
  if (session?.token) config.headers.Authorization = `Bearer ${session.token}`
  return config
})

const unwrap = (promise) =>
  promise.then((response) => response.data).catch((error) => {
    const message = error.response?.data?.message || error.message || 'Request failed'
    throw ApiError(message, error.response?.status || 500)
  })

const liveApi = {
  async register(payload) {
    const data = await unwrap(http.post('/auth/register', payload))
    write(STORAGE_KEYS.session, { userId: data.user?.id || data.user?._id, token: data.token })
    return data
  },
  async login(payload) {
    const data = await unwrap(http.post('/auth/login', payload))
    write(STORAGE_KEYS.session, { userId: data.user?.id || data.user?._id, token: data.token })
    return data
  },
  me: () => unwrap(http.get('/auth/me')),
  logout() {
    localStorage.removeItem(STORAGE_KEYS.session)
  },
  search: (params) => unwrap(http.get('/search', { params })),
  trending: () => unwrap(http.get('/search/trending')),
  getHistory: () => unwrap(http.get('/user/history')),
  deleteHistory: (id) => unwrap(http.delete(`/user/history/${id}`)),
  getSaved: () => unwrap(http.get('/user/saved')),
  addSaved: (payload) => unwrap(http.post('/user/saved', payload)),
  deleteSaved: (id) => unwrap(http.delete(`/user/saved/${id}`)),
  getPayments: () => unwrap(http.get('/payments/history')),
  createOrder: (payload) => unwrap(http.post('/payments/create-order', payload)),
  verifyPayment: (payload) => unwrap(http.post('/payments/verify', payload))
}

export const api = USE_MOCK ? mockApi : liveApi
export const isMockApi = USE_MOCK
export { ApiError }
