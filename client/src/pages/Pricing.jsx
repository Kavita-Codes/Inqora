import { useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  Check,
  CreditCard,
  Headphones,
  Layers,
  ShieldCheck,
  Sparkles,
  Zap
} from 'lucide-react'
import { useState } from 'react'
import { PLANS, PLAN_ORDER } from '../constants/plans'
import { useAuth } from '../context/AuthContext'
import { formatINR } from '../lib/format'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const BENEFITS = [
  { icon: Layers, label: 'Unlimited multisearch', hint: 'No daily caps' },
  { icon: Zap, label: 'Parallel source querying', hint: 'Web · News · Videos · Research' },
  { icon: BadgeCheck, label: 'Unlimited bookmarks', hint: 'Sync across devices' },
  { icon: ShieldCheck, label: 'Ad-free workspace', hint: 'Zero clutter' }
]

const TRUST = [
  { icon: CreditCard, label: 'Secured by Razorpay', hint: 'UPI, Cards & NetBanking' },
  { icon: Zap, label: 'Instant activation', hint: 'Access within seconds' },
  { icon: Headphones, label: 'Human support', hint: 'Real help when you need it' },
  { icon: ShieldCheck, label: 'No lock-in', hint: 'Your data stays yours' }
]

const FAQS = [
  {
    q: 'What happens after my free searches run out?',
    a: 'You get 10 multisearch queries every day on the free tier. They reset each day at midnight, so you can keep searching without ever paying.'
  },
  {
    q: 'Can I switch plans later?',
    a: 'Yes. You can upgrade, renew or change your plan at any time. If a plan is still active, the new period extends from your current expiry date.'
  },
  {
    q: 'Which payment methods can I use?',
    a: 'Checkout is handled by Razorpay and supports UPI, all major credit and debit cards, and NetBanking.'
  },
  {
    q: 'Is my search history private?',
    a: 'Your history and saved items belong to your account only. They are never shared and you can remove any entry at any time.'
  }
]

const Pricing = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { user, isPro } = useAuth()
  const currentPlan = user?.membership?.plan
  const [openFaq, setOpenFaq] = useState(0)

  useDocumentTitle('Membership & Pricing')

  const choosePlan = (planId) => {
    if (!user) {
      toast.info('Sign in to continue to checkout.')
      navigate('/auth', { state: { from: `/checkout?plan=${planId}` } })
      return
    }
    if (isPro && currentPlan === planId) {
      toast.info('This is your current active plan.')
      return
    }
    navigate(`/checkout?plan=${planId}`)
  }

  const cadence = (planId) => (planId === '1_month' ? 'month' : planId === '6_months' ? '6 months' : 'year')

  return (
    <main className="flex-1 w-full bg-surface">
      <section className="border-b border-outline-variant">
        <div className="mx-auto flex w-full max-w-shell flex-col items-center gap-4 px-gutter-lg py-section text-center md:px-page-margin">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-lavender-accent/20 bg-lavender-tint/80 px-3 py-1 font-label text-label-sm text-on-secondary-container backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Inqora Membership
          </span>
          <h1 className="max-w-2xl font-display text-display-lg-mobile text-balance text-on-surface md:text-display-lg">
            Pick a plan and unlock <span className="accent-text">unlimited multisearch</span>
          </h1>
          <p className="max-w-xl font-body text-body-lg text-on-surface-variant">
            Start free with 10 searches a day. Go Pro for uncapped parallel querying, unlimited bookmarks and an
            ad-free research workspace.
          </p>
        </div>
      </section>

      <section aria-label="Pro benefits" className="mx-auto w-full max-w-shell px-gutter-lg py-gutter-xl md:px-page-margin">
        <div className="grid grid-cols-2 gap-gutter-md lg:grid-cols-4">
          {BENEFITS.map((benefit) => (
            <div
              key={benefit.label}
              className="flex items-center gap-3 rounded-lg border border-outline-variant bg-surface p-gutter-md shadow-soft"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary-container text-primary">
                <benefit.icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="font-label text-label-lg text-on-surface">{benefit.label}</span>
                <span className="truncate font-body text-body-sm text-on-surface-variant">{benefit.hint}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-label="Membership plans"
        className="mx-auto w-full max-w-shell px-gutter-lg pb-section md:px-page-margin"
      >
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
          {PLAN_ORDER.map((planId) => {
            const plan = PLANS[planId]
            const isCurrent = isPro && currentPlan === planId
            return (
              <article
                key={plan.id}
                className={`relative flex h-full flex-col justify-between gap-gutter-lg rounded-lg p-gutter-xl ${
                  plan.highlight
                    ? 'border-2 border-lavender-accent/40 bg-lavender-tint/40 shadow-elevated md:-translate-y-2'
                    : 'border border-outline-variant bg-surface shadow-soft card-lift'
                }`}
              >
                {plan.badge ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-lavender-accent px-3.5 py-1 font-label text-label-sm text-on-secondary shadow-glow">
                    {plan.badge}
                  </span>
                ) : null}

                <div className="flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-headline text-headline-lg text-on-surface">{plan.label}</h2>
                    {!plan.badge ? (
                      <span className="font-label text-label-sm text-on-surface-variant">{cadence(plan.id)}</span>
                    ) : null}
                  </div>

                  <div
                    className={`flex flex-col gap-1 border-b pb-gutter-md ${
                      plan.highlight ? 'border-lavender-accent/20' : 'border-outline-variant'
                    }`}
                  >
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display text-display-lg-mobile tabular-nums text-on-surface">
                        {formatINR(plan.price)}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">/ {cadence(plan.id)}</span>
                    </div>
                    <span
                      className={`font-label text-label-sm tabular-nums ${
                        plan.highlight ? 'text-lavender-accent' : 'text-on-surface-variant'
                      }`}
                    >
                      {plan.perMonth}
                    </span>
                  </div>

                  <ul className="flex flex-col gap-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check
                          className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${
                            plan.highlight ? 'text-lavender-accent' : 'text-primary'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={`font-body text-body-md ${
                            plan.highlight ? 'text-on-surface' : 'text-on-surface-variant'
                          }`}
                        >
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => choosePlan(plan.id)}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded px-5 py-3 font-label text-label-lg transition-all duration-state-change ease-state-change focus-ring ${
                    isCurrent
                      ? 'border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle'
                      : plan.highlight
                        ? 'bg-lavender-accent text-on-secondary hover:brightness-110 shadow-glow'
                        : 'bg-primary text-on-primary hover:bg-primary-hover'
                  }`}
                >
                  {isCurrent ? 'Current plan' : 'Choose plan'}
                </button>
              </article>
            )
          })}
        </div>

        <p className="mt-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
          Instant activation · Secured by Razorpay (UPI, Cards, NetBanking) · Cancel anytime
        </p>
      </section>

      <section aria-label="Trust" className="border-y border-outline-variant bg-surface-subtle">
        <div className="mx-auto grid w-full max-w-shell grid-cols-2 gap-gutter-lg px-gutter-lg py-gutter-xl md:grid-cols-4 md:px-page-margin">
          {TRUST.map((item) => (
            <div key={item.label} className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-surface text-primary shadow-soft">
                <item.icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="font-label text-label-md text-on-surface">{item.label}</span>
                <span className="font-body text-body-sm text-on-surface-variant">{item.hint}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Frequently asked questions" className="mx-auto w-full max-w-3xl px-gutter-lg py-section md:px-page-margin">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="font-display text-headline-lg text-balance text-on-surface">Frequently asked questions</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Everything you need to know before upgrading.
          </p>
        </div>
        <div className="mt-gutter-xl flex flex-col gap-3">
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
      </section>
    </main>
  )
}

export default Pricing
