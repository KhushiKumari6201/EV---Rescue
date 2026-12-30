// Browser-side checks for the Book Charging form.
// The server validates everything again (percent range, target > current,
// vehicle ownership) - this is only for quick feedback before the request.

export const BOOKING_SERVICE_TYPE_OPTIONS = [
  { value: 'standard', label: 'Standard' },
  { value: 'emergency', label: 'Emergency' },
]

const SERVICE_TYPE_VALUES = BOOKING_SERVICE_TYPE_OPTIONS.map((option) => option.value)

export const EMPTY_BOOKING_FORM = {
  vehicleId: '',
  currentPercent: '',
  targetPercent: '',
  serviceType: 'standard',
  address: '',
}

function percentError(label, rawValue) {
  if (rawValue === '' || rawValue === null || rawValue === undefined) return `${label} is required.`
  const value = Number(rawValue)
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    return `${label} must be a number between 0 and 100.`
  }
  return ''
}

export function validateBookingForm(values) {
  const errors = {}

  if (!values.vehicleId) errors.vehicleId = 'Choose a vehicle.'

  const currentError = percentError('Current charge', values.currentPercent)
  if (currentError) errors.currentPercent = currentError

  const targetError = percentError('Target charge', values.targetPercent)
  if (targetError) errors.targetPercent = targetError

  // Only compare when both percents are usable numbers.
  if (!currentError && !targetError && Number(values.targetPercent) <= Number(values.currentPercent)) {
    errors.targetPercent = 'Target charge must be higher than the current charge.'
  }

  if (!SERVICE_TYPE_VALUES.includes(values.serviceType)) {
    errors.serviceType = 'Choose Standard or Emergency.'
  }

  const address = (values.address || '').trim()
  if (address.length > 200) errors.address = 'Address must be 200 characters or fewer.'

  return errors
}

// The payload for POST /api/bookings (confirm). Same fields as the estimate,
// plus the map pin - the server requires a location and recalculates the
// price itself, so no totals are ever sent from here.
export function buildCreateBookingPayload(values, location) {
  return {
    vehicleId: values.vehicleId,
    currentPercent: Number(values.currentPercent),
    targetPercent: Number(values.targetPercent),
    serviceType: values.serviceType || 'standard',
    location: {
      lat: location.lat,
      lng: location.lng,
      address: (values.address || '').trim(),
    },
  }
}

// The exact payload for POST /api/bookings/estimate.
// distanceKm is 0 at estimate time: no van is assigned yet, so there is no
// server-known travel distance to charge for (see docs/ARCHITECTURE.md 4.5).
// No prices are ever sent - the server calculates everything.
export function buildEstimatePayload(values) {
  return {
    vehicleId: values.vehicleId,
    currentPercent: Number(values.currentPercent),
    targetPercent: Number(values.targetPercent),
    serviceType: values.serviceType || 'standard',
    distanceKm: 0,
  }
}
