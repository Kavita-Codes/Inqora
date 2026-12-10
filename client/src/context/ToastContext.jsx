import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info
}

const TONES = {
  success: 'text-success',
  error: 'text-error',
  info: 'text-sky-blue'
}

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
  }, [])

  const push = useCallback(
    (type, message, options = {}) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      const duration = options.duration ?? 3800
      setToasts((current) => [...current.slice(-3), { id, type, message, title: options.title }])
      if (duration > 0) {
        const timer = setTimeout(() => dismiss(id), duration)
        timers.current.set(id, timer)
      }
      return id
    },
    [dismiss]
  )

  const toast = useMemo(
    () => ({
      success: (message, options) => push('success', message, options),
      error: (message, options) => push('error', message, options),
      info: (message, options) => push('info', message, options),
      dismiss
    }),
    [push, dismiss]
  )

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-gutter-lg right-gutter-lg z-[100] flex w-[min(360px,calc(100vw-32px))] flex-col gap-2.5">
        {toasts.map((item) => {
          const Icon = ICONS[item.type] || Info
          return (
            <div
              key={item.id}
              role="status"
              className="animate-toast-in flex items-start gap-3 rounded-md border border-outline-variant bg-surface p-3.5 shadow-elevated"
            >
              <Icon className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${TONES[item.type]}`} aria-hidden="true" />
              <div className="flex min-w-0 flex-col gap-0.5">
                {item.title ? (
                  <span className="font-label text-label-md text-on-surface">{item.title}</span>
                ) : null}
                <p className="font-body text-body-sm text-on-surface-variant">{item.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="ml-auto inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-on-surface-variant transition-colors duration-state-change hover:bg-surface-subtle hover:text-on-surface"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within a ToastProvider')
  return context
}
