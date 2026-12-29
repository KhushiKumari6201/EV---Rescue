import Button from '../../components/Button.jsx'
import Container from '../../components/Container.jsx'
import CtaBand from '../../components/CtaBand.jsx'
import Icon from '../../components/Icon.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import SectionTitle from '../../components/SectionTitle.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { HOW_IT_WORKS } from '../../utils/siteData.js'

// What each status means once a rescue is under way (matches the booking statuses in AGENTS.md).
const STATUS_FLOW = [
  { label: 'Pending', text: 'Your request is sent and waiting for a nearby driver to accept it.' },
  { label: 'Accepted', text: 'A driver has taken your job and is getting ready to leave.' },
  { label: 'On The Way', text: 'The rescue van is moving towards you — follow it live on the map.' },
  { label: 'Arrived', text: 'Your driver has reached your location and is setting up.' },
  { label: 'Charging', text: 'Your EV is charging and the energy delivered is being recorded.' },
  { label: 'Completed', text: 'The job is done, the final price is confirmed and you can pay online.' },
]

const READY_ITEMS = [
  {
    icon: 'bolt',
    title: 'Your EV and connector type',
    text: 'Tell us the model and connector (Type 2, CCS2, CHAdeMO or 15A socket) so the right van and cable are sent.',
  },
  {
    icon: 'mapPin',
    title: 'An accurate location',
    text: 'Share your live location or drop a pin on the map — a landmark helps the driver find you faster.',
  },
  {
    icon: 'phone',
    title: 'A reachable phone',
    text: 'Keep your phone nearby so the driver can confirm access, parking level or gate details.',
  },
  {
    icon: 'info',
    title: 'What you are seeing',
    text: 'A warning light, low range, a flat tyre or a car that will not start — a line or two is enough.',
  },
]

export default function HowItWorks() {
  usePageTitle('How it works')

  return (
    <>
      <PageHeader
        eyebrow="How it works"
        title="From the first tap to back on the road"
        description="Every EV Rescue job follows the same four steps, whether you need a top-up or a tow. Here is exactly what happens — and what you will see on screen."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button to="/signup" variant="light" rightIcon={<Icon name="arrowRight" className="h-4 w-4" />}>
            Book Charging Now
          </Button>
          <Button to="/pricing" variant="outline-light">
            See pricing
          </Button>
        </div>
      </PageHeader>

      {/* Four steps timeline */}
      <section className="bg-white py-20 sm:py-24">
        <Container>
          <SectionTitle
            eyebrow="Step by step"
            title="Four calm steps, no guesswork"
            description="From telling us where you are to paying for the job, everything happens in one place."
          />

          <ol className="mt-12 space-y-6">
            {HOW_IT_WORKS.map((step, index) => {
              const isLast = index === HOW_IT_WORKS.length - 1
              return (
                <li key={step.step} className="grid gap-5 sm:grid-cols-[auto_1fr] sm:gap-7">
                  {/* Number marker + connecting line */}
                  <div className="flex items-center gap-4 sm:flex-col">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-ev-dark font-display text-lg font-extrabold text-ev-light shadow-soft">
                      {step.step}
                    </span>
                    {!isLast && (
                      <span className="h-px flex-1 bg-ev-dark/10 sm:h-auto sm:w-px sm:flex-1" aria-hidden="true" />
                    )}
                  </div>

                  {/* Step card */}
                  <div className="rounded-3xl border border-ev-dark/8 bg-ev-grey p-6 transition duration-300 hover:border-ev-green/20 hover:bg-white hover:shadow-soft sm:p-8">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ev-mint text-ev-dark">
                        <Icon name={step.icon} className="h-5 w-5" />
                      </span>
                      <h2 className="font-display text-xl font-bold text-ev-dark sm:text-2xl">
                        {step.title}
                      </h2>
                    </div>
                    <p className="mt-4 text-[0.95rem] leading-relaxed text-ev-muted sm:text-base">
                      {step.description}
                    </p>
                    <ul className="mt-5 grid gap-2.5 sm:grid-cols-3 sm:gap-4">
                      {step.points.map((point) => (
                        <li key={point} className="flex items-start gap-2 text-sm leading-relaxed text-ev-ink/80">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-ev-green shadow-sm">
                            <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
                          </span>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              )
            })}
          </ol>
        </Container>
      </section>

      {/* Status tracker */}
      <section className="bg-ev-grey py-20 sm:py-24">
        <Container>
          <SectionTitle
            eyebrow="Live status"
            title="Know exactly where your rescue is"
            description="Each job moves through a clear set of statuses. You can follow along on your booking page, and the status changes as soon as your driver acts."
          />

          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STATUS_FLOW.map((status, index) => (
              <li
                key={status.label}
                className={`rounded-3xl p-6 ${
                  status.label === 'Completed'
                    ? 'bg-ev-dark text-white shadow-lift'
                    : 'border border-ev-dark/8 bg-white shadow-soft'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      status.label === 'Completed'
                        ? 'bg-ev-light text-ev-dark'
                        : 'bg-ev-mint text-ev-dark'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <h3
                    className={`font-display text-lg font-bold ${
                      status.label === 'Completed' ? 'text-white' : 'text-ev-dark'
                    }`}
                  >
                    {status.label}
                  </h3>
                </div>
                <p
                  className={`mt-3 text-sm leading-relaxed ${
                    status.label === 'Completed' ? 'text-white/70' : 'text-ev-muted'
                  }`}
                >
                  {status.text}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-col gap-2 rounded-2xl border border-ev-dark/8 bg-white px-5 py-4 text-sm leading-relaxed text-ev-muted">
            <p className="flex items-start gap-2">
              <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" />
              <span>
                <strong className="font-semibold text-ev-dark">Roadside requests</strong> follow the
                same flow without the Charging step: Pending, Accepted, On The Way, Arrived,
                Completed.
              </span>
            </p>
            <p className="flex items-start gap-2">
              <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" />
              <span>
                <strong className="font-semibold text-ev-dark">Cancelling</strong> is possible before
                the work starts — before Charging on a charging job, and before Completed on a
                roadside request.
              </span>
            </p>
          </div>
        </Container>
      </section>

      {/* What to keep ready */}
      <section className="bg-white py-20 sm:py-24">
        <Container>
          <SectionTitle
            align="center"
            eyebrow="Be rescue-ready"
            title="What to have ready when you book"
            description="A minute of preparation helps the right van reach you faster."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {READY_ITEMS.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-ev-dark/8 bg-ev-grey p-6 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-soft"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ev-dark text-ev-light">
                  <Icon name={item.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-ev-dark">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ev-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Ready when you are"
        title="Next time the gauge drops, you know who to call"
        description="Create your account now so help is only a few taps away when you need it."
        primaryLabel="Create your account"
        primaryTo="/signup"
        secondaryLabel="Explore services"
        secondaryTo="/services"
      />
    </>
  )
}
