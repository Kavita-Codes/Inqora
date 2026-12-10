import { Link } from 'react-router-dom'

export const EmptyState = ({ icon: Icon, title, description, action, className = '' }) => (
  <div className={`flex flex-col items-center gap-gutter-md rounded-lg border border-outline-variant bg-surface p-section text-center shadow-soft ${className}`}>
    {Icon ? (
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-lavender-tint text-lavender-accent">
        <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
      </div>
    ) : null}
    <div className="flex max-w-md flex-col gap-1">
      <h2 className="font-headline text-title-md text-on-surface">{title}</h2>
      <p className="font-body text-body-md text-on-surface-variant">{description}</p>
    </div>
    {action ? (
      typeof action === 'object' && action.to ? (
        <Link
          to={action.to}
          onClick={action.onClick}
          className="inline-flex items-center justify-center gap-2 rounded bg-primary px-5 py-2.5 font-label text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-hover focus-ring"
        >
          {action.label}
        </Link>
      ) : (
        <button
          type="button"
          onClick={action.onClick}
          className="inline-flex items-center justify-center gap-2 rounded border border-outline-variant bg-surface px-5 py-2.5 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:bg-surface-subtle focus-ring"
        >
          {action.label}
        </button>
      )
    ) : null}
  </div>
)
