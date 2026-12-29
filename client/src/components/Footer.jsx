import { startTransition } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'
import { roleHome } from '../utils/roles.js'
import { CONTACT_INFO, FOOTER_COMPANY_LINKS, FOOTER_SERVICE_LINKS } from '../utils/siteData.js'
import Container from './Container.jsx'
import Icon from './Icon.jsx'
import Logo from './Logo.jsx'

// Dark brand footer with quick links and contact details.
// Computed once when the bundle loads.
const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  const navigate = useNavigate()
  const { user, loading, logout } = useAuth()

  // Log out from the footer link and go back to the public home page.
  function handleLogout() {
    // Same idea as the Navbar: logout + go home together so the route guard
    // does not redirect to /login first.
    startTransition(() => {
      logout()
      navigate('/', { replace: true })
    })
  }

  return (
    <footer className="relative overflow-hidden bg-ev-dark text-white">
      {/* Soft green glow in the corner for a premium feel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-ev-green/30 blur-3xl"
      />
      <Container className="relative py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo tone="light" withTagline />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
              On-demand mobile EV charging and roadside assistance that comes to you — at home, at
              work or on the road. One account for charging, towing, tyres, breakdowns and SOS help.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-ev-light">
                Mobile charging
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-ev-light">
                Roadside rescue
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-ev-light">
                24/7 SOS
              </span>
            </div>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-ev-light">Services</h2>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_SERVICE_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-white/70 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-ev-light">Company</h2>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_COMPANY_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-white/70 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {/* Auth links follow the same Login/Signup vs Dashboard/Logout state as the Navbar */}
              {!loading && !user && (
                <>
                  <li>
                    <Link to="/login" className="text-sm text-white/70 transition hover:text-white">
                      Log in
                    </Link>
                  </li>
                  <li>
                    <Link to="/signup" className="text-sm text-white/70 transition hover:text-white">
                      Sign up
                    </Link>
                  </li>
                </>
              )}
              {!loading && user && (
                <>
                  <li>
                    <Link
                      to={roleHome(user.role)}
                      className="text-sm text-white/70 transition hover:text-white"
                    >
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="text-left text-sm text-white/70 transition hover:text-white"
                    >
                      Log out
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-ev-light">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li className="flex items-start gap-2.5">
                <Icon name="mail" className="mt-0.5 h-4 w-4 shrink-0 text-ev-light" />
                <a href={`mailto:${CONTACT_INFO.email}`} className="transition hover:text-white">
                  {CONTACT_INFO.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Icon name="phone" className="mt-0.5 h-4 w-4 shrink-0 text-ev-light" />
                <a
                  href={`tel:${CONTACT_INFO.phone.replace(/\s+/g, '')}`}
                  className="transition hover:text-white"
                >
                  {CONTACT_INFO.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Icon name="clock" className="mt-0.5 h-4 w-4 shrink-0 text-ev-light" />
                <span>{CONTACT_INFO.hours}</span>
              </li>
            </ul>
            <p className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3 text-xs leading-relaxed text-white/75">
              {CONTACT_INFO.note}
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {CURRENT_YEAR} EV Rescue. All rights reserved.</p>
          <p>Demo build — payments will run in Razorpay TEST mode. Sample content is labelled.</p>
        </div>
      </Container>
    </footer>
  )
}
