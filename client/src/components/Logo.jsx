import { Link } from 'react-router-dom'

export const Logo = ({ to = '/', showWordmark = true, className = '' }) => {
  const content = (
    <>
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
        <rect x="2" y="2" width="14" height="14" rx="4" fill="#7E22CE" />
        <rect x="8" y="8" width="14" height="14" rx="4" fill="#F3E8FF" stroke="#A855F7" strokeWidth="1.5" />
        <circle cx="15" cy="15" r="2.25" fill="#A855F7" />
      </svg>
      {showWordmark ? (
        <span className="font-headline text-[18px] tracking-tight text-on-surface">Inqora</span>
      ) : null}
    </>
  )

  const classes = `inline-flex items-center gap-2.5 rounded-sm focus-ring ${className}`

  if (to) {
    return (
      <Link to={to} className={classes} aria-label="Inqora home">
        {content}
      </Link>
    )
  }

  return (
    <span className={classes} aria-label="Inqora">
      {content}
    </span>
  )
}
