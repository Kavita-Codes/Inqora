import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Loader2, Lock, ShieldCheck, User } from 'lucide-react'
import { RazorpayCheckoutModal } from '../components/RazorpayCheckoutModal'
import { Button } from '../components/ui'
import { getPlan } from '../constants/plans'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { api, isMockApi } from '../services/api'
import { addDays, formatDate, formatINR, initials } from '../lib/format'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })

const Checkout = () => {
  const [params] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const toast = useToast()
  const { user, updateUser, refresh } = useAuth()

  useDocumentTitle('Checkout')

  const planId = params.get('plan') || location.state?.plan || ''
  const plan = useMemo(() => getPlan(planId), [planId])

  const [order, setOrder] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (!plan) navigate('/pricing', { replace: true })
  }, [plan, navigate])

  const dates = useMemo(() => {
    if (!plan) return null
    const start = new Date()
    return { start, end: addDays(start, plan.days) }
  }, [plan])

  const finalize = useCallback(
    async (razorpayOrderId, razorpayPaymentId) => {
      try {
        const result = await api.verifyPayment({
          razorpay_order_id: razorpayOrderId,
          razorpay_payment_id: razorpayPaymentId,
          razorpay_signature: 'mock_signature_verified'
        })
        if (result?.user) updateUser(result.user)
        await refresh()
        toast.success(`Membership activated. ${plan.label} plan is now active.`)
        navigate('/account')
      } catch (error) {
        toast.error(error.message || 'Payment verification failed.')
      }
    },
    [navigate, plan, refresh, toast, updateUser]
  )

  const openCheckout = async () => {
    if (!plan) return
    setProcessing(true)
    try {
      const created = await api.createOrder({ plan: plan.id })

      if (isMockApi || created.mock) {
        setOrder(created)
        setModalOpen(true)
        return
      }

      const loaded = await loadRazorpayScript()
      if (!loaded) {
        toast.error('Unable to load Razorpay checkout. Check your connection.')
        return
      }

      const razorpay = new window.Razorpay({
        key: created.keyId,
        amount: created.amount,
        currency: created.currency,
        name: 'Inqora',
        description: `${plan.label} membership`,
        order_id: created.orderId,
        prefill: { name: user?.name, email: user?.email },
        theme: { color: '#7C3AED' },
        handler: (response) =>
          finalize(response.razorpay_order_id, response.razorpay_payment_id),
        modal: {
          ondismiss: () => toast.info('Payment window closed before completion.')
        }
      })
      razorpay.open()
    } catch (error) {
      toast.error(error.message || 'Could not start checkout.')
    } finally {
      setProcessing(false)
    }
  }

  if (!plan || !dates) return null

  return (
    <main className="flex flex-1 flex-col bg-surface-subtle">
      <div className="border-b border-outline-variant bg-surface">
        <div className="mx-auto flex w-full max-w-shell items-center justify-between px-gutter-lg py-3 md:px-page-margin">
          <Link
            to="/pricing"
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-on-surface-variant transition-colors duration-state-change hover:text-on-surface focus-ring"
          >
            <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
            Back to plans
          </Link>
          <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant">
            <Lock className="h-[14px] w-[14px]" aria-hidden="true" />
            Secure checkout
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-gutter-lg py-section">
        <div className="flex w-full max-w-lg flex-col gap-gutter-md">
          <div className="flex flex-col gap-1 pb-1">
            <h1 className="font-headline text-headline-lg text-balance text-on-surface">Confirm your membership</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Review your selected plan and account details before completing payment.
            </p>
          </div>

          <section
            aria-label="Order summary"
            className="flex flex-col gap-gutter-lg rounded-lg border border-outline-variant bg-surface p-gutter-xl shadow-card"
          >
            <div className="flex items-center justify-between gap-2 border-b border-outline-variant pb-gutter-md">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-headline text-title-md text-on-surface">{plan.label} Membership</h2>
                {plan.badge ? (
                  <span className="rounded-full border border-lavender-accent/20 bg-lavender-tint px-2.5 py-0.5 font-label text-label-sm text-on-secondary-container">
                    {plan.badge}
                  </span>
                ) : null}
              </div>
              <Link
                to="/pricing"
                className="shrink-0 font-label text-label-md text-primary transition-colors duration-state-change hover:text-primary-hover"
              >
                Change plan
              </Link>
            </div>

            <dl className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-4">
                <dt className="font-body text-body-md text-on-surface-variant">Validity duration</dt>
                <dd className="font-label text-label-md tabular-nums text-on-surface">{plan.durationLabel}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-body text-body-md text-on-surface-variant">Start date</dt>
                <dd className="font-label text-label-md tabular-nums text-on-surface">{formatDate(dates.start)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-body text-body-md text-on-surface-variant">End date</dt>
                <dd className="font-label text-label-md tabular-nums text-on-surface">{formatDate(dates.end)}</dd>
              </div>
            </dl>

            <div className="flex items-baseline justify-between gap-4 border-t border-outline-variant pt-gutter-md">
              <div className="flex flex-col gap-0.5">
                <span className="font-headline text-title-md text-on-surface">Total payable</span>
                <span className="font-body text-body-sm text-on-surface-variant">Inclusive of applicable taxes</span>
              </div>
              <span className="font-display text-display-lg-mobile tabular-nums text-on-surface">
                {formatINR(plan.price)}
              </span>
            </div>
          </section>

          <section
            aria-label="Account details"
            className="flex items-center justify-between gap-gutter-md rounded-lg border border-outline-variant bg-surface px-gutter-xl py-gutter-md shadow-soft"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lavender-tint font-label text-label-md text-lavender-accent">
                {initials(user?.name) || <User className="h-4 w-4" aria-hidden="true" />}
              </div>
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-label text-label-md text-on-surface">{user?.name}</span>
                <span className="truncate font-body text-body-sm text-on-surface-variant">{user?.email}</span>
              </div>
            </div>
            <span className="shrink-0 rounded-full border border-outline-variant bg-surface-subtle px-2.5 py-0.5 font-label text-label-sm text-on-surface-variant">
              Signed in
            </span>
          </section>

          <div className="flex flex-col gap-2.5 pt-1">
            <Button variant="primary" size="xl" onClick={openCheckout} disabled={processing} iconRight={processing ? undefined : ArrowRight}>
              {processing ? <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" /> : null}
              {processing ? 'Opening Razorpay…' : 'Pay with Razorpay'}
            </Button>
            <Button variant="secondary" size="lg" onClick={() => navigate('/pricing')}>
              Cancel
            </Button>
          </div>

          <div className="flex items-center justify-center gap-1.5 pt-1">
            <Lock className="h-[15px] w-[15px] text-on-surface-variant" aria-hidden="true" />
            <span className="font-body text-body-sm text-on-surface-variant">
              Secured by Razorpay · UPI, Cards and NetBanking
            </span>
          </div>

          <div className="flex items-center justify-center gap-1.5">
            <ShieldCheck className="h-[15px] w-[15px] text-lavender-accent" aria-hidden="true" />
            <span className="font-body text-body-sm text-on-surface-variant">
              Cancel anytime. Your plan stays active for the full {plan.days}-day period.
            </span>
          </div>
        </div>
      </div>

      <RazorpayCheckoutModal
        open={modalOpen}
        order={order}
        plan={plan}
        onCancel={(message) => {
          setModalOpen(false)
          setOrder(null)
          if (message) toast.info(message)
        }}
        onSuccess={async () => {
          const pending = order
          setModalOpen(false)
          await finalize(pending.orderId, `pay_${pending.orderId.slice(6)}`)
          setOrder(null)
        }}
      />
    </main>
  )
}

export default Checkout
