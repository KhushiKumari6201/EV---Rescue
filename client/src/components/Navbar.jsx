import { startTransition, useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'
import { ROLE_LABELS, roleHome } from '../utils/roles.js'
import { NAV_LINKS } from '../utils/siteData.js'
import Button from './Button.jsx'
import Container from './Container.jsx'
import Icon from './Icon.jsx'
import Logo from './Logo.jsx'

// "Asha Sharma" -> "AS"; used in the small avatar chip.
function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'EV'
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

// Sticky, responsive top navigation with a mobile slide-down menu.
// It shows Log in / Sign up when logged out, or Dashboard / Log out when logged in.
export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, loading, logout } = useAuth()
  const routeKey = `${location.pathname}${location.search}`

  // Store which route the menu was opened on, so it closes automatically
  // after any navigation (including the browser Back / Forward buttons).
  const [menu, setMenu] = useState({ open: false, routeKey })
  const menuOpen = menu.open && menu.routeKey === routeKey

  const setMenuOpen = (next) =>
    setMenu({ open: typeof next === 'function' ? next(menuOpen) : next, routeKey })

  // Close the mobile menu with the Escape key.
  useEffect(() => {
    if (!menuOpen) return
    function handleKeyDown(event) {
      if (event.key === 'Escape') setMenu({ open: false, routeKey })
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen, routeKey])

  function handleLogout() {
    setMenuOpen(false)
    // Clear the session and go home in the same transition. Otherwise the
    // protected route guard can react first and send us to /login.
    startTransition(() => {
      logout()
      navigate('/', { replace: true })
    })
  }

  const initials = user ? getInitials(user.name) : ''
  const roleLabel = user ? ROLE_LABELS[user.role] || user.role : ''

  const desktopLinkClass = ({ isActive }) =>
    `rounded-full px-3.5 py-2 text-sm font-medium transition ${
      isActive ? 'bg-ev-mint text-ev-dark' : 'text-ev-ink/70 hover:bg-ev-dark/5 hover:text-ev-dark'
    }`

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center justify-between rounded-2xl px-4 py-3 text-base font-semibold transition ${
      isActive ? 'bg-ev-mint text-ev-dark' : 'text-ev-ink/80 hover:bg-ev-grey'
    }`

  return (
    <header className="sticky top-0 z-50 border-b border-ev-dark/5 bg-white/85 backdrop-blur-xl">
      <Container className="flex h-[4.5rem] items-center justify-between gap-4">
        <Logo />

        {/* Desktop links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className={desktopLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop auth actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {loading ? (
            <span className="h-9 w-44 animate-pulse rounded-full bg-ev-grey" aria-hidden="true" />
          ) : user ? (
            <>
              <span className="hidden items-center gap-2 rounded-full border border-ev-dark/10 bg-white py-1 pl-1 pr-3 xl:inline-flex">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ev-dark text-[0.65rem] font-bold text-ev-light">
                  {initials}
                </span>
                <span className="leading-tight">
                  <span className="block max-w-[7.5rem] truncate text-xs font-semibold text-ev-dark">
                    {user.name}
                  </span>
                  <span className="block text-[0.65rem] text-ev-muted">{roleLabel}</span>
                </span>
              </span>
              <Button to={roleHome(user.role)} size="sm" variant="dark">
                Dashboard
              </Button>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full px-4 py-2 text-sm font-semibold text-ev-dark transition hover:bg-ev-dark/5"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-ev-dark transition hover:bg-ev-dark/5"
              >
                Log in
              </Link>
              <Button to="/signup" size="sm" rightIcon={<Icon name="arrowRight" className="h-4 w-4" />}>
                Sign up
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-ev-dark/10 bg-white text-ev-dark transition hover:bg-ev-grey lg:hidden"
        >
          <Icon name={menuOpen ? 'close' : 'menu'} className="h-5 w-5" />
        </button>
      </Container>

      {/* Mobile menu panel */}
      {menuOpen && (
        <div id="mobile-menu" className="border-t border-ev-dark/10 bg-white lg:hidden">
          <Container className="py-4">
            {/* Small account card when logged in */}
            {!loading && user && (
              <div className="mb-3 flex items-center gap-3 rounded-2xl bg-ev-grey px-4 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ev-dark text-xs font-bold text-ev-light">
                  {initials}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ev-dark">{user.name}</span>
                  <span className="block truncate text-xs text-ev-muted">
                    {roleLabel} · {user.email}
                  </span>
                </span>
              </div>
            )}

            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMenuOpen(false)}
                  className={mobileLinkClass}
                >
                  {link.label}
                  <Icon name="arrowRight" className="h-4 w-4 opacity-40" />
                </NavLink>
              ))}
            </nav>

            <div className="mt-4 border-t border-ev-dark/10 pt-4">
              {loading ? (
                <p className="rounded-2xl bg-ev-grey px-4 py-3 text-sm text-ev-muted">
                  Checking your session…
                </p>
              ) : user ? (
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    to={roleHome(user.role)}
                    variant="dark"
                    onClick={() => setMenuOpen(false)}
                  >
                    Dashboard
                  </Button>
                  <Button type="button" variant="outline" onClick={handleLogout}>
                    Log out
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    to="/login"
                    variant="outline"
                    onClick={() => setMenuOpen(false)}
                  >
                    Log in
                  </Button>
                  <Button to="/signup" onClick={() => setMenuOpen(false)}>
                    Sign up
                  </Button>
                </div>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  )
}
