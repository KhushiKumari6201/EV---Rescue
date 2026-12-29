import { useState } from 'react'
import { SERVICES } from '../../utils/siteData.js'
import Badge from '../Badge.jsx'
import Button from '../Button.jsx'
import Container from '../Container.jsx'
import Icon from '../Icon.jsx'
import Modal from '../Modal.jsx'
import SectionTitle from '../SectionTitle.jsx'
import ServiceDetails from '../ServiceDetails.jsx'

// "Our Services" section on the Home page: six cards, each opening a quick-view modal.
export default function ServicesSection() {
  const [selected, setSelected] = useState(null)
  const closeModal = () => setSelected(null)

  return (
    <section id="services" className="scroll-mt-24 bg-ev-grey py-20 sm:py-24">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionTitle
            eyebrow="Our services"
            title="Six ways we get you moving again"
            description="One rescue team for the things that stop an EV in its tracks — from an empty battery to a flat tyre or a late-night breakdown."
          />
          <Button
            to="/services"
            variant="outline"
            className="shrink-0 self-start lg:self-auto"
            rightIcon={<Icon name="arrowRight" className="h-4 w-4" />}
          >
            Compare all services
          </Button>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <article
              key={service.id}
              className="group flex flex-col rounded-3xl border border-ev-dark/8 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-ev-green/20 hover:shadow-lift"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ev-dark text-ev-light transition-colors duration-300 group-hover:bg-ev-green group-hover:text-white">
                  <Icon name={service.icon} className="h-6 w-6" />
                </span>
                {service.badge && (
                  <Badge variant={service.id === 'sos-emergency' ? 'amber' : 'mint'}>
                    {service.badge}
                  </Badge>
                )}
              </div>

              <h3 className="mt-5 font-display text-lg font-bold text-ev-dark">{service.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ev-muted">{service.tagline}</p>

              <button
                type="button"
                onClick={() => setSelected(service)}
                aria-haspopup="dialog"
                className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-full text-sm font-semibold text-ev-green transition hover:text-ev-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ev-green"
              >
                Learn more
                <Icon
                  name="arrowRight"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                />
              </button>
            </article>
          ))}
        </div>

        {/* Quick-view dialog for one service */}
        <Modal
          open={Boolean(selected)}
          onClose={closeModal}
          title={selected?.title}
          description={selected?.tagline}
          size="lg"
          footer={
            <>
              <Button variant="outline" onClick={closeModal}>
                Close
              </Button>
              <Button
                to="/signup"
                onClick={closeModal}
                rightIcon={<Icon name="arrowRight" className="h-4 w-4" />}
              >
                Book this service
              </Button>
            </>
          }
        >
          {selected && <ServiceDetails service={selected} />}
        </Modal>
      </Container>
    </section>
  )
}
