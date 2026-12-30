import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import FormAlert from '../../components/FormAlert.jsx'
import PriceEstimationCard from '../../components/booking/PriceEstimationCard.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { createBookingRequest } from '../../services/booking.service.js'
import { parseApiError } from '../../utils/apiError.js'
import { buildCreateBookingPayload } from '../../utils/bookingValidation.js'
import { VEHICLE_TYPE_OPTIONS } from '../../utils/vehicleData.js'

const TYPE_LABELS = Object.fromEntries(VEHICLE_TYPE_OPTIONS.map((option) => [option.value, option.label]))

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ev-muted">{label}</dt>
      <dd className="text-right font-semibold text-ev-dark">{value}</dd>
    </div>
  )
}

// "/customer/bookings/new/summary" - review everything, then confirm.
// Confirming POSTs the booking details; the server recalculates the price
// and saves a Pending booking. Arriving here without an estimate
// (refresh / direct link) returns to the booking form.
export default function CustomerBookingSummary() {
  usePageTitle('Booking Summary')
  const location = useLocation()
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const [confirmError, setConfirmError] = useState('')

  const booking = location.state?.booking
  const vehicle = location.state?.vehicle
  const estimate = location.state?.estimate

  if (!booking || !vehicle || !estimate) {
    return <Navigate to="/customer/bookings/new" replace />
  }

  async function handleConfirm() {
    if (confirming) return
    setConfirmError('')

    // A van needs somewhere to go: the map pin is required to book.
    if (!booking.location) {
      setConfirmError('Please set a location pin on the booking form first (click the map or use your current location).')
      return
    }

    setConfirming(true)
    try {
      const created = await createBookingRequest(buildCreateBookingPayload(booking, booking.location))
      navigate(`/customer/bookings/${created.id}`, {
        state: { notice: 'Booking created successfully. It is Pending — we will update you here when a van is assigned.' },
      })
    } catch (error) {
      setConfirmError(parseApiError(error, 'Could not confirm your booking. Please try again.').message)
    } finally {
      setConfirming(false)
    }
  }

  const isEmergency = booking.serviceType === 'emergency'
  const backPath = isEmergency ? '/customer/bookings/emergency/new' : '/customer/bookings/new'
  const locationText = booking.location
    ? `${booking.location.lat.toFixed(5)}, ${booking.location.lng.toFixed(5)}`
    : 'No pin set'

  return (
    <div className="space-y-6">
      <header>
        <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">
          Mobile charging
          <Badge variant="amber" dot>
            Review before confirming
          </Badge>
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">Booking summary</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
          Check your vehicle, charge levels, location and price, then confirm. The server recalculates
          the price when you confirm — <strong className="font-semibold text-ev-dark">no payment is taken yet</strong>.
        </p>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section
          aria-labelledby="summary-details-heading"
          className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
        >
          <h2 id="summary-details-heading" className="font-display text-xl font-bold text-ev-dark">
            Your request
          </h2>

          <div className="mt-6 space-y-6 text-sm">
            <div>
              <h3 className="font-display text-base font-bold text-ev-dark">Vehicle</h3>
              <dl className="mt-3 space-y-2.5 border-t border-ev-dark/8 pt-3">
                <SummaryRow label="Vehicle" value={`${vehicle.brand} ${vehicle.model}`} />
                <SummaryRow label="Type" value={TYPE_LABELS[vehicle.vehicleType] || vehicle.vehicleType} />
                <SummaryRow label="Number plate" value={vehicle.plateNumber} />
                <SummaryRow label="Battery" value={`${vehicle.batteryCapacityKwh} kWh`} />
                <SummaryRow label="Connector" value={vehicle.connectorType} />
              </dl>
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-ev-dark">Charging</h3>
              <dl className="mt-3 space-y-2.5 border-t border-ev-dark/8 pt-3">
                <SummaryRow label="Current charge" value={`${booking.currentPercent}%`} />
                <SummaryRow label="Target charge" value={`${booking.targetPercent}%`} />
                <SummaryRow label="Energy needed" value={`${estimate.requiredKwh} kWh`} />
                <SummaryRow label="Service type" value={isEmergency ? 'Emergency' : 'Standard'} />
              </dl>
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-ev-dark">Location</h3>
              <dl className="mt-3 space-y-2.5 border-t border-ev-dark/8 pt-3">
                <SummaryRow label="Address" value={booking.address?.trim() ? booking.address.trim() : 'Not provided'} />
                <SummaryRow label="Map pin" value={locationText} />
              </dl>
              {!booking.location && (
                <p className="mt-2 text-xs leading-relaxed text-amber-800">
                  No pin was set — a location pin is required to confirm, so a van knows where to come.
                  Go back and click the map or use your current location.
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="space-y-6">
          <PriceEstimationCard estimate={estimate} />

          <section
            aria-labelledby="summary-next-heading"
            className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
          >
            <h2 id="summary-next-heading" className="font-display text-lg font-bold text-ev-dark">
              What happens next
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ev-muted">
              Confirming saves this as a <strong className="font-semibold text-ev-dark">Pending</strong> booking
              at the server-calculated price. Van assignment and payment arrive in later phases; you can
              cancel while it is Pending or Accepted from the booking page.
            </p>
            <FormAlert>{confirmError}</FormAlert>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Button variant="outline" onClick={() => navigate(backPath)} disabled={confirming}>
                Back to the estimate form
              </Button>
              <Button onClick={handleConfirm} disabled={confirming}>
                {confirming ? 'Confirming…' : 'Confirm booking'}
              </Button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ev-muted">
              No payment is taken yet — payment arrives in a later phase.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
