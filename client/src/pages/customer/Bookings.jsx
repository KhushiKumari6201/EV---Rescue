import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import StatusBadge from '../../components/booking/StatusBadge.jsx'
import FormAlert from '../../components/FormAlert.jsx'
import FormSuccess from '../../components/FormSuccess.jsx'
import Icon from '../../components/Icon.jsx'
import Input from '../../components/Input.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { fetchMyBookingsRequest } from '../../services/booking.service.js'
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

function BookingCard({ booking }) {
  const vehicle = booking.vehicle || {}
  const details = [
    ['Service', booking.serviceType === 'emergency' ? 'Emergency' : 'Standard'],
    ['Charge', `${booking.currentBattery}% → ${booking.targetBattery}%`],
    ['Energy needed', `${booking.requiredKwh} kWh`],
    ['Total', formatINR(booking.totalAmount)],
    ['Booked on', formatDate(booking.createdAt)],
    ['Payment', booking.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'],
  ]
  const where = booking.location?.address?.trim()
    ? booking.location.address
    : booking.location
      ? `${booking.location.lat.toFixed(4)}, ${booking.location.lng.toFixed(4)}`
      : 'Location not set'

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

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button to={`/customer/bookings/${booking.id}`} size="sm" variant="dark">
          View details
        </Button>
        {booking.review && (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ev-dark">
            <Icon name="star" className="h-4 w-4 text-amber-500" />
            Reviewed {booking.review.rating}/5
          </span>
        )}
      </div>
    </article>
  )
}

// "/customer/bookings" - the customer's booking history with a status filter.
export default function CustomerBookings() {
  usePageTitle('My Bookings')
  const location = useLocation()
  const [notice] = useState(() => location.state?.notice || '')

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  async function loadBookings() {
    setLoading(true)
    setLoadError('')
    try {
      const list = await fetchMyBookingsRequest()
      setBookings(list)
    } catch (error) {
      setLoadError(parseApiError(error, 'Could not load your bookings. Please try again.').message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false

    fetchMyBookingsRequest()
      .then((list) => {
        if (!cancelled) setBookings(list)
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(parseApiError(error, 'Could not load your bookings. Please try again.').message)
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
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">Mobile charging</p>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">My Bookings</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
            Your charging bookings and their live status. Open a booking for the full price breakdown,
            timeline, and — while it is still Pending or Accepted — cancellation.
          </p>
        </div>
        <Button to="/customer/bookings/new" leftIcon={<Icon name="plus" className="h-4 w-4" strokeWidth={2.4} />} className="shrink-0">
          Book charging
        </Button>
      </header>

      <FormSuccess>{notice}</FormSuccess>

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
          <h2 className="mt-5 font-display text-xl font-bold text-ev-dark">No bookings yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ev-muted">
            When you confirm a charging booking it will appear here with its status and price. Start
            by estimating your price on the Book Charging page.
          </p>
          <div className="mt-6">
            <Button to="/customer/bookings/new" leftIcon={<Icon name="bolt" className="h-4 w-4" />}>
              Book mobile charging
            </Button>
          </div>
        </section>
      )}

      {!loading && !loadError && bookings.length > 0 && filtered.length === 0 && (
        <p role="status" className="rounded-[2rem] border border-ev-dark/8 bg-white px-6 py-10 text-center text-sm text-ev-muted shadow-soft">
          No bookings with status “{statusFilter}” yet. Try a different filter.
        </p>
      )}

      {!loading && !loadError && filtered.length > 0 && (
        <div className="space-y-5">
          {filtered.map((booking) => (
            <BookingCard key={booking.id} booking={booking} />
          ))}
        </div>
      )}
    </div>
  )
}
