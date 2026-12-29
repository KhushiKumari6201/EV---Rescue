import Badge from '../Badge.jsx'
import Button from '../Button.jsx'
import Container from '../Container.jsx'
import Icon from '../Icon.jsx'

// Small floating chip used on the hero illustration.
function Chip({ className = '', icon, children }) {
  return (
    <div
      className={`absolute z-10 hidden items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold shadow-lift sm:flex ${className}`}
    >
      {icon}
      <span>{children}</span>
    </div>
  )
}

// Hand-built "live rescue" mock-up (HTML + inline SVG, no external images).
// It is illustrative only and labelled "Sample view" in the card header.
function RescuePreview() {
  const steps = ['Requested', 'Accepted', 'On the way', 'Arrived']

  return (
    <div className="relative mx-auto w-full max-w-[30rem] lg:mr-0">
      {/* Soft glow behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 rounded-[3rem] bg-ev-green/25 blur-3xl"
      />

      <div className="relative rounded-[2rem] border border-white/12 bg-white/[0.07] p-4 shadow-glow backdrop-blur-xl sm:p-5">
        {/* Card header */}
        <div className="flex items-center justify-between gap-3 px-1 pb-4">
          <span className="inline-flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ev-light">
            <span className="relative flex h-2 w-2">
              <span
                className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ev-light opacity-70"
                aria-hidden="true"
              />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-ev-light" />
            </span>
            Live rescue preview
          </span>
          <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[0.65rem] font-medium text-white/80">
            Sample view
          </span>
        </div>

        {/* Stylised map */}
        <div className="relative h-52 overflow-hidden rounded-3xl border border-white/10 bg-ev-forest sm:h-56">
          <div className="absolute inset-0 bg-grid-soft opacity-80" aria-hidden="true" />

          <svg
            viewBox="0 0 400 220"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {/* Simple street lines */}
            <path d="M-10 60 H410" stroke="rgba(255,255,255,0.08)" strokeWidth="14" />
            <path d="M-10 170 H410" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
            <path d="M120 -10 V230" stroke="rgba(255,255,255,0.07)" strokeWidth="12" />
            <path d="M290 -10 V230" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
            {/* Dotted route from the van to the customer */}
            <path
              d="M56 160 C 112 76, 214 184, 322 68"
              fill="none"
              stroke="#a7e3bd"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="1 10"
            />
          </svg>

          {/* Map label */}
          <div className="absolute left-3 top-3 rounded-full border border-white/10 bg-ev-dark/70 px-3 py-1 text-[0.68rem] font-medium text-white/80 backdrop-blur">
            Mobile charging · 12 kWh
          </div>

          {/* Rescue van marker */}
          <div className="absolute left-[14%] top-[72%] -translate-x-1/2 -translate-y-1/2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ev-light text-ev-dark shadow-lg shadow-black/25">
              <Icon name="towTruck" className="h-5 w-5" strokeWidth={2} />
            </div>
            <span className="mt-1.5 block w-max -translate-x-2 rounded-full bg-ev-dark/80 px-2 py-0.5 text-[0.65rem] font-medium text-white/85">
              Rescue van
            </span>
          </div>

          {/* Customer pin */}
          <div className="absolute right-[13%] top-[26%] flex -translate-y-1/2 translate-x-1/2 flex-col items-center">
            <span
              className="absolute -top-1 h-12 w-12 animate-ping rounded-full bg-ev-light/20"
              aria-hidden="true"
            />
            <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-ev-dark shadow-lg shadow-black/25">
              <Icon name="mapPin" className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <span className="relative mt-1.5 whitespace-nowrap rounded-full bg-ev-dark/80 px-2 py-0.5 text-[0.65rem] font-medium text-white/85">
              Your EV
            </span>
          </div>
        </div>

        {/* White summary card */}
        <div className="mt-4 rounded-2xl bg-white p-4 text-ev-ink shadow-lg shadow-black/10 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-wider text-ev-muted">
                Sample estimate
              </p>
              <p className="font-display text-2xl font-bold text-ev-dark">₹312.70</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ev-mint px-2.5 py-1 text-[0.68rem] font-semibold text-ev-dark">
              <Icon name="shieldCheck" className="h-3.5 w-3.5" />
              Server-calculated
            </span>
          </div>

          {/* Status steps */}
          <div className="mt-4 grid grid-cols-4 gap-2">
            {steps.map((step, index) => {
              const isDone = index < 2
              const isCurrent = index === 2
              return (
                <div key={step}>
                  <div
                    className={`h-1.5 rounded-full ${
                      isDone ? 'bg-ev-green' : isCurrent ? 'bg-ev-light' : 'bg-ev-dark/10'
                    }`}
                  />
                  <p
                    className={`mt-1.5 text-[0.62rem] font-semibold ${
                      index <= 2 ? 'text-ev-dark' : 'text-ev-muted'
                    }`}
                  >
                    {step}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-ev-grey px-3 py-2.5 text-xs">
            <span className="flex items-center gap-1.5 font-medium text-ev-muted">
              <Icon name="bolt" className="h-3.5 w-3.5 text-ev-green" />
              Battery
            </span>
            <span className="font-semibold text-ev-dark">
              12% <span className="mx-1 text-ev-muted">→</span> 68%
            </span>
          </div>
        </div>
      </div>

      {/* Floating chips (decorative, hidden on small screens) */}
      <Chip
        className="-right-4 -top-6 animate-float bg-white text-ev-dark"
        icon={<Icon name="clock" className="h-4 w-4 text-ev-green" />}
      >
        Van 2.4 km away · ETA 8 min
      </Chip>
      <Chip
        className="-bottom-6 -left-4 animate-float-slow bg-ev-light text-ev-dark"
        icon={<Icon name="shieldCheck" className="h-4 w-4" />}
      >
        Verified driver assigned
      </Chip>
    </div>
  )
}

export default function Hero() {
  const trustPoints = ['Verified drivers', 'Live van tracking', 'Transparent estimates']

  return (
    <section className="relative overflow-hidden bg-ev-dark text-white">
      {/* Background layers */}
      <div className="absolute inset-0 bg-grid-soft opacity-70" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-ev-green/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 right-1/4 h-96 w-96 rounded-full bg-ev-light/10 blur-3xl"
      />

      <Container className="relative grid gap-14 pb-20 pt-14 sm:pb-24 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12 lg:pb-28 lg:pt-24">
        {/* Copy */}
        <div className="max-w-2xl">
          <Badge variant="light" dot>
            24/7 mobile EV charging &amp; roadside assistance
          </Badge>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.5rem]">
            Out of Battery?{' '}
            <span className="text-ev-light">Don&rsquo;t Worry,</span> We Come to You!
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
            EV Rescue brings a mobile charging van and roadside experts straight to your EV — at
            home, at work or on the road. See a clear estimate before you book and follow your
            rescue van live once help is on the way.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              to="/signup"
              size="lg"
              rightIcon={<Icon name="arrowRight" className="h-4 w-4" />}
            >
              Book Charging Now
            </Button>
            <Button to="/services" variant="outline-light" size="lg">
              Explore services
            </Button>
          </div>

          <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/70">
            {trustPoints.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ev-light/15 text-ev-light">
                  <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        {/* Illustration */}
        <RescuePreview />
      </Container>
    </section>
  )
}
