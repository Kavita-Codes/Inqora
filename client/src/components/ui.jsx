import { Link } from 'react-router-dom'

const VARIANTS = {
  primary:
    'bg-primary text-on-primary shadow-soft hover:bg-primary-hover hover:shadow-glow active:translate-y-px disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:shadow-none',
  secondary:
    'border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle hover:border-outline',
  ghost: 'text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface',
  lavender:
    'bg-lavender-tint text-on-secondary-container border border-lavender-accent/25 hover:border-lavender-accent/45'
}

const SIZES = {
  sm: 'px-3 py-1.5 text-label-md rounded-sm',
  md: 'px-4 py-2 text-label-lg rounded',
  lg: 'px-5 py-2.5 text-label-lg rounded',
  xl: 'px-5 py-3 text-label-lg rounded'
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  className = '',
  icon: Icon,
  iconRight: IconRight,
  children,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-label transition-colors duration-state-change ease-state-change focus-ring disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {Icon ? <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" /> : null}
      {children}
      {IconRight ? <IconRight className="h-[18px] w-[18px] shrink-0" aria-hidden="true" /> : null}
    </button>
  )
}

export const LinkButton = ({
  to,
  variant = 'primary',
  size = 'md',
  className = '',
  icon: Icon,
  iconRight: IconRight,
  children,
  ...props
}) => {
  return (
    <Link
      to={to}
      className={`inline-flex items-center justify-center gap-2 font-label transition-colors duration-state-change ease-state-change focus-ring ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {Icon ? <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" /> : null}
      {children}
      {IconRight ? <IconRight className="h-[18px] w-[18px] shrink-0" aria-hidden="true" /> : null}
    </Link>
  )
}

export const Chip = ({ active = false, className = '', icon: Icon, children, ...props }) => (
  <button
    type="button"
    aria-pressed={active}
    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-label text-label-md transition-colors duration-state-change ease-state-change focus-ring ${
      active
        ? 'border-sky-blue/30 bg-primary-container text-on-primary-container'
        : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'
    } ${className}`}
    {...props}
  >
    {Icon ? <Icon className="h-[15px] w-[15px] shrink-0" aria-hidden="true" /> : null}
    {children}
  </button>
)

export const Badge = ({ tone = 'neutral', className = '', children }) => {
  const tones = {
    neutral: 'bg-surface-container text-on-surface-variant',
    sky: 'bg-primary-container text-on-primary-container',
    lavender: 'bg-lavender-tint text-on-secondary-container border border-lavender-accent/20',
    success: 'bg-success-container text-success',
    warning: 'bg-warning-container text-warning',
    danger: 'bg-danger-container text-danger'
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-label text-label-sm ${tones[tone]} ${className}`}>
      {children}
    </span>
  )
}

export const Card = ({ className = '', children, ...props }) => (
  <div className={`rounded-lg border border-outline-variant bg-surface shadow-soft ${className}`} {...props}>
    {children}
  </div>
)

export const SectionLabel = ({ children, className = '' }) => (
  <span className={`font-label text-label-sm uppercase tracking-[0.08em] text-on-surface-variant ${className}`}>
    {children}
  </span>
)
