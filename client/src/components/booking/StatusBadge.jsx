// Colour-coded pill for a booking status (matches AGENTS.md booking statuses).
const STATUS_CLASSES = {
  Pending: 'border border-amber-200 bg-amber-50 text-amber-800',
  Accepted: 'border border-sky-200 bg-sky-50 text-sky-800',
  'On The Way': 'border border-violet-200 bg-violet-50 text-violet-800',
  Arrived: 'border border-teal-200 bg-teal-50 text-teal-800',
  Charging: 'border border-emerald-200 bg-emerald-50 text-emerald-800',
  Completed: 'border border-ev-dark/10 bg-ev-mint text-ev-dark',
  Cancelled: 'border border-red-200 bg-red-50 text-red-700',
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        STATUS_CLASSES[status] || 'border border-ev-dark/10 bg-ev-grey text-ev-dark'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {status}
    </span>
  )
}
