import { PageHeader } from '../components/PageHeader'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const SECTIONS = [
  {
    title: 'What we store',
    body: [
      'Account details you give us when you register: your name and email address, and your password stored only as a one-way hash.',
      'Search activity for signed-in accounts: the query text, the source filter you used, how many results came back and when you searched it.',
      'Saved items: the result title, its link, the source and domain, and a short snippet so the card still makes sense later.',
      'Membership records: the plan you bought, the amount and currency, the payment status and the identifier issued by our payment provider.',
      'A daily usage counter for free accounts, used only to enforce the free search limit.'
    ]
  },
  {
    title: 'Searching without an account',
    body: [
      'You can search as a guest. In that case your recent queries are stored in your own browser storage and are never sent to your account, because there is no account.',
      'Clearing your browser data removes guest history. Removing a single query from the home page removes that entry only.'
    ]
  },
  {
    title: 'Local storage in your browser',
    body: [
      'A session token, so you stay signed in while your token is valid.',
      'Your theme choice (light or dark).',
      'Recent guest queries, if you searched without signing in.'
    ]
  },
  {
    title: 'Service providers',
    body: [
      'Search results are retrieved from a third-party search provider, so the text of your query is sent to them to return results.',
      'Payments are processed by Razorpay. Card, UPI and NetBanking details are entered in their checkout and never reach our servers.',
      'Account data, history and saved items are hosted in a managed database service.'
    ]
  },
  {
    title: 'What we do not do',
    body: [
      'We do not sell your personal data.',
      'We do not run third-party advertising or cross-site trackers in the app.',
      'We do not read your saved items or history for anything other than showing them back to you.'
    ]
  },
  {
    title: 'Your controls',
    body: [
      'Delete any single search from your history, or clear history entirely from the account page.',
      'Remove any saved item from the saved page.',
      'Sign out to clear the session token from this browser.',
      'Removing an entire account is handled on request rather than self-service today.'
    ]
  },
  {
    title: 'Changes to this policy',
    body: [
      'If this policy changes in a meaningful way, the updated version will be published on this page with a new date.'
    ]
  }
]

const Privacy = () => {
  useDocumentTitle('Privacy Policy')

  return (
    <main className="flex-1 w-full bg-surface">
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        description="What Inqora stores, why it stores it, and how you stay in control. Last updated 9 December 2026."
      />

      <section aria-label="Privacy policy" className="mx-auto w-full max-w-3xl px-gutter-lg py-section md:px-page-margin">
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

export default Privacy
