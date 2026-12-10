import { ArrowRight, Check, Minus, X } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { LinkButton, SectionLabel } from '../components/ui'
import { RESULT_TYPES, SOURCE_DETAILS } from '../constants/sources'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const GROUPS = [
  {
    label: 'Search',
    title: 'Ask once, search everywhere',
    items: [
      'Plain-language queries, no operators or query syntax to learn.',
      'Web, news, videos and research fetched in parallel on every search.',
      'Filter the results page to a single source when you want to narrow down.',
      'Press / anywhere to jump into the search box.'
    ]
  },
  {
    label: 'Results',
    title: 'One ranked reading list',
    items: [
      'Results are merged and ordered by relevance instead of split across tabs.',
      'Live counts per source, so you can see where the coverage is.',
      'PDF, image and GIF results have their own filters, so the reading list never turns into a junk drawer.',
      'Video hits show a thumbnail and open the original video page.',
      'Every card keeps its domain, source and published date.'
    ]
  },
  {
    label: 'Save and history',
    title: 'Nothing useful gets lost',
    items: [
      'Bookmark any result into a saved workspace that follows your account.',
      'Recent queries stay one click away on the home page.',
      'Signed-in searching keeps a searchable history on the account page.',
      'Searching as a guest keeps recent queries in this browser only.'
    ]
  },
  {
    label: 'Account',
    title: 'Free to start, simple to upgrade',
    items: [
      'Ten multisearch queries a day on the free tier, resetting daily.',
      'Pro removes the daily cap and unlocks unlimited saved history.',
      'Checkout through Razorpay with UPI, cards and NetBanking.',
      'Pro access activates instantly after a successful payment.',
      'Light and dark themes, both saved to your browser.'
    ]
  }
]

const COMPARISON = {
  columns: ['Inqora', 'Google Search', 'ChatGPT'],
  rows: [
    {
      label: 'Web, news, video and research in one ranked list',
      values: ['yes', 'partial', 'partial']
    },
    {
      label: 'PDF, image and GIF results from the same query',
      values: ['yes', 'partial', 'no']
    },
    {
      label: 'Domain, source type and published date on every result',
      values: ['yes', 'partial', 'no']
    },
    {
      label: 'Save results into a workspace tied to your account',
      values: ['yes', 'partial', 'no']
    },
    {
      label: 'Academic sources (arXiv, IEEE, PubMed) in the default mix',
      values: ['yes', 'no', 'no']
    },
    {
      label: 'Links first, no generated answer to fact-check',
      values: ['yes', 'yes', 'no']
    },
    {
      label: 'Free daily searches without creating an account',
      values: ['yes', 'yes', 'partial']
    }
  ]
}

const MARK_LABELS = { yes: 'Yes', no: 'No', partial: 'Partly' }

const Mark = ({ value }) => {
  const icon =
    value === 'yes' ? (
      <Check className="h-[18px] w-[18px] text-primary" aria-hidden="true" />
    ) : value === 'no' ? (
      <X className="h-[18px] w-[18px] text-on-surface-variant/45" aria-hidden="true" />
    ) : (
      <Minus className="h-[18px] w-[18px] text-on-surface-variant" aria-hidden="true" />
    )

  return (
    <span className="inline-flex items-center justify-center">
      {icon}
      <span className="sr-only">{MARK_LABELS[value]}</span>
    </span>
  )
}

const Features = () => {
  useDocumentTitle('Features')

  return (
    <main className="flex-1 w-full bg-surface">
      <PageHeader
        eyebrow="Features"
        title="What Inqora does, in one place"
        description="A single workspace for the whole search: querying, comparing, saving and keeping track of what you found."
      />

      {GROUPS.map((group, index) => (
        <section
          key={group.label}
          aria-label={group.label}
          className={`border-b border-outline-variant ${index % 2 === 1 ? 'bg-surface-subtle' : ''}`}
        >
          <div className="mx-auto flex w-full max-w-shell flex-col items-center px-gutter-lg py-section text-center md:px-page-margin">
            <SectionLabel>{group.label}</SectionLabel>
            <h2 className="mt-gutter-md max-w-2xl font-display text-headline-lg text-balance text-on-surface">
              {group.title}
            </h2>
            <ul className="mt-gutter-xl flex w-full max-w-3xl flex-col gap-3 text-left">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-lg border border-outline-variant bg-surface p-gutter-md shadow-soft"
                >
                  <Check className="mt-0.5 h-[18px] w-[18px] shrink-0 text-primary" aria-hidden="true" />
                  <span className="font-body text-body-md leading-6 text-on-surface-variant">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section aria-label="Sources" className="border-b border-outline-variant">
        <div className="mx-auto flex w-full max-w-shell flex-col items-center px-gutter-lg py-section text-center md:px-page-margin">
          <SectionLabel>Sources</SectionLabel>
          <h2 className="mt-gutter-md max-w-2xl font-display text-headline-lg text-balance text-on-surface">
            Built around four source types
          </h2>
          <p className="mt-gutter-sm max-w-xl font-body text-body-md text-on-surface-variant">
            Each one is queried with its own strategy, so you get talks, papers and fresh reporting instead of the same
            ten links every time.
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

          <div className="mt-gutter-lg flex flex-wrap items-center justify-center gap-gutter-sm">
            <LinkButton to="/sources" variant="secondary" size="sm" iconRight={ArrowRight}>
              Coverage details
            </LinkButton>
            <LinkButton to="/help" variant="ghost" size="sm" iconRight={ArrowRight}>
              Help and FAQ
            </LinkButton>
          </div>
        </div>
      </section>

      <section aria-label="Result types" className="border-b border-outline-variant bg-surface-subtle">
        <div className="mx-auto flex w-full max-w-shell flex-col items-center px-gutter-lg py-section text-center md:px-page-margin">
          <SectionLabel>Result types</SectionLabel>
          <h2 className="mt-gutter-md max-w-2xl font-display text-headline-lg text-balance text-on-surface">
            The formats come back together, not one at a time
          </h2>
          <p className="mt-gutter-sm max-w-xl font-body text-body-md text-on-surface-variant">
            Links, documents and visuals from the same query. Switch filters on the results page to look at one format
            at a time.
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

      <section aria-label="Comparison" className="border-b border-outline-variant">
        <div className="mx-auto flex w-full max-w-shell flex-col items-center px-gutter-lg py-section text-center md:px-page-margin">
          <SectionLabel>Comparison</SectionLabel>
          <h2 className="mt-gutter-md max-w-2xl font-display text-headline-lg text-balance text-on-surface">
            How Inqora compares
          </h2>
          <p className="mt-gutter-sm max-w-xl font-body text-body-md text-on-surface-variant">
            Inqora is a multisearch workspace, not a chat assistant and not a single index. Here is where that shows up
            in the default experience of each tool.
          </p>

          <div className="scrollbar-subtle mt-gutter-xl w-full max-w-3xl overflow-x-auto rounded-lg border border-outline-variant bg-surface shadow-soft">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <caption className="sr-only">Inqora compared with Google Search and ChatGPT</caption>
              <thead>
                <tr className="border-b border-outline-variant">
                  <th
                    scope="col"
                    className="px-gutter-md py-3.5 font-label text-label-sm uppercase tracking-wide text-on-surface-variant"
                  >
                    Capability
                  </th>
                  {COMPARISON.columns.map((column, index) => (
                    <th
                      key={column}
                      scope="col"
                      className={`px-gutter-md py-3.5 text-center font-label text-label-lg ${
                        index === 0 ? 'bg-primary-container/45 text-on-primary-container' : 'text-on-surface'
                      }`}
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.rows.map((row) => (
                  <tr key={row.label} className="border-b border-outline-variant last:border-b-0">
                    <th
                      scope="row"
                      className="px-gutter-md py-3.5 text-left font-body text-body-sm font-normal text-on-surface-variant"
                    >
                      {row.label}
                    </th>
                    {row.values.map((value, index) => (
                      <td
                        key={`${row.label}-${COMPARISON.columns[index]}`}
                        className={`px-gutter-md py-3.5 text-center ${
                          index === 0 ? 'bg-primary-container/25' : ''
                        }`}
                      >
                        <Mark value={value} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-gutter-lg flex flex-wrap items-center justify-center gap-gutter-sm">
            <LinkButton to="/" size="sm" iconRight={ArrowRight}>
              Start a multisearch
            </LinkButton>
            <LinkButton to="/pricing" variant="ghost" size="sm" iconRight={ArrowRight}>
              See plans
            </LinkButton>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Features
