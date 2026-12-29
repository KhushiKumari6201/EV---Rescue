import { TESTIMONIALS } from '../../utils/siteData.js'
import Badge from '../Badge.jsx'
import Container from '../Container.jsx'
import Icon from '../Icon.jsx'
import SectionTitle from '../SectionTitle.jsx'

// "Testimonials" section on the Home page.
// These are illustrative stories for the demo build and are labelled as such.
export default function TestimonialsSection() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <Container>
        <div className="flex flex-col items-center text-center">
          <SectionTitle
            align="center"
            eyebrow="Testimonials"
            title="What EV owners tell us"
            description="A few stories that show the kind of day EV Rescue is built for."
          />
          <Badge variant="amber" icon={<Icon name="info" className="h-3.5 w-3.5" />} className="mt-5">
            Sample stories for this demo build — real reviews will appear as bookings complete
          </Badge>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial, index) => {
            const isFeatured = index === 1
            return (
              <figure
                key={testimonial.name}
                className={`flex h-full flex-col rounded-3xl p-6 sm:p-7 ${
                  isFeatured
                    ? 'bg-ev-dark text-white shadow-lift'
                    : 'border border-ev-dark/8 bg-ev-grey text-ev-ink shadow-soft'
                }`}
              >
                <div
                  role="img"
                  className={`flex items-center gap-1 ${isFeatured ? 'text-ev-light' : 'text-amber-400'}`}
                  aria-label="5 out of 5 stars"
                >
                  {Array.from({ length: 5 }).map((_, starIndex) => (
                    <Icon key={starIndex} name="star" className="h-4 w-4" />
                  ))}
                </div>

                <blockquote
                  className={`mt-5 flex-1 text-sm leading-relaxed sm:text-[0.95rem] ${
                    isFeatured ? 'text-white/80' : 'text-ev-ink/80'
                  }`}
                >
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>

                <figcaption className="mt-6 flex items-center gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-bold ${
                      isFeatured ? 'bg-ev-light text-ev-dark' : 'bg-ev-dark text-ev-light'
                    }`}
                    aria-hidden="true"
                  >
                    {testimonial.initials}
                  </span>
                  <span>
                    <span
                      className={`block text-sm font-bold ${isFeatured ? 'text-white' : 'text-ev-dark'}`}
                    >
                      {testimonial.name}
                    </span>
                    <span
                      className={`block text-xs ${isFeatured ? 'text-white/75' : 'text-ev-muted'}`}
                    >
                      {testimonial.role}
                    </span>
                  </span>
                </figcaption>
              </figure>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
