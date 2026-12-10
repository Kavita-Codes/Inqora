import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookmarkPlus,
  Clock3,
  Image as ImageIcon,
  Keyboard,
  Layers,
  SlidersHorizontal,
  TrendingUp
} from 'lucide-react'
import { SearchBar } from '../components/SearchBar'
import { LinkButton, SectionLabel } from '../components/ui'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { relativeTime } from '../lib/format'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useSearchShortcut } from '../lib/useSearchShortcut'
import { getGuestSearches } from '../lib/recentSearches'
import { SOURCE_DETAILS } from '../constants/sources'
import { TRENDING_QUERIES } from '../services/mockData'

const STEPS = [
  {
    title: 'Type your question',
    body: 'Ask in plain language. No operators to remember and no tabs to juggle.'
  },
  {
    title: 'Inqora queries in parallel',
    body: 'Web, news, videos and research are fetched at the same time and merged into one ranked list.'
  },
  {
    title: 'Compare, save, move on',
    body: 'Skim how much each source returned, bookmark what matters and open the original links.'
  }
]

const FEATURES = [
  {
    icon: Layers,
    title: 'Four sources in one pass',
    body: 'Web, news, videos and research are queried together instead of one tab at a time.'
  },
  {
    icon: SlidersHorizontal,
    title: 'Merged and ranked',
    body: 'Results arrive as a single relevance-ordered list, with per-source counts when you want to narrow down.'
  },
  {
    icon: ImageIcon,
    title: 'PDFs, images and GIFs',
    body: 'The same query also returns documents, image galleries and animated clips, each with its own filter.'
  },
  {
    icon: BookmarkPlus,
    title: 'Keep what matters',
    body: 'Bookmark results into a saved workspace that stays with your account.'
  },
  {
    icon: Clock3,
    title: 'History you can reuse',
    body: 'Recent queries stay one click away, so you can pick up an earlier thread instantly.'
  },
  {
    icon: Keyboard,
    title: 'Keyboard first',
    body: 'Press / anywhere on the page to jump straight into the search box.'
  }
]

const FAQS = [
  {
    q: 'Is there a free plan?',
    a: 'Yes. You get 10 multisearch queries every day and the count resets daily. No card required.'
  },
  {
    q: 'What does Pro add?',
    a: 'No daily cap on multisearch, unlimited saved history, priority source indexing, academic paper indexing and early access to new sources.'
  },
  {
    q: 'Do I need an account to search?',
    a: 'No. You can search as a guest and your recent queries stay in this browser. Sign in when you want history and bookmarks synced to your account.'
  },
  {
    q: 'Which sources are covered?',
    a: 'Web pages, current news reporting, videos and research papers, plus PDF documents, images and GIFs. Every search covers all of them at once, and the results page lets you filter to one source or one result format.'
  },
  {
    q: 'How do payments work?',
    a: 'Checkout is handled by Razorpay and supports UPI, major cards and NetBanking. Pro access activates instantly after a successful payment.'
  }
]

const Home = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [recent, setRecent] = useState([])
  const [trending, setTrending] = useState(TRENDING_QUERIES)
  const [source, setSource] = useState('All')
  const [openFaq, setOpenFaq] = useState(-1)

  useDocumentTitle('Multisearch')
  useSearchShortcut()

  useEffect(() => {
    let active = true
    const load = async () => {
      if (isAuthenticated) {
        try {
          const { history } = await api.getHistory()
          if (active) setRecent((history || []).slice(0, 5))
        } catch {
          if (active) setRecent([])
        }
      } else if (active) {
        setRecent(getGuestSearches().slice(0, 5))
      }
      try {
        const data = await api.trending()
        if (active && data?.queries?.length) setTrending(data.queries)
      } catch {
        /* keep default trending */
      }
    }
    load()
    return () => {
      active = false
    }
  }, [isAuthenticated])

  const runSearch = (query, nextSource = 'All') => {
    navigate(`/search?q=${encodeURIComponent(query)}&source=${nextSource}`)
  }

  const pickSource = (name) => {
    setSource(name)
    document.querySelector('[data-search-input]')?.focus()
  }

  const focusSearch = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    document.querySelector('[data-search-input]')?.focus()
  }

  const quickChips = trending.slice(0, 4)

  return (
    <main className="flex flex-1 flex-col">
      <section className="border-b border-outline-variant">
        <div className="relative mx-auto flex w-full max-w-shell flex-col items-center px-gutter-lg py-[72px] text-center md:px-page-margin md:py-[104px]">
          <p className="font-label text-label-sm uppercase tracking-[0.12em] text-sky-blue">Search across sources</p>

          <h1 className="mt-gutter-lg max-w-3xl font-display text-display-lg-mobile text-balance text-on-surface md:text-display-lg">
            Start with a question. <span className="accent-text">See the full picture.</span>
          </h1>

          <p className="mt-gutter-md max-w-xl font-body text-body-lg leading-7 text-on-surface-variant">
            Search web pages, current reporting, videos and research together — with PDFs, images and GIFs in the same
            pass. Follow every useful lead back to its original source.
          </p>

          <div className="mt-gutter-xl w-full max-w-2xl text-left">
            <SearchBar initialSource={source} onSourceChange={setSource} onSubmit={runSearch} autoFocus />
          </div>

          {quickChips.length > 0 ? (
            <div className="mt-gutter-lg flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
              <span className="font-label text-label-sm text-on-surface-variant">Try</span>
              {quickChips.map((query, index) => (
                <span key={query} className="inline-flex items-center gap-3">
                  {index > 0 ? (
                    <span className="text-outline-variant" aria-hidden="true">
                      /
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => runSearch(query, source)}
                    className="font-body text-body-sm text-on-surface-variant underline-offset-4 transition-colors duration-state-change hover:text-sky-blue hover:underline focus-ring"
                  >
                    {query}
                  </button>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section
        aria-label="Search a single source"
        className="mx-auto flex w-full max-w-shell flex-col items-center gap-gutter-md px-gutter-lg py-gutter-xl md:px-page-margin"
      >
        <SectionLabel>Or search one source at a time</SectionLabel>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {SOURCE_DETAILS.map((item) => {
            const active = source === item.name
            return (
              <button
                key={item.name}
                type="button"
                aria-pressed={active}
                onClick={() => pickSource(item.name)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-label text-label-md transition-colors duration-state-change ease-state-change focus-ring ${
                  active
                    ? 'border-sky-blue/40 bg-primary-container text-on-primary-container'
                    : 'border-outline-variant bg-surface text-on-surface-variant hover:border-sky-blue/40 hover:text-on-surface'
                }`}
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {item.name}
              </button>
            )
          })}
        </div>
      </section>

      {recent.length > 0 ? (
        <section aria-label="Recent queries" className="border-t border-outline-variant">
          <div className="mx-auto flex w-full max-w-shell flex-col items-center gap-3 px-gutter-lg py-gutter-xl text-center md:px-page-margin">
            <SectionLabel>Your recent queries</SectionLabel>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {recent.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => runSearch(item.query, item.sourceFilter)}
                  className="inline-flex items-center gap-2 rounded-full border border-lavender-accent/15 bg-lavender-tint px-3.5 py-1.5 font-label text-label-md text-on-secondary-container transition-colors duration-state-change hover:border-lavender-accent/35 focus-ring"
                >
                  <Clock3 className="h-[15px] w-[15px] shrink-0 text-lavender-accent" aria-hidden="true" />
                  <span className="max-w-[240px] truncate">{item.query}</span>
                  <span className="font-label text-label-sm tabular-nums text-on-secondary-container/70">
                    {item.sourceFilter} · {relativeTime(item.createdAt)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section aria-label="Trending queries" className="border-t border-outline-variant">
          <div className="mx-auto flex w-full max-w-shell flex-col items-center gap-3 px-gutter-lg py-gutter-xl text-center md:px-page-margin">
            <SectionLabel>Trending searches</SectionLabel>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {trending.slice(0, 6).map((query) => (
                <button
                  key={query}
                  type="button"
                  onClick={() => runSearch(query)}
                  className="inline-flex items-center gap-2 rounded-full border border-lavender-accent/15 bg-lavender-tint px-3.5 py-1.5 font-label text-label-md text-on-secondary-container transition-colors duration-state-change hover:border-lavender-accent/35 focus-ring"
                >
                  <TrendingUp className="h-[15px] w-[15px] shrink-0 text-lavender-accent" aria-hidden="true" />
                  {query}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      <section aria-label="Source coverage" className="border-t border-outline-variant">
        <div className="mx-auto flex w-full max-w-shell flex-col items-center px-gutter-lg py-section text-center md:px-page-margin">
          <SectionLabel>Coverage</SectionLabel>
          <h2 className="mt-gutter-md max-w-2xl font-display text-headline-lg text-balance text-on-surface">
            Four sources, one query
          </h2>
          <p className="mt-gutter-sm max-w-xl font-body text-body-md text-on-surface-variant">
            Every search runs across all four at once. Results are then merged and ranked together instead of being
            buried in separate tabs.
          </p>

          <div className="mt-gutter-xl grid w-full max-w-4xl grid-cols-1 gap-gutter-md text-left sm:grid-cols-2">
            {SOURCE_DETAILS.map((item) => (
              <article
                key={item.name}
                className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-soft"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary-container text-primary">
                    <item.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col">
                    <span className="font-label text-label-lg text-on-surface">{item.name}</span>
                    <span className="font-body text-body-sm text-on-surface-variant">{item.tagline}</span>
                  </div>
                </div>
                <p className="font-body text-body-sm leading-6 text-on-surface-variant">{item.description}</p>
              </article>
            ))}
          </div>

          <LinkButton to="/sources" variant="ghost" size="sm" className="mt-gutter-lg" iconRight={ArrowRight}>
            See full coverage
          </LinkButton>
        </div>
      </section>

      <section aria-label="How it works" className="border-t border-outline-variant bg-surface-subtle">
        <div className="mx-auto flex w-full max-w-shell flex-col items-center px-gutter-lg py-section text-center md:px-page-margin">
          <SectionLabel>How it works</SectionLabel>
          <h2 className="mt-gutter-md max-w-2xl font-display text-headline-lg text-balance text-on-surface">
            One search, three steps
          </h2>

          <ol className="mt-gutter-xl grid w-full max-w-4xl grid-cols-1 gap-gutter-md text-left sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-soft"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-container font-label text-label-md tabular-nums text-on-primary-container">
                  {index + 1}
                </span>
                <span className="font-headline text-title-md text-on-surface">{step.title}</span>
                <span className="font-body text-body-sm leading-6 text-on-surface-variant">{step.body}</span>
              </li>
            ))}
          </ol>

          <div className="mt-gutter-xl grid w-full max-w-4xl grid-cols-1 gap-gutter-md text-left sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <article
                key={feature.title}
                className="flex flex-col gap-2.5 rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-soft"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-lavender-tint text-lavender-accent">
                  <feature.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <span className="font-label text-label-lg text-on-surface">{feature.title}</span>
                <span className="font-body text-body-sm leading-6 text-on-surface-variant">{feature.body}</span>
              </article>
            ))}
          </div>

          <LinkButton to="/features" variant="ghost" size="sm" className="mt-gutter-lg" iconRight={ArrowRight}>
            Explore all features
          </LinkButton>
        </div>
      </section>

      <section aria-label="Frequently asked questions" className="border-t border-outline-variant">
        <div className="mx-auto flex w-full max-w-3xl flex-col px-gutter-lg py-section md:px-page-margin">
          <div className="flex flex-col items-center gap-gutter-sm text-center">
            <SectionLabel>FAQ</SectionLabel>
            <h2 className="font-display text-headline-lg text-balance text-on-surface">Common questions</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Short answers about searching, saving and going Pro.
            </p>
          </div>

          <div className="mt-gutter-xl flex flex-col gap-3 text-left">
            {FAQS.map((faq, index) => {
              const open = openFaq === index
              return (
                <div
                  key={faq.q}
                  className={`overflow-hidden rounded-lg border bg-surface transition-colors duration-state-change ${
                    open ? 'border-sky-blue/40 shadow-soft' : 'border-outline-variant'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? -1 : index)}
                    className="flex w-full items-center justify-between gap-4 px-gutter-lg py-gutter-md text-left focus-ring"
                  >
                    <span className="font-headline text-title-md text-on-surface">{faq.q}</span>
                    <span
                      className={`shrink-0 text-on-surface-variant transition-transform duration-state-change ${
                        open ? 'rotate-45' : ''
                      }`}
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </button>
                  {open ? (
                    <p className="px-gutter-lg pb-gutter-md font-body text-body-md text-on-surface-variant">{faq.a}</p>
                  ) : null}
                </div>
              )
            })}
          </div>

          <div className="mt-gutter-lg text-center">
            <LinkButton to="/help" variant="ghost" size="sm" iconRight={ArrowRight}>
              More help
            </LinkButton>
          </div>
        </div>
      </section>

      <section aria-label="Get started" className="border-t border-outline-variant">
        <div className="mx-auto w-full max-w-shell px-gutter-lg py-section md:px-page-margin">
          <div className="flex flex-col items-center gap-gutter-md rounded-lg border border-lavender-accent/25 bg-lavender-tint/50 px-gutter-lg py-gutter-xl text-center">
            <h2 className="max-w-xl font-display text-headline-lg text-balance text-on-surface">
              Start with one question
            </h2>
            <p className="max-w-lg font-body text-body-md text-on-surface-variant">
              Free to try, no card required. Ten multisearch queries a day, across every source.
            </p>
            <div className="mt-gutter-sm flex flex-wrap items-center justify-center gap-gutter-sm">
              <button
                type="button"
                onClick={focusSearch}
                className="inline-flex items-center justify-center gap-2 rounded bg-primary px-5 py-2.5 font-label text-label-lg text-on-primary shadow-soft transition-colors duration-state-change hover:bg-primary-hover hover:shadow-glow focus-ring"
              >
                Start searching
              </button>
              <LinkButton to="/pricing" variant="secondary" size="lg">
                See Pro plans
              </LinkButton>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Home
