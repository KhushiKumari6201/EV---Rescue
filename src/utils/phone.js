// One phone format for the whole server so duplicate checks behave predictably.
// Removes spaces, dashes, dots and brackets; keeps an optional leading "+".
export function normalizePhone(value) {
  if (typeof value !== 'string') return ''
  return value.trim().replace(/[\s\-().]/g, '')
}

// 10-15 digits, with an optional leading "+" country code.
export const PHONE_PATTERN = /^\+?\d{10,15}$/
