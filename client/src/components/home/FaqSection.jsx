import { FAQS } from '../../utils/siteData.js'
import Accordion from '../Accordion.jsx'
import Button from '../Button.jsx'
import Container from '../Container.jsx'
import Icon from '../Icon.jsx'
import SectionTitle from '../SectionTitle.jsx'

// "FAQ" section on the Home page: heading on the left, accordion on the right.
export default function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-24 bg-ev-grey py-20 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionTitle
            eyebrow="FAQ"
            title="Questions, answered"
            description="Everything people usually ask before their first rescue. Still unsure about something? We are happy to help."
          />
          <Button
            to="/contact"
            variant="dark"
            className="mt-7"
            rightIcon={<Icon name="arrowRight" className="h-4 w-4" />}
          >
            Ask us a question
          </Button>
        </div>

        <Accordion items={FAQS} defaultOpen={0} />
      </Container>
    </section>
  )
}
