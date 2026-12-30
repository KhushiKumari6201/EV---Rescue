import { useEffect, useState } from 'react'
import Button from '../../components/Button.jsx'
import StatusBadge from '../../components/booking/StatusBadge.jsx'
import StatCard from '../../components/customer/StatCard.jsx'
import FormAlert from '../../components/FormAlert.jsx'
import Icon from '../../components/Icon.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { fetchDriverEarningsRequest, fetchDriverHistoryRequest } from '../../services/driver.service.js'
import { parseApiError } from '../../utils/apiError.js'
import { formatDateTime } from '../../utils/formatDate.js'
import { formatINR } from '../../utils/formatCurrency.js'

function completedAt(booking) {
  const entry = [...(booking.statusHistory || [])]
    .reverse()
    .find((item) => item.status === 'Completed')
  return entry?.changedAt || booking.updatedAt
}

// "/driver/earnings" - daily + total earnings from Completed bookings
// assigned to this driver, with the completed list behind the numbers.
// Payouts are not processed yet (payments phase).
export default function DriverEarnings() {
  usePageTitle('Earnings')

  const [earnings, setEarnings] = useState(null)
  const [completed, setCompleted] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  async function loadEarnings() {
    setLoading(true)
    setLoadError('')
    try {
      const [earningData, history] = await Promise.all([
        fetchDriverEarningsRequest(),
        fetchDriverHistoryRequest('Completed'),
      ])
      setEarnings(earningData)
      setCompleted(history)
    } catch (error) {
      setLoadError(parseApiError(error, 'Could not load your earnings. Please try again.').message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    Promise.all([fetchDriverEarningsRequest(), fetchDriverHistoryRequest('Completed')])
      .then(([earningData, history]) => {
        if (cancelled) return
        setEarnings(earningData)
        setCompleted(history)
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(parseApiError(error, 'Could not load your earnings. Please try again.').message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <p role="status" className="rounded-[2rem] border border-ev-dark/8 bg-white px-6 py-10 text-center text-sm text-ev-muted shadow-soft">
        Loading your earnings…
      </p>
    )
  }

  if (loadError || !earnings) {
    return (
      <div className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-8">
        <FormAlert>{loadError || 'Earnings could not be loaded.'}</FormAlert>
        <div className="mt-5">
          <Button variant="outline" onClick={loadEarnings}>
            Try again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">Account</p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">Earnings</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
          Totals from completed bookings assigned to you, calculated on the server. Payouts are not
          processed yet — payments arrive in a later phase.
        </p>
      </header>

      <section aria-labelledby="earnings-stats-heading">
        <h2 id="earnings-stats-heading" className="sr-only">
          Earnings summary
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Today's earnings"
            icon="creditCard"
            value={formatINR(earnings.dailyEarnings)}
            badge="Live"
            hint={`${earnings.completedToday} completed ${earnings.completedToday === 1 ? 'booking' : 'bookings'} today.`}
          />
          <StatCard
            label="Total earnings"
            icon="batteryCheck"
            value={formatINR(earnings.totalEarnings)}
            badge="Live"
            hint="All completed bookings assigned to you."
          />
          <StatCard
            label="Completed bookings"
            icon="check"
            value={String(earnings.completedBookings)}
            badge="Live"
            hint="Finished jobs behind the totals above."
          />
          <StatCard
            label="Profile-recorded total"
            icon="shieldCheck"
            value={formatINR(earnings.storedTotalEarnings)}
            badge="Stored"
            hint="Counter kept on your driver profile."
          />
        </div>
      </section>

      <section
        aria-labelledby="completed-earnings-heading"
        className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
      >
        <h2 id="completed-earnings-heading" className="font-display text-xl font-bold text-ev-dark">
          Completed bookings
        </h2>
        {completed.length === 0 ? (
          <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-ev-muted">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" />
            <span>No completed bookings assigned to you yet, so earnings are ₹0.00. Completed totals will list here.</span>
          </p>
        ) : (
          <ul className="mt-5 space-y-3">
            {completed.map((booking) => (
              <li
                key={booking.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ev-grey px-4 py-3 text-sm"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-ev-dark">
                    {booking.vehicle?.brand || 'Vehicle'} {booking.vehicle?.model || ''} ·{' '}
                    {booking.vehicle?.plateNumber || ''}
                  </span>
                  <span className="block text-xs text-ev-muted">
                    Completed {formatDateTime(completedAt(booking))}
                    {booking.review ? ` · Rated ${booking.review.rating}/5 by customer` : ''}
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="font-display text-base font-extrabold text-ev-dark">
                    {formatINR(booking.totalAmount)}
                  </span>
                  <StatusBadge status={booking.status} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
