import { Link } from 'react-router-dom'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import Container from '../../components/Container.jsx'
import CtaBand from '../../components/CtaBand.jsx'
import Icon from '../../components/Icon.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import SectionTitle from '../../components/SectionTitle.jsx'
import ServiceDetails from '../../components/ServiceDetails.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { SERVICES, SERVICE_TRIAGE } from '../../utils/siteData.js'

// Map a service title to its anchor id so the triage links can jump to it.
const SERVICE_ID_BY_TITLE = Object.fromEntries(SERVICES.map((service) => [service.title, service.id]))

export default function Services() {
  usePageTitle('Services')

  return (
    <>
      <PageHeader
        eyebrow="Our services"
        title="Mobile charging and roadside rescue, built for EVs"
        description="Whether the battery is empty, a tyre is flat or the car needs a careful tow, a rescue van comes to your location. Pick the service that matches your situation — or use the quick guide below."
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

      {/* Quick guide */}
      <section className="bg-white py-16 sm:py-20">
        <Container>
          <SectionTitle
            eyebrow="Quick guide"
            title="Not sure which service you need?"
            description="Match what is happening to your EV with the service that fixes it."
          />
          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_TRIAGE.map((row) => (
              <Link
                key={row.problem}
                to={`/services#${SERVICE_ID_BY_TITLE[row.service]}`}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-ev-dark/8 bg-ev-grey px-5 py-4 transition hover:border-ev-green/25 hover:bg-white hover:shadow-soft"
              >
                <span>
                  <span className="block text-sm font-medium text-ev-ink/80">{row.problem}</span>
                  <span className="mt-1 flex items-center gap-1.5 text-sm font-bold text-ev-green">
                    <Icon name="bolt" className="h-3.5 w-3.5" />
                    {row.service}
                  </span>
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ev-dark transition group-hover:bg-ev-dark group-hover:text-ev-light">
                  <Icon name="arrowRight" className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Service list */}
      <section className="bg-ev-grey py-16 sm:py-20">
        <Container>
          {/* Jump links */}
          <nav aria-label="Jump to a service" className="flex flex-wrap gap-2">
            {SERVICES.map((service) => (
              <Link
                key={service.id}
                to={`#${service.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-ev-dark/10 bg-white px-4 py-2 text-sm font-medium text-ev-dark transition hover:border-ev-green/30 hover:bg-ev-mint"
              >
                <Icon name={service.icon} className="h-4 w-4 text-ev-green" />
                {service.title}
              </Link>
            ))}
          </nav>

          <div className="mt-10 space-y-8">
            {SERVICES.map((service, index) => (
              <article
                key={service.id}
                id={service.id}
                className="scroll-mt-28 overflow-hidden rounded-[2rem] border border-ev-dark/8 bg-white shadow-soft"
              >
                <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
                  {/* Summary */}
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ev-dark text-ev-light">
                        <Icon name={service.icon} className="h-7 w-7" />
                      </span>
                      <span className="rounded-full bg-ev-grey px-3 py-1 text-xs font-semibold text-ev-muted">
                        Service {index + 1} of {SERVICES.length}
                      </span>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-2xl font-bold text-ev-dark sm:text-[1.7rem]">
                        {service.title}
                      </h2>
                      {service.badge && (
                        <Badge variant={service.id === 'sos-emergency' ? 'amber' : 'mint'}>
                          {service.badge}
                        </Badge>
                      )}
                    </div>

                    <p className="mt-3 text-base font-medium leading-relaxed text-ev-ink/80">
                      {service.tagline}
                    </p>

                    <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                      <Button
                        to="/signup"
                        rightIcon={<Icon name="arrowRight" className="h-4 w-4" />}
                      >
                        Book this service
                      </Button>
                      <Button to="/pricing" variant="outline">
                        See pricing
                      </Button>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="rounded-3xl bg-ev-grey/80 p-5 sm:p-7">
                    <ServiceDetails service={service} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="Help is on the way"
        title="Found the service you need?"
        description="Create your account to tell us where your EV is and what is wrong. You will see a clear estimate before anything is confirmed."
        primaryLabel="Book Charging Now"
        primaryTo="/signup"
        secondaryLabel="How it works"
        secondaryTo="/how-it-works"
      />
    </>
  )
}
