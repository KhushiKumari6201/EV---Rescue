import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import PriceEstimationCard from '../../components/booking/PriceEstimationCard.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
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

// "/customer/bookings/new/summary" - review everything before booking.
// Phase 7 is estimate-only: this page shows the server estimate and says
// plainly that confirming a booking is not live yet. Arriving here without
// an estimate (refresh / direct link) returns to the booking form.
export default function CustomerBookingSummary() {
  usePageTitle('Booking Summary')
  const location = useLocation()
  const navigate = useNavigate()

  const booking = location.state?.booking
  const vehicle = location.state?.vehicle
  const estimate = location.state?.estimate

  if (!booking || !vehicle || !estimate) {
    return <Navigate to="/customer/bookings/new" replace />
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
            Estimate only
          </Badge>
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">Booking summary</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
          Check your vehicle, charge levels, location and price before booking. In this phase the
          summary is a review step only — <strong className="font-semibold text-ev-dark">no booking is saved yet</strong>.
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
                <p className="mt-2 text-xs leading-relaxed text-ev-muted">
                  No pin was set — add one on the booking form so a van can be routed to you in the
                  next phase.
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
              Booking confirmation, van assignment and payment are not live yet. Keep this estimate
              for reference — when booking opens, your price is recalculated on the server and
              confirmed before any payment.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Button variant="outline" onClick={() => navigate(backPath)}>
                Back to the estimate form
              </Button>
              <Button disabled aria-describedby="confirm-disabled-note">
                Confirm booking
              </Button>
            </div>
            <p id="confirm-disabled-note" className="mt-2 text-xs leading-relaxed text-ev-muted">
              Disabled for now: bookings are not saved in Phase 7.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
