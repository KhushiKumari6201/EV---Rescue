// Format a date value (ISO string or Date) for display, e.g. "28 Dec 2026".
// Falls back to the given placeholder when the value is missing or invalid.
export function formatDate(value, fallback = '—') {
  if (!value) return fallback
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return fallback
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
