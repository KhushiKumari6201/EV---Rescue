import { useState } from 'react'
import { CONTACT_INFO } from '../utils/siteData.js'
import Button from './Button.jsx'
import Icon from './Icon.jsx'
import Input from './Input.jsx'

// Public contact form (Phase 3 = front-end only).
// It validates in the browser and clearly tells the visitor that no message
// was sent because message delivery is not connected yet.
const TOPICS = [
  'General question',
  'Mobile EV charging',
  'Roadside assistance',
  'Driving with EV Rescue',
  'Something else',
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^[+\d][\d\s-]{6,15}$/

const INITIAL_VALUES = {
  name: '',
  email: '',
  phone: '',
  topic: TOPICS[0],
  message: '',
}

function validate(values) {
  const errors = {}
  if (values.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address, e.g. you@example.com.'
  }
  if (values.phone.trim() && !PHONE_PATTERN.test(values.phone.trim())) {
    errors.phone = 'Enter a valid phone number or leave this field empty.'
  }
  if (values.message.trim().length < 10) {
    errors.message = 'Tell us a little more (at least 10 characters).'
  }
  return errors
}

export default function ContactForm() {
  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    // Clear a field error as soon as the visitor starts fixing it.
    setErrors((previous) => (previous[name] ? { ...previous, [name]: undefined } : previous))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setSent(true)
  }

  function handleReset() {
    setValues(INITIAL_VALUES)
    setErrors({})
    setSent(false)
  }

  if (sent) {
    const firstName = values.name.trim().split(/\s+/)[0]
    return (
      <div role="status" className="rounded-3xl border border-ev-green/20 bg-ev-mint p-6 sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ev-dark text-ev-light">
          <Icon name="check" className="h-6 w-6" strokeWidth={2.2} />
        </span>
        <h3 className="mt-5 text-xl font-bold text-ev-dark sm:text-2xl">
          Thanks, {firstName} — your details look good.
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-ev-ink/75">
          This contact form is a front-end demo for now: it is not connected to the server yet, so
          <strong> no message was sent</strong>. Message delivery — and a reply from our team — will
          be switched on in a later phase.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button onClick={handleReset} variant="dark">
            Write another message
          </Button>
          <Button
            href={`mailto:${CONTACT_INFO.email}`}
            variant="outline"
            leftIcon={<Icon name="mail" className="h-4 w-4" />}
          >
            Email us directly
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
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
          required
        />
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
          required
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Phone number"
          name="phone"
          type="tel"
          value={values.phone}
          onChange={handleChange}
          placeholder="Optional"
          autoComplete="tel"
          icon="phone"
          error={errors.phone}
          hint="Optional — helpful for urgent charging or roadside questions."
        />
        <Input
          label="What is this about?"
          name="topic"
          as="select"
          value={values.topic}
          onChange={handleChange}
          options={TOPICS}
        />
      </div>

      <Input
        label="Message"
        name="message"
        as="textarea"
        rows={5}
        value={values.message}
        onChange={handleChange}
        placeholder="Tell us about your EV, where you are, or what you would like to know."
        error={errors.message}
        required
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2 text-xs leading-relaxed text-ev-muted">
          <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" />
          <span>
            Demo form: messages are checked in your browser only and are not sent yet. No data
            leaves this page.
          </span>
        </p>
        <Button
          type="submit"
          size="lg"
          className="shrink-0"
          rightIcon={<Icon name="send" className="h-4 w-4" />}
        >
          Send message
        </Button>
      </div>
    </form>
  )
}
