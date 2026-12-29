// Browser-side checks for the Login and Signup forms.
// The server validates everything again - this is only for quick feedback.
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const PHONE_PATTERN = /^\+?\d{10,15}$/

export const EMPTY_LOGIN_FORM = { email: '', password: '' }
export const EMPTY_SIGNUP_FORM = {
  name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
}

// Same cleanup as the server: strip spaces, dashes, dots and brackets.
export function normalizePhone(value = '') {
  return String(value).trim().replace(/[\s\-().]/g, '')
}

export function validateLoginForm(values) {
  const errors = {}
  const email = values.email.trim()

  if (!email) errors.email = 'Email address is required.'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address, e.g. you@example.com.'

  if (!values.password) errors.password = 'Password is required.'

  return errors
}

export function validateSignupForm(values) {
  const errors = {}
  const name = values.name.trim()
  const email = values.email.trim()
  const phone = normalizePhone(values.phone)

  if (!name) errors.name = 'Full name is required.'
  else if (name.length < 2) errors.name = 'Name must be at least 2 characters.'
  else if (name.length > 60) errors.name = 'Name must be 60 characters or fewer.'

  if (!email) errors.email = 'Email address is required.'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address, e.g. you@example.com.'
  else if (email.length > 254) errors.email = 'Email is too long.'

  if (!phone) errors.phone = 'Phone number is required.'
  else if (!PHONE_PATTERN.test(phone)) {
    errors.phone = 'Enter a valid phone number (10-15 digits, country code optional).'
  }

  if (!values.password) errors.password = 'Create a password.'
  else if (values.password.length < 8) errors.password = 'Password must be at least 8 characters long.'
  else if (values.password.length > 72) errors.password = 'Password must be 72 characters or fewer.'

  if (!values.confirmPassword) errors.confirmPassword = 'Re-enter your password.'
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match.'

  return errors
}

// ---------------------------------------------------------------------------
// Customer profile + change-password forms (Phase 5)
// ---------------------------------------------------------------------------

export const EMPTY_PASSWORD_FORM = {
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: '',
}

export function validateProfileForm(values) {
  const errors = {}
  const name = values.name.trim()
  const phone = normalizePhone(values.phone)

  if (!name) errors.name = 'Full name is required.'
  else if (name.length < 2) errors.name = 'Name must be at least 2 characters.'
  else if (name.length > 60) errors.name = 'Name must be 60 characters or fewer.'

  if (!phone) errors.phone = 'Phone number is required.'
  else if (!PHONE_PATTERN.test(phone)) {
    errors.phone = 'Enter a valid phone number (10-15 digits, country code optional).'
  }

  return errors
}

export function validatePasswordForm(values) {
  const errors = {}

  if (!values.currentPassword) errors.currentPassword = 'Current password is required.'

  if (!values.newPassword) errors.newPassword = 'New password is required.'
  else if (values.newPassword.length < 8) errors.newPassword = 'New password must be at least 8 characters long.'
  else if (values.newPassword.length > 72) errors.newPassword = 'New password must be 72 characters or fewer.'
  else if (values.newPassword === values.currentPassword) {
    errors.newPassword = 'New password must be different from your current password.'
  }

  if (!values.confirmNewPassword) errors.confirmNewPassword = 'Re-enter your new password.'
  else if (values.confirmNewPassword !== values.newPassword) errors.confirmNewPassword = 'Passwords do not match.'

  return errors
}
