import { PageHeader } from '../components/PageHeader'
import { FREE_DAILY_LIMIT } from '../constants/plans'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const SECTIONS = [
  {
    title: 'Using Inqora',
    body: [
      'Inqora is a multisearch workspace. You type a query and we return results from web, news, video and research sources in one place.',
      'Search results and the pages behind them belong to their original publishers. Inqora shows links, titles and short snippets so you can decide what to open.'
    ]
  },
  {
    title: 'Accounts',
    body: [
      'You can search without an account. Creating one keeps your history, saved items and membership tied to you across devices.',
      'Keep your sign-in details private. You are responsible for activity that happens through your account.',
      'We may suspend an account that is used to attack the service, to resell access, or to break the rules below.'
    ]
  },
  {
    title: 'Free tier and Pro plans',
    body: [
      `Free accounts get ${FREE_DAILY_LIMIT} multisearch queries per day. The count resets daily and no payment is required.`,
      'Pro plans are sold for fixed periods: 1 month, 6 months or 1 year. Access starts as soon as a payment succeeds and expires at the end of the period you bought.',
      'Prices are shown in Indian Rupees and may change for future purchases. The price you paid stays valid for the period you already bought.',
      'Plans are prepaid and do not renew automatically. You choose when to renew.'
    ]
  },
  {
    title: 'Payments',
    body: [
      'Payments are processed by Razorpay using UPI, credit and debit cards, and NetBanking.',
      'We store a record of your plan, the amount and the payment reference so your membership can be verified and renewed.',
      'We never receive or store your full card or UPI credentials.'
    ]
  },
  {
    title: 'Acceptable use',
    body: [
      'Do not use automated scripts or bulk requests to scrape the service.',
      'Do not resell, rebrand or redistribute Inqora access as your own product.',
      'Do not use the service for anything unlawful, or to reproduce third-party content in a way that breaks that publisher terms.',
      'Do not attempt to bypass the daily limits, the membership check or the authentication layer.'
    ]
  },
  {
    title: 'Availability',
    body: [
      'Results depend on third-party sources. Those sources can change, rate-limit requests or return nothing for a query.',
      'The service is provided as is. We work to keep it available and accurate, but we do not guarantee that every source returns results for every query.'
    ]
  },
  {
    title: 'Changes to these terms',
    body: [
      'If these terms change in a meaningful way, the updated version will be published on this page with a new date. Continuing to use Inqora means you accept the updated terms.'
    ]
  }
]

const Terms = () => {
  useDocumentTitle('Terms of Service')

  return (
    <main className="flex-1 w-full bg-surface">
      <PageHeader
        eyebrow="Legal"
        title="Terms of Service"
        description="The short version: use Inqora fairly, keep your account secure, and Pro plans are prepaid for a fixed period. Last updated 9 December 2026."
      />

      <section aria-label="Terms of service" className="mx-auto w-full max-w-3xl px-gutter-lg py-section md:px-page-margin">
        <div className="flex flex-col gap-gutter-xl">
          {SECTIONS.map((section) => (
            <div key={section.title} className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-lg text-on-surface">{section.title}</h2>
              <ul className="flex flex-col gap-3">
                {section.body.map((line) => (
                  <li key={line} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lavender-accent" aria-hidden="true" />
                    <span className="font-body text-body-md leading-6 text-on-surface-variant">{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

export default Terms
