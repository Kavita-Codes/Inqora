import { Link } from 'react-router-dom'
import { ArrowUp } from 'lucide-react'
import { Logo } from './Logo'

const LINKS = [
  { label: 'Multisearch', to: '/' },
  { label: 'Features', to: '/features' },
  { label: 'Sources', to: '/sources' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Help', to: '/help' },
  { label: 'Saved searches', to: '/saved' },
  { label: 'Account', to: '/account' },
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' }
]

const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

export const Footer = () => (
  <footer className="mt-auto border-t border-outline-variant bg-surface-subtle">
    <div className="mx-auto flex w-full max-w-shell flex-col items-center gap-gutter-md px-gutter-lg py-gutter-xl text-center md:px-page-margin">
      <Logo />
      <p className="max-w-md font-body text-body-sm text-on-surface-variant">
        A unified multisearch workspace. Query web, news, videos and research from one focused interface.
      </p>

      <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        {LINKS.map((link) => (
          <Link
            key={link.label}
            to={link.to}
            className="font-body text-body-sm text-on-surface-variant transition-colors duration-state-change hover:text-on-surface focus-ring"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="flex w-full flex-col items-center gap-3 border-t border-outline-variant pt-gutter-md">
        <span className="font-body text-body-sm text-on-surface-variant">
          © {new Date().getFullYear()} Inqora. All rights reserved.
        </span>
        <button
          type="button"
          onClick={scrollToTop}
          className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface px-3.5 py-1.5 font-label text-label-sm text-on-surface-variant transition-colors duration-state-change hover:text-on-surface focus-ring"
        >
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          Back to top
        </button>
      </div>
    </div>
  </footer>
)
