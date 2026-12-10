import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const Auth = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const { login, register, isAuthenticated } = useAuth()

  useDocumentTitle('Sign in')

  const [mode, setMode] = useState('signin')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const redirectTo = location.state?.from || '/account'

  useEffect(() => {
    if (isAuthenticated) navigate(redirectTo, { replace: true })
  }, [isAuthenticated, navigate, redirectTo])

  const isSignup = mode === 'signup'

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setErrors({})
  }

  const validate = () => {
    const next = {}
    if (isSignup && form.name.trim().length < 2) next.name = 'Please enter your full name.'
    if (!form.email.trim()) next.email = 'Email address is required.'
    else if (!emailPattern.test(form.email.trim())) next.email = 'Enter a valid email address.'
    if (!form.password) next.password = 'Password is required.'
    else if (form.password.length < 8) next.password = 'Use at least 8 characters.'
    else if (!/\d/.test(form.password)) next.password = 'Include at least one number.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      if (isSignup) {
        await register({ name: form.name.trim(), email: form.email.trim(), password: form.password })
        toast.success('Welcome to Inqora. Your workspace is ready.')
      } else {
        await login({ email: form.email.trim(), password: form.password })
        toast.success('Signed in successfully.')
      }
      navigate(redirectTo, { replace: true })
    } catch (error) {
      const message = error.message || 'Authentication failed. Please try again.'
      setErrors({ form: message })
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass = (field) =>
    `w-full rounded border bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/65 transition-colors duration-state-change focus:ring-1 ${
      errors[field]
        ? 'border-error focus:border-error focus:ring-error'
        : 'border-outline-variant focus:border-sky-blue focus:ring-sky-blue'
    }`

  return (
    <main className="flex flex-1 overflow-y-auto bg-surface px-gutter-lg py-gutter-lg">
      <section
        aria-label="Authentication"
        className="m-auto flex w-full max-w-md flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-card"
      >
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 gap-1 rounded border border-outline-variant bg-surface-subtle p-1"
        >
          <button
            role="tab"
            aria-selected={!isSignup}
            type="button"
            onClick={() => switchMode('signin')}
            className={`rounded-sm border px-3 py-2 font-label text-label-md transition-colors duration-state-change ${
              !isSignup
                ? 'border-outline-variant bg-surface text-on-surface shadow-soft'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Sign In
          </button>
          <button
            role="tab"
            aria-selected={isSignup}
            type="button"
            onClick={() => switchMode('signup')}
            className={`rounded-sm border px-3 py-2 font-label text-label-md transition-colors duration-state-change ${
              isSignup
                ? 'border-outline-variant bg-surface text-on-surface shadow-soft'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Create Account
          </button>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {isSignup
              ? 'Start searching across every source from one unified workspace.'
              : 'Sign in to access your saved sources and recent multisearch history.'}
          </p>
        </div>

        {errors.form ? (
          <div
            role="alert"
            className="rounded-sm border border-error/25 bg-danger-container px-3.5 py-2.5 font-body text-body-sm text-danger"
          >
            {errors.form}
          </div>
        ) : null}

        <form className="flex flex-col gap-gutter-md" onSubmit={handleSubmit} noValidate>
          {isSignup ? (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="auth-name" className="font-label text-label-md text-on-surface">
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={update('name')}
                placeholder="Maya Lin"
                className={inputClass('name')}
              />
              {errors.name ? <span className="font-body text-body-sm text-error">{errors.name}</span> : null}
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="auth-email" className="font-label text-label-md text-on-surface">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={update('email')}
              placeholder="you@company.com"
              className={inputClass('email')}
            />
            {errors.email ? (
              <span className="font-body text-body-sm text-error">{errors.email}</span>
            ) : (
              <span className="font-body text-body-sm text-on-surface-variant">
                Use your work or personal email address.
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="auth-password" className="font-label text-label-md text-on-surface">
                Password
              </label>
              {!isSignup ? (
                <button
                  type="button"
                  onClick={() => toast.info('Password reset is coming soon.')}
                  className="font-label text-label-sm text-primary transition-colors duration-state-change hover:text-primary-hover"
                >
                  Forgot password?
                </button>
              ) : null}
            </div>
            <div className="relative flex items-center">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                value={form.password}
                onChange={update('password')}
                placeholder="Enter your password"
                className={`${inputClass('password')} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-sm text-on-surface-variant transition-colors duration-state-change hover:text-on-surface"
              >
                {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
              </button>
            </div>
            {errors.password ? (
              <span className="font-body text-body-sm text-error">{errors.password}</span>
            ) : (
              <span className="font-body text-body-sm text-on-surface-variant">
                Minimum 8 characters, including at least one number.
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded bg-primary px-5 py-2.5 font-label text-label-lg text-on-primary shadow-soft transition-colors duration-state-change hover:bg-primary-hover focus-ring disabled:cursor-not-allowed disabled:bg-surface-container-high disabled:text-on-surface-variant"
          >
            {submitting ? <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" /> : null}
            {submitting ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in to Inqora'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default Auth
