import AboutSection from '../../components/home/AboutSection.jsx'
import ContactSection from '../../components/home/ContactSection.jsx'
import FaqSection from '../../components/home/FaqSection.jsx'
import Hero from '../../components/home/Hero.jsx'
import HowItWorksSection from '../../components/home/HowItWorksSection.jsx'
import PricingSection from '../../components/home/PricingSection.jsx'
import ServicesSection from '../../components/home/ServicesSection.jsx'
import TestimonialsSection from '../../components/home/TestimonialsSection.jsx'
import WhyChooseSection from '../../components/home/WhyChooseSection.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'

// Public landing page: Hero -> About -> Services -> How It Works -> Why Choose
// -> Pricing -> Testimonials -> FAQ -> Contact (Footer is in PublicLayout).
export default function Home() {
  usePageTitle(null)

  return (
    <>
      <Hero />
      <AboutSection />
      <ServicesSection />
      <HowItWorksSection />
      <WhyChooseSection />
      <PricingSection />
      <TestimonialsSection />
      <FaqSection />
      <ContactSection />
    </>
  )
}
