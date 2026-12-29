import Button from '../../components/Button.jsx'
import Container from '../../components/Container.jsx'
import CtaBand from '../../components/CtaBand.jsx'
import Icon from '../../components/Icon.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import PricingCards from '../../components/PricingCards.jsx'
import SectionTitle from '../../components/SectionTitle.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { PRICING_EXAMPLES, PRICING_NOTE, PRICING_POINTS } from '../../utils/siteData.js'

// One worked example: title, subtitle and a list of amount rows.
function ExampleCard({ example }) {
  return (
    <div className="flex h-full flex-col rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-8">
      <h3 className="font-display text-xl font-bold text-ev-dark">{example.title}</h3>
      <p className="mt-1 text-sm text-ev-muted">{example.subtitle}</p>

      <dl className="mt-6 flex flex-1 flex-col">
        {example.rows.map((row) => (
          <div
            key={row.label}
            className={`flex items-baseline justify-between gap-4 py-2.5 text-sm ${
              row.strong
                ? 'mt-2 rounded-2xl bg-ev-mint px-4 py-3 font-bold text-ev-dark'
                : 'border-b border-dashed border-ev-dark/10'
            }`}
          >
            <dt className={row.strong ? '' : 'text-ev-muted'}>{row.label}</dt>
            <dd className={`shrink-0 ${row.strong ? 'font-display text-lg' : 'font-semibold text-ev-dark'}`}>
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export default function Pricing() {
  usePageTitle('Pricing')

  return (
    <>
      <PageHeader
        eyebrow="Pricing"
        title="Transparent rates, calculated before you commit"
        description="You see an estimate before a van is dispatched, and the final price is fixed when the job is complete. Every figure is worked out by EV Rescue's server from the active rate card — never guessed by your browser."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button to="/signup" variant="light" rightIcon={<Icon name="arrowRight" className="h-4 w-4" />}>
            Book Charging Now
          </Button>
          <Button to="/how-it-works" variant="outline-light">
            How it works
          </Button>
        </div>
      </PageHeader>

      {/* Plans */}
      <section className="bg-white py-16 sm:py-20">
        <Container>
          {/* Screen-reader heading keeps the h1 -> h2 -> h3 order intact */}
          <h2 className="sr-only">Service rate cards</h2>
          <PricingCards />

          <p className="mx-auto mt-8 flex max-w-3xl items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-xs leading-relaxed text-amber-800">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{PRICING_NOTE}</span>
          </p>
        </Container>
      </section>

      {/* Worked examples */}
      <section className="bg-ev-grey py-20 sm:py-24">
        <Container>
          <SectionTitle
            align="center"
            eyebrow="Worked examples"
            title="See how an estimate adds up"
            description="Two typical jobs, item by item. Your own estimate is generated from your location, your EV and the active rate card."
          />

          <div className="mx-auto mt-12 grid max-w-5xl gap-6 lg:grid-cols-2">
            {PRICING_EXAMPLES.map((example) => (
              <ExampleCard key={example.title} example={example} />
            ))}
          </div>

          <p className="mx-auto mt-6 max-w-3xl text-center text-xs leading-relaxed text-ev-muted">
            Illustrative examples only. On a real booking, travel is measured from the van&rsquo;s
            location when a driver accepts your job, and energy is billed on the kWh your driver
            reports at completion.
          </p>
        </Container>
      </section>

      {/* How estimates work */}
      <section className="bg-white py-20 sm:py-24">
        <Container>
          <SectionTitle
            align="center"
            eyebrow="How your price is built"
            title="No haggling, no hidden add-ons"
            description="Three simple rules keep every EV Rescue bill fair and easy to understand."
          />

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {PRICING_POINTS.map((point, index) => (
              <div
                key={point.title}
                className={`rounded-3xl p-6 sm:p-7 ${
                  index === 1
                    ? 'bg-ev-dark text-white shadow-lift'
                    : 'border border-ev-dark/8 bg-ev-grey text-ev-ink'
                }`}
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                    index === 1 ? 'bg-ev-light text-ev-dark' : 'bg-white text-ev-green shadow-sm'
                  }`}
                >
                  <Icon name={point.icon} className="h-6 w-6" />
                </span>
                <h3
                  className={`mt-5 font-display text-lg font-bold ${
                    index === 1 ? 'text-white' : 'text-ev-dark'
                  }`}
                >
                  {point.title}
                </h3>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    index === 1 ? 'text-white/70' : 'text-ev-muted'
                  }`}
                >
                  {point.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-4 rounded-[2rem] border border-ev-dark/8 bg-ev-grey p-6 sm:p-8 lg:grid-cols-2">
            <h3 className="font-display text-lg font-bold text-ev-dark lg:col-span-2">
              Good to know
            </h3>
            {[
              'GST is shown as a separate line on every estimate and final bill.',
              'Travel is free for the first 5 km, then charged per kilometre beyond that.',
              'The final charging amount depends on the kWh actually delivered, not just the requested amount.',
              'Payments will be handled through Razorpay in TEST mode in this build — no real money is charged.',
            ].map((note) => (
              <p key={note} className="flex items-start gap-2.5 text-sm leading-relaxed text-ev-ink/80">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ev-mint text-ev-dark">
                  <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
                </span>
                {note}
              </p>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        eyebrow="No surprises"
        title="Get an estimate for your own rescue"
        description="Tell us where your EV is and what is wrong. You will see a clear estimate before you confirm anything."
        primaryLabel="Book Charging Now"
        primaryTo="/signup"
        secondaryLabel="See our services"
        secondaryTo="/services"
      />
    </>
  )
}
