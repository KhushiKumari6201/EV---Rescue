import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import StatusBadge from '../../components/booking/StatusBadge.jsx'
import PriceEstimationCard from '../../components/booking/PriceEstimationCard.jsx'
import RatingInput from '../../components/review/RatingInput.jsx'
import FormAlert from '../../components/FormAlert.jsx'
import FormSuccess from '../../components/FormSuccess.jsx'
import Icon from '../../components/Icon.jsx'
import Input from '../../components/Input.jsx'
import Modal from '../../components/Modal.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { cancelBookingRequest, fetchBookingRequest } from '../../services/booking.service.js'
import { createReviewRequest } from '../../services/review.service.js'
import { parseApiError } from '../../utils/apiError.js'
import { formatDate, formatDateTime } from '../../utils/formatDate.js'
import { formatINR } from '../../utils/formatCurrency.js'
import { validateReviewForm } from '../../utils/reviewValidation.js'
import { VEHICLE_TYPE_OPTIONS } from '../../utils/vehicleData.js'

const TYPE_LABELS = Object.fromEntries(VEHICLE_TYPE_OPTIONS.map((option) => [option.value, option.label]))
const CANCELLABLE = ['Pending', 'Accepted']

function DetailRow({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ev-muted">{label}</dt>
      <dd className="text-right font-semibold text-ev-dark">{value}</dd>
    </div>
  )
}

// "/customer/bookings/:id" - one booking in full: vehicle, charging, location,
// server price breakdown, status timeline, cancel (Pending/Accepted) and
// review (after completion).
export default function CustomerBookingDetails() {
  usePageTitle('Booking Details')
  const { id } = useParams()
  const location = useLocation()
  const [notice, setNotice] = useState(() => location.state?.notice || '')

  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')

  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [reviewErrors, setReviewErrors] = useState({})
  const [reviewError, setReviewError] = useState('')
  const [reviewing, setReviewing] = useState(false)

  async function loadBooking() {
    const fresh = await fetchBookingRequest(id)
    setBooking(fresh)
    return fresh
  }

  useEffect(() => {
    let cancelled = false

    fetchBookingRequest(id)
      .then((fresh) => {
        if (!cancelled) setBooking(fresh)
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(parseApiError(error, 'Could not load this booking. Please try again.').message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  async function handleCancelConfirmed() {
    if (cancelling) return
    setCancelling(true)
    setCancelError('')
    try {
      const result = await cancelBookingRequest(id, cancelReason.trim())
      setBooking(result.data.booking)
      setCancelOpen(false)
      setCancelReason('')
      setNotice(result.message || 'Booking cancelled successfully.')
    } catch (error) {
      setCancelError(parseApiError(error, 'Could not cancel this booking. Please try again.').message)
    } finally {
      setCancelling(false)
    }
  }

  async function handleReviewSubmit(event) {
    event.preventDefault()
    if (reviewing) return

    const nextErrors = validateReviewForm({ rating, comment })
    setReviewErrors(nextErrors)
    setReviewError('')
    if (Object.keys(nextErrors).length > 0) return

    setReviewing(true)
    try {
      await createReviewRequest({ bookingId: id, rating, comment: comment.trim() })
      await loadBooking()
      setNotice('Thank you — your review has been submitted.')
    } catch (error) {
      const parsed = parseApiError(error, 'Could not submit your review. Please try again.')
      setReviewError(parsed.message)
      if (parsed.fieldErrors.rating) setReviewErrors({ rating: parsed.fieldErrors.rating })
    } finally {
      setReviewing(false)
    }
  }

  if (loading) {
    return (
      <p role="status" className="rounded-[2rem] border border-ev-dark/8 bg-white px-6 py-10 text-center text-sm text-ev-muted shadow-soft">
        Loading your booking…
      </p>
    )
  }

  if (loadError || !booking) {
    return (
      <div className="space-y-6">
        <div className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-8">
          <FormAlert>{loadError || 'This booking could not be found.'}</FormAlert>
          <div className="mt-5">
            <Button to="/customer/bookings" variant="outline">
              Back to My Bookings
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const vehicle = booking.vehicle || {}
  const isCancellable = CANCELLABLE.includes(booking.status)
  const estimateForCard = {
    ...booking.priceBreakdown,
    currentPercent: booking.currentBattery,
    targetPercent: booking.targetBattery,
    batteryCapacityKwh: vehicle.batteryCapacityKwh,
    isEmergency: booking.serviceType === 'emergency',
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">
          Booking details
          {booking.serviceType === 'emergency' && (
            <Badge variant="amber" dot>
              Emergency
            </Badge>
          )}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl font-bold text-ev-dark sm:text-3xl">
            {vehicle.brand || 'Vehicle'} {vehicle.model || ''}
          </h1>
          <StatusBadge status={booking.status} />
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
          Booked on {formatDateTime(booking.createdAt)} · {vehicle.plateNumber || ''} · Total{' '}
          {formatINR(booking.totalAmount)} · Payment {booking.paymentStatus === 'paid' ? 'paid' : 'unpaid'}
        </p>
        <p className="mt-2 text-sm">
          <Link to="/customer/bookings" className="font-semibold text-ev-green hover:text-ev-dark">
            ← Back to My Bookings
          </Link>
        </p>
      </header>

      <FormSuccess>{notice}</FormSuccess>

      <div className="grid items-start gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <section
            aria-labelledby="booking-details-heading"
            className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
          >
            <h2 id="booking-details-heading" className="font-display text-xl font-bold text-ev-dark">
              Booking details
            </h2>
            <div className="mt-6 space-y-6 text-sm">
              <div>
                <h3 className="font-display text-base font-bold text-ev-dark">Vehicle</h3>
                <dl className="mt-3 space-y-2.5 border-t border-ev-dark/8 pt-3">
                  <DetailRow label="Vehicle" value={`${vehicle.brand || '—'} ${vehicle.model || ''}`} />
                  <DetailRow label="Type" value={TYPE_LABELS[vehicle.vehicleType] || vehicle.vehicleType || '—'} />
                  <DetailRow label="Number plate" value={vehicle.plateNumber || '—'} />
                  <DetailRow label="Battery" value={vehicle.batteryCapacityKwh ? `${vehicle.batteryCapacityKwh} kWh` : '—'} />
                  <DetailRow label="Connector" value={booking.connectorType || vehicle.connectorType || '—'} />
                </dl>
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-ev-dark">Charging</h3>
                <dl className="mt-3 space-y-2.5 border-t border-ev-dark/8 pt-3">
                  <DetailRow label="Current charge" value={`${booking.currentBattery}%`} />
                  <DetailRow label="Target charge" value={`${booking.targetBattery}%`} />
                  <DetailRow label="Energy needed" value={`${booking.requiredKwh} kWh`} />
                  <DetailRow label="Service type" value={booking.serviceType === 'emergency' ? 'Emergency' : 'Standard'} />
                  <DetailRow label="Energy delivered" value={booking.deliveredKwh ? `${booking.deliveredKwh} kWh` : 'Not yet'} />
                </dl>
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-ev-dark">Location</h3>
                <dl className="mt-3 space-y-2.5 border-t border-ev-dark/8 pt-3">
                  <DetailRow label="Address" value={booking.location?.address?.trim() ? booking.location.address : 'Not provided'} />
                  <DetailRow
                    label="Map pin"
                    value={
                      booking.location
                        ? `${booking.location.lat.toFixed(5)}, ${booking.location.lng.toFixed(5)}`
                        : 'Not set'
                    }
                  />
                </dl>
              </div>
              {booking.cancellation && (
                <div>
                  <h3 className="font-display text-base font-bold text-ev-dark">Cancellation</h3>
                  <dl className="mt-3 space-y-2.5 border-t border-red-100 pt-3">
                    <DetailRow label="Cancelled on" value={formatDateTime(booking.cancellation.cancelledAt)} />
                    {booking.cancellation.reason && (
                      <DetailRow label="Reason" value={booking.cancellation.reason} />
                    )}
                  </dl>
                </div>
              )}
            </div>

            {isCancellable && (
              <div className="mt-7 border-t border-ev-dark/8 pt-5">
                <Button
                  variant="outline"
                  onClick={() => {
                    setCancelError('')
                    setCancelOpen(true)
                  }}
                  leftIcon={<Icon name="close" className="h-4 w-4" />}
                >
                  Cancel this booking
                </Button>
                <p className="mt-2 text-xs text-ev-muted">
                  You can cancel while this booking is Pending or Accepted.
                </p>
              </div>
            )}
          </section>

          <section
            aria-labelledby="booking-timeline-heading"
            className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
          >
            <h2 id="booking-timeline-heading" className="font-display text-xl font-bold text-ev-dark">
              Status timeline
            </h2>
            <ol className="mt-5 space-y-4">
              {(booking.statusHistory || []).map((entry, index) => (
                <li key={`${entry.status}-${index}`} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ev-mint text-ev-dark">
                    <Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.6} />
                  </span>
                  <span>
                    <span className="font-semibold text-ev-dark">{entry.status}</span>{' '}
                    <span className="text-ev-muted">· {formatDateTime(entry.changedAt)}</span>
                    {entry.note && <span className="block text-ev-muted">{entry.note}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section
            aria-labelledby="booking-review-heading"
            className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
          >
            <h2 id="booking-review-heading" className="font-display text-xl font-bold text-ev-dark">
              Your review
            </h2>
            {booking.review ? (
              <div className="mt-4">
                <RatingInput label="Your rating" value={booking.review.rating} disabled />
                {booking.review.comment ? (
                  <p className="mt-3 text-sm leading-relaxed text-ev-ink/80">“{booking.review.comment}”</p>
                ) : (
                  <p className="mt-3 text-sm text-ev-muted">No comment added.</p>
                )}
                <p className="mt-2 text-xs text-ev-muted">Submitted on {formatDate(booking.review.createdAt)}.</p>
              </div>
            ) : booking.status === 'Completed' ? (
              <>
                <p className="mt-2 text-sm leading-relaxed text-ev-muted">
                  How was this charging visit? One review per booking.
                </p>
                <FormAlert>{reviewError}</FormAlert>
                <form noValidate onSubmit={handleReviewSubmit} className="mt-5 space-y-5">
                  <div>
                    <RatingInput label="Your rating" value={rating} onChange={setRating} disabled={reviewing} />
                    {reviewErrors.rating && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                        {reviewErrors.rating}
                      </p>
                    )}
                  </div>
                  <Input
                    label="Comment (optional)"
                    name="comment"
                    as="textarea"
                    rows={3}
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder="Tell us how it went"
                    error={reviewErrors.comment}
                    disabled={reviewing}
                  />
                  <Button type="submit" disabled={reviewing}>
                    {reviewing ? 'Submitting…' : 'Submit review'}
                  </Button>
                </form>
              </>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-ev-muted">
                You can review this booking once it is Completed.
              </p>
            )}
          </section>
        </div>

        <PriceEstimationCard estimate={estimateForCard} />
      </div>

      <Modal
        open={cancelOpen}
        onClose={() => {
          if (!cancelling) setCancelOpen(false)
        }}
        title="Cancel this booking?"
        description="Your booking will be marked Cancelled. This cannot be undone — you can book again any time."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setCancelOpen(false)} disabled={cancelling}>
              Keep booking
            </Button>
            <button
              type="button"
              onClick={handleCancelConfirmed}
              disabled={cancelling}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {cancelling ? 'Cancelling…' : 'Yes, cancel booking'}
            </button>
          </>
        }
      >
        <FormAlert>{cancelError}</FormAlert>
        <Input
          label="Reason (optional)"
          name="cancelReason"
          as="textarea"
          rows={3}
          value={cancelReason}
          onChange={(event) => setCancelReason(event.target.value)}
          placeholder="e.g. Plans changed"
          hint="Up to 200 characters. The team can see this reason."
          disabled={cancelling}
        />
      </Modal>
    </div>
  )
}
