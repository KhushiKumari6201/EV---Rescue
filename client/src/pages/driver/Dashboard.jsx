import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import StatusBadge from '../../components/booking/StatusBadge.jsx'
import StatCard from '../../components/customer/StatCard.jsx'
import FormAlert from '../../components/FormAlert.jsx'
import FormSuccess from '../../components/FormSuccess.jsx'
import Icon from '../../components/Icon.jsx'
import useAuth from '../../hooks/useAuth.js'
import usePageTitle from '../../hooks/usePageTitle.js'
import {
  fetchDriverEarningsRequest,
  fetchDriverHistoryRequest,
  fetchDriverProfileRequest,
  updateDriverStatusRequest,
} from '../../services/driver.service.js'
import { parseApiError } from '../../utils/apiError.js'
import { formatDate } from '../../utils/formatDate.js'
import { formatINR } from '../../utils/formatCurrency.js'

// "/driver/dashboard" - availability toggle, today's earnings, key stats,
// assigned van and the most recent assigned bookings.
export default function DriverDashboard() {
  usePageTitle('Driver Dashboard')
  const { user } = useAuth()

  const [driver, setDriver] = useState(null)
  const [earnings, setEarnings] = useState(null)
  const [recentBookings, setRecentBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState('')
  const [toggleError, setToggleError] = useState('')
  const [toggling, setToggling] = useState(false)

  async function loadDashboard() {
    setLoading(true)
    setLoadError('')
    try {
      const [profile, earningData, history] = await Promise.all([
        fetchDriverProfileRequest(),
        fetchDriverEarningsRequest(),
        fetchDriverHistoryRequest(),
      ])
      setDriver(profile)
      setEarnings(earningData)
      setRecentBookings(history.slice(0, 5))
    } catch (error) {
      setLoadError(parseApiError(error, 'Could not load your driver dashboard. Please try again.').message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false

    Promise.all([fetchDriverProfileRequest(), fetchDriverEarningsRequest(), fetchDriverHistoryRequest()])
      .then(([profile, earningData, history]) => {
        if (cancelled) return
        setDriver(profile)
        setEarnings(earningData)
        setRecentBookings(history.slice(0, 5))
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(parseApiError(error, 'Could not load your driver dashboard. Please try again.').message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function handleToggle() {
    if (!driver || toggling) return
    const nextStatus = driver.status === 'online' ? 'offline' : 'online'
    setToggling(true)
    setToggleError('')
    setNotice('')
    try {
      const result = await updateDriverStatusRequest(nextStatus)
      setDriver(result.data.driver)
      setNotice(result.message)
    } catch (error) {
      setToggleError(parseApiError(error, 'Could not update your availability. Please try again.').message)
    } finally {
      setToggling(false)
    }
  }

  if (loading) {
    return (
      <p role="status" className="rounded-[2rem] border border-ev-dark/8 bg-white px-6 py-10 text-center text-sm text-ev-muted shadow-soft">
        Loading your dashboard…
      </p>
    )
  }

  if (loadError || !driver) {
    return (
      <div className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-8">
        <FormAlert>{loadError || 'Driver profile not found.'}</FormAlert>
        <div className="mt-5">
          <Button variant="outline" onClick={loadDashboard}>
            Try again
          </Button>
        </div>
      </div>
    )
  }

  const isOnline = driver.status === 'online'
  const van = driver.van
  const firstName = (user?.name || driver.user?.name || 'Driver').trim().split(/\s+/)[0]

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">Driver dashboard</p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">
          Welcome, {firstName}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
          Toggle your availability, check today&apos;s earnings, and see your assigned van. Booking
          requests and live tracking arrive in a later phase.
        </p>
      </header>

      <FormSuccess>{notice}</FormSuccess>

      {/* Availability */}
      <section
        aria-labelledby="availability-heading"
        className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="availability-heading" className="font-display text-xl font-bold text-ev-dark">
              Your availability
            </h2>
            <p className="mt-1 text-sm text-ev-muted">
              {isOnline
                ? 'You are online and can be offered bookings in the next phase.'
                : 'You are offline. Go online when you are ready for jobs.'}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold ${
              isOnline ? 'bg-emerald-50 text-emerald-800' : 'bg-ev-grey text-ev-muted'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-ev-muted/50'}`} aria-hidden="true" />
            {isOnline ? 'Online' : 'Offline'}
          </span>
        </div>

        <FormAlert>{toggleError}</FormAlert>

        {!driver.isApproved && (
          <p className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900" role="status">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Your profile is not approved yet — ask an admin to approve you before going online.</span>
          </p>
        )}
        {driver.isApproved && !van && (
          <p className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900" role="status">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>No service van is assigned to you yet — ask an admin to assign one before going online.</span>
          </p>
        )}

        <div className="mt-5">
          <Button onClick={handleToggle} disabled={toggling} variant={isOnline ? 'dark' : 'primary'}>
            {toggling ? 'Updating…' : isOnline ? 'Go offline' : 'Go online'}
          </Button>
        </div>
      </section>

      {/* Stats */}
      <section aria-labelledby="driver-stats-heading">
        <h2 id="driver-stats-heading" className="font-display text-lg font-bold text-ev-dark">
          Today at a glance
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Today's earnings"
            icon="creditCard"
            value={earnings ? formatINR(earnings.dailyEarnings) : '—'}
            badge={earnings ? 'Live' : 'No data yet'}
            hint={
              earnings
                ? `${earnings.completedToday} completed ${earnings.completedToday === 1 ? 'booking' : 'bookings'} today.`
                : 'Completed booking totals assigned to you will appear here.'
            }
          />
          <StatCard
            label="Total earnings"
            icon="batteryCheck"
            value={earnings ? formatINR(earnings.totalEarnings) : '—'}
            badge={earnings ? 'Live' : 'No data yet'}
            hint="All completed bookings assigned to you. Payouts are not processed yet."
          />
          <StatCard
            label="Completed bookings"
            icon="check"
            value={earnings ? String(earnings.completedBookings) : '—'}
            badge={earnings ? 'Live' : 'No data yet'}
            hint="Finished jobs assigned to you."
          />
          <StatCard
            label="Account status"
            icon="shieldCheck"
            value={driver.isApproved ? 'Approved' : 'Pending'}
            badge={driver.isApproved ? 'Approved' : 'Awaiting admin'}
            hint={van ? `Van ${van.vanNumber} is assigned to you.` : 'No van assigned yet.'}
          />
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        {/* Assigned van */}
        <section
          aria-labelledby="driver-van-heading"
          className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft"
        >
          <h2 id="driver-van-heading" className="font-display text-lg font-bold text-ev-dark">
            Assigned service van
          </h2>
          {van ? (
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ev-muted">Van number</dt>
                <dd className="font-semibold text-ev-dark">{van.vanNumber}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ev-muted">Battery capacity</dt>
                <dd className="font-semibold text-ev-dark">{van.batteryCapacityKwh} kWh</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ev-muted">Connectors</dt>
                <dd className="text-right font-semibold text-ev-dark">{(van.connectorTypes || []).join(', ')}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ev-muted">Van status</dt>
                <dd>
                  <Badge variant={van.status === 'available' ? 'mint' : van.status === 'busy' ? 'amber' : 'outline'} dot>
                    {van.status}
                  </Badge>
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-ev-muted">
              No van is assigned to your account yet. An admin must assign one before you can go online.
            </p>
          )}
          <p className="mt-4 text-sm">
            <Link to="/driver/profile" className="font-semibold text-ev-green hover:text-ev-dark">
              View full profile →
            </Link>
          </p>
        </section>

        {/* Recent assigned bookings */}
        <section
          aria-labelledby="driver-recent-heading"
          className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id="driver-recent-heading" className="font-display text-lg font-bold text-ev-dark">
              Recent bookings
            </h2>
            <Link to="/driver/bookings" className="text-sm font-semibold text-ev-green hover:text-ev-dark">
              History →
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <p className="mt-4 text-sm leading-relaxed text-ev-muted">
              No bookings have been assigned to you yet. New requests will appear here once job
              assignment arrives in a later phase.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {recentBookings.map((booking) => (
                <li
                  key={booking.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-ev-grey px-4 py-3 text-sm"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ev-dark">
                      {booking.vehicle?.brand || 'Vehicle'} {booking.vehicle?.model || ''} ·{' '}
                      {formatINR(booking.totalAmount)}
                    </span>
                    <span className="block text-xs text-ev-muted">{formatDate(booking.createdAt)}</span>
                  </span>
                  <StatusBadge status={booking.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
