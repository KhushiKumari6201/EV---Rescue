import { useState } from 'react'
import { createVehicleRequest, updateVehicleRequest } from '../../services/vehicle.service.js'
import { parseApiError } from '../../utils/apiError.js'
import {
  buildVehiclePayload,
  validateVehicleForm,
  vehicleToFormValues,
} from '../../utils/vehicleValidation.js'
import { CONNECTOR_TYPE_OPTIONS, POPULAR_INDIAN_EVS, VEHICLE_TYPE_OPTIONS } from '../../utils/vehicleData.js'
import Button from '../Button.jsx'
import FormAlert from '../FormAlert.jsx'
import Icon from '../Icon.jsx'
import Input from '../Input.jsx'
import Modal from '../Modal.jsx'

const FORM_FIELDS = [
  'vehicleType',
  'brand',
  'model',
  'batteryCapacityKwh',
  'connectorType',
  'plateNumber',
  'isDefault',
]

// "Quick fill" choices: a popular Indian EV pre-fills brand, model, type,
// battery and connector. Everything stays editable afterwards.
const QUICK_FILL_OPTIONS = [
  { value: '', label: 'Choose a popular EV (optional)' },
  ...POPULAR_INDIAN_EVS.map((ev, index) => ({
    value: String(index),
    label: `${ev.brand} ${ev.model} - ${ev.batteryCapacityKwh} kWh, ${ev.connectorType}`,
  })),
]

// Modal form used for both "Add vehicle" (vehicle = null) and "Edit vehicle".
// The parent mounts it fresh each time, so the fields start from the vehicle.
export default function VehicleFormModal({ vehicle, onClose, onSaved }) {
  const isEditing = Boolean(vehicle)
  const [values, setValues] = useState(() => vehicleToFormValues(vehicle))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [quickFill, setQuickFill] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // The current default vehicle must stay default; another vehicle can be
  // marked default from the list instead (PATCH /vehicles/:id/default).
  const defaultLocked = isEditing && Boolean(vehicle.isDefault)

  function clearFieldErrors(fields) {
    setErrors((previous) => {
      if (!fields.some((field) => previous[field])) return previous
      const next = { ...previous }
      for (const field of fields) delete next[field]
      return next
    })
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target
    setValues((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
    clearFieldErrors([name])
    setFormError('')
  }

  function handleQuickFill(event) {
    const choice = event.target.value
    setQuickFill(choice)
    if (choice === '') return

    const ev = POPULAR_INDIAN_EVS[Number(choice)]
    if (!ev) return

    setValues((previous) => ({
      ...previous,
      vehicleType: ev.vehicleType,
      brand: ev.brand,
      model: ev.model,
      batteryCapacityKwh: String(ev.batteryCapacityKwh),
      connectorType: ev.connectorType,
    }))
    clearFieldErrors(['vehicleType', 'brand', 'model', 'batteryCapacityKwh', 'connectorType'])
    setFormError('')
  }

  function handleClose() {
    if (!submitting) onClose()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const nextErrors = validateVehicleForm(values)
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const payload = buildVehiclePayload(values)
      const result = isEditing
        ? await updateVehicleRequest(vehicle.id, payload)
        : await createVehicleRequest(payload)
      onSaved(result?.message)
    } catch (error) {
      const parsed = parseApiError(
        error,
        isEditing ? 'Could not update this vehicle. Please try again.' : 'Could not add this vehicle. Please try again.',
      )
      const knownErrors = {}
      for (const field of FORM_FIELDS) {
        if (parsed.fieldErrors[field]) knownErrors[field] = parsed.fieldErrors[field]
      }
      setErrors(knownErrors)
      setFormError(parsed.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open
      onClose={handleClose}
      title={isEditing ? 'Edit vehicle' : 'Add a vehicle'}
      description={
        isEditing
          ? 'Update the saved details below. Changes apply to your account only.'
          : 'Save an electric vehicle with its battery and connector so help arrives ready.'
      }
      size="lg"
    >
      <FormAlert>{formError}</FormAlert>

      <form noValidate onSubmit={handleSubmit} className="mt-2 space-y-5">
        <Input
          label="Quick fill from a popular EV"
          name="quickFill"
          as="select"
          value={quickFill}
          onChange={handleQuickFill}
          options={QUICK_FILL_OPTIONS}
          hint="Picking one fills brand, model, battery and connector - you can still edit them, and your own vehicle is never saved until you submit."
          disabled={submitting}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Vehicle type"
            name="vehicleType"
            as="select"
            value={values.vehicleType}
            onChange={handleChange}
            options={[{ value: '', label: 'Choose vehicle type' }, ...VEHICLE_TYPE_OPTIONS]}
            error={errors.vehicleType}
            disabled={submitting}
            required
          />
          <Input
            label="Connector type"
            name="connectorType"
            as="select"
            value={values.connectorType}
            onChange={handleChange}
            options={[{ value: '', label: 'Choose connector type' }, ...CONNECTOR_TYPE_OPTIONS]}
            error={errors.connectorType}
            disabled={submitting}
            required
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Brand"
            name="brand"
            value={values.brand}
            onChange={handleChange}
            placeholder="e.g. Tata"
            autoComplete="off"
            icon="car"
            error={errors.brand}
            disabled={submitting}
            required
          />
          <Input
            label="Model"
            name="model"
            value={values.model}
            onChange={handleChange}
            placeholder="e.g. Nexon EV"
            autoComplete="off"
            error={errors.model}
            disabled={submitting}
            required
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Battery capacity (kWh)"
            name="batteryCapacityKwh"
            type="number"
            inputMode="decimal"
            min="0.5"
            max="300"
            step="any"
            value={values.batteryCapacityKwh}
            onChange={handleChange}
            placeholder="e.g. 40.5"
            icon="batteryCheck"
            error={errors.batteryCapacityKwh}
            hint={errors.batteryCapacityKwh ? undefined : 'Usable battery size, 0.5 to 300 kWh.'}
            disabled={submitting}
            required
          />
          <Input
            label="Number plate"
            name="plateNumber"
            value={values.plateNumber}
            onChange={handleChange}
            placeholder="e.g. MH12AB1234"
            autoComplete="off"
            error={errors.plateNumber}
            hint={errors.plateNumber ? undefined : 'Spaces and dashes are removed automatically.'}
            disabled={submitting}
            required
          />
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-ev-dark/10 bg-ev-grey px-4 py-3">
            <input
              type="checkbox"
              name="isDefault"
              checked={values.isDefault}
              onChange={handleChange}
              disabled={submitting || defaultLocked}
              className="mt-0.5 h-5 w-5 shrink-0 accent-ev-green disabled:cursor-not-allowed"
            />
            <span>
              <span className="block text-sm font-semibold text-ev-dark">Make this my default vehicle</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-ev-muted">
                {defaultLocked
                  ? 'This is your current default vehicle. Mark another vehicle as default from the list first.'
                  : isEditing
                    ? 'Only one vehicle can be the default at a time.'
                    : 'Your first vehicle becomes the default automatically.'}
              </span>
            </span>
          </label>
          {errors.isDefault && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
              {errors.isDefault}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : isEditing ? 'Save changes' : 'Add vehicle'}
          </Button>
        </div>
      </form>

      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-ev-muted">
        <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" />
        <span>Popular EV sizes are a quick-fill guide only — always check the values match your own vehicle.</span>
      </p>
    </Modal>
  )
}
