import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, LayoutDashboard, LogOut, Menu, Moon, Sparkles, Sun, X } from 'lucide-react'
import { Logo } from './Logo'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useToast } from '../context/ToastContext'
import { initials } from '../lib/format'
import { PLAN_LABELS } from '../constants/plans'

const NAV_LINKS = [
  { label: 'Multisearch', to: '/' },
  { label: 'Features', to: '/features' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Help', to: '/help' },
  { label: 'Saved', to: '/saved' }
]

export const Navbar = () => {
  const { user, savedCount, logout, isPro } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    setMobileOpen(false)
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const handleLogout = () => {
    logout()
    setMenuOpen(false)
    toast.success('Signed out of Inqora.')
    navigate('/')
  }

  const planLabel = PLAN_LABELS[user?.membership?.plan || 'free'] || 'Free'
  const isActive = (to) => (to === '/' ? location.pathname === '/' : location.pathname.startsWith(to))

  return (
    <header
      className={`sticky top-0 z-50 h-16 w-full border-b border-outline-variant bg-surface/85 backdrop-blur transition-shadow duration-state-change ${
        scrolled ? 'shadow-soft' : ''
      }`}
    >
      <div className="mx-auto flex h-full max-w-shell items-center justify-between gap-gutter-lg px-gutter-lg md:px-page-margin">
        <Logo />

        <nav aria-label="Primary navigation" className="hidden items-center gap-gutter-lg lg:flex">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.to)
            return (
              <NavLink
                key={link.to}
                to={link.to}
                aria-current={active ? 'page' : undefined}
                className={`relative inline-flex items-center gap-1.5 py-5 font-label text-label-lg transition-colors duration-state-change ease-state-change ${
                  active ? 'text-on-surface' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {link.label}
                {link.label === 'Saved' && savedCount > 0 ? (
                  <span className="rounded-full bg-lavender-tint px-1.5 py-0.5 font-label text-label-sm tabular-nums text-on-secondary-container">
                    {savedCount}
                  </span>
                ) : null}
                {active ? (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-sky-blue" aria-hidden="true" />
                ) : null}
              </NavLink>
            )
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-outline-variant bg-surface text-on-surface-variant transition-colors duration-state-change hover:bg-surface-subtle hover:text-on-surface focus-ring"
          >
            {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>

          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="inline-flex items-center gap-2 rounded border border-outline-variant bg-surface py-1.5 pl-1.5 pr-2.5 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:bg-surface-subtle focus-ring"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-container font-label text-label-sm text-on-primary-container">
                  {initials(user.name)}
                </span>
                <span className="hidden max-w-[120px] truncate sm:inline">{user.name}</span>
                <span
                  className={`hidden rounded-full px-2 py-0.5 font-label text-label-sm lg:inline-flex ${
                    isPro
                      ? 'border border-lavender-accent/25 bg-lavender-tint text-on-secondary-container'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {isPro ? `Pro · ${planLabel}` : 'Free'}
                </span>
                <ChevronDown className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
              </button>

              {menuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 animate-fade-up overflow-hidden rounded-md border border-outline-variant bg-surface shadow-elevated"
                >
                  <div className="flex flex-col gap-0.5 border-b border-outline-variant px-gutter-md py-3">
                    <span className="truncate font-label text-label-md text-on-surface">{user.name}</span>
                    <span className="truncate font-body text-body-sm text-on-surface-variant">{user.email}</span>
                  </div>
                  <Link
                    to="/account"
                    role="menuitem"
                    className="flex items-center gap-2.5 px-gutter-md py-2.5 font-label text-label-md text-on-surface-variant transition-colors duration-state-change hover:bg-surface-subtle hover:text-on-surface"
                  >
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    Dashboard
                  </Link>
                  <Link
                    to="/pricing"
                    role="menuitem"
                    className="flex items-center gap-2.5 px-gutter-md py-2.5 font-label text-label-md text-on-surface-variant transition-colors duration-state-change hover:bg-surface-subtle hover:text-on-surface"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    {isPro ? 'Manage membership' : 'Upgrade to Pro'}
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 border-t border-outline-variant px-gutter-md py-2.5 font-label text-label-md text-on-surface-variant transition-colors duration-state-change hover:bg-surface-subtle hover:text-on-surface"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="hidden items-center gap-gutter-sm sm:flex">
              <Link
                to="/auth"
                className="inline-flex items-center rounded px-3 py-2 font-label text-label-lg text-on-surface-variant transition-colors duration-state-change hover:text-on-surface focus-ring"
              >
                Sign in
              </Link>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2 font-label text-label-lg text-on-primary shadow-soft transition-colors duration-state-change hover:bg-primary-hover focus-ring"
              >
                Get started
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-outline-variant bg-surface text-on-surface-variant transition-colors duration-state-change hover:bg-surface-subtle lg:hidden"
          >
            {mobileOpen ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-b border-outline-variant bg-surface lg:hidden">
          <nav className="mx-auto flex max-w-shell flex-col px-gutter-lg py-2" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive: active }) =>
                  `flex items-center justify-between rounded-sm px-3 py-2.5 font-label text-label-lg transition-colors duration-state-change ${
                    active ? 'bg-surface-subtle text-on-surface' : 'text-on-surface-variant hover:bg-surface-subtle'
                  }`
                }
              >
                {link.label}
                {link.label === 'Saved' && savedCount > 0 ? (
                  <span className="rounded-full bg-lavender-tint px-2 py-0.5 font-label text-label-sm text-on-secondary-container">
                    {savedCount}
                  </span>
                ) : null}
              </NavLink>
            ))}
            {!user ? (
              <Link
                to="/auth"
                className="mt-2 inline-flex items-center justify-center rounded bg-primary px-4 py-2.5 font-label text-label-lg text-on-primary"
              >
                Sign in
              </Link>
            ) : null}
          </nav>
        </div>
      ) : null}
    </header>
  )
}
