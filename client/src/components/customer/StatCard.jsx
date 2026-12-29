import Badge from '../Badge.jsx'
import Icon from '../Icon.jsx'

// Summary card for the customer dashboard overview.
// value defaults to an em dash: we show "—" instead of inventing numbers until
// real booking / vehicle / payment data exists.
export default function StatCard({
  label,
  icon,
  value = '—',
  hint = '',
  badge = 'No data yet',
}) {
  return (
    <article className="rounded-3xl border border-ev-dark/8 bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-ev-mint text-ev-dark">
          <Icon name={icon} className="h-5 w-5" />
        </span>
        <Badge variant="outline">{badge}</Badge>
      </div>

      <p className="mt-4 font-display text-3xl font-extrabold leading-none text-ev-dark">
        {value}
      </p>
      <h3 className="mt-2 text-sm font-semibold text-ev-dark">{label}</h3>
      {hint && <p className="mt-1 text-xs leading-relaxed text-ev-muted">{hint}</p>}
    </article>
  )
}
