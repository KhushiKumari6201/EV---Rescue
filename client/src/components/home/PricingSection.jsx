import { PRICING_NOTE } from '../../utils/siteData.js'
import Button from '../Button.jsx'
import Container from '../Container.jsx'
import Icon from '../Icon.jsx'
import PricingCards from '../PricingCards.jsx'
import SectionTitle from '../SectionTitle.jsx'

// "Pricing" preview section on the Home page.
// The full page adds worked examples and the terms behind each estimate.
export default function PricingSection() {
  return (
    <section className="bg-ev-grey py-20 sm:py-24">
      <Container>
        <SectionTitle
          align="center"
          eyebrow="Pricing"
          title="Clear rates before a van ever moves"
          description="A simple visit fee, the energy you actually receive or the roadside fix you need, and travel beyond the first 5 km. GST is shown separately, so there are no surprises at the end."
        />

        <PricingCards className="mt-12" />

        <div className="mt-8 flex flex-col items-center gap-5 text-center">
          <p className="mx-auto flex max-w-3xl items-start gap-2 text-xs leading-relaxed text-ev-muted">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" />
            <span>{PRICING_NOTE}</span>
          </p>
          <Button
            to="/pricing"
            variant="dark"
            rightIcon={<Icon name="arrowRight" className="h-4 w-4" />}
          >
            See worked examples
          </Button>
        </div>
      </Container>
    </section>
  )
}
