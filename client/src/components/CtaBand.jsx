import Button from './Button.jsx'
import Container from './Container.jsx'
import Icon from './Icon.jsx'

// Reusable call-to-action band that sits near the bottom of inner pages.
export default function CtaBand({
  eyebrow = 'Ready when you are',
  title = 'Stranded, low on charge or just planning ahead?',
  description = 'Create your EV Rescue account to book mobile charging and roadside help, follow your rescue van live and keep every receipt in one place.',
  primaryLabel = 'Create your account',
  primaryTo = '/signup',
  secondaryLabel = 'See how it works',
  secondaryTo = '/how-it-works',
}) {
  return (
    <section className="bg-white pb-20 pt-4 sm:pb-24">
      <Container>
        <div className="relative overflow-hidden rounded-[2.25rem] bg-ev-dark px-6 py-12 text-white shadow-lift sm:px-12 sm:py-14">
          <div className="absolute inset-0 bg-grid-soft opacity-70" aria-hidden="true" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-ev-green/40 blur-3xl"
          />
          <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ev-light">
                {eyebrow}
              </p>
              <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl lg:text-[2.1rem]">
                {title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/70 sm:text-base">{description}</p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Button
                to={primaryTo}
                variant="light"
                size="lg"
                rightIcon={<Icon name="arrowRight" className="h-4 w-4" />}
              >
                {primaryLabel}
              </Button>
              {secondaryLabel && secondaryTo && (
                <Button to={secondaryTo} variant="outline-light" size="lg">
                  {secondaryLabel}
                </Button>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
