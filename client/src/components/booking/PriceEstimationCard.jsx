import { formatINR } from '../../utils/formatCurrency.js'
import Badge from '../Badge.jsx'
import Icon from '../Icon.jsx'

// The server-calculated price breakdown, shown as an estimate.
// Every number here comes from POST /api/bookings/estimate - the browser
// never calculates (or sends) a price.
export default function PriceEstimationCard({ estimate }) {
  if (!estimate) return null

  const rows = [
    ['Base / visit fee', formatINR(estimate.baseFee)],
    [
      `Charging (${estimate.requiredKwh} kWh × ${formatINR(estimate.perKwhRate)})`,
      formatINR(estimate.chargingCost),
    ],
    [
      estimate.distanceKm > 0
        ? `Distance (${estimate.chargeableKm} of ${estimate.distanceKm} km chargeable; first ${estimate.freeKm} km free)`
        : 'Distance fee (travel is charged once a van is assigned)',
      formatINR(estimate.distanceFee),
    ],
  ]

  if (estimate.isEmergency) {
    rows.push(['Emergency surcharge', formatINR(estimate.emergencySurcharge)])
  }

  rows.push(['Subtotal', formatINR(estimate.subtotal)])
  rows.push([`GST (${estimate.gstPercent}%)`, formatINR(estimate.gstAmount)])

  return (
    <section
      aria-labelledby="price-estimation-heading"
      className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="price-estimation-heading" className="font-display text-xl font-bold text-ev-dark">
          Price estimation
        </h2>
        <Badge variant="amber" dot>
          Estimate only
        </Badge>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-ev-muted">
        Charging {estimate.currentPercent}% → {estimate.targetPercent}% of your{' '}
        {estimate.batteryCapacityKwh} kWh battery needs {estimate.requiredKwh} kWh.
        {estimate.isEmergency ? ' Emergency service is included in this estimate.' : ''}
      </p>

      <dl className="mt-5 space-y-3 border-t border-ev-dark/8 pt-5 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4">
            <dt className="text-ev-muted">{label}</dt>
            <dd className="font-semibold text-ev-dark">{value}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 border-t border-ev-dark/8 pt-3">
          <dt className="font-display text-base font-bold text-ev-dark">Estimated total</dt>
          <dd className="font-display text-2xl font-extrabold text-ev-dark">
            {formatINR(estimate.totalAmount)}
          </dd>
        </div>
      </dl>

      <p className="mt-5 flex items-start gap-2 rounded-2xl border border-ev-dark/10 bg-ev-grey px-4 py-3 text-xs leading-relaxed text-ev-muted">
        <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" />
        <span>
          Calculated on the server from the active rate card. Travel beyond the free kilometres is
          added when a van is assigned, and the final price is confirmed when charging completes.
          No booking is saved yet in this phase.
        </span>
      </p>
    </section>
  )
}
