import { useEffect, useState } from 'react'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import FormAlert from '../../components/FormAlert.jsx'
import Icon from '../../components/Icon.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { fetchDriverProfileRequest } from '../../services/driver.service.js'
import { parseApiError } from '../../utils/apiError.js'
import { formatDate, formatDateTime } from '../../utils/formatDate.js'
import { formatINR } from '../../utils/formatCurrency.js'

function Row({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ev-muted">{label}</dt>
      <dd className="text-right font-semibold text-ev-dark">{value}</dd>
    </div>
  )
}

// "/driver/profile" - read-only driver profile: account, licence/approval,
// last shared location and the assigned van. Licence/approval changes are
// made by an admin (no admin driver screen yet), so nothing here is editable.
export default function DriverProfile() {
  usePageTitle('Driver Profile')

  const [driver, setDriver] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  async function loadProfile() {
    setLoading(true)
    setLoadError('')
    try {
      setDriver(await fetchDriverProfileRequest())
    } catch (error) {
      setLoadError(parseApiError(error, 'Could not load your profile. Please try again.').message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    fetchDriverProfileRequest()
      .then((profile) => {
        if (!cancelled) setDriver(profile)
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(parseApiError(error, 'Could not load your profile. Please try again.').message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <p role="status" className="rounded-[2rem] border border-ev-dark/8 bg-white px-6 py-10 text-center text-sm text-ev-muted shadow-soft">
        Loading your profile…
      </p>
    )
  }

  if (loadError || !driver) {
    return (
      <div className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-8">
        <FormAlert>{loadError || 'Driver profile not found.'}</FormAlert>
        <div className="mt-5">
          <Button variant="outline" onClick={loadProfile}>
            Try again
          </Button>
        </div>
      </div>
    )
  }

  const account = driver.user || {}
  const van = driver.van

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">Account</p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">My Profile</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
          Your driver account, licence and assigned van. Licence and approval changes are made by an
          admin — ask support if anything here looks wrong.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="driver-account-heading"
          className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
        >
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ev-mint text-ev-dark">
              <Icon name="user" className="h-5 w-5" />
            </span>
            <div>
              <h2 id="driver-account-heading" className="font-display text-xl font-bold text-ev-dark">
                Driver account
              </h2>
              <p className="mt-1 text-sm text-ev-muted">The login you use for the driver dashboard.</p>
            </div>
          </div>
          <dl className="mt-6 space-y-3 border-t border-ev-dark/8 pt-5 text-sm">
            <Row label="Name" value={account.name || '—'} />
            <Row label="Email" value={account.email || '—'} />
            <Row label="Phone" value={account.phone || '—'} />
            <Row label="License number" value={driver.licenseNumber} />
            <Row label="Approval" value={driver.isApproved ? 'Approved' : 'Not approved yet'} />
            <Row label="Availability" value={driver.status === 'online' ? 'Online' : 'Offline'} />
            <Row label="Driver since" value={formatDate(driver.createdAt)} />
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge variant={driver.isApproved ? 'mint' : 'amber'} dot>
              {driver.isApproved ? 'Approved driver' : 'Approval pending'}
            </Badge>
            <Badge variant="outline">{driver.status}</Badge>
          </div>
        </section>

        <div className="space-y-6">
          <section
            aria-labelledby="driver-location-heading"
            className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
          >
            <h2 id="driver-location-heading" className="font-display text-lg font-bold text-ev-dark">
              Last shared location
            </h2>
            {driver.currentLocation ? (
              <dl className="mt-4 space-y-3 text-sm">
                <Row
                  label="Coordinates"
                  value={`${driver.currentLocation.lat.toFixed(5)}, ${driver.currentLocation.lng.toFixed(5)}`}
                />
                <Row label="Updated" value={formatDateTime(driver.currentLocation.updatedAt)} />
              </dl>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-ev-muted">
                No location shared yet. It updates when you toggle availability with coordinates or
                during jobs in a later phase.
              </p>
            )}
            <p className="mt-4 text-sm text-ev-muted">
              Lifetime booking earnings recorded on your profile:{' '}
              <strong className="font-semibold text-ev-dark">{formatINR(driver.totalEarnings)}</strong> (see
              Earnings for the live daily/total breakdown).
            </p>
          </section>

          <section
            aria-labelledby="driver-van-profile-heading"
            className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
          >
            <h2 id="driver-van-profile-heading" className="font-display text-lg font-bold text-ev-dark">
              Assigned service van
            </h2>
            {van ? (
              <dl className="mt-4 space-y-3 text-sm">
                <Row label="Van number" value={van.vanNumber} />
                <Row label="Battery capacity" value={`${van.batteryCapacityKwh} kWh`} />
                <Row label="Connectors" value={(van.connectorTypes || []).join(', ')} />
                <Row label="Van status" value={van.status} />
              </dl>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-ev-muted">
                No van is assigned to your account yet. Ask an admin to assign one so you can go online.
              </p>
            )}
            <p className="mt-4 flex items-start gap-2 rounded-2xl border border-ev-dark/10 bg-ev-grey px-4 py-3 text-xs leading-relaxed text-ev-muted">
              <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" />
              <span>Licence, approval and van changes are handled by an admin (screen coming in a later phase).</span>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
