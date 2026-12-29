import { useEffect, useState } from 'react'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import FormAlert from '../../components/FormAlert.jsx'
import FormSuccess from '../../components/FormSuccess.jsx'
import Icon from '../../components/Icon.jsx'
import Modal from '../../components/Modal.jsx'
import VehicleFormModal from '../../components/customer/VehicleFormModal.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import {
  deleteVehicleRequest,
  fetchVehiclesRequest,
  setDefaultVehicleRequest,
} from '../../services/vehicle.service.js'
import { parseApiError } from '../../utils/apiError.js'
import { formatDate } from '../../utils/formatDate.js'
import { VEHICLE_TYPE_OPTIONS } from '../../utils/vehicleData.js'

const TYPE_LABELS = Object.fromEntries(VEHICLE_TYPE_OPTIONS.map((option) => [option.value, option.label]))

// One saved vehicle as a card. Actions are passed in from the page so this
// stays a simple display component.
function VehicleCard({ vehicle, busy, onEdit, onMakeDefault, onDelete }) {
  const details = [
    ['Vehicle type', TYPE_LABELS[vehicle.vehicleType] || vehicle.vehicleType],
    ['Battery', `${vehicle.batteryCapacityKwh} kWh`],
    ['Connector', vehicle.connectorType],
    ['Number plate', vehicle.plateNumber],
    ['Added on', formatDate(vehicle.createdAt)],
  ]

  return (
    <article className="flex flex-col rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ev-mint text-ev-dark">
            <Icon name="car" className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold leading-snug text-ev-dark">
              {vehicle.brand} {vehicle.model}
            </h2>
            <p className="mt-0.5 text-sm text-ev-muted">{vehicle.plateNumber}</p>
          </div>
        </div>
        {vehicle.isDefault && (
          <Badge variant="mint" dot className="shrink-0">
            Default
          </Badge>
        )}
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-ev-dark/8 pt-4 text-sm">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ev-muted">{label}</dt>
            <dd className="mt-0.5 font-semibold text-ev-dark">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
        <Button
          size="sm"
          variant="outline"
          onClick={() => onEdit(vehicle)}
          disabled={busy}
          leftIcon={<Icon name="pencil" className="h-4 w-4" />}
        >
          Edit
        </Button>
        {!vehicle.isDefault && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onMakeDefault(vehicle)}
            disabled={busy}
            leftIcon={<Icon name="check" className="h-4 w-4" />}
          >
            {busy ? 'Working…' : 'Make default'}
          </Button>
        )}
        <button
          type="button"
          onClick={() => onDelete(vehicle)}
          disabled={busy}
          className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon name="trash" className="h-4 w-4" />
          Delete
        </button>
      </div>
    </article>
  )
}

// "/customer/vehicles" - the customer's garage: list, add, edit, set default
// and delete own vehicles. Only the signed-in customer's vehicles are fetched.
export default function CustomerVehicles() {
  usePageTitle('My Vehicles')

  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)
  // null = form closed; { vehicle: null } = add; { vehicle } = edit that vehicle.
  const [formVehicle, setFormVehicle] = useState(undefined)
  const [vehicleToDelete, setVehicleToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  async function refreshVehicles() {
    const list = await fetchVehiclesRequest()
    setVehicles(list)
    return list
  }

  // Load the garage once when the page opens.
  useEffect(() => {
    let cancelled = false

    fetchVehiclesRequest()
      .then((list) => {
        if (!cancelled) setVehicles(list)
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(parseApiError(error, 'Could not load your vehicles. Please try again.').message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function handleRetry() {
    setLoading(true)
    setLoadError('')
    try {
      await refreshVehicles()
    } catch (error) {
      setLoadError(parseApiError(error, 'Could not load your vehicles. Please try again.').message)
    } finally {
      setLoading(false)
    }
  }

  // The add/edit modal finished: close it, reload the list and show the message.
  async function handleSaved(message) {
    setFormVehicle(undefined)
    setActionError('')
    try {
      await refreshVehicles()
      setNotice(message || 'Vehicle saved successfully.')
    } catch (error) {
      setActionError(parseApiError(error, 'Vehicle saved, but the list could not be refreshed. Please reload.').message)
    }
  }

  async function handleMakeDefault(vehicle) {
    if (busyId) return
    setBusyId(vehicle.id)
    setNotice('')
    setActionError('')
    try {
      const result = await setDefaultVehicleRequest(vehicle.id)
      const updated = result?.data?.vehicle
      if (updated) {
        setVehicles((previous) =>
          previous
            .map((item) => (item.id === updated.id ? updated : { ...item, isDefault: false }))
            .sort((a, b) => Number(b.isDefault) - Number(a.isDefault)),
        )
      }
      setNotice(result?.message || 'Default vehicle updated.')
    } catch (error) {
      setActionError(parseApiError(error, 'Could not update your default vehicle. Please try again.').message)
    } finally {
      setBusyId(null)
    }
  }

  async function handleDeleteConfirmed() {
    if (!vehicleToDelete || deleting) return
    setDeleting(true)
    setDeleteError('')
    try {
      const result = await deleteVehicleRequest(vehicleToDelete.id)
      setVehicleToDelete(null)
      await refreshVehicles()
      setNotice(result?.message || 'Vehicle deleted.')
    } catch (error) {
      setDeleteError(parseApiError(error, 'Could not delete this vehicle. Please try again.').message)
    } finally {
      setDeleting(false)
    }
  }

  // If the default vehicle is deleted, the server promotes the newest remaining
  // one - preview the same choice here so the confirmation is honest.
  const deleteReplacement =
    vehicleToDelete?.isDefault
      ? vehicles
          .filter((item) => item.id !== vehicleToDelete.id)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]
      : null

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">Garage</p>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">My Vehicles</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
            Save the electric vehicles you want help with, so booking charging or roadside help takes
            only a few taps. Only you can see the vehicles saved to your account.
          </p>
        </div>
        <Button
          onClick={() => {
            setNotice('')
            setActionError('')
            setFormVehicle({ vehicle: null })
          }}
          leftIcon={<Icon name="plus" className="h-4 w-4" strokeWidth={2.4} />}
          className="shrink-0"
        >
          Add vehicle
        </Button>
      </header>

      <FormSuccess>{notice}</FormSuccess>
      <FormAlert>{actionError}</FormAlert>

      {loading && (
        <p role="status" className="rounded-[2rem] border border-ev-dark/8 bg-white px-6 py-10 text-center text-sm text-ev-muted shadow-soft">
          Loading your vehicles…
        </p>
      )}

      {!loading && loadError && (
        <div className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-8">
          <FormAlert>{loadError}</FormAlert>
          <div className="mt-5">
            <Button variant="outline" onClick={handleRetry}>
              Try again
            </Button>
          </div>
        </div>
      )}

      {!loading && !loadError && vehicles.length === 0 && (
        <section className="rounded-[2rem] border-2 border-dashed border-ev-dark/15 bg-white/70 px-6 py-12 text-center sm:p-12">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ev-mint text-ev-dark">
            <Icon name="car" className="h-8 w-8" />
          </span>
          <h2 className="mt-5 font-display text-xl font-bold text-ev-dark">No vehicles yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ev-muted">
            Add your first electric vehicle — brand, battery size, connector type and number plate —
            and it will become your default vehicle for faster bookings later.
          </p>
          <div className="mt-6">
            <Button onClick={() => setFormVehicle({ vehicle: null })} leftIcon={<Icon name="plus" className="h-4 w-4" strokeWidth={2.4} />}>
              Add your first vehicle
            </Button>
          </div>
        </section>
      )}

      {!loading && !loadError && vehicles.length > 0 && (
        <>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ev-muted">
            {vehicles.length} saved {vehicles.length === 1 ? 'vehicle' : 'vehicles'}
          </p>
          <div className="grid gap-5 md:grid-cols-2">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                busy={busyId === vehicle.id}
                onEdit={(item) => {
                  setNotice('')
                  setActionError('')
                  setFormVehicle({ vehicle: item })
                }}
                onMakeDefault={handleMakeDefault}
                onDelete={(item) => {
                  setDeleteError('')
                  setVehicleToDelete(item)
                }}
              />
            ))}
          </div>
        </>
      )}

      {formVehicle !== undefined && (
        <VehicleFormModal
          key={formVehicle.vehicle?.id || 'new-vehicle'}
          vehicle={formVehicle.vehicle}
          onClose={() => setFormVehicle(undefined)}
          onSaved={handleSaved}
        />
      )}

      <Modal
        open={Boolean(vehicleToDelete)}
        onClose={() => {
          if (!deleting) setVehicleToDelete(null)
        }}
        title="Delete this vehicle?"
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setVehicleToDelete(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <button
              type="button"
              onClick={handleDeleteConfirmed}
              disabled={deleting}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Icon name="trash" className="h-4 w-4" />
              {deleting ? 'Deleting…' : 'Delete vehicle'}
            </button>
          </>
        }
      >
        {vehicleToDelete && (
          <>
            <FormAlert>{deleteError}</FormAlert>
            <p className="text-sm leading-relaxed text-ev-muted">
              <strong className="font-semibold text-ev-dark">
                {vehicleToDelete.brand} {vehicleToDelete.model} ({vehicleToDelete.plateNumber})
              </strong>{' '}
              will be removed from your garage. This cannot be undone here — you can add it again later
              with the same number plate.
            </p>
            {vehicleToDelete.isDefault &&
              (deleteReplacement ? (
                <p className="mt-3 text-sm leading-relaxed text-ev-muted">
                  It is your default vehicle, so{' '}
                  <strong className="font-semibold text-ev-dark">
                    {deleteReplacement.brand} {deleteReplacement.model}
                  </strong>{' '}
                  will become your default instead.
                </p>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-ev-muted">
                  It is your only vehicle, so you will have no default vehicle until you add another one.
                </p>
              ))}
          </>
        )}
      </Modal>
    </div>
  )
}
