import { SearchHistory } from '../models/SearchHistory.js'
import { aggregateSearch } from '../utils/searchAggregator.js'
import { isSupportedSource } from '../utils/sourceProviders.js'
import { computeUsage, registerSearchUsage, syncMembershipExpiry } from '../utils/membership.js'

const GUEST_USAGE = { plan: 'free', unlimited: false, limit: 10, used: 0, remaining: 10 }

const TRENDING_QUERIES = [
  'EU AI Act compliance benchmarks',
  'PostgreSQL 17 vector indexing',
  'Solid-state battery supply chain 2026',
  'Climate risk disclosure frameworks',
  'Open-weight model licensing terms',
  'Edge inference latency benchmarks'
]

export const search = async (req, res, next) => {
  try {
    const query = (req.query.q || '').toString().trim()
    const requestedSource = (req.query.source || 'All').toString()
    const source = isSupportedSource(requestedSource) ? requestedSource : 'All'

    if (!query) {
      return res.status(400).json({ message: 'A search query is required.' })
    }

    let user = req.user
    if (user) {
      user = await syncMembershipExpiry(user)
      const usage = computeUsage(user)
      if (!usage.unlimited && usage.remaining <= 0) {
        return res
          .status(429)
          .json({ message: 'Daily free search limit reached. Upgrade to Inqora Pro for unlimited multisearch.' })
      }
    }

    const { results, counts, images, tookMs } = await aggregateSearch(query, source)

    let usage = GUEST_USAGE
    if (user) {
      const updated = await registerSearchUsage(user)
      usage = computeUsage(updated)

      await SearchHistory.deleteMany({ userId: user._id, query, sourceFilter: source })
      await SearchHistory.create({
        userId: user._id,
        query,
        sourceFilter: source,
        resultCount: results.length
      })
    }

    res.json({ query, source, results, counts, images, tookMs, usage })
  } catch (error) {
    next(error)
  }
}

export const trending = (req, res) => {
  res.json({ queries: TRENDING_QUERIES })
}
