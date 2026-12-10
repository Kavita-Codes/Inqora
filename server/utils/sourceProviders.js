import { isTavilyConfigured } from '../config/tavily.js'
import { tavilySearch } from './tavilyClient.js'

const RESULTS_PER_SOURCE = 6
const EM_DASH = String.fromCharCode(0x2014)

// ---------------------------------------------------------------------------
// Category configuration: each multisearch tab maps to a Tavily query strategy
// ---------------------------------------------------------------------------

const VIDEO_DOMAINS = [
  'youtube.com',
  'youtu.be',
  'vimeo.com',
  'ted.com',
  'dailymotion.com',
  'twitch.tv'
]

const RESEARCH_DOMAINS = [
  'arxiv.org',
  'nature.com',
  'ieee.org',
  'dl.acm.org',
  'link.springer.com',
  'sciencedirect.com',
  'pubmed.ncbi.nlm.nih.gov',
  'jstor.org',
  'researchgate.net',
  'openreview.net',
  'semanticscholar.org'
]

const GIF_DOMAINS = ['giphy.com', 'tenor.com', 'gifer.com', 'imgur.com']

const CATEGORY_PLAN = {
  Web: { topic: 'general', searchDepth: 'advanced', includeImages: true },
  News: { topic: 'news', searchDepth: 'basic', days: 60 },
  Videos: { topic: 'general', searchDepth: 'basic', includeDomains: VIDEO_DOMAINS, includeImages: true },
  Research: { topic: 'general', searchDepth: 'advanced', includeDomains: RESEARCH_DOMAINS },
  // Extra web pass biased towards documents, so the PDF filter has something to show.
  PDFs: { topic: 'general', searchDepth: 'basic', querySuffix: 'pdf', resultSource: 'Web' },
  // GIF hosts are indexed like any other page; images returned from them are animated.
  GIFs: {
    topic: 'general',
    searchDepth: 'basic',
    includeDomains: GIF_DOMAINS,
    includeImages: true,
    imagesOnly: true,
    imageKind: 'gif'
  }
}

const WIDEN_QUERY = {
  Videos: 'video',
  Research: 'research paper study',
  PDFs: 'document'
}

const AUTHORITATIVE_DOMAINS = new Set([
  'eur-lex.europa.eu',
  'europa.eu',
  'nist.gov',
  'iso.org',
  'oecd.org',
  'ieee.org',
  'who.int',
  'un.org',
  'gov.uk'
])

const ACADEMIC_DOMAINS = new Set(RESEARCH_DOMAINS)

const SOURCE_MIX = {
  All: ['Web', 'News', 'Videos', 'Research', 'PDFs', 'GIFs'],
  Web: ['Web'],
  Images: ['Web'],
  GIFs: ['GIFs'],
  PDFs: ['PDFs'],
  News: ['News'],
  Videos: ['Videos'],
  Research: ['Research']
}

const hashString = (value) => {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

const domainOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return 'web'
  }
}

const fileTypeFor = (url) => {
  try {
    return /\.pdf$/i.test(new URL(url).pathname) ? 'pdf' : null
  } catch {
    return null
  }
}

const authorityFor = (domain) => {
  if (AUTHORITATIVE_DOMAINS.has(domain)) return 'high'
  if (ACADEMIC_DOMAINS.has(domain)) return 'medium'
  return 'standard'
}

const safeImageUrl = (value) => {
  if (typeof value !== 'string') return ''
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : ''
  } catch {
    return ''
  }
}

const imageKindFor = (url, override) => {
  if (override) return override
  return /\.gif(?:$|[?#])/i.test(url) ? 'gif' : 'image'
}

const mapTavilyImage = (item, index, query, source, kindOverride) => {
  const url = safeImageUrl(typeof item === 'string' ? item : item?.url)
  if (!url) return null

  return {
    id: `image-${source}-${index}-${hashString(url) % 100000}`,
    url,
    description: item && typeof item === 'object' && item.description
      ? String(item.description).replaceAll(EM_DASH, ',')
      : `${query} image`,
    kind: imageKindFor(url, kindOverride),
    source
  }
}

const youtubeThumbnailFor = (url) => {
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '')
    let videoId = ''

    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] || ''
    } else if (host === 'youtube.com' || host.endsWith('.youtube.com')) {
      videoId = parsed.searchParams.get('v') || parsed.pathname.match(/\/(?:embed|shorts|live)\/([^/]+)/)?.[1] || ''
    }

    return /^[A-Za-z0-9_-]{11}$/.test(videoId) ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : ''
  } catch {
    return ''
  }
}

const normalizeSearchText = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

const relevanceFor = (item, query) => {
  const normalizedQuery = normalizeSearchText(query)
  const queryTokens = [...new Set(normalizedQuery.split(/\s+/).filter(Boolean))]
  const title = normalizeSearchText(item.title)
  const content = normalizeSearchText(item.content)
  const searchableText = `${title} ${content}`
  const matchedTokens = queryTokens.filter((token) => searchableText.split(/\s+/).includes(token))
  const coverage = queryTokens.length ? matchedTokens.length / queryTokens.length : 0
  const phraseMatch = normalizedQuery && title.includes(normalizedQuery) ? 1 : normalizedQuery && content.includes(normalizedQuery) ? 0.6 : 0
  const tavilyScore = Math.min(1, Math.max(0, Number(item.score) || 0))

  return Math.round((tavilyScore * 0.65 + coverage * 0.25 + phraseMatch * 0.1) * 100)
}

const mapTavilyResult = (item, source, index, query) => {
  const url = item.url || ''
  const domain = domainOf(url)
  const published = item.published_date ? new Date(item.published_date) : null
  const title = (item.title || domain || url).trim().replaceAll(EM_DASH, ':')
  const snippet = (item.content || '').trim().replaceAll(EM_DASH, ',')
  const itemImages = Array.isArray(item.images)
    ? item.images.map((image, imageIndex) => mapTavilyImage(image, imageIndex, query, source)).filter(Boolean)
    : []

  return {
    id: `${source}-${index}-${hashString(url || item.title || String(index)) % 100000}`,
    source,
    domain,
    title,
    snippet,
    url,
    fileType: fileTypeFor(url),
    publishedAt: published && !Number.isNaN(published.getTime()) ? published.toISOString() : null,
    authority: authorityFor(domain),
    relevance: relevanceFor(item, query),
    duration: null,
    thumbnailUrl: itemImages[0]?.url || youtubeThumbnailFor(url)
  }
}

const broadCaseStudyIntent = (query) => {
  const words = normalizeSearchText(query).split(/\s+/).filter(Boolean)
  const hasCaseStudy = words.includes('case') && (words.includes('study') || words.includes('studies'))
  return hasCaseStudy && words.every((word) => ['a', 'an', 'the', 'of', 'what', 'is', 'case', 'study', 'studies'].includes(word))
}

const contextualizeQuery = (query, source) => {
  if (!broadCaseStudyIntent(query)) return query

  const context = {
    Web: 'real-world examples company projects implementation',
    News: 'company project deployment outcomes',
    Videos: 'real-world project walkthrough',
    Research: 'applied research case study'
  }
  return `${query} ${context[source] || ''}`.trim()
}

const queryTavily = async (query, plan, source, relevanceQuery = query) => {
  const searchQuery = plan.querySuffix ? `${query} ${plan.querySuffix}`.trim() : query
  const response = await tavilySearch({
    query: contextualizeQuery(searchQuery, source),
    topic: plan.topic,
    searchDepth: plan.searchDepth,
    maxResults: RESULTS_PER_SOURCE,
    includeDomains: plan.includeDomains,
    days: plan.days,
    includeImages: Boolean(plan.includeImages),
    includeImageDescriptions: Boolean(plan.includeImages)
  })

  const label = plan.resultSource || source

  return {
    results: plan.imagesOnly
      ? []
      : response.results.map((item, index) => mapTavilyResult(item, label, index, relevanceQuery)),
    images: response.images
      .map((item, index) => mapTavilyImage(item, index, relevanceQuery, source, plan.imageKind))
      .filter(Boolean)
  }
}

/**
 * Fetch results for a single category. Uses Tavily when configured; otherwise falls
 * back to the built-in synthetic generator so the workspace still works offline.
 */
export const fetchSourceResults = async (query, source) => {
  const plan = CATEGORY_PLAN[source]

  if (!isTavilyConfigured() || !plan) {
    return { results: generateSourceResults(query, source, RESULTS_PER_SOURCE), images: [] }
  }

  let response = await queryTavily(query, plan, source)

  // Domain-restricted and document-biased categories can come back empty for niche
  // queries, widen the search so the tab still surfaces relevant material.
  if (response.results.length === 0 && (plan.includeDomains || plan.querySuffix)) {
    const widened = `${query} ${WIDEN_QUERY[source] || ''}`.trim()
    response = await queryTavily(widened, { ...plan, includeDomains: undefined }, source, query)
  }

  return response
}

export const countBySource = (results) =>
  results.reduce((acc, item) => {
    acc[item.source] = (acc[item.source] || 0) + 1
    acc.All = (acc.All || 0) + 1
    return acc
  }, {})

export const sourcesFor = (source) => SOURCE_MIX[source] || SOURCE_MIX.All

export const isSupportedSource = (source) => Boolean(SOURCE_MIX[source])

// ---------------------------------------------------------------------------
// Synthetic fallback generator (used only when Tavily is unavailable)
// ---------------------------------------------------------------------------

const DOMAINS = {
  Web: ['aiact-observatory.org', 'stanford-crfm.edu', 'techpolicy.press', 'nist.gov', 'arxiv.org', 'oecd.org'],
  News: ['ft.com', 'reuters.com', 'techcrunch.com', 'theverge.com', 'bloomberg.com', 'wired.com'],
  Videos: ['youtube.com', 'vimeo.com', 'ted.com', 'developer.apple.com'],
  Research: ['eur-lex.europa.eu', 'cen.eu', 'nature.com', 'ieee.org', 'dl.acm.org', 'iso.org']
}

const TITLE_PATTERNS = {
  Web: [
    '{q}: A Practical Implementation Guide',
    'Understanding {q} in Production Systems',
    'The 2026 Landscape for {q}',
    '{q}: Benchmarks, Trade-offs & Real-World Notes'
  ],
  News: [
    'Regulators Publish New Guidance on {q}',
    '{q} Draws Record Investment as Adoption Accelerates',
    'Inside the Push to Standardize {q}',
    '{q}: What Changed This Quarter'
  ],
  Videos: [
    'Deep Dive: {q} Explained End to End',
    'Building with {q}: A Hands-On Walkthrough',
    'Panel Discussion: The Future of {q}',
    '{q} in 20 Minutes: Key Concepts'
  ],
  Research: [
    'Technical Specification for {q}: Conformity & Audit Standards',
    'Empirical Evaluation of {q} Across Regulated Domains',
    'Systematic Review of {q}: Metrics, Gaps & Open Problems',
    'Draft Standard on {q} Governance and Reporting'
  ]
}

const SNIPPET_PATTERNS = {
  Web: [
    'A structured overview of {q}, covering adoption patterns, common pitfalls, and the operational practices teams rely on when deploying at scale.',
    'Field notes from engineering and policy teams working on {q}, with comparisons across tooling, cost, and compliance considerations.'
  ],
  News: [
    'Reporting on {q} and the shifting regulatory picture, including timelines, stakeholder reactions, and what enterprises should prepare for next.',
    'A concise briefing on {q}, highlighting the latest developments and the implications for teams building regulated products.'
  ],
  Videos: [
    'A recorded session walking through {q} with live examples, covering the core concepts and how to apply them in day-to-day work.',
    'An expert-led discussion on {q}, addressing the trade-offs, tooling choices, and lessons learned from recent deployments.'
  ],
  Research: [
    'Formal guidance defining assessment procedures, documentation retention, and oversight requirements relevant to {q} before market deployment.',
    'Peer-reviewed analysis of {q} scoring multiple systems against transparency, robustness, and downstream-risk documentation criteria.'
  ]
}

const FALLBACK_AUTHORITIES = ['eur-lex.europa.eu', 'nist.gov', 'iso.org', 'oecd.org', 'ieee.org']

const pick = (list, seed, offset) => list[(seed + offset) % list.length]

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const buildFallbackResult = (query, source, index) => {
  const seed = hashString(`${query}-${source}-${index}`)
  const domain = pick(DOMAINS[source], seed, index)
  const titleTemplate = pick(TITLE_PATTERNS[source], seed, index)
  const snippetTemplate = pick(SNIPPET_PATTERNS[source], seed, index)
  const ageHours = (seed % 96) + index * 3 + 1
  const durationMinutes = 8 + (seed % 40)

  return {
    id: `${source}-${index}-${seed % 100000}`,
    source,
    domain,
    title: titleTemplate.replaceAll('{q}', query),
    snippet: snippetTemplate.replaceAll('{q}', query),
    url: `https://${domain}/${slugify(query).slice(0, 48) || 'index'}`,
    publishedAt: new Date(Date.now() - ageHours * 3600 * 1000).toISOString(),
    authority: FALLBACK_AUTHORITIES.includes(domain) ? 'high' : seed % 3 === 0 ? 'medium' : 'standard',
    relevance: 100 - index * 3 - (seed % 5),
    duration: source === 'Videos' ? `${durationMinutes}:${String(seed % 60).padStart(2, '0')}` : null
  }
}

export const generateSourceResults = (query, source, count) => {
  const results = []
  for (let i = 0; i < count; i += 1) {
    results.push(buildFallbackResult(query, source, i))
  }
  return results
}
