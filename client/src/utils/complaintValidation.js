// Browser-side checks for the Help & Support complaint form.
// The server validates the same rules again.

export const COMPLAINT_CATEGORY_OPTIONS = [
  { value: 'booking', label: 'Booking help' },
  { value: 'pricing', label: 'Pricing question' },
  { value: 'vehicle', label: 'Vehicle / account' },
  { value: 'account', label: 'Account & login' },
  { value: 'payment', label: 'Payment' },
  { value: 'other', label: 'Something else' },
]

const CATEGORY_VALUES = COMPLAINT_CATEGORY_OPTIONS.map((option) => option.value)

export const EMPTY_COMPLAINT_FORM = {
  category: 'booking',
  message: '',
  bookingId: '',
}

export function validateComplaintForm(values) {
  const errors = {}
  const message = (values.message || '').trim()

  if (!values.category) errors.category = 'Choose a topic.'
  else if (!CATEGORY_VALUES.includes(values.category)) errors.category = 'Choose a topic from the list.'

  if (!message) errors.message = 'Tell us what happened.'
  else if (message.length < 10) errors.message = 'Please describe the issue in at least 10 characters.'
  else if (message.length > 1000) errors.message = 'Message must be 1000 characters or fewer.'

  return errors
}

// Payload for POST /api/complaints (empty booking choice is omitted).
export function buildComplaintPayload(values) {
  const payload = {
    category: values.category,
    message: values.message.trim(),
  }
  if (values.bookingId) payload.bookingId = values.bookingId
  return payload
}
