import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BadgeCheck, Clock3, LogOut, Receipt, RefreshCw, Sparkles, Trash2 } from 'lucide-react'
import { RowSkeleton } from '../components/Skeletons'
import { EmptyState } from '../components/EmptyState'
import { Badge, Button, SectionLabel } from '../components/ui'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { PLAN_LABELS } from '../constants/plans'
import { daysBetween, formatDate, formatDateTime, formatINR, initials, relativeTime } from '../lib/format'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { sourceTone } from '../constants/sources'

const TABS = [
  { id: 'history', label: 'Recent Search History' },
  { id: 'receipts', label: 'Payment Receipts' }
]

const Account = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { user, logout, refresh, isPro } = useAuth()

  useDocumentTitle('Account')

  const [tab, setTab] = useState('history')
  const [history, setHistory] = useState([])
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [removingId, setRemovingId] = useState(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const [historyData, paymentsData] = await Promise.all([api.getHistory(), api.getPayments()])
        if (!active) return
        setHistory(historyData.history || [])
        setPayments(paymentsData.payments || [])
      } catch {
        /* ignore */
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const membership = user?.membership || { plan: 'free', status: 'active' }
  const planLabel = PLAN_LABELS[membership.plan] || 'Free'
  const active = membership.plan !== 'free' && membership.status === 'active'
  const remainingDays = membership.endDate ? daysBetween(new Date(), membership.endDate) : 0

  const handleLogout = () => {
    logout()
    toast.success('Signed out of Inqora.')
    navigate('/')
  }

  const removeHistory = async (id) => {
    setRemovingId(id)
    try {
      await api.deleteHistory(id)
      setHistory((current) => current.filter((item) => item.id !== id))
      toast.info('Search removed from history.')
    } catch (error) {
      toast.error(error.message || 'Could not remove this entry.')
    } finally {
      setRemovingId(null)
    }
  }

  const rerun = (item) => {
    navigate(`/search?q=${encodeURIComponent(item.query)}&source=${item.sourceFilter || 'All'}`)
  }

  return (
    <main className="flex-1 w-full bg-surface-subtle">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-gutter-lg px-gutter-lg py-section md:px-page-margin">
        <header className="flex flex-col gap-1.5">
          <SectionLabel>Your workspace</SectionLabel>
          <h1 className="font-display text-display-lg-mobile text-balance text-on-surface md:text-display-lg">
            Account &amp; membership
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Manage your plan, review daily usage and revisit every multisearch you have run.
          </p>
        </header>

        <section
          aria-label="User profile"
          className="flex flex-wrap items-center justify-between gap-gutter-md rounded-lg border border-outline-variant bg-surface p-gutter-xl shadow-soft"
        >
          <div className="flex min-w-0 items-center gap-gutter-md">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-blue to-lavender-accent font-headline text-title-md text-on-primary shadow-soft">
              {initials(user?.name)}
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <h2 className="truncate font-headline text-headline-lg text-on-surface">{user?.name}</h2>
              <p className="truncate font-body text-body-md text-on-surface-variant">{user?.email}</p>
            </div>
          </div>
          <Button variant="secondary" size="md" icon={LogOut} onClick={handleLogout} className="shrink-0">
            Sign out
          </Button>
        </section>

        <section
          aria-label="Membership status"
          className="rounded-lg border border-outline-variant bg-surface p-gutter-xl shadow-card"
        >
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-start justify-between gap-gutter-md">
              <div className="flex items-start gap-gutter-md">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-lavender-tint text-lavender-accent">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-headline text-title-md text-on-surface">
                      {active ? `${planLabel} Membership` : 'Free Plan'}
                    </h2>
                    <Badge tone={active ? 'lavender' : membership.status === 'expired' ? 'warning' : 'neutral'}>
                      {active ? 'Active' : membership.status === 'expired' ? 'Expired' : 'Free tier'}
                    </Badge>
                  </div>
                  <p className="max-w-xl font-body text-body-md text-on-surface-variant">
                    {active
                      ? 'Unlimited parallel multisearch queries and synced saved history across all sources.'
                      : 'You are on the free tier with 10 multisearch queries per day. Upgrade for unlimited access.'}
                  </p>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                icon={Sparkles}
                className="shrink-0"
                onClick={() => navigate('/pricing')}
              >
                {active ? 'Upgrade / Renew Plan' : 'Upgrade to Pro'}
              </Button>
            </div>

            <dl className="grid grid-cols-1 gap-gutter-md border-t border-outline-variant pt-gutter-md sm:grid-cols-3">
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-on-surface-variant">Start date</dt>
                <dd className="font-label text-label-md tabular-nums text-on-surface">
                  {membership.startDate ? formatDate(membership.startDate) : '-'}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-on-surface-variant">
                  {active ? 'Expiry date' : 'Renewal date'}
                </dt>
                <dd className="font-label text-label-md tabular-nums text-on-surface">
                  {membership.endDate ? formatDate(membership.endDate) : '-'}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-on-surface-variant">
                  {active ? 'Remaining days' : 'Daily allowance'}
                </dt>
                <dd className="font-label text-label-md tabular-nums text-on-surface">
                  {active ? `${remainingDays} days` : '10 searches / day'}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section aria-label="Account activity" className="overflow-hidden rounded-lg border border-outline-variant bg-surface shadow-soft">
          <div role="tablist" aria-label="Account sections" className="flex items-center gap-2 border-b border-outline-variant bg-surface px-gutter-xl">
            {TABS.map((item) => {
              const selected = tab === item.id
              return (
                <button
                  key={item.id}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`relative border-b-2 px-2 py-3.5 font-label text-label-md transition-colors duration-state-change ${
                    selected ? 'border-sky-blue text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          {loading ? (
            <div className="p-gutter-xl">
              <RowSkeleton count={3} />
            </div>
          ) : tab === 'history' ? (
            history.length === 0 ? (
              <div className="p-gutter-xl">
                <EmptyState
                  icon={Clock3}
                  title="No search history yet"
                  description="Your multisearch queries will appear here so you can re-run them in one click."
                  action={{ label: 'Start searching', to: '/' }}
                />
              </div>
            ) : (
              <div className="divide-y divide-outline-variant">
                {history.slice(0, 12).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-gutter-md px-gutter-xl py-4 transition-colors duration-state-change hover:bg-surface-subtle"
                  >
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="truncate font-label text-label-lg text-on-surface">{item.query}</span>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 font-label text-label-sm ${sourceTone[item.sourceFilter] || sourceTone.Web}`}>
                          {item.sourceFilter === 'All' ? 'All sources' : item.sourceFilter}
                        </span>
                        <span className="font-body text-body-sm tabular-nums text-on-surface-variant">
                          {formatDateTime(item.createdAt)} · {item.resultCount} results
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Button variant="ghost" size="sm" icon={RefreshCw} onClick={() => rerun(item)}>
                        Run again
                      </Button>
                      <button
                        type="button"
                        onClick={() => removeHistory(item.id)}
                        disabled={removingId === item.id}
                        aria-label={`Remove ${item.query} from history`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-on-surface-variant transition-colors duration-state-change hover:bg-surface-subtle hover:text-error disabled:opacity-50"
                      >
                        <Trash2 className="h-[17px] w-[17px]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : payments.length === 0 ? (
            <div className="p-gutter-xl">
              <EmptyState
                icon={Receipt}
                title="No payment receipts yet"
                description="Once you purchase a membership, your Razorpay receipts and order IDs will be listed here."
                action={{ label: 'View plans', to: '/pricing' }}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-subtle text-left">
                    {['Order ID', 'Plan', 'Amount', 'Date', 'Status'].map((heading) => (
                      <th key={heading} className="px-gutter-xl py-3 font-label text-label-sm uppercase tracking-[0.06em] text-on-surface-variant">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="transition-colors duration-state-change hover:bg-surface-subtle">
                      <td className="px-gutter-xl py-3.5 font-label text-label-sm tabular-nums text-on-surface">
                        {payment.razorpayOrderId}
                      </td>
                      <td className="px-gutter-xl py-3.5 font-label text-label-md text-on-surface">
                        {PLAN_LABELS[payment.plan] || payment.plan}
                      </td>
                      <td className="px-gutter-xl py-3.5 font-label text-label-md tabular-nums text-on-surface">
                        {formatINR(payment.amount / 100)}
                      </td>
                      <td className="px-gutter-xl py-3.5 font-body text-body-sm tabular-nums text-on-surface-variant">
                        {formatDate(payment.createdAt)}
                      </td>
                      <td className="px-gutter-xl py-3.5">
                        <Badge
                          tone={
                            payment.status === 'paid' ? 'lavender' : payment.status === 'failed' ? 'danger' : 'warning'
                          }
                        >
                          {payment.status === 'paid' ? (
                            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : null}
                          {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {isPro ? (
          <p className="text-center font-body text-body-sm text-on-surface-variant">
            Your Pro membership renews automatically when you purchase another plan. Last synced {relativeTime(new Date())}.
          </p>
        ) : null}
      </div>
    </main>
  )
}

export default Account
