import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthShell from '../../components/AuthShell.jsx'
import Button from '../../components/Button.jsx'
import FormAlert from '../../components/FormAlert.jsx'
import Icon from '../../components/Icon.jsx'
import Input from '../../components/Input.jsx'
import PageLoader from '../../components/PageLoader.jsx'
import useAuth from '../../hooks/useAuth.js'
import usePageTitle from '../../hooks/usePageTitle.js'
import { parseApiError } from '../../utils/apiError.js'
import {
  EMPTY_SIGNUP_FORM,
  normalizePhone,
  validateSignupForm,
} from '../../utils/authValidation.js'
import { postLoginPath } from '../../utils/roles.js'

const SIGNUP_POINTS = [
  'Create a customer account in under a minute',
  'Your password is hashed with bcrypt before it is saved',
  'You land on your customer dashboard right after sign-up',
]

const SERVER_FIELDS = ['name', 'email', 'phone', 'password']

// Real sign-up page. Public registration creates CUSTOMER accounts only -
// the server also rejects any attempt to register as admin or driver.
export default function Signup() {
  usePageTitle('Create account')
  const { user, loading, register } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [values, setValues] = useState(EMPTY_SIGNUP_FORM)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const from = location.state?.from

  function handleChange(event) {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))

    setErrors((previous) => {
      // Clear this field's error (and the confirm-password error when the
      // password itself changes).
      const shouldClear = Boolean(previous[name]) || (name === 'password' && Boolean(previous.confirmPassword))
      if (!shouldClear) return previous
      const next = { ...previous }
      delete next[name]
      if (name === 'password') delete next.confirmPassword
      return next
    })
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const nextErrors = validateSignupForm(values)
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const newUser = await register({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: normalizePhone(values.phone),
        password: values.password,
      })
      navigate(postLoginPath(newUser, from), { replace: true })
    } catch (error) {
      const { message, fieldErrors } = parseApiError(
        error,
        'Could not create your account. Please try again.',
      )
      const knownErrors = {}
      for (const field of SERVER_FIELDS) {
        if (fieldErrors[field]) knownErrors[field] = fieldErrors[field]
      }
      if (Object.keys(knownErrors).length > 0) {
        setErrors((previous) => ({ ...previous, ...knownErrors }))
      }
      setFormError(message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <PageLoader label="Checking your session…" />
  if (user) return <Navigate to={postLoginPath(user, from)} replace />

  return (
    <AuthShell
      eyebrow="Customer sign-up"
      title="Create your EV Rescue account."
      description="Join as a customer to book mobile charging and roadside help. It only takes a minute."
      points={SIGNUP_POINTS}
      note="Driver and admin accounts use the same login page. Public sign-up creates customer accounts only."
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">
        Get started
      </p>
      <h2 className="mt-2 font-display text-2xl font-bold text-ev-dark sm:text-[1.7rem]">
        Create your customer account
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ev-muted">
        Fill in your details below. You will be signed in and taken to your dashboard straight away.
      </p>

      <p className="mt-5 flex items-start gap-2 rounded-2xl border border-ev-dark/10 bg-ev-grey px-4 py-3 text-xs leading-relaxed text-ev-muted">
        <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" />
        <span>
          Public sign-up creates <strong className="font-semibold text-ev-dark">customer accounts only</strong>.
          Driver onboarding and admin tools arrive in later phases.
        </span>
      </p>

      <FormAlert>{formError}</FormAlert>

      <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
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
        </div>

        <Input
          label="Email address"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          placeholder="you@example.com"
          autoComplete="email"
          icon="mail"
          error={errors.email}
          disabled={submitting}
          required
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Password"
            name="password"
            type="password"
            value={values.password}
            onChange={handleChange}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            icon="lock"
            error={errors.password}
            hint={errors.password ? undefined : 'Use 8-72 characters.'}
            disabled={submitting}
            required
          />
          <Input
            label="Confirm password"
            name="confirmPassword"
            type="password"
            value={values.confirmPassword}
            onChange={handleChange}
            placeholder="Type it again"
            autoComplete="new-password"
            icon="lock"
            error={errors.confirmPassword}
            disabled={submitting}
            required
          />
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={submitting}
          rightIcon={!submitting ? <Icon name="arrowRight" className="h-4 w-4" /> : undefined}
        >
          {submitting ? 'Creating account…' : 'Create customer account'}
        </Button>
      </form>

      <p className="mt-6 border-t border-ev-dark/10 pt-5 text-center text-sm text-ev-muted">
        Already have an account?{' '}
        <Link
          to="/login"
          state={location.state}
          className="font-semibold text-ev-green hover:text-ev-dark"
        >
          Log in instead
        </Link>
      </p>
    </AuthShell>
  )
}
