import { FREE_DAILY_LIMIT, getPlan } from '../config/plans.js'

const DAY_MS = 24 * 60 * 60 * 1000

const isSameDay = (first, second) => {
  const a = new Date(first)
  const b = new Date(second)
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export const isMembershipActive = (membership) =>
  Boolean(membership && membership.plan !== 'free' && membership.status === 'active')

export const syncMembershipExpiry = async (user) => {
  const membership = user.membership
  if (!membership || membership.plan === 'free') return user
  if (membership.status === 'active' && membership.endDate && membership.endDate < new Date()) {
    user.membership.status = 'expired'
    await user.save()
  }
  return user
}

export const computeUsage = (user) => {
  const membership = user?.membership
  if (isMembershipActive(membership)) {
    return { plan: membership.plan, unlimited: true, limit: null, used: 0, remaining: null }
  }
  const usedToday =
    user?.lastSearchDate && isSameDay(user.lastSearchDate, new Date()) ? user.dailySearchCount || 0 : 0
  return {
    plan: 'free',
    unlimited: false,
    limit: FREE_DAILY_LIMIT,
    used: usedToday,
    remaining: Math.max(0, FREE_DAILY_LIMIT - usedToday)
  }
}

export const registerSearchUsage = async (user) => {
  const now = new Date()

  if (isMembershipActive(user.membership)) {
    user.dailySearchCount = 0
    user.lastSearchDate = now
    await user.save()
    return user
  }

  const sameDay = user.lastSearchDate && isSameDay(user.lastSearchDate, now)
  user.dailySearchCount = sameDay ? (user.dailySearchCount || 0) + 1 : 1
  user.lastSearchDate = now
  await user.save()
  return user
}

export const activateMembership = async (user, planId) => {
  const plan = getPlan(planId)
  if (!plan) throw Object.assign(new Error('Invalid plan selected.'), { status: 400 })

  const now = new Date()
  const currentEnd = user.membership?.endDate ? new Date(user.membership.endDate) : null
  const extending = Boolean(currentEnd && currentEnd > now)
  const base = extending ? currentEnd : now
  const endDate = new Date(base.getTime() + plan.days * DAY_MS)

  user.membership = {
    plan: planId,
    status: 'active',
    startDate: extending ? user.membership.startDate : now,
    endDate
  }
  await user.save()
  return user
}
