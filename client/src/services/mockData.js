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

const AUTHORITIES = ['eur-lex.europa.eu', 'nist.gov', 'iso.org', 'oecd.org', 'ieee.org']

const hashString = (value) => {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

const pick = (list, seed, offset = 0) => list[(seed + offset) % list.length]

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const buildResult = (query, source, index) => {
  const seed = hashString(`${query}-${source}-${index}`)
  const domain = pick(DOMAINS[source], seed, index)
  const titleTemplate = pick(TITLE_PATTERNS[source], seed, index)
  const snippetTemplate = pick(SNIPPET_PATTERNS[source], seed, index)
  const ageHours = (seed % 96) + index * 3 + 1
  const publishedAt = new Date(Date.now() - ageHours * 3600 * 1000).toISOString()
  const durationMin = 8 + (seed % 40)
  const authority = AUTHORITIES.includes(domain) ? 'high' : seed % 3 === 0 ? 'medium' : 'standard'

  return {
    id: `${source}-${index}-${seed % 100000}`,
    source,
    domain,
    title: titleTemplate.replaceAll('{q}', query.trim()),
    snippet: snippetTemplate.replaceAll('{q}', query.trim()),
    url: `https://${domain}/${slugify(query).slice(0, 48) || 'index'}`,
    publishedAt,
    authority,
    relevance: 100 - index * 3 - (seed % 5),
    duration: source === 'Videos' ? `${durationMin}:${String(seed % 60).padStart(2, '0')}` : null
  }
}

const SOURCE_MIX = {
  All: ['Web', 'News', 'Videos', 'Research'],
  Web: ['Web'],
  News: ['News'],
  Videos: ['Videos'],
  Research: ['Research']
}

export const generateResults = (query, source = 'All') => {
  if (!query || !query.trim()) return []
  const mix = SOURCE_MIX[source] || SOURCE_MIX.All
  const perSource = source === 'All' ? 6 : 24
  const results = []

  mix.forEach((currentSource) => {
    for (let i = 0; i < perSource; i += 1) {
      results.push(buildResult(query, currentSource, i))
    }
  })

  return results.sort((a, b) => b.relevance - a.relevance)
}

export const countBySource = (results) =>
  results.reduce((acc, item) => {
    acc[item.source] = (acc[item.source] || 0) + 1
    acc.All = (acc.All || 0) + 1
    return acc
  }, {})

export const TRENDING_QUERIES = [
  'EU AI Act compliance benchmarks',
  'PostgreSQL 17 vector indexing',
  'Solid-state battery supply chain 2026',
  'Climate risk disclosure frameworks',
  'Open-weight model licensing terms',
  'Edge inference latency benchmarks'
]

export const SEED_HISTORY = [
  { query: 'EU AI Act compliance benchmarks', sourceFilter: 'All', resultCount: 48, hoursAgo: 0.2 },
  { query: 'PostgreSQL 17 vector indexing', sourceFilter: 'Web', resultCount: 24, hoursAgo: 6 },
  { query: 'Solid-state battery supply chain 2026', sourceFilter: 'News', resultCount: 30, hoursAgo: 20 },
  { query: 'Climate risk disclosure frameworks', sourceFilter: 'Research', resultCount: 18, hoursAgo: 42 },
  { query: 'Open-weight model licensing terms', sourceFilter: 'Videos', resultCount: 12, hoursAgo: 70 }
]

export const SEED_SAVED = [
  {
    kind: 'result',
    title: 'Regulation (EU) 2024/1689: Annex III High-Risk AI Evaluation Standards',
    url: 'https://eur-lex.europa.eu/regulation-eu-2024-1689-annex-iii',
    snippet:
      'Official harmonized technical benchmarks for conformity assessment, logging retention, and human oversight documentation required before market deployment across member states.',
    source: 'Research',
    query: 'EU AI Act compliance benchmarks',
    daysAgo: 1
  },
  {
    kind: 'query',
    title: 'PostgreSQL 17 vector indexing benchmarks',
    url: null,
    snippet: null,
    source: 'All',
    query: 'PostgreSQL 17 vector indexing benchmarks',
    daysAgo: 3
  },
  {
    kind: 'result',
    title: 'Implementing Automated Model Cards & Provenance Watermarking in CI/CD',
    url: 'https://youtube.com/watch?v=inqora-model-cards',
    snippet:
      'Technical walkthrough demonstrating how engineering teams automate synthetic content disclosures and dataset lineage checks during release pipelines.',
    source: 'Videos',
    query: 'EU AI Act compliance benchmarks',
    daysAgo: 2
  },
  {
    kind: 'query',
    title: 'Solid-state battery supply chain 2026',
    url: null,
    snippet: null,
    source: 'News',
    query: 'Solid-state battery supply chain 2026',
    daysAgo: 6
  },
  {
    kind: 'result',
    title: 'Foundation Model Transparency Index: EU AI Act Alignment Benchmarks',
    url: 'https://stanford-crfm.edu/transparency-index-eu-alignment',
    snippet:
      'Empirical evaluation scoring 18 major foundation models across copyright disclosure, energy reporting, and downstream risk documentation requirements.',
    source: 'Web',
    query: 'EU AI Act compliance benchmarks',
    daysAgo: 9
  }
]

export const SEED_PAYMENTS = [
  { plan: '1_year', orderId: 'order_P9xK2m4LbQ81', paymentId: 'pay_P9xK2m4LbQ81', amount: 149900, status: 'paid', monthsAgo: 11 },
  { plan: '6_months', orderId: 'order_M4tQ8n1RzA27', paymentId: 'pay_M4tQ8n1RzA27', amount: 89900, status: 'paid', monthsAgo: 17 }
]
