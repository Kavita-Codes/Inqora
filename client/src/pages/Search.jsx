import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, Search as SearchIcon, SearchX, Sparkles, X } from 'lucide-react'
import { ResultCard } from '../components/ResultCard'
import { ResultsListSkeleton } from '../components/Skeletons'
import { EmptyState } from '../components/EmptyState'
import { UsageIndicator } from '../components/UsageIndicator'
import { Button } from '../components/ui'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useSearchShortcut } from '../lib/useSearchShortcut'
import { pushGuestSearch } from '../lib/recentSearches'
import { SOURCE_TABS } from '../constants/sources'

const PAGE_SIZE = 8

const SORTS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'recent', label: 'Most recent' },
  { value: 'authority', label: 'Source authority' }
]

const authorityRank = { high: 0, medium: 1, standard: 2 }

const MediaCard = ({ item, query }) => {
  const [failed, setFailed] = useState(false)
  if (failed || !item.url) return null

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noreferrer"
      className="group overflow-hidden rounded-md border border-outline-variant bg-surface shadow-soft transition-transform duration-state-change hover:-translate-y-0.5"
    >
      <img
        src={item.url}
        alt={item.description || `${item.kind === 'gif' ? 'GIF' : 'Image'} related to ${query}`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="aspect-[4/3] w-full bg-surface-container object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
      <div className="flex flex-col gap-1 p-3">
        <span className="font-label text-label-sm text-on-surface-variant">
          {item.kind === 'gif' ? 'GIF' : 'Image'} · {item.source}
        </span>
        {item.description ? (
          <span className="line-clamp-2 font-body text-body-sm text-on-surface">{item.description}</span>
        ) : null}
      </div>
    </a>
  )
}

const MediaResults = ({ items, query, title, description }) => (
  <section aria-label={title} className="flex flex-col gap-gutter-md">
    <div>
      <h2 className="font-headline text-title-md text-on-surface">{title}</h2>
      <p className="mt-1 font-body text-body-sm text-on-surface-variant">{description}</p>
    </div>
    <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <MediaCard key={item.id || item.url} item={item} query={query} />
      ))}
    </div>
  </section>
)

const MEDIA_TABS = ['Images', 'GIFs']

export default function Search() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { isAuthenticated, updateUser, setUsageFromSearch } = useAuth()

  const query = params.get('q') || ''
  const source = SOURCE_TABS.includes(params.get('source')) ? params.get('source') : 'All'

  const [input, setInput] = useState(query)
  const [results, setResults] = useState([])
  const [images, setImages] = useState([])
  const [counts, setCounts] = useState({})
  const [usage, setUsage] = useState(null)
  const [savedIds, setSavedIds] = useState(new Set())
  const [savedMap, setSavedMap] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sort, setSort] = useState('relevance')
  const [page, setPage] = useState(1)
  const [tookMs, setTookMs] = useState(null)

  useDocumentTitle(query ? `${query} · Results` : 'Multisearch')
  useSearchShortcut()

  useEffect(() => {
    setInput(query)
  }, [query])

  const loadSaved = useCallback(async () => {
    if (!isAuthenticated) {
      setSavedIds(new Set())
      setSavedMap({})
      return
    }
    try {
      const { saved } = await api.getSaved()
      const map = {}
      saved.forEach((item) => {
        if (item.url) map[item.url] = item.id
      })
      setSavedMap(map)
      setSavedIds(new Set(Object.keys(map)))
    } catch {
      /* ignore */
    }
  }, [isAuthenticated])

  useEffect(() => {
    loadSaved()
  }, [loadSaved])

  useEffect(() => {
    let active = true
    if (!query) {
      setResults([])
      setImages([])
      setCounts({})
      setTookMs(null)
      return () => {
        active = false
      }
    }

    const run = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await api.search({ q: query, source: 'All' })
        if (!active) return
        setResults(data.results || [])
        setImages(data.images || [])
        setCounts(data.counts || {})
        setTookMs(data.tookMs ?? null)
        setUsage(data.usage || null)
        setUsageFromSearch(data.usage)
        if (!isAuthenticated) {
          pushGuestSearch({ query, sourceFilter: source, resultCount: (data.results || []).length })
        }
        const refreshed = await api.me().catch(() => null)
        if (refreshed?.user && active) updateUser(refreshed.user)
      } catch (err) {
        if (!active) return
        setError(err.message || 'Something went wrong while searching.')
        setResults([])
        setImages([])
        setCounts({})
        toast.error(err.message || 'Search failed. Please try again.')
      } finally {
        if (active) setLoading(false)
      }
    }

    run()
    return () => {
      active = false
    }
  }, [query, toast, updateUser, setUsageFromSearch, isAuthenticated, source])

  useEffect(() => {
    setPage(1)
  }, [query, source, sort])

  const filtered = useMemo(() => {
    const base =
      source === 'All'
        ? results
        : source === 'PDFs'
          ? results.filter((item) => item.fileType === 'pdf')
          : MEDIA_TABS.includes(source)
            ? []
            : results.filter((item) => item.source === source)
    const sorted = [...base]
    if (sort === 'recent') {
      sorted.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    } else if (sort === 'authority') {
      sorted.sort((a, b) => authorityRank[a.authority] - authorityRank[b.authority])
    } else {
      sorted.sort((a, b) => b.relevance - a.relevance)
    }
    return sorted
  }, [results, source, sort])

  const isMediaTab = MEDIA_TABS.includes(source)
  const mediaItems = useMemo(
    () => (isMediaTab ? images.filter((image) => (source === 'GIFs') === (image.kind === 'gif')) : []),
    [images, isMediaTab, source]
  )
  const visibleImages = isMediaTab ? [] : images.filter((image) => image.kind !== 'gif')

  const countFor = (tab) => {
    if (tab === 'All') return results.length
    if (tab === 'Images') return images.filter((image) => image.kind !== 'gif').length
    if (tab === 'GIFs') return images.filter((image) => image.kind === 'gif').length
    if (tab === 'PDFs') return results.filter((item) => item.fileType === 'pdf').length
    return results.filter((item) => item.source === tab).length
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const commitSearch = (nextQuery, nextSource = source) => {
    const trimmed = nextQuery.trim()
    if (!trimmed) return
    setParams({ q: trimmed, source: nextSource })
  }

  const changeSource = (nextSource) => {
    setParams({ q: query, source: nextSource })
  }

  const toggleSave = async (result, currentQuery) => {
    if (!isAuthenticated) {
      toast.info('Sign in to save results and sync them across devices.')
      navigate('/auth', { state: { from: `/search?q=${encodeURIComponent(query)}` } })
      return
    }
    const isSaved = savedIds.has(result.url)
    try {
      if (isSaved) {
        const id = savedMap[result.url]
        await api.deleteSaved(id)
        setSavedIds((current) => {
          const next = new Set(current)
          next.delete(result.url)
          return next
        })
        setSavedMap((current) => {
          const next = { ...current }
          delete next[result.url]
          return next
        })
        toast.info('Removed from saved items.')
      } else {
        const { item } = await api.addSaved({
          kind: 'result',
          title: result.title,
          url: result.url,
          snippet: result.snippet,
          source: result.source,
          query: currentQuery || query
        })
        setSavedIds((current) => new Set(current).add(result.url))
        setSavedMap((current) => ({ ...current, [result.url]: item.id }))
        toast.success('Saved to your workspace.')
      }
    } catch (err) {
      toast.error(err.message || 'Could not update saved items.')
    }
  }

  if (!query) {
    return (
      <main className="flex flex-1 items-center justify-center bg-surface-subtle px-gutter-lg py-section">
        <div className="w-full max-w-lg">
          <EmptyState
            icon={SearchIcon}
            title="Start a multisearch"
            description="Enter a query to search across web, news, videos and research sources from a single interface."
            action={{ label: 'Go to multisearch', to: '/' }}
          />
        </div>
      </main>
    )
  }

  return (
    <div className="flex flex-1 flex-col bg-surface-subtle">
      <section aria-label="Search controls" className="sticky top-16 z-40 w-full border-b border-outline-variant bg-surface/85 backdrop-blur">
        <div className="mx-auto flex max-w-shell flex-col gap-gutter-md px-gutter-lg pt-gutter-md md:px-page-margin">
          <div className="flex flex-col justify-between gap-gutter-md md:flex-row md:items-center">
            <form
              role="search"
              onSubmit={(event) => {
                event.preventDefault()
                commitSearch(input)
              }}
              className="flex flex-1 items-center gap-3 rounded border border-outline-variant bg-surface px-3.5 py-2 shadow-soft transition-colors duration-state-change focus-within:border-sky-blue"
            >
              <SearchIcon className="h-[18px] w-[18px] shrink-0 text-on-surface-variant" aria-hidden="true" />
              <input
                type="search"
                data-search-input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                aria-label="Search query"
                placeholder="Search across web, news, videos, and research..."
                className="w-full border-0 bg-transparent p-0 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/65 focus:ring-0"
              />
              {input ? (
                <button
                  type="button"
                  onClick={() => setInput('')}
                  aria-label="Clear search"
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-on-surface-variant hover:text-on-surface"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center rounded-sm bg-primary px-4 py-1.5 font-label text-label-md text-on-primary transition-colors duration-state-change hover:bg-primary-hover focus-ring"
              >
                Search
              </button>
            </form>

            <UsageIndicator usage={usage} className="shrink-0 px-1 md:px-0" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="scrollbar-subtle flex items-center gap-1 overflow-x-auto" role="tablist" aria-label="Source filter tabs">
              {SOURCE_TABS.map((tab) => {
                const active = source === tab
                const count = countFor(tab)
                return (
                  <button
                    key={tab}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => changeSource(tab)}
                    className={`relative whitespace-nowrap border-b-2 px-3.5 py-2.5 font-label text-label-md transition-colors duration-state-change ease-state-change ${
                      active
                        ? 'border-sky-blue text-primary'
                        : 'border-transparent text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab}
                    {!loading && count > 0 ? (
                      <span className="ml-1.5 tabular-nums text-on-surface-variant">{count}</span>
                    ) : null}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2 pb-2">
              <label htmlFor="sort-select" className="font-label text-label-sm text-on-surface-variant">
                Sort:
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                aria-label="Sort results"
                className="rounded-sm border border-outline-variant bg-surface-subtle py-1 pl-2.5 pr-7 font-label text-label-sm text-on-surface focus:border-sky-blue focus:ring-0"
              >
                {SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto flex w-full max-w-shell flex-1 flex-col gap-gutter-lg px-gutter-lg py-gutter-xl md:px-page-margin">
        {loading ? (
          <>
            <div className="flex items-center justify-between">
              <p className="font-body text-body-sm text-on-surface-variant">Aggregating results across sources…</p>
              <span className="font-label text-label-sm text-on-surface-variant">-</span>
            </div>
            <ResultsListSkeleton count={5} />
          </>
        ) : error ? (
          <EmptyState
            icon={SearchX}
            title="Search failed"
            description={error}
            action={{ label: 'Try again', onClick: () => setParams({ q: query, source }) }}
          />
        ) : isMediaTab ? (
          mediaItems.length ? (
            <MediaResults
              items={mediaItems}
              query={query}
              title={source === 'GIFs' ? `GIFs for “${query}”` : `Images for “${query}”`}
              description={
                source === 'GIFs'
                  ? 'Animated results from GIF hosts, kept out of the reading list.'
                  : 'Images found alongside matching web, news and video results.'
              }
            />
          ) : (
            <EmptyState
              icon={SearchX}
              title={`No ${source === 'GIFs' ? 'GIFs' : 'images'} found for “${query}”`}
              description="Not every query has visual results. Try a broader query or search across all sources."
              action={{ label: 'Search all sources', onClick: () => changeSource('All') }}
            />
          )
        ) : filtered.length === 0 ? (
          <>
            <EmptyState
              icon={SearchX}
              title={`No ${
                source === 'All' ? '' : `${source === 'PDFs' ? 'PDF' : source.toLowerCase()} `
              }results for “${query}”`}
              description="Try a broader query, remove filters, or search across all sources to widen coverage."
              action={{ label: 'Search all sources', onClick: () => changeSource('All') }}
            />
            {visibleImages.length ? (
              <MediaResults
                items={visibleImages}
                query={query}
                title={`Images related to “${query}”`}
                description="Images found alongside matching web and video results."
              />
            ) : null}
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <p className="font-body text-body-sm tabular-nums text-on-surface-variant">
                Showing {pageItems.length} of {filtered.length} results
                <span className="hidden sm:inline"> for “{query}”</span>
              </p>
              {tookMs ? (
                <span className="font-label text-label-sm tabular-nums text-on-surface-variant">
                  {(tookMs / 1000).toFixed(2)}s
                </span>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-gutter-md">
              {pageItems.map((result) => (
                <ResultCard
                  key={result.id}
                  result={result}
                  saved={savedIds.has(result.url)}
                  onToggleSave={toggleSave}
                  query={query}
                />
              ))}
            </div>

            {visibleImages.length ? (
              <MediaResults
                items={visibleImages}
                query={query}
                title={`Images related to “${query}”`}
                description="Images found alongside matching web and video results."
              />
            ) : null}

            {totalPages > 1 ? (
              <nav
                aria-label="Pagination"
                className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-outline-variant pt-gutter-md"
              >
                <span className="font-body text-body-sm tabular-nums text-on-surface-variant">
                  Page {page} of {totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={ChevronLeft}
                    disabled={page === 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    Previous
                  </Button>
                  {Array.from({ length: totalPages })
                    .slice(0, 5)
                    .map((_, index) => index + 1)
                    .map((pageNumber) => (
                      <button
                        key={pageNumber}
                        type="button"
                        aria-current={page === pageNumber ? 'page' : undefined}
                        onClick={() => setPage(pageNumber)}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-sm font-label text-label-md tabular-nums transition-colors duration-state-change ${
                          page === pageNumber
                            ? 'bg-primary text-on-primary'
                            : 'border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    ))}
                  <Button
                    variant="secondary"
                    size="sm"
                    iconRight={ChevronRight}
                    disabled={page === totalPages}
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  >
                    Next
                  </Button>
                </div>
              </nav>
            ) : null}

            <aside className="rounded-lg border border-lavender-accent/20 bg-lavender-tint px-gutter-lg py-gutter-md">
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-surface/70 text-lavender-accent">
                    <Sparkles className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-headline text-title-md text-on-surface">Go further with Inqora Pro</span>
                    <span className="font-body text-body-sm text-on-secondary-container">
                      Unlimited multisearch, parallel source querying and unlimited saved bookmarks.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/pricing')}
                  className="inline-flex shrink-0 items-center gap-2 rounded bg-primary px-4 py-2 font-label text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-hover focus-ring"
                >
                  View plans
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </aside>
          </>
        )}
      </main>
    </div>
  )
}
