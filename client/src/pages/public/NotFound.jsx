import Button from '../../components/Button.jsx'
import Container from '../../components/Container.jsx'
import Icon from '../../components/Icon.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'

export default function NotFound() {
  usePageTitle('Page not found')

  return (
    <section className="bg-ev-grey py-24 sm:py-32">
      <Container className="text-center">
        <p className="font-display text-7xl font-extrabold text-ev-green sm:text-8xl">404</p>
        <h1 className="mt-2 text-3xl font-bold text-ev-dark sm:text-4xl">
          This page took a wrong turn
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-ev-muted">
          The page you are looking for does not exist or may have moved. Let&rsquo;s get you back on
          the road.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            to="/"
            variant="dark"
            leftIcon={<Icon name="arrowRight" className="h-4 w-4 rotate-180" />}
          >
            Back to home
          </Button>
          <Button to="/services" variant="outline">
            Explore services
          </Button>
        </div>
      </Container>
    </section>
  )
}
