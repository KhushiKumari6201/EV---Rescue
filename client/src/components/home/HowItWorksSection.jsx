import { HOW_IT_WORKS } from '../../utils/siteData.js'
import Button from '../Button.jsx'
import Container from '../Container.jsx'
import Icon from '../Icon.jsx'
import SectionTitle from '../SectionTitle.jsx'

// "How It Works" section on the Home page (dark background for contrast).
export default function HowItWorksSection() {
  return (
    <section className="relative overflow-hidden bg-ev-dark py-20 text-white sm:py-24">
      <div className="absolute inset-0 bg-grid-soft opacity-60" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-ev-green/35 blur-3xl"
      />

      <Container className="relative">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionTitle
            tone="dark"
            eyebrow="How it works"
            title="From stranded to sorted in four steps"
            description="No phone tag and no guessing what happens next. Every request follows the same clear path, with status updates and live tracking along the way."
          />
          <Button
            to="/how-it-works"
            variant="outline-light"
            className="shrink-0 self-start lg:self-auto"
            rightIcon={<Icon name="arrowRight" className="h-4 w-4" />}
          >
            Full step-by-step guide
          </Button>
        </div>

        <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((step) => (
            <li
              key={step.step}
              className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-ev-light/30 hover:bg-white/[0.09]"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ev-light text-ev-dark">
                  <Icon name={step.icon} className="h-6 w-6" />
                </span>
                <span className="font-display text-3xl font-extrabold text-white/40">
                  {step.step}
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">{step.description}</p>
            </li>
          ))}
        </ol>

        <p className="mt-8 flex items-start gap-2 text-xs leading-relaxed text-white/70">
          <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ev-light/70" />
          Status steps on a charging job: Accepted, On The Way, Arrived, Charging, Completed.
        </p>
      </Container>
    </section>
  )
}
