import { useEffect, useState } from 'react'
import Button from '../../components/Button.jsx'
import FormAlert from '../../components/FormAlert.jsx'
import FormSuccess from '../../components/FormSuccess.jsx'
import Icon from '../../components/Icon.jsx'
import Input from '../../components/Input.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { fetchMyBookingsRequest } from '../../services/booking.service.js'
import { createComplaintRequest } from '../../services/complaint.service.js'
import { parseApiError } from '../../utils/apiError.js'
import { formatDate } from '../../utils/formatDate.js'
import {
  COMPLAINT_CATEGORY_OPTIONS,
  EMPTY_COMPLAINT_FORM,
  buildComplaintPayload,
  validateComplaintForm,
} from '../../utils/complaintValidation.js'

// "/customer/help" - Help & Support: honest contact notes (the email/phone
// below are the same sample demo details labelled on the public site) and a
// complaint form that really saves a Complaint document via POST /api/complaints.
export default function CustomerHelp() {
  usePageTitle('Help & Support')

  const [values, setValues] = useState(EMPTY_COMPLAINT_FORM)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [bookings, setBookings] = useState([])

  // Related bookings are optional help for the form; failure just means no list.
  useEffect(() => {
    let cancelled = false
    fetchMyBookingsRequest()
      .then((list) => {
        if (!cancelled) setBookings(list.slice(0, 20))
      })
      .catch(() => {
        // The complaint form still works without the optional booking list.
      })
    return () => {
      cancelled = true
    }
  }, [])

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

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const nextErrors = validateComplaintForm(values)
    setErrors(nextErrors)
    setFormError('')
    setSuccess('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const result = await createComplaintRequest(buildComplaintPayload(values))
      setValues((previous) => ({ ...previous, message: '', bookingId: '' }))
      setSuccess(result?.message || 'Complaint submitted successfully. Our team will review it.')
    } catch (error) {
      const parsed = parseApiError(error, 'Could not send your complaint. Please try again.')
      const knownErrors = {}
      for (const field of ['category', 'message', 'bookingId']) {
        if (parsed.fieldErrors[field]) knownErrors[field] = parsed.fieldErrors[field]
      }
      setErrors(knownErrors)
      setFormError(parsed.message)
    } finally {
      setSubmitting(false)
    }
  }

  const bookingOptions = [
    { value: '', label: 'Not about a specific booking' },
    ...bookings.map((booking) => ({
      value: booking.id,
      label: `${booking.vehicle?.brand || 'Vehicle'} ${booking.vehicle?.model || ''} — ${booking.status} · ${formatDate(booking.createdAt)}`,
    })),
  ]

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">Support</p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">Help &amp; Support</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
          Something wrong with a booking, a price, or your account? Send a complaint below — it is
          saved for our team and they are notified in-app.
        </p>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section
          aria-labelledby="complaint-heading"
          className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
        >
          <h2 id="complaint-heading" className="font-display text-xl font-bold text-ev-dark">
            Send a complaint
          </h2>

          <FormAlert>{formError}</FormAlert>
          <FormSuccess>{success}</FormSuccess>

          <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
            <Input
              label="Topic"
              name="category"
              as="select"
              value={values.category}
              onChange={handleChange}
              options={COMPLAINT_CATEGORY_OPTIONS}
              error={errors.category}
              disabled={submitting}
              required
            />
            <Input
              label="Related booking (optional)"
              name="bookingId"
              as="select"
              value={values.bookingId}
              onChange={handleChange}
              options={bookingOptions}
              error={errors.bookingId}
              hint="Choose this if your complaint is about one of your bookings."
              disabled={submitting}
            />
            <Input
              label="What happened?"
              name="message"
              as="textarea"
              rows={5}
              value={values.message}
              onChange={handleChange}
              placeholder="Describe the issue - what happened, when, and what you need help with."
              error={errors.message}
              hint={errors.message ? undefined : 'At least 10 characters. Please do not include passwords or card numbers.'}
              disabled={submitting}
              required
            />
            <Button type="submit" disabled={submitting} leftIcon={<Icon name="send" className="h-4 w-4" />}>
              {submitting ? 'Sending…' : 'Submit complaint'}
            </Button>
          </form>
        </section>

        <section
          aria-labelledby="contact-heading"
          className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-7"
        >
          <h2 id="contact-heading" className="font-display text-xl font-bold text-ev-dark">
            Other ways to reach us
          </h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Icon name="mail" className="mt-0.5 h-5 w-5 shrink-0 text-ev-green" />
              <div>
                <dt className="font-semibold text-ev-dark">Email</dt>
                <dd className="text-ev-muted">hello@evrescue.example</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Icon name="phone" className="mt-0.5 h-5 w-5 shrink-0 text-ev-green" />
              <div>
                <dt className="font-semibold text-ev-dark">Phone</dt>
                <dd className="text-ev-muted">+91 90000 00000</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Icon name="headset" className="mt-0.5 h-5 w-5 shrink-0 text-ev-green" />
              <div>
                <dt className="font-semibold text-ev-dark">Support hours</dt>
                <dd className="text-ev-muted">Every day, 8 AM – 10 PM (demo hours).</dd>
              </div>
            </div>
          </dl>
          <p className="mt-5 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              The email and phone above are the same <strong className="font-semibold">sample demo details</strong> shown
              on the public website — please use the complaint form for anything that should be saved
              in this app. There is no admin screen yet, so replies are not tracked here.
            </span>
          </p>
        </section>
      </div>
    </div>
  )
}
