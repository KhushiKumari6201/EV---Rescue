import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import FormAlert from '../../components/FormAlert.jsx'
import Icon from '../../components/Icon.jsx'
import Input from '../../components/Input.jsx'
import LocationPicker from '../../components/map/LocationPicker.jsx'
import PriceEstimationCard from '../../components/booking/PriceEstimationCard.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { estimatePriceRequest } from '../../services/booking.service.js'
import { fetchVehiclesRequest } from '../../services/vehicle.service.js'
import { parseApiError } from '../../utils/apiError.js'
import {
  BOOKING_SERVICE_TYPE_OPTIONS,
  EMPTY_BOOKING_FORM,
  buildEstimatePayload,
  validateBookingForm,
} from '../../utils/bookingValidation.js'

const PRICE_FIELDS = ['vehicleId', 'currentPercent', 'targetPercent', 'serviceType']

// "/customer/bookings/new" (standard) and "/customer/bookings/emergency/new"
// (emergencyPreset): pick a vehicle, say current/target charge, drop a pin,
// then ask the SERVER for a price. Phase 7 only estimates - no booking is
// saved yet, which the page says plainly before and after estimating.
export default function CustomerNewBooking({ emergencyPreset = false }) {
  usePageTitle(emergencyPreset ? 'Emergency Charging' : 'Book Charging')
  const navigate = useNavigate()

  const [vehicles, setVehicles] = useState([])
  const [loadingVehicles, setLoadingVehicles] = useState(true)
  const [vehiclesError, setVehiclesError] = useState('')
  const [values, setValues] = useState(() => ({
    ...EMPTY_BOOKING_FORM,
    serviceType: emergencyPreset ? 'emergency' : 'standard',
  }))
  const [location, setLocation] = useState(null)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [estimate, setEstimate] = useState(null)
  const [estimating, setEstimating] = useState(false)

  // Load the customer's garage and preselect the default vehicle.
  useEffect(() => {
    let cancelled = false

    fetchVehiclesRequest()
      .then((list) => {
        if (cancelled) return
        setVehicles(list)
        const preselected = list.find((vehicle) => vehicle.isDefault) || list[0]
        if (preselected) {
          setValues((previous) =>
            previous.vehicleId ? previous : { ...previous, vehicleId: preselected.id },
          )
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setVehiclesError(parseApiError(error, 'Could not load your vehicles. Please try again.').message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingVehicles(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const selectedVehicle = vehicles.find((vehicle) => vehicle.id === values.vehicleId) || null
  const vehicleOptions = [
    { value: '', label: loadingVehicles ? 'Loading your vehicles…' : 'Choose a vehicle' },
    ...vehicles.map((vehicle) => ({
      value: vehicle.id,
      label: `${vehicle.brand} ${vehicle.model} — ${vehicle.plateNumber} · ${vehicle.batteryCapacityKwh} kWh · ${vehicle.connectorType}`,
    })),
  ]

  function handleChange(event) {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => {
      if (!previous[name]) return previous
      const next = { ...previous }
      delete next[name]
      return next
    })
    setFormError('')
    // A changed vehicle/charge/service changes the price - drop the old estimate.
    if (PRICE_FIELDS.includes(name)) setEstimate(null)
  }

  function handleLocationChange(nextLocation) {
    setLocation(nextLocation)
  }

  async function handleEstimate(event) {
    event.preventDefault()
    if (estimating) return

    const nextErrors = validateBookingForm(values)
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setEstimating(true)
    try {
      // No prices are sent - the server calculates from the saved vehicle.
      const result = await estimatePriceRequest(buildEstimatePayload(values))
      setEstimate(result)
    } catch (error) {
      const parsed = parseApiError(error, 'Could not calculate your estimate. Please try again.')
      const knownErrors = {}
      for (const field of PRICE_FIELDS) {
        if (parsed.fieldErrors[field]) knownErrors[field] = parsed.fieldErrors[field]
      }
      setErrors(knownErrors)
      setFormError(parsed.message)
      setEstimate(null)
    } finally {
      setEstimating(false)
    }
  }

  function handleContinue() {
    if (!estimate || !selectedVehicle) return
    navigate('/customer/bookings/new/summary', {
      state: {
        booking: {
          ...values,
          currentPercent: Number(values.currentPercent),
          targetPercent: Number(values.targetPercent),
          location,
        },
        vehicle: selectedVehicle,
        estimate,
      },
    })
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">
          Mobile charging
          {emergencyPreset && (
            <Badge variant="amber" dot>
              Emergency
            </Badge>
          )}
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">
          {emergencyPreset ? 'Emergency Charging' : 'Book mobile charging'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
          Tell us about your EV and where it is parked, and we will calculate your price on the
          server. <strong className="font-semibold text-ev-dark">Estimates only for now:</strong> booking
          confirmation and payment arrive in the next phase, so nothing is booked or charged here yet.
        </p>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        {/* ---- Form card ---- */}
        <section
          aria-labelledby="booking-form-heading"
          className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
        >
          <h2 id="booking-form-heading" className="font-display text-xl font-bold text-ev-dark">
            Charging details
          </h2>

          <FormAlert>{formError}</FormAlert>
          <FormAlert>{vehiclesError}</FormAlert>

          {!loadingVehicles && vehicles.length === 0 && !vehiclesError && (
            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900" role="status">
              You have no saved vehicles yet. Add one first so we know its battery size and connector.
              <span className="mt-3 block">
                <Button to="/customer/vehicles" size="sm" variant="dark">
                  Go to My Vehicles
                </Button>
              </span>
            </div>
          )}

          <form noValidate onSubmit={handleEstimate} className="mt-6 space-y-5">
            <Input
              label="Vehicle"
              name="vehicleId"
              as="select"
              value={values.vehicleId}
              onChange={handleChange}
              options={vehicleOptions}
              error={errors.vehicleId}
              disabled={loadingVehicles || vehicles.length === 0}
              required
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Current charge (%)"
                name="currentPercent"
                type="number"
                inputMode="numeric"
                min="0"
                max="100"
                step="1"
                value={values.currentPercent}
                onChange={handleChange}
                placeholder="e.g. 20"
                icon="batteryCheck"
                error={errors.currentPercent}
                hint={errors.currentPercent ? undefined : '0–100%.'}
                required
              />
              <Input
                label="Target charge (%)"
                name="targetPercent"
                type="number"
                inputMode="numeric"
                min="0"
                max="100"
                step="1"
                value={values.targetPercent}
                onChange={handleChange}
                placeholder="e.g. 80"
                icon="bolt"
                error={errors.targetPercent}
                hint={errors.targetPercent ? undefined : 'Must be higher than the current charge.'}
                required
              />
            </div>

            <Input
              label="Service type"
              name="serviceType"
              as="select"
              value={values.serviceType}
              onChange={handleChange}
              options={BOOKING_SERVICE_TYPE_OPTIONS}
              error={errors.serviceType}
              hint={
                emergencyPreset
                  ? 'Emergency Charging always uses the emergency surcharge.'
                  : values.serviceType === 'emergency'
                    ? 'Emergency adds the emergency surcharge to your estimate.'
                    : 'Standard service. Choose Emergency only if you need help right now.'
              }
              disabled={emergencyPreset}
              required
            />

            <Input
              label="Manual address (optional)"
              name="address"
              value={values.address}
              onChange={handleChange}
              placeholder="e.g. MG Road, near the bus stop"
              icon="mapPin"
              error={errors.address}
              hint={errors.address ? undefined : 'Helps the driver find you. You can also just drop a pin below.'}
            />

            <div>
              <h3 className="mb-2 font-display text-base font-bold text-ev-dark">Your location</h3>
              <p className="mb-3 text-xs leading-relaxed text-ev-muted">
                Click the map, drag the pin, or use your current location. A pin is saved with the
                summary for the next phase — the estimate itself does not depend on it yet, because
                travel is charged once a van is assigned.
              </p>
              <LocationPicker position={location} onChange={handleLocationChange} />
            </div>

            <div className="pt-1">
              <Button type="submit" disabled={estimating || loadingVehicles || vehicles.length === 0}>
                {estimating ? 'Calculating…' : 'Get my estimate'}
              </Button>
            </div>
          </form>
        </section>

        {/* ---- Estimate side ---- */}
        <div className="space-y-6">
          {estimate ? (
            <>
              <PriceEstimationCard estimate={estimate} />
              <div>
                <Button onClick={handleContinue} className="w-full sm:w-auto">
                  Review booking summary
                </Button>
                <p className="mt-2 text-xs leading-relaxed text-ev-muted">
                  Reviewing the summary does not book anything yet in Phase 7.
                </p>
              </div>
            </>
          ) : (
            <section
              aria-labelledby="estimate-hint-heading"
              className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ev-mint text-ev-dark">
                  <Icon name="bolt" className="h-5 w-5" />
                </span>
                <h2 id="estimate-hint-heading" className="font-display text-xl font-bold text-ev-dark">
                  Price estimation
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ev-muted">
                Fill in your vehicle and charge levels, then press{' '}
                <strong className="font-semibold text-ev-dark">Get my estimate</strong>. The server
                works out the kWh, charging cost, GST and total from your vehicle&apos;s saved battery
                — your browser never sets the price.
              </p>
              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-ev-ink/80">
                <li className="flex gap-2">
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" strokeWidth={2.4} />
                  Energy is priced from your saved vehicle battery size
                </li>
                <li className="flex gap-2">
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" strokeWidth={2.4} />
                  Emergency service adds the emergency surcharge
                </li>
                <li className="flex gap-2">
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" strokeWidth={2.4} />
                  Travel is added later, once a van is assigned
                </li>
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
