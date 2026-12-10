import { ArrowRight, Check } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { LinkButton, SectionLabel } from '../components/ui'
import { RESULT_TYPES, SOURCE_DETAILS } from '../constants/sources'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const EXAMPLES = {
  Web: 'No domain restriction. Reference pages, official documentation and long-form articles, ranked by how well they answer the query.',
  News: 'Publisher domains from the news index, restricted to a recent window so the coverage stays current.',
  Videos: 'YouTube, Vimeo, TED, Dailymotion and Twitch.',
  Research: 'arXiv, Nature, IEEE, ACM, Springer, ScienceDirect, PubMed, JSTOR, ResearchGate and OpenReview.'
}

const FILTERS = [
  { name: 'All', hint: 'Everything, merged and ranked together.' },
  { name: 'Web', hint: 'Open web pages, documentation and articles.' },
  { name: 'Images', hint: 'Reference visuals found alongside the results.' },
  { name: 'GIFs', hint: 'Animated clips from GIF hosts, kept separate.' },
  { name: 'PDFs', hint: 'Report, syllabus and paper documents.' },
  { name: 'News', hint: 'Recent reporting from news publishers.' },
  { name: 'Videos', hint: 'Talks, walkthroughs and explainers.' },
  { name: 'Research', hint: 'Papers, pre-prints and academic studies.' }
]

const Sources = () => {
  useDocumentTitle('Coverage')

  return (
    <main className="flex-1 w-full bg-surface">
      <PageHeader
        eyebrow="Coverage"
        title="Where Inqora searches"
        description="Four source types, each queried with its own strategy, and the result formats — PDFs, images and GIFs — that come back in the same pass."
      />

      <section aria-label="Source types" className="border-b border-outline-variant">
        <div className="mx-auto flex w-full max-w-shell flex-col gap-gutter-md px-gutter-lg py-section md:px-page-margin">
          {SOURCE_DETAILS.map((item) => (
            <article
              key={item.name}
              className="grid grid-cols-1 gap-gutter-lg rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-soft md:grid-cols-[220px_1fr] md:p-gutter-xl"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary-container text-primary">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col">
                  <h2 className="font-headline text-title-md text-on-surface">{item.name}</h2>
                  <span className="font-body text-body-sm text-on-surface-variant">{item.tagline}</span>
                </div>
              </div>

              <div className="flex flex-col gap-gutter-md">
                <p className="font-body text-body-md leading-6 text-on-surface-variant">{item.description}</p>
                <p className="font-body text-body-sm leading-6 text-on-surface-variant">{EXAMPLES[item.name]}</p>
                <ul className="flex flex-wrap gap-x-gutter-lg gap-y-2">
                  {item.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-lavender-accent" aria-hidden="true" />
                      <span className="font-body text-body-sm text-on-surface-variant">{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-label="Result types" className="border-b border-outline-variant bg-surface-subtle">
        <div className="mx-auto flex w-full max-w-shell flex-col items-center px-gutter-lg py-section text-center md:px-page-margin">
          <SectionLabel>Result types</SectionLabel>
          <h2 className="mt-gutter-md max-w-2xl font-display text-headline-lg text-balance text-on-surface">
            And the formats that come back together
          </h2>
          <p className="mt-gutter-sm max-w-xl font-body text-body-md text-on-surface-variant">
            A single query returns links, documents and visuals at once. Each format gets its own filter on the results
            page, so nothing has to be searched for separately.
          </p>

          <div className="mt-gutter-xl grid w-full max-w-4xl grid-cols-1 gap-gutter-md text-left sm:grid-cols-3">
            {RESULT_TYPES.map((item) => (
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
                <ul className="flex flex-col gap-2">
                  {item.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-lavender-accent" aria-hidden="true" />
                      <span className="font-body text-body-sm text-on-surface-variant">{highlight}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Result filters" className="border-b border-outline-variant bg-surface-subtle">
        <div className="mx-auto flex w-full max-w-shell flex-col items-center px-gutter-lg py-section text-center md:px-page-margin">
          <SectionLabel>On the results page</SectionLabel>
          <h2 className="mt-gutter-md max-w-2xl font-display text-headline-lg text-balance text-on-surface">
            Narrow it down when you need to
          </h2>
          <p className="mt-gutter-sm max-w-xl font-body text-body-md text-on-surface-variant">
            Every search runs across all sources and result formats at once. If the mix feels noisy, switch the filter
            to a single view instead of running a second search.
          </p>

          <div className="mt-gutter-xl grid w-full max-w-3xl grid-cols-1 gap-3 text-left sm:grid-cols-2">
            {FILTERS.map((filter) => (
              <div
                key={filter.name}
                className="flex items-center gap-3 rounded-lg border border-outline-variant bg-surface p-gutter-md shadow-soft"
              >
                <span className="rounded-full bg-primary-container px-3 py-1 font-label text-label-sm text-on-primary-container">
                  {filter.name}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">{filter.hint}</span>
              </div>
            ))}
          </div>

          <div className="mt-gutter-lg flex flex-wrap items-center justify-center gap-gutter-sm">
            <LinkButton to="/" size="sm" iconRight={ArrowRight}>
              Start a search
            </LinkButton>
            <LinkButton to="/features" variant="ghost" size="sm" iconRight={ArrowRight}>
              See all features
            </LinkButton>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Sources
