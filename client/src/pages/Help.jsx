import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { LinkButton, SectionLabel } from '../components/ui'
import { FREE_DAILY_LIMIT } from '../constants/plans'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const STEPS = [
  {
    title: 'Search',
    body: 'Type a question into the bar on the home page and press Enter. Web, news, videos and research are queried together.'
  },
  {
    title: 'Compare',
    body: 'The results page shows one ranked list with counts per source. Use the filter chips when you want a single source.'
  },
  {
    title: 'Save',
    body: 'Bookmark a result with the bookmark button. Saved items collect on the saved page for your account.'
  },
  {
    title: 'Upgrade when you need more',
    body: `The free tier includes ${FREE_DAILY_LIMIT} searches a day. Pro removes the cap and keeps your saved history.`
  }
]

const COMPARISON = [
  { label: 'Daily multisearch queries', free: `${FREE_DAILY_LIMIT} per day`, pro: 'Unlimited' },
  { label: 'Sources per search', free: 'Web, News, Videos, Research', pro: 'Web, News, Videos, Research' },
  { label: 'Saved bookmarks', free: 'Included', pro: 'Included' },
  { label: 'Search history', free: 'Recent queries in your browser', pro: 'Unlimited retention' },
  { label: 'Priority indexing', free: 'Standard queue', pro: 'Priority queue' },
  { label: 'Academic paper indexing', free: 'Standard', pro: 'Included' },
  { label: 'New source connectors', free: 'When released', pro: 'Early access' }
]

const FAQS = [
  {
    q: 'How do I run a search?',
    a: 'Type into the search bar on the home page and press Enter, or click Search. You can also press / anywhere on the page to focus the search box.'
  },
  {
    q: 'Why are there results from sources I did not ask for?',
    a: 'Every search covers all four source types by default. Switch to a single source from the filter chips on the results page if you want a narrower view.'
  },
  {
    q: 'How many searches do I get for free?',
    a: `Free accounts get ${FREE_DAILY_LIMIT} multisearch queries every day. The counter resets daily, so you can keep searching without paying.`
  },
  {
    q: 'Do I need an account?',
    a: 'No. You can search as a guest, and your recent queries are stored in this browser. Sign in to keep history in your account and sync saved items across devices.'
  },
  {
    q: 'What happens when my free searches run out?',
    a: 'You can keep browsing and opening results. New searches become available again when your daily count resets, or immediately with a Pro plan.'
  },
  {
    q: 'How do I save something?',
    a: 'Use the bookmark button on any result card. Saved items appear on the saved page, where you can also remove anything you no longer want.'
  },
  {
    q: 'Can I change my plan later?',
    a: 'Yes. You can upgrade, renew or pick a different plan at any time. If a plan is still active, the new period extends from your current expiry date.'
  },
  {
    q: 'Which payment methods work?',
    a: 'Checkout is handled by Razorpay and supports UPI, major credit and debit cards, and NetBanking.'
  }
]

const TIPS = [
  'Press / anywhere to jump into the search box.',
  'Use the theme button in the navbar to switch light and dark.',
  'Filter chips on the results page show live counts per source.',
  'Guest searches stay in this browser under recent queries.'
]

const Help = () => {
  const [openFaq, setOpenFaq] = useState(0)

  useDocumentTitle('Help')

  return (
    <main className="flex-1 w-full bg-surface">
      <PageHeader
        eyebrow="Help"
        title="How can we help?"
        description="Quick start, free versus Pro, and answers to the questions that come up most."
      />

      <section aria-label="Quick start" className="border-b border-outline-variant">
        <div className="mx-auto flex w-full max-w-shell flex-col items-center px-gutter-lg py-section text-center md:px-page-margin">
          <SectionLabel>Quick start</SectionLabel>
          <h2 className="mt-gutter-md max-w-2xl font-display text-headline-lg text-balance text-on-surface">
            Four steps to a full search
          </h2>

          <ol className="mt-gutter-xl grid w-full max-w-4xl grid-cols-1 gap-gutter-md text-left sm:grid-cols-2">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex gap-gutter-md rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-soft"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container font-label text-label-md tabular-nums text-on-primary-container">
                  {index + 1}
                </span>
                <div className="flex flex-col gap-1.5">
                  <span className="font-headline text-title-md text-on-surface">{step.title}</span>
                  <span className="font-body text-body-sm leading-6 text-on-surface-variant">{step.body}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-label="Free versus Pro" className="border-b border-outline-variant bg-surface-subtle">
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-gutter-lg py-section text-center md:px-page-margin">
          <SectionLabel>Plans</SectionLabel>
          <h2 className="mt-gutter-md font-display text-headline-lg text-balance text-on-surface">Free versus Pro</h2>
          <p className="mt-gutter-sm max-w-xl font-body text-body-md text-on-surface-variant">
            A side-by-side look at what each one includes.
          </p>

          <div className="mt-gutter-xl w-full overflow-hidden rounded-lg border border-outline-variant bg-surface shadow-soft">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-subtle">
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-sm uppercase tracking-[0.08em] text-on-surface-variant">
                    Included
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-on-surface">
                    Free
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-lavender-accent">
                    Pro
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.label} className="border-b border-outline-variant last:border-b-0">
                    <th scope="row" className="px-gutter-lg py-gutter-md font-body text-body-sm font-normal text-on-surface-variant">
                      {row.label}
                    </th>
                    <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-on-surface-variant">{row.free}</td>
                    <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-on-surface">{row.pro}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <LinkButton to="/pricing" variant="secondary" size="sm" className="mt-gutter-lg" iconRight={ArrowRight}>
            See plan pricing
          </LinkButton>
        </div>
      </section>

      <section aria-label="Frequently asked questions" className="border-b border-outline-variant">
        <div className="mx-auto flex w-full max-w-3xl flex-col px-gutter-lg py-section md:px-page-margin">
          <div className="flex flex-col items-center gap-gutter-sm text-center">
            <SectionLabel>FAQ</SectionLabel>
            <h2 className="font-display text-headline-lg text-balance text-on-surface">Frequently asked questions</h2>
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
        </div>
      </section>

      <section aria-label="Tips" className="border-b border-outline-variant bg-surface-subtle">
        <div className="mx-auto flex w-full max-w-shell flex-col items-center px-gutter-lg py-gutter-xl text-center md:px-page-margin">
          <SectionLabel>Good to know</SectionLabel>
          <ul className="mt-gutter-md flex w-full max-w-3xl flex-wrap items-center justify-center gap-x-gutter-lg gap-y-2">
            {TIPS.map((tip) => (
              <li key={tip} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="font-body text-body-sm text-on-surface-variant">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}

export default Help
