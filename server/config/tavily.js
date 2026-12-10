export const getTavilyKey = () => (process.env.TAVILY_API_KEY || '').trim()

export const isTavilyConfigured = () => Boolean(getTavilyKey())
