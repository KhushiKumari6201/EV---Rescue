import { Link } from 'react-router-dom'
import Container from '../../components/Container.jsx'
import ContactSection from '../../components/home/ContactSection.jsx'
import Icon from '../../components/Icon.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'

const QUICK_LINKS = [
  {
    icon: 'info',
    title: 'Common questions',
    text: 'Pricing, coverage, payments and what our vans carry.',
    to: '/#faq',
    cta: 'Read the FAQ',
  },
  {
    icon: 'creditCard',
    title: 'Pricing & examples',
    text: 'See the rate card and how an estimate adds up.',
    to: '/pricing',
    cta: 'View pricing',
  },
  {
    icon: 'bolt',
    title: 'Our services',
    text: 'Charging, towing, puncture repair, breakdown help, battery checks and SOS.',
    to: '/services',
    cta: 'Explore services',
  },
]

export default function Contact() {
  usePageTitle('Contact')

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Talk to the EV Rescue team"
        description="Questions about a service, coverage in your area or how pricing works? Send us a message or use one of the quick links below."
      />

      {/* Contact details + form */}
      <ContactSection />

      {/* Quick links */}
      <section className="border-t border-ev-dark/5 bg-white pb-20 sm:pb-24">
        <Container>
          <div className="grid gap-5 md:grid-cols-3">
            {QUICK_LINKS.map((item) => (
              <Link
                key={item.title}
                to={item.to}
                className="group rounded-3xl border border-ev-dark/8 bg-ev-grey p-6 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-soft"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ev-dark text-ev-light">
                  <Icon name={item.icon} className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-display text-lg font-bold text-ev-dark">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ev-muted">{item.text}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ev-green transition group-hover:text-ev-dark">
                  {item.cta}
                  <Icon
                    name="arrowRight"
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  />
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
