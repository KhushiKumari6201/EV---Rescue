import { useEffect, useState } from 'react'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import StatusBadge from '../../components/booking/StatusBadge.jsx'
import FormAlert from '../../components/FormAlert.jsx'
import Icon from '../../components/Icon.jsx'
import Input from '../../components/Input.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { fetchDriverHistoryRequest } from '../../services/driver.service.js'
import { parseApiError } from '../../utils/apiError.js'
import { formatDate } from '../../utils/formatDate.js'
import { formatINR } from '../../utils/formatCurrency.js'

const STATUS_FILTERS = [
  { value: 'All', label: 'All statuses' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Accepted', label: 'Accepted' },
  { value: 'On The Way', label: 'On The Way' },
  { value: 'Arrived', label: 'Arrived' },
  { value: 'Charging', label: 'Charging' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Cancelled', label: 'Cancelled' },
]

function DriverBookingCard({ booking }) {
  const vehicle = booking.vehicle || {}
  const where = booking.location?.address?.trim()
    ? booking.location.address
    : booking.location
      ? `${booking.location.lat.toFixed(4)}, ${booking.location.lng.toFixed(4)}`
      : 'Location not set'
  const details = [
    ['Service', booking.serviceType === 'emergency' ? 'Emergency' : 'Standard'],
    ['Charge', `${booking.currentBattery}% → ${booking.targetBattery}%`],
    ['Energy needed', `${booking.requiredKwh} kWh`],
    ['Total', formatINR(booking.totalAmount)],
    ['Booked on', formatDate(booking.createdAt)],
    ['Payment', booking.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'],
  ]

  return (
    <article className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ev-mint text-ev-dark">
            <Icon name="bolt" className="h-6 w-6" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold leading-snug text-ev-dark">
              {vehicle.brand || 'Vehicle'} {vehicle.model || ''}
            </h2>
            <p className="mt-0.5 text-sm text-ev-muted">
              {vehicle.plateNumber || ''} · {where}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {booking.serviceType === 'emergency' && <Badge variant="amber">Emergency</Badge>}
          <StatusBadge status={booking.status} />
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-ev-dark/8 pt-4 text-sm sm:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ev-muted">{label}</dt>
            <dd className="mt-0.5 font-semibold text-ev-dark">{value}</dd>
          </div>
        ))}
      </dl>

      {booking.review && (
        <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ev-dark">
          <Icon name="star" className="h-4 w-4 text-amber-500" />
          Customer rated {booking.review.rating}/5
        </p>
      )}
    </article>
  )
}

// "/driver/bookings" - bookings assigned to this driver, with a status filter.
export default function DriverBookings() {
  usePageTitle('Booking History')

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  async function loadBookings() {
    setLoading(true)
    setLoadError('')
    try {
      setBookings(await fetchDriverHistoryRequest())
    } catch (error) {
      setLoadError(parseApiError(error, 'Could not load your booking history. Please try again.').message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    fetchDriverHistoryRequest()
      .then((list) => {
        if (!cancelled) setBookings(list)
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(parseApiError(error, 'Could not load your booking history. Please try again.').message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const filtered =
    statusFilter === 'All' ? bookings : bookings.filter((booking) => booking.status === statusFilter)

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">Work</p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">Booking History</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
          Bookings assigned to you, newest first. Accepting jobs and advancing statuses arrive in
          the driver lifecycle phase.
        </p>
      </header>

      <div className="max-w-xs">
        <Input
          label="Filter by status"
          name="statusFilter"
          as="select"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          options={STATUS_FILTERS}
        />
      </div>

      {loading && (
        <p role="status" className="rounded-[2rem] border border-ev-dark/8 bg-white px-6 py-10 text-center text-sm text-ev-muted shadow-soft">
          Loading your bookings…
        </p>
      )}

      {!loading && loadError && (
        <div className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-8">
          <FormAlert>{loadError}</FormAlert>
          <div className="mt-5">
            <Button variant="outline" onClick={loadBookings}>
              Try again
            </Button>
          </div>
        </div>
      )}

      {!loading && !loadError && bookings.length === 0 && (
        <section className="rounded-[2rem] border-2 border-dashed border-ev-dark/15 bg-white/70 px-6 py-12 text-center sm:p-12">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ev-mint text-ev-dark">
            <Icon name="calendar" className="h-8 w-8" />
          </span>
          <h2 className="mt-5 font-display text-xl font-bold text-ev-dark">No assigned bookings yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ev-muted">
            When a booking is assigned to you it will appear here. Job requests and assignment arrive
            in a later phase.
          </p>
        </section>
      )}

      {!loading && !loadError && bookings.length > 0 && filtered.length === 0 && (
        <p role="status" className="rounded-[2rem] border border-ev-dark/8 bg-white px-6 py-10 text-center text-sm text-ev-muted shadow-soft">
          No assigned bookings with status “{statusFilter}” yet. Try a different filter.
        </p>
      )}

      {!loading && !loadError && filtered.length > 0 && (
        <div className="space-y-5">
          {filtered.map((booking) => (
            <DriverBookingCard key={booking.id} booking={booking} />
          ))}
        </div>
      )}
    </div>
  )
}
