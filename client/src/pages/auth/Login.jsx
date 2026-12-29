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
import { EMPTY_LOGIN_FORM, validateLoginForm } from '../../utils/authValidation.js'
import { postLoginPath } from '../../utils/roles.js'

const LOGIN_POINTS = [
  'One login for customers, drivers and admins',
  'Role-based dashboards - everyone sees only what they need',
  'Passwords hashed with bcrypt and sessions protected by JWT',
]

// Real login page: validates in the browser, calls POST /api/auth/login via
// AuthContext, then redirects to the dashboard for the user's role.
export default function Login() {
  usePageTitle('Log in')
  const { user, loading, login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [values, setValues] = useState(EMPTY_LOGIN_FORM)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Where ProtectedRoute sent the user from (if they opened a private page first).
  const from = location.state?.from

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
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const nextErrors = validateLoginForm(values)
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const loggedInUser = await login({
        email: values.email.trim(),
        password: values.password,
      })
      navigate(postLoginPath(loggedInUser, from), { replace: true })
    } catch (error) {
      const { message, fieldErrors } = parseApiError(error, 'Could not log you in. Please try again.')
      const knownErrors = {}
      for (const field of ['email', 'password']) {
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

  // While a saved token is being checked, show a loader instead of the form.
  if (loading) return <PageLoader label="Checking your session…" />
  // Already logged in? Go straight to the right dashboard.
  if (user) return <Navigate to={postLoginPath(user, from)} replace />

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Good to see you again."
      description="Log in to reach your dashboard and keep your EV rescue details in one place."
      points={LOGIN_POINTS}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">Log in</p>
      <h2 className="mt-2 font-display text-2xl font-bold text-ev-dark sm:text-[1.7rem]">
        Log in to your account
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ev-muted">
        Use your email and password. Customers, drivers and admins all log in from this page.
      </p>

      {from && !formError && (
        <p className="mt-5 flex items-start gap-2 rounded-2xl border border-ev-dark/10 bg-ev-grey px-4 py-3 text-xs leading-relaxed text-ev-muted">
          <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" />
          <span>Please log in to open that page.</span>
        </p>
      )}

      <FormAlert>{formError}</FormAlert>

      <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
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

        <Input
          label="Password"
          name="password"
          type="password"
          value={values.password}
          onChange={handleChange}
          placeholder="Enter your password"
          autoComplete="current-password"
          icon="lock"
          error={errors.password}
          disabled={submitting}
          required
        />

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={submitting}
          rightIcon={!submitting ? <Icon name="arrowRight" className="h-4 w-4" /> : undefined}
        >
          {submitting ? 'Logging in…' : 'Log in'}
        </Button>
      </form>

      <p className="mt-6 border-t border-ev-dark/10 pt-5 text-center text-sm text-ev-muted">
        New to EV Rescue?{' '}
        <Link
          to="/signup"
          state={location.state}
          className="font-semibold text-ev-green hover:text-ev-dark"
        >
          Create a customer account
        </Link>
      </p>
    </AuthShell>
  )
}
