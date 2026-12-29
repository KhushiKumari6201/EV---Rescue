import Badge from '../../components/Badge.jsx'
import Container from '../../components/Container.jsx'
import CtaBand from '../../components/CtaBand.jsx'
import Icon from '../../components/Icon.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import SectionTitle from '../../components/SectionTitle.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'

const VALUES = [
  {
    icon: 'bolt',
    title: 'EV-first thinking',
    text: 'Every service, connector and check is chosen for electric vehicles — not adapted from a petrol-car playbook.',
  },
  {
    icon: 'shieldCheck',
    title: 'Safety before speed',
    text: 'Towing, battery work and roadside repairs follow careful, EV-appropriate steps. If a job needs a workshop, we say so.',
  },
  {
    icon: 'creditCard',
    title: 'Honest pricing',
    text: 'Prices are calculated by our server from the active rate card. No haggling, no surprise add-ons, no numbers typed by your browser.',
  },
  {
    icon: 'clock',
    title: 'Respect for your time',
    text: 'Clear statuses, live tracking and estimates up front so you always know what is happening and when help will arrive.',
  },
  {
    icon: 'compass',
    title: 'Clarity over jargon',
    text: 'Battery reports, estimates and next steps are explained in plain language you can act on.',
  },
  {
    icon: 'users',
    title: 'People behind the app',
    text: 'Verified drivers, an admin team that reviews every driver and a support line that answers when you are stranded.',
  },
]

const ROLES = [
  {
    icon: 'users',
    name: 'Customers',
    text: 'Book mobile charging or roadside help, add your EV, watch the rescue van live and pay securely in one place.',
  },
  {
    icon: 'towTruck',
    name: 'Drivers',
    text: 'Go online, accept nearby jobs, follow the status flow, share live location and record the energy delivered.',
  },
  {
    icon: 'shieldCheck',
    name: 'Admins',
    text: 'Approve drivers, manage rescue vans and pricing, and keep an eye on every booking and request.',
  },
]

export default function About() {
  usePageTitle('About us')

  return (
    <>
      <PageHeader
        eyebrow="About EV Rescue"
        title="We bring the charge — and the help — to you"
        description="EV Rescue is an on-demand mobile EV charging and roadside assistance platform. One account, one team, and a promise to get you moving again without the usual runaround."
      />

      {/* Story */}
      <section className="bg-white py-20 sm:py-24">
        <Container className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <SectionTitle
              eyebrow="Our story"
              title="Range anxiety should not leave you stranded"
              description="Electric vehicles are wonderful — until the charge gauge drops faster than expected, a tyre gives up on a flyover, or the car refuses to start in a basement car park. Too often, the help that arrives is built for petrol cars."
            />
            <div className="mt-5 space-y-4 text-[0.95rem] leading-relaxed text-ev-muted">
              <p>
                EV Rescue was imagined to close that gap: a mobile charging van that comes to your
                EV, a roadside team that understands them, and one simple platform that connects
                you to both.
              </p>
              <p>
                Instead of calling around hoping someone picks up, you tell us where you are and
                what went wrong, see a clear estimate, and follow your rescue van on the map until
                help arrives.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              <Badge variant="mint">Mobile charging</Badge>
              <Badge variant="mint">Roadside assistance</Badge>
              <Badge variant="mint">Live tracking</Badge>
              <Badge variant="mint">Transparent pricing</Badge>
            </div>
          </div>

          {/* Mission panel */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-5 -top-5 h-40 w-40 rounded-full bg-ev-light/60 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-[2.25rem] bg-ev-dark p-8 text-white shadow-lift sm:p-10">
              <div className="absolute inset-0 bg-grid-soft opacity-60" aria-hidden="true" />
              <div className="relative">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ev-light text-ev-dark">
                  <Icon name="compass" className="h-6 w-6" />
                </span>
                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-ev-light">
                  Our mission
                </p>
                <p className="mt-3 font-display text-2xl font-bold leading-snug sm:text-[1.7rem]">
                  Make getting help the easiest part of owning an electric vehicle.
                </p>
                <ul className="mt-7 space-y-3 border-t border-white/10 pt-6 text-sm text-white/75">
                  {[
                    'Come to the EV, wherever it is parked',
                    'Show the price before the van moves',
                    'Tell the truth about what can be fixed on the spot',
                    'Keep the owner informed from request to completion',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ev-light/15 text-ev-light">
                        <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="bg-ev-grey py-20 sm:py-24">
        <Container>
          <SectionTitle
            align="center"
            eyebrow="What we stand for"
            title="Principles we build every feature on"
            description="These are the commitments that shape how the platform, the vans and the team operate."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((value) => (
              <div
                key={value.title}
                className="rounded-3xl border border-ev-dark/8 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ev-mint text-ev-dark">
                  <Icon name={value.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-lg font-bold text-ev-dark">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ev-muted">{value.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Three roles */}
      <section className="bg-white py-20 sm:py-24">
        <Container>
          <SectionTitle
            align="center"
            eyebrow="One platform, three roles"
            title="Built for customers, drivers and admins"
            description="Everyone signs in to the same website and sees a dashboard made for their role — so each person sees only what they need."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {ROLES.map((role, index) => (
              <div
                key={role.name}
                className={`rounded-3xl p-7 ${
                  index === 1
                    ? 'bg-ev-dark text-white shadow-lift'
                    : 'border border-ev-dark/8 bg-ev-grey'
                }`}
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                    index === 1 ? 'bg-ev-light text-ev-dark' : 'bg-white text-ev-green'
                  }`}
                >
                  <Icon name={role.icon} className="h-6 w-6" />
                </span>
                <h3
                  className={`mt-5 font-display text-xl font-bold ${
                    index === 1 ? 'text-white' : 'text-ev-dark'
                  }`}
                >
                  {role.name}
                </h3>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    index === 1 ? 'text-white/70' : 'text-ev-muted'
                  }`}
                >
                  {role.text}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Join the rescue"
        title="Your next journey deserves a safety net"
        description="Create your account to book mobile charging or roadside help. It takes a minute, and your rescue van is only a few taps away."
        primaryLabel="Create your account"
        primaryTo="/signup"
        secondaryLabel="See our services"
        secondaryTo="/services"
      />
    </>
  )
}
