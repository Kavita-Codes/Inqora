import { Zap } from 'lucide-react'
import { Link } from 'react-router-dom'

export const UsageIndicator = ({ usage, className = '' }) => {
  if (!usage) return null

  if (usage.unlimited) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-lavender-accent/20 bg-lavender-tint px-2.5 py-1 font-label text-label-sm text-on-secondary-container">
          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
          Pro Unlimited
        </span>
      </div>
    )
  }

  const nearLimit = usage.remaining <= 3

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      <span className="font-label text-label-sm tabular-nums text-on-surface-variant">
        {usage.remaining}/{usage.limit} free searches left today
      </span>
      <span
        className={`rounded-full border px-2.5 py-1 font-label text-label-sm ${
          nearLimit
            ? 'border-warning/30 bg-warning-container text-warning'
            : 'border-lavender-accent/15 bg-lavender-tint text-on-secondary-container'
        }`}
      >
        {nearLimit ? 'Almost out' : 'Free plan'}
      </span>
      <Link
        to="/pricing"
        className="font-label text-label-sm text-primary transition-colors duration-state-change hover:text-primary-hover"
      >
        Upgrade
      </Link>
    </div>
  )
}
