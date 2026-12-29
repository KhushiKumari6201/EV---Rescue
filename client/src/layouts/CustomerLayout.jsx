import { startTransition, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import Logo from '../components/Logo.jsx'
import useAuth from '../hooks/useAuth.js'
import { CUSTOMER_NAV_GROUPS, getCustomerPageTitle } from '../utils/customerNav.js'
import { ROLE_LABELS } from '../utils/roles.js'

// Footer year, computed once when the bundle loads.
const CURRENT_YEAR = new Date().getFullYear()

// "Asha Sharma" -> "AS"; falls back to "EV" when there is no name.
function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'EV'
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

// The dark sidebar content, shared by the desktop sidebar and the mobile drawer.
// onNavigate is only passed on mobile so tapping a link closes the drawer.
function SidebarContent({ onNavigate }) {
  return (
    <>
      <div className="flex items-center justify-between gap-3 px-5 py-5">
        <Logo tone="light" />
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close dashboard menu"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav aria-label="Customer dashboard" className="flex-1 space-y-6 overflow-y-auto px-4 pb-6 pt-2">
        {CUSTOMER_NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white/50">
              {group.label}
            </p>
            <ul className="mt-2 space-y-1">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition ${
                        isActive
                          ? 'bg-ev-light text-ev-dark shadow-glow'
                          : 'text-white/75 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    <Icon name={item.icon} className="h-[18px] w-[18px] shrink-0" />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 px-4 py-5">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <Icon name="arrowRight" className="h-4 w-4 rotate-180" />
          Back to website
        </Link>
        <p className="mt-3 px-3 text-[0.68rem] leading-relaxed text-white/50">
          Customer area · EV Rescue
        </p>
      </div>
    </>
  )
}

// Shell for every customer page: fixed sidebar on desktop, slide-in drawer on
// mobile, and a sticky topbar with the page name, user name and logout.
export default function CustomerLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // The drawer remembers which page it was opened on, so any navigation
  // (including browser Back / Forward) closes it automatically.
  const [sidebar, setSidebar] = useState({ open: false, pathname: location.pathname })
  const sidebarOpen = sidebar.open && sidebar.pathname === location.pathname
  const menuButtonRef = useRef(null)
  const mobileSidebarRef = useRef(null)

  const openSidebar = () => setSidebar({ open: true, pathname: location.pathname })
  const closeSidebar = () => setSidebar({ open: false, pathname: location.pathname })

  // Jump to the top whenever the customer opens another dashboard page.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  // While the mobile drawer is open: lock the page behind it, move focus inside
  // and let Escape close it.
  useEffect(() => {
    if (!sidebarOpen) return undefined

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    mobileSidebarRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSidebar({ open: false, pathname: location.pathname })
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = originalOverflow
    }
  }, [sidebarOpen, location.pathname])

  // ProtectedRoute already guarantees a user; this keeps the layout safe.
  if (!user) return null

  const pageTitle = getCustomerPageTitle(location.pathname)
  const initials = getInitials(user.name)
  const roleLabel = ROLE_LABELS[user.role] || 'Customer'

  function handleLogout() {
    // Clear the session and leave the protected area together so the route
    // guard does not race ahead and redirect to /login.
    startTransition(() => {
      logout()
      navigate('/', { replace: true })
    })
  }

  return (
    <div className="min-h-screen bg-ev-grey">
      {/* Keyboard users can jump straight to the page content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-ev-dark focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col bg-ev-dark text-white lg:flex">
        <SidebarContent />
      </aside>

      {/* Mobile drawer (off-screen until opened). "inert" keeps it out of the
          tab order while closed; "nav-open" on the body is not needed. */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? '' : 'pointer-events-none'}`}
        aria-hidden={sidebarOpen ? undefined : true}
        inert={!sidebarOpen}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close dashboard menu"
          onClick={closeSidebar}
          className={`absolute inset-0 cursor-default bg-ev-dark/60 backdrop-blur-sm transition-opacity duration-300 ${
            sidebarOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <aside
          id="customer-mobile-sidebar"
          ref={mobileSidebarRef}
          role="dialog"
          aria-modal="true"
          aria-label="Customer dashboard menu"
          tabIndex={-1}
          className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col overflow-hidden bg-ev-dark text-white shadow-lift outline-none transition-transform duration-300 ease-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <SidebarContent onNavigate={closeSidebar} />
        </aside>
      </div>

      {/* Content column */}
      <div className="flex min-h-screen flex-col lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-ev-dark/10 bg-white/90 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                ref={menuButtonRef}
                type="button"
                onClick={openSidebar}
                aria-label="Open dashboard menu"
                aria-controls="customer-mobile-sidebar"
                aria-expanded={sidebarOpen}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-ev-dark/10 bg-white text-ev-dark transition hover:bg-ev-grey lg:hidden"
              >
                <Icon name="menu" className="h-5 w-5" />
              </button>
              <div className="hidden min-w-0 sm:block">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ev-green">
                  Customer dashboard
                </p>
                <p className="truncate font-display text-base font-bold text-ev-dark">{pageTitle}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <span
                className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ev-dark text-xs font-bold text-ev-light sm:flex"
                aria-hidden="true"
              >
                {initials}
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block max-w-[6rem] truncate text-sm font-semibold text-ev-dark sm:max-w-[11rem]">
                  {user.name}
                </span>
                <span className="hidden text-[0.68rem] text-ev-muted sm:block">{roleLabel} account</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ev-dark/15 bg-white px-3 py-2 text-xs font-semibold text-ev-dark transition hover:border-ev-dark/30 hover:bg-ev-grey sm:px-4 sm:text-sm"
              >
                <Icon name="logout" className="h-4 w-4" />
                Log out
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            <Outlet />
          </div>
        </main>

        <footer className="mx-auto w-full max-w-6xl px-4 pb-7 text-[0.7rem] text-ev-muted sm:px-6 lg:px-8">
          © {CURRENT_YEAR} EV Rescue · Customer dashboard. Pages that are not built yet are clearly
          labelled.
        </footer>
      </div>
    </div>
  )
}
