// Format a date value (ISO string or Date) for display, e.g. "28 Dec 2026".
// Falls back to the given placeholder when the value is missing or invalid.
// Format a date + time for history timelines, e.g. "28 Dec 2026, 4:32 PM".
export function formatDateTime(value, fallback = '—') {
  if (!value) return fallback
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return fallback
  return `${formatDate(date)}${date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  })}`
}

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
