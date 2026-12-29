import { CONTACT_INFO } from '../../utils/siteData.js'
import ContactForm from '../ContactForm.jsx'
import Container from '../Container.jsx'
import Icon from '../Icon.jsx'
import SectionTitle from '../SectionTitle.jsx'

const CHANNELS = [
  { icon: 'mail', label: 'Email', value: CONTACT_INFO.email, href: `mailto:${CONTACT_INFO.email}` },
  {
    icon: 'phone',
    label: 'Phone',
    value: CONTACT_INFO.phone,
    href: `tel:${CONTACT_INFO.phone.replace(/\s+/g, '')}`,
  },
  { icon: 'clock', label: 'Hours', value: CONTACT_INFO.hours },
]

// "Contact" section on the Home page (contact details + demo contact form).
export default function ContactSection() {
  return (
    <section id="contact" className="scroll-mt-24 bg-white py-20 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <SectionTitle
            eyebrow="Contact"
            title="Questions? We are one message away"
            description="Planning ahead, curious about coverage or need help choosing the right service? Send us a note and our team will get back to you."
          />

          <ul className="mt-8 space-y-3">
            {CHANNELS.map((channel) => (
              <li
                key={channel.label}
                className="flex items-center gap-4 rounded-2xl border border-ev-dark/8 bg-ev-grey px-4 py-3.5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ev-dark text-ev-light">
                  <Icon name={channel.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-ev-muted">
                    {channel.label}
                  </span>
                  {channel.href ? (
                    <a
                      href={channel.href}
                      className="block truncate text-sm font-semibold text-ev-dark transition hover:text-ev-green"
                    >
                      {channel.value}
                    </a>
                  ) : (
                    <span className="block text-sm font-semibold text-ev-dark">{channel.value}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-5 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{CONTACT_INFO.note}</span>
          </p>
        </div>

        {/* Form card */}
        <div className="rounded-[2rem] border border-ev-dark/8 bg-ev-grey p-6 shadow-soft sm:p-8">
          <h3 className="font-display text-xl font-bold text-ev-dark">Send us a message</h3>
          <p className="mt-1.5 text-sm text-ev-muted">
            Fill in the form and we will show you what happens next.
          </p>
          <div className="mt-6">
            <ContactForm />
          </div>
        </div>
      </Container>
    </section>
  )
}
