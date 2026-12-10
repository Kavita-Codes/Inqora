import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bookmark, BookmarkX, ExternalLink, Search as SearchIcon, Trash2 } from 'lucide-react'
import { RowSkeleton } from '../components/Skeletons'
import { EmptyState } from '../components/EmptyState'
import { Button, SectionLabel } from '../components/ui'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatDate } from '../lib/format'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { sourceTone } from '../constants/sources'

const Saved = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { refreshSavedCount } = useAuth()

  useDocumentTitle('Saved searches')

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [removingId, setRemovingId] = useState(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const { saved } = await api.getSaved()
        if (active) setItems(saved || [])
      } catch {
        /* ignore */
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) =>
      [item.title, item.query, item.source, item.url].filter(Boolean).join(' ').toLowerCase().includes(q)
    )
  }, [items, filter])

  const remove = async (item) => {
    setRemovingId(item.id)
    try {
      await api.deleteSaved(item.id)
      setItems((current) => current.filter((entry) => entry.id !== item.id))
      await refreshSavedCount()
      toast.info('Removed from saved items.')
    } catch (error) {
      toast.error(error.message || 'Could not remove this item.')
    } finally {
      setRemovingId(null)
    }
  }

  const rerun = (item) => {
    navigate(`/search?q=${encodeURIComponent(item.query || item.title)}&source=${item.source || 'All'}`)
  }

  return (
    <main className="flex-1 w-full bg-surface-subtle">
      <div className="mx-auto flex max-w-4xl flex-col gap-gutter-lg px-gutter-lg py-section md:px-page-margin">
        <header className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1.5">
            <SectionLabel>Your library</SectionLabel>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-display-lg-mobile text-balance text-on-surface md:text-display-lg">
                Saved searches
              </h1>
              <span className="rounded-full border border-lavender-accent/20 bg-lavender-tint px-2.5 py-1 font-label text-label-sm tabular-nums text-on-secondary-container">
                {items.length} saved
              </span>
            </div>
            <p className="font-body text-body-lg text-on-surface-variant">
              Bookmarked queries and results live here; re-run or reopen them in one click.
            </p>
          </div>

          <div className="flex w-full items-center gap-2 rounded border border-outline-variant bg-surface px-3 py-2 shadow-soft transition-colors duration-state-change focus-within:border-sky-blue md:w-80">
            <SearchIcon className="h-[18px] w-[18px] shrink-0 text-on-surface-variant" aria-hidden="true" />
            <input
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter saved searches"
              placeholder="Filter saved items..."
              className="w-full border-0 bg-transparent p-0 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/65 focus:ring-0"
            />
          </div>
        </header>

        {loading ? (
          <RowSkeleton count={4} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No saved searches yet"
            description="Bookmark queries or results from your multisearch workspace to revisit them here anytime."
            action={{ label: 'Explore Multisearch', to: '/' }}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={BookmarkX}
            title="No matches"
            description={`Nothing saved matches “${filter}”. Try a different keyword or clear the filter.`}
            action={{ label: 'Clear filter', onClick: () => setFilter('') }}
          />
        ) : (
          <section aria-label="Bookmarked queries and results" className="flex flex-col gap-3">
            {filtered.map((item) => {
              const isQuery = item.kind === 'query'
              return (
                <article
                  key={item.id}
                  className="card-lift flex flex-col justify-between gap-gutter-md rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-soft hover:border-sky-blue/40 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <h2 className="font-headline text-title-md text-on-surface">{item.title}</h2>
                    {item.snippet ? (
                      <p className="line-clamp-1 font-body text-body-sm text-on-surface-variant">{item.snippet}</p>
                    ) : null}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 font-label text-label-sm ${sourceTone[item.source] || sourceTone.Web}`}>
                        {item.source === 'All' ? 'All sources' : item.source}
                      </span>
                      <span className="rounded-full bg-lavender-tint px-2 py-0.5 font-label text-label-sm text-on-secondary-container">
                        {isQuery ? 'Query' : item.url ? item.url.replace(/^https?:\/\//, '').split('/')[0] : 'Result'}
                      </span>
                      <span aria-hidden="true" className="text-outline">
                        ·
                      </span>
                      <span className="font-body text-body-sm tabular-nums text-on-surface-variant">
                        Saved {formatDate(item.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {isQuery ? (
                      <Button variant="primary" size="sm" onClick={() => rerun(item)}>
                        Run Search
                      </Button>
                    ) : (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-primary px-3.5 py-2 font-label text-label-md text-on-primary transition-colors duration-state-change hover:bg-primary-hover focus-ring"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        Open
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => remove(item)}
                      disabled={removingId === item.id}
                      aria-label={`Remove ${item.title}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-outline-variant bg-surface px-3 py-2 font-label text-label-md text-on-surface-variant transition-colors duration-state-change hover:bg-surface-subtle hover:text-error disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </article>
              )
            })}
          </section>
        )}
      </div>
    </main>
  )
}

export default Saved
