import { useState } from 'react'
import { Bookmark, ExternalLink, FileText, Play } from 'lucide-react'
import { Badge } from './ui'
import { relativeTime } from '../lib/format'
import { Highlight } from '../lib/highlight'
import { sourceTone } from '../constants/sources'

export const ResultCard = ({ result, saved = false, onToggleSave, query }) => {
  const tone = sourceTone[result.source] || sourceTone.Web
  const [thumbnailFailed, setThumbnailFailed] = useState(false)
  const thumbnailUrl = result.thumbnailUrl || ''

  return (
    <article className="card-lift flex flex-col gap-2.5 rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-soft hover:border-sky-blue/40">
      {thumbnailUrl && !thumbnailFailed ? (
        <a
          href={result.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${result.source === 'Videos' ? 'video' : 'image'} for ${result.title}`}
          className="group relative block overflow-hidden rounded-md border border-outline-variant bg-surface-subtle"
        >
          <img
            src={thumbnailUrl}
            alt={`Preview for ${result.title}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setThumbnailFailed(true)}
            className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          {result.source === 'Videos' ? (
            <span className="absolute inset-0 flex items-center justify-center bg-black/20 text-white">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/65">
                <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
              </span>
            </span>
          ) : null}
        </a>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 font-label text-label-sm ${tone}`}>{result.source}</span>
          {result.fileType === 'pdf' ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container px-2 py-0.5 font-label text-label-sm text-on-surface-variant">
              <FileText className="h-3 w-3" aria-hidden="true" />
              PDF
            </span>
          ) : null}
          <span className="truncate font-label text-label-sm text-on-surface-variant">
            {result.domain}
            {result.duration ? ` · ${result.duration}` : ''}
          </span>
          {result.publishedAt ? (
            <>
              <span aria-hidden="true" className="text-outline">
                ·
              </span>
              <span className="font-label text-label-sm tabular-nums text-on-surface-variant">
                {relativeTime(result.publishedAt)}
              </span>
            </>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <a
            href={result.url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${result.title} in a new tab`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-on-surface-variant transition-colors duration-state-change hover:bg-surface-subtle hover:text-on-surface"
          >
            <ExternalLink className="h-[17px] w-[17px]" aria-hidden="true" />
          </a>
          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? 'Remove bookmark' : 'Save bookmark'}
            onClick={() => onToggleSave?.(result, query)}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-sm border transition-colors duration-state-change ease-state-change ${
              saved
                ? 'border-lavender-accent/30 bg-lavender-tint text-lavender-accent'
                : 'border-transparent text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'
            }`}
          >
            <Bookmark className="h-[17px] w-[17px]" fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        </div>
      </div>

      <h2 className="font-headline text-title-md text-on-surface">
        <a
          href={result.url}
          target="_blank"
          rel="noreferrer"
          className="transition-colors duration-state-change hover:text-sky-blue"
        >
          <Highlight text={result.title} query={query} />
        </a>
      </h2>

      <p className="line-clamp-2 font-body text-body-md text-on-surface-variant">
        <Highlight text={result.snippet} query={query} />
      </p>

      {result.authority === 'high' ? (
        <div className="pt-0.5">
          <Badge tone="sky">Authoritative source</Badge>
        </div>
      ) : null}
    </article>
  )
}
