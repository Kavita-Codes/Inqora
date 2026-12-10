import { Link } from 'react-router-dom'
import { ArrowLeft, Compass, Search as SearchIcon } from 'lucide-react'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const NotFound = () => {
  useDocumentTitle('Page not found')

  return (
    <main className="flex flex-1 items-center justify-center px-gutter-lg py-section">
      <div className="flex w-full max-w-md flex-col items-center gap-gutter-lg text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-lavender-accent/20 bg-lavender-tint text-lavender-accent">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="flex flex-col items-center gap-2">
          <span className="accent-text font-display text-[64px] leading-none">404</span>
          <h1 className="font-display text-headline-lg text-balance text-on-surface">This page went missing</h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            The page you’re looking for doesn’t exist or has been moved. Return to your multisearch workspace to start
            a new query.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded bg-primary px-5 py-2.5 font-label text-label-lg text-on-primary shadow-soft transition-colors duration-state-change hover:bg-primary-hover focus-ring"
          >
            <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
            Return to multisearch
          </Link>
          <Link
            to="/pricing"
            className="inline-flex items-center justify-center gap-2 rounded border border-outline-variant bg-surface px-5 py-2.5 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:bg-surface-subtle focus-ring"
          >
            <SearchIcon className="h-[18px] w-[18px]" aria-hidden="true" />
            View plans
          </Link>
        </div>
      </div>
    </main>
  )
}

export default NotFound
