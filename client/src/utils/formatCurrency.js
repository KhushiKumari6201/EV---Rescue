// Format a rupee amount for display, e.g. 573.95 -> "₹573.95" (Indian locale).
// Display only - the server always calculates the actual numbers.
export function formatINR(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '—'
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}
