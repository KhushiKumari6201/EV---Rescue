import { WHY_CHOOSE } from '../../utils/siteData.js'
import Container from '../Container.jsx'
import Icon from '../Icon.jsx'
import SectionTitle from '../SectionTitle.jsx'

// "Why Choose EV Rescue" section on the Home page.
export default function WhyChooseSection() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <Container>
        <SectionTitle
          align="center"
          eyebrow="Why choose EV Rescue"
          title="Built to make a stressful moment feel simple"
          description="You are already having a rough day when you open EV Rescue. Everything here is designed to get help to you quickly, tell you the truth about the price and keep you updated until you are moving again."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE.map((reason) => (
            <div
              key={reason.title}
              className="group rounded-3xl border border-ev-dark/8 bg-ev-grey p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ev-green/20 hover:bg-white hover:shadow-soft"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-ev-green shadow-sm shadow-ev-dark/5 transition-colors duration-300 group-hover:bg-ev-dark group-hover:text-ev-light">
                <Icon name={reason.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-ev-dark">{reason.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ev-muted">{reason.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
