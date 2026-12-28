// One number-plate format for the whole server so duplicate checks behave predictably.
// Example: "mh 12 ab-1234" -> "MH12AB1234".
export function normalizePlateNumber(value) {
  if (typeof value !== 'string') return ''
  return value.trim().toUpperCase().replace(/[\s\-.]/g, '')
}

// 6-15 uppercase letters/digits. Deliberately permissive so BH-series and
// state-specific formats pass; it only blocks junk or empty plates.
export const PLATE_NUMBER_PATTERN = /^[A-Z0-9]{6,15}$/
