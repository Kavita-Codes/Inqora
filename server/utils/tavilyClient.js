import { getTavilyKey } from '../config/tavily.js'

const TAVILY_ENDPOINT = 'https://api.tavily.com/search'
const REQUEST_TIMEOUT_MS = 15000

/**
 * Low-level Tavily search call. Returns the raw `results` array.
 * Throws an operational error (with a friendly message) when Tavily rejects the request.
 */
export const tavilySearch = async ({
  query,
  topic = 'general',
  searchDepth = 'basic',
  maxResults = 6,
  includeDomains,
  days,
  includeImages = false,
  includeImageDescriptions = false
}) => {
  const apiKey = getTavilyKey()
  if (!apiKey) {
    const error = new Error('Tavily API key is not configured on the Inqora server.')
    error.status = 503
    throw error
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(TAVILY_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        query,
        topic,
        search_depth: searchDepth,
        max_results: maxResults,
        include_answer: false,
        include_raw_content: false,
        include_images: includeImages,
        include_image_descriptions: includeImages && includeImageDescriptions,
        ...(includeDomains?.length ? { include_domains: includeDomains } : {}),
        ...(topic === 'news' && days ? { days } : {})
      }),
      signal: controller.signal
    })

    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      const error = new Error(`Tavily search failed (${response.status}). ${detail}`.trim())
      error.status = 502
      throw error
    }

    const data = await response.json()
    return {
      results: Array.isArray(data?.results) ? data.results : [],
      images: Array.isArray(data?.images) ? data.images : []
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      const timeoutError = new Error('Tavily search timed out. Please try again.')
      timeoutError.status = 504
      throw timeoutError
    }
    throw error
  } finally {
    clearTimeout(timeout)
  }
}
