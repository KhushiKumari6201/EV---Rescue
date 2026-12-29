import Badge from './Badge.jsx'
import Container from './Container.jsx'
import Icon from './Icon.jsx'
import Logo from './Logo.jsx'

// Shared two-column layout for the Login and Signup pages:
// dark brand panel on the left, white form card on the right.
export default function AuthShell({ eyebrow, title, description, points = [], note, children }) {
  return (
    <section className="relative overflow-hidden bg-ev-grey py-12 sm:py-16 lg:py-20">
      {/* Decorative brand shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-ev-light/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-ev-green/15 blur-3xl"
      />

      <Container className="relative">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-ev-dark/8 bg-white shadow-lift lg:grid-cols-[0.94fr_1.06fr]">
          {/* Brand panel */}
          <aside className="relative overflow-hidden bg-ev-dark p-7 text-white sm:p-9 lg:flex lg:flex-col lg:p-10">
            <div className="absolute inset-0 bg-grid-soft opacity-60" aria-hidden="true" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-ev-green/40 blur-3xl"
            />

            <div className="relative flex h-full flex-col">
              <Logo tone="light" />

              <div className="mt-8 lg:mt-12">
                <Badge variant="light" dot>
                  {eyebrow}
                </Badge>
                <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight sm:text-[2.1rem]">
                  {title}
                </h1>
                <p className="mt-4 text-sm leading-relaxed text-white/75 sm:text-[0.95rem]">
                  {description}
                </p>
              </div>

              {points.length > 0 && (
                <ul className="mt-7 hidden space-y-3 sm:block">
                  {points.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-white/75">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ev-light/15 text-ev-light">
                        <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              )}

              {note && (
                <p className="mt-8 hidden items-start gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs leading-relaxed text-white/75 lg:mt-auto lg:flex">
                  <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ev-light" />
                  <span>{note}</span>
                </p>
              )}
            </div>
          </aside>

          {/* Form panel */}
          <div className="p-6 sm:p-9 lg:p-10">{children}</div>
        </div>
      </Container>
    </section>
  )
}
