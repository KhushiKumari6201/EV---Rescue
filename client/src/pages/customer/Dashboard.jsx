import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Icon from '../../components/Icon.jsx'
import StatCard from '../../components/customer/StatCard.jsx'
import useAuth from '../../hooks/useAuth.js'
import usePageTitle from '../../hooks/usePageTitle.js'
import { fetchMyBookingsRequest } from '../../services/booking.service.js'
import { fetchVehiclesRequest } from '../../services/vehicle.service.js'
import { formatDate } from '../../utils/formatDate.js'
import { ROLE_LABELS } from '../../utils/roles.js'

// Stat cards show real counts where the data exists (vehicles + bookings
// since Phase 8). "Total spent" stays "—" until payments exist - no invented
// numbers. Hints for the live cards are replaced in the component below.
const ACTIVE_BOOKING_STATUSES = ['Pending', 'Accepted', 'On The Way', 'Arrived', 'Charging']
const STAT_CARDS = [
  {
    label: 'Active bookings',
    icon: 'bolt',
    hint: 'Charging bookings in progress will appear here once booking is live.',
  },
  {
    label: 'Completed rescues',
    icon: 'batteryCheck',
    hint: 'Finished charging and roadside jobs will be counted here.',
  },
  {
    // value / badge / hint are replaced with the real count in the component.
    label: 'Saved vehicles',
    icon: 'car',
    hint: 'Your saved EVs will be counted here once the garage is live.',
  },
  {
    label: 'Total spent',
    icon: 'creditCard',
    hint: 'Paid bookings and requests will be totalled here once payments are live.',
  },
]

// Quick actions open real routes in the customer shell. The tools behind the
// service links are labelled "Coming soon" until their phase is built.
const QUICK_ACTIONS = [
  {
    label: 'Book mobile charging',
    description: 'Send a charging van to your EV',
    to: '/customer/bookings/new',
    icon: 'bolt',
    featured: true,
    // Phase 8: booking saving is live (payment still arrives later).
    live: true,
  },
  {
    label: 'Request roadside help',
    description: 'Towing, tyres, battery or a breakdown',
    to: '/customer/assistance/new',
    icon: 'siren',
  },
  {
    label: 'My vehicles',
    description: 'Add and manage your EVs',
    to: '/customer/vehicles',
    icon: 'car',
    live: true,
  },
  {
    label: 'Charging stations',
    description: 'Find charging points near you',
    to: '/customer/stations',
    icon: 'mapPin',
  },
]

// Things that genuinely work on this account today.
const WORKING_TODAY = [
  'Sign in securely and stay signed in with a JWT session',
  'Update your name, phone number and password in My Profile',
  'Save, edit and delete your vehicles in My Vehicles',
  'Book mobile charging, then track, cancel or review it in My Bookings',
  'Open any tool in the sidebar — unfinished pages say so clearly',
]

export default function CustomerDashboard() {
  usePageTitle('Dashboard overview')
  const { user } = useAuth()
  // Real counts from the API; they stay null ("—") until the API answers.
  const [vehicleCount, setVehicleCount] = useState(null)
  const [activeBookingCount, setActiveBookingCount] = useState(null)
  const [completedBookingCount, setCompletedBookingCount] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetchVehiclesRequest()
      .then((list) => {
        if (!cancelled) setVehicleCount(list.length)
      })
      .catch(() => {
        // Keep showing "—" if the count cannot be loaded.
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchMyBookingsRequest()
      .then((list) => {
        if (cancelled) return
        setActiveBookingCount(list.filter((booking) => ACTIVE_BOOKING_STATUSES.includes(booking.status)).length)
        setCompletedBookingCount(list.filter((booking) => booking.status === 'Completed').length)
      })
      .catch(() => {
        // Keep showing "—" if the counts cannot be loaded.
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (!user) return null

  const firstName = user.name.trim().split(/\s+/)[0] || 'there'
  const roleLabel = ROLE_LABELS[user.role] || 'Customer'

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">
            Dashboard overview
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
            Your starting point for mobile EV charging and roadside help. Your details and settings
            are ready today; the tools marked &ldquo;Coming soon&rdquo; arrive in the next phases.
          </p>
        </div>
        <Button to="/customer/profile" variant="outline" leftIcon={<Icon name="user" className="h-4 w-4" />}>
          My Profile
        </Button>
      </header>

      {/* Stats — dashes, not invented numbers */}
      <section aria-labelledby="stats-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="stats-heading" className="font-display text-lg font-bold text-ev-dark">
            At a glance
          </h2>
          <p className="text-xs text-ev-muted">
            Vehicle and booking counts are live. Spent totals appear once payments are built.
          </p>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {STAT_CARDS.map((card) => {
            // Live overrides: real counts replace the "—" defaults once loaded.
            if (card.label === 'Saved vehicles') {
              return (
                <StatCard
                  key={card.label}
                  {...card}
                  value={vehicleCount === null ? '—' : String(vehicleCount)}
                  badge={vehicleCount === null ? 'No data yet' : 'Live'}
                  hint={
                    vehicleCount === null
                      ? 'Your saved EVs will be counted here once the garage is live.'
                      : vehicleCount === 0
                        ? 'No vehicles saved yet. Add your first EV in My Vehicles.'
                        : 'Saved in your garage. Your default vehicle is picked first when booking.'
                  }
                />
              )
            }
            if (card.label === 'Active bookings') {
              return (
                <StatCard
                  key={card.label}
                  {...card}
                  value={activeBookingCount === null ? '—' : String(activeBookingCount)}
                  badge={activeBookingCount === null ? 'No data yet' : 'Live'}
                  hint={
                    activeBookingCount === null
                      ? card.hint
                      : activeBookingCount === 0
                        ? 'No active bookings. Book charging when you need a top-up.'
                        : 'Pending or in-progress bookings you can track in My Bookings.'
                  }
                />
              )
            }
            if (card.label === 'Completed rescues') {
              return (
                <StatCard
                  key={card.label}
                  {...card}
                  value={completedBookingCount === null ? '—' : String(completedBookingCount)}
                  badge={completedBookingCount === null ? 'No data yet' : 'Live'}
                  hint={
                    completedBookingCount === null
                      ? card.hint
                      : completedBookingCount === 0
                        ? 'No completed bookings yet.'
                        : 'Finished charging bookings. Thanks for riding with us.'
                  }
                />
              )
            }
            return <StatCard key={card.label} {...card} />
          })}
        </div>
      </section>

      {/* Quick actions */}
      <section aria-labelledby="quick-actions-heading">
        <h2 id="quick-actions-heading" className="font-display text-lg font-bold text-ev-dark">
          Quick actions
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {QUICK_ACTIONS.map((action) => (
            <Card
              key={action.to}
              to={action.to}
              hover
              padding="sm"
              className="group flex items-start gap-4"
            >
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  action.featured ? 'bg-ev-dark text-ev-light' : 'bg-ev-mint text-ev-dark'
                }`}
              >
                <Icon name={action.icon} className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="font-display text-base font-bold text-ev-dark">{action.label}</span>
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-ev-muted">
                  {action.description}
                </span>
                {action.note ? (
                  <span className="mt-2 inline-block text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-amber-700">
                    {action.note}
                  </span>
                ) : (
                  !action.live && (
                    <span className="mt-2 inline-block text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-amber-700">
                      Coming soon
                    </span>
                  )
                )}
              </span>
              <Icon
                name="arrowRight"
                className="mt-1 h-4 w-4 shrink-0 text-ev-muted transition group-hover:translate-x-0.5 group-hover:text-ev-green"
              />
            </Card>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ev-muted">
          Service tools open labelled &ldquo;Coming soon&rdquo; pages until their phases are built.
        </p>
      </section>

      {/* Real account summary + honest "what works today" */}
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <section
          aria-labelledby="account-heading"
          className="rounded-3xl border border-ev-dark/8 bg-white p-6 shadow-soft"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id="account-heading" className="font-display text-lg font-bold text-ev-dark">
              Your account
            </h2>
            <Badge variant="mint" dot>
              {roleLabel} account
            </Badge>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-start justify-between gap-4 border-b border-ev-dark/8 pb-3">
              <dt className="text-ev-muted">Name</dt>
              <dd className="text-right font-semibold text-ev-dark">{user.name}</dd>
            </div>
            <div className="flex items-start justify-between gap-4 border-b border-ev-dark/8 pb-3">
              <dt className="text-ev-muted">Email</dt>
              <dd className="break-all text-right font-semibold text-ev-dark">{user.email}</dd>
            </div>
            <div className="flex items-start justify-between gap-4 border-b border-ev-dark/8 pb-3">
              <dt className="text-ev-muted">Phone</dt>
              <dd className="text-right font-semibold text-ev-dark">{user.phone}</dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-ev-muted">Member since</dt>
              <dd className="text-right font-semibold text-ev-dark">{formatDate(user.createdAt)}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button to="/customer/profile" size="sm" variant="dark">
              Edit profile
            </Button>
            <Link
              to="/customer/notifications"
              className="text-sm font-semibold text-ev-green hover:text-ev-dark"
            >
              Notifications
            </Link>
          </div>
        </section>

        <section
          aria-labelledby="working-heading"
          className="rounded-3xl border border-ev-dark/8 bg-white p-6 shadow-soft"
        >
          <h2 id="working-heading" className="font-display text-lg font-bold text-ev-dark">
            What works today
          </h2>
          <ul className="mt-5 space-y-3">
            {WORKING_TODAY.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-ev-ink/80">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ev-mint text-ev-green">
                  <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-5 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong className="font-semibold">Not live yet:</strong> van assignment and live
              tracking, charging stations, roadside requests, notifications page and payments.
              Unfinished pages are clearly labelled as placeholders.
            </span>
          </p>
        </section>
      </div>
    </div>
  )
}
