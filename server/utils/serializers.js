export const toPublicUser = (user) => {
  if (!user) return null
  const membership = user.membership || {}
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    membership: {
      plan: membership.plan || 'free',
      status: membership.status || 'active',
      startDate: membership.startDate || null,
      endDate: membership.endDate || null
    },
    dailySearchCount: user.dailySearchCount || 0,
    lastSearchDate: user.lastSearchDate || null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  }
}

export const serializeHistory = (item) => ({
  id: item._id.toString(),
  query: item.query,
  sourceFilter: item.sourceFilter,
  resultCount: item.resultCount,
  createdAt: item.createdAt
})

export const serializeSaved = (item) => ({
  id: item._id.toString(),
  kind: item.kind,
  title: item.title,
  url: item.url,
  snippet: item.snippet,
  source: item.source,
  query: item.query,
  createdAt: item.createdAt
})

export const serializePayment = (payment) => ({
  id: payment._id.toString(),
  plan: payment.plan,
  amount: payment.amount,
  currency: payment.currency,
  razorpayOrderId: payment.razorpayOrderId,
  razorpayPaymentId: payment.razorpayPaymentId,
  status: payment.status,
  createdAt: payment.createdAt
})
