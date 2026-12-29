import { useState } from 'react'
import Button from '../../components/Button.jsx'
import FormAlert from '../../components/FormAlert.jsx'
import FormSuccess from '../../components/FormSuccess.jsx'
import Icon from '../../components/Icon.jsx'
import Input from '../../components/Input.jsx'
import useAuth from '../../hooks/useAuth.js'
import usePageTitle from '../../hooks/usePageTitle.js'
import { changePasswordRequest, updateProfileRequest } from '../../services/user.service.js'
import { parseApiError } from '../../utils/apiError.js'
import {
  EMPTY_PASSWORD_FORM,
  normalizePhone,
  validatePasswordForm,
  validateProfileForm,
} from '../../utils/authValidation.js'

const PROFILE_FIELDS = ['name', 'phone']
const PASSWORD_FIELDS = ['currentPassword', 'newPassword']

// Card 1: view the account email and edit name + phone.
function ProfileDetailsCard() {
  const { user, updateUser } = useAuth()
  const [values, setValues] = useState({ name: user.name || '', phone: user.phone || '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Only enable Save / Reset when something actually changed.
  const nameChanged = values.name.trim() !== (user.name || '')
  const phoneChanged = normalizePhone(values.phone) !== (user.phone || '')
  const isDirty = nameChanged || phoneChanged

  function handleChange(event) {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => {
      if (!previous[name]) return previous
      const next = { ...previous }
      delete next[name]
      return next
    })
    setFormError('')
    setSuccess('')
  }

  function handleReset() {
    setValues({ name: user.name || '', phone: user.phone || '' })
    setErrors({})
    setFormError('')
    setSuccess('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const nextErrors = validateProfileForm(values)
    setErrors(nextErrors)
    setFormError('')
    setSuccess('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      // Only name and phone are sent; the server rejects anything else.
      const updatedUser = await updateProfileRequest({
        name: values.name.trim(),
        phone: normalizePhone(values.phone),
      })
      updateUser(updatedUser) // refresh the topbar + saved session straight away
      setValues({ name: updatedUser.name, phone: updatedUser.phone })
      setSuccess('Your profile has been updated.')
    } catch (error) {
      const parsed = parseApiError(error, 'Could not update your profile. Please try again.')
      const knownErrors = {}
      for (const field of PROFILE_FIELDS) {
        if (parsed.fieldErrors[field]) knownErrors[field] = parsed.fieldErrors[field]
      }
      setErrors(knownErrors)
      setFormError(parsed.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      aria-labelledby="profile-details-heading"
      className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
    >
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ev-mint text-ev-dark">
          <Icon name="user" className="h-5 w-5" />
        </span>
        <div>
          <h2 id="profile-details-heading" className="font-display text-xl font-bold text-ev-dark">
            Personal details
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ev-muted">
            Update the name and phone number linked to your EV Rescue account.
          </p>
        </div>
      </div>

      <FormAlert>{formError}</FormAlert>
      <FormSuccess>{success}</FormSuccess>

      <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
        <Input
          label="Full name"
          name="name"
          value={values.name}
          onChange={handleChange}
          placeholder="e.g. Asha Sharma"
          autoComplete="name"
          icon="users"
          error={errors.name}
          disabled={submitting}
          required
        />

        <Input
          label="Phone number"
          name="phone"
          type="tel"
          inputMode="tel"
          value={values.phone}
          onChange={handleChange}
          placeholder="+91 98765 43210"
          autoComplete="tel"
          icon="phone"
          error={errors.phone}
          hint={errors.phone ? undefined : '10-15 digits, country code optional.'}
          disabled={submitting}
          required
        />

        <Input
          label="Email address"
          name="email"
          type="email"
          value={user.email}
          readOnly
          icon="mail"
          hint="Email is used to log in and can't be changed here yet."
          className="cursor-not-allowed bg-ev-grey text-ev-muted"
        />

        <div className="flex flex-col gap-3 pt-1 sm:flex-row">
          <Button type="submit" disabled={submitting || !isDirty}>
            {submitting ? 'Saving…' : 'Save changes'}
          </Button>
          <Button type="button" variant="outline" onClick={handleReset} disabled={submitting || !isDirty}>
            Reset
          </Button>
        </div>
      </form>
    </section>
  )
}

// Card 2: change the account password with the current password as proof.
function ChangePasswordCard() {
  const [values, setValues] = useState(EMPTY_PASSWORD_FORM)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const hasInput = Boolean(values.currentPassword || values.newPassword || values.confirmNewPassword)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))

    // Clear this field's error; editing the new password also clears the
    // "passwords do not match" error on the confirmation box.
    const fieldsToClear = name === 'newPassword' ? ['newPassword', 'confirmNewPassword'] : [name]
    setErrors((previous) => {
      if (!fieldsToClear.some((field) => previous[field])) return previous
      const next = { ...previous }
      for (const field of fieldsToClear) delete next[field]
      return next
    })
    setFormError('')
    setSuccess('')
  }

  function handleReset() {
    setValues(EMPTY_PASSWORD_FORM)
    setErrors({})
    setFormError('')
    setSuccess('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const nextErrors = validatePasswordForm(values)
    setErrors(nextErrors)
    setFormError('')
    setSuccess('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      // The confirm box is checked in the browser only; the server needs the
      // current and new password.
      const message = await changePasswordRequest({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
      setValues(EMPTY_PASSWORD_FORM)
      setErrors({})
      setSuccess(message || 'Password updated successfully.')
    } catch (error) {
      const parsed = parseApiError(error, 'Could not update your password. Please try again.')
      const knownErrors = {}
      for (const field of PASSWORD_FIELDS) {
        if (parsed.fieldErrors[field]) knownErrors[field] = parsed.fieldErrors[field]
      }
      setErrors(knownErrors)
      setFormError(parsed.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      aria-labelledby="change-password-heading"
      className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
    >
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ev-mint text-ev-dark">
          <Icon name="lock" className="h-5 w-5" />
        </span>
        <div>
          <h2 id="change-password-heading" className="font-display text-xl font-bold text-ev-dark">
            Change password
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ev-muted">
            Enter your current password, then choose a new one of 8 to 72 characters.
          </p>
        </div>
      </div>

      <FormAlert>{formError}</FormAlert>
      <FormSuccess>{success}</FormSuccess>

      <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
        <Input
          label="Current password"
          name="currentPassword"
          type="password"
          value={values.currentPassword}
          onChange={handleChange}
          placeholder="Enter your current password"
          autoComplete="current-password"
          icon="lock"
          error={errors.currentPassword}
          disabled={submitting}
          required
        />

        <Input
          label="New password"
          name="newPassword"
          type="password"
          value={values.newPassword}
          onChange={handleChange}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          icon="lock"
          error={errors.newPassword}
          hint={errors.newPassword ? undefined : '8-72 characters. Use something different from your current password.'}
          disabled={submitting}
          required
        />

        <Input
          label="Confirm new password"
          name="confirmNewPassword"
          type="password"
          value={values.confirmNewPassword}
          onChange={handleChange}
          placeholder="Type the new password again"
          autoComplete="new-password"
          icon="lock"
          error={errors.confirmNewPassword}
          disabled={submitting}
          required
        />

        <div className="flex flex-col gap-3 pt-1 sm:flex-row">
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Updating…' : 'Update password'}
          </Button>
          <Button type="button" variant="outline" onClick={handleReset} disabled={submitting || !hasInput}>
            Clear
          </Button>
        </div>
      </form>

      <p className="mt-5 flex items-start gap-2 rounded-2xl border border-ev-dark/10 bg-ev-grey px-4 py-3 text-xs leading-relaxed text-ev-muted">
        <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" />
        <span>
          You stay signed in on this device after changing your password. Use the new password the
          next time you log in.
        </span>
      </p>
    </section>
  )
}

// "/customer/profile" - view and edit name + phone, and change password.
export default function CustomerProfile() {
  usePageTitle('My Profile')

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">
          Account settings
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">My Profile</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
          View your account details, keep your contact information up to date and change your
          password.
        </p>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr] xl:items-start">
        <ProfileDetailsCard />
        <ChangePasswordCard />
      </div>
    </div>
  )
}
