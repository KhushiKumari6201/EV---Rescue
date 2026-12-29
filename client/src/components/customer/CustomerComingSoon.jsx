import usePageTitle from '../../hooks/usePageTitle.js'
import Badge from '../Badge.jsx'
import Button from '../Button.jsx'
import Icon from '../Icon.jsx'

// Honest placeholder for customer pages that are planned but not built yet.
// It explains what the page will do, says clearly that nothing is live, and
// links back to the dashboard so no sidebar link ever leads to a dead end.
export default function CustomerComingSoon({ title, description, icon = 'sparkles', planned = [], note }) {
  usePageTitle(title)

  return (
    <div className="mx-auto max-w-3xl">
      <section className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-9">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ev-mint text-ev-dark">
            <Icon name={icon} className="h-6 w-6" />
          </span>
          <Badge variant="amber" dot>
            Coming soon
          </Badge>
        </div>

        <h1 className="mt-5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-ev-muted sm:text-base">{description}</p>

        {planned.length > 0 && (
          <>
            <h2 className="mt-8 font-display text-lg font-bold text-ev-dark">What this page will do</h2>
            <ul className="mt-4 space-y-3">
              {planned.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-2xl bg-ev-grey px-4 py-3 text-sm leading-relaxed text-ev-ink/80"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ev-mint text-ev-green">
                    <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="mt-7 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
          <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong className="font-semibold">This page is a placeholder.</strong>{' '}
            {note || 'The tool is not built yet, so no real data is shown here.'}
          </span>
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button
            to="/customer/dashboard"
            variant="dark"
            leftIcon={<Icon name="arrowRight" className="h-4 w-4 rotate-180" />}
          >
            Back to dashboard
          </Button>
          <Button to="/customer/profile" variant="outline">
            Go to my profile
          </Button>
        </div>
      </section>
    </div>
  )
}
