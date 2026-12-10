import { useState } from 'react'
import { CreditCard, Lock, ShieldCheck, X } from 'lucide-react'
import { Button } from './ui'
import { formatINR } from '../lib/format'

export const RazorpayCheckoutModal = ({ open, order, plan, onSuccess, onCancel }) => {
  const [processing, setProcessing] = useState(null)

  if (!open || !order) return null

  const complete = (outcome) => {
    setProcessing(outcome)
    setTimeout(() => {
      setProcessing(null)
      if (outcome === 'success') onSuccess()
      else onCancel('Payment was cancelled before completion.')
    }, 1100)
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 px-gutter-md py-gutter-lg backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Razorpay checkout"
        className="w-full max-w-sm animate-fade-up overflow-hidden rounded-lg border border-outline-variant bg-surface shadow-elevated"
      >
        <div className="flex items-center justify-between gap-3 bg-[#3B0764] px-gutter-lg py-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-white/10">
              <ShieldCheck className="h-4 w-4 text-white" aria-hidden="true" />
            </span>
            <span className="font-headline text-title-md text-white">Razorpay Trusted Business</span>
          </div>
          <button
            type="button"
            onClick={() => onCancel('Payment was cancelled.')}
            aria-label="Close checkout"
            className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-white/80 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-gutter-md p-gutter-lg">
          <div className="flex items-center justify-between gap-3 rounded-md border border-outline-variant bg-surface-subtle px-gutter-md py-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-sm text-on-surface-variant">Inqora Membership</span>
              <span className="font-headline text-title-md text-on-surface">{plan.label}</span>
            </div>
            <span className="font-display text-headline-lg tabular-nums text-on-surface">{formatINR(plan.price)}</span>
          </div>

          <dl className="flex flex-col gap-2 rounded-md border border-outline-variant p-gutter-md">
            <div className="flex items-center justify-between gap-4">
              <dt className="font-body text-body-sm text-on-surface-variant">Order ID</dt>
              <dd className="font-label text-label-sm tabular-nums text-on-surface">{order.orderId}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="font-body text-body-sm text-on-surface-variant">Currency</dt>
              <dd className="font-label text-label-sm text-on-surface">{order.currency}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="font-body text-body-sm text-on-surface-variant">Amount (paise)</dt>
              <dd className="font-label text-label-sm tabular-nums text-on-surface">{order.amount}</dd>
            </div>
          </dl>

          <div className="flex items-center gap-2 rounded-md border border-lavender-accent/15 bg-lavender-tint px-3 py-2.5">
            <CreditCard className="h-4 w-4 shrink-0 text-lavender-accent" aria-hidden="true" />
            <span className="font-body text-body-sm text-on-secondary-container">
              Preview mode. Connect Razorpay keys in Phase 3 to process live UPI, card and NetBanking payments.
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              variant="primary"
              size="lg"
              onClick={() => complete('success')}
              disabled={Boolean(processing)}
              icon={processing === 'success' ? undefined : Lock}
            >
              {processing === 'success' ? 'Authorising payment…' : `Pay ${formatINR(plan.price)}`}
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => complete('failure')}
              disabled={Boolean(processing)}
            >
              {processing === 'failure' ? 'Cancelling…' : 'Simulate failed payment'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
