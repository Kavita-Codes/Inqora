import { countBySource, fetchSourceResults, sourcesFor } from './sourceProviders.js'

export const aggregateSearch = async (query, source = 'All') => {
  const startedAt = Date.now()
  const sources = sourcesFor(source)

  const settled = await Promise.allSettled(sources.map((current) => fetchSourceResults(query, current)))

  const fulfilled = settled.filter((outcome) => outcome.status === 'fulfilled')
  if (fulfilled.length === 0 && settled.length > 0) {
    const firstError = settled.find((outcome) => outcome.status === 'rejected')?.reason
    throw firstError || new Error('Multisearch failed across all sources.')
  }

  const results = [
    ...new Map(
      settled
        .flatMap((outcome) => (outcome.status === 'fulfilled' ? outcome.value.results : []))
        .map((item) => [item.url || item.id, item])
    ).values()
  ].sort((a, b) => b.relevance - a.relevance)
  const images = [
    ...new Map(
      settled
        .flatMap((outcome) => (outcome.status === 'fulfilled' ? outcome.value.images : []))
        .map((image) => [image.url, image])
    ).values()
  ].slice(0, 36)

  return {
    results,
    counts: countBySource(results),
    images,
    tookMs: Date.now() - startedAt
  }
}
