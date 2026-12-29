// Browser-side checks for the Add / Edit Vehicle form.
// The server validates everything again - this is only for quick feedback.
import { CONNECTOR_TYPE_OPTIONS, VEHICLE_TYPE_OPTIONS } from './vehicleData.js'

// Same cleanup as the server: uppercase, remove spaces, dashes and dots.
export function normalizePlateNumber(value = '') {
  return String(value).trim().toUpperCase().replace(/[\s\-.]/g, '')
}

// 6-15 letters/digits, e.g. MH12AB1234 (matches the server rule).
export const PLATE_NUMBER_PATTERN = /^[A-Z0-9]{6,15}$/

const VEHICLE_TYPE_VALUES = VEHICLE_TYPE_OPTIONS.map((option) => option.value)
const CONNECTOR_TYPE_VALUES = CONNECTOR_TYPE_OPTIONS.map((option) => option.value)

export const EMPTY_VEHICLE_FORM = {
  vehicleType: '',
  brand: '',
  model: '',
  batteryCapacityKwh: '',
  connectorType: '',
  plateNumber: '',
  isDefault: false,
}

// Turn a saved vehicle (from the API) into editable form values.
export function vehicleToFormValues(vehicle) {
  if (!vehicle) return { ...EMPTY_VEHICLE_FORM }
  return {
    vehicleType: vehicle.vehicleType || '',
    brand: vehicle.brand || '',
    model: vehicle.model || '',
    batteryCapacityKwh: String(vehicle.batteryCapacityKwh ?? ''),
    connectorType: vehicle.connectorType || '',
    plateNumber: vehicle.plateNumber || '',
    isDefault: Boolean(vehicle.isDefault),
  }
}

// Clean the form values into the exact payload the API expects.
export function buildVehiclePayload(values) {
  return {
    vehicleType: values.vehicleType,
    brand: values.brand.trim(),
    model: values.model.trim(),
    batteryCapacityKwh: Number(values.batteryCapacityKwh),
    connectorType: values.connectorType,
    plateNumber: normalizePlateNumber(values.plateNumber),
    isDefault: Boolean(values.isDefault),
  }
}

export function validateVehicleForm(values) {
  const errors = {}
  const brand = values.brand.trim()
  const model = values.model.trim()
  const battery = Number(values.batteryCapacityKwh)
  const plateNumber = normalizePlateNumber(values.plateNumber)

  if (!values.vehicleType) errors.vehicleType = 'Vehicle type is required.'
  else if (!VEHICLE_TYPE_VALUES.includes(values.vehicleType)) {
    errors.vehicleType = 'Choose car, scooter, bike or auto.'
  }

  if (!brand) errors.brand = 'Brand is required.'
  else if (brand.length < 2) errors.brand = 'Brand must be at least 2 characters.'
  else if (brand.length > 40) errors.brand = 'Brand must be 40 characters or fewer.'

  if (!model) errors.model = 'Model is required.'
  else if (model.length > 40) errors.model = 'Model must be 40 characters or fewer.'

  if (!String(values.batteryCapacityKwh).trim()) {
    errors.batteryCapacityKwh = 'Battery capacity is required.'
  } else if (!Number.isFinite(battery) || battery < 0.5 || battery > 300) {
    errors.batteryCapacityKwh = 'Enter a number between 0.5 and 300 kWh.'
  }

  if (!values.connectorType) errors.connectorType = 'Connector type is required.'
  else if (!CONNECTOR_TYPE_VALUES.includes(values.connectorType)) {
    errors.connectorType = 'Choose a connector type from the list.'
  }

  if (!plateNumber) errors.plateNumber = 'Number plate is required.'
  else if (!PLATE_NUMBER_PATTERN.test(plateNumber)) {
    errors.plateNumber = 'Enter a valid number plate (6-15 letters/digits, e.g. MH12AB1234).'
  }

  return errors
}
