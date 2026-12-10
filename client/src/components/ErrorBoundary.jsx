import { Component } from 'react'
import { RefreshCw } from 'lucide-react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    // Surface the failure for debugging without crashing the whole shell.
    console.error('Inqora render error:', error, info)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-gutter-md bg-surface-subtle px-gutter-lg text-center">
        <span className="rounded-full border border-lavender-accent/20 bg-lavender-tint px-3 py-1 font-label text-label-md text-on-secondary-container">
          Something went wrong
        </span>
        <h1 className="font-display text-display-lg-mobile text-on-surface">The workspace hit a snag</h1>
        <p className="max-w-md font-body text-body-md text-on-surface-variant">
          An unexpected error interrupted this view. Reloading usually clears it, and your saved searches are safe.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex items-center justify-center gap-2 rounded bg-primary px-5 py-2.5 font-label text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-hover focus-ring"
        >
          <RefreshCw className="h-[18px] w-[18px]" aria-hidden="true" />
          Reload Inqora
        </button>
      </div>
    )
  }
}
