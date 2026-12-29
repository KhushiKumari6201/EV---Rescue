import Button from '../Button.jsx'
import Container from '../Container.jsx'
import Icon from '../Icon.jsx'
import SectionTitle from '../SectionTitle.jsx'

const PILLARS = [
  {
    icon: 'bolt',
    title: 'EV-first, not an afterthought',
    text: 'Connectors, charging and battery checks are built around electric vehicles.',
  },
  {
    icon: 'mapPin',
    title: 'We come to your EV',
    text: 'Home, office parking, a highway shoulder — your location is our workshop.',
  },
  {
    icon: 'creditCard',
    title: 'Pricing you can see first',
    text: 'Estimates are worked out by our system from the rate card, never guessed.',
  },
  {
    icon: 'users',
    title: 'One account for every role',
    text: 'Customers book, drivers rescue and admins keep the fleet running — each with their own dashboard.',
  },
]

// "About us" section shown on the Home page.
export default function AboutSection() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Copy */}
        <div>
          <SectionTitle
            eyebrow="About EV Rescue"
            title="Roadside help built for electric vehicles"
            description="Running out of charge should not mean waiting for a tow truck built for petrol cars. EV Rescue is an on-demand mobile charging and roadside assistance platform: a rescue van comes to your EV and gets you moving again."
          />

          <p className="mt-5 text-[0.95rem] leading-relaxed text-ev-muted">
            From a quick top-up that gets you home, to a flat tyre or a dead 12V battery, every job
            is tracked step by step in one place — with a clear estimate before you confirm and a
            final price fixed when the job is done.
          </p>

          <div className="mt-8">
            <Button
              to="/about"
              variant="dark"
              rightIcon={<Icon name="arrowRight" className="h-4 w-4" />}
            >
              More about us
            </Button>
          </div>
        </div>

        {/* Pillars */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -right-4 -top-4 h-32 w-32 rounded-3xl bg-ev-light/50 blur-2xl"
          />
          <div className="relative grid gap-4 sm:grid-cols-2">
            {PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-3xl border border-ev-dark/8 bg-ev-grey p-5 transition duration-300 hover:-translate-y-1 hover:border-ev-green/20 hover:bg-white hover:shadow-soft"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ev-dark text-ev-light">
                  <Icon name={pillar.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-ev-dark">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ev-muted">{pillar.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
