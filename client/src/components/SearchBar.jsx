import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { SOURCES } from '../constants/sources'

export const SourceChips = ({ value, onChange, className = '' }) => (
  <div className={`flex flex-wrap items-center gap-2 ${className}`} role="group" aria-label="Source filters">
    {SOURCES.map((source) => {
      const active = value === source
      return (
        <button
          key={source}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(source)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-label text-label-md transition-colors duration-state-change ease-state-change focus-ring ${
            active
              ? 'border-sky-blue/30 bg-primary-container text-on-primary-container'
              : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'
          }`}
        >
          {source}
        </button>
      )
    })}
  </div>
)

export const SearchBar = ({
  initialQuery = '',
  initialSource = 'All',
  onSubmit,
  onSourceChange,
  placeholder = 'Ask a question or search across web, news, videos, and research...',
  autoFocus = false,
  className = ''
}) => {
  const [query, setQuery] = useState(initialQuery)
  const [source, setSource] = useState(initialSource)
  const inputRef = useRef(null)

  useEffect(() => {
    setQuery(initialQuery)
  }, [initialQuery])

  useEffect(() => {
    setSource(initialSource)
  }, [initialSource])

  useEffect(() => {
    if (autoFocus && inputRef.current) inputRef.current.focus()
  }, [autoFocus])

  const changeSource = (next) => {
    setSource(next)
    onSourceChange?.(next)
  }

  const submit = (value, nextSource = source) => {
    const trimmed = (value ?? query).trim()
    if (!trimmed) {
      inputRef.current?.focus()
      return
    }
    onSubmit?.(trimmed, nextSource)
  }

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        submit(query)
      }}
      className={`relative w-full rounded-lg border border-outline-variant bg-surface p-gutter-md shadow-soft transition-colors duration-state-change ease-state-change focus-within:border-sky-blue ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-outline-variant pb-3.5">
        <Search className="h-5 w-5 shrink-0 text-on-surface-variant" aria-hidden="true" />
        <input
          ref={inputRef}
          data-search-input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
          }}
          aria-label="Search across every source"
          placeholder={placeholder}
          className="w-full border-0 bg-transparent p-0 font-body text-body-lg text-on-surface placeholder:text-on-surface-variant/65 focus:ring-0"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              inputRef.current?.focus()
            }}
            aria-label="Clear search"
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-on-surface-variant transition-colors duration-state-change hover:bg-surface-subtle hover:text-on-surface"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5">
        <SourceChips value={source} onChange={changeSource} />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded bg-primary px-5 py-2 font-label text-label-lg text-on-primary transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-ring"
        >
          Search
        </button>
      </div>

    </form>
  )
}
